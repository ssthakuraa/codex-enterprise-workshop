# Codex Enterprise Workshop

The Codex Enterprise Workshop is a hands-on course for using Codex in a disciplined software delivery workflow. You work on a realistic full-stack application while building the reusable skills, evidence, and review practices needed for enterprise engineering.

## 1. Getting Started

Clone the student repository into a dedicated training folder:

```powershell
mkdir C:\training
cd C:\training
git clone https://github.com/ssthakuraa/codex-enterprise-workshop.git
cd codex-enterprise-workshop
```

The student course is in:

```text
C:\training\codex-enterprise-workshop\course\student
```

Open the standalone chapter map at [course/student/index.html](course/student/index.html). Start with the Setup chapter there, then continue with Lab 01. The HTML Setup chapter is the authoritative guide for preparing and running the workshop.

## 2. What This Workshop Covers

The workshop moves from repository foundations to a release-ready feature. It is an enterprise software engineering workshop, not a prompt-writing tutorial.

### Foundations and Context: Setup, Labs 01-05

Prepare and Run the Workshop; AGENTS.md, Your Project Constitution; Plan Before You Build; Onboard Codex to an Unfamiliar Repository; Give Codex the Right Context; and Add Deterministic Guardrails with Hooks.

These chapters establish repository instructions, planning, bounded discovery, task context, and deterministic hooks.

### Reusable Skills and Recovery: Labs 06-09

Build a REST Service Builder Skill; Build a UI Builder Skill; Plan Cross-Layer Work with an ExecPlan; and Steer and Recover a Drifting Task.

These chapters turn recurring engineering patterns into reusable skills and teach deliberate planning, supervision, and recovery.

### Implementation and Runtime Evidence: Labs 10-15

Build the Customer Service; Build the Customer Workspace; Give Codex a Least-Privilege Data Tool; Verify the Application in a Browser; Analyze the Browser Network with HAR; and Analyze Backend Runtime Behavior with JFR.

These chapters apply the workflow to a full-stack feature and add API, UI, MCP, browser, network, database, and JVM evidence.

### Review and Release Discipline: Labs 16-22

Run an Independent Code Review; Use Specialist Skills as a Review Team; Isolate Parallel Work with Git Worktrees; Specify Submit Order and Its Evals; Build and Approve a Release ExecPlan; Package the Enterprise Delivery Plugin; and Deliver Submit Order.

These chapters connect independent review, parallel isolation, executable specifications, governed reusable assets, and an end-to-end capstone release package.

## 3. How to Use the Workshop

- Follow Setup and the labs in order in one workspace. Later chapters build on the instructions, skills, plans, tools, and evidence created earlier.
- Treat Codex output as proposed engineering work. Review its assumptions, changed files, tests, and evidence before accepting it.
- Keep validation, browser checks, network and runtime diagnostics, independent review, and release decisions as part of normal software engineering.
- Use the recovery path only after attempting the exercise, and record what was recovered or changed.

The goal is to build a repeatable agentic engineering workflow: context, contract, plan, change, evidence, review, and reuse.
