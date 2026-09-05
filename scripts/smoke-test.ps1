param(
    [string]$BaseUrl = "http://localhost:8080"
)

$ErrorActionPreference = "Stop"

function Invoke-Json {
    param([string]$Path)
    return Invoke-RestMethod -Method Get -Uri "$BaseUrl$Path" -TimeoutSec 10
}

$health = Invoke-Json "/api/health"
if (-not $health.success -or $health.data.status -ne "UP") {
    throw "Health check failed."
}

$items = Invoke-Json "/api/catalog/items"
if (-not $items.success -or $items.data.Count -lt 4) {
    throw "Catalog items smoke check failed."
}

$priceLists = Invoke-Json "/api/catalog/price-lists"
if (-not $priceLists.success -or $priceLists.data.Count -lt 3) {
    throw "Price list smoke check failed."
}

$effectivePrice = Invoke-Json "/api/catalog/price-lists/2001/items/1001/effective-price?asOfDate=2026-06-30"
if (-not $effectivePrice.success -or $effectivePrice.data.unitPrice -ne 17.99) {
    throw "Effective price boundary smoke check failed."
}

Write-Host "Smoke tests passed for $BaseUrl."
