## Key Vault secrets and certificates
Central, access-controlled storage for secrets, keys and certificates, with audit logs and rotation.

```csharp
builder.Configuration.AddAzureKeyVault(new Uri("https://kv-shop.vault.azure.net/"), new DefaultAzureCredential());
```

> **In real projects:** Connection strings, API keys and TLS certificates are stored and rotated in Key Vault.

## Managed identities
Azure gives your App Service/Function/Container App its own identity in Entra ID. Grant that identity access to Key Vault, SQL or Storage — **no passwords or connection secrets in config**.

> **In real projects:** The App Service connects to SQL and Storage with no passwords anywhere in config.

## Azure RBAC
Role assignments = **who** (user, group, managed identity) + **what role** (Reader, Contributor, Key Vault Secrets User, Storage Blob Data Contributor) + **scope** (subscription, resource group, resource). Grant the least privilege.

> **In real projects:** Developers can read production logs but not delete databases.

## DefaultAzureCredential
One credential class that tries, in order: environment variables → managed identity → Visual Studio / Azure CLI login. The same code works on your laptop (`az login`) and in Azure (managed identity).

> **In real projects:** The same code uses your Visual Studio login locally and the managed identity in Azure.

## Interview answers
- **How does managed identity remove passwords?** The Azure platform issues and rotates tokens for the app's identity automatically; the app asks the local identity endpoint for a token and uses it to call Key Vault/SQL/Storage, which trust Entra ID — no secret is ever stored.
