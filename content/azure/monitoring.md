## Application Insights
APM for your app: requests, dependencies (SQL, HTTP), exceptions, traces, live metrics, application map, availability tests.

```csharp
builder.Services.AddOpenTelemetry().UseAzureMonitor();   // Azure Monitor OpenTelemetry distro
```

## Log Analytics and KQL
Logs land in a Log Analytics workspace; query them with **KQL**.

```kusto
requests
| where timestamp > ago(1h) and success == false
| summarize failures = count() by name, resultCode
| order by failures desc
```

## Alerts
Metric alerts (CPU > 80%, 5xx rate) and log alerts (KQL query results) → action groups (email, Teams, PagerDuty, a Function).

## Distributed tracing
Operation IDs flow across services, so Application Insights shows one end-to-end transaction (API → Service Bus → Function → SQL).
