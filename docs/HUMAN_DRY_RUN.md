# Human Student Dry Run

This checklist is for a controlled student pilot, not approval for broad release.
Use a fresh clone of the student repository. Do not reuse the automated pilot's
application, skills, caches, databases, or answers as your starting state.

## Record The Starting Point

- Record `git rev-parse HEAD`, operating system, Codex app/CLI version, model,
  reasoning effort, and the Node/Java/Maven versions reported by preflight.
- Follow Setup and Labs 01-22 in order. Record time spent, unclear instructions,
  failed commands, approval prompts, and any help needed in `docs/learner/`.
- Separate an application defect from a setup, network, sandbox, or instruction
  failure. Keep the original error and the exact successful retry, if any.
- Do not inspect recovery folders unless you intentionally choose the recovery
  path. Mark any recovered exercise as recovered, not independently completed.

## Native Codex Checks

- In Lab 05, review and trust the repository hook definitions using the normal
  Codex workflow. Verify actual hook activation, intended allowed/denied actions,
  and cleanup. Fixture tests alone do not prove native hooks are active.
- After changes to instructions, skills, hooks, or MCP configuration, start a
  fresh task where instructed. Confirm the correct skills are available and
  distinguish explicitly reading SKILL.md from automatic skill selection.
- In Lab 12, activate the project SQLite Inspector through the normal trust and
  approval flow. Invoke the three named operations through Codex itself; verify
  rejected misuse cases. A standalone protocol client is supporting evidence,
  not a substitute for native discovery.
- In Lab 21, review the packaged plugin without installing it. Installation is
  deliberately outside the exercise and needs a separate explicit decision.

## Workflow And Evidence Checks

- Complete Customer backend/UI exercises, then actually use desktop and narrow
  layouts, keyboard navigation, validation, retry, search, filters, and details.
- Capture real HAR and JFR evidence. Use synthetic data, keep raw captures local,
  and inspect sanitized summaries before sharing. Do not substitute console logs
  or elapsed time for a missing recording.
- Review findings before accepting fixes. A clean capture may produce no defect;
  do not manufacture an improvement or claim performance from a tiny workload.
- For worktrees, personally review and approve the source-only checkpoint and
  each task contract, then inspect results before integration and cleanup.
- Personally accept or reject the Submit Order specification and Release
  ExecPlan. An automated supervisor's pilot decision is not your approval.
- Complete the capstone's API, UI, eval, browser, network, runtime, reconciliation,
  independent-review, and done-audit gates. Missing required evidence stays
  blocked unless an accountable human explicitly records a permitted waiver.

## Report And Decide

For each lab record: completed, completed with help, recovered, failed, or not
run. Include reproducible steps and safe evidence for every issue; remove secrets
and personal data before opening a GitHub issue or sharing a report.

The maintainer should review all blocking issues, instruction changes, native
integration results, and actual learner timing before recommending broad release.
Record platform coverage explicitly: a Windows pass is not a Linux/macOS pass.
The final release decision belongs to a human, not the coding agent.
