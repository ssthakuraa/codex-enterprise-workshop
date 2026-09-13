# Customer UI Contract

The Customer UI is a thin operational surface over the Customer backend contract.

## Ownership

- Backend owns customer number generation, email normalization, duplicate detection, idempotency replay, and persistence.
- Frontend owns form state, accessible labels, client-side convenience validation, loading/error/success states, and preserving retry intent.
- React Query owns server state. Do not duplicate Customer lists in global UI state.

## Required Behavior

- List shows customer number, display name, normalized email, and status.
- Address fields are collected for onboarding but are not displayed in the list.
- The idempotency key is created once per attempted customer creation, reused while the request outcome is uncertain, and replaced only after confirmed success.
- Validation errors preserve useful user input.
- Conflict and unexpected errors are visible without exposing stack traces, file paths, request bodies, or raw address logs.
- Success is announced with the server-issued customer number.

## Verification

- Focused frontend tests cover Catalog regression and Customer creation.
- Backend smoke proves create plus idempotent replay.
- Browser proof in Labs 11 and 13 must confirm layout, keyboard reachability, console cleanliness, and user-visible outcomes.
