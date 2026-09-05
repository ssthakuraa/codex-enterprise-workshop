param(
    [string]$Profile = "default",
    [string]$JfrPath
)

$ErrorActionPreference = "Stop"

$repoRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$backendDir = Join-Path $repoRoot "sample-app\backend"
$toolsDir = Join-Path $repoRoot "tools"
$bundledJavaHome = Join-Path $toolsDir "jdk"
$bundledMaven = Join-Path $toolsDir "maven\bin\mvn.cmd"
$bundledMavenHome = Join-Path $toolsDir "maven"
$bundledMavenLauncher = Join-Path $bundledMavenHome "boot\plexus-classworlds-2.8.0.jar"
$bundledMavenRepo = Join-Path $toolsDir "m2-repository"

$env:MAVEN_SKIP_RC = "true"
$env:MAVEN_OPTS = (($env:MAVEN_OPTS, "-Xshare:off") -join " ").Trim()

if (Test-Path $bundledJavaHome) {
    $env:JAVA_HOME = (Resolve-Path $bundledJavaHome).Path
    $env:PATH = (Join-Path $bundledJavaHome "bin") + [IO.Path]::PathSeparator + $env:PATH
}

$mavenArgs = @("spring-boot:run")

if ($Profile -ne "default") {
    $mavenArgs += "-Dspring-boot.run.profiles=$Profile"
}

if ($JfrPath) {
    $requestedJfrPath = if ([IO.Path]::IsPathRooted($JfrPath)) {
        [IO.Path]::GetFullPath($JfrPath)
    } else {
        [IO.Path]::GetFullPath((Join-Path $repoRoot $JfrPath))
    }

    if (-not $requestedJfrPath.StartsWith($repoRoot, [StringComparison]::OrdinalIgnoreCase)) {
        throw "JFR output must stay inside the workshop repository: $requestedJfrPath"
    }

    if (Test-Path -LiteralPath $requestedJfrPath) {
        throw "JFR output already exists. Preserve it or remove it before recording again: $requestedJfrPath"
    }

    $jfrParent = Split-Path -Parent $requestedJfrPath
    New-Item -ItemType Directory -Force -Path $jfrParent | Out-Null
    $jfrRepository = Join-Path $repoRoot "tmp\jfr-repository"
    New-Item -ItemType Directory -Force -Path $jfrRepository | Out-Null
    $jfrArguments = "-XX:FlightRecorderOptions=repository='$jfrRepository' -XX:StartFlightRecording=filename='$requestedJfrPath',settings=profile,dumponexit=true"
    $mavenArgs += "-Dspring-boot.run.jvmArguments=$jfrArguments"
    Write-Host "JFR recording will be finalized at: $requestedJfrPath"
}

if (Test-Path $bundledMavenRepo) {
    $mavenArgs += "-Dmaven.repo.local=$bundledMavenRepo"
}

Push-Location $backendDir
try {
    if ((Test-Path $bundledMavenLauncher) -and (Test-Path $bundledJavaHome)) {
        & (Join-Path $env:JAVA_HOME "bin\java.exe") `
            "-Xshare:off" `
            "-classpath" $bundledMavenLauncher `
            "-Dclassworlds.conf=$bundledMavenHome\bin\m2.conf" `
            "-Dmaven.home=$bundledMavenHome" `
            "-Dmaven.multiModuleProjectDirectory=$backendDir" `
            "org.codehaus.plexus.classworlds.launcher.Launcher" `
            @mavenArgs
    } elseif (Test-Path $bundledMaven) {
        & $bundledMaven @mavenArgs
    } elseif (Test-Path ".\mvnw.cmd") {
        & ".\mvnw.cmd" @mavenArgs
    } else {
        & "mvn" @mavenArgs
    }

    if ($LASTEXITCODE -ne 0) {
        exit $LASTEXITCODE
    }
} finally {
    Pop-Location
}
