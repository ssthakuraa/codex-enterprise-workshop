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
- Treat repository documentation as claims to verify when consequences matter.
- Use fresh Codex tasks after changing durable agent behavior such as this file, hooks, skills, plugins, or MCP configuration.

## Sample App Direction

The sample app uses:

- Spring Boot backend
- SQLite storage
- React, TypeScript, and Vite frontend

The basic course covers catalog capabilities: items, price lists, and price list lines.

The advanced course expands into customers, orders, review workflows, evidence packages, and reusable skills/plugins.

## Backend Pattern

For Spring Boot API work:

- keep HTTP routing in `*Controller`
- keep orchestration and business decisions in `*Service`
- keep SQL in `*Repository`
- return the shared `ApiResponse` envelope unless a lab contract says otherwise
- add focused controller or service tests before broad regression checks
- use `node scripts/workshop.mjs test-backend --test <TestClass>` for focused backend checks

Do not replace SQLite, introduce JPA, add authentication, or change API envelopes unless the lab explicitly asks for that decision.

## Frontend Pattern

For React work:

- keep HTTP details in `sample-app/frontend/src/api`
- keep page-level workflow in `sample-app/frontend/src/pages`
- reuse `sample-app/frontend/src/components` before adding new UI primitives
- keep loading, empty, and error states visible and testable
- run `node scripts/workshop.mjs test-frontend` after meaningful UI changes

## Recovery And Answer-Key Boundaries

`checkpoint/` contains recovery checkpoints. During a normal learner exercise, treat it as answer-key material and do not inspect it. Use it only when the learner explicitly starts a recovery path.

When creating or updating a checkpoint, exclude dependency folders, build output, local databases, logs, and Git history.

## Documentation Direction

When adding course material, connect each lab to:

- concept taught
- learner task
- expected Codex behavior
- verification step
- reflection question
