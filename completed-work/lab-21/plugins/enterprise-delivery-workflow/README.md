# Enterprise Delivery Workflow

This review-only plugin source packages the reusable Codex skills exercised by the Codex Enterprise Workshop. It is intended for central engineering teams that want one governed workflow for planning, implementation, verification, review, and release preparation.

## Package Boundary

The package contains reusable engineering instructions and supporting references. It does not contain course answers, learner evidence, completed-work checkpoints, application source, credentials, or environment-specific configuration.

## Validation

The root `plugin.json` declares the package identity and OpenAI display settings. Skills are discovered under `skills/`. From the workshop repository root, run

```text
node scripts/workshop.mjs validate-plugin
```

Validation checks the workshop structure and selected prohibited paths. Review the content separately. It does not install the plugin or approve it for organizational rollout.

## Governance

See `governance/OWNERSHIP.md` and `governance/ROLLOUT.md` before changing, distributing, or installing the package.
