---
name: done-checklist-auditor
description: Audit whether a Codex-delivered unit of work satisfies its definition of done, evidence requirements, review gates, and residual-risk disclosure.
---

# Done Checklist Auditor

Use this skill near the end of a task, before final acceptance or PR packaging.

Check:

- outcome satisfied
- scope and non-goals respected
- changed files reviewed
- focused tests run
- regression tests run where appropriate
- browser/manual QA completed for visible changes
- HAR and JFR evidence included when required
- logs and data reconciliation completed when backend behavior changed
- review findings resolved or documented
- residual risk stated honestly

Return pass/fail with missing evidence. Do not fill gaps silently; ask for the missing check or mark the item unresolved.
