## appsettings.json and environments
```json
{
  "ConnectionStrings": { "Db": "Server=.;Database=Shop;Trusted_Connection=true;TrustServerCertificate=true" },
  "Smtp": { "Host": "smtp.example.com", "Port": 587 }
}
```
Sources load in order, later ones win: `appsettings.json` → `appsettings.{Env}.json` → user secrets (dev) → environment variables → command-line args.

> **In real projects:** Different database and log settings for Development, Staging and Production from the same build.

## User secrets
Keep passwords out of source control in development:

```bash
dotnet user-secrets init
dotnet user-secrets set "Smtp:Password" "s3cret"
```

> **In real projects:** Keeping your local API keys out of Git while developing.

## IOptions, IOptionsSnapshot, IOptionsMonitor
- `IOptions<T>`: read once, singleton.
- `IOptionsSnapshot<T>`: re-read per request (scoped).
- `IOptionsMonitor<T>`: singleton that sees live changes, with an `OnChange` callback.

```csharp
builder.Services.AddOptions<SmtpOptions>().BindConfiguration("Smtp").ValidateDataAnnotations().ValidateOnStart();
```

> **In real projects:** Changing a feature-flag or rate-limit value in config without restarting the app (IOptionsMonitor).

## Environment variables
Nested keys use a double underscore: `Smtp__Host=smtp.prod.com`. That's how containers and Azure App Service pass settings.

> **In real projects:** Docker and Azure App Service inject connection strings as environment variables like `ConnectionStrings__Default`.

## Interview answers
- **IOptions vs IOptionsSnapshot vs IOptionsMonitor?** IOptions: one value for the app's life. IOptionsSnapshot: recomputed per request, so file changes are picked up per request. IOptionsMonitor: singleton with current value and change notifications — usable in singletons.
