## What the capstone is
**In plain words:** The **capstone** is one **complete, realistic project** that uses everything from this track: a clean structure, EF Core with SQL Server, JWT auth, validation, error handling, logging, caching, background jobs, tests, CI and deployment. It's the project you **show in interviews** and talk through in detail: "Tell me about something you built."

> **Real life:** After learning to chop, fry and bake separately, a cooking student runs a full dinner service on their own. That's what interviewers want to hear about.

**What makes it stand out:**
- It **runs**: a live URL, or `docker compose up` works first time.
- It has a **README** with the architecture diagram, design decisions and how to run it.
- It has **tests** and a **green CI badge**.
- You can explain **why** you made each choice, and what you'd do differently at 10× scale.

> Remember: one finished, deployed, tested project you can explain beats five half-done tutorials.

## Pick a domain: QuickBite Orders
**In plain words:** Choose a domain with **real business rules**, not just CRUD. This track has used QuickBite (food delivery), and it works well. E-commerce orders, a clinic appointment system or event ticketing are good alternatives.

**Scope (the minimum viable version):**

| Area | Features |
|---|---|
| Accounts | Register, log in (JWT + refresh token), roles: Customer, RestaurantOwner, Admin |
| Restaurants and menu | Owners manage their own restaurant's menu; public browsing with search, filter and paging |
| Cart and orders | Place an order (validation, price computed **on the server**), view my orders, cancel before preparation |
| Order lifecycle | Placed → Accepted → Preparing → OutForDelivery → Delivered (or Cancelled), enforced in the domain |
| Notifications | Email receipt sent by a background worker; live status updates via SignalR (stretch) |
| Admin | Basic stats endpoint: orders per day, revenue per city |

**Business rules to implement (these make it interesting):**
- An order has 1–50 lines, each with quantity 1–20, all from **one** restaurant.
- Delivery is free above ₹500, otherwise ₹40; this setting comes from options, not hard-coded.
- Customers can cancel only while Placed or Accepted.
- Owners can only change **their own** restaurant's menu and orders (resource-based authorization).
- Prices are snapshotted on the order line, so later menu price changes don't alter past orders.

> Remember: pick a domain with rules and states, write the rules down first, and keep the first version small.

## Architecture and project layout
**In plain words:** Use a **lightweight clean architecture**: a rich domain at the centre, features as vertical slices around it, and infrastructure at the edge. It's realistic without being over-engineered.

```text
QuickBite/
 ├─ src/
 │   ├─ QuickBite.Domain/            Order (aggregate), OrderLine, Money, OrderStatus, domain exceptions/events
 │   ├─ QuickBite.Application/       Features/Orders/PlaceOrder.cs, CancelOrder.cs, GetMyOrders.cs ...
 │   │                               interfaces: IEmailSender, IClock (TimeProvider), IAppDbContext
 │   ├─ QuickBite.Infrastructure/    AppDbContext + configurations + migrations, SmtpEmailSender, outbox worker
 │   └─ QuickBite.Api/               Program.cs, endpoint groups, auth, ProblemDetails, rate limiting, OpenAPI
 ├─ tests/
 │   ├─ QuickBite.Domain.Tests/      pure unit tests of rules (xUnit)
 │   └─ QuickBite.Api.Tests/         WebApplicationFactory + Testcontainers (SQL Server)
 ├─ docker-compose.yml               api + sqlserver + redis + seq
 ├─ .github/workflows/ci.yml
 └─ README.md                        diagram, decisions, how to run, API examples
```

```text
 Request flow for POST /api/orders
 Client ──JWT──▶ Api endpoint ──▶ validation ──▶ PlaceOrder handler
                                                   │ loads menu prices (server-side)
                                                   │ Order.Create(...) enforces rules
                                                   │ SaveChanges + outbox message (one transaction)
                 201 Created ◀─────────────────────┘
 Outbox worker ──▶ sends receipt email, pushes SignalR "StatusChanged"
```

Building blocks from this track, and where each is used:

| Lesson | Used for |
|---|---|
| DI, configuration, options | `DeliveryOptions` validated at startup; services registered per feature |
| Web APIs, validation, DTOs | Minimal API groups, request/response records, validation filter |
| Error handling | `IExceptionHandler` mapping domain exceptions → ProblemDetails |
| EF Core | Fluent configurations, migrations, projections, AsNoTracking, RowVersion on menu items |
| Auth | Identity API endpoints or custom JWT, policies, ownership checks |
| Logging, health checks | Serilog to the console (JSON) + Seq, `/health/live`, `/health/ready` |
| Caching | HybridCache for public menus, invalidated by tag on menu edits |
| Background jobs | Outbox processor (`BackgroundService`), abandoned-order cleanup |
| API extras | OpenAPI + Scalar, versioning `/api/v1`, rate limiting on login, CORS for the frontend |

> Remember: domain in the middle, features as slices, infrastructure at the edge, with each lesson visibly used somewhere.

## Build it in milestones
**In plain words:** Build in **small, working steps**, committing and pushing as you go. Each milestone ends with something that runs and is tested.

