## What is a load balancer?
**In plain words:** A **load balancer** sits in front of a group of identical servers and decides **which server handles each incoming request**, so no single server is overloaded, and so a dead server stops receiving traffic.

> **Real life:** The person at the entrance of a busy bank who says "Counter 3 is free, please go there." Customers don't pick a counter themselves; the greeter spreads them out and skips any counter whose clerk has gone on break.

**What it gives you:**
- **Scalability:** add more servers behind it to handle more traffic (horizontal scaling).
- **High availability:** if a server crashes, health checks notice and traffic goes to the others.
- **Zero-downtime deployments:** take servers out one at a time, update them, put them back.
- **One public address:** clients only know the load balancer, not the individual servers.

```text
                    users
                      │
              ┌───────▼───────┐
              │ Load balancer │   (itself redundant: 2+ instances)
              └───┬───┬───┬───┘
                  ▼   ▼   ▼
               API-1 API-2 API-3    ← identical, stateless
```

> **Watch out:** a single load balancer is itself a single point of failure. Production setups run load balancers in pairs (active-passive or active-active), or use a managed service (Azure Front Door, Application Gateway) that is already redundant.

> Remember: a load balancer spreads requests over healthy, identical servers.

## Layer 4 vs Layer 7 load balancing
**In plain words:** The numbers come from the network model's layers. The question is **how much of the request the load balancer reads** before choosing a server.
- **Layer 4 (transport):** looks only at IP addresses and ports (TCP/UDP). It doesn't open the request, so it's very fast, but it can't route by URL.
- **Layer 7 (application):** reads the full HTTP request: URL path, headers, cookies. It can make smart decisions ("`/api/orders` goes to the order servers") but does more work per request.

> **Real life:** A **Layer 4** mail room sorts letters by the address on the envelope only. A **Layer 7** mail room opens each letter, reads it, and sends complaints to Support and invoices to Accounts.

| | Layer 4 | Layer 7 |
|---|---|---|
| Looks at | IP + port | HTTP method, path, headers, cookies |
| Routing by URL / header | No | Yes (`/images/*` → image servers) |
| TLS (HTTPS) | Passes it through | Can terminate it (decrypt, inspect, re-encrypt) |
| Extras | — | Caching, compression, WAF, rewriting, sticky cookies |
| Speed | Fastest | Slightly slower (but usually fine) |
| Protocols | Any TCP/UDP (databases, games, gRPC) | HTTP/HTTPS (and WebSockets, gRPC over HTTP/2) |
| Azure | **Azure Load Balancer** | **Application Gateway**, **Front Door** |

**In QuickBite:** Front Door (L7) routes `/api/*` to the API cluster and `/images/*` to storage. Inside the cluster, an L4 load balancer spreads TCP connections to the SQL read replicas.

> Remember: L4 = fast, sees only IP/port; L7 = smart, reads HTTP (paths, headers, cookies).

## Load-balancing algorithms
**In plain words:** The rule the load balancer uses to choose the next server.

| Algorithm | How it picks | Good when | Weakness |
|---|---|---|---|
| **Round robin** | 1, 2, 3, 1, 2, 3… | Servers are identical, requests similar | Ignores how busy each server actually is |
| **Weighted round robin** | Bigger servers get more turns (e.g. 3:1) | Servers of different sizes | Weights are static |
| **Least connections** | The server with the fewest active requests | Requests vary in length (uploads, reports) | Needs connection tracking |
| **Least response time** | Fastest-responding server | Mixed performance | More monitoring overhead |
| **IP hash** | `hash(client IP) % servers` | Same client → same server | Uneven if many users share an IP; reshuffles when servers change |
| **Consistent hashing** | Hash on a ring (see below) | Caches and shards: same key → same node | More complex |

```csharp
// Round robin and least connections, in a few lines each (thread-safe enough for a demo)
public class RoundRobin
{
    private readonly string[] _servers; private int _next = -1;
    public RoundRobin(params string[] servers) => _servers = servers;
    public string Pick() => _servers[(int)((uint)Interlocked.Increment(ref _next) % _servers.Length)];
}

public class LeastConnections
{
    private readonly Dictionary<string, int> _active;
    public LeastConnections(params string[] servers) => _active = servers.ToDictionary(s => s, _ => 0);
    public string Pick()     { lock (_active) { var s = _active.MinBy(kv => kv.Value).Key; _active[s]++; return s; } }
    public void Done(string s) { lock (_active) _active[s]--; }      // call when the request finishes
}
```

