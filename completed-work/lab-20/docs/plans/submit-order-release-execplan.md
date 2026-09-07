# Submit Order Release ExecPlan

## Outcome and Authority

Deliver `POST /api/orders` and its UI workflow as a reviewable release candidate. The specification in `docs/specs/submit-order.md` owns business behavior. This plan owns sequencing, selected skills, evidence gates, and stop conditions. A human reviewer owns approval and the final release decision.

## Scope and Non-Goals

Scope includes order header and lines, atomic persistence, server-owned pricing and totals, status selection, idempotency, safe diagnostics, UI submission and result states, automated checks, browser proof, HAR, JFR, SQLite reconciliation, independent review, done audit, and PR packaging.

Approval workflow, fulfillment, cancellation, tax, discounts, payment, shipping charge, inventory reservation, authentication, and production deployment remain out of scope.

## Design Gates

| Gate | Owner | Pass Criteria | Failure Action |
|---|---|---|---|
| Business and API design | Developer and product reviewer | Required fields, server-owned decisions, errors, and open questions are resolved or explicitly accepted. | Revise the specification; do not code. |
| Technical design | Developer | Endpoint, service transaction, repository writes, schema changes, idempotency, rollback behavior, UI flow, and test boundaries are named. | Revise the plan; do not code. |
| Plan approval | Human reviewer | Scope, phases, skills, checks, and stopping points are accepted in the approval record. | Report `NOT AUTHORIZED`. |

## Implementation Worklist

| Phase | Work Item | Selected Skill | Evidence | Stop Condition |
|---|---|---|---|---|
| 1 | Implement schema, records, repository, transactional service, controller, validation, idempotency, and safe logging. | REST Service Builder | Focused backend tests and requirement-to-test map | Stop before frontend changes and on any unresolved trust-boundary decision. |
| 2 | Review negative and transaction cases; add only missing high-value tests. | Unit Test Builder | Success, rollback, pricing, threshold, replay, and mismatch tests | Stop when each specification invariant has observable proof or a named gap. |
| 3 | Implement order entry, line editing, submit states, validation, retry, and result details with shared components. | UI Builder | Focused frontend tests and acceptance-criterion map | Stop before unrelated dashboard or component redesign. |
| 4 | Exercise valid and negative workflows in a visible browser. | Manual QA Tester | Signed observation record and screenshots where useful | Stop on the first blocking defect. |
| 5 | Capture and analyze sanitized network evidence. | HAR Analyzer | HAR file and findings tied to requests | Stop if the recording is missing or contains unsanitized secrets. |
| 6 | Capture and analyze backend runtime behavior; reconcile API, logs, and SQLite rows. | JFR Analyzer | JFR file, runtime findings, and data reconciliation | Stop if the recording is missing or transaction evidence conflicts. |
| 7 | Review the complete change from fresh context. | Code Reviewer | Findings ordered by severity and disposition | Stop while any accepted blocking finding remains unresolved. |
| 8 | Audit every done criterion against named evidence. | Done Checklist Auditor | Claim-by-claim pass/fail record | A missing required artifact fails the gate. |
| 9 | Prepare the release summary for human review. | PR Package Builder | Summary, tests, proof, risk, and reviewer questions | Do not claim release approval. |

## Verification Order

1. Run the smallest focused backend or frontend test after each implementation change.
2. Run `./scripts/test-backend.ps1` and `./scripts/test-frontend.ps1` after each completed layer.
3. Run `./scripts/smoke-submit-order.ps1` before browser and performance capture.
4. Capture visible browser behavior and sanitized HAR evidence.
5. Run the backend with `./scripts/run-backend.ps1 -JfrPath docs/learner/lab-22/submit-order.jfr`, exercise the workflow, stop it cleanly, and analyze the finalized recording.
6. Reconcile the API response, safe logs, order header, order lines, event, and idempotency rows.
7. Perform independent review, done audit, and release packaging only after the evidence gates pass.

## Approval

- Decision: approved for workshop implementation
- Reviewer: course maintainer
- Date: 2026-09-06
- Authorized phases: 1 through 9, with the phase gates above
- Unresolved risks: browser, HAR, JFR, reconciliation, and independent review evidence must still pass
- Final acceptance: requires a passing done audit and human review of the PR package

## Stop Conditions

Pause after each phase for the review stated above. Stop immediately for scope expansion, an unexplained test failure, a trust-boundary conflict, partial persistence, missing required HAR or JFR evidence, or an unresolved blocking review finding.
