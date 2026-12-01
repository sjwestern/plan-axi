# Changelog

## 0.7.1 - 2026-12-01

### Refactor
- **skills:** Split `plan-apply` into progressive-disclosure `references/` (`launch.md`, `multi-repo.md`, `plan-changes.md`), keeping Execute inline in `SKILL.md`

## 0.7.0 - 2026-11-20

### Features
- **change-axi:** Docs impact entries may carry a repo prefix (`api:docs/x.md`, path relative to that repo root); `archive` and `finish` check them in the repo's slug worktree (else its base checkout) instead of the plan repo

### Bug fixes
- **change-axi:** `archive` and `finish` no longer fail with "Docs impact lists ... but it does not exist" for docs in other repos; touched is checked per repo with `<base>...<slug>`, and `--skip-docs-check` skips only the untouched list

## 0.6.0 - 2026-11-19

### Features
- **change-axi:** `check` validates the step `Docs:` header: `NO_DOCS`, `DOCS_NONE_MIXED`, `DOCS_MISSING` and `DOCS_NO_FRONTMATTER` warnings

## 0.5.0 - 2026-11-19

### Features
- **docs-axi:** Check repo-qualified doc links `[text](repo:path.md)` (`BROKEN_LINK`, `DOC_SOURCE_UNAVAILABLE`), accept `repo:path` in show and sections, and print `repo:path` for other repos' rows in list, search and adr list or search

## 0.4.0 - 2026-11-17

### Features
- **docs-axi:** Read other repos' docs with `--repo <name>` and every repo with `--all-repos` (list, search, show, sections, adr list and search), and resolve ADR refs in `docs-axi check` against repos with a `docs` key, including `repo:ADR-NNNN-slug`

### Chores
- **docs-axi:** Repo config, host detection and path resolution move from change-axi into docs-axi (no behaviour change for change-axi)

## 0.3.0 - 2026-11-17

### Features
- **change-axi:** Add a `docs` key to `[repos.<name>]` so plans can cite ADRs that live in other repos, including `repo:ADR-NNNN-slug` refs and ambiguity errors

### Bug fixes
- **change-axi:** Do not flag backlog.md and .tasks.toml as outside Owns
- **change-axi:** Archive in a plan repo with no docs dir
- **plan-axi:** Skip skills that already exist instead of failing install

### Documentation
- **plan-axi:** Document cross-repo ADR refs

## 0.2.0 - 2026-11-17

### Features
- **tools:** Add a base tool manifest and installer scripts (sh and ps1), with NuGet global tool support

### Chores
- **publication:** Add MIT license and private-content commit guard

### Tests
- **change-axi:** Cover plan repos with no code

## 0.1.3 - 2026-11-12

### Features
- **docs-axi:** Create the section in append when it is missing

## 0.1.2 - 2026-11-11

### Documentation
- Regenerate changelog


### Features
- **change-axi:** Report every returned worktree in finish as a returned list

## 0.1.1 - 2026-11-10

### Features
- **change-axi:** Replace finish tab-close prompt with --close-tab flag

## 0.1.0 - 2026-11-10

### Bug fixes
- Setup AGENTS.md instructions for backlog
- **change-axi:** Keep leading space of first porcelain line in commit-plan
- **change-axi:** Cap generated commit headers at 100 characters
- **change-axi:** Drop dead run hint from enter multi-ready listing


### Documentation
- Quick start in README, CONTRIBUTING for developers
- Dogfood the docs layout (architecture, glossary, CLI reference, 5 ADRs)
- **skills:** Ask for conventional commits with a Change trailer
- Describe the commit convention
- **docs-axi:** Document adr subcommands and search --all
- Migrate ADR refs to ADR-NNNN-slug
- Document ADR-NNNN-slug refs, fix-refs and renumber
- Agent profiles, tiers and guidance
- Clarify docs never reference changes in ADR-0002
- Document change-axi config
- **change-axi:** Document bare enter step resolution
- **change-axi:** Document enter profile preflight
- **skills:** Add write/append cheat-sheet and branch lookup note
- **skills:** Pick plan-apply mode from change-axi output
- **plan-axi:** Document multi-repo changes
- **change-axi:** Describe config --verify validation and checker layout
- Regenerate changelog


### Features
- **change-axi:** Conventional commit subjects and Change trailer
- **change-axi:** Add commit-plan command
- **docs-axi:** Shared list/search core with matched column and --all
- **docs-axi:** Dashboard home without index rows
- **docs-axi:** Adr list, search and add subcommands
- **docs-axi:** Check ADR refs resolve and are not bare
- **docs-axi:** Add adr renumber
- **docs-axi:** Add adr fix-refs migration
- **docs-axi:** Make adr fix-refs reviewable and safer
- **change-axi:** Guard ADR number clashes in commit-plan and finish
- **change-axi:** Include slug in chore(plan) commit subjects
- **change-axi:** Agent profiles and enter --agent
- **change-axi:** Step Tier header and tier-to-profile resolution
- **change-axi:** Guidance command and tier-aware plan-propose
- **change-axi:** Show full model setup in guidance help
- **change-axi:** Plan config model and validation
- **change-axi:** Add config command
- **change-axi:** Add idea and backlog commands
- **change-axi:** Adopt unplanned items in new, guard start
- **change-axi:** Resolve step on bare enter and list parallel-ready steps
- **change-axi:** Verify agent profile before enter launches
- **change-axi:** Hint valid write/append form and show branch and worktree in home
- **change-axi:** Show branch and checkout in status, hint agents to skip git branch
- **change-axi:** Resolve repos from config with platform runtime
- **change-axi:** Parse Repos header and validate Owns repo prefixes
- **change-axi:** Lease a worktree per repo on start and enter
- **change-axi:** Show and check per-repo state in home, status and done
- **change-axi:** Finish merges every repo in the change
- **change-axi:** Rename herdr tab to slug on enter
- **change-axi:** Offer to close herdr tab after finish
- **change-axi:** Add per-file and merged config checker
- **docs-axi:** Export docsConfigProblems for collected [docs] validation
- **change-axi:** Validate all config in config --verify
- **change-axi:** Add proposal set --repos and new --repos for the Repos header


### Refactor
- **docs-axi:** Extract shared TOML writer


### Tests
- **change-axi:** Use docs-axi adr add

