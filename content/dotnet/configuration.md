## What configuration is
**In plain words:** **Configuration** is every setting your app needs that **shouldn't be hard-coded**: database connection strings, API keys, URLs of other services, feature switches, limits like "free delivery above ₹500". Keeping them outside the code means the **same build** can run on your laptop, a test server and production, each with its own values.

> **Real life:** A restaurant chain uses one recipe book everywhere (the code), but each branch has its own settings card: opening hours, local supplier phone numbers, the Wi-Fi password. Change the card, not the recipe book.

ASP.NET Core reads configuration from several **sources** and merges them into one big set of **key/value pairs**. **Later sources override earlier ones**:

```text
 1. appsettings.json                     base values for every environment
 2. appsettings.{Environment}.json       overrides for Development / Staging / Production
 3. User secrets                         (Development only) secrets on your laptop
 4. Environment variables                set by Docker, Kubernetes, Azure App Service
 5. Command-line arguments               dotnet run --Delivery:BaseFee=30
                         ▼
          one merged IConfiguration (the last source wins)
```

> Remember: settings live outside the code; several sources are merged, and later ones (env vars, command line) override earlier ones (json files).

> **In real projects:** Developers use appsettings + user secrets locally; servers get secrets from environment variables or a vault such as Azure Key Vault or AWS Secrets Manager.

## appsettings.json and environments
**In plain words:** `appsettings.json` holds the **default** settings. `appsettings.Development.json` and `appsettings.Production.json` contain **only the values that differ** in that environment. The environment name comes from `ASPNETCORE_ENVIRONMENT`.

```json
// appsettings.json (shared defaults)
{
  "ConnectionStrings": {
    "Db": "Server=localhost;Database=QuickBite;Trusted_Connection=True;TrustServerCertificate=True"
  },
  "Delivery": {
    "FreeDeliveryAbove": 500,
    "BaseFee": 40,
    "MaxDistanceKm": 12
  },
  "Logging": { "LogLevel": { "Default": "Information" } }
}
```

```json
// appsettings.Production.json (only what changes)
{
  "Delivery": { "MaxDistanceKm": 15 },
  "Logging": { "LogLevel": { "Default": "Warning" } }
}
```

Nested JSON becomes keys joined with **`:`**, so `Delivery:BaseFee` = `40`. Reading values directly:

```csharp
var builder = WebApplication.CreateBuilder(args);
IConfiguration config = builder.Configuration;

string? db = config.GetConnectionString("Db");                    // shortcut for "ConnectionStrings:Db"
decimal fee = config.GetValue<decimal>("Delivery:BaseFee");        // 40, converted to decimal
int maxKm = config.GetValue("Delivery:MaxDistanceKm", 10);         // with a default if missing
```

| Merged result in Production | Value | Came from |
|---|---|---|
| `Delivery:FreeDeliveryAbove` | 500 | appsettings.json |
| `Delivery:BaseFee` | 40 | appsettings.json |
| `Delivery:MaxDistanceKm` | 15 | appsettings.Production.json (override) |
| `Logging:LogLevel:Default` | Warning | appsettings.Production.json (override) |

> **Watch out:** Never commit real passwords or API keys in `appsettings.json`. It goes into Git, and anyone with repository access, or a leaked copy, can read them.

> Remember: appsettings.json = defaults; appsettings.{Env}.json = only the differences; keys are "Section:Key".

## User secrets (development)
**In plain words:** **User secrets** store sensitive values (your test API keys, a dev database password) in a file **on your own machine, outside the project folder**, so they can never be committed by accident. They're loaded automatically, but **only in the Development environment**.

```text
dotnet user-secrets init                                         # adds a UserSecretsId to the .csproj
dotnet user-secrets set "Payments:Razorpay:KeySecret" "test_abc123"
dotnet user-secrets set "ConnectionStrings:Db" "Server=localhost;Database=QuickBite;User Id=sa;Password=Dev#2026"
dotnet user-secrets list
```

```text
 Stored at:  Windows  %APPDATA%\Microsoft\UserSecrets\<UserSecretsId>\secrets.json
             Linux/macOS  ~/.microsoft/usersecrets/<UserSecretsId>/secrets.json
```

> **Watch out:** User secrets are **not encrypted**. They're just kept out of the repository. They're for development convenience, not for production.

> Remember: user secrets = dev-only secrets stored outside the repo, read like any other config key.

> **In real projects:** The README says "run these `dotnet user-secrets set` commands to get started", and each developer uses their own sandbox keys.

## Environment variables
**In plain words:** In servers and containers, settings are usually given as **environment variables**. Because `:` isn't allowed in variable names on every system, use a **double underscore `__`** for each level of nesting.

```text
 Config key                          Environment variable
 ──────────                          ────────────────────
 ConnectionStrings:Db          ──▶   ConnectionStrings__Db
 Delivery:BaseFee              ──▶   Delivery__BaseFee
 Payments:Razorpay:KeySecret   ──▶   Payments__Razorpay__KeySecret
```

```yaml
# docker-compose.yml
services:
  api:
    image: quickbite-api:1.4.0
    environment:
      ASPNETCORE_ENVIRONMENT: Production
      ConnectionStrings__Db: "Server=db;Database=QuickBite;User Id=app;Password=${DB_PASSWORD}"
      Delivery__BaseFee: "30"
```

Environment variables **override** the json files, so operators can change a value without rebuilding the app.

> Remember: env vars use `__` for nesting and override appsettings; this is how containers and cloud platforms configure apps.

