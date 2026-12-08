[CmdletBinding()]
param(
    [string]$GamePath = 'D:\Steam\steamapps\common\Cities_Skylines'
)

$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path -Parent $PSScriptRoot
$lock = Get-Content -LiteralPath (Join-Path $projectRoot 'references.lock.json') -Raw | ConvertFrom-Json
$reference = $lock.repositories | Where-Object { $_.name -eq 'cities-skylines-mcp' }
$referencePath = Join-Path $projectRoot $reference.path
$projectPath = Join-Path $referencePath 'mod\CS1McpBridge.csproj'
$managedPath = Join-Path $GamePath 'Cities_Data\Managed'
if (-not (Test-Path -LiteralPath $projectPath -PathType Leaf)) {
    throw 'Reference checkout is missing. Obtain the repository and commit from references.lock.json first.'
}
if (-not (Test-Path -LiteralPath (Join-Path $managedPath 'ICities.dll') -PathType Leaf)) {
    throw "Game assemblies not found: $managedPath"
}
$commit = (& git -C $referencePath rev-parse HEAD | Out-String).Trim()
if ($LASTEXITCODE -ne 0 -or $commit -ne $reference.commit) {
    throw "Reference commit does not match references.lock.json: $commit"
}
$changes = @(& git -C $referencePath status --porcelain --untracked-files=no)
if ($LASTEXITCODE -ne 0 -or $changes.Count -gt 0) {
    throw 'Reference tracked files have changed. This script verifies the unmodified pinned reference only.'
}

$reportDirectory = Join-Path $projectRoot 'artifacts\verification'
New-Item -Path $reportDirectory -ItemType Directory -Force | Out-Null
$logPath = Join-Path $reportDirectory 'reference-bridge-build.log'
$metadataPath = Join-Path $reportDirectory 'reference-bridge-build.json'
& dotnet build $projectPath -c Release "-p:ManagedPath=$managedPath" --nologo 2>&1 |
    Tee-Object -FilePath $logPath | Out-Host
$buildExitCode = $LASTEXITCODE
$outputPath = Join-Path $referencePath 'mod\bin\Release\CS1McpBridge.dll'
$metadata = [ordered]@{
    captured_at_utc = [DateTime]::UtcNow.ToString('o')
    reference_commit = $commit
    managed_path = $managedPath
    exit_code = $buildExitCode
    output_path = $outputPath
    deployed_to_game = $false
    live_game_validation = 'not_performed'
}
if ($buildExitCode -eq 0 -and (Test-Path -LiteralPath $outputPath -PathType Leaf)) {
    $metadata.output_sha256 = (Get-FileHash -LiteralPath $outputPath -Algorithm SHA256).Hash.ToLowerInvariant()
}
$metadata | ConvertTo-Json | Set-Content -LiteralPath $metadataPath -Encoding utf8
if ($buildExitCode -ne 0) { throw "Reference build failed. See $logPath" }
Write-Output "Reference compiled only; not deployed. Log: $logPath"
