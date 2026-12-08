## L4 vs L7
**L4** balances by IP/port (fast, protocol-agnostic — Azure Load Balancer). **L7** understands HTTP: routes by path/host/header, terminates TLS, does sticky sessions (Application Gateway, Front Door, Nginx, YARP).

> **In real projects:** An L7 balancer (App Gateway, YARP) can route /api to one service and /images to another; L4 just forwards TCP.

## Round robin, least connections, consistent hashing
- **Round robin**: next server in turn.
- **Least connections**: the server with the fewest active connections.
- **Consistent hashing**: the same key always goes to the same server, and adding/removing a server only moves ~1/N of the keys — used for caches and sharding.

> **In real projects:** Consistent hashing sends the same user to the same cache node, keeping hit rates high.

## Health checks
The balancer probes `/health` and stops sending traffic to failing instances.

> **In real projects:** A crashed instance is taken out of rotation within seconds, so users don't see errors.

## Sticky sessions
Pin a user to one server. Works around in-memory state but hurts even distribution and failover — prefer stateless services with a shared session store (Redis).

> **In real projects:** Old apps storing session in memory need stickiness; stateless APIs with Redis sessions don't.
