---
name: rest-service-builder
description: Build or extend Spring Boot REST service slices in this workshop using the established controller, service, repository, DTO, validation, logging, idempotency, and test patterns.
---

# REST Service Builder

Use this skill when a lab asks for a Spring Boot API, service, repository, DTO, or persistence-backed workflow.

## Workflow

1. Inspect `AGENTS.md`, the lab contract, and the nearest existing package with the same shape.
2. Identify the server-owned business rules, trust boundaries, API shape, and persistence tables before coding.
3. Keep controllers thin: request binding, status mapping, and delegation only.
4. Put transactions, validation orchestration, idempotency decisions, and business outcomes in the service layer.
5. Keep SQL in repository classes and return typed records or DTOs rather than maps.
6. Log meaningful service outcomes without logging secrets, full payloads, or unnecessary personal data.
7. Add focused tests for success, validation, conflict/idempotency, and boundary behavior.
8. Run the focused backend check first, then the backend regression script.

## Required Output

Finish with changed files, business behavior proved, tests run, log behavior added or inspected, and residual risk.

Stop before expanding schema, dependencies, API compatibility, or unrelated packages unless the user approves that expansion.
