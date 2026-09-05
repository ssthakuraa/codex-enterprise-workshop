param(
    [switch]$Json
)

$ErrorActionPreference = "Stop"

$repoRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path

function Test-CommandAvailable {
    param([string]$Name)
    return [bool](Get-Command $Name -ErrorAction SilentlyContinue)
}

$checks = @(
    @{
        name = "Repo root"
        ok = (Test-Path -LiteralPath (Join-Path $repoRoot "sample-app\backend\pom.xml")) -and
            (Test-Path -LiteralPath (Join-Path $repoRoot "sample-app\frontend\package.json"))
        detail = $repoRoot
    },
    @{
        name = "Backend project"
        ok = Test-Path -LiteralPath (Join-Path $repoRoot "sample-app\backend\pom.xml")
        detail = "sample-app/backend/pom.xml"
    },
    @{
        name = "Frontend project"
        ok = Test-Path -LiteralPath (Join-Path $repoRoot "sample-app\frontend\package.json")
        detail = "sample-app/frontend/package.json"
    },
    @{
        name = "Repo-local JDK"
        ok = Test-Path -LiteralPath (Join-Path $repoRoot "tools\jdk\bin\java.exe")
        detail = "tools/jdk/bin/java.exe"
    },
    @{
        name = "Repo-local Maven"
        ok = Test-Path -LiteralPath (Join-Path $repoRoot "tools\maven\boot\plexus-classworlds-2.8.0.jar")
        detail = "tools/maven"
    },
    @{
        name = "Repo-local Maven cache"
        ok = Test-Path -LiteralPath (Join-Path $repoRoot "tools\m2-repository\org\springframework\boot\spring-boot-starter-parent\3.3.5")
        detail = "tools/m2-repository"
    },
    @{
        name = "Node command"
        ok = Test-CommandAvailable "npm"
        detail = "npm available on PATH or through repo-local Node when provided"
    },
    @{
        name = "Native Git"
        ok = Test-CommandAvailable "git"
        detail = "git available on PATH"
    }
)

$result = [pscustomobject]@{
    checkedAt = (Get-Date).ToString("o")
    repoRoot = $repoRoot
    passed = -not ($checks | Where-Object { -not $_.ok })
    checks = $checks
}

if ($Json) {
    $result | ConvertTo-Json -Depth 5
} else {
    foreach ($check in $checks) {
        $status = if ($check.ok) { "PASS" } else { "FAIL" }
        Write-Host ("[{0}] {1} - {2}" -f $status, $check.name, $check.detail)
    }

    if (-not $result.passed) {
        throw "Preflight failed. Fix failed checks before running labs."
    }
}
