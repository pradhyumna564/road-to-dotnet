## SQL injection
Never build SQL by concatenating user input.

```csharp
// ✘ vulnerable
db.Database.ExecuteSqlRaw($"DELETE FROM Users WHERE Name = '{name}'");
// ✔ parameterised
db.Database.ExecuteSql($"DELETE FROM Users WHERE Name = {name}");   // FormattableString → parameters
```

> **In real projects:** String-concatenated SQL in a search box let attackers dump user tables — parameters prevent it.

## XSS and CSRF
- **XSS**: attacker's script runs in your page. Razor/Blazor/Angular/React encode output by default; never inject raw HTML from users; add a Content-Security-Policy header.
- **CSRF**: a malicious site makes the user's browser send an authenticated request. Matters for cookie auth — use antiforgery tokens and `SameSite` cookies. Bearer-token APIs are not affected.

> **In real projects:** Comment boxes that render raw HTML let attackers run scripts in other users' browsers.

## Secrets management
No secrets in code or appsettings in git. Development: user secrets. Production: Azure Key Vault + managed identity, or environment variables from the platform.

> **In real projects:** Connection strings live in Azure Key Vault, not in appsettings.json in Git.

## HTTPS and HSTS
```csharp
app.UseHsts();               // tells browsers: only ever use HTTPS for this site
app.UseHttpsRedirection();
```

> **In real projects:** Browsers refuse plain HTTP to your domain after HSTS, so logins can't be sniffed on café Wi-Fi.

## OWASP Top 10
Broken access control, cryptographic failures, injection, insecure design, security misconfiguration, vulnerable components, authentication failures, integrity failures, logging/monitoring failures, SSRF. The #1 in practice: checking that the user may access **this specific** resource (`order.CustomerId == currentUserId`).

> **In real projects:** Security reviews and pen-tests check your app against this list.

## Interview answers
- **How does EF Core prevent SQL injection?** LINQ queries and `FromSql`/`ExecuteSql` with interpolated strings send values as parameters, never as SQL text. Only `*Raw` methods with string concatenation are dangerous.
