# Ownership and Change Control

| Area | Accountable role | Required review |
|---|---|---|
| REST and UI builders | Application architecture | Architecture and framework maintainers |
| Planning and done audit | Engineering enablement | Delivery governance |
| Unit test and manual QA | Quality engineering | Application test owners |
| HAR and JFR analysis | Performance engineering | Security and observability |
| Code review and PR package | Developer productivity | Repository maintainers |

Every change requires a versioned source review, validation result, compatibility note, and rollback instruction. Changes that expand filesystem, network, database, or execution authority also require security and data-handling review.

Review the package at least once per quarter and whenever Codex skill or plugin discovery behavior changes. Deprecations must name a replacement, migration window, and removal version.
