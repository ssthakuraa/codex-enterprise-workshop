# Customer Search Lightweight ExecPlan

## Outcome

Add customer search and read behavior with status and region filtering while preserving the existing onboarding contract.

## Scope

- Add a read-only customer search endpoint with an optional name-or-email query, status filter, and region filter.
- Add a customer detail endpoint for on-demand retrieval.
- Return the fields required by the customer maintenance table and detail view.
- Connect the customer page to the endpoint with loading, empty, error, and success states.
- Show suspended customers in results, but make them unavailable for new-order selection.
- Add focused backend and frontend tests, then run the repository regression checks.

## Non-Goals

Customer update, delete, risk-tier filtering, order history, authentication, pagination, and production deployment are outside this plan.

## Work Items

| Work Item | Selected Skill | Likely Files | Focused Check | Stop Condition |
|---|---|---|---|---|
| Confirm API, status, and response boundaries | REST Service Builder | customer controller, service, repository, response records | contract review | Stop if response fields, region semantics, or suspended-customer behavior are unresolved. |
| Implement search and detail behavior | REST Service Builder | customer backend and focused tests | name, email, status, region, detail, and onboarding regression tests | Stop if onboarding behavior or schema must change unexpectedly. |
| Implement maintenance-page data flow | UI Builder | customer page, API client, focused tests | loading, empty, error, results, filters, detail, and suspended-state UI tests | Stop if a new component system or Order workflow is proposed. |
| Verify the integrated slice | Manual QA Tester | smoke scripts and visible browser | named search, filters, detail dialog, suspended-state, and regression checks | Stop on the first unexplained failure. |

## Human Review Points

1. Approve the response fields, filter behavior, and suspended-customer rule before implementation.
2. Review the backend diff before frontend work begins.
3. Review visible loading, empty, error, and populated states before accepting the slice.

## Completion Evidence

- focused backend and frontend tests pass
- repository backend and frontend checks pass
- browser checks prove name and email search, status and region filters, detail on demand, and the suspended-customer state
- final diff contains no work from the non-goal list

## Final Stop Condition

Stop after reporting changed files, observed checks, browser evidence, and residual risk. Do not expand into customer update, delete, or order behavior.
