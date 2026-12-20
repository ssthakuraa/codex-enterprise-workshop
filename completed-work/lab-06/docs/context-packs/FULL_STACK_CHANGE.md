# Full-Stack Change Context Pack

Use this context pack when a task spans Spring Boot, SQLite, and React.

## Confirm First

- user-visible behavior and non-goals
- API request and response contract
- data ownership and persistence boundary
- whether existing backend and frontend patterns are sufficient
- focused evidence required before broad regression

## Read First

- `AGENTS.md`
- `docs/DOMAIN_MAP.md`
- `docs/REPOSITORY_MAP.md`
- task contract or accepted plan

## Add API Pack When

Use `docs/context-packs/API_CHANGE.md` when the task changes endpoint behavior, validation, service orchestration, SQL, schema, seed data, or backend tests.

## Add UI Pack When

Use `docs/context-packs/UI_CHANGE.md` when the task changes page flow, API client calls, React Query hooks, reusable components, loading, empty, error, or browser-visible states.

## Progressive Reads

Read more only after naming the question:

- owning controller/service/repository: when API route or business owner is unknown
- schema and seed: when behavior depends on relational state
- frontend page and query hook: when browser behavior or client contract is affected
- tests: before implementation and before declaring done
- logs or runtime data: when tests pass but behavior is still uncertain

## Exclude

- `completed-work/` unless the learner explicitly starts recovery
- generated student HTML (under `course/student/` in a learner clone)
- dependency folders, build output, local databases, and logs
- unrelated future labs or answer-key material
- stale context that has not been checked against source or runtime behavior

## Verification

Select evidence that matches the change:

- focused backend tests before backend regression
- focused frontend tests before frontend build
- API smoke checks for changed endpoints
- browser checks for user-visible behavior
- SQLite read-only inspection for persisted relationships
- log/correlation evidence when runtime behavior or idempotency matters

## Stop Conditions

Stop and ask before expanding scope when:

- the task requires a product decision not present in the contract
- implementation requires new infrastructure or dependency choices
- evidence contradicts the plan
- sensitive data, credentials, production systems, or answer-key paths are involved
- focused checks cannot be run or interpreted
