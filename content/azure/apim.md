## Products and subscriptions
API Management publishes your APIs. **Products** bundle APIs with usage terms; consumers get **subscription keys**; a developer portal documents everything.

> **In real projects:** Partners get a subscription key for the "Partner API" product with its own quota.

## Policies
XML pipelines on inbound/backend/outbound/on-error: validate JWT, rewrite URLs, transform payloads, cache responses, set headers, mock responses.

```xml
<inbound>
  <validate-jwt header-name="Authorization" failed-validation-httpcode="401" />
  <rate-limit-by-key calls="100" renewal-period="60" counter-key="@(context.Subscription.Id)" />
</inbound>
```

> **In real projects:** Transforming headers, validating JWTs and caching responses at the gateway without changing backend code.

## Rate limiting at the gateway
`rate-limit-by-key` (short bursts) and `quota-by-key` (monthly limits) protect backends before traffic reaches them.

> **In real projects:** A free tier gets 1,000 calls/day and a paid tier 100,000, enforced by APIM.
