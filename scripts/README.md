# Workshop Commands

Run commands from the project root. On Windows use `.\scripts\workshop.cmd` in place of `node scripts/workshop.mjs` in every terminal. For example, run `.\scripts\workshop.cmd preflight`. On macOS or Linux use `sh scripts/workshop.sh preflight` if you installed Node under `tools/node/bin`.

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

Lab 04 preparation stops if the notes folder contains files. Rename that folder before starting another attempt. Review the affected files before running any reset or restoring from a `completed-work` recovery folder.
