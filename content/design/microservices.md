## Monolith vs microservices
A **monolith** is one deployable app — simple to build, test and deploy. **Microservices** are independently deployable services around business capabilities — teams scale independently, at the cost of distributed complexity. A **modular monolith** is often the right first step.

> **In real projects:** Most startups ship a modular monolith first; teams split services when they need independent deploys and scaling.

## API gateway
A single entry point that routes requests to services and handles auth, rate limiting and aggregation (YARP, Ocelot, Azure API Management).

> **In real projects:** One public entry point handles auth, rate limiting and routing to internal services.

## Service discovery
Services find each other by name, not hard-coded IPs (Kubernetes DNS, Consul, Aspire service discovery).

> **In real projects:** Services find each other by name in Kubernetes or Container Apps instead of hard-coded IPs.

## Saga pattern
Multi-service transactions as a chain of local transactions with **compensating actions** on failure (cancel payment if stock reservation fails).
- **Choreography**: services react to each other's events — no central brain, harder to follow.
- **Orchestration**: a coordinator tells each service what to do — explicit flow, a central dependency.

> **In real projects:** Booking a trip: flight, hotel and car steps with compensations if one fails.

## Circuit breaker
Stop calling a failing service for a while and fail fast, so one outage doesn't cascade (Polly / `AddStandardResilienceHandler`).

> **In real projects:** When the recommendations service is down, product pages still load — just without recommendations.

## Distributed tracing
Pass a trace ID through every call (W3C `traceparent`); OpenTelemetry stitches spans into one end-to-end view.

> **In real projects:** One trace id follows a request through 6 services to show where the 2 seconds went.

## Interview answers
- **When not to use microservices?** Small team, unclear domain boundaries, early-stage product, or no DevOps maturity (CI/CD, monitoring). The operational cost outweighs the benefit — start with a modular monolith.
- **Choreography vs orchestration?** Choreography: decentralised, services emit and react to events — loosely coupled, but the flow is implicit. Orchestration: an orchestrator drives each step — clear and easier to monitor, but more coupled.
