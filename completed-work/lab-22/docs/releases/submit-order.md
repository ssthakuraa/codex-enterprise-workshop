# Submit Order Release Candidate

Decision: `RELEASE` for the workshop training application.

## Scope

Submit Order was delivered across Spring Boot, SQLite, React, and TypeScript using the course contracts.

## Evidence

- Backend regression: `scripts/test-backend.ps1`
- Frontend regression/build: `scripts/test-frontend.ps1`
- Order read smoke: `scripts/smoke-order-read.ps1`
- Submit Order smoke and replay: `scripts/smoke-submit-order.ps1`
- Browser Order workflow: `docs/learner/lab-14/order-browser-workflow.json`
- Review-only CI fixture validation: `scripts/validate-review-workflow.ps1`

## Critical Behaviors

- Server owns order number, business date, status, currency, prices, line totals, and order total.
- Duplicate item lines are rejected.
- Equivalent replay returns the original order.
- Idempotency mismatch conflicts.
- Header, lines, event, and idempotency record are written in one transaction.
- UI uses server data for authoritative totals and displays success/error states without console warnings.

## Limitations

This is a workshop release candidate, not a production deployment. Approval workflow, tax, discounts, payment, shipping charge, inventory reservation, and external integrations remain out of scope.
