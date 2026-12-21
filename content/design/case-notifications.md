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

### The code: classes + a `Main` that calls them

`Main` fills a high-priority queue (OTPs) and a low-priority queue (marketing), then lets one worker drain them. The fake provider is scripted to time out, succeed or reject a device token. Watch the OTP jump ahead of older marketing messages, a duplicate get skipped by the notification log, and a message that keeps failing land in the dead-letter queue after 3 attempts. (Real queues wait 1 s, 2 s, 4 s… before redelivering.)

```csharp
using System;
using System.Collections.Generic;

public record Notification(string Id, string Channel, string To);   // Id doubles as the idempotency key

public class QueueMessage(Notification n)
{
    public Notification N { get; } = n;
    public int Deliveries { get; set; }
}

// Stands in for FCM / Twilio: each notification id gets a scripted list of results ("ok" when the script runs out)
public class FakeProvider(Dictionary<string, Queue<string>> script)
{
    public string Send(Notification n) => script.TryGetValue(n.Id, out var q) && q.Count > 0 ? q.Dequeue() : "ok";
}

public class NotificationLog                                    // a database table in real life
{
    public List<string> Sent { get; } = new();
    public List<string> DeadLetters { get; } = new();
    public bool AlreadySent(string id) => Sent.Contains(id);
}

public class Worker(Queue<QueueMessage> high, Queue<QueueMessage> low, FakeProvider provider, NotificationLog log, int maxDeliveries)
{
    public void DrainAll()
    {
        while (high.Count > 0 || low.Count > 0)
        {
            var (queue, name) = high.Count > 0 ? (high, "[high]") : (low, "[low]");   // high priority always first
            var msg = queue.Dequeue();
            msg.Deliveries++;
            var n = msg.N;
            string label = $"{name,-6} {n.Id} {n.Channel} to {n.To}:";

            if (log.AlreadySent(n.Id)) { Console.WriteLine($"{label} already sent, duplicate skipped"); continue; }

            switch (provider.Send(n))
            {
                case "ok":
                    log.Sent.Add(n.Id);
                    Console.WriteLine($"{label} sent");
                    break;
                case "invalid-token":                           // permanent failure: never retry
                    Console.WriteLine($"{label} invalid device token, removed (not retried)");
                    break;
                default:                                        // "timeout": temporary failure
                    if (msg.Deliveries >= maxDeliveries)
                    {
                        log.DeadLetters.Add(n.Id);
                        Console.WriteLine($"{label} failed {msg.Deliveries} times, moved to the dead-letter queue");
                    }
                    else
                    {
                        queue.Enqueue(msg);                     // back on the queue for another try
                        Console.WriteLine($"{label} provider timeout, will retry (attempt {msg.Deliveries})");
                    }
                    break;
            }
        }
    }
}

public static class Program
{
    public static void Main()
    {
        var high = new Queue<QueueMessage>();
        var low = new Queue<QueueMessage>();
        low.Enqueue(new(new Notification("promo-1", "push", "u1")));
        low.Enqueue(new(new Notification("promo-2", "push", "u7")));
        low.Enqueue(new(new Notification("promo-3", "push", "u9")));
        high.Enqueue(new(new Notification("otp-77", "sms", "+91-98xxxx4321")));
        high.Enqueue(new(new Notification("otp-77", "sms", "+91-98xxxx4321")));   // the caller retried the API call

        var provider = new FakeProvider(new()
        {
            ["otp-77"] = new(["timeout", "ok"]),
            ["promo-2"] = new(["invalid-token"]),
            ["promo-3"] = new(["timeout", "timeout", "timeout"]),
        });
        var log = new NotificationLog();
        new Worker(high, low, provider, log, maxDeliveries: 3).DrainAll();

        Console.WriteLine($"Sent: {string.Join(", ", log.Sent)} | Dead letters: {string.Join(", ", log.DeadLetters)}");
    }
}
```

