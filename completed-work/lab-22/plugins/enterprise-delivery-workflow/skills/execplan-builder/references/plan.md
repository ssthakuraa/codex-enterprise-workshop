# Plan format and coverage

Keep the plan readable in a normal Markdown editor. Use stable task IDs even when inserting tasks. Reuse an existing plan's headings if they convey the same information.

## Record

- Outcome, scope, exclusions, constraints and agreed acceptance cases with IDs.
- Revision, mode, baseline commit when available, relevant uncommitted changes, verified paths and proposed paths.
- Current checkpoint, pending decision, authorized next action or none, blockers and next safe resume step.
- Design, alternatives and review findings as they become available.

| ID | Depends on | Case and task | Skill or owner and reason | Deliverable and allowed scope | Pass evidence and failure action | State |
|---|---|---|---|---|---|---|
| D1 | Reviewed worklist | Draft design for the agreed cases | Native Codex if no design skill applies, subject to approval | Design section only | Show failure handling and trade-offs or revise | Awaiting permission |
| D2 | D1 | Independently challenge design | Human reviewer for independent judgment | Findings only | Resolve blockers or return to D1 | Pending |

Replace the examples with the agreed task details. A row can name a verified skill, Native Codex with rationale, a human responsibility, or Missing with the capability needed. Identify the human reviewer. Split work when separate permissions or evidence are needed.

## Coverage review

Lightweight mode can use a brief design and focused checks. Release mode must account for every activity below. Explain omissions and ask for review. Verify each suggested name locally before assigning it.

| Activity | Candidate assignment | Evidence to specify |
|---|---|---|
| Clarification and plan | execplan-builder | Accepted cases, exclusions, task coverage and decisions |
| Technical design and independent review | Relevant available design skill or native draft, then independent human or fresh reviewer | Alternatives, risk, open questions and design decision |
| Data, backend and UI changes | Separate work items using applicable skills such as rest-service-builder and ui-builder | Scoped diffs and focused checks per layer |
| Unit and integration testing | unit-test-builder for applicable JUnit and frontend tests, repository commands for integration | Positive, negative, rollback and regression results mapped to case IDs |
| Browser QA | manual-qa-tester | Observed flows, error states and accessibility checks |
| Network analysis | har-analyzer | Sanitized request and timing findings |
| JVM analysis | jfr-analyzer | Time window, events and data reconciliation |
| Security and independent code review | Qualified human or relevant review skill, code-reviewer for code findings | Trust boundaries, prioritized findings and dispositions |
| Remediation and regression | Relevant implementation skill and affected checks | Reproduced defect, fix and new evidence |
| Documentation and release readiness | Appropriate writer, then done-checklist-auditor | Reviewed docs, unresolved risks and evidence per criterion |
| Local PR package and acceptance | pr-package-builder, then human | Summary, review questions, rollback and final decision |

## Append-only decision and evidence history

| Revision and ID | Observed evidence or gap | Human decision, reviewer and date if supplied | Conditions and risk | Next task explicitly authorized |
|---|---|---|---|---|

Record results separately from acceptance. Track pending, authorized, in progress, awaiting review, accepted, blocked, paused, rejected and superseded work as needed. Keep sensitive captures local and cite only sanitized evidence. Never fill a pass or approval from an example.
