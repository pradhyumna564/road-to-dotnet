## Queues and workers
Services publish `NotifyUser` events → a notification service validates, checks preferences, renders the template → per-channel queues (email, SMS, push) → channel workers call providers (SendGrid, Twilio, FCM).

> **In real projects:** An order confirmation is queued; email, SMS and push workers send it without slowing checkout.

## Retries and dead letters
Retry transient provider failures with exponential backoff; after N attempts, move the message to a **dead-letter queue** for inspection. Deduplicate with a notification ID so retries don't send twice.

> **In real projects:** An SMS provider outage shouldn't lose OTPs: retry with backoff, then park failures for review.

## User preferences
A store of opt-ins per user, channel and category, quiet hours and an unsubscribe link (legally required for marketing email).

> **In real projects:** Users choose channels and quiet hours; the system respects "no marketing SMS at night".

## Templates
Templates with placeholders per channel and language, stored and versioned separately from code so the product team can edit them.

> **In real projects:** Marketing edits email templates with placeholders without a code deployment.
