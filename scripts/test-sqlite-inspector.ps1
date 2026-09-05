$ErrorActionPreference = "Stop"

$repoRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$toolDir = Join-Path $repoRoot "tools\sqlite-inspector-mcp"
$dbDir = Join-Path $repoRoot ".training\mcp"
$dbPath = Join-Path $dbDir "workshop-inspector.db"

New-Item -ItemType Directory -Force -Path $dbDir | Out-Null
if (Test-Path -LiteralPath $dbPath) {
    Remove-Item -LiteralPath $dbPath -Force
}

$env:SQLITE_INSPECTOR_DB = $dbPath

Push-Location $toolDir
try {
    & node .\src\server.mjs init_fixture | Out-Null
    & node --test .\test\*.test.mjs
    if ($LASTEXITCODE -ne 0) {
        exit $LASTEXITCODE
    }
    Write-Host "SQLite inspector contract tests passed."
} finally {
    Pop-Location
    Remove-Item Env:\SQLITE_INSPECTOR_DB -ErrorAction SilentlyContinue
}
