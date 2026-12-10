## The problem
**In plain words:** Design one **notification service** that every other part of the company can use to send **push notifications, SMS, emails and in-app messages**: reliably, quickly when it matters, never twice, and only in ways the user has agreed to.

> **Real life:** A company's central mail room. Departments don't each hire their own couriers; they drop letters at the mail room with the recipient's name. The mail room knows each person's preferred delivery method, uses the right letterhead (template), retries failed deliveries, and keeps a log.

**QuickBite examples:**
- "Your OTP is 482913": SMS, **urgent**, within seconds.
- "Your rider is arriving": push, urgent.
- "Your order receipt": email, can take a minute.
- "50% off biryani this weekend": push/email to 5 million users, **low priority**, respects opt-outs and quiet hours.

## Step 1: Requirements and estimates
**Functional:**
- Other services call one API: "send notification type X to user Y with data Z".
- Channels: push (iOS/Android), SMS, email, in-app.
- **User preferences:** opt-outs per channel and category, quiet hours, language.
- **Templates** per notification type, channel and language.
- Scheduled sends and bulk campaigns.
- Delivery status tracking (sent, delivered, opened, failed).

**Non-functional:**
- **Reliable:** no lost notifications (at-least-once), and no visible duplicates.
- **Priorities:** an OTP must never wait behind a marketing campaign.
- **Scalable:** campaigns of millions; spikes at dinner time.
- **Respect provider limits:** SMS and email providers throttle you.

**Estimates:** 10 million transactional notifications/day (≈115/s, peaks ~1,000/s) plus campaigns of 5 million sent over ~30 minutes (≈2,800/s).

## Step 2: API and high-level design
```text
POST /notifications
{
  "userId": "u_123",
  "type": "OrderOutForDelivery",          // decides template + allowed channels + priority
  "data": { "orderId": "A-9981", "riderName": "Imran", "eta": 8 },
  "idempotencyKey": "order-A-9981-out-for-delivery"
}
→ 202 Accepted { "notificationId": "n_7f3c" }
```

The API **accepts quickly and processes asynchronously** (202), because sending can be slow and must be retried.

```text
 Order / Auth / Marketing services
              │  POST /notifications  (or publish an event)
              ▼
     Notification API ──► validate, dedupe (idempotency key), save "pending"
              │
              ▼
     Router / Preference service ──► user prefs, quiet hours, device tokens, language
              │   renders template per channel
              ▼
     Per-channel, per-priority queues
       ├── push.high ──┐  ├── sms.high ──┐  ├── email.normal ──┐  ├── *.bulk ──┐
              ▼                ▼                   ▼                     ▼
       Push workers      SMS workers         Email workers          (same, low share)
              │                │                   │
            FCM/APNs     Twilio/MSG91         SendGrid/ACS Email
              │
              ▼
     Status updates (delivered/failed/opened) ──► Notification log DB ──► in-app inbox & analytics
```

> Remember: accept fast (202), queue everything, and give each channel and priority its own queue and workers.

## Step 3: Queues and workers
**Why queues?**
- Providers are **slow** and sometimes **down**; queues hold the work until they recover.
- **Spikes** (a campaign, a dinner rush) fill the queue; workers drain it at a steady rate.
- **Separate queues per channel** mean an SMS provider outage doesn't block push or email.
- **Separate queues per priority** mean OTPs never wait behind 5 million marketing messages.

> **Real life:** a hospital has an emergency entrance separate from the outpatient queue. However long the outpatient line is, an ambulance goes straight in.

**Workers** are small, stateless consumers: take a message, call the provider, record the result. Scale each pool independently (more email workers during a campaign). Workers also **respect provider rate limits** (e.g. 100 SMS/s) with a token bucket (see *Case study: rate limiter*).

