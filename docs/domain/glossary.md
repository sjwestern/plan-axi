---
title: Glossary
summary: "Terms used across plan-axi: change, step, Owns, wave, backlog, ADR"
---

# Glossary

- **Change**: one planned piece of work, folder `specs/changes/active/<slug>/`.
- **Slug**: kebab-case change id, verb first, max 50 chars.
- **Step**: one `NN-name.md` file plus its task. Smallest unit an agent implements and commits.
- **Owns**: the paths a step edits. Used to check parallel safety.
- **Profile**: named agent setup (harness, model, effort) in `[apply.agents.<name>]`; chosen with `enter --agent`.
- **Tier**: optional step label (`small`, `standard`, `deep`) in the `Tier:` header. `[apply.tiers]` maps it to a profile; plan-propose suggests it from `[propose.tiers]` rules.
- **Wave**: steps with no unfinished blockers between them; they may run in parallel if Owns do not overlap.
- **Backlog**: `backlog.md`, one task per change (queued, in flight, done).
- **Unplanned item**: backlog task of kind `idea`, `bug` or `chore` with no plan folder, made by `change-axi idea`. `kind: change` always means a plan folder exists.
- **Idea / bug / chore**: the three unplanned kinds. Priority is the tasks-axi `--priority 0-4` (P0 highest).
- **Ready**: an explored item whose draft has scope and acceptance criteria, so it can be proposed.
- **Docs impact**: proposal section listing every doc a change creates or edits. An entry may be `repo:path` (path relative to that repo's root) for a doc in another repo; unprefixed entries are in the plan repo.
- **ADR**: numbered decision record in `docs/decisions/`, status proposed until archive. Cited as an **ADR reference** in the full form `ADR-NNNN-slug` (number and slug must both match a file); bare `ADR 7` is an error.
