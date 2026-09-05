$ErrorActionPreference = "Stop"

$repoRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$frontendDir = Join-Path $repoRoot "sample-app\frontend"
$toolsDir = Join-Path $repoRoot "tools"
$bundledNode = Join-Path $toolsDir "node"
$bundledNpmCache = Join-Path $toolsDir "npm-cache"

if (Test-Path $bundledNode) {
    $env:PATH = (Join-Path $bundledNode "bin") + [IO.Path]::PathSeparator + $env:PATH
}

if (Test-Path $bundledNpmCache) {
    $env:npm_config_cache = $bundledNpmCache
}

Push-Location $frontendDir
try {
    & "npm" "--silent" "test" "--" "--silent"

    if ($LASTEXITCODE -ne 0) {
        exit $LASTEXITCODE
    }

    & "npm" "--silent" "run" "build"

    if ($LASTEXITCODE -ne 0) {
        exit $LASTEXITCODE
    }

    Write-Host "Frontend tests and production build passed."
} finally {
    Pop-Location
}