```java
public class RoundRobin {
    private final List<String> servers; private final AtomicInteger next = new AtomicInteger();
    public RoundRobin(List<String> servers) { this.servers = servers; }
    public String pick() { return servers.get(Math.floorMod(next.getAndIncrement(), servers.size())); }
}
```

```python
import itertools

class RoundRobin:
    def __init__(self, servers):
        self._cycle = itertools.cycle(servers)
    def pick(self):
        return next(self._cycle)

class LeastConnections:
    def __init__(self, servers):
        self.active = {s: 0 for s in servers}
    def pick(self):
        s = min(self.active, key=self.active.get)
        self.active[s] += 1
        return s
    def done(self, s):
        self.active[s] -= 1
```

### Run it: the complete program

`Main` plays the load balancer receiving requests. Round robin ignores how busy a server is; least connections sends each new request to the server with the fewest requests still running.

```csharp
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading;

public class RoundRobin
{
    private readonly string[] _servers; private int _next = -1;
    public RoundRobin(params string[] servers) => _servers = servers;
    public string Pick() => _servers[(int)((uint)Interlocked.Increment(ref _next) % _servers.Length)];
}

public class LeastConnections
{
    private readonly Dictionary<string, int> _active;
    public LeastConnections(params string[] servers) => _active = servers.ToDictionary(s => s, _ => 0);
    public string Pick()       { lock (_active) { var s = _active.MinBy(kv => kv.Value).Key; _active[s]++; return s; } }
    public void Done(string s) { lock (_active) _active[s]--; }      // call when the request finishes
    public string State()      { lock (_active) return string.Join(", ", _active.Select(kv => $"{kv.Key}={kv.Value}")); }
}

public static class Program
{
    public static void Main()
    {
        var rr = new RoundRobin("S1", "S2", "S3");
        Console.WriteLine("Round robin: " + string.Join(" ", Enumerable.Range(0, 6).Select(_ => rr.Pick())));

        var lc = new LeastConnections("S1", "S2", "S3");
        string a = lc.Pick(), b = lc.Pick(), c = lc.Pick();          // three slow requests start
        Console.WriteLine($"Least connections: {a} {b} {c}  [{lc.State()}]");
        lc.Done(b);                                                  // the request on S2 finishes
        Console.WriteLine($"S2 finished          [{lc.State()}]");
        Console.WriteLine($"Next request -> {lc.Pick()}  [{lc.State()}]");
    }
}
```

```java
import java.util.*;
import java.util.concurrent.atomic.AtomicInteger;

class RoundRobin {
    private final String[] servers; private final AtomicInteger next = new AtomicInteger(-1);
    RoundRobin(String... servers) { this.servers = servers; }
    String pick() { return servers[Math.floorMod(next.incrementAndGet(), servers.length)]; }
}

class LeastConnections {
    private final Map<String, Integer> active = new LinkedHashMap<>();
    LeastConnections(String... servers) { for (String s : servers) active.put(s, 0); }

    synchronized String pick() {
        String best = null;
        for (var e : active.entrySet()) if (best == null || e.getValue() < active.get(best)) best = e.getKey();
        active.merge(best, 1, Integer::sum);
        return best;
    }
    synchronized void done(String s) { active.merge(s, -1, Integer::sum); }    // call when the request finishes
    synchronized String state() {
        StringJoiner j = new StringJoiner(", ");
        active.forEach((k, v) -> j.add(k + "=" + v));
        return j.toString();
    }
}

public class Main {
    public static void main(String[] args) {
        RoundRobin rr = new RoundRobin("S1", "S2", "S3");
        StringJoiner picks = new StringJoiner(" ");
        for (int i = 0; i < 6; i++) picks.add(rr.pick());
        System.out.println("Round robin: " + picks);

        LeastConnections lc = new LeastConnections("S1", "S2", "S3");
        String a = lc.pick(), b = lc.pick(), c = lc.pick();          // three slow requests start
        System.out.println("Least connections: " + a + " " + b + " " + c + "  [" + lc.state() + "]");
        lc.done(b);                                                  // the request on S2 finishes
        System.out.println("S2 finished          [" + lc.state() + "]");
        String next = lc.pick();
        System.out.println("Next request -> " + next + "  [" + lc.state() + "]");
    }
}
```

