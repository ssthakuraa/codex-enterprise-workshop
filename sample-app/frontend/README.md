# Frontend

React + TypeScript + Vite frontend for the workshop sample app.

The UI should preserve the useful enterprise patterns from the prior HR training app:

- app shell
- central API client
- typed API hooks
- reusable page header
- reusable table and form components
- Playwright smoke tests

## Current Scope

The first frontend slice supports the basic course catalog module:

- app shell
- item table
- price list selector
- price list line table
- effective price lookup for a selected item, price list, and date
- loading and error states

## Run

```powershell
../../scripts/run-frontend.ps1
```

The Vite development server proxies `/api` calls to the backend on port `8080`.

## Test

```powershell
../../scripts/test-frontend.ps1
```
