## What ".NET" actually is
**In plain words:** **.NET** is the platform that runs your C# code. It has three main parts:
- a **runtime** that runs your program and manages its memory,
- a huge **library** of ready-made code (lists, files, HTTP, JSON, dates...),
- and **tools** that build, test and publish your app.

C# is the *language* you write; .NET is everything that makes it run.

> **Real life:** C# is the recipe and .NET is the whole kitchen: the stove (runtime), the pantry full of ingredients you didn't have to grow yourself (libraries), and the kitchen staff who prepare and plate the dish (the build tools).

```text
 You write          .NET builds it           .NET runs it
 ─────────          ──────────────           ────────────
 Program.cs   ──▶   dotnet build      ──▶    the runtime (CLR) loads your .dll,
 Order.cs           (compiler + NuGet        turns it into machine code,
 *.csproj           packages)                manages memory, threads, errors
```

What you can build with the same language and libraries:

| App type | Technology |
|---|---|
| Web APIs and websites | ASP.NET Core (this track) |
| Background workers, schedulers | Worker Service |
| Desktop apps | WPF, WinForms, .NET MAUI |
| Mobile apps | .NET MAUI |
| Cloud functions | Azure Functions, AWS Lambda |
| Games | Unity (uses C#) |

> Remember: C# = the language; .NET = runtime + libraries + tools that run it.

> **In real projects:** "We're a .NET shop" usually means C# + ASP.NET Core APIs + SQL Server or PostgreSQL, deployed in containers on Azure or AWS.

## CLR, IL, JIT and AOT: how your code runs
**In plain words:** Your C# isn't turned straight into machine code. The **compiler** first turns it into **IL** (Intermediate Language), a CPU-neutral instruction set stored in a `.dll` file. When the program runs, the **CLR** (Common Language Runtime) loads the `.dll`, and the **JIT** (Just-In-Time) compiler translates each method into real machine code the first time it's called.

> **Real life:** IL is like a recipe written in a universal shorthand. The JIT is a chef who reads each step and cooks it for *this* kitchen (Intel or ARM, Windows or Linux) right when it's needed.

```text
 C# source ──(compiler, "Roslyn")──▶ IL inside MyApp.dll ──(JIT, at run time)──▶ machine code
                                         same file runs on                    specific to this
                                         Windows, Linux, macOS                CPU and OS
```

What the CLR does for you:

| Job | What it means |
|---|---|
| JIT compilation | Turns IL into fast machine code, and re-optimises hot methods ("tiered compilation") |
| Memory management | Allocates objects and frees unused ones with the **garbage collector** |
| Type safety | Stops you treating an `Order` as a `string` or reading outside an array |
| Exceptions | Unwinds the call stack when something fails |
| Threads | Runs the thread pool that `async`/`await` and `Task.Run` use |

**Native AOT** (Ahead-Of-Time) is the alternative: compile everything to machine code at **publish** time. There's no JIT at run time.

| | JIT (default) | Native AOT |
|---|---|---|
| Startup | Slower (compiles while starting) | Very fast |
| Memory | Higher | Lower |
| Peak speed | Excellent (optimises with live data) | Very good |
| Reflection, dynamic code | Everything works | Limited; needs source generators |
| Output | `.dll` + needs the .NET runtime | One self-contained native file |

> **Watch out:** Native AOT breaks code that relies on run-time reflection, such as some older libraries and reflection-based JSON. Check that your libraries support "trimming" and AOT before switching.

> Remember: C# → IL (.dll) → JIT → machine code. The CLR also handles memory (GC), type safety, exceptions and threads. AOT does the compiling up front.

> **In real projects:** Normal APIs use the JIT. Native AOT is used for serverless functions, small microservices and command-line tools, where fast startup and a small container matter.

## .NET vs .NET Framework vs .NET Standard
**In plain words:** The names are confusing because they changed over time.
- **.NET Framework (1.0 to 4.8)** is the *old* Windows-only version from 2002. It still gets security fixes but no new features.
- **.NET (Core)** is the modern rewrite: cross-platform, open source and much faster. It was called ".NET Core 1–3", then simply **.NET 5, 6, 7, 8, 9, 10**.
- **.NET Standard** was a *contract*: a list of APIs that both old and new .NET promised to have, so one library could work on both.

| | .NET Framework 4.x | .NET 5+ (modern) |
|---|---|---|
| Runs on | Windows only | Windows, Linux, macOS, containers |
| Status | Maintenance only | Active, new version every November |
| Web framework | ASP.NET (MVC 5, Web API 2, WebForms) | ASP.NET Core |
| Speed | Slower | Much faster |
| Side-by-side versions | One per machine | Many versions on one machine |
| Open source | Mostly no | Yes |

**Release cycle:** a new .NET ships **every November**. **Even** numbers (8, 10) are **LTS** (Long-Term Support, 3 years); odd numbers (9, 11) are **STS** (Standard-Term Support, 2 years).

> **Watch out:** "ASP.NET" and "ASP.NET Core" are different frameworks. Code from old tutorials (`Global.asax`, `web.config` pipelines, `HttpContext.Current`) doesn't work in ASP.NET Core.

> Remember: Framework = old, Windows-only. .NET 5+ = modern, cross-platform, where all new work happens. .NET Standard = old library contract; new libraries just target `net8.0` or later.

> **In real projects:** Migrating old .NET Framework apps to modern .NET is a very common job task, and interviewers often ask whether you have done one.

## SDK, runtime and the dotnet CLI
**In plain words:** The **SDK** (Software Development Kit) is what *developers* install: compiler, templates, test runner and the `dotnet` command. The **runtime** is the smaller piece needed only to *run* an app. The **`dotnet` CLI** (command-line interface) is how you create, build, run, test and publish projects. Visual Studio and Rider call the same commands for you.

```text
dotnet --info                       # what SDKs and runtimes are installed
dotnet new webapi -n QuickBite.Api  # create a project from a template
dotnet add package Serilog.AspNetCore
dotnet build                        # compile
dotnet run                          # build + run
dotnet watch                        # re-run automatically when you save a file
dotnet test                         # run all tests
dotnet publish -c Release           # produce the files to deploy
dotnet ef migrations add Init       # EF Core tool (installed separately)
```

| | SDK | Runtime |
|---|---|---|
| Who needs it | Developers, build servers | Servers that only run the app |
| Contains | Compiler, CLI, templates, runtime | Just the runtime and libraries |
| Container image | `mcr.microsoft.com/dotnet/sdk` | `mcr.microsoft.com/dotnet/aspnet` (much smaller) |

A `global.json` file in the repository pins the SDK version so everyone on the team builds with the same one.

> Remember: SDK = build tools (developers). Runtime = run-only (servers). `dotnet new / build / run / test / publish` covers daily work.

> **In real projects:** Dockerfiles use a two-stage build: build with the big SDK image, then copy the output into the small runtime image that goes to production.

## Project files and NuGet
**In plain words:** Every project has a **`.csproj`** file: a short XML file saying what kind of project it is, which .NET version it targets, and which **packages** it uses. **NuGet** is .NET's package store (like npm for JavaScript or pip for Python): you add a package and the SDK downloads it.

```xml
<Project Sdk="Microsoft.NET.Sdk.Web">              <!-- Web SDK: ASP.NET Core project -->
  <PropertyGroup>
    <TargetFramework>net10.0</TargetFramework>       <!-- which .NET version -->
    <Nullable>enable</Nullable>                      <!-- nullable reference type warnings on -->
    <ImplicitUsings>enable</ImplicitUsings>          <!-- common 'using' lines added for you -->
  </PropertyGroup>

  <ItemGroup>
    <PackageReference Include="Microsoft.EntityFrameworkCore.SqlServer" Version="10.0.0" />
    <PackageReference Include="Serilog.AspNetCore" Version="9.0.0" />
  </ItemGroup>

  <ItemGroup>
    <ProjectReference Include="..\QuickBite.Application\QuickBite.Application.csproj" />
  </ItemGroup>
</Project>
```

| Reference type | Points to | Example |
|---|---|---|
| `PackageReference` | A NuGet package (downloaded) | EF Core, Serilog, Polly |
| `ProjectReference` | Another project in your solution | Api → Application |
| `FrameworkReference` | A shared framework | `Microsoft.AspNetCore.App` (added by the Web SDK) |

> **Watch out:** Different projects using different versions of the same package cause confusing bugs. **Central Package Management** (`Directory.Packages.props`) keeps every version in one file.

> Remember: .csproj = what the project is and what it depends on. NuGet = the package store. `dotnet add package X` adds one.

> **In real projects:** Teams keep shared settings (nullable, warnings as errors, analyzers) in `Directory.Build.props` and package versions in `Directory.Packages.props` at the repository root.

## Solution structure
**In plain words:** A **solution** (`.sln` or `.slnx` file) groups related projects. A real API is usually split into several projects, so each part has one job and the dependencies point in one direction.

```text
QuickBite.sln
 ├─ src/
 │   ├─ QuickBite.Api              ASP.NET Core: endpoints, Program.cs, middleware
 │   ├─ QuickBite.Application      use cases: PlaceOrder, CancelOrder, interfaces
 │   ├─ QuickBite.Domain           entities and business rules: Order, Money
 │   └─ QuickBite.Infrastructure   EF Core DbContext, email sender, payment gateway
 └─ tests/
     ├─ QuickBite.UnitTests        xUnit tests for Domain/Application
     └─ QuickBite.IntegrationTests real HTTP + database tests

 Dependencies:  Api ──▶ Application ──▶ Domain
                Infrastructure ──▶ Application
```

> **Real life:** A restaurant splits work into the front desk (Api), the head chef deciding what to cook (Application), the recipes (Domain) and the suppliers (Infrastructure). The recipes don't depend on who the supplier is.

> Remember: one solution, several focused projects; Domain depends on nothing, Api is the entry point. (See the Clean architecture lesson.)

> **In real projects:** Small services often use a single project with folders, and that's fine. Split into projects when the codebase or the team grows.

## Interview answers
**What is the CLR?**
The Common Language Runtime is the engine that runs .NET code. It loads the IL from your assemblies and JIT-compiles it to machine code. It manages memory with the garbage collector, enforces type safety, handles exceptions, and provides threading and the thread pool. Any .NET language (C#, F#, VB) compiles to IL that the CLR runs.

**.NET Framework vs .NET (Core)?**
.NET Framework (up to 4.8) is the original Windows-only implementation: it's in maintenance mode, with no new features. Modern .NET (Core, then .NET 5 onwards) is a cross-platform, open-source rewrite. It's significantly faster and container-friendly, can run several versions side by side, ships yearly (even versions are LTS), and is where all new development happens, including ASP.NET Core.

**JIT vs AOT?**
JIT compiles IL to machine code at run time, method by method; it starts slower but can optimise with real usage data and supports reflection fully. Native AOT compiles everything at publish time into one native executable. It starts very fast and uses less memory, but it limits dynamic features like reflection, so libraries must be AOT-compatible.

**SDK vs runtime?**
The SDK contains everything needed to build apps (compiler, CLI, templates, test tools) plus the runtime. The runtime only runs already-built apps, so production servers and container images use the smaller runtime image.
