## GitHub Actions workflows
```yaml
name: build-and-deploy
on: { push: { branches: [main] } }
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-dotnet@v4
        with: { dotnet-version: '9.0.x' }
      - run: dotnet test --configuration Release
      - run: dotnet publish src/Shop.Api -c Release -o out
      - uses: azure/login@v2
        with: { client-id: ${{ secrets.AZURE_CLIENT_ID }}, tenant-id: ${{ secrets.AZURE_TENANT_ID }}, subscription-id: ${{ secrets.AZURE_SUBSCRIPTION_ID }} }
      - uses: azure/webapps-deploy@v3
        with: { app-name: shop-api, package: out }
```
Use **OIDC federated credentials** (no long-lived secrets) for the Azure login.

> **In real projects:** Every push builds, tests and deploys the API to a staging slot automatically.

## Azure DevOps pipelines
YAML pipelines with stages (build → test → deploy dev → deploy prod), service connections, artifacts and Boards for work items. Still very common in Indian enterprise .NET shops.

> **In real projects:** Many enterprises run multi-stage YAML pipelines in Azure DevOps with approvals.

## Environments and approvals
Define `dev`, `staging`, `prod` environments; require manual approval or checks before prod; keep secrets per environment.

> **In real projects:** Production deploys wait for a lead's approval while staging deploys automatically.

## Infrastructure as code in pipelines
Run `az deployment group create -f main.bicep` (or Terraform) in the pipeline before deploying the app, so the infrastructure is versioned and reviewed like code.

> **In real projects:** Bicep templates create identical dev, test and prod environments from code.

## Interview answers
- **Walk through your CI/CD pipeline.** On every PR: restore, build, unit and integration tests, code analysis. On merge to main: build once, publish an artifact/container image, deploy to dev automatically, run smoke tests, then promote the same artifact to staging and production after approval, using deployment slots for zero downtime.
