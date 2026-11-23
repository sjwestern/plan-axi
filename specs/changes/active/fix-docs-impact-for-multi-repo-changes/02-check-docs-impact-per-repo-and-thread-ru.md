# 02 - Check Docs impact per repo and thread runtimes

Owns: packages/change-axi/src/archive.ts, packages/change-axi/src/finish.ts, packages/change-axi/src/commands.ts, packages/change-axi/test/archive.test.ts, packages/change-axi/test/finish-repos.test.ts
Docs: none

## Goal

archiveChange checks prefixed docs in the right repo and worktree, from dry run and finish.

## Context

Needs the parse from step 01. finish runs archive before mergeRepos, so slug branches exist in both modes. Reuse `repoStatusRows`, `rt.toWsl`, `repoDefaultBranch`, `changeRepos` and the `runtimes` option pattern from FinishOptions. No tier guidance configured.

## Work

1. Add `runtimes?: Map<string, RepoRuntime>` to `ArchiveOptions`; `finish.ts` passes `o.runtimes` at both archiveChange calls; commands.ts archive loads `loadRepoRuntimes(ctx.root)`.
2. Add `resolveDocRoot(ctx, repo, slug, runtimes)`: slug worktree via `repoStatusRows(rt)`, else repo checkout; unknown repo (not in Repos header or config) throws VALIDATION_ERROR listing known repos; prefixed ADR path throws VALIDATION_ERROR.
3. Existence loop: check every doc first (plan repo via existsSync, extra repos via the resolved root with `rt.toWsl`); the error names repo and location searched.
4. Touched for extra repos: `rt.git(["diff","--name-only",`${base}...${slug}`])` with base from the Repos header or `repoDefaultBranch`; branch gone means existence-only, not untouched. Plan-repo docs keep the plan-commit diff.
5. Only the untouched list is gated by skipDocsCheck.
6. Tests in archive.test.ts and finish-repos.test.ts with fake runtimes: dry run from worktree passes; unchanged doc reports untouched and skip flag clears it; missing doc fails even with the flag; unknown prefix; prefixed ADR; branch gone.

## Done when

`npm test -w packages/change-axi` passes including the new cases; `change-axi finish <slug> --dry-run` on a fixture multi-repo change no longer fails with "does not exist".
