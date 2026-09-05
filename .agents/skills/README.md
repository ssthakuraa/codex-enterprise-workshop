# Repository Skills

This `.agents/skills/` folder is the repository discovery location used by Codex. Each child directory contains a `SKILL.md` with a discriminating `name` and `description`; Codex loads the full instructions only when the skill is selected. Labs 06 and 07 teach students how to build the two implementation skills. Later labs treat the remaining skills as centrally provided enterprise assets.

Plugin packages use a separate package-local `skills/` directory. Do not confuse plugin packaging with repository skill discovery.

Student-built skills:

- `rest-service-builder`
- `ui-builder`

Provided workflow skills:

- `execplan-builder`
- `code-reviewer`
- `unit-test-builder`
- `manual-qa-tester`
- `har-analyzer`
- `jfr-analyzer`
- `done-checklist-auditor`
- `pr-package-builder`
