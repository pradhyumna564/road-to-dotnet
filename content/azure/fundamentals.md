## Subscriptions, resource groups, regions
**Tenant** (your organisation's Entra ID) → **subscriptions** (billing boundary) → **resource groups** (a folder of resources sharing a lifecycle) → **resources**. Pick a **region** close to users (Central India, South India); use **availability zones** for resilience.

> **In real projects:** One resource group per environment (rg-shop-prod) makes cost tracking and clean-up easy.

## Azure portal, CLI, PowerShell
```bash
az login
az group create -n rg-shop-dev -l centralindia
az webapp list -g rg-shop-dev -o table
```

> **In real projects:** Scripts with `az` commands recreate environments reliably; the portal is for exploring.

## ARM templates and Bicep
Infrastructure as code. **Bicep** is the readable language that compiles to ARM JSON.

```bicep
param location string = resourceGroup().location
resource plan 'Microsoft.Web/serverfarms@2023-12-01' = {
  name: 'plan-shop'
  location: location
  sku: { name: 'B1' }
  kind: 'linux'
  properties: { reserved: true }
}
```
`az deployment group create -g rg-shop-dev -f main.bicep`

> **In real projects:** Infrastructure reviewed in pull requests like application code.

## Pricing and free tier
Pay-as-you-go per resource. The free account gives credit plus always-free services (Functions consumption grants, App Service F1). Set **budgets and alerts** in Cost Management; delete dev resource groups when done.

> **In real projects:** Budgets and alerts stop a forgotten test VM from burning money.

## AZ-900 concepts
Cloud models (IaaS, PaaS, SaaS), shared responsibility, high availability, scalability, elasticity, CapEx vs OpEx, governance (Azure Policy, tags, locks, RBAC).

> **In real projects:** Shared vocabulary (IaaS/PaaS/SaaS, regions, SLAs) used in every cloud discussion.
