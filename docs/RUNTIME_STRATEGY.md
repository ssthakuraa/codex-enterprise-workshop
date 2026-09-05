# Runtime Strategy

## Goal

Learners should be able to clone the workshop, run the sample app, finish the labs, and delete the folder when they are done.

The course should not depend on a learner already having the right Java, Maven, Node, SQLite, or package cache installed globally.

## Recommended Packaging Model

Use two deliverables:

1. Development repository
2. Offline classroom bundle

The development repository stays clean and source-focused. It contains code, labs, scripts, context files, and lightweight wrappers.

The offline classroom bundle is generated from the repository for training delivery. It can include:

- pinned JDK runtime
- pinned Maven distribution
- pre-populated Maven dependency cache
- pinned Node runtime
- pinned SQLite command-line runtime
- pre-populated npm package cache
- smoke-test scripts
- generated SQLite database file, if desired

This keeps GitHub usable while still giving classroom learners a self-contained folder.

## Why Not Commit Every Tool And Package To Git?

Checking large runtime binaries, Maven repositories, and node package folders directly into Git makes the repo slow to clone, noisy to diff, and harder to maintain.

For a training product, the better enterprise pattern is:

- keep source in Git
- pin versions in source-controlled files
- generate an offline bundle for delivery
- test the bundle before class

## Version Ownership

The repo should own:

- Java version
- Spring Boot version
- SQLite JDBC version
- Node version
- package manager version
- frontend dependency versions
- run commands
- smoke tests

The learner machine should only provide:

- Git
- Codex desktop app or CLI
- ability to run local scripts

## Folder Shape For Offline Bundle

```text
codex-enterprise-workshop/
  course/
  docs/
  sample-app/
  .agents/
    skills/
  tools/
    jdk/
    maven/
    node/
    sqlite/
    m2-repository/
    npm-cache/
  scripts/
    run-backend.ps1
    run-frontend.ps1
    query-database.ps1
    smoke-test.ps1
```

## Course Design Implication

The labs should teach Codex workflow, not installation trivia.

`scripts/query-database.ps1` must invoke the repository-owned SQLite CLI, accept read-only queries needed by the labs, and reject statements that can mutate the training database.

Setup can still be a useful first lab, but it should be framed as enterprise bootstrapping:

- verify local prerequisites
- use repo-owned commands
- start services
- run smoke tests
- capture evidence

The advanced course can then show how to package that repeatability as a team skill or plugin.
