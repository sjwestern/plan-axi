# Launch (on main)

Use this mode when bare `change-axi` shows the default branch (`checkout`). Writes no code.

## Config conventions

- Models: `change-axi config` (no flags) shows the profile, tier and agent setup; set models with its flags (`--profile --harness --model --effort --tier`, `--user` for personal choices) and live-check with `change-axi config --verify`. Never hand-edit `.plan-axi.toml` for this.

## Steps

1. **Pick the change.** Use the slug given. Pick from changes only: unplanned items (kind idea, bug, chore; see `change-axi backlog`, captured with `change-axi idea`) must go through plan-propose first, and `change-axi start` refuses them with "propose it first". Otherwise `tasks-axi list --state queued --kind change` (and `--state in_flight`) and ask.
2. **Dry run.** `change-axi start <slug> --dry-run`. Preflight: on the default branch and not behind its remote, plan committed and clean, `change-axi check` passes, backlog task queued. Fix what it reports (usually "commit the plan on main first"). Also run `docs-axi check`.
3. **Start.** Prefer `change-axi enter <slug> [step]` from main (the agent runs as a child process with the worktree as cwd; no `treehouse enter` needed): it does the start below, then runs the configured agent in the worktree (`--print` only prints the path and command; no agent configured: it prints them). `enter` live-checks a profile's model and effort first; if it reports an invalid profile, fix it with `change-axi config --profile ...` (see `config --verify`), not by hand-editing the TOML or passing `--no-verify`. `change-axi start <slug>` alone does the same start without launching an agent. It marks the change in flight, commits only `backlog.md` (as `chore(plan): start <slug>` with a `Change: <slug>` trailer), and leases a treehouse worktree on branch `<slug>` (reusing an existing one). An already started change is not started twice; the worktree is looked up instead. `--no-worktree` skips the lease.
4. **Hand-off.** Do not implement in the main checkout. From the output (`worktree`, `enter`, `ready` with each step's Owns, `waves`) tell the user:
   - the worktree path and id (run the `enter` command from the output) and the branch;
   - which steps are ready now and which are parallel-safe (same wave and non-overlapping `Owns:` can run together; recommend at most one agent per safe step);
   - the prompts below, filled in.

## Prompts

The skill picks its mode from the branch, so prompts stay short. Give the user these (filled in):

- First agent, worktree `<path>` (launched by `change-axi enter <slug> [step]`, which the human runs from main): `apply <slug> <step-id>` (that step only, then stop; `enter` resolves the step so its tier profile applies). Bare `change-axi enter <slug>` picks the single ready step, or lists the ready wave when several are ready; launch each with `enter <slug> <step>`. `apply <slug>` alone takes the next ready step and loops on one model.
- Another agent in the same worktree: `apply <slug> <step-id>` for a parallel-safe step. Execute step 1 makes it skip steps whose `Owns:` overlap an in-flight step.
