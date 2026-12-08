## Client and server
A **client** (browser, mobile app, Postman) sends a request; a **server** (your ASP.NET Core API) processes it and sends a response. They talk over the network using HTTP.

> Remember: the client asks, the server answers. The server never starts the conversation in plain HTTP.

## DNS lookup
Computers find each other by IP address. **DNS** turns a name like `api.myshop.com` into an IP like `20.43.10.5`. The browser checks its cache, then the OS, then asks DNS servers.

```
api.myshop.com  →  DNS resolver  →  20.43.10.5
```

## TCP and TLS handshake
Before any HTTP is sent, the client opens a **TCP** connection (3-way handshake: SYN, SYN-ACK, ACK). For HTTPS, a **TLS** handshake follows: the server proves who it is with a certificate and both sides agree on encryption keys.

## HTTP request and response
The request has a method, a URL, headers and an optional body. The response has a status code, headers and a body.

```http
GET /api/products/42 HTTP/1.1
Host: api.myshop.com
Accept: application/json

HTTP/1.1 200 OK
Content-Type: application/json

{ "id": 42, "name": "Keyboard", "price": 1999 }
```

## Browsers, CDNs, proxies
- **CDN** (Content Delivery Network): copies static files (images, JS) to servers near users so they load fast.
- **Proxy / reverse proxy**: a server in the middle. A reverse proxy (Nginx, Azure Front Door, YARP) sits in front of your API, handling HTTPS, caching and load balancing.

## Interview answers
- **What happens when you type google.com?** DNS resolves the name to an IP → TCP connection → TLS handshake → browser sends `GET /` → server responds with HTML → browser parses it, fetches CSS/JS/images (often from a CDN) and renders the page.
- **HTTP vs HTTPS?** HTTPS is HTTP inside a TLS-encrypted connection. It protects data from being read or changed in transit, and the certificate proves the server's identity.