```python
import itertools
import threading

class RoundRobin:
    def __init__(self, *servers):
        self._cycle = itertools.cycle(servers)
        self._lock = threading.Lock()
    def pick(self):
        with self._lock:
            return next(self._cycle)

class LeastConnections:
    def __init__(self, *servers):
        self.active = {s: 0 for s in servers}
        self._lock = threading.Lock()
    def pick(self):
        with self._lock:
            s = min(self.active, key=self.active.get)   # fewest running requests (first one wins a tie)
            self.active[s] += 1
            return s
    def done(self, s):                                  # call when the request finishes
        with self._lock:
            self.active[s] -= 1
    def state(self):
        return ", ".join(f"{k}={v}" for k, v in self.active.items())


if __name__ == "__main__":
    rr = RoundRobin("S1", "S2", "S3")
    print("Round robin: " + " ".join(rr.pick() for _ in range(6)))

    lc = LeastConnections("S1", "S2", "S3")
    a, b, c = lc.pick(), lc.pick(), lc.pick()          # three slow requests start
    print(f"Least connections: {a} {b} {c}  [{lc.state()}]")
    lc.done(b)                                          # the request on S2 finishes
    print(f"S2 finished          [{lc.state()}]")
    nxt = lc.pick()
    print(f"Next request -> {nxt}  [{lc.state()}]")
```

```cpp
#include <atomic>
#include <iostream>
#include <mutex>
#include <string>
#include <utility>
#include <vector>
using namespace std;

class RoundRobin {
public:
    explicit RoundRobin(vector<string> servers) : servers_(move(servers)) {}
    string pick() { return servers_[next_++ % servers_.size()]; }
private:
    vector<string> servers_;
    atomic<unsigned> next_{0};
};

class LeastConnections {
public:
    explicit LeastConnections(const vector<string>& servers) { for (auto& s : servers) active_.push_back({s, 0}); }
    string pick() {
        lock_guard<mutex> g(lock_);
        auto* best = &active_[0];
        for (auto& p : active_) if (p.second < best->second) best = &p;   // first one wins a tie
        best->second++;
        return best->first;
    }
    void done(const string& s) { lock_guard<mutex> g(lock_); for (auto& p : active_) if (p.first == s) p.second--; }
    string state() {
        lock_guard<mutex> g(lock_);
        string out;
        for (size_t i = 0; i < active_.size(); i++) out += (i ? ", " : "") + active_[i].first + "=" + to_string(active_[i].second);
        return out;
    }
private:
    vector<pair<string, int>> active_;
    mutex lock_;
};

int main() {
    RoundRobin rr({"S1", "S2", "S3"});
    cout << "Round robin:";
    for (int i = 0; i < 6; i++) cout << " " << rr.pick();
    cout << "\n";

    LeastConnections lc({"S1", "S2", "S3"});
    string a = lc.pick(), b = lc.pick(), c = lc.pick();          // three slow requests start
    cout << "Least connections: " << a << " " << b << " " << c << "  [" << lc.state() << "]\n";
    lc.done(b);                                                  // the request on S2 finishes
    cout << "S2 finished          [" << lc.state() << "]\n";
    string next = lc.pick();
    cout << "Next request -> " << next << "  [" << lc.state() << "]\n";
}
```

**Output**

```text
Round robin: S1 S2 S3 S1 S2 S3
Least connections: S1 S2 S3  [S1=1, S2=1, S3=1]
S2 finished          [S1=1, S2=0, S3=1]
Next request -> S2  [S1=1, S2=1, S3=1]
```

> Remember: round robin for equal, short requests; least connections when request durations vary; hashing when the **same key must hit the same server**.

