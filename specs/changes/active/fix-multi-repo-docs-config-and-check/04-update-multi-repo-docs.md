# 04 - Update docs for per-repo layout and workspace root

Owns: docs/domain/cli-quick-reference.md, docs/architecture/plan-workflow.md
Docs: docs/decisions/0018-separate-docs-layout-config-from-workspace-repo-graph.md

## Goal

Update plan-axi docs to reflect per-repo [docs] layout ownership, --repo/--all-repos on check and config, and [workspace] root.

## Context

Follows ADR-0018-separate-docs-layout-config-from-workspace-repo-graph. Edit docs through docs-axi and keep all examples generic (orch, api, web).

## Work

- docs/domain/cli-quick-reference.md: document --repo and --all-repos on docs-axi check and docs-axi config, note that --docs resolves config from the owning repo, and add [workspace] root example.
- docs/architecture/plan-workflow.md: document that each repo owns its own [docs] layout while the orchestration repo owns [repos.*] (including itself for bidirectional links) and child repos point back with [workspace] root.

## Done when

docs-axi check passes with 0 errors and all examples use neutral repo names.
