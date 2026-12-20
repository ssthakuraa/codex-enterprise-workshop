# Submit Order Eval Cases

These cases test the contract in `docs/specs/submit-order.md`. Each case must verify the HTTP response, persisted state, and relevant safe log or audit signal.

| ID | Case | Input | Expected Result | Persisted State | Risk Covered |
|---|---|---|---|---|---|
| ORDER-001 | Valid single line | Active customer, active item, quantity 2, unique request ID | `201`; server-priced order and correct total | One header, one line, one event, one idempotency record | Happy path and server-owned pricing |
| ORDER-002 | Valid multiple lines | Two active items with effective prices | `201`; line totals reconcile to order total | One header and two lines in one transaction | Total reconciliation |
| ORDER-003 | Missing customer | Unknown customer ID | `404` | No order rows | Referential validation |
| ORDER-004 | Inactive customer | Suspended customer | `400` | No order rows | Customer eligibility |
| ORDER-005 | Inactive item | Inactive item ID | `400` | No order rows | Catalog eligibility |
| ORDER-006 | Nonpositive quantity | Quantity 0 or negative | `400` | No order rows | Input validation |
| ORDER-007 | Missing effective price | Active item without price coverage on business date | `400` | No order rows | Pricing gap |
| ORDER-008 | Matching replay | Same request ID and equivalent request | Original successful response | No additional rows | Idempotent retry |
| ORDER-009 | Mismatched replay | Same request ID with changed customer, item, or quantity | `409` | No additional rows | Idempotency-key misuse |
| ORDER-010 | Invalid line in multi-line request | One valid line and one invalid line | `400` | No header, line, event, or idempotency row | Atomic rollback |
| ORDER-011 | Duplicate item lines | Same item appears twice | `400` | No order rows | Ambiguous quantity and total handling |
| ORDER-012 | Exact threshold | One unit at 1000.00 in a controlled price fixture | `201`, SUBMITTED | One order totaling 1000.00 | Inclusive boundary |
| ORDER-013 | Above threshold | One unit at 1000.01 in a controlled price fixture | `201`, PENDING_APPROVAL | One order totaling 1000.01 | Approval threshold |
| ORDER-014 | Quantity upper limit | One active item, quantity 999 | `201` | One line with quantity 999 | Inclusive quantity limit |
| ORDER-015 | Excess quantity | One active item, quantity 1000 | `400` | No order rows | Input validation |

For every rejected case, logs may identify the outcome and correlation value but must not contain full customer or request payloads.
