# Lab 05 Hook Fixtures

These fixtures teach Codex hooks as guardrails and observability points. They are not a complete security boundary.

Current course assumptions are aligned with the official hooks documentation at `https://learn.chatgpt.com/docs/hooks` as reviewed during course construction:

- repo-local hooks can be configured through `<repo>/.codex/hooks.json`
- multiple matching hook sources can run
- `PreToolUse` can deny supported local tool calls
- `PostToolUse` observes after the tool has already run
- some tool paths can opt out, so hooks must be paired with permissions, review, and tests

## Profiles

- `hooks.quiet.json`: concise startup context, sanitized event recording, and a deny rule for writes to generated course guides
- `hooks.noisy.json`: intentionally broad and chatty profile for comparison

Use `node scripts/workshop.mjs set-hooks --profile quiet` to copy a profile into
`.codex/hooks.json`.