```csharp
// A push worker reading from Azure Service Bus
public class PushWorker(ServiceBusClient bus, IPushProvider fcm, INotificationLog log) : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken ct)
    {
        var processor = bus.CreateProcessor("push-high", new ServiceBusProcessorOptions
        {
            MaxConcurrentCalls = 32,            // parallel sends
            AutoCompleteMessages = false,
            MaxAutoLockRenewalDuration = TimeSpan.FromMinutes(2)
        });

        processor.ProcessMessageAsync += async args =>
        {
            var n = args.Message.Body.ToObjectFromJson<PushNotification>()!;
            if (await log.AlreadySentAsync(n.NotificationId, "push"))      // idempotency: skip duplicates
            { await args.CompleteMessageAsync(args.Message); return; }

            var result = await fcm.SendAsync(n.DeviceToken, n.Title, n.Body);
            if (result.IsTransientError) throw new Exception("retry later");   // message returns to the queue; DLQ after MaxDeliveryCount
            if (result.TokenInvalid) await log.RemoveDeviceTokenAsync(n.UserId, n.DeviceToken);

            await log.MarkAsync(n.NotificationId, "push", result.Success ? "sent" : "failed");
            await args.CompleteMessageAsync(args.Message);
        };
        processor.ProcessErrorAsync += _ => Task.CompletedTask;
        await processor.StartProcessingAsync(ct);
        await Task.Delay(Timeout.Infinite, ct);
    }
}
```

```java
// Spring + RabbitMQ: one listener per channel/priority queue
@RabbitListener(queues = "push.high", concurrency = "8-32")
public void handle(PushNotification n) {
    if (log.alreadySent(n.notificationId(), "push")) return;               // duplicate
    SendResult r = fcm.send(n.deviceToken(), n.title(), n.body());
    if (r.transientError()) throw new AmqpRejectAndDontRequeueException("retry via retry queue / DLX");
    log.mark(n.notificationId(), "push", r.success() ? "sent" : "failed");
}
```

```python
# Celery: separate queues per channel and priority, automatic retries with backoff
@app.task(bind=True, queue="sms.high", autoretry_for=(ProviderTimeout,),
          retry_backoff=True, retry_backoff_max=300, max_retries=5)
def send_sms(self, notification_id, phone, text):
    if log.already_sent(notification_id, "sms"):
        return
    provider.send_sms(phone, text)
    log.mark(notification_id, "sms", "sent")
```

## Step 4: Retries, dead letters and no duplicates
**Retries:** temporary failures (timeouts, provider 5xx, rate-limited) are retried with **exponential backoff and jitter** (1 s, 2 s, 4 s… plus randomness). **Permanent failures** (invalid phone number, unsubscribed email, expired device token) are **not** retried; mark them failed and clean up the bad address/token.

**Dead-letter queue:** after N attempts, the message goes to a DLQ. Alert on its size; fix the cause; replay.

**Time-sensitive messages expire:** an OTP is useless after 5 minutes, and "rider arriving" after 10. Give such messages a **TTL**; workers drop them instead of sending stale ones.

**No duplicates:** queues deliver at least once, and senders may retry the API call. Two layers of protection:
1. **Idempotency key on the API:** the same `idempotencyKey` within 24 hours returns the original `notificationId` without creating a new one.
2. **Worker check:** before sending, check the log for `(notificationId, channel) = sent`. The log write and the check use a unique constraint.

> **Watch out:** there's a tiny window where the provider accepted the message but the worker crashed before recording it; a retry then sends again. You can't fully close it with third-party providers, so pass your notification id as the provider's idempotency/reference id where supported.

> Remember: retry temporary failures with backoff; don't retry permanent ones; DLQ after N attempts; expire time-sensitive messages; dedupe with idempotency keys.

## Step 5: User preferences, quiet hours and fallbacks
**Preferences** are checked **before** anything is queued:

```text
UserPreferences (userId, category, channel, enabled)
   u_123 | marketing     | sms   | false     ← opted out of promo SMS
   u_123 | orderUpdates  | push  | true
User (userId, timezone, language, quietHoursStart, quietHoursEnd)
DeviceTokens (userId, platform, token, lastSeen)
```

