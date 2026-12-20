# Workshop Plugin Authoring Contract

This repository-owned contract keeps Lab 21 runnable when Plugin Creator is not installed. Before organizational rollout, compare it with the current Plugin Creator guidance or official Codex documentation and record any difference.

## Required package

Create the plugin under `plugins/enterprise-delivery-workflow/` with this minimum shape:

```text
plugins/enterprise-delivery-workflow/
  plugin.json
  README.md
  skills/
  references/ (if needed)
  governance/
    OWNERSHIP.md
    ROLLOUT.md
```

## Portable manifest

Use the [OpenAI packaging guide](https://developers.openai.com/codex/plugins/build/) and the [Agent Plugins 1.0.0 schema](https://agent-plugins.org/schemas/1.0.0/plugin.schema.json). For this workshop, match the manifest name to the folder, use a three-part numeric version, and supply a description, author name and display information. Start with this example and adapt the ownership and description to your approved inventory.

```json
{
  "$schema": "https://agent-plugins.org/schemas/1.0.0/plugin.schema.json",
  "name": "enterprise-delivery-workflow",
  "version": "0.1.0",
  "description": "Reusable engineering workflows for planning and review.",
  "author": { "name": "Engineering Enablement" },
  "extensions": {
    "com.openai": {
      "interface": {
        "displayName": "Enterprise Delivery Workflow",
        "shortDescription": "Plan and review engineering changes."
      }
    }
  }
}
```

Codex discovers packaged skills under `skills/` at the plugin root. Omit the legacy top-level `skills` and `interface` fields. Only declare capabilities and resources you have packaged and reviewed.

Older workshop packages can still validate with `.codex-plugin/plugin.json` alone. With a root manifest present, the root owns identity and skill discovery. The entire inline `extensions["com.openai"]` object takes precedence over the compatibility file. Codex uses the file for OpenAI settings only when the inline object is absent. Keep a single root manifest for this exercise.

## Content boundary

Package reusable workflow instructions and supporting references. Do not package
maintainer recovery snapshots, learner records, course answers, generated HTML,
product-specific implementations, credentials, recordings, or local machine
paths.

Each included skill must have a unique name and a `SKILL.md` file. Preserve the reviewed repository skill; do not silently rewrite it while copying it into the package.

## Review-only boundary

Lab 21 creates and validates source files only. It does not install the plugin, modify a personal or team marketplace, or write outside this repository. Installation and marketplace rollout require a separate, explicitly approved change.

## Validation

Run `node scripts/workshop.mjs validate-plugin`. The offline checks cover workshop manifest fields, README, skill structure, governance files and selected prohibited paths. Review content, permissions and skill selection separately. A passing check does not prove installation or runtime behavior.
