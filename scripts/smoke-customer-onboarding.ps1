param(
    [string]$BaseUrl = "http://localhost:8080"
)

$ErrorActionPreference = "Stop"

$key = "smoke-customer-" + [Guid]::NewGuid().ToString("N")
$email = "smoke+" + [Guid]::NewGuid().ToString("N").Substring(0, 8) + "@northstar.example"
$body = @{
    displayName = "Smoke Test Customer"
    email = $email
    billingAddress = @{
        line1 = "100 Market Street"
        city = "San Francisco"
        region = "CA"
        postalCode = "94105"
        countryCode = "US"
    }
} | ConvertTo-Json -Depth 4

$headers = @{ "Idempotency-Key" = $key }
$created = Invoke-RestMethod -Method Post -Uri "$BaseUrl/api/customers" -Headers $headers -Body $body -ContentType "application/json" -TimeoutSec 10

if (-not $created.success -or -not $created.data.customerNumber -or $created.data.email -ne $email) {
    throw "Customer onboarding smoke create failed."
}

$replayed = Invoke-RestMethod -Method Post -Uri "$BaseUrl/api/customers" -Headers $headers -Body $body -ContentType "application/json" -TimeoutSec 10

if (-not $replayed.success -or $replayed.data.customerNumber -ne $created.data.customerNumber) {
    throw "Customer onboarding smoke replay failed."
}

Write-Host "Customer onboarding smoke test passed for $($created.data.customerNumber)."
