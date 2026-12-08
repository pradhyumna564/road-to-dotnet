## appsettings.json and environments
```json
{
  "ConnectionStrings": { "Db": "Server=.;Database=Shop;Trusted_Connection=true;TrustServerCertificate=true" },
  "Smtp": { "Host": "smtp.example.com", "Port": 587 }
}
```
Sources load in order, later ones win: `appsettings.json` → `appsettings.{Env}.json` → user secrets (dev) → environment variables → command-line args.

## User secrets
Keep passwords out of source control in development:

```bash
dotnet user-secrets init
dotnet user-secrets set "Smtp:Password" "s3cret"
```

## IOptions, IOptionsSnapshot, IOptionsMonitor
- `IOptions<T>`: read once, singleton.
- `IOptionsSnapshot<T>`: re-read per request (scoped).
- `IOptionsMonitor<T>`: singleton that sees live changes, with an `OnChange` callback.

```csharp
builder.Services.AddOptions<SmtpOptions>().BindConfiguration("Smtp").ValidateDataAnnotations().ValidateOnStart();
```

## Environment variables
Nested keys use a double underscore: `Smtp__Host=smtp.prod.com`. That's how containers and Azure App Service pass settings.

## Interview answers
- **IOptions vs IOptionsSnapshot vs IOptionsMonitor?** IOptions: one value for the app's life. IOptionsSnapshot: recomputed per request, so file changes are picked up per request. IOptionsMonitor: singleton with current value and change notifications — usable in singletons.
