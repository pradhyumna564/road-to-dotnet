## PowerShell and bash essentials
```powershell
pwd; ls; cd src; mkdir api; cat file.txt; rm old.txt
```
The same names work in bash. PowerShell passes **objects**; bash passes **text**.

> **In real projects:** CI pipelines (GitHub Actions, Azure DevOps) are just shell scripts — reading a failing build log means reading these commands.

## Files, paths, environment variables
```powershell
$env:ASPNETCORE_ENVIRONMENT = "Development"   # PowerShell
export ASPNETCORE_ENVIRONMENT=Development      # bash
```
Absolute path: `C:\code\api`. Relative path: `.\api` (from where you are).

> **In real projects:** Connection strings and API keys reach your app through environment variables in Docker, App Service and CI, never hard-coded in the repo.

## dotnet CLI tour
```bash
dotnet new webapi -n Shop.Api     # create a project
dotnet build                       # compile
dotnet run                         # build and run
dotnet test                        # run tests
dotnet add package Serilog         # add a NuGet package
dotnet ef migrations add Init      # EF Core migration (needs dotnet-ef tool)
```

> **In real projects:** Build servers run exactly `dotnet restore`, `dotnet test` and `dotnet publish`; if it works on your CLI it works in the pipeline.

## Pipes and redirection
```bash
dotnet test | findstr Failed      # pipe output into another command
dotnet build > build.log           # save output to a file
```

> **In real projects:** Grepping a 2 GB production log for one correlation id: `Get-Content app.log | Select-String "8f2c"` beats opening it in an editor.
