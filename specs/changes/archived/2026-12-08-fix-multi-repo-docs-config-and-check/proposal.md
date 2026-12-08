# Separate docs layout config from workspace repo graph

## Why

When an orchestration repo and a code repo define different [docs] sections in their own .plan-axi.toml files, running docs-axi --docs <other-repo>/docs from the orchestration repo loads the orchestration repo's config and reports the code repo's custom folders as UNMANAGED. At the same time, docs in a code repo need to link back to cross-repo docs in the orchestration repo and sibling repos without duplicating [repos.*] in every repo, and docs-axi check currently rejects --repo and --all-repos.

## Context

Docs read: docs/decisions/0016-docs-axi-reads-and-checks-docs-across-configured-repos.md, docs/decisions/0017-docs-impact-paths-carry-an-optional-repo-prefix.md, docs/domain/cli-quick-reference.md, docs/architecture/plan-workflow.md.
ADRs that apply: ADR-0009-docs-layout-is-config-adr-section-stays-a-fixed-type, ADR-0015-adr-refs-resolve-across-configured-repos, ADR-0016-docs-axi-reads-and-checks-docs-across-configured-repos, ADR-0017-docs-impact-paths-carry-an-optional-repo-prefix, ADR-0018-separate-docs-layout-config-from-workspace-repo-graph.

## What changes

- docs-axi --docs <dir> derives the config repo root from findRepoRoot(docsDir) instead of cwd, loading the target repo's own [docs] layout (works for main checkouts and leased worktrees).
- docs-axi check and docs-axi config accept --repo <name> and --all-repos; check --all-repos sets exit code 1 if any repo has problems.
- Optional [workspace] root = "<path>" in a child repo's .plan-axi.toml points to the orchestration repo that owns [repos.*], so standalone docs-axi check inside a child repo resolves links and ADR refs to the orchestration repo and sibling repos.
- sourceRepos excludes the checked repo's root (excludeRoot) rather than sourcesRoot, so an orchestration repo listed in its own [repos.<name>] is skipped when checking itself and included when checking child repos.
- change-axi config validation recognizes and validates workspace.root.

## Out of scope

- Cross-repo write commands (--repo on new, write, append, update, supersede, index, adr add). Writes continue to run in the target repo or worktree, or via --docs <worktree>/docs.
- Automatically reading a separate repos.toml registry outside .plan-axi.toml.
- Overriding leased worktree paths inside change-axi check for in-flight cross-repo links.

## Approach

Add optional sourcesRoot to docs-axi Ctx (model.ts) so layout config (loadConfig(ctx.root)) and repo-graph resolution (sourceRepos(ctx.sourcesRoot ?? ctx.root, { excludeRoot: ctx.root })) are decoupled. Add readWorkspaceRoot in repohost.ts to resolve [workspace] root (expanding ~/ and relative paths against the child repo root) and merge its [repos.*] with local entries, degrading cleanly to unavailable warnings when the workspace checkout is missing. In cli.ts, derive targetRoot from findRepoRoot(docsDir) for --docs, thread sourcesRoot for --repo/--all-repos/--docs, and add check and config to readsAcrossRepos. Register workspace.root in change-axi configcheck.ts.
Alternatives considered: duplicating child sections in the orchestration repo's .plan-axi.toml (pollutes the orchestration repo's own layout/index); overriding [docs] per repo under [repos.<name>] (two sources of truth that drift when running inside the child repo); storing [repos.*] in user-level config (bleeds across unrelated orgs). Recorded in ADR-0018-separate-docs-layout-config-from-workspace-repo-graph.

## Steps

- `01-separate-sources-root-and-workspace-config.md` - Separate sourcesRoot and [workspace] root resolution in docs-axi.
- `02-fix-docs-flag-root-and-cross-repo-check.md` - Resolve --docs config from the owning repo, enable --repo/--all-repos on check and config, and add tests.
- `03-validate-workspace-root-in-change-axi.md` - Recognize and validate workspace.root in change-axi configcheck.
- `04-update-multi-repo-docs.md` - Update CLI quick reference and plan-workflow docs.

## Acceptance

- npm test && npm run build pass in both packages/docs-axi and packages/change-axi.
- A child repo with a custom docs section (e.g. flows) checked from an orchestration repo via --docs <child>/docs, --repo api, and --all-repos reports 0 UNMANAGED folders.
- Bidirectional links (orch -> api:flows/x.md and api -> orch:architecture/y.md) pass docs-axi check both from orch (--repo api, --all-repos) and standalone inside api via [workspace] root.
- Missing [workspace] root checkout produces DOC_SOURCE_UNAVAILABLE / ADR_SOURCE_UNAVAILABLE warnings and exits 0.
- docs-axi check --all-repos exits 1 when any checked repo has problems.
- change-axi config check accepts workspace.root and rejects non-string or empty values.

## Docs impact

- `docs/decisions/0018-separate-docs-layout-config-from-workspace-repo-graph.md` - new: ADR separating layout ownership from workspace repo graph ownership.
- `docs/domain/cli-quick-reference.md` - update: document --repo and --all-repos on check and config, --docs config root behavior, and [workspace] root.
- `docs/architecture/plan-workflow.md` - update: note per-repo [docs] layout ownership and bidirectional cross-repo links via [workspace] root.

## Risks and open questions

- When a child repo has platform = "windows" and is checked natively on Windows without a local orchestration repo checkout, [workspace] root will be unavailable and degrade to warnings (exit 0), which is intentional.
- No open questions.
