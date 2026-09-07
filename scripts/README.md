# Workshop Commands

Use these repository-owned commands instead of depending on machine-wide project
tools. They prefer the workshop's local runtime bundle when present and otherwise
report the required installed runtime clearly.

## Start And Verify

```text
node scripts/workshop.mjs initialize
node scripts/workshop.mjs preflight
node scripts/workshop.mjs test-backend
node scripts/workshop.mjs test-frontend
node scripts/workshop.mjs start-backend
node scripts/workshop.mjs start-frontend
node scripts/workshop.mjs smoke-test
```

Run the backend and frontend launchers in separate terminals. Stop a running
process with `Ctrl+C` in the terminal that started it.

## Lab Utilities

Run `node scripts/workshop.mjs help` to see the complete cross-platform command
surface. The numbered guides tell you when to use fixture, reset, browser, hook,
smoke, skill, plugin, and SQLite-inspector commands. Do not run a future lab's
utility to discover its implementation early.

Reset commands remove only their named lab's generated fixture or learner state.
They are not broad workspace rollback commands. Review uncertain source changes
before restoring files from a `completed-work` recovery folder.
