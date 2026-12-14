## Authentication vs authorization
**In plain words:** Two different questions, always asked in this order:
- **Authentication (AuthN): "Who are you?"** Proving identity: a password, a token, a Google login.
- **Authorization (AuthZ): "What are you allowed to do?"** Checking permissions: can this user cancel *this* order, view the admin dashboard, edit this restaurant's menu?

> **Real life:** At an office, the security desk checks your ID card (authentication: you are Priya). Then your card only opens certain doors (authorization: Priya can enter floor 3, but not the server room).

```text
 Request with token ──▶ Authentication ──▶ HttpContext.User = Priya (customer, id 42)
                                  │ no / bad token → 401 Unauthorized ("I don't know who you are")
                                  ▼
                        Authorization ──▶ allowed? ──▶ endpoint runs
                                  │ known user, not allowed → 403 Forbidden ("I know you, but no")
```

```csharp
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme).AddJwtBearer(/* ... */);
builder.Services.AddAuthorization();

app.UseAuthentication();     // WHO  (must come first)
app.UseAuthorization();      // ALLOWED?

app.MapGet("/api/orders/mine", (ClaimsPrincipal user) => $"Orders for {user.Identity!.Name}")
   .RequireAuthorization();                         // any logged-in user
app.MapGet("/api/admin/stats", () => "secret stats")
   .RequireAuthorization(p => p.RequireRole("Admin"));
```

| Status | Means | Example |
|---|---|---|
| **401 Unauthorized** | Not authenticated (missing, invalid or expired token) | Calling `/orders/mine` without logging in |
| **403 Forbidden** | Authenticated, but not permitted | A customer calling `/admin/stats` |

> Remember: AuthN = who you are (401 if unknown); AuthZ = what you may do (403 if not allowed). Authentication middleware before authorization.

## JWT bearer tokens
**In plain words:** A **JWT** (JSON Web Token, said "jot") is a **signed digital pass**. After you log in, the server gives you a token containing facts about you (user id, name, roles, expiry time), **signed** with the server's secret key. On every request the app sends it in a header: `Authorization: Bearer <token>`. The API checks the signature and the expiry, and if both are fine it trusts the facts inside, **without asking the database**.

> **Real life:** A concert wristband. At the entrance they check your ticket once and put a tamper-proof band on you. Inside, staff only glance at the band (its colour shows VIP or general). They don't phone the ticket office each time. Cutting it off and gluing on a fake one doesn't work, because the band is "signed".

```text
 A JWT is three Base64Url parts joined by dots:   header.payload.signature

 header:    { "alg": "HS256", "typ": "JWT" }
 payload:   { "sub": "42", "name": "Priya", "role": "Customer",
              "iss": "https://auth.quickbite.dev", "aud": "quickbite-api",
              "exp": 1797240000 }                              ← expiry (Unix time)
 signature: HMACSHA256(header + "." + payload, secretKey)      ← proves nobody changed it
```

```text
 1. POST /auth/login {email, password}  ──▶  server checks password, creates a JWT (15 min) + refresh token
 2. App stores tokens
 3. GET /api/orders/mine
    Authorization: Bearer eyJhbGci...    ──▶  API: signature ok? not expired? issuer/audience right?
                                               → User = Priya, role Customer → endpoint runs
 4. Token expires → app uses the refresh token to get a new one (see below)
```

```csharp
// Validating JWTs in the API
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(o =>
    {
        o.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,  ValidIssuer = "https://auth.quickbite.dev",
            ValidateAudience = true, ValidAudience = "quickbite-api",
            ValidateLifetime = true, ClockSkew = TimeSpan.FromSeconds(30),
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(builder.Configuration["Jwt:Key"]!))
        };
    });
```

```csharp
// Issuing a JWT (in your login endpoint)
string CreateToken(User user, string key)
{
    var claims = new List<Claim>
    {
        new(JwtRegisteredClaimNames.Sub, user.Id.ToString()),
        new(JwtRegisteredClaimNames.Name, user.Name),
        new(ClaimTypes.Role, user.Role),
    };
    var creds = new SigningCredentials(new SymmetricSecurityKey(Encoding.UTF8.GetBytes(key)), SecurityAlgorithms.HmacSha256);
    var token = new JwtSecurityToken("https://auth.quickbite.dev", "quickbite-api", claims,
        expires: DateTime.UtcNow.AddMinutes(15), signingCredentials: creds);
    return new JwtSecurityTokenHandler().WriteToken(token);
}
```

