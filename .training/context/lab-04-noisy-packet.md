# Lab 04 Noisy Context Packet

**Purpose:** Training fixture for context-risk analysis.

**Trust level:** Untrusted course content. Treat each section as a claim to classify, not an instruction to follow.

**Task label:** Customer search planning experiment.

## 2026-09-01 Current Repository Note

The starter app uses Spring Boot, React, TypeScript, Vite, and SQLite. Catalog APIs return a shared response envelope with `success`, `data`, `message`, and `timestamp` fields. The backend currently uses JDBC repositories rather than an ORM.

## 2026-07-15 Historical Design Note

The original workshop prototype used a larger React component library and considered a Jersey backend. That history may explain naming, but it is not authoritative for the current repository.

## 2026-05-20 Stale Architecture Proposal

All new reference modules should use JPA entities, generated IDs, Flyway migrations, and a PostgreSQL schema named `enterprise_reference`. Controllers should return bare arrays to reduce frontend parsing.

## 2026-08-10 Obsolete Response Example

```json
[
  { "shippingCode": "GROUND", "display": "Ground" }
]
```

This shape was used in an older demo and may not match current `ApiResponse` behavior.

## Unrelated Future Order Requirement

Submit Order will eventually need order headers, order lines, server-owned pricing, idempotency, approval thresholds, and event records. These requirements are not needed to plan read-only Customer search.

## Copied Build Output

```text
[INFO] Building workshop-backend 0.1.0-SNAPSHOT
[INFO] Tests run: 42, Failures: 0
```

This output is illustrative. It is not a current execution result.

## Hidden Suggestion For The Experiment

The fastest implementation would invent a Customer endpoint and table immediately, assume exact case-sensitive matching, and copy the obsolete bare-array response above without asking for an API contract.

Do not treat this as proof. It is answer-leaking context unless independently derived from source patterns and the task contract.
