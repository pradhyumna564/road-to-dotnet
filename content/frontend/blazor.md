## Blazor Server vs WebAssembly
- **Server**: UI runs on the server; events and DOM diffs travel over a SignalR connection. Fast start, full .NET on the server, needs a constant connection.
- **WebAssembly**: the .NET runtime downloads and runs in the browser. Works offline, but a bigger first download.

## Components and render modes
```razor
@page "/counter"
@rendermode InteractiveServer
<button @onclick="() => count++">Clicked @count times</button>
@code { int count; }
```
.NET 8+ Blazor Web Apps mix **static SSR**, **InteractiveServer**, **InteractiveWebAssembly** and **Auto** per component.

## When teams pick Blazor
.NET-heavy teams building internal tools, admin portals and line-of-business apps who want to share C# models and validation between client and server without a JavaScript stack.