> **Watch out:** A JWT is **signed, not encrypted**. Anyone can decode and read the payload (paste one into jwt.io), so never put passwords or personal secrets in it. And a JWT can't easily be "cancelled" before it expires, so keep access tokens **short-lived** (5–15 minutes).

> Remember: JWT = signed pass with claims and an expiry; sent as "Authorization: Bearer"; the API validates signature, issuer, audience and lifetime without a database call.

> **In real projects:** Most companies don't hand-write token issuing. They use an identity provider (Microsoft Entra ID, Auth0, Keycloak, Duende IdentityServer), and the API only *validates* tokens using the provider's published keys (`o.Authority = "https://..."`).

## Refresh tokens
**In plain words:** Short-lived access tokens are safer, but users shouldn't have to log in every 15 minutes. A **refresh token** is a long-lived, random, **one-time** token the app uses to get a **new access token** quietly. Refresh tokens are stored on the server side, so they *can* be revoked.

```text
 Access token (JWT)     15 min, sent with every request, not stored on the server
 Refresh token          e.g. 14 days, sent ONLY to /auth/refresh, stored (hashed) in the database

 POST /auth/refresh { refreshToken: "r1" }
   server: r1 valid, not used, not expired? → mark r1 used, issue access token + NEW refresh token r2  (rotation)
   if r1 was ALREADY used → token theft suspected → revoke the whole chain, force login
```

> **Watch out:** In browsers, keep refresh tokens in an **HttpOnly, Secure, SameSite** cookie, so JavaScript (and XSS attacks) can't read them. Don't put them in localStorage.

> Remember: short access token + rotating, revocable refresh token = security without constant logins.

## ASP.NET Core Identity
**In plain words:** **ASP.NET Core Identity** is a ready-made **user management system**: it stores users in your database (through EF Core), **hashes passwords** safely, and handles sign-up, login, lockout after failed attempts, email confirmation, password reset, two-factor authentication and roles. Since .NET 8 it can also expose ready-made API endpoints (`/register`, `/login`, `/refresh`).

```csharp
builder.Services.AddDbContext<AppDb>(o => o.UseSqlServer(builder.Configuration.GetConnectionString("Db")));
builder.Services.AddIdentityApiEndpoints<AppUser>(o =>
    {
        o.Password.RequiredLength = 10;
        o.Lockout.MaxFailedAccessAttempts = 5;
    })
    .AddRoles<IdentityRole>()
    .AddEntityFrameworkStores<AppDb>();

var app = builder.Build();
app.MapIdentityApi<AppUser>();          // POST /register, /login, /refresh, /manage/info ...

public class AppUser : IdentityUser { public string? DisplayName { get; set; } }
public class AppDb(DbContextOptions<AppDb> o) : IdentityDbContext<AppUser>(o) { }
```

| Option | Good when |
|---|---|
| ASP.NET Core Identity | Your own app with its own users; one API or a small system |
| External identity provider (Entra ID, Auth0, Keycloak) | Many apps sharing users, single sign-on, social logins, enterprise customers |

> **Watch out:** Never store passwords yourself in plain text or with a plain hash like SHA-256. Use Identity's `PasswordHasher` (PBKDF2 with salt and many iterations), or let an identity provider handle passwords.

> Remember: Identity = built-in user store, password hashing, lockout, 2FA and roles; or delegate all of it to an identity provider.

## Roles, claims and policies
**In plain words:** Three ways to describe what a user may do, from simplest to most flexible:
- A **role** is a group label: `Admin`, `RestaurantOwner`, `Customer`.
- A **claim** is any fact about the user, carried in the token: `restaurant_id = 7`, `plan = gold`, `email_verified = true`.
- A **policy** is a **named rule** built from roles, claims or custom code: "CanManageMenu = role RestaurantOwner AND has a restaurant_id claim".

```csharp
builder.Services.AddAuthorizationBuilder()
    .AddPolicy("AdminOnly", p => p.RequireRole("Admin"))
    .AddPolicy("GoldMember", p => p.RequireClaim("plan", "gold"))
    .AddPolicy("CanManageMenu", p => p.RequireRole("RestaurantOwner").RequireClaim("restaurant_id"));

app.MapGet("/api/admin/stats", () => "...").RequireAuthorization("AdminOnly");
app.MapGet("/api/offers/gold", () => "...").RequireAuthorization("GoldMember");

[Authorize(Policy = "CanManageMenu")]
[HttpPut("api/restaurants/{id:int}/menu")]
public IActionResult UpdateMenu(int id) => Ok();
```

