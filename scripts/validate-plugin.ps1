param(
    [string]$Path = "plugins\enterprise-delivery-workflow"
)

$ErrorActionPreference = "Stop"

$repoRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$pluginRoot = Resolve-Path -LiteralPath (Join-Path $repoRoot $Path)
$manifestPath = Join-Path $pluginRoot ".codex-plugin\plugin.json"

if (-not (Test-Path -LiteralPath $manifestPath)) {
    throw "Missing plugin manifest: $manifestPath"
}

$manifest = Get-Content -Raw -LiteralPath $manifestPath | ConvertFrom-Json

foreach ($required in @("name", "version", "description", "author", "interface")) {
    if (-not $manifest.PSObject.Properties[$required]) {
        throw "Plugin manifest missing required field: $required"
    }
}

if ($manifest.name -ne (Split-Path -Leaf $pluginRoot)) {
    throw "Unexpected plugin name: $($manifest.name)"
}

if ($manifest.version -notmatch '^\d+\.\d+\.\d+$') {
    throw "Plugin version must be strict semver."
}

$skillFiles = @(Get-ChildItem -LiteralPath (Join-Path $pluginRoot "skills") -Filter "SKILL.md" -Recurse -File)
if ($skillFiles.Count -eq 0) {
    throw "Plugin must package at least one skill."
}

$skillNames = @($skillFiles | ForEach-Object { Split-Path -Leaf (Split-Path -Parent $_.FullName) })
if (($skillNames | Sort-Object -Unique).Count -ne $skillNames.Count) {
    throw "Packaged skill names must be unique."
}

foreach ($governanceFile in @("governance\OWNERSHIP.md", "governance\ROLLOUT.md")) {
    if (-not (Test-Path -LiteralPath (Join-Path $pluginRoot $governanceFile))) {
        throw "Missing governance file: $governanceFile"
    }
}

$placeholderMatches = Get-ChildItem -LiteralPath $pluginRoot -Recurse -File | Select-String -Pattern '\[TODO:|TODO placeholder'
if ($placeholderMatches) {
    throw "Plugin contains unfinished placeholder text."
}

$courseLeakage = Get-ChildItem -LiteralPath $pluginRoot -Recurse -File | Where-Object {
    $_.FullName -match '[\\/]docs[\\/]learner[\\/]' -or
    $_.Extension -eq '.html'
}
if ($courseLeakage) {
    throw "Plugin contains course answer or checkpoint files."
}

Write-Host "Plugin validation passed for $Path."