| # | Milestone | Done when |
|---|---|---|
| 1 | Solution skeleton, Domain `Order` with rules + unit tests | `dotnet test` green; rules covered |
| 2 | EF Core + SQL Server in Docker, migrations, seed data | `docker compose up` + `dotnet ef database update` works |
| 3 | Public menu endpoints with paging/filtering, OpenAPI docs | Browse menus in Scalar |
| 4 | Auth: register/login, JWT, roles, policies | Protected endpoints return 401/403 correctly |
| 5 | Place/cancel/list orders, ProblemDetails, validation | Integration tests with Testcontainers pass |
| 6 | Logging, health checks, caching, rate limiting | Logs searchable in Seq; menu cached and invalidated |
| 7 | Outbox + email worker (+ SignalR stretch) | Receipt "sent" (use a fake SMTP like smtp4dev or Mailpit) |
| 8 | CI pipeline + Dockerfile + deploy | Green badge; live URL in the README |

> **Watch out:** Don't start with microservices, Kubernetes or event sourcing. A well-structured **modular monolith** that's finished and deployed impresses far more than an unfinished distributed system.

> Remember: small milestones, each running and tested; finish before you polish.

## Tests and CI
**In plain words:** Tests prove the rules work, and **CI** (Continuous Integration) runs them automatically on every push, so the main branch is always working.

```yaml
# .github/workflows/ci.yml
name: ci
on: [push, pull_request]
jobs:
  build-test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-dotnet@v4
        with: { dotnet-version: '10.0.x' }
      - run: dotnet restore
      - run: dotnet build --no-restore -c Release -warnaserror
      - run: dotnet test --no-build -c Release --logger trx --collect:"XPlat Code Coverage"   # Testcontainers works on GitHub runners (Docker available)
      - run: dotnet list package --vulnerable --include-transitive
```

What to test:

| Test | Examples |
|---|---|
| Domain unit tests | Can't cancel after Preparing; qty 0 rejected; free delivery at ₹500 |
| Integration tests | POST /orders → 201 and saved; other user's order → 404; invalid body → 400 ProblemDetails |
| Auth tests | No token → 401; customer on admin endpoint → 403 |

> Remember: unit tests for rules, integration tests for endpoints against a real database, all run in CI on every push.

## Docker and deployment to Azure
**In plain words:** Package the API as a **Docker image** so it runs the same everywhere, then deploy it to the cloud. **Azure Container Apps** or **Azure App Service** with **Azure SQL** is a simple, realistic setup.

```dockerfile
# Dockerfile: build with the SDK image, run on the small runtime image
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src
COPY . .
RUN dotnet publish src/QuickBite.Api -c Release -o /app

FROM mcr.microsoft.com/dotnet/aspnet:10.0
WORKDIR /app
COPY --from=build /app .
USER $APP_UID                                   # don't run as root
EXPOSE 8080
ENTRYPOINT ["dotnet", "QuickBite.Api.dll"]
```

```yaml
# docker-compose.yml: the whole system locally with one command
services:
  api:
    build: .
    ports: ["8080:8080"]
    environment:
      ASPNETCORE_ENVIRONMENT: Development
      ConnectionStrings__Db: "Server=db;Database=QuickBite;User Id=sa;Password=${SA_PASSWORD};TrustServerCertificate=True"
      ConnectionStrings__Redis: "redis:6379"
    depends_on: [db, redis]
  db:
    image: mcr.microsoft.com/mssql/server:2022-latest
    environment: { ACCEPT_EULA: "Y", MSSQL_SA_PASSWORD: "${SA_PASSWORD}" }
  redis:
    image: redis:7
  seq:
    image: datalust/seq
    environment: { ACCEPT_EULA: "Y" }
    ports: ["5341:80"]
```

Production setup on Azure:

| Piece | Azure service |
|---|---|
| API container | Azure Container Apps (or App Service for Containers) |
| Database | Azure SQL Database |
| Cache | Azure Cache for Redis (optional at first) |
| Secrets | Key Vault + managed identity |
| Logs, traces, metrics | Application Insights (OpenTelemetry exporter) |
| Images | Azure Container Registry or GitHub Container Registry |
| Deployment | GitHub Actions: build image → push → deploy, then apply the migration script |

> **Watch out:** Keep cloud costs low: use free or basic tiers, scale to zero on Container Apps, and **delete resources** you're not using. Set a budget alert in the Azure portal.

> Remember: Dockerfile (SDK build → runtime image), docker compose for local, Container Apps + Azure SQL + Key Vault + App Insights in the cloud, deployed by CI.

## Presenting it in interviews
**In plain words:** Prepare a **2-minute walkthrough** and be ready for deep-dive questions.

| Be ready to explain | Example answer outline |
|---|---|
| Architecture choice | "Modular monolith with clean-architecture layers and vertical slices, because one team, one database, rich rules..." |
| One hard problem you solved | "Double submissions created duplicate orders, so I added idempotency keys..." |
| Data and performance | "Menus are cached with HybridCache and tag invalidation; order history uses keyset paging and projections..." |
| Security | "JWT with 15-minute tokens and rotating refresh tokens; ownership checks on every order query; rate-limited login..." |
| Testing | "Domain rules unit-tested; endpoints integration-tested against SQL Server in Testcontainers in CI..." |
| What you'd change at scale | "Split notifications into a worker service, add read replicas, move to Service Bus..." |

> Remember: a short story (problem → design → trade-offs → results), plus honest "what I'd do next".
