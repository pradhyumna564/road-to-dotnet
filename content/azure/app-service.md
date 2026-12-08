## App Service plans
The plan is the VM capacity you pay for (tier: F1/B1/S1/P1v3; OS: Windows/Linux). Several apps can share one plan.

> **In real projects:** Several small internal APIs share one plan to save cost.

## Deployment slots
A staging slot runs a copy of your app with its own URL. Deploy there, warm up, test, then **swap** with production — zero downtime and instant rollback by swapping back.

> **In real projects:** Deploy to a staging slot, warm it up, then swap into production with zero downtime.

## Scaling
Scale **up** (bigger tier) or **out** (more instances, manual or autoscale on CPU/requests/schedule).

> **In real projects:** Autoscale out to 5 instances during office hours and back to 2 at night.

## App settings and connection strings
Set in the portal or CLI; they become environment variables and override appsettings.json (`Smtp__Host`). Mark settings "slot specific" so they don't move with a swap. Reference Key Vault secrets: `@Microsoft.KeyVault(SecretUri=...)`.

```bash
az webapp up -n shop-api-dev -g rg-shop-dev --runtime "DOTNETCORE:9.0"
```

> **In real projects:** Production secrets set in App Service configuration or Key Vault references override appsettings.json.

## Interview answers
- **What are deployment slots for?** Zero-downtime deployments: deploy to staging, verify and warm up, then swap into production; swap back to roll back.
