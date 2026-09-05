# Order Read Contract

Order Read exposes committed orders without allowing submission or mutation.

## List

- Route: `GET /api/orders`
- Fields: order id, order number, customer id, customer display name, order date, status, currency, and order total.
- Sort: order number ascending.

## Detail

- Route: `GET /api/orders/{orderId}`
- Adds price list id and server-priced lines.
- Lines include item id, SKU, item name, quantity, unit price, and line total.
- Missing order returns `404` through the standard API envelope.

## Boundaries

- Read operations never expose customer street address or idempotency fingerprints.
- Order totals are displayed from server data, not recomputed as authoritative browser state.
- Submit, approval, repricing, cancellation, and fulfillment are out of scope until the capstone.
