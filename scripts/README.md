# Workshop Commands

Use these repository-owned commands instead of depending on machine-wide project
tools. They prefer the workshop's local runtime bundle when present and otherwise
report the required installed runtime clearly.

## Start And Verify

```powershell
.\scripts\preflight.ps1
.\scripts\test-backend.ps1
.\scripts\test-frontend.ps1
.\scripts\run-backend.ps1
.\scripts\run-frontend.ps1
.\scripts\smoke-test.ps1
```

Run the backend and frontend launchers in separate terminals. Stop a running
process with `Ctrl+C` in the terminal that started it.

## Lab Utilities

The numbered guides tell you when to use fixture, reset, browser, hook, smoke,
skill, plugin, and SQLite-inspector commands. Do not run a future lab's utility to
discover its implementation early.

Reset commands remove only their named lab's generated fixture or learner state.
They are not broad workspace rollback commands. Review uncertain source changes
before recovering from a checkpoint branch.
