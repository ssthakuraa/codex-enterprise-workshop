$ErrorActionPreference = "Stop"

$repoRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$skillsRoot = Join-Path $repoRoot ".agents\skills"
$failures = New-Object System.Collections.Generic.List[string]

foreach ($skillDir in Get-ChildItem -LiteralPath $skillsRoot -Directory | Sort-Object Name) {
    $path = Join-Path $skillDir.FullName "SKILL.md"
    if (-not (Test-Path -LiteralPath $path)) {
        $failures.Add("$($skillDir.Name): SKILL.md is missing") | Out-Null
        continue
    }

    $content = Get-Content -LiteralPath $path -Raw
    if ($content -notmatch '(?sm)^---\s*\r?\n.*?^name:\s*([^\r\n]+)\s*$.*?^description:\s*([^\r\n]+)\s*$.*?^---\s*\r?\n') {
        $failures.Add("$($skillDir.Name): front matter must declare name and description") | Out-Null
        continue
    }

    if ($Matches[1].Trim() -ne $skillDir.Name) {
        $failures.Add("$($skillDir.Name): front-matter name does not match directory") | Out-Null
    }
    if ($Matches[2].Trim().Length -lt 20) {
        $failures.Add("$($skillDir.Name): description is too short to be a useful trigger") | Out-Null
    }
    if ($content -match '\[TODO:|TODO placeholder|<describe') {
        $failures.Add("$($skillDir.Name): unfinished placeholder text found") | Out-Null
    }
}

if ($failures.Count -gt 0) {
    Write-Host "Skill validation failed:" -ForegroundColor Red
    foreach ($failure in $failures) {
        Write-Host "- $failure"
    }
    exit 1
}

Write-Host ("Skill validation passed for {0} skills." -f ((Get-ChildItem -LiteralPath $skillsRoot -Directory).Count))
