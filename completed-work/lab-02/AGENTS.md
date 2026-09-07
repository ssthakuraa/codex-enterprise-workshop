# Repository Instructions

This repository is a training product for enterprise developers learning Codex-driven delivery.

## Course Principle

Teach workflow through a realistic but compact application. Do not let the order-management sample app become the main subject of the course.

The recurring workflow is:

```text
Context -> Contract -> Worklist -> Change -> Evidence -> Review -> Reuse
```

## Engineering Expectations

- Keep changes small and reviewable.
- Prefer existing repository patterns over new abstractions.
- Keep training labs focused on one primary Codex skill at a time.
- Add verification evidence with meaningful implementation changes.
- Avoid global machine assumptions; prefer repo-owned commands and pinned versions.
- Do not switch to a recovery checkpoint during a learner exercise unless the learner explicitly requests recovery.
- When asking a learner to open a repository file, run `node scripts/workshop.mjs workspace-path --relative <path>` and provide the resulting absolute path.

## Sample App Direction

The sample app uses:

- Spring Boot backend
- SQLite storage
- React, TypeScript, and Vite frontend

The basic course covers catalog capabilities: items, price lists, and price list lines.

The advanced course expands into customers, orders, review workflows, evidence packages, and reusable skills/plugins.

## Documentation Direction

When adding course material, connect each lab to:

- concept taught
- learner task
- expected Codex behavior
- verification step
- reflection question
