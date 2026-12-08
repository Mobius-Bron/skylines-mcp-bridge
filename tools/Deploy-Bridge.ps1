[CmdletBinding()]
param([string]$GamePath = 'D:\Steam\steamapps\common\Cities_Skylines')
$ErrorActionPreference = 'Stop'
if (Get-Process -Name Cities -ErrorAction SilentlyContinue) { throw 'Save and exit Cities before deployment. No files changed.' }
$projectRoot = Split-Path -Parent $PSScriptRoot
$source = Join-Path $projectRoot 'mod\bin\Release\AutoCitiesBridge.dll'
if (-not (Test-Path -LiteralPath $source)) { throw 'Run Build-Bridge.ps1 first.' }
$modsPath = Join-Path $env:LOCALAPPDATA 'Colossal Order\Cities_Skylines\Addons\Mods'
$target = Join-Path $modsPath 'AutoCitiesBridge'
$backup = Join-Path $projectRoot ('artifacts\backups\' + [DateTime]::UtcNow.ToString('yyyyMMddTHHmmssfff'))
New-Item -ItemType Directory -Path $backup -Force | Out-Null
if (Test-Path -LiteralPath (Join-Path $target 'AutoCitiesBridge.dll')) {
    Copy-Item -LiteralPath (Join-Path $target 'AutoCitiesBridge.dll') -Destination (Join-Path $backup 'AutoCitiesBridge.dll')
}
New-Item -ItemType Directory -Path $target -Force | Out-Null
Copy-Item -LiteralPath $source -Destination (Join-Path $target 'AutoCitiesBridge.dll') -Force
$oldMonoPath = $env:MONO_PATH
try {
    $env:MONO_PATH = Join-Path $GamePath 'Cities_Data\Managed'
    & (Join-Path $GamePath 'Mono\bin\mono.exe') (Join-Path $projectRoot 'tools\SettingsPatch\bin\Release\SettingsPatch.exe') --apply $backup
    if ($LASTEXITCODE -ne 0) { throw 'Bridge copied but settings activation failed; inspect backup and helper output.' }
} finally { $env:MONO_PATH = $oldMonoPath }
Write-Output "Deployed only AutoCitiesBridge to $target"
Write-Output 'Launch through Steam without -disableMods. Do not enable unrelated mods for the first baseline.'
