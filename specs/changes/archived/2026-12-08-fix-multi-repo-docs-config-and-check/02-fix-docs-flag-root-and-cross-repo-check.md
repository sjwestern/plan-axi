# 02 - Fix --docs config root and allow --repo on check and config

Owns: packages/docs-axi/src/cli.ts, packages/docs-axi/test/multirepo.test.ts
Docs: docs/decisions/0016-docs-axi-reads-and-checks-docs-across-configured-repos.md, docs/decisions/0018-separate-docs-layout-config-from-workspace-repo-graph.md

## Goal

Load the owning repo's .plan-axi.toml when --docs points into another repo, enable --repo and --all-repos on check and config, and add end-to-end multi-repo tests.

## Context

Follows ADR-0018-separate-docs-layout-config-from-workspace-repo-graph. Keep write commands off --repo because --repo resolves to the main checkout, not a leased worktree; --docs <worktree>/docs works for both reads and writes because findRepoRoot(docsDir) resolves the worktree's own .plan-axi.toml.

## Work

- packages/docs-axi/src/cli.ts: in resolveCtx, when --docs <dir> is passed, resolve docsDir first, compute targetRoot = findRepoRoot(docsDir) (falling back to cwdRoot if not in a repo), load config = loadConfig(targetRoot), and set sourcesRoot = cwdRoot when cwdRoot !== targetRoot and readRepoConfigs(cwdRoot).length > 0. For --repo <name> and --all-repos, set sourcesRoot = cwdRoot alongside root: hit.root and config: loadConfig(hit.root). Add "check" and "config" to readsAcrossRepos and update TOP_HELP. In --all-repos, ensure a failing check in any repo leaves process.exitCode = 1.
- packages/docs-axi/test/multirepo.test.ts: add tests covering (1) child repo with a custom section (e.g. flows) checked from orch via --docs <child>/docs, --repo api, and --all-repos with 0 UNMANAGED; (2) bidirectional links (orch -> api:flows/x.md and api -> orch:architecture/y.md) passing both from orch and standalone inside api via [workspace] root; (3) missing [workspace] root degrading to DOC_SOURCE_UNAVAILABLE / ADR_SOURCE_UNAVAILABLE warnings with exit 0; (4) check --all-repos exiting 1 when any repo fails; (5) config --repo api showing api's sections.

## Done when

npm test && npm run build in packages/docs-axi pass, including all new multi-repo tests.
