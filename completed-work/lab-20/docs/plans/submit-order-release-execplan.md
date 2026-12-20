# Submit Order Release ExecPlan

## Outcome and Authority

Deliver `POST /api/orders` and its UI workflow as a reviewable release candidate. The specification in `docs/specs/submit-order.md` owns business behavior. This plan owns sequencing, selected skills, evidence gates, and stop conditions. A human reviewer owns approval and the final release decision.

## Scope and Non-Goals

Scope includes order header and lines, atomic persistence, server-owned pricing and totals, status selection, idempotency, safe diagnostics, UI submission and result states, automated checks, browser proof, HAR, JFR, SQLite reconciliation, independent review, done audit, and PR packaging.

Approval workflow, fulfillment, cancellation, tax, discounts, payment, shipping charge, inventory reservation, authentication, and production deployment remain out of scope.

## Current checkpoint

Revision 1 is an example. No actions are authorized. On recovery, reconcile the specification, evals, workspace and available skills with the learner. Ask for confirmation of requirements and worklist review before D1. Treat all evidence below as required, never as observed.

## Design Gates

| Gate | Owner | Pass Criteria | Failure Action |
|---|---|---|---|
| Business and API design | Developer and product reviewer | Required fields, server-owned decisions, errors, and open questions are resolved or explicitly accepted. | Revise the specification; do not code. |
| Technical design | Developer | Endpoint, service transaction, repository writes, schema changes, idempotency, rollback behavior, UI flow, and test boundaries are named. | Revise the plan; do not code. |
| Plan approval | Human reviewer | Scope, phases, skills, checks, and stopping points are accepted in the approval record. | Report `NOT AUTHORIZED`. |

## Worklist

Each row depends on acceptance of the previous result and separate permission to start. The human reviewer decides after every row. Split conditional corrections into their own approved tasks and rerun affected checks. Record each decision below.

| Phase | Work Item | Selected Skill | Evidence | Stop Condition |
|---|---|---|---|---|
| D1 | Draft API, data, rollback, UI and security design in this plan. | Native Codex for cross-layer design | Alternatives and case mapping | Hold on unresolved decisions. |
| D2 | Challenge design independently. | Human reviewer | Findings and disposition | Require explicit design acceptance before code. |
| 1 | Implement schema, records, repository, transactional service, controller, validation, idempotency, and safe logging. | rest-service-builder | Focused backend tests and requirement-to-test map | Stop before frontend changes and on any unresolved trust-boundary decision. |
| 2 | Review JUnit coverage and add missing negative and transaction tests. | unit-test-builder | Success, rollback, pricing, threshold, replay, and mismatch tests | Stop when each specification invariant has observable proof or a named gap. |
| 2a | Align the Inspector with the approved Order schema. | Native Codex for the fixed-query adapter and protocol tests | Closed schema checks and named reads | Stop if new database authority would be required. |
| 3 | Implement order entry, line editing, submit states, validation, retry, and result details with shared components. | ui-builder | Focused frontend tests and acceptance-criterion map | Stop before unrelated dashboard or component redesign. |
| 3a | Check frontend unit coverage and fill missing cases. | unit-test-builder | State transitions, errors and retries | Stop on missing cases. |
| 3b | Run integration and regression checks. | Native Codex for repository commands | Test and smoke results | Stop on failure. |
| 4 | Exercise valid and negative workflows in a visible browser. | manual-qa-tester | Signed observation record and screenshots where useful | Stop on the first blocking defect. |
| 5 | Capture and analyze sanitized network evidence. | har-analyzer | HAR file and findings tied to requests | Stop if the recording is missing or contains unsanitized secrets. |
| 6 | Capture and analyze backend runtime behavior; reconcile API, logs, and SQLite rows. | jfr-analyzer | JFR file, runtime findings, and data reconciliation | Stop if the recording is missing or transaction evidence conflicts. |
| 7 | Review the complete change from fresh context. | code-reviewer | Findings ordered by severity and disposition | Stop while any accepted blocking finding remains unresolved. |
| 7a | Resolve accepted findings and retest if needed. | rest-service-builder or ui-builder with unit-test-builder, as approved | Corrected diff and rerun results or explicit omission | Return to review. |
| 7b | Update the relevant documentation. | Native Codex for reviewed documentation edits | Contract matches observed behavior | Stop on contradictions. |
| 8 | Audit every done criterion against named evidence. | done-checklist-auditor | Claim-by-claim pass/fail record | A missing required artifact fails the gate. |
| 9 | Prepare the release summary for human review. | pr-package-builder | Summary, tests, proof, risk, and reviewer questions | Do not claim release approval. |
| 10 | Decide whether to accept the candidate. | Human reviewer | Recorded decision and residual risks | No publication. |

## Verification Order

1. Run the smallest focused backend or frontend test after each implementation change.
2. Run `node scripts/workshop.mjs test-backend` and `node scripts/workshop.mjs test-frontend` after each completed layer.
3. Run `node scripts/workshop.mjs smoke-submit-order` before browser and performance capture.
4. Capture visible browser behavior and sanitized HAR evidence.
5. Run the backend with `node scripts/workshop.mjs start-backend --jfr docs/learner/lab-22/submit-order.jfr`, exercise the workflow, stop it cleanly, and analyze the finalized recording.
6. Compare the API result with the Inspector’s header and lines. Verify event and idempotency writes through backend tests. Record any missing log correlation.
7. Perform independent review, done audit, and release packaging only after the evidence gates pass.

## Approval history

Append a row for each actual decision. Acceptance alone leaves the next action paused. A restored example grants no permission. Keep rejected and superseded decisions visible.

| Revision and ID | Evidence and gaps | Human decision, reviewer and date | Conditions and risk | Single next task authorized |
|---|---|---|---|---|

## Stop Conditions

Pause after each phase for the review stated above. Stop immediately for scope expansion, an unexplained test failure, a trust-boundary conflict, partial persistence, missing required HAR or JFR evidence, or an unresolved blocking review finding.
