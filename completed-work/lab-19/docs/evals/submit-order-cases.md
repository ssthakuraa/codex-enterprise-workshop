# Submit Order Eval Cases

These cases test the contract in `docs/specs/submit-order.md`. Each case must verify the HTTP response, persisted state, and relevant safe log or audit signal.

| Case | Input | Expected Result | Persisted State | Risk Covered |
|---|---|---|---|---|
| Valid single line | Active customer, active item, quantity 2, unique request ID | `201`; server-priced order and correct total | One header, one line, one event, one idempotency record | Happy path and server-owned pricing |
| Valid multiple lines | Two active items with effective prices | `201`; line totals reconcile to order total | One header and two lines in one transaction | Total reconciliation |
| Missing customer | Unknown customer ID | `404` | No order rows | Referential validation |
| Inactive customer | Suspended customer | `400` | No order rows | Customer eligibility |
| Inactive item | Inactive item ID | `400` | No order rows | Catalog eligibility |
| Nonpositive quantity | Quantity 0 or negative | `400` | No order rows | Input validation |
| Missing effective price | Active item without price coverage on business date | `400` | No order rows | Pricing gap |
| Matching replay | Same request ID and equivalent request | Original successful response | No additional rows | Idempotent retry |
| Mismatched replay | Same request ID with changed customer, item, or quantity | `409` | No additional rows | Idempotency-key misuse |
| Invalid line in multi-line request | One valid line and one invalid line | `400` | No header, line, event, or idempotency row | Atomic rollback |
| Duplicate item lines | Same item appears twice | `400` | No order rows | Ambiguous quantity and total handling |

For every rejected case, logs may identify the outcome and correlation value but must not contain full customer or request payloads.