**Rules the router applies:**
- **Category opt-outs** (legally required for marketing; email must include an unsubscribe link).
- **Transactional vs marketing:** OTPs and order updates ignore marketing opt-outs (but still respect channel availability).
- **Quiet hours** in the user's **time zone**: marketing is delayed until morning; urgent messages still go.
- **Frequency caps:** at most 2 promotional pushes per day per user.
- **Channel fallback:** push failed (no device token, app uninstalled) → for important messages, fall back to SMS.

Preferences are read on every notification, so **cache** them (Redis, cache-aside, invalidate on change).

## Step 6: Templates
**In plain words:** The calling service sends **data** (`orderId`, `riderName`, `eta`), not finished text. The notification service owns **templates** per type × channel × language and fills them in.

> **Real life:** a wedding-card printer has a design for each language; you just give names, date and venue.

```text
Template: OrderOutForDelivery / push / en
  title: "Your order is on the way!"
  body:  "{{riderName}} is bringing order {{orderId}}. Arriving in about {{eta}} minutes."

Template: OrderOutForDelivery / push / hi
  title: "आपका ऑर्डर रास्ते में है!"
  body:  "{{riderName}} आपका ऑर्डर {{orderId}} ला रहे हैं। लगभग {{eta}} मिनट में।"
```

**Why centralise templates:** product and marketing teams change wording without deploying other services; the same notification looks consistent everywhere; translations live in one place; **versioning** lets you roll back a bad template and A/B test copy.

Channel constraints are part of the template: SMS ≤ 160 characters (or it's split and costs more), push titles are short, emails have HTML and plain-text versions.

## Step 7: Bulk campaigns
Sending "50% off" to 5 million users:
1. A **campaign job** selects the audience in batches (e.g. 10,000 users per page, by cursor).
2. Applies preferences, quiet hours and frequency caps.
3. Enqueues to the **bulk** queues, which have a lower share of workers so transactional traffic stays fast.
4. **Throttles** to provider limits and spreads sends over time (also avoids a stampede of 5 million app opens at once hitting your servers).

## Interview answers
**How do you design a notification system?**
Expose one asynchronous API or event consumer that accepts a notification type, user and data, dedupes it with an idempotency key and returns 202. A router applies user preferences, quiet hours and frequency caps, picks channels, renders templates, and puts messages on separate queues per channel and priority. Independent worker pools call providers like FCM, APNs, SMS gateways and email services, with retries, backoff, dead-letter queues and provider rate limits; delivery status is recorded for tracking and an in-app inbox.

**How do you make sure OTPs aren't delayed by a marketing campaign?**
Separate queues and worker pools by priority: transactional messages such as OTPs go to a high-priority queue with dedicated capacity, while campaigns go to bulk queues with limited workers and throttling. Provider capacity can also be reserved, or separate provider accounts used, for transactional traffic. OTPs carry a short TTL so stale ones are dropped.

**How do you handle failures and retries?**
Classify errors: transient ones such as timeouts, 5xx or throttling are retried with exponential backoff and jitter; permanent ones such as invalid numbers or expired device tokens aren't retried, and the bad address is cleaned up. After a maximum number of attempts the message moves to a dead-letter queue that is monitored and can be replayed. Time-sensitive notifications expire instead of being sent late, and important ones can fall back to another channel.

**How do you avoid sending the same notification twice?**
Accept an idempotency key on the API so a caller's retries don't create new notifications, and have workers record `(notificationId, channel)` as sent under a unique constraint, checking it before sending, since queues deliver at least once. Passing the notification id to providers that support idempotency closes most of the remaining gap.

**Where do user preferences and templates fit in?**
Preferences are applied in the routing step before anything is queued: opt-outs per category and channel, quiet hours in the user's time zone, frequency caps, and the language to use; they're cached for speed. Templates are owned by the notification service per type, channel and language, so callers send only data, and wording, translations and versions can be changed centrally without deploying other services.
