## App registrations
Register your API and client apps in Entra ID: client ID, redirect URIs, exposed scopes (`api://shop/orders.read`), app roles, and secrets/certificates for confidential clients.

> **In real projects:** Each API and SPA is registered in Entra ID to get client ids, scopes and redirect URIs.

## OAuth flows
- **Authorization code + PKCE**: web apps and SPAs signing in users.
- **Client credentials**: service-to-service (daemon) with no user.
- **On-behalf-of**: an API calls another API as the signed-in user.
- **Device code**: devices without a browser.

> **In real projects:** SPAs use auth code + PKCE; background services use client credentials to call other APIs.

## Microsoft.Identity.Web
```csharp
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddMicrosoftIdentityWebApi(builder.Configuration.GetSection("AzureAd"));
```
Handles token validation, token acquisition for downstream APIs and caching.

> **In real projects:** A few lines protect an ASP.NET Core API with Entra ID tokens.

## B2C / External ID
**Entra External ID** (successor to Azure AD B2C) is for customer-facing sign-up/sign-in with social logins, custom branding and user flows.

> **In real projects:** Customer-facing apps let shoppers sign up with email or Google, separate from employee accounts.
