param(
    [Parameter(Mandatory = $true)]
    [ValidateSet("Quiet", "Noisy", "Disabled")]
    [string]$Profile
)

$ErrorActionPreference = "Stop"

$repoRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$codexDir = Join-Path $repoRoot ".codex"
$target = Join-Path $codexDir "hooks.json"

if ($Profile -eq "Disabled") {
    if (Test-Path -LiteralPath $target) {
        Remove-Item -LiteralPath $target -Force
    }
    Write-Host "Disabled repo-local Lab 05 hooks. Restart Codex before testing hook discovery."
    exit 0
}

$sourceName = if ($Profile -eq "Quiet") { "hooks.quiet.json" } else { "hooks.noisy.json" }
$source = Join-Path $repoRoot ".training\hooks\lab-05\$sourceName"

if (-not (Test-Path -LiteralPath $source)) {
    throw "Missing hook profile: $source"
}

New-Item -ItemType Directory -Force -Path $codexDir | Out-Null
Copy-Item -LiteralPath $source -Destination $target -Force
Write-Host "Installed $Profile Lab 05 hooks to .codex/hooks.json. Restart Codex before testing hook discovery."
