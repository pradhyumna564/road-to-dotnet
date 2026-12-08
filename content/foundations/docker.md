## Images vs containers
An **image** is a read-only template (your app + runtime). A **container** is a running instance of an image. One image → many containers.

## Dockerfile for an ASP.NET Core app
```dockerfile
FROM mcr.microsoft.com/dotnet/aspnet:9.0
WORKDIR /app
COPY ./publish .
EXPOSE 8080
ENTRYPOINT ["dotnet", "Shop.Api.dll"]
```

## Multi-stage builds
Build with the big SDK image, run with the small runtime image.

```dockerfile
FROM mcr.microsoft.com/dotnet/sdk:9.0 AS build
WORKDIR /src
COPY . .
RUN dotnet publish -c Release -o /out

FROM mcr.microsoft.com/dotnet/aspnet:9.0
WORKDIR /app
COPY --from=build /out .
ENTRYPOINT ["dotnet", "Shop.Api.dll"]
```

## Volumes and networks
- **Volume**: storage that survives container restarts (e.g. SQL Server data).
- **Network**: containers on the same network reach each other by name (`Server=sqlserver`).

## docker compose with SQL Server and Redis
```yaml
services:
  api:
    build: .
    ports: ["8080:8080"]
    environment:
      ConnectionStrings__Db: "Server=sql;Database=Shop;User=sa;Password=${SA_PASSWORD};TrustServerCertificate=true"
    depends_on: [sql, redis]
  sql:
    image: mcr.microsoft.com/mssql/server:2022-latest
    environment: { ACCEPT_EULA: "Y", MSSQL_SA_PASSWORD: "${SA_PASSWORD}" }
  redis:
    image: redis:7
```
`docker compose up -d` starts all three.

## Interview answers
- **Container vs VM?** A VM virtualises hardware and runs a full OS. A container shares the host OS kernel and isolates just the process — much lighter and faster to start.
- **Why multi-stage builds?** The final image only has the runtime and compiled app, not the SDK and source — smaller, faster to pull, smaller attack surface.
