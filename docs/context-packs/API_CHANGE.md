# API Change Context Pack

Use this context pack when changing backend API behavior.

## Read First

- `AGENTS.md`
- `docs/DOMAIN_MAP.md`
- `docs/REPOSITORY_MAP.md`
- `sample-app/backend/README.md`

## Expected Workflow

1. Identify the endpoint and business behavior.
2. Update or add request/response records.
3. Implement service and repository changes.
4. Add or update tests.
5. Run backend verification.
6. Summarize evidence.

## API Conventions

- Return `ApiResponse<T>` from controllers.
- Keep controller logic thin.
- Put SQL access in repositories.
- Keep business rules in services.
- Use SQLite-compatible SQL.
