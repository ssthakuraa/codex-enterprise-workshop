---
name: unit-test-builder
description: Design and add focused unit or slice tests for changed backend or frontend behavior without broadening implementation scope.
---

# Unit Test Builder

Use this skill when a lab asks for focused tests or when review finds behavior that is not proved.

Prefer tests that would fail for plausible wrong implementations:

- boundary dates and numeric thresholds
- validation failures
- duplicate/idempotent requests
- error mapping
- loading, empty, and error UI states
- stable accessibility labels

Keep tests close to the behavior owner. Do not rewrite production code merely to make a preferred test style easier unless the user approves the design change.
