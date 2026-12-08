## Pick a domain (e.g. e-commerce orders)
Choose something with real rules: products, carts, orders, payments, stock. Write 5–10 user stories first ("As a customer I can place an order; stock must not go negative").

## Clean architecture + EF Core + SQL Server
Solution with Domain / Application / Infrastructure / Api projects, EF Core migrations, SQL Server in Docker for local development.

## JWT auth
Register/login endpoints issuing JWTs, `[Authorize]` on order endpoints, an Admin role for product management, and ownership checks (customers see only their own orders).

## Tests and CI
Unit tests for domain rules, integration tests with WebApplicationFactory + Testcontainers, a GitHub Actions workflow running `dotnet test` on every push.

## Docker + deploy to Azure
Multi-stage Dockerfile → push to Azure Container Registry → run on Azure Container Apps or App Service, Azure SQL for the database, Key Vault for secrets, Application Insights for monitoring. Put the live link and an architecture diagram in the README — this project is what you'll talk about in interviews.