## Consistent hashing
**The problem.** QuickBite stores cached menus on 4 cache servers, choosing the server with `hash(restaurantId) % 4`. Now a 5th server is added: `% 4` becomes `% 5`, and **almost every key** maps to a different server. Suddenly ~80% of cache lookups miss, and the database is flooded. That's called a "cache avalanche".

**In plain words:** **Consistent hashing** places servers and keys on a **circle** (a ring of hash values). Each key belongs to the **first server clockwise** from it. Adding or removing a server only moves the keys in **one slice** of the circle, about `1/N` of them, instead of nearly all.

> **Real life:** Houses on a circular road, each served by the next post office clockwise. If a new post office opens, only the houses between it and the previous office switch to the new one; everyone else keeps their post office.

```text
                 0
           S1 ●     ● key "R42" → goes clockwise → S2
         ●             ●
   S3  ●     the ring    ● S2
         ●             ●
           ●  key "R7" ● → S3
                ...
   Add S4 between S2 and S3 → only keys in that slice move to S4.
```

**Virtual nodes.** With few servers, the slices can be very uneven. So each server is placed on the ring many times (e.g. 100 "virtual nodes"), which spreads load evenly and spreads a dead server's keys across all the others.

```csharp
public class ConsistentHashRing
{
    private readonly SortedDictionary<uint, string> _ring = new();
    private readonly int _virtualNodes;
    public ConsistentHashRing(int virtualNodes = 100) => _virtualNodes = virtualNodes;

    private static uint Hash(string key)                                    // FNV-1a: simple and stable
    {
        uint h = 2166136261;
        foreach (char c in key) { h ^= c; h *= 16777619; }
        return h;
    }

    public void AddServer(string server)
    {
        for (int i = 0; i < _virtualNodes; i++) _ring[Hash($"{server}#{i}")] = server;
    }

    public void RemoveServer(string server)
    {
        for (int i = 0; i < _virtualNodes; i++) _ring.Remove(Hash($"{server}#{i}"));
    }

    public string GetServer(string key)
    {
        uint h = Hash(key);
        foreach (var point in _ring) if (point.Key >= h) return point.Value;   // first point clockwise
        return _ring.First().Value;                                             // wrapped around the circle
    }
}
```

```java
public class ConsistentHashRing {
    private final TreeMap<Integer, String> ring = new TreeMap<>();
    private final int virtualNodes;
    public ConsistentHashRing(int virtualNodes) { this.virtualNodes = virtualNodes; }

    private int hash(String key) { return key.hashCode() & 0x7fffffff; }   // use a better hash (e.g. Murmur) in production

    public void addServer(String server) {
        for (int i = 0; i < virtualNodes; i++) ring.put(hash(server + "#" + i), server);
    }
    public String getServer(String key) {
        Map.Entry<Integer, String> e = ring.ceilingEntry(hash(key));      // first point clockwise
        return (e != null ? e : ring.firstEntry()).getValue();             // wrap around
    }
}
```

```python
import bisect, hashlib

class ConsistentHashRing:
    def __init__(self, virtual_nodes=100):
        self.vn, self.keys, self.ring = virtual_nodes, [], {}

    @staticmethod
    def _hash(key):
        return int(hashlib.md5(key.encode()).hexdigest(), 16)

    def add_server(self, server):
        for i in range(self.vn):
            h = self._hash(f"{server}#{i}")
            self.ring[h] = server
            bisect.insort(self.keys, h)

    def get_server(self, key):
        i = bisect.bisect(self.keys, self._hash(key)) % len(self.keys)   # first point clockwise, wrapping
        return self.ring[self.keys[i]]
```

### Run it: the complete program

`Main` places 10,000 user keys on a ring of 3 cache servers, then adds a 4th server and counts how many keys had to move. With plain `hash % N`, about 75% of keys would move; here the only keys that move are the ones the new server takes over.

