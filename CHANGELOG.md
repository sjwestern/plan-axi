# Changelog

## 0.8.0 - 2026-12-08

### Bug fixes
- **docs-axi:** Resolve multi-repo checks from target config
- **change-axi:** Validate workspace root config


### Documentation
- **workflow:** Document multi-repo docs config


### Features
- **docs-axi:** Separate sourcesRoot and support workspace.root


### Tests
- Isolate git config in vitest runs

## 0.7.1 - 2026-12-01

### Refactor
- **skills:** Split plan-apply into progressive-disclosure references

## 0.7.0 - 2026-11-23

### Bug fixes
- **change-axi:** Check repo-prefixed docs impact in the right repo


### Documentation
- **plan-workflow:** Describe repo-prefixed docs impact paths


### Features
- **change-axi:** Parse repo-prefixed docs impact paths

## 0.6.0 - 2026-11-19

### Features
- **change-axi:** Validate step Docs header in check

## 0.5.0 - 2026-11-19

### Documentation
- **docs-axi:** Document repo-qualified doc links


### Features
- **docs-axi:** Check repo-qualified doc links
- **docs-axi:** Accept repo:path in show and sections
- **docs-axi:** Print repo:path for docs read from other repos

## 0.4.0 - 2026-11-17

### Features
- **docs-axi:** Read and check docs across configured repos

## 0.3.0 - 2026-11-17

### Bug fixes
- **change-axi:** Do not flag backlog.md and .tasks.toml as outside Owns
- **plan-axi:** Skip skills that already exist instead of failing install
- **change-axi:** Archive in a plan repo with no docs dir


### Documentation
- **plan-axi:** Document cross-repo ADR refs
- **plan-axi:** Skills install skips existing skills


### Features
- **change-axi:** Add docs key to repo config and a source ADR loader
- **change-axi:** Resolve and qualify ADR refs across source repos

## 0.2.0 - 2026-11-17

### Features
- **tools:** Add base tool manifest and installer
- **tools:** Support NuGet global tools in the manifest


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

