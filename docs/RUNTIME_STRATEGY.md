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

For a development clone, the learner machine provides:

- Git
- Codex desktop app or CLI
- Java 21 or newer
- Maven 3.9 or newer
- Node.js 20 or newer

The offline classroom bundle supplies Java, Maven, Node.js, and dependency
caches. Its small platform launcher selects the bundled Node executable before
invoking the same adapter used by development clones. Git and Codex remain
machine-level prerequisites because they own repository access and the agent
session rather than application runtime behavior.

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
    workshop.mjs
    workshop.cmd
    workshop.sh
```

## Course Design Implication

The labs should teach Codex workflow, not installation trivia.

`scripts/workshop.mjs` is the canonical Windows, macOS, and Linux command
surface. It selects repository-local Java, Maven, Node, and caches when present,
then falls back to compatible machine tools. Database verification uses the
least-privilege SQLite inspector introduced by the course rather than arbitrary
SQL authority.

Setup can still be a useful first lab, but it should be framed as enterprise bootstrapping:

- verify local prerequisites
- use repo-owned commands
- start services
- run smoke tests
- capture evidence

The advanced course can then show how to package that repeatability as a team skill or plugin.
