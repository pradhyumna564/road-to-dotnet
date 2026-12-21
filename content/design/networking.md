## The journey of one request
Before the details, here's what happens when a QuickBite customer opens the app and it calls `https://api.quickbite.com/menu`. Every box below is a topic in this lesson or the next ones.

```text
 Phone app
   │ 1. "Where is api.quickbite.com?"  ──►  DNS  ──► "20.40.60.80"
   │
   │ 2. Images/JS/CSS?  ──►  CDN edge server near the user (fast, cached)
   │
   │ 3. API call over HTTPS (TCP + TLS)
   ▼
 Reverse proxy / load balancer  (e.g. Azure Front Door, Nginx)
   │ 4. picks a healthy server
   ▼
 API server  ──►  cache (Redis)  ──►  database
   │
   ▼ 5. response travels back the same way
```

> Remember: **DNS** finds the address, the **CDN** serves static files nearby, the **proxy/load balancer** picks a server, and **TCP/HTTP** carry the conversation.

## DNS — the internet's phone book
**In plain words:** Computers find each other by IP address (`20.40.60.80`), but people use names (`quickbite.com`). **DNS** (Domain Name System) translates names into IP addresses.

> **Real life:** Your phone's contacts. You tap "Mom", and the phone looks up the number for you. You never memorise the number. DNS is the internet's contact list.

