# 03 - Update docs for repo-prefixed Docs impact

Owns: docs/architecture/plan-workflow.md, docs/domain/cli-quick-reference.md, docs/domain/glossary.md
Docs: none

## Goal

Docs describe the prefix format and per-repo checks.

## Context

Follows step 02. Describe behavior as built; cite ADR-0017-docs-impact-paths-carry-an-optional-repo-prefix. Docs never reference changes.

## Work

1. plan-workflow.md multi-repo section: Docs impact entries may be `repo:path`, root-relative; existence in slug worktree else base; touched per repo; merged repos existence-only; prefixed ADRs rejected.
2. cli-quick-reference.md: prefix syntax; `--skip-docs-check` skips only the untouched list; missing doc always errors.
3. glossary.md: extend the Docs impact definition.

## Done when

`docs-axi check` passes and the three docs mention the prefix.
