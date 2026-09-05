param(
    [string]$BaseUrl = "http://localhost:8080"
)

$ErrorActionPreference = "Stop"

$key = "smoke-order-" + [Guid]::NewGuid().ToString("N")
$body = @{
    customerId = 1
    priceListId = 2001
    clientTotal = 0.01
    lines = @(
        @{ itemId = 1001; quantity = 1 },
        @{ itemId = 1002; quantity = 1 }
    )
} | ConvertTo-Json -Depth 4

$headers = @{ "Idempotency-Key" = $key }
$created = Invoke-RestMethod -Method Post -Uri "$BaseUrl/api/orders" -Headers $headers -Body $body -ContentType "application/json" -TimeoutSec 10
if (-not $created.success -or -not $created.data.orderNumber -or $created.data.orderTotal -ne 31.48) {
    throw "Submit Order smoke create failed."
}

$replayed = Invoke-RestMethod -Method Post -Uri "$BaseUrl/api/orders" -Headers $headers -Body $body -ContentType "application/json" -TimeoutSec 10
if (-not $replayed.success -or $replayed.data.orderNumber -ne $created.data.orderNumber) {
    throw "Submit Order smoke replay failed."
}

Write-Host "Submit Order smoke test passed for $($created.data.orderNumber)."
