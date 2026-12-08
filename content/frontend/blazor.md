## Blazor Server vs WebAssembly
- **Server**: UI runs on the server; events and DOM diffs travel over a SignalR connection. Fast start, full .NET on the server, needs a constant connection.
- **WebAssembly**: the .NET runtime downloads and runs in the browser. Works offline, but a bigger first download.

> **In real projects:** Internal admin portals often use Blazor Server; offline-capable apps use WebAssembly.

## Components and render modes
```razor
@page "/counter"
@rendermode InteractiveServer
<button @onclick="() => count++">Clicked @count times</button>
@code { int count; }
```
.NET 8+ Blazor Web Apps mix **static SSR**, **InteractiveServer**, **InteractiveWebAssembly** and **Auto** per component.

> **In real projects:** .NET 8+ mixes static server rendering with interactive islands on the same page.

## When teams pick Blazor
.NET-heavy teams building internal tools, admin portals and line-of-business apps who want to share C# models and validation between client and server without a JavaScript stack.

> **In real projects:** Back-end-heavy .NET teams build internal tools in C# end to end without a JavaScript framework.
