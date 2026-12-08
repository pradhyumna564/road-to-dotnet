## DNS
Maps names to IPs; can also route traffic geographically (Azure Traffic Manager, Route 53).

> **In real projects:** Traffic Manager and Front Door use DNS to send users to the nearest healthy region.

## CDN
Edge servers cache static content (and sometimes API responses) close to users. Cuts latency and origin load.

> **In real projects:** Video, images and static sites load fast worldwide from edge servers.

## Forward vs reverse proxy
A **forward** proxy acts for clients (a corporate proxy). A **reverse** proxy acts for servers: TLS termination, load balancing, caching, WAF (Nginx, YARP, Azure Front Door, Application Gateway).

> **In real projects:** Corporate proxies filter outgoing traffic; nginx/YARP sit in front of your APIs.

## TCP vs UDP
TCP: reliable, ordered, connection-based (HTTP, databases). UDP: fast, no guarantees (video calls, DNS, gaming). HTTP/3 runs on QUIC over UDP.

> **In real projects:** HTTP APIs use TCP for reliability; video calls and games use UDP because late data is useless.

## WebSockets, long polling, SSE
- **Polling**: client asks every N seconds — simple, wasteful.
- **Long polling**: the server holds the request until there's data.
- **SSE**: server → client one-way stream over HTTP.
- **WebSockets**: full two-way, persistent connection (SignalR uses it).

> **In real projects:** Live sports scores over SSE, chat over WebSockets, fallback to long polling on old networks.

## Interview answers
- **Reverse proxy vs load balancer?** A load balancer spreads traffic across servers; a reverse proxy is a broader front door (TLS, caching, routing, compression). Most reverse proxies also load-balance.
