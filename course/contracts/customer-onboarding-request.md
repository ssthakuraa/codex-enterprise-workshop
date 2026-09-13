# Customer Onboarding Contract

## Endpoint

`POST /api/customers`

## Required Header

`Idempotency-Key`: nonblank caller-generated key.

## Request Body

```json
{
  "displayName": "Northstar Coffee",
  "email": "buyer@northstar.example",
  "billingAddress": {
    "line1": "100 Market Street",
    "city": "San Francisco",
    "region": "CA",
    "postalCode": "94105",
    "countryCode": "US"
  }
}
```

## Behavior

- trim display name, email, and address fields
- lowercase email before uniqueness checks
- uppercase country code before storage
- create customer, primary billing address, customer-created event, and idempotency record in one transaction
- generate the customer number on the server
- return `201 Created` with the shared API response envelope
- same idempotency key plus equivalent normalized request returns the original response without new rows
- same idempotency key plus different normalized request returns `409 Conflict`
- different idempotency key plus duplicate normalized email returns `409 Conflict`
- invalid input returns `400 Bad Request` and writes no rows

## Non-Goals

This workshop gate verifies durable sequential replay and atomic writes. It does not establish a production concurrency or load guarantee. Report observed SQLite lock conflicts and untested concurrent-request behavior explicitly; do not infer concurrency safety from passing replay tests or introduce a database/locking redesign without approval.

- authentication and authorization
- customer update/delete
- address verification
- multiple addresses
- order creation
- external event publication
- production PII policy
