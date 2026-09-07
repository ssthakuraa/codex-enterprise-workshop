# Submit Order Specification

## API

`POST /api/orders` with required `Idempotency-Key`.

Request:

```json
{
  "customerId": 1,
  "priceListId": 2001,
  "lines": [
    { "itemId": 1001, "quantity": 2 }
  ]
}
```

## Server-Owned Decisions

- business date from injected `Clock`
- effective unit prices
- currency
- line totals and order total
- status
- order number
- persistence timestamps

Client-supplied price, total, status, order number, customer number, or business date is not authoritative.

## Invariants

- Customer must exist and be `ACTIVE`.
- Price list must exist.
- Item must be active and have an effective price on the business date.
- Duplicate item lines are rejected.
- Quantity is an integer from 1 through 999.
- Exact `1000.00` total is `SUBMITTED`; above `1000.00` is `PENDING_APPROVAL`.
- Header, lines, event, and idempotency record commit atomically.
- Equivalent same-key replay returns the original order.
- Same-key semantic mismatch returns conflict and writes no additional order rows.

## Non-Goals

Approval workflow, fulfillment, cancellation, external tax, discounts, payment, shipping charge, inventory reservation, and production deployment are outside this training release.

## Approval

- Decision: approved for workshop implementation
- Reviewer: course maintainer
- Date: 2026-09-06
- Conditions: implementation must follow the trust boundaries and atomic-write invariants above
- Unresolved risks: browser, HAR, JFR, and final review evidence remain required before release acceptance
