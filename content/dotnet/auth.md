## Authentication vs authorization
Authentication = **who are you?** (validating a token or cookie). Authorization = **what may you do?** (roles, policies).

> **In real projects:** Logging in proves who you are; "only managers can approve refunds" decides what you may do.

## JWT bearer tokens
A JWT is `header.payload.signature`, base64url encoded. The server signs it; clients send it as `Authorization: Bearer <token>`; the API validates the signature, issuer, audience and expiry — no session storage needed.

```csharp
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(o => o.TokenValidationParameters = new()
    {
        ValidIssuer = "shop", ValidAudience = "shop-api",
        IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(builder.Configuration["Jwt:Key"]!)),
    });
builder.Services.AddAuthorization();
app.UseAuthentication();
app.UseAuthorization();
```

> **In real projects:** SPAs and mobile apps send a JWT with every API call instead of a session cookie.

## ASP.NET Core Identity
A ready-made user store: password hashing, lockout, 2FA, email confirmation, roles — backed by EF Core. `MapIdentityApi<IdentityUser>()` adds register/login endpoints.

> **In real projects:** Ready-made user store with password hashing, lockout and 2FA for apps that manage their own logins.

## Roles, claims, policies
```csharp
[Authorize(Roles = "Admin")]
public IActionResult DeleteAll() => Ok();

builder.Services.AddAuthorizationBuilder()
    .AddPolicy("Over18", p => p.RequireClaim("age_verified", "true"));
[Authorize(Policy = "Over18")]
```

> **In real projects:** A policy "CanApproveRefund" checks role = Manager and claim region = the order's region.

## OAuth 2.0 and OpenID Connect
**OAuth 2.0** is for delegated authorization (an app gets an access token to call an API). **OpenID Connect** adds login on top (an ID token saying who the user is). Providers: Entra ID, Google, Auth0, Duende IdentityServer. Web apps use the Authorization Code flow with PKCE.

> **In real projects:** "Sign in with Microsoft/Google" and company SSO through Microsoft Entra ID.

## Refresh tokens
Access tokens are short-lived (5–60 min). A long-lived refresh token, stored securely, gets new access tokens without logging in again — and can be revoked.

> **In real projects:** Users stay logged in on mobile for weeks while access tokens expire every 15 minutes.

## Interview answers
- **How does JWT auth work?** The user logs in → the server issues a signed JWT with claims → the client sends it in the Authorization header → the API validates signature, expiry, issuer and audience, then builds `HttpContext.User` from the claims.
- **Role-based vs policy-based?** Roles check membership in a named role. Policies combine any requirements (claims, roles, custom logic like resource ownership) and are more flexible.
