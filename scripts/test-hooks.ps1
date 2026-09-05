$ErrorActionPreference = "Stop"

$repoRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
Push-Location $repoRoot
try {
    $allowedInput = '{"hook_event_name":"PreToolUse","tool_name":"Bash","tool_input":{"command":"Get-Content course/student/lab-01-agentic-foundations.html"} }'
    $blockedInput = '{"hook_event_name":"PreToolUse","tool_name":"Bash","tool_input":{"command":"Set-Content course/student/lab-01-agentic-foundations.html changed"} }'

    $allowed = $allowedInput | node scripts\hooks\protect-course-guides.mjs
    if ($allowed) {
        throw "Allowed command unexpectedly produced a blocking hook response."
    }

    $blocked = $blockedInput | node scripts\hooks\protect-course-guides.mjs
    if (-not $blocked.Contains('"permissionDecision":"deny"')) {
        throw "Blocked command did not produce the expected deny response."
    }

    $recordInput = '{"hook_event_name":"PostToolUse","tool_name":"Bash","cwd":"C:\\workshop","permission_mode":"default","model":"test-model","tool_input":{"command":"secret-like text should not be recorded in quiet mode"}}'
    $recordInput | node scripts\hooks\record-event.mjs --mode quiet | Out-Null

    $eventsPath = Join-Path $repoRoot ".training\hook-events\events.jsonl"
    if (-not (Test-Path -LiteralPath $eventsPath)) {
        throw "Expected sanitized hook event file was not created."
    }

    $events = Get-Content -Raw -LiteralPath $eventsPath
    if ($events.Contains("secret-like text")) {
        throw "Quiet hook recorder leaked tool input."
    }

    Write-Host "Hook fixture tests passed."
} finally {
    Pop-Location
}