```csharp
using System;
using System.Collections.Generic;
using System.Linq;

public class ConsistentHashRing
{
    private readonly SortedDictionary<uint, string> _ring = new();
    private readonly int _virtualNodes;
    public ConsistentHashRing(int virtualNodes = 100) => _virtualNodes = virtualNodes;

    public static uint Hash(string key)                                    // FNV-1a: simple and stable
    {
        uint h = 2166136261;
        foreach (char c in key) { h ^= c; h *= 16777619; }
        return h;
    }

    public void AddServer(string server)
    {
        for (int i = 0; i < _virtualNodes; i++) _ring[Hash($"{server}#{i}")] = server;
    }

    public string GetServer(string key)
    {
        uint h = Hash(key);
        foreach (var point in _ring) if (point.Key >= h) return point.Value;   // first point clockwise
        return _ring.First().Value;                                             // wrapped around the circle
    }
}

public static class Program
{
    public static void Main()
    {
        var ring = new ConsistentHashRing();
        foreach (var s in new[] { "cache-A", "cache-B", "cache-C" }) ring.AddServer(s);

        var keys = Enumerable.Range(0, 10000).Select(i => $"user:{i}").ToList();
        var before = keys.ToDictionary(k => k, ring.GetServer);
        foreach (var g in before.Values.GroupBy(s => s).OrderBy(g => g.Key))
            Console.WriteLine($"{g.Key}: {g.Count()} keys");

        ring.AddServer("cache-D");                                  // scale out
        int moved = keys.Count(k => ring.GetServer(k) != before[k]);
        int toD = keys.Count(k => ring.GetServer(k) == "cache-D");
        Console.WriteLine($"After adding cache-D: {moved} of {keys.Count} keys moved, {toD} now on cache-D");
        Console.WriteLine($"user:42 lives on {ring.GetServer("user:42")}");
    }
}
```

```java
import java.util.*;

class ConsistentHashRing {
    private final TreeMap<Long, String> ring = new TreeMap<>();
    private final int virtualNodes;
    ConsistentHashRing(int virtualNodes) { this.virtualNodes = virtualNodes; }

    static long hash(String key) {                                       // FNV-1a, 32-bit, as an unsigned number
        int h = 0x811C9DC5;
        for (char c : key.toCharArray()) { h ^= c; h *= 16777619; }
        return Integer.toUnsignedLong(h);
    }

    void addServer(String server) {
        for (int i = 0; i < virtualNodes; i++) ring.put(hash(server + "#" + i), server);
    }

    String getServer(String key) {
        Map.Entry<Long, String> e = ring.ceilingEntry(hash(key));          // first point clockwise
        return e != null ? e.getValue() : ring.firstEntry().getValue();    // or wrap around the circle
    }
}

public class Main {
    public static void main(String[] args) {
        ConsistentHashRing ring = new ConsistentHashRing(100);
        for (String s : new String[] { "cache-A", "cache-B", "cache-C" }) ring.addServer(s);

        List<String> keys = new ArrayList<>();
        for (int i = 0; i < 10000; i++) keys.add("user:" + i);
        Map<String, String> before = new HashMap<>();
        Map<String, Integer> counts = new TreeMap<>();
        for (String k : keys) { String s = ring.getServer(k); before.put(k, s); counts.merge(s, 1, Integer::sum); }
        counts.forEach((s, n) -> System.out.println(s + ": " + n + " keys"));

        ring.addServer("cache-D");                                  // scale out
        int moved = 0, toD = 0;
        for (String k : keys) {
            String now = ring.getServer(k);
            if (!now.equals(before.get(k))) moved++;
            if (now.equals("cache-D")) toD++;
        }
        System.out.println("After adding cache-D: " + moved + " of " + keys.size() + " keys moved, " + toD + " now on cache-D");
        System.out.println("user:42 lives on " + ring.getServer("user:42"));
    }
}
```

