# 01 - Separate sourcesRoot and workspace config in docs-axi

Owns: packages/docs-axi/src/model.ts, packages/docs-axi/src/repohost.ts, packages/docs-axi/src/commands/check.ts
Docs: docs/decisions/0016-docs-axi-reads-and-checks-docs-across-configured-repos.md, docs/decisions/0018-separate-docs-layout-config-from-workspace-repo-graph.md

## Goal

Decouple the checked repo root from the workspace repo-graph root in docs-axi, and support [workspace] root in a child repo's .plan-axi.toml.

## Context

Follows ADR-0016-docs-axi-reads-and-checks-docs-across-configured-repos and ADR-0018-separate-docs-layout-config-from-workspace-repo-graph. Today sourceRepos(planRoot) always skips resolve(root) === resolve(planRoot), which breaks when checking a child repo using an orchestration repo's [repos.*] table that also lists the orchestration repo itself.

## Work

- packages/docs-axi/src/model.ts: add optional `sourcesRoot?: string` to Ctx.
- packages/docs-axi/src/repohost.ts: add readWorkspaceRoot(repoRoot, host) that reads `workspace.root` from loadRawConfig(repoRoot), expands ~/ via expandHome, and resolves relative paths against repoRoot. Update readRepoConfigs/sourceRepos(sourcesRoot, host, excludeRoot?) (or an options overload preserving existing callers) to merge [repos.*] from readWorkspaceRoot(sourcesRoot) with local [repos.*] (local overrides workspace on name collision; missing/unreadable workspace root is ignored without throwing) and skip the entry whose resolved path equals excludeRoot ?? sourcesRoot. Thread excludeRoot through loadSourceDocPaths and loadSourceAdrs.
- packages/docs-axi/src/commands/check.ts: call loadSourceAdrs(ctx.sourcesRoot ?? ctx.root, undefined, ctx.root) and loadSourceDocPaths(ctx.sourcesRoot ?? ctx.root, undefined, ctx.root) (matching the chosen signature) so cross-repo ADR refs and doc links resolve against sourcesRoot while excluding the repo being checked.

## Done when

npm run build && npm test in packages/docs-axi pass with existing callers unchanged.
