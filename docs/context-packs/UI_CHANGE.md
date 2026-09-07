# UI Change Context Pack

Use this context pack when changing frontend behavior.

## Read First

- `AGENTS.md`
- `docs/DOMAIN_MAP.md`
- `docs/REPOSITORY_MAP.md`
- `docs/UI_COMPONENT_MAP.md`
- `sample-app/frontend/README.md`

## Expected Workflow

1. Identify the page or workflow being changed.
2. Reuse existing components before adding new primitives.
3. Keep API calls inside `src/api`.
4. Add or update a focused frontend test.
5. Run frontend tests and build.
6. Summarize evidence.

## UI Conventions

- Use `PageHeader` for page titles.
- Use `DataTable` for tabular data.
- Use `Select` for option sets.
- Use `Badge` for compact status.
- Use `EmptyState` for empty or error states.
- Use `Spinner` for loading states.
