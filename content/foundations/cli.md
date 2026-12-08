## PowerShell and bash essentials
```powershell
pwd; ls; cd src; mkdir api; cat file.txt; rm old.txt
```
The same names work in bash. PowerShell passes **objects**; bash passes **text**.

## Files, paths, environment variables
```powershell
$env:ASPNETCORE_ENVIRONMENT = "Development"   # PowerShell
export ASPNETCORE_ENVIRONMENT=Development      # bash
```
Absolute path: `C:\code\api`. Relative path: `.\api` (from where you are).

## dotnet CLI tour
```bash
dotnet new webapi -n Shop.Api     # create a project
dotnet build                       # compile
dotnet run                         # build and run
dotnet test                        # run tests
dotnet add package Serilog         # add a NuGet package
dotnet ef migrations add Init      # EF Core migration (needs dotnet-ef tool)
```

## Pipes and redirection
```bash
dotnet test | findstr Failed      # pipe output into another command
dotnet build > build.log           # save output to a file
```