```python
import bisect
from collections import Counter

def fnv1a(key):                                     # FNV-1a, 32-bit: simple and stable
    h = 2166136261
    for ch in key:
        h = ((h ^ ord(ch)) * 16777619) & 0xFFFFFFFF
    return h

class ConsistentHashRing:
    def __init__(self, virtual_nodes=100):
        self.virtual_nodes = virtual_nodes
        self.ring = {}                              # hash point -> server
        self.points = []                            # sorted hash points

    def add_server(self, server):
        for i in range(self.virtual_nodes):
            self.ring[fnv1a(f"{server}#{i}")] = server
        self.points = sorted(self.ring)

    def get_server(self, key):
        i = bisect.bisect_left(self.points, fnv1a(key))         # first point clockwise
        return self.ring[self.points[i % len(self.points)]]     # % wraps around the circle


if __name__ == "__main__":
    ring = ConsistentHashRing()
    for s in ["cache-A", "cache-B", "cache-C"]:
        ring.add_server(s)

    keys = [f"user:{i}" for i in range(10000)]
    before = {k: ring.get_server(k) for k in keys}
    for server, n in sorted(Counter(before.values()).items()):
        print(f"{server}: {n} keys")

    ring.add_server("cache-D")                      # scale out
    moved = sum(1 for k in keys if ring.get_server(k) != before[k])
    to_d = sum(1 for k in keys if ring.get_server(k) == "cache-D")
    print(f"After adding cache-D: {moved} of {len(keys)} keys moved, {to_d} now on cache-D")
    print(f"user:42 lives on {ring.get_server('user:42')}")
```

```cpp
#include <cstdint>
#include <iostream>
#include <map>
#include <string>
#include <unordered_map>
#include <vector>
using namespace std;

class ConsistentHashRing {
public:
    explicit ConsistentHashRing(int virtualNodes = 100) : virtualNodes_(virtualNodes) {}

    static uint32_t hash(const string& key) {                          // FNV-1a: simple and stable
        uint32_t h = 2166136261u;
        for (unsigned char c : key) { h ^= c; h *= 16777619u; }
        return h;
    }

    void addServer(const string& server) {
        for (int i = 0; i < virtualNodes_; i++) ring_[hash(server + "#" + to_string(i))] = server;
    }

    const string& getServer(const string& key) const {
        auto it = ring_.lower_bound(hash(key));                         // first point clockwise
        return it != ring_.end() ? it->second : ring_.begin()->second;  // or wrap around the circle
    }
private:
    map<uint32_t, string> ring_;                                        // sorted by hash point
    int virtualNodes_;
};

int main() {
    ConsistentHashRing ring;
    for (string s : {"cache-A", "cache-B", "cache-C"}) ring.addServer(s);

    vector<string> keys;
    for (int i = 0; i < 10000; i++) keys.push_back("user:" + to_string(i));
    unordered_map<string, string> before;
    map<string, int> counts;
    for (auto& k : keys) { before[k] = ring.getServer(k); counts[before[k]]++; }
    for (auto& [server, n] : counts) cout << server << ": " << n << " keys\n";

    ring.addServer("cache-D");                                  // scale out
    int moved = 0, toD = 0;
    for (auto& k : keys) {
        const string& now = ring.getServer(k);
        if (now != before[k]) moved++;
        if (now == "cache-D") toD++;
    }
    cout << "After adding cache-D: " << moved << " of " << keys.size() << " keys moved, " << toD << " now on cache-D\n";
    cout << "user:42 lives on " << ring.getServer("user:42") << "\n";
}
```

**Output**

```text
cache-A: 2969 keys
cache-B: 3548 keys
cache-C: 3483 keys
After adding cache-D: 1772 of 10000 keys moved, 1772 now on cache-D
user:42 lives on cache-A
```

> Remember: consistent hashing = keys and servers on a ring; adding/removing a server moves only ~1/N of the keys. Virtual nodes even out the load.

> **In real projects:** Redis Cluster (hash slots, a similar idea), Cassandra and DynamoDB partitioning, Memcached client libraries, CDNs choosing which edge caches an object, and Envoy/Nginx "hash" load balancing.

## Health checks
**In plain words:** The load balancer regularly asks each server "are you OK?" (for example `GET /health` every 10 seconds). A server that fails a few checks in a row is taken out of rotation; when it passes again, it's put back.

> **Real life:** The bank greeter glances at each counter every minute. If a counter's light is off, no customers are sent there until it's back on.

**Two kinds of checks (Kubernetes names, widely used):**
- **Liveness:** "Is the process alive?" If not, **restart** it.
- **Readiness:** "Can it serve traffic right now?" (database reachable, warm-up done). If not, **stop sending traffic** but don't restart.

