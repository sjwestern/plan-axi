# 03 - Validate workspace.root in change-axi configcheck

Owns: packages/change-axi/src/configcheck.ts, packages/change-axi/test/configcheck.test.ts
Docs: docs/decisions/0018-separate-docs-layout-config-from-workspace-repo-graph.md

## Goal

Register and validate workspace.root in change-axi's config schema checker.

## Context

Follows ADR-0018-separate-docs-layout-config-from-workspace-repo-graph. change-axi config check rejects unknown keys in .plan-axi.toml, so child repos that set [workspace] root need it recognized in KNOWN_KEYS.

## Work

- packages/change-axi/src/configcheck.ts: add "workspace.root" to KNOWN_KEYS and validate in checkValue that it is a non-empty string.
- packages/change-axi/test/configcheck.test.ts: add tests for valid workspace.root and invalid (empty or non-string) workspace.root.

## Done when

npm test && npm run build in packages/change-axi pass, including configcheck tests.
