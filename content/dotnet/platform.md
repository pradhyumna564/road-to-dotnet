## CLR, IL, JIT, AOT
C# compiles to **IL** (intermediate language) inside a `.dll`. At runtime the **CLR** (Common Language Runtime) loads it, and the **JIT** compiler turns IL into machine code method by method. **Native AOT** compiles everything to machine code ahead of time — faster startup, smaller memory, but no runtime reflection tricks.

```
C# source → (Roslyn) → IL in .dll → (JIT at runtime) → machine code
```

> **In real projects:** Native AOT makes small, fast-starting containers for serverless functions and CLI tools.

## .NET vs .NET Framework vs .NET Standard
- **.NET Framework 4.x**: Windows-only, legacy, maintenance mode.
- **.NET (5, 6, 8, 9, 10…)**: cross-platform, open source, where all new work happens. Even versions are LTS.
- **.NET Standard**: an old API contract that let libraries target both. New libraries just target `net8.0`+.

> **In real projects:** Many companies are migrating old .NET Framework apps to modern .NET — a common job task.

## SDK, runtime, dotnet CLI
The **SDK** builds apps (compiler, CLI, templates). The **runtime** only runs them. `dotnet --info` shows what's installed.

> **In real projects:** Build agents install the SDK; production containers only need the smaller runtime.

## Project files, NuGet
```xml
<Project Sdk="Microsoft.NET.Sdk.Web">
  <PropertyGroup>
    <TargetFramework>net10.0</TargetFramework>
    <Nullable>enable</Nullable>
    <ImplicitUsings>enable</ImplicitUsings>
  </PropertyGroup>
  <ItemGroup>
    <PackageReference Include="Serilog.AspNetCore" Version="9.0.0" />
  </ItemGroup>
</Project>
```
**NuGet** is the package manager: `dotnet add package <name>`.

> **In real projects:** Central package management keeps the same library versions across 30 projects.

## Solution structure
```
Shop.sln
 ├─ src/Shop.Api            (ASP.NET Core host)
 ├─ src/Shop.Application    (use cases)
 ├─ src/Shop.Domain         (entities, rules)
 ├─ src/Shop.Infrastructure (EF Core, external services)
 └─ tests/Shop.Tests        (xUnit)
```

> **In real projects:** Separate projects for Api, Application, Domain, Infrastructure and Tests in a real solution.

## Interview answers
- **What is the CLR?** The runtime that executes .NET code: JIT compilation, memory management and GC, type safety, exception handling and thread management.
- **.NET Framework vs .NET?** Framework is Windows-only and legacy. Modern .NET is cross-platform, faster, container-friendly and actively developed.
