# Workshop Plugin Authoring Contract

This repository-owned contract keeps Lab 21 runnable when Plugin Creator is not installed. Before organizational rollout, compare it with the current Plugin Creator guidance or official Codex documentation and record any difference.

## Required package

Create the plugin under `plugins/enterprise-delivery-workflow/` with this minimum shape:

```text
plugins/enterprise-delivery-workflow/
  .codex-plugin/plugin.json
  README.md
  skills/
  references/
  governance/
```

The outer directory and the `name` in `plugin.json` must both be `enterprise-delivery-workflow`. The manifest must use only fields accepted by the current validator. Do not claim optional apps, MCP servers, scripts, assets, or hooks unless the corresponding package content exists.

For this workshop package, declare `name`, `version` (three numeric components),
`description`, `author`, `interface`, and `skills` (normally `./skills/`). These
are the workshop's package requirements, not a claim that every Codex plugin
requires every field. Keep each included skill in its own directory with a
`SKILL.md` declaring a unique name. README and both governance documents must
contain reviewed content. Structural validation does not establish the quality
of that content or prove native installation.

## Content boundary

Package reusable workflow instructions and supporting references. Do not package
maintainer recovery snapshots, learner records, course answers, generated HTML,
product-specific implementations, credentials, recordings, or local machine
paths.

Each included skill must have a unique name and a `SKILL.md` file. Preserve the reviewed repository skill; do not silently rewrite it while copying it into the package.

## Review-only boundary

Lab 21 creates and validates source files only. It does not install the plugin, modify a personal or team marketplace, or write outside this repository. Installation and marketplace rollout require a separate, explicitly approved change.

## Validation

Run `node scripts/workshop.mjs validate-plugin`. The package is not ready for
review until the manifest, README, skill structure, governance notes, and
course-answer exclusion checks pass.
