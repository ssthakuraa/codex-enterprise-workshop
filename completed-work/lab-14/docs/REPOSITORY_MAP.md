# Repository Map

## Top-Level Folders

```text
course/
  README.md     Course entry point and review path
  labs/         Setup plus numbered learner labs from 01 through 22
  html/         Generated student and review HTML pages
  basics/       Summary grouping for Labs 01-05
  advanced/     Summary grouping for Labs 06-21
  capstone/     Final release-candidate project notes

completed-work/ Canonical finished state for each numbered lab
docs/           Course strategy, domain/repository maps, architecture notes, context packs
sample-app/     Training application used by the labs
skills/         Reusable Codex skill material and future plugin source
plugins/        Team plugin source assembled from validated skills
scripts/        Repo-owned helper scripts
.agents/        Repository-local Codex skills used by later labs
```

## Backend

```text
sample-app/backend/
  pom.xml
  src/main/java/com/codexenterprise/workshop/
    WorkshopApplication.java
    api/          HTTP controllers
    catalog/      Items, price lists, and price list lines
    customer/     Customer onboarding, search, and detail API
    common/       Shared API response types
    reference/    Small read-only reference APIs
  src/main/resources/
    application.yml
    schema.sql
    data.sql
```

## Course Usage

Use `course/student` as the primary learner path.

Basic labs should start with setup, onboarding, durable instructions, context packs, and planning. They use the catalog module because it is small enough for short videos and still has realistic API, UI, data, and test surfaces.

Advanced labs add cross-module work, review packages, independent review, reusable Codex skills, plugins, MCP-style tool contracts, browser verification, governance, and CI review fixtures. Lab 22 applies the complete workflow to a transactional order-submission capstone.

## Frontend

```text
sample-app/frontend/
  package.json
  src/
    api/          API client and React Query hooks
    components/   App shell and reusable UI components
    pages/        Page-level workflow surfaces, including Customer directory and detail
```

## Verification Entry Points

Use repository-owned scripts before reaching for ad hoc commands:

```text
scripts/test-backend.ps1     Spring Boot tests
scripts/test-frontend.ps1    React tests and production build
scripts/run-backend.ps1      Local backend service
scripts/run-frontend.ps1     Local frontend service
```

Later labs add focused smoke, browser, hook, MCP, CI, and recovery scripts. Each new script should have one clear ownership boundary and should avoid global machine assumptions when a repo-local tool exists.
