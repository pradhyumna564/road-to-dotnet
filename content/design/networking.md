## DNS
Maps names to IPs; can also route traffic geographically (Azure Traffic Manager, Route 53).

## CDN
Edge servers cache static content (and sometimes API responses) close to users. Cuts latency and origin load.

## Forward vs reverse proxy
A **forward** proxy acts for clients (a corporate proxy). A **reverse** proxy acts for servers: TLS termination, load balancing, caching, WAF (Nginx, YARP, Azure Front Door, Application Gateway).

## TCP vs UDP
TCP: reliable, ordered, connection-based (HTTP, databases). UDP: fast, no guarantees (video calls, DNS, gaming). HTTP/3 runs on QUIC over UDP.

## WebSockets, long polling, SSE
- **Polling**: client asks every N seconds — simple, wasteful.
- **Long polling**: the server holds the request until there's data.
- **SSE**: server → client one-way stream over HTTP.
- **WebSockets**: full two-way, persistent connection (SignalR uses it).

## Interview answers
- **Reverse proxy vs load balancer?** A load balancer spreads traffic across servers; a reverse proxy is a broader front door (TLS, caching, routing, compression). Most reverse proxies also load-balance.
