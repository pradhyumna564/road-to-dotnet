## Application Insights
APM for your app: requests, dependencies (SQL, HTTP), exceptions, traces, live metrics, application map, availability tests.

```csharp
builder.Services.AddOpenTelemetry().UseAzureMonitor();   // Azure Monitor OpenTelemetry distro
```

> **In real projects:** See failed requests, slow dependencies and exceptions with the exact stack trace in production.

## Log Analytics and KQL
Logs land in a Log Analytics workspace; query them with **KQL**.

```kusto
requests
| where timestamp > ago(1h) and success == false
| summarize failures = count() by name, resultCode
| order by failures desc
```

> **In real projects:** A KQL query finds every 500 error for one customer in the last hour.

## Alerts
Metric alerts (CPU > 80%, 5xx rate) and log alerts (KQL query results) → action groups (email, Teams, PagerDuty, a Function).

> **In real projects:** On-call gets paged when the error rate exceeds 5% or the queue length keeps growing.

## Distributed tracing
Operation IDs flow across services, so Application Insights shows one end-to-end transaction (API → Service Bus → Function → SQL).

> **In real projects:** The end-to-end transaction view shows API → Service Bus → Function → SQL in one timeline.