```csharp
// ASP.NET Core health checks (Program.cs)
builder.Services.AddHealthChecks()
    .AddSqlServer(builder.Configuration.GetConnectionString("Db")!, tags: new[] { "ready" })  // AspNetCore.HealthChecks.SqlServer package
    .AddRedis(builder.Configuration.GetConnectionString("Redis")!, tags: new[] { "ready" });

app.MapHealthChecks("/health/live", new() { Predicate = _ => false });                        // process is up
app.MapHealthChecks("/health/ready", new() { Predicate = c => c.Tags.Contains("ready") });   // dependencies OK
```

**Active vs passive:**
- **Active:** the load balancer sends its own probe requests.
- **Passive:** it watches real traffic and marks a server unhealthy after errors or timeouts.

> **Watch out:** don't make the liveness check depend on the database. If the database has a blip, every server would be restarted at once, making things worse. Put dependency checks in **readiness** only.

> Remember: health checks remove broken servers automatically; liveness → restart, readiness → stop sending traffic.

> **In real projects:** Azure App Service health check path, Application Gateway / Front Door health probes, and Kubernetes liveness/readiness probes, usually backed by ASP.NET Core `MapHealthChecks`.

## Sticky sessions
**In plain words:** **Sticky sessions** (session affinity) make the load balancer send all requests from the same user to the **same server**, usually using a cookie it sets.

**Why people use it:** the app keeps something in the server's memory (session data, a cart, a SignalR connection) and needs the user to come back to that server.

**Why it's usually a bad idea:**
- **Uneven load:** a few heavy users can overload one server while others sit idle.
- **Lost data on failure:** if that server dies, the in-memory session dies with it.
- **Harder scaling and deploys:** you can't freely remove a server without kicking its users out.

**The better fix: make servers stateless.** Store session data in Redis (`AddStackExchangeRedisCache` + `AddSession`), use JWT tokens that carry the user's identity, and keep carts in the database. Then any server can serve any request.

| | Sticky sessions | Stateless servers + shared store |
|---|---|---|
| Effort | None now, pain later | A little set-up |
| Server failure | User loses their session | Nothing lost |
| Load distribution | Can be uneven | Even |
| Use when | Legacy apps you can't change; WebSocket connections | New systems (default choice) |

> Remember: prefer stateless servers with state in Redis/DB/tokens; use sticky sessions only when you can't avoid server-local state.

> **In real projects:** Azure App Service's "ARR affinity" cookie is sticky sessions (teams usually turn it **off** for APIs). SignalR without Azure SignalR Service needs sticky sessions when long polling is used.

## Interview answers
**What is a load balancer and why do we need one?**
A component that distributes incoming requests across multiple identical servers. It lets us scale horizontally, removes unhealthy servers using health checks (high availability), enables zero-downtime deployments, and gives clients a single stable address. The load balancer itself must be redundant, or it becomes a single point of failure.

**L4 vs L7 load balancing?**
Layer 4 balancers route using only IP and port, so they're very fast and protocol-agnostic, but can't look inside requests. Layer 7 balancers understand HTTP, so they can route by path, host or headers, terminate TLS, cache, compress and apply WAF rules, at a little more cost per request. In Azure, Load Balancer is L4, while Application Gateway and Front Door are L7.

**Which load-balancing algorithm would you choose?**
Round robin when servers are identical and requests are short and similar; weighted round robin when servers differ in size; least connections when request times vary a lot (uploads, reports, WebSockets); and hash-based (preferably consistent hashing) when the same key must reach the same server, as with caches or sharded data.

**Explain consistent hashing.**
Servers and keys are hashed onto the same circular range; each key is owned by the first server clockwise from its position. When a server is added or removed, only the keys in the affected arc move (about 1/N of keys), unlike `hash % N`, where almost all keys move. Virtual nodes (several positions per server) balance the load and spread a failed server's keys across the others. It's used in distributed caches and databases like Cassandra and DynamoDB.

**What are sticky sessions, and why avoid them?**
Session affinity routes all of a user's requests to the same server so in-memory state keeps working. It leads to uneven load, loses the user's state if that server fails, and complicates scaling and deployments. The preferred approach is stateless servers, with session data in a shared store like Redis and identity in tokens.
