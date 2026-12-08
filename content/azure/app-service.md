## App Service plans
The plan is the VM capacity you pay for (tier: F1/B1/S1/P1v3; OS: Windows/Linux). Several apps can share one plan.

## Deployment slots
A staging slot runs a copy of your app with its own URL. Deploy there, warm up, test, then **swap** with production — zero downtime and instant rollback by swapping back.

## Scaling
Scale **up** (bigger tier) or **out** (more instances, manual or autoscale on CPU/requests/schedule).

## App settings and connection strings
Set in the portal or CLI; they become environment variables and override appsettings.json (`Smtp__Host`). Mark settings "slot specific" so they don't move with a swap. Reference Key Vault secrets: `@Microsoft.KeyVault(SecretUri=...)`.

```bash
az webapp up -n shop-api-dev -g rg-shop-dev --runtime "DOTNETCORE:9.0"
```

## Interview answers
- **What are deployment slots for?** Zero-downtime deployments: deploy to staging, verify and warm up, then swap into production; swap back to roll back.
