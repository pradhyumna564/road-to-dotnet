## L4 vs L7
**L4** balances by IP/port (fast, protocol-agnostic — Azure Load Balancer). **L7** understands HTTP: routes by path/host/header, terminates TLS, does sticky sessions (Application Gateway, Front Door, Nginx, YARP).

## Round robin, least connections, consistent hashing
- **Round robin**: next server in turn.
- **Least connections**: the server with the fewest active connections.
- **Consistent hashing**: the same key always goes to the same server, and adding/removing a server only moves ~1/N of the keys — used for caches and sharding.

## Health checks
The balancer probes `/health` and stops sending traffic to failing instances.

## Sticky sessions
Pin a user to one server. Works around in-memory state but hurts even distribution and failover — prefer stateless services with a shared session store (Redis).
