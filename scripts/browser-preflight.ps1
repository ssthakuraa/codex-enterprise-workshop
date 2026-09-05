param(
    [string]$BackendUrl = "http://localhost:8080",
    [string]$FrontendUrl = "http://localhost:5173"
)

$ErrorActionPreference = "Stop"

$backend = Invoke-RestMethod -Uri "$BackendUrl/api/health" -TimeoutSec 10
if (-not $backend.success -or $backend.data.status -ne "UP") {
    throw "Backend service is not ready."
}

$frontend = Invoke-WebRequest -Uri $FrontendUrl -TimeoutSec 10
if ($frontend.StatusCode -ne 200 -or $frontend.Content -notmatch "Codex Enterprise Workshop") {
    throw "Frontend service is not ready."
}

Write-Host "Browser preflight passed. Open $FrontendUrl with the available browser surface."
