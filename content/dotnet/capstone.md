## Pick a domain (e.g. e-commerce orders)
Choose something with real rules: products, carts, orders, payments, stock. Write 5–10 user stories first ("As a customer I can place an order; stock must not go negative").

> **In real projects:** A realistic domain gives you real interview stories: stock races, payments, order states.

## Clean architecture + EF Core + SQL Server
Solution with Domain / Application / Infrastructure / Api projects, EF Core migrations, SQL Server in Docker for local development.

> **In real projects:** The most common stack in .NET job descriptions — proof you can build it end to end.

## JWT auth
Register/login endpoints issuing JWTs, `[Authorize]` on order endpoints, an Admin role for product management, and ownership checks (customers see only their own orders).

> **In real projects:** Shows you can secure an API the way real SPAs and mobile apps need.

## Tests and CI
Unit tests for domain rules, integration tests with WebApplicationFactory + Testcontainers, a GitHub Actions workflow running `dotnet test` on every push.

> **In real projects:** A green GitHub Actions badge and integration tests signal you work like a professional team member.

## Docker + deploy to Azure
Multi-stage Dockerfile → push to Azure Container Registry → run on Azure Container Apps or App Service, Azure SQL for the database, Key Vault for secrets, Application Insights for monitoring. Put the live link and an architecture diagram in the README — this project is what you'll talk about in interviews.

> **In real projects:** A live URL recruiters can click is worth more than any résumé bullet.