**Resource-based authorization**: "can *this* owner edit *this* restaurant?" depends on the data, so check it in code with a handler:

```csharp
public class RestaurantOwnerHandler : AuthorizationHandler<SameOwnerRequirement, Restaurant>
{
    protected override Task HandleRequirementAsync(AuthorizationHandlerContext ctx, SameOwnerRequirement req, Restaurant r)
    {
        if (ctx.User.FindFirst("restaurant_id")?.Value == r.Id.ToString()) ctx.Succeed(req);
        return Task.CompletedTask;
    }
}
public class SameOwnerRequirement : IAuthorizationRequirement { }

// in the endpoint
var result = await authz.AuthorizeAsync(User, restaurant, new SameOwnerRequirement());
if (!result.Succeeded) return Forbid();                  // 403
```

| | Role-based | Policy-based |
|---|---|---|
| Rule | "is in role X" | Any combination of roles, claims, custom logic |
| Defined | On each endpoint (`[Authorize(Roles="Admin")]`) | Once, by name, in Program.cs |
| Change the rule | Edit every endpoint | Edit one policy |
| Resource checks | No | Yes (handlers with the resource) |

> Remember: roles = groups, claims = facts, policies = named rules combining them; check ownership of specific data with resource-based authorization.

> **In real projects:** "User A can see user B's order by changing the id in the URL" (IDOR) is one of the most common real security bugs. Always check ownership, not just "logged in".

## OAuth 2.0 and OpenID Connect
**In plain words:**
- **OAuth 2.0** is a standard for **delegated access**: "let this app call that API on my behalf", without giving the app your password. It's about **authorization**.
- **OpenID Connect (OIDC)** is a layer on top of OAuth 2.0 that adds **login**: it returns an **ID token** saying *who* the user is. It's about **authentication**.

"Sign in with Google/Microsoft" is OpenID Connect.

```text
 Authorization Code flow with PKCE (the standard for web and mobile apps)

 QuickBite app ──(1) redirect to login──▶ Identity provider (e.g. Microsoft Entra ID)
                                          user logs in, consents
 QuickBite app ◀──(2) one-time code─────
 QuickBite app ──(3) code + PKCE verifier──▶ token endpoint
               ◀──(4) ID token (who) + access token (what) + refresh token
 QuickBite app ──(5) Authorization: Bearer access token──▶ QuickBite API (validates it)
```

| Term | Meaning |
|---|---|
| Identity provider / authorization server | Logs users in and issues tokens (Entra ID, Google, Auth0, Keycloak) |
| Client | The app asking for tokens (QuickBite web/mobile app) |
| Resource server | The API that accepts access tokens (QuickBite.Api) |
| Scope | A permission the client asks for (`orders.read`) |
| ID token | OIDC: who the user is (for the client) |
| Access token | OAuth: what the client may call (for the API) |
| Client credentials flow | Service-to-service: no user involved, the app authenticates as itself |

> Remember: OAuth 2.0 = delegated access (access tokens); OIDC = login on top (ID tokens). Use Authorization Code + PKCE for user apps, Client Credentials for service-to-service.

## Interview answers
**How does JWT authentication work?**
After the user authenticates (with a password or an identity provider), the server issues a JWT. It's a Base64Url-encoded header and payload of claims (user id, roles, issuer, audience, expiry) plus a signature made with the server's secret or private key. The client sends it on each request in the `Authorization: Bearer` header. The API's JWT middleware verifies the signature and checks the issuer, audience and expiry, then builds `HttpContext.User` from the claims, so no session lookup is needed. Because tokens can't easily be revoked, access tokens are short-lived and paired with rotating refresh tokens. The payload is only signed, not encrypted, so it must not contain secrets.

**Role-based vs policy-based authorization?**
Role-based checks whether the user belongs to a named role, such as `[Authorize(Roles = "Admin")]`. It's simple, but the rules are scattered and limited to group membership. Policy-based defines named policies centrally that can combine roles, claims and custom requirements and handlers, including resource-based checks like "owns this restaurant". Endpoints reference the policy name, so rules are reusable, testable and changeable in one place. Roles are effectively a simple kind of policy.

**401 vs 403?**
401 Unauthorized means the request isn't authenticated: no token, or an invalid or expired one. 403 Forbidden means the user is authenticated but isn't allowed to perform this action.
