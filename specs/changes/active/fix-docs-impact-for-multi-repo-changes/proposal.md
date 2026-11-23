# Fix Docs impact checks for multi-repo changes

## Why

change-axi archive and finish reject a Docs impact entry that names a doc in another repo (`api:docs/x.md`): the existence check joins the literal string onto the plan repo root, and `--skip-docs-check` cannot help because the check runs before the flag is read. The touched check also diffs only the plan repo, so docs changed in other repos can never count. This blocks finish for any multi-repo change, from both the plan worktree dry run and the main checkout finish.

## Context

- Docs read: `architecture/plan-workflow.md` (multi-repo section, finish preflight), `domain/cli-quick-reference.md`, `domain/glossary.md`.
- ADR-0014-changes-span-repos-with-one-worktree-per-repo-and-bases-in: one worktree per repo on branch <slug>, bases in the Repos header.
- ADR-0002-docs-are-edited-directly-no-delta-spec-merge: archive checks every Docs impact doc was touched.
- ADR-0016-docs-axi-reads-and-checks-docs-across-configured-repos: `repo:path` links use docs-dir-relative paths; Docs impact paths are repo-root-relative, so the two stay distinct.
- Code: `packages/change-axi/src/archive.ts` (`parseDocsImpact`, `archiveChange`), `finish.ts` (`checkOnBranch`, `finishChange`, `planRepos`), `repos.ts` (`RepoRuntime`, `loadRepoRuntimes`).

## What changes

- A Docs impact path may carry a repo prefix: `api:docs/x.md`. The path after the colon is relative to that repo root, like unprefixed entries. Unprefixed entries stay in the plan repo.
- A prefix must be in the proposal `Repos:` header and in config; otherwise `VALIDATION_ERROR` listing the known repos.
- Existence is checked in the repo slug worktree (leased by `start`/`enter`), else at the repo base checkout. Windows-platform repos go through the runtime path mapping.
- Touched is `git diff --name-only <base>...<slug>` in that repo. When the slug branch is gone (already merged), the doc is checked for existence at base only and not reported as untouched.
- `--skip-docs-check` skips only the untouched list. A missing doc is always an error and the message names the repo and location searched.
- ADR paths with a prefix are a `VALIDATION_ERROR`: ADRs live in the plan repo.
- Works the same from `finish --dry-run` in the plan worktree, `finish` from the main checkout, and standalone `archive`.

## Out of scope

- Changing the `repo:path` link convention in docs (docs-axi stays docs-dir-relative).
- Cross-repo ADR acceptance.
- The uncommitted tasks.md after a direct `tasks-axi done`, and the dirty-main dry run message.

## Approach

`parseDocsImpact` splits an optional `^([\w.-]+):` prefix into `repo` and `path`. A resolver `resolveDocRoot(ctx, repo, slug, runtimes)` returns the slug worktree path via `repoStatusRows`, else the repo checkout, mapped with `rt.toWsl`. `archiveChange` gains `runtimes?: Map<string, RepoRuntime>` (same pattern as `FinishOptions.runtimes`), passed by `finish` and loaded by the `archive` command. Existence runs for every doc first; the untouched list then uses a per-repo diff and is the only part `--skip-docs-check` skips. Finish already runs archive before `mergeRepos`, so slug branches still exist in both modes. Alternatives: skip prefixed docs unchecked (loses verification); resolve repos from a sibling-path convention (config already has it). Decision recorded in a new ADR.

## Steps

- `01-parse-repo-prefixed-docs-impact-paths.md` - parseDocsImpact returns `{repo?, path}` for entries like `api:docs/x.md`.
- `02-check-docs-impact-per-repo-and-thread-ru.md` - archiveChange checks prefixed docs in the right repo and worktree, from dry run and finish.
- `03-update-docs-for-repo-prefixed-docs-impac.md` - Docs describe the prefix format and per-repo checks.

## Acceptance

- `npm test` passes in packages/change-axi, including new cases in `test/archive.test.ts` and `test/finish-repos.test.ts`.
- Plan-worktree dry run with a prefixed doc changed on the extra repo slug branch passes; unchanged reports untouched and `--skip-docs-check` clears it.
- Missing prefixed doc fails even with `--skip-docs-check`; unknown prefix lists known repos; prefixed ADR path fails.
- Branch gone after merge: existence-only check, no untouched report.
- `change-axi check` and `docs-axi check` pass.

## Docs impact

- `docs/architecture/plan-workflow.md` - update: Docs impact entries may be repo-prefixed and how archive checks them.
- `docs/domain/cli-quick-reference.md` - update: prefix syntax and `--skip-docs-check` scope.
- `docs/domain/glossary.md` - update: Docs impact definition mentions the repo prefix.
- `docs/decisions/0017-docs-impact-paths-carry-an-optional-repo-prefix.md` - new: ADR for the format and per-repo touched check.

## Risks and open questions

- Prefixed ADRs are rejected for now; revisit if a change needs one.
- Uncommitted docs in an extra repo during a dry run show as untouched; `planRepos` already reports that repo as dirty.
