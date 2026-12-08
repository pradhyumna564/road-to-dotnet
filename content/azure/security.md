## Key Vault secrets and certificates
Central, access-controlled storage for secrets, keys and certificates, with audit logs and rotation.

```csharp
builder.Configuration.AddAzureKeyVault(new Uri("https://kv-shop.vault.azure.net/"), new DefaultAzureCredential());
```

## Managed identities
Azure gives your App Service/Function/Container App its own identity in Entra ID. Grant that identity access to Key Vault, SQL or Storage — **no passwords or connection secrets in config**.

## Azure RBAC
Role assignments = **who** (user, group, managed identity) + **what role** (Reader, Contributor, Key Vault Secrets User, Storage Blob Data Contributor) + **scope** (subscription, resource group, resource). Grant the least privilege.

## DefaultAzureCredential
One credential class that tries, in order: environment variables → managed identity → Visual Studio / Azure CLI login. The same code works on your laptop (`az login`) and in Azure (managed identity).

## Interview answers
- **How does managed identity remove passwords?** The Azure platform issues and rotates tokens for the app's identity automatically; the app asks the local identity endpoint for a token and uses it to call Key Vault/SQL/Storage, which trust Entra ID — no secret is ever stored.
