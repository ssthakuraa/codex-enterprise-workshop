$ErrorActionPreference = "Stop"

$repoRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$courseConfig = Join-Path $repoRoot ".codex\mcp\sqlite-inspector.json"

if (-not (Test-Path -LiteralPath $courseConfig)) {
    Write-Host "No course MCP registration found."
    exit 0
}

$resolved = (Resolve-Path -LiteralPath $courseConfig).Path
$repoFull = [IO.Path]::GetFullPath($repoRoot)
if (-not ([IO.Path]::GetFullPath($resolved).StartsWith($repoFull, [StringComparison]::OrdinalIgnoreCase))) {
    throw "Refusing to remove path outside repository: $resolved"
}

Remove-Item -LiteralPath $resolved -Force
Write-Host "Removed course MCP registration fixture."
