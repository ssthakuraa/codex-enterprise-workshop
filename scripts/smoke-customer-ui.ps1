param(
    [string]$BackendUrl = "http://localhost:8080",
    [string]$FrontendUrl = "http://localhost:5173"
)

$ErrorActionPreference = "Stop"

$health = Invoke-RestMethod -Uri "$BackendUrl/api/health" -TimeoutSec 10
if (-not $health.success -or $health.data.status -ne "UP") {
    throw "Backend health check failed."
}

$frontend = Invoke-WebRequest -Uri $FrontendUrl -TimeoutSec 10
if ($frontend.StatusCode -ne 200 -or $frontend.Content -notmatch '<div id="root">') {
    throw "Frontend app shell was not served."
}

& (Join-Path $PSScriptRoot "smoke-customer-onboarding.ps1") -BaseUrl $BackendUrl
if ($LASTEXITCODE -ne 0) {
    exit $LASTEXITCODE
}

Write-Host "Customer UI smoke prerequisites passed."
