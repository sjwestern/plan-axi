---
title: Plan workflow
summary: How explore, propose, apply and archive work, and which tool owns what
---

# Plan workflow

```
plan-explore  read-only, reads docs, drafts in conversation
plan-propose  change-axi new/step add/write -> plan files, no commit
(you)         review the diff, `change-axi commit-plan` on main
plan-apply    main: start/enter + treehouse worktree + agent | worktree: run steps
plan-archive  accept ADRs, move to archived/, mark backlog done
finish        (change-axi) from main: archive if needed, ff-merge, release worktree
```

## Layout

```
docs/{domain,architecture,decisions}/    indexed by docs-axi in docs/README.md
specs/changes/active/<slug>/             proposal.md, NN-*.md, tasks.md
specs/changes/archived/<date>-<slug>/
backlog.md                               one tasks-axi task per change
```

## Backlog items

- `change-axi idea` captures an unplanned item (kind idea, bug or chore; priority P0-P4, P0 highest; optional `--repo`). `change-axi backlog` lists them by priority, then age.
- `change-axi new <slug>` adopts an unplanned item into kind change; `--from <old>` adopts it under a new slug and carries title, body, priority, repo and blocked-by links. `start` refuses unplanned items.
- Slugs are never reused: active, archived and every backlog item count.
- Deprioritized: stays queued with a lower priority. Decided not to do: an accepted ADR "Do not X", the item removed with `tasks-axi rm`, any plan folder deleted.
- See ADR-0013-unplanned-backlog-items-use-their-own-kinds-and-are.

## Ownership

- docs-axi: docs frontmatter, generated index, ADR numbers, sections inside docs.
- change-axi: change folders, step files, dependency edges, plan checks.
- tasks-axi (external): task state and dependencies. See ADR-0001-task-state-and-dependencies-live-in-tasks-axi.
- treehouse (external): worktrees and branches.
- Skills: prompts only; they call the CLIs.

## Multi-repo changes

A change can edit repos besides the plan repo. See ADR-0014-changes-span-repos-with-one-worktree-per-repo-and-bases-in.

- Config: `[repos.<name>]` in the orchestration repo's `.plan-axi.toml` with `path` (home-relative), optional `platform = "windows"` (only meaningful under WSL; elsewhere ignored) and optional `git` / `treehouse` command overrides. Include the orchestration repo itself when child repos need bidirectional links or ADR references back to it.
- Each repo owns its own `[docs]` layout. A read command with `--docs <repo>/docs`, `--repo <name>` or `--all-repos` loads each target repo's layout instead of the caller's. `docs-axi check` and `docs-axi config` both accept `--repo` and `--all-repos`.
- The orchestration repo owns the `[repos.*]` graph. A child repo points back with `[workspace] root = "../orch"`; standalone docs-axi runs then use the orchestration repo's sources while keeping the child's local `[docs]` layout. The root is resolved from the child repo, and a missing workspace checkout produces source warnings rather than failing the check.
- Optional `docs = "<dir>"` on a repo makes its ADRs citable from plans (unqualified or `repo:ADR-NNNN-slug`). See ADR-0015-adr-refs-resolve-across-configured-repos.
- Docs cite another repo's docs with qualified links, `[text](repo:path.md)`, not prose paths; `docs-axi check` verifies them (`BROKEN_LINK`, `DOC_SOURCE_UNAVAILABLE`).
- Proposal header `Repos: name@base, name` lists the extra repos. Base lives in the plan because it varies per change; no `@base` means the repo default branch. The plan repo is implicit.
- Step `Owns:` entries for another repo carry a `<repo>:` prefix; `check` errors when the prefix is not in `Repos:`.
- `start` and `enter` lease one worktree per repo on branch `<slug>`, from its base; reruns reuse them. Bare `change-axi`, `status` and `done` show per-repo branch and clean/dirty state, and `done` reports OUTSIDE_OWNS per repo.
- Docs impact entries may be `repo:path`, with the path relative to that repo's root (no prefix means the plan repo). Existence is checked in the slug worktree, else the base checkout. An entry counts as touched when it is in that repo's `base...slug` diff. Merged repos get an existence-only check. A prefixed ADR path is rejected. See ADR-0017-docs-impact-paths-carry-an-optional-repo-prefix.
- A Windows repo under WSL runs Windows git, treehouse and pwsh through the repo runtime, never WSL git.
- `finish` preflights every repo (clean worktree and checkout, branch exists, base is an ancestor), refuses to merge anything while one is blocked, ff-merges the extra repos, returns their leases, then archives and finishes the plan repo last. A rerun skips repos already merged; a failure lists merged and pending repos.

