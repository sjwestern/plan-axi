---
name: plan-apply
description: Implement a committed change plan. On the main branch it starts the change, commits that, leases a treehouse worktree and branch, and produces the agent hand-off prompt. Inside the worktree it runs ready steps one at a time (start, implement, test, commit, done), supporting a second agent on non-overlapping steps. Use when the user says "apply", "implement the change", "start <slug>", "pick up the next step", or "resume".
---

# Apply

Two modes, chosen by running bare `change-axi` and reading its `branch` and `worktree`/`checkout` lines (never `git branch --show-current`):

- **`branch` is the default branch (`checkout` shown)** -> **Launch**: read `references/launch.md` and follow it instead of Execute. Writes no code.
- **`branch` is a change slug (`worktree` shown)** -> **Execute**: follow the sections below to implement steps in dependency order.

## Conventions

- Plan: `specs/changes/active/<slug>/` (`proposal.md`, `NN-*.md` step files, `tasks.md`). Repo level: `backlog.md`, one task per change, id = slug.
- **`tasks.md` and `backlog.md` are changed only through `tasks-axi`**, always with `--file` after the command, run from the repo (or worktree) root. If `tasks-axi` is "command not found", fall back to `npx -y tasks-axi@0.2.6 <args>`.
- Step task id = step file stem; its body is `Spec: <file>.md`.
- Plan tool: `change-axi` (call the binary on PATH; if "command not found", stop and tell the user to install it with `npm run build && npm link`). Bare `change-axi` on a change branch shows its status; `change-axi status <slug>` shows steps, waves and what is ready; `change-axi show <slug> <step> [--section Work]` reads a step or one section of it; `change-axi finish` merges and releases the worktree (`archive` only archives).
- Docs: `docs-axi` (binary on PATH; if "command not found", stop and tell the user to install it).

## Execute (in the worktree)

**Bootstrap first.** In a fresh worktree, if `node_modules` or build output is missing, run the repo's bootstrap (see AGENTS.md or CONTRIBUTING) before anything else.

Then run bare `change-axi` for orientation: it prints the branch, worktree path, progress, in-flight and ready steps. Do not run `git branch --show-current`; the branch is the change slug. Work is one step at a time per agent. Given a step id (`apply <slug> <id>`), do that step only and stop. Otherwise loop until there are no ready steps you can take. Read the proposal only by section (`change-axi show <slug> proposal --section <name>`), starting with Why.


1. **Pick.** `tasks-axi ready --file specs/changes/active/<slug>/tasks.md`. If told a specific task, use it. Do not take a task whose `Owns:` overlaps a task already in flight (`tasks-axi list --state in_flight --file ...`; read both step files).
2. **Claim.** `change-axi claim <slug> [id]` starts the step and prints Owns, Docs and Goal/Context/Work/Done when. `already: true` means another agent has it: pick another. It refuses done and blocked steps.
3. **Read.** The step: `change-axi show <slug> <id>` (read only the sections you need with `--section`), the docs named in its `Docs:` line (`docs-axi show <path>`), and the proposal sections it relates to.
4. **Implement** exactly the step's Work, staying inside `Owns:`. If you must touch other paths, stop: either the plan is wrong (read `references/plan-changes.md`) or another step owns it. If the step touches CLI code, smoke-test with the repo's in-worktree form (named in AGENTS.md), not the global binary, which is the main checkout's build.
5. **Verify** the step's "Done when". Run the relevant tests/build. Do not mark done on a failing or unrun check.
6. **Commit own paths only.** Never `git add -A`, `git commit -a`, or stash: another agent may have work in the tree. `git add -- <your paths> && git commit -m "<type>(<area>): <summary>" -m "Change: <slug>" -- <your paths>`. Use a conventional-commit type (`feat`, `fix`, `refactor`, `test`, `docs`); `<area>` is the package or feature touched (e.g. `docs-axi`), not the slug. The `Change` trailer links the commit to the change. If `index.lock` exists, wait and retry; delete it only when no git process is running.
7. **Done.** `change-axi done <slug> <id>` (after your own work commit). It marks the step done and commits only tasks.md. Act on any `OUTSIDE_OWNS` warning (its diff may include another agent's `start` line; that is accurate).
8. Back to 1.

For a docs step: edit the files named in `Owns:`, keep them small and single-topic, then `docs-axi update/index` as needed and `docs-axi check`; if it reports ADR ref errors run `docs-axi adr fix-refs`, and for a number clash `docs-axi adr renumber <ref>`. ADR status stays `proposed` until archive.

When no steps remain: if tasks are still queued but blocked, they wait on another agent's in-flight task - report and stop. If everything is done, first run `change-axi finish <slug> --dry-run` from this worktree. If it reports a rebase is needed, run `git rebase <base>`, resolve conflicts, rerun the tests, and check again; fix any other error it reports and commit. Then tell the user the change is ready to finish. From the main checkout, run this (it archives if needed, merges, releases the worktree; add `--dry-run` to preview):

```sh
change-axi finish <slug>
```

See skill `plan-archive`.

## Conditional references

- **Multi-repo changes:** if `proposal.md` has a `Repos:` header, read `references/multi-repo.md`.
- **Plan changes during apply:** if the plan must be amended on this branch, read `references/plan-changes.md`.

## Rules

- Do not implement in the main checkout; do not start a change twice; do not push.
- Never hand-edit `tasks.md` or `backlog.md`.
- One commit per finished step (code + tests), plus its `done` commit.
- Stop and ask when the plan and reality disagree in a way the plan cannot absorb.
- Copyable commands: put every command the user may paste in its own fenced code block, one command per line, after the sentence that introduces it. Never end a prose sentence with a command and never split one across lines; for long ones use a short form, a variable, or a script.