> **In real projects:** Kubernetes injects them from Secrets and ConfigMaps, Azure App Service from "Application settings"; truly sensitive values come from Key Vault references.

## The options pattern: typed settings
**In plain words:** Reading `config["Delivery:BaseFee"]` all over the code is fragile: typos fail silently and everything is a string. Instead, create a class for each section, **bind** it once, **validate** it at startup, and inject it.

```csharp
public sealed class DeliveryOptions
{
    public const string Section = "Delivery";

    [Range(0, 5000)] public decimal FreeDeliveryAbove { get; init; }
    [Range(0, 500)]  public decimal BaseFee { get; init; }
    [Range(1, 50)]   public int MaxDistanceKm { get; init; }
}

builder.Services.AddOptions<DeliveryOptions>()
    .BindConfiguration(DeliveryOptions.Section)
    .ValidateDataAnnotations()
    .Validate(o => o.BaseFee < o.FreeDeliveryAbove, "BaseFee must be below FreeDeliveryAbove")
    .ValidateOnStart();                                   // app refuses to start with bad settings

public class DeliveryFeeService(IOptions<DeliveryOptions> options)
{
    public decimal FeeFor(decimal total, double km)
    {
        var o = options.Value;
        if (km > o.MaxDistanceKm) throw new InvalidOperationException("Too far to deliver");
        return total >= o.FreeDeliveryAbove ? 0 : o.BaseFee;
    }
}
```

> Remember: one class per settings section, bound and validated at startup, injected as `IOptions<T>`.

## IOptions vs IOptionsSnapshot vs IOptionsMonitor
**In plain words:** All three give you the same settings class. They differ in **when they notice changes** to the configuration (for example, someone edits `appsettings.json` on the server, or a remote config service pushes a new value).

| | `IOptions<T>` | `IOptionsSnapshot<T>` | `IOptionsMonitor<T>` |
|---|---|---|---|
| Lifetime | Singleton | Scoped | Singleton |
| Reads values | Once, at first use, never again | Fresh at the start of **each request** | Always the **current** value (`CurrentValue`) |
| Sees changes without restart? | ❌ | ✅ (next request) | ✅ (immediately, plus an `OnChange` callback) |
| Can inject into singletons? | ✅ | ❌ (scoped) | ✅ |
| Named options (`Get("name")`) | ❌ | ✅ | ✅ |
| Use for | Settings that never change while running (most) | Per-request settings in scoped services | Singletons and background services that must react to changes |

```csharp
// Changes picked up per request
public class MenuController(IOptionsSnapshot<DeliveryOptions> delivery) : ControllerBase { }

// A singleton that reacts to changes
public class SurgePricingService
{
    private DeliveryOptions _current;
    public SurgePricingService(IOptionsMonitor<DeliveryOptions> monitor)
    {
        _current = monitor.CurrentValue;
        monitor.OnChange(updated => _current = updated);     // runs when the config changes
    }
}
```

> **Real life:** `IOptions` is a printed menu (fixed until reprinted, which means a restart); `IOptionsSnapshot` is the specials board checked each morning when the shift starts; `IOptionsMonitor` is a live digital board that updates the moment the manager changes it.

> Remember: IOptions = read once; Snapshot = per request (scoped); Monitor = live, with change notifications (singleton-safe).

> **In real projects:** Feature flags and rate limits often use `IOptionsMonitor` (or a feature-flag service), so ops can change them without redeploying.

## Secrets in production
**In plain words:** In production, secrets should come from a **secret store**, not from files. The app reads them at startup through a configuration provider, so your code still just reads normal config keys.

```csharp
// Azure Key Vault: secrets appear as normal configuration keys
builder.Configuration.AddAzureKeyVault(
    new Uri("https://quickbite-kv.vault.azure.net/"),
    new DefaultAzureCredential());                  // uses the app's managed identity: no password in config

// Key Vault secret "Payments--Razorpay--KeySecret" → config key "Payments:Razorpay:KeySecret"
```

| Where | Development | Production |
|---|---|---|
| Normal settings | appsettings.json | appsettings.json + appsettings.Production.json |
| Secrets | User secrets | Key Vault / AWS Secrets Manager / Kubernetes secrets → env vars |
| Per-deployment overrides | launchSettings.json | Environment variables |

> **Watch out:** Don't log the whole configuration at startup "for debugging": it prints every secret into your logs.

> Remember: same code reads the same keys everywhere; only the *source* of secrets changes between dev and production.

## Interview answers
**IOptions vs IOptionsSnapshot vs IOptionsMonitor?**
All three expose bound settings classes. `IOptions<T>` is a singleton that reads the values once and never updates, which suits settings that don't change while the app runs. `IOptionsSnapshot<T>` is scoped and recomputed for each request, so it picks up configuration changes on the next request and supports named options, but can't be injected into singletons. `IOptionsMonitor<T>` is a singleton that always returns the current value through `CurrentValue` and raises `OnChange` notifications, so it's used in singletons and background services that need live updates.

**Where does ASP.NET Core read configuration from, and which wins?**
By default from `appsettings.json`, then `appsettings.{Environment}.json`, then user secrets in Development, then environment variables, then command-line arguments. Sources added later override earlier ones, so environment variables and command-line arguments win over the json files.

**How do you keep secrets out of source control?**
Use user secrets during development, which are stored outside the project folder, and in production supply secrets through environment variables or a secret store like Azure Key Vault, ideally accessed with a managed identity so no credentials are stored in configuration at all. Never commit real secrets to appsettings files.
