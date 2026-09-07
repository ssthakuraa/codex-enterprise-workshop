---
name: execplan-builder
description: Create lightweight or release-grade execution plans that break a Codex task into reviewed work items, selected skills, verification gates, and human approval points.
---

# ExecPlan Builder

Use this skill when the user asks for an ExecPlan, worklist, release plan, or structured task breakdown before implementation.

If the user says `Lightweight ExecPlan`, use the lightweight mode. If the user says `ExecPlan` without a qualifier, default to release mode.

## Lightweight ExecPlan

Include:

- outcome
- scope and non-goals
- affected files or discovery boundary
- work items
- selected skill for each work item
- focused checks
- review notes
- stop condition

## Release ExecPlan

Include:

- design review
- technical design
- implementation worklist
- selected skill for each work item
- unit test plan
- manual QA plan
- HAR analysis
- JFR analysis
- code review
- done checklist audit
- PR package
- approvals and stop conditions

Do not hide uncertainty. If a skill or task may be missing, call it out before implementation starts.