### Plan repos with no code

The plan repo needs no code, build, `package.json` or `AGENTS.md`. It can hold only `.plan-axi.toml`, `specs/`, `backlog.md` and docs, with every code repo under `[repos.*]`. Prefix every step `Owns:` entry with its repo (`api:src/`). Plan-repo paths outside the plan dir then show as OUTSIDE_OWNS in `done`. `finish` omits the rebuild hint when `AGENTS.md` has no build command. Covered by `test/codeless-plan-repo.test.ts`.

## Step execution

Pick a ready step, claim it (`change-axi claim`), implement inside `Owns:`, verify Done when, commit own paths only, then `change-axi done` (commits only tasks.md, warns on writes outside Owns). See ADR-0004-plans-are-committed-on-main-steps-run-in-a-worktree and ADR-0005-owns-lists-the-files-a-step-edits.

## Commit format

All commits are conventional (`type(scope): subject`) and carry a `Change: <slug>` trailer, so history is machine-readable and satisfies commitlint. See ADR-0010-commits-are-conventional-with-a-change-trailer.

| Commit | Written by | Message |
| --- | --- | --- |
| start | `change-axi start` | `chore(plan): start <slug>` |
| done | `change-axi done` | `chore(plan): done <slug> <step-id>` |
| archive | `change-axi archive --commit` | `chore(plan): archive <slug>` |
| plan | `change-axi commit-plan` (human) | `docs(plan): propose <slug>`, or `docs(plan): <reason>` with `--reason` |
| step work | agent | `<type>(<area>): <summary>`, `feat`/`fix`/`refactor`/`test`/`docs`, area = package or feature |

Type, plan type, scope and trailer key are configurable under `[commit]`. If a commit hook rejects a tool commit, the command fails with `commit rejected` and the hook output. `start` and `done` restore their file so a rerun works; `archive` leaves its changes staged for you to fix and commit.

## Launch and orientation

`change-axi enter <slug> [step]` runs the `start` preflight and commit when the change is queued, finds or leases the worktree, then spawns the configured agent command there (cwd = worktree, no `treehouse enter`) with the prompt `apply <slug> [step]`. See ADR-0006-agent-launch-uses-a-command-template.

Inside herdr (`HERDR_ENV=1` and `HERDR_TAB_ID` set), `enter` first renames the current tab to the slug via `herdr tab rename`, best effort: errors are ignored.

Agent choice: `--agent <profile>`, then the step's `Tier:` through `[apply.tiers]`, then `[apply] agent`, env, autodetect (ADR-0007-agent-profiles-and-step-tiers-extend-the-launch-template). plan-propose reads `change-axi guidance` and sets each step's tier at proposal time; the human edits it in review, and apply only resolves it.

Existing branch: when a worktree already has `<slug>` checked out it is reused. Otherwise, if branch `<slug>` exists, it is compared with the default branch. No commits beyond the default branch: the branch is deleted and recreated. Commits present: the branch is kept, a free worktree is leased without `-b`, and `git switch <slug>` runs there (failure gives `GIT_ERROR`, e.g. branch checked out elsewhere). If the comparison cannot be made (`rev-list` fails, e.g. no `main`/`master`), `enter` stops with `VALIDATION_ERROR` and never deletes: inspect with `git log <base>..<slug>`, then delete the branch or `git switch <slug>` in a free worktree by hand.

Resume: without a step, `enter` reads the worktree's tasks file. Exactly one in-flight step is resumed (prompt `apply <slug> <step>`). Zero or several: the prompt is `apply <slug>`.

`change-axi finish <slug> [--dry-run]` closes the change from the main checkout: it archives on the branch when not yet archived (same checks as `archive`), fast-forward merges the branch into the default branch, then runs `treehouse return` on the worktree's slot. Worktrees are leased with the slug as lease holder, so finish finds the slot by branch label or, after a stuck return (live processes, usually an editor; the slot is reset but stays leased), by holder. Rerunning finish after closing the editor skips archive and merge when already done, returns the slot, and honors `--delete-branch`. Slots leased before lease holders existed need a manual `treehouse return <name>` once. `archive` stays available for a review gate before merging.

An agent in the worktree orients itself by running bare `change-axi`: on a branch named like an active change it shows progress, steps, in-flight and ready steps, and the next prompt. `change-axi setup` adds an AGENTS.md block that points agents at this; `start` and `enter` hint when it is missing but never edit the file. The block also tells agents to start at the docs index (`docs-axi`, then `search` and `show`, `rg docs/` as fallback) for doc lookup, exploration and planning.
