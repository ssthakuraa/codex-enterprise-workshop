$ErrorActionPreference = "Stop"

$repoRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$repositoryPath = Join-Path $repoRoot "sample-app\backend\src\main\java\com\codexenterprise\workshop\catalog\CatalogRepository.java"

$text = Get-Content -Raw -LiteralPath $repositoryPath
$fixed = "pll.effective_end_date >= ?"
$defect = "pll.effective_end_date > ?"

if ($text.Contains($defect)) {
    Write-Host "Lab 01 boundary defect is already planted."
    exit 0
}

if (-not $text.Contains($fixed)) {
    throw "Expected fixed effective-date predicate was not found. Refusing to modify CatalogRepository.java."
}

$text = $text.Replace($fixed, $defect)
Set-Content -LiteralPath $repositoryPath -Value $text -NoNewline

Write-Host "Planted Lab 01 exclusive end-date defect in CatalogRepository.java."