**How a lookup works (simplified):**
1. The browser checks its own cache, then the operating system's cache.
2. If not found, it asks a **resolver** (usually your ISP's, or 8.8.8.8 / 1.1.1.1).
3. The resolver asks the **root** servers → the **.com** servers → QuickBite's **authoritative** DNS server, which gives the final answer.
4. The answer is cached for its **TTL** (time to live), e.g. 300 seconds, so the next lookup is instant.

**Common record types:**

| Record | Maps | Example |
|---|---|---|
| **A** | Name → IPv4 address | `api.quickbite.com → 20.40.60.80` |
| **AAAA** | Name → IPv6 address | `api.quickbite.com → 2603:1030::5` |
| **CNAME** | Name → another name (alias) | `www.quickbite.com → quickbite.azurewebsites.net` |
| **MX** | Domain → mail server | Where `@quickbite.com` emails go |
| **TXT** | Name → text | Domain ownership checks, email security (SPF) |

**DNS in system design:**
- **DNS-based load balancing / geo-routing:** return different IPs to users in different places, so Indian users go to the India region and US users to the US region (Azure Traffic Manager, AWS Route 53).
- **Failover:** if a region dies, DNS starts returning the other region's address.

> **Watch out:** TTL decides how fast changes spread. A TTL of 24 hours means a failover may take up to a day to reach some users. Use short TTLs (60–300 s) for records you might need to switch quickly.

> Remember: DNS turns names into IPs; answers are cached for their TTL.

> **In real projects:** Azure DNS hosts the domain; Traffic Manager or Front Door routes users to the nearest healthy region; CNAMEs point custom domains at App Service or Front Door endpoints.

## CDN — copies of your files close to users
**In plain words:** A **Content Delivery Network** is a network of servers spread around the world (called **edge** servers) that keep copies of your static files (images, videos, JavaScript, CSS) so users download them from a server near them instead of from your main server far away.

> **Real life:** Instead of everyone in India ordering books from a single warehouse in Delhi, Amazon keeps popular books in local warehouses in every city. Delivery is faster, and the main warehouse isn't overwhelmed.

**How it works:**
1. A user in Chennai requests `cdn.quickbite.com/images/biryani.jpg`.
2. The nearest edge (say, Chennai) checks whether it has it. **Cache hit** → returns it in ~10 ms.
3. **Cache miss** → the edge fetches it once from your **origin** (your storage or server), stores it, and returns it. Every later user near Chennai gets the cached copy.

| | Pull CDN (most common) | Push CDN |
|---|---|---|
| How files get there | The edge fetches from the origin on the first request | You upload files to the CDN yourself |
| Good for | Websites with many files, frequent changes | Large files that rarely change (video, installers) |

**Controlling caching:** the origin sends HTTP headers such as `Cache-Control: public, max-age=86400` (keep for a day). For files that change, use **versioned file names** (`app.3f9a1c.js`); a new version gets a new name, so you never serve a stale file. (This site does the same with `?v=11`.)

**Benefits:** faster pages, less load and bandwidth on your servers, and protection against traffic spikes and some DDoS attacks.

> Remember: CDN = cached copies of static content at edges near users; control freshness with `Cache-Control` and versioned file names.

> **In real projects:** Restaurant photos and the web app's JS bundles served from Azure Front Door/Azure CDN or Cloudflare, with Blob Storage as the origin.

## Forward proxy vs reverse proxy
**In plain words:** A **proxy** is a middleman that forwards requests. The difference is **whose side** it's on:
- A **forward proxy** sits in front of **clients** and talks to the internet on their behalf.
- A **reverse proxy** sits in front of **servers** and receives requests on their behalf.

> **Real life:** A **forward proxy** is like a personal assistant who makes calls for you. The people called see the assistant's number, not yours. A **reverse proxy** is like a company's reception desk. Callers only ever reach reception, which connects them to the right department; they never see the internal extensions.

```text
Forward proxy:   [Employees' laptops] ──► [Company proxy] ──► internet sites
                  (hides clients; filters what they can visit)

Reverse proxy:   users on internet ──► [Nginx / Front Door] ──► [API server 1]
                                                            ──► [API server 2]
                  (hides servers; one public entry point)
```

**What a reverse proxy does for you:**
- **Load balancing** across several servers.
- **TLS termination:** handles HTTPS certificates in one place.
- **Caching** and **compression** of responses.
- **Security:** hides internal servers, blocks bad traffic (a WAF, web application firewall), rate limiting.
- **Routing:** `/api/orders` → Order service, `/api/menu` → Menu service.

**Reverse proxy vs load balancer vs API gateway:**

| | Main job | Example |
|---|---|---|
| **Reverse proxy** | Single entry point in front of servers (TLS, caching, routing) | Nginx, YARP, IIS |
| **Load balancer** | Spread traffic over many identical servers | Azure Load Balancer, HAProxy |
| **API gateway** | Reverse proxy **plus** API features: auth, rate limits, API keys, request transformation | Azure API Management, Kong, Ocelot |

In practice one product often does several of these jobs (Nginx is a reverse proxy *and* a load balancer).

```csharp
// YARP: a reverse proxy built in ASP.NET Core (Program.cs)
builder.Services.AddReverseProxy()
    .LoadFromConfig(builder.Configuration.GetSection("ReverseProxy"));   // routes + clusters in appsettings.json
var app = builder.Build();
app.MapReverseProxy();
```

> Remember: forward proxy = on the **client's** side; reverse proxy = on the **server's** side.

> **In real projects:** Corporate networks use forward proxies to filter web access. Almost every production API sits behind a reverse proxy: Azure Front Door or Application Gateway, Nginx in Kubernetes (ingress controller), or YARP in .NET shops.

## TCP vs UDP
**In plain words:** Two ways of sending data over the network:
- **TCP** is **reliable**: data arrives complete, in order, and lost pieces are resent. It needs a connection set-up first (the "three-way handshake").
- **UDP** is **fast and simple**: it just sends packets. Some may be lost or arrive out of order, and nobody resends them.

> **Real life:** **TCP** is a registered courier: signature on delivery, and if a parcel is lost they send it again. **UDP** is a live radio broadcast: if you miss a word, it's gone; the broadcast doesn't stop to repeat it.

| | TCP | UDP |
|---|---|---|
| Delivery | Guaranteed, in order | Best effort; may lose or reorder |
| Connection | Yes (handshake first) | No |
| Speed | Slower (acknowledgements, retransmits) | Faster, lower overhead |
| Used by | HTTP/1.1, HTTP/2, database connections, email | Video calls, online games, DNS lookups, live streaming |

**Why it matters in design:** almost everything you build (REST APIs, database calls) uses TCP. UDP is chosen when **fresh** data matters more than **complete** data: in a video call, a frame from half a second ago is useless, so resending it would only add delay. **HTTP/3** runs on QUIC, which is built on UDP but adds its own reliability, to avoid some of TCP's delays.

> Remember: TCP = reliable and ordered (most APIs); UDP = fast, may lose data (real-time audio/video, games).

> **In real projects:** ASP.NET Core APIs, SQL Server and Redis connections all use TCP; Teams/Zoom media and multiplayer games use UDP; Azure Front Door supports HTTP/3 over QUIC.

## Real-time updates: polling, long polling, SSE and WebSockets
**The problem in QuickBite:** the customer's screen shows "Your rider is 2 km away… 1 km… arriving!". Normal HTTP is **request → response**: the server can't speak unless the client asks. How does the server push updates?

> **Real life:** Waiting for a parcel. **Polling:** you check the door every 5 minutes. **Long polling:** you call the courier and they stay on the line until they have news, then you call again. **SSE:** the courier texts you every update. **WebSocket:** a walkie-talkie; both sides can talk any time.

**1. Short polling.** The client asks every few seconds: "Any update?" Simple, but most answers are "no", which wastes requests, and updates can be up to one interval late.

**2. Long polling.** The client asks, and the server **holds the request open** until there's news (or a timeout of ~30 s), then responds; the client immediately asks again. Near real-time, works everywhere, but each update needs a new request.

**3. Server-Sent Events (SSE).** The client opens one HTTP connection, and the server keeps **streaming** events down it (`text/event-stream`). **One-way** (server → client), simple, reconnects automatically. Great for live scores, order tracking, notifications, and streaming AI responses.

**4. WebSockets.** After an initial HTTP "upgrade", client and server keep a **two-way**, always-open connection and can both send messages at any time with very little overhead. Best for chat, multiplayer games, collaborative editing and live dashboards with user input.

| | Direction | Latency | Server cost | Use for |
|---|---|---|---|---|
| Short polling | Client asks | Up to one interval | Many wasted requests | Rarely-changing data |
| Long polling | Client asks, server waits | Low | One request per update | Fallback when others are blocked |
| SSE | Server → client | Low | One open connection per client | Live feeds, order tracking, notifications |
| WebSockets | Both ways | Lowest | One open connection per client | Chat, games, collaboration |

**In .NET you usually use SignalR**, which picks the best option automatically (WebSockets → SSE → long polling), so you rarely build these by hand.

### The code: classes + a `Main` that calls them

`Main` plays the customer's app watching a rider who moves at 3, 11, 12 and 25 seconds. It runs the same 30 seconds through short polling, long polling and server push, and counts what each one costs.

```csharp
using System;
using System.Globalization;

// What one approach cost the client while it watched the rider
public record Report(string Name, int Requests, int EmptyAnswers, double AverageDelaySeconds);

public interface IUpdateStrategy
{
    Report Watch(int[] updateTimes, int durationSeconds);
}

// 1. Short polling: ask every N seconds; an update waits until the next poll
public class ShortPolling(int intervalSeconds) : IUpdateStrategy
{
    public Report Watch(int[] updates, int duration)
    {
        int requests = 0, empty = 0, delivered = 0, totalDelay = 0, next = 0;
        for (int t = 0; t <= duration; t += intervalSeconds)
        {
            requests++;
            int got = 0;
            while (next < updates.Length && updates[next] <= t) { totalDelay += t - updates[next]; next++; got++; }
            if (got == 0) empty++;
            delivered += got;
        }
        return new Report($"Short polling (every {intervalSeconds} s)", requests, empty, (double)totalDelay / delivered);
    }
}

// 2. Long polling: the server holds each request open until there is news or the timeout passes
public class LongPolling(int timeoutSeconds) : IUpdateStrategy
{
    public Report Watch(int[] updates, int duration)
    {
        int requests = 0, empty = 0, t = 0, next = 0;
        while (t < duration)
        {
            requests++;
            if (next < updates.Length && updates[next] - t <= timeoutSeconds) { t = updates[next]; next++; }  // answered the moment news arrives
            else if (t + timeoutSeconds <= duration) { t += timeoutSeconds; empty++; }                          // timed out: ask again
            else break;                                                                                         // still open when we stop watching
        }
        return new Report($"Long polling ({timeoutSeconds} s timeout)", requests, empty, 0);
    }
}

// 3. Server push (SSE or WebSocket): one open connection; the server sends each update as it happens
public class ServerPush : IUpdateStrategy
{
    public Report Watch(int[] updates, int duration) => new("Server push (SSE / WebSocket)", 1, 0, 0);
}

public static class Program
{
    public static void Main()
    {
        int[] riderUpdates = [3, 11, 12, 25];                    // seconds at which the rider's position changes
        Console.WriteLine("Rider updates at t = 3, 11, 12, 25 s; the customer watches for 30 s");

        IUpdateStrategy[] strategies = [new ShortPolling(5), new LongPolling(10), new ServerPush()];
        foreach (var s in strategies)
        {
            var r = s.Watch(riderUpdates, 30);
            string delay = r.AverageDelaySeconds.ToString("0.00", CultureInfo.InvariantCulture);
            Console.WriteLine($"{r.Name,-30} requests: {r.Requests}, empty answers: {r.EmptyAnswers}, average delay: {delay} s");
        }
    }
}
```

```java
import java.util.Locale;

// What one approach cost the client while it watched the rider
record Report(String name, int requests, int emptyAnswers, double averageDelaySeconds) {}

interface UpdateStrategy {
    Report watch(int[] updateTimes, int durationSeconds);
}

// 1. Short polling: ask every N seconds; an update waits until the next poll
class ShortPolling implements UpdateStrategy {
    private final int intervalSeconds;
    ShortPolling(int intervalSeconds) { this.intervalSeconds = intervalSeconds; }

    public Report watch(int[] updates, int duration) {
        int requests = 0, empty = 0, delivered = 0, totalDelay = 0, next = 0;
        for (int t = 0; t <= duration; t += intervalSeconds) {
            requests++;
            int got = 0;
            while (next < updates.length && updates[next] <= t) { totalDelay += t - updates[next]; next++; got++; }
            if (got == 0) empty++;
            delivered += got;
        }
        return new Report("Short polling (every " + intervalSeconds + " s)", requests, empty, (double) totalDelay / delivered);
    }
}

// 2. Long polling: the server holds each request open until there is news or the timeout passes
class LongPolling implements UpdateStrategy {
    private final int timeoutSeconds;
    LongPolling(int timeoutSeconds) { this.timeoutSeconds = timeoutSeconds; }

    public Report watch(int[] updates, int duration) {
        int requests = 0, empty = 0, t = 0, next = 0;
        while (t < duration) {
            requests++;
            if (next < updates.length && updates[next] - t <= timeoutSeconds) { t = updates[next]; next++; }  // answered the moment news arrives
            else if (t + timeoutSeconds <= duration) { t += timeoutSeconds; empty++; }                          // timed out: ask again
            else break;                                                                                         // still open when we stop watching
        }
        return new Report("Long polling (" + timeoutSeconds + " s timeout)", requests, empty, 0);
    }
}

// 3. Server push (SSE or WebSocket): one open connection; the server sends each update as it happens
class ServerPush implements UpdateStrategy {
    public Report watch(int[] updates, int duration) { return new Report("Server push (SSE / WebSocket)", 1, 0, 0); }
}

public class Main {
    public static void main(String[] args) {
        int[] riderUpdates = {3, 11, 12, 25};                    // seconds at which the rider's position changes
        System.out.println("Rider updates at t = 3, 11, 12, 25 s; the customer watches for 30 s");

        UpdateStrategy[] strategies = { new ShortPolling(5), new LongPolling(10), new ServerPush() };
        for (UpdateStrategy s : strategies) {
            Report r = s.watch(riderUpdates, 30);
            System.out.println(String.format(Locale.ROOT, "%-30s requests: %d, empty answers: %d, average delay: %.2f s",
                r.name(), r.requests(), r.emptyAnswers(), r.averageDelaySeconds()));
        }
    }
}
```

```cpp
#include <cstdio>
#include <memory>
#include <string>
#include <vector>
using namespace std;

// What one approach cost the client while it watched the rider
struct Report { string name; int requests; int emptyAnswers; double averageDelaySeconds; };

class UpdateStrategy {
public:
    virtual ~UpdateStrategy() = default;
    virtual Report watch(const vector<int>& updateTimes, int durationSeconds) const = 0;
};

// 1. Short polling: ask every N seconds; an update waits until the next poll
class ShortPolling : public UpdateStrategy {
    int intervalSeconds;
public:
    explicit ShortPolling(int interval) : intervalSeconds(interval) {}
    Report watch(const vector<int>& updates, int duration) const override {
        int requests = 0, empty = 0, delivered = 0, totalDelay = 0;
        size_t next = 0;
        for (int t = 0; t <= duration; t += intervalSeconds) {
            requests++;
            int got = 0;
            while (next < updates.size() && updates[next] <= t) { totalDelay += t - updates[next]; next++; got++; }
            if (got == 0) empty++;
            delivered += got;
        }
        return {"Short polling (every " + to_string(intervalSeconds) + " s)", requests, empty, (double)totalDelay / delivered};
    }
};

// 2. Long polling: the server holds each request open until there is news or the timeout passes
class LongPolling : public UpdateStrategy {
    int timeoutSeconds;
public:
    explicit LongPolling(int timeout) : timeoutSeconds(timeout) {}
    Report watch(const vector<int>& updates, int duration) const override {
        int requests = 0, empty = 0, t = 0;
        size_t next = 0;
        while (t < duration) {
            requests++;
            if (next < updates.size() && updates[next] - t <= timeoutSeconds) { t = updates[next]; next++; }  // answered the moment news arrives
            else if (t + timeoutSeconds <= duration) { t += timeoutSeconds; empty++; }                         // timed out: ask again
            else break;                                                                                        // still open when we stop watching
        }
        return {"Long polling (" + to_string(timeoutSeconds) + " s timeout)", requests, empty, 0};
    }
};

// 3. Server push (SSE or WebSocket): one open connection; the server sends each update as it happens
class ServerPush : public UpdateStrategy {
public:
    Report watch(const vector<int>&, int) const override { return {"Server push (SSE / WebSocket)", 1, 0, 0}; }
};

int main() {
    vector<int> riderUpdates{3, 11, 12, 25};                     // seconds at which the rider's position changes
    printf("Rider updates at t = 3, 11, 12, 25 s; the customer watches for 30 s\n");

    vector<unique_ptr<UpdateStrategy>> strategies;
    strategies.push_back(make_unique<ShortPolling>(5));
    strategies.push_back(make_unique<LongPolling>(10));
    strategies.push_back(make_unique<ServerPush>());
    for (const auto& s : strategies) {
        Report r = s->watch(riderUpdates, 30);
        printf("%-30s requests: %d, empty answers: %d, average delay: %.2f s\n",
               r.name.c_str(), r.requests, r.emptyAnswers, r.averageDelaySeconds);
    }
}
```

**Output**

```text
Rider updates at t = 3, 11, 12, 25 s; the customer watches for 30 s
Short polling (every 5 s)      requests: 7, empty answers: 4, average delay: 2.25 s
Long polling (10 s timeout)    requests: 6, empty answers: 1, average delay: 0.00 s
Server push (SSE / WebSocket)  requests: 1, empty answers: 0, average delay: 0.00 s
```

> **Watch out:** WebSockets and SSE keep a connection open per user. 1 million live users = 1 million open connections, so servers must be sized for that, and with several servers a message must reach whichever server holds the user's connection (SignalR uses a Redis backplane or Azure SignalR Service for this).

> Remember: polling = client keeps asking; SSE = server streams one way; WebSockets = two-way live channel. In .NET, use SignalR.

> **In real projects:** Order and rider tracking, chat, live sports scores, stock tickers, notifications, and ChatGPT-style streaming answers (SSE). Azure SignalR Service handles millions of connections for you.

## Interview answers
**Reverse proxy vs load balancer?**
A reverse proxy is a single entry point in front of one or more servers that handles things like TLS termination, caching, compression, routing and security. A load balancer specifically spreads traffic across multiple identical servers and removes unhealthy ones. Many products do both (Nginx, Azure Application Gateway); an API gateway goes further with authentication, rate limiting and API keys.

**What happens when you type a URL into the browser?**
The browser resolves the domain through DNS (checking caches, then a resolver, which asks root, TLD and authoritative servers). It opens a TCP connection to the IP, performs a TLS handshake for HTTPS, and sends the HTTP request. The request usually passes through a CDN or reverse proxy/load balancer to an application server, which may use caches and databases, and the response travels back and is rendered; static assets often come from a CDN.

**TCP vs UDP: when would you use UDP?**
TCP guarantees ordered, complete delivery with retransmissions, at the cost of extra latency; it's used for APIs, databases and file transfer. UDP sends packets without guarantees and is faster; it's used where fresh data matters more than complete data: video and voice calls, online games, live streaming and DNS lookups.

**WebSockets vs Server-Sent Events vs long polling?**
Long polling keeps a request open until the server has news, then the client re-requests: it works everywhere but costs a request per update. SSE keeps one HTTP connection open for a one-way stream from server to client, with automatic reconnect, which is ideal for feeds and notifications. WebSockets provide a full two-way persistent channel, best for chat and games. In .NET, SignalR negotiates the best transport automatically.

**What is a CDN and how does it improve performance?**
A CDN is a set of edge servers worldwide that cache static content close to users. Requests are served from the nearest edge, which cuts latency, reduces load and bandwidth on the origin, and absorbs traffic spikes. Cache lifetime is controlled with `Cache-Control` headers, and versioned file names avoid serving stale assets.
