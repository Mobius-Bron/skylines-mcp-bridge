[CmdletBinding()]
param(
    [string]$GamePath = 'D:\Steam\steamapps\common\Cities_Skylines'
)

$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path -Parent $PSScriptRoot
$managedPath = Join-Path $GamePath 'Cities_Data\Managed'
if (-not (Test-Path -LiteralPath $managedPath -PathType Container)) {
    throw "Game Managed directory not found: $managedPath"
}

$assemblies = @(
    foreach ($name in @('ICities.dll', 'Assembly-CSharp.dll', 'ColossalManaged.dll', 'UnityEngine.dll', 'mscorlib.dll')) {
        $assemblyPath = Join-Path $managedPath $name
        $assembly = Get-Item -LiteralPath $assemblyPath
        [ordered]@{
            name = $name
            assembly_version = [System.Reflection.AssemblyName]::GetAssemblyName($assemblyPath).Version.ToString()
            file_version = $assembly.VersionInfo.FileVersion
            sha256 = (Get-FileHash -LiteralPath $assemblyPath -Algorithm SHA256).Hash.ToLowerInvariant()
        }
    }
)

$steamAppsPath = Split-Path -Parent (Split-Path -Parent $GamePath)
$manifestPath = Join-Path $steamAppsPath 'appmanifest_255710.acf'
$buildId = $null
if (Test-Path -LiteralPath $manifestPath -PathType Leaf) {
    $manifestText = Get-Content -LiteralPath $manifestPath -Raw
    $buildMatch = [regex]::Match($manifestText, '"buildid"\s+"(\d+)"')
    if ($buildMatch.Success) { $buildId = $buildMatch.Groups[1].Value }
}

$workshopPath = Join-Path $steamAppsPath 'workshop\content\255710'
$workshopItems = @(
    if (Test-Path -LiteralPath $workshopPath -PathType Container) {
        foreach ($directory in Get-ChildItem -LiteralPath $workshopPath -Directory) {
            [ordered]@{
                id = $directory.Name
                dll_files = @(Get-ChildItem -LiteralPath $directory.FullName -Filter '*.dll' -Recurse -File |
                    ForEach-Object { $_.FullName.Substring($directory.FullName.Length + 1) })
                enabled = 'not_checked'
            }
        }
    }
)

$localDataPath = Join-Path $env:LOCALAPPDATA 'Colossal Order\Cities_Skylines'
$report = [ordered]@{
    schema_version = 1
    captured_at_utc = [DateTime]::UtcNow.ToString('o')
    game_path = (Resolve-Path -LiteralPath $GamePath).Path
    steam_app_id = '255710'
    steam_build_id = $buildId
    game_running = [bool](Get-Process -Name Cities -ErrorAction SilentlyContinue)
    steam_running = [bool](Get-Process -Name steam -ErrorAction SilentlyContinue)
    local_data_directory_exists = Test-Path -LiteralPath $localDataPath -PathType Container
    assemblies = $assemblies
    node_version = (& node --version | Out-String).Trim()
    dotnet_sdks = @(& dotnet --list-sdks)
    workshop_directory_count = $workshopItems.Count
    workshop_items = $workshopItems
    live_game_validation = 'not_performed'
}

$reportDirectory = Join-Path $projectRoot 'artifacts\verification'
New-Item -Path $reportDirectory -ItemType Directory -Force | Out-Null
$reportPath = Join-Path $reportDirectory 'environment.json'
$report | ConvertTo-Json -Depth 8 | Set-Content -LiteralPath $reportPath -Encoding utf8
Write-Output "Environment report: $reportPath"
Write-Output "Steam build: $buildId; workshop directories: $($workshopItems.Count); game running: $($report.game_running)"