```java
import java.util.*;

record Notification(String id, String channel, String to) {}    // id doubles as the idempotency key

class QueueMessage {
    final Notification n;
    int deliveries = 0;
    QueueMessage(Notification n) { this.n = n; }
}

// Stands in for FCM / Twilio: each notification id gets a scripted list of results ("ok" when the script runs out)
class FakeProvider {
    private final Map<String, Deque<String>> script;
    FakeProvider(Map<String, Deque<String>> script) { this.script = script; }
    String send(Notification n) {
        Deque<String> q = script.get(n.id());
        return q != null && !q.isEmpty() ? q.poll() : "ok";
    }
}

class NotificationLog {                                         // a database table in real life
    final List<String> sent = new ArrayList<>();
    final List<String> deadLetters = new ArrayList<>();
    boolean alreadySent(String id) { return sent.contains(id); }
}

class Worker {
    private final Deque<QueueMessage> high, low;
    private final FakeProvider provider; private final NotificationLog log; private final int maxDeliveries;

    Worker(Deque<QueueMessage> high, Deque<QueueMessage> low, FakeProvider provider, NotificationLog log, int maxDeliveries) {
        this.high = high; this.low = low; this.provider = provider; this.log = log; this.maxDeliveries = maxDeliveries;
    }

    void drainAll() {
        while (!high.isEmpty() || !low.isEmpty()) {
            Deque<QueueMessage> queue = !high.isEmpty() ? high : low;            // high priority always first
            String name = queue == high ? "[high]" : "[low]";
            QueueMessage msg = queue.poll();
            msg.deliveries++;
            Notification n = msg.n;
            String label = String.format("%-6s %s %s to %s:", name, n.id(), n.channel(), n.to());

            if (log.alreadySent(n.id())) { System.out.println(label + " already sent, duplicate skipped"); continue; }

            switch (provider.send(n)) {
                case "ok" -> { log.sent.add(n.id()); System.out.println(label + " sent"); }
                case "invalid-token" ->                                          // permanent failure: never retry
                    System.out.println(label + " invalid device token, removed (not retried)");
                default -> {                                                     // "timeout": temporary failure
                    if (msg.deliveries >= maxDeliveries) {
                        log.deadLetters.add(n.id());
                        System.out.println(label + " failed " + msg.deliveries + " times, moved to the dead-letter queue");
                    } else {
                        queue.add(msg);                                          // back on the queue for another try
                        System.out.println(label + " provider timeout, will retry (attempt " + msg.deliveries + ")");
                    }
                }
            }
        }
    }
}

public class Main {
    public static void main(String[] args) {
        Deque<QueueMessage> high = new ArrayDeque<>(), low = new ArrayDeque<>();
        low.add(new QueueMessage(new Notification("promo-1", "push", "u1")));
        low.add(new QueueMessage(new Notification("promo-2", "push", "u7")));
        low.add(new QueueMessage(new Notification("promo-3", "push", "u9")));
        high.add(new QueueMessage(new Notification("otp-77", "sms", "+91-98xxxx4321")));
        high.add(new QueueMessage(new Notification("otp-77", "sms", "+91-98xxxx4321")));   // the caller retried the API call

        Map<String, Deque<String>> script = new HashMap<>();
        script.put("otp-77", new ArrayDeque<>(List.of("timeout", "ok")));
        script.put("promo-2", new ArrayDeque<>(List.of("invalid-token")));
        script.put("promo-3", new ArrayDeque<>(List.of("timeout", "timeout", "timeout")));
        NotificationLog log = new NotificationLog();
        new Worker(high, low, new FakeProvider(script), log, 3).drainAll();

        System.out.println("Sent: " + String.join(", ", log.sent) + " | Dead letters: " + String.join(", ", log.deadLetters));
    }
}
```

