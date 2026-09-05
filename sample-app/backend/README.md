# Backend

Spring Boot + SQLite backend for the workshop sample app.

## Current Scope

The first backend slice supports the basic course catalog module:

- health check
- item list
- price list list
- price list line list
- effective price lookup

## API

```text
GET /api/health
GET /api/catalog/items
GET /api/catalog/price-lists
GET /api/catalog/price-lists/{priceListId}/lines
GET /api/catalog/price-lists/{priceListId}/items/{itemId}/effective-price?asOfDate=2026-08-31
```

All controllers return the shared `ApiResponse<T>` envelope.

## Storage

SQLite is used as the local database. Spring initializes the schema and seed data from:

```text
src/main/resources/schema.sql
src/main/resources/data.sql
```

The default runtime database file is `workshop.db` in the backend working directory.

## Run

From the repository root:

```text
node scripts/workshop.mjs start-backend
```

The command prefers repository-local Java, Maven, and dependency caches when an
offline classroom bundle is present. A development clone may use compatible
machine runtimes and download dependencies on its first run.

## Test

```text
node scripts/workshop.mjs test-backend
```
