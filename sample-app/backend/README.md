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

When the local runtime bundle is available:

```powershell
../../scripts/run-backend.ps1
```

For the offline classroom bundle, the course scripts will call repo-local Java and Maven paths instead of assuming global installs.

## Test

```powershell
../../scripts/test-backend.ps1
```