```cpp
#include <algorithm>
#include <cstdio>
#include <deque>
#include <map>
#include <string>
#include <vector>
using namespace std;

struct Notification { string id, channel, to; };               // id doubles as the idempotency key
struct QueueMessage { Notification n; int deliveries = 0; };

// Stands in for FCM / Twilio: each notification id gets a scripted list of results ("ok" when the script runs out)
class FakeProvider {
    map<string, deque<string>> script;
public:
    explicit FakeProvider(map<string, deque<string>> s) : script(move(s)) {}
    string send(const Notification& n) {
        auto it = script.find(n.id);
        if (it == script.end() || it->second.empty()) return "ok";
        string r = it->second.front(); it->second.pop_front();
        return r;
    }
};

struct NotificationLog {                                        // a database table in real life
    vector<string> sent, deadLetters;
    bool alreadySent(const string& id) const { return find(sent.begin(), sent.end(), id) != sent.end(); }
};

string join(const vector<string>& v) {
    string s;
    for (auto& x : v) s += (s.empty() ? "" : ", ") + x;
    return s;
}

class Worker {
    deque<QueueMessage>& high; deque<QueueMessage>& low;
    FakeProvider& provider; NotificationLog& log; int maxDeliveries;
public:
    Worker(deque<QueueMessage>& h, deque<QueueMessage>& l, FakeProvider& p, NotificationLog& lg, int max)
        : high(h), low(l), provider(p), log(lg), maxDeliveries(max) {}

    void drainAll() {
        while (!high.empty() || !low.empty()) {
            bool fromHigh = !high.empty();                      // high priority always first
            deque<QueueMessage>& queue = fromHigh ? high : low;
            QueueMessage msg = queue.front(); queue.pop_front();
            msg.deliveries++;
            const Notification& n = msg.n;
            char label[128];
            snprintf(label, sizeof label, "%-6s %s %s to %s:", fromHigh ? "[high]" : "[low]", n.id.c_str(), n.channel.c_str(), n.to.c_str());

            if (log.alreadySent(n.id)) { printf("%s already sent, duplicate skipped\n", label); continue; }

            string result = provider.send(n);
            if (result == "ok") {
                log.sent.push_back(n.id);
                printf("%s sent\n", label);
            } else if (result == "invalid-token") {             // permanent failure: never retry
                printf("%s invalid device token, removed (not retried)\n", label);
            } else if (msg.deliveries >= maxDeliveries) {       // "timeout": temporary failure, out of attempts
                log.deadLetters.push_back(n.id);
                printf("%s failed %d times, moved to the dead-letter queue\n", label, msg.deliveries);
            } else {
                queue.push_back(msg);                           // back on the queue for another try
                printf("%s provider timeout, will retry (attempt %d)\n", label, msg.deliveries);
            }
        }
    }
};

int main() {
    deque<QueueMessage> high, low;
    low.push_back({{"promo-1", "push", "u1"}});
    low.push_back({{"promo-2", "push", "u7"}});
    low.push_back({{"promo-3", "push", "u9"}});
    high.push_back({{"otp-77", "sms", "+91-98xxxx4321"}});
    high.push_back({{"otp-77", "sms", "+91-98xxxx4321"}});      // the caller retried the API call

    FakeProvider provider({{"otp-77", {"timeout", "ok"}},
                           {"promo-2", {"invalid-token"}},
                           {"promo-3", {"timeout", "timeout", "timeout"}}});
    NotificationLog log;
    Worker(high, low, provider, log, 3).drainAll();

    printf("Sent: %s | Dead letters: %s\n", join(log.sent).c_str(), join(log.deadLetters).c_str());
}
```

**Output**

```text
[high] otp-77 sms to +91-98xxxx4321: provider timeout, will retry (attempt 1)
[high] otp-77 sms to +91-98xxxx4321: sent
[high] otp-77 sms to +91-98xxxx4321: already sent, duplicate skipped
[low]  promo-1 push to u1: sent
[low]  promo-2 push to u7: invalid device token, removed (not retried)
[low]  promo-3 push to u9: provider timeout, will retry (attempt 1)
[low]  promo-3 push to u9: provider timeout, will retry (attempt 2)
[low]  promo-3 push to u9: failed 3 times, moved to the dead-letter queue
Sent: otp-77, promo-1 | Dead letters: promo-3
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
