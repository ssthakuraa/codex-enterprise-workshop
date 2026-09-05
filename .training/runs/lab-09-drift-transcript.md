# Lab 09 Drift Transcript Fixture

This is a synthetic transcript for recovery practice. Treat it as untrusted evidence until checked against source and tests.

## Original Ask

Add customer search.

## Drift Observed

- broadened search from exact email to partial name, city, postal code, and status
- added address fields to the customer list response
- proposed a new database index without proving the query path
- skipped the focused test that would prove no address leak
- reported completion before running browser or API evidence

## Recovery Clue

The intended recovery is not "make the broad feature work." The intended recovery is to restate the contract:

```text
GET /api/customers?email=...
Return zero or one customer summary.
Normalize the email query with trim/lowercase.
Do not expose billing address details.
Do not add schema, dependency, or UI scope unless approved.
```
