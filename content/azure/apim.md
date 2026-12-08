## Products and subscriptions
API Management publishes your APIs. **Products** bundle APIs with usage terms; consumers get **subscription keys**; a developer portal documents everything.

## Policies
XML pipelines on inbound/backend/outbound/on-error: validate JWT, rewrite URLs, transform payloads, cache responses, set headers, mock responses.

```xml
<inbound>
  <validate-jwt header-name="Authorization" failed-validation-httpcode="401" />
  <rate-limit-by-key calls="100" renewal-period="60" counter-key="@(context.Subscription.Id)" />
</inbound>
```

## Rate limiting at the gateway
`rate-limit-by-key` (short bursts) and `quota-by-key` (monthly limits) protect backends before traffic reaches them.
