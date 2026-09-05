$ErrorActionPreference = "Stop"

$repoRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$labDir = Join-Path $repoRoot "docs\learner\lab-04"

if (Test-Path -LiteralPath $labDir) {
    $resolved = (Resolve-Path -LiteralPath $labDir).Path
    $expectedParent = [IO.Path]::GetFullPath((Join-Path $repoRoot "docs\learner"))
    if (-not $resolved.StartsWith($expectedParent, [StringComparison]::OrdinalIgnoreCase)) {
        throw "Refusing to remove unexpected path: $resolved"
    }

    Remove-Item -LiteralPath $resolved -Recurse -Force
}

New-Item -ItemType Directory -Force -Path $labDir | Out-Null
Write-Host "Reset Lab 04 learner context experiment output."
