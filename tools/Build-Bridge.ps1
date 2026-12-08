[CmdletBinding()]
param([string]$GamePath = 'D:\Steam\steamapps\common\Cities_Skylines')
$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path -Parent $PSScriptRoot
& dotnet build (Join-Path $projectRoot 'mod\AutoCities.Bridge.csproj') -c Release "-p:ManagedPath=$(Join-Path $GamePath 'Cities_Data\Managed')" --nologo
if ($LASTEXITCODE -ne 0) { throw 'Bridge build failed' }
& dotnet build (Join-Path $projectRoot 'tools\SettingsPatch\SettingsPatch.csproj') -c Release "-p:ManagedPath=$(Join-Path $GamePath 'Cities_Data\Managed')" --nologo
if ($LASTEXITCODE -ne 0) { throw 'Settings helper build failed' }
