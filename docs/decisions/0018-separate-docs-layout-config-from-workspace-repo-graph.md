---
title: Separate docs layout config from workspace repo graph
summary: "Why [docs] layout always comes from the repo owning docsDir while [repos.*] comes from the workspace root"
status: accepted
---

# Separate docs layout config from workspace repo graph

## Context

In multi-repo setups, a plan or orchestration repo and a code repo can define different [docs] sections (for example, a code repo adds a custom section). Passing --docs <other-repo>/docs from the orchestration repo previously loaded the caller's .plan-axi.toml and flagged the code repo's custom folders as UNMANAGED. Meanwhile, docs in a code repo also need to link back to cross-repo docs in the orchestration repo and sibling repos without duplicating [repos.*] across every repo.

## Decision

Separate layout ownership from repo-graph ownership. [docs] layout is always loaded from the repository that owns docsDir (derived via findRepoRoot(docsDir) when --docs is passed, or from the target repo root for --repo and --all-repos). The [repos.*] graph used for cross-repo ADR refs and doc links comes from sourcesRoot: the caller's repo when invoked from an orchestration repo, or an optional [workspace] root pointer in a child repo's .plan-axi.toml when invoked standalone. sourceRepos excludes the checked repo's root rather than sourcesRoot, so an orchestration repo can list itself in [repos.<name>] and child repos can link back to it. docs-axi check and config accept --repo and --all-repos.

## Consequences

Each repo owns its own [docs] layout with one source of truth, and bidirectional cross-repo links validate both from the orchestration repo and standalone inside a child repo. If a child repo's [workspace] root checkout is missing, cross-repo checks degrade to DOC_SOURCE_UNAVAILABLE and ADR_SOURCE_UNAVAILABLE warnings instead of failing. Extends ADR-0016-docs-axi-reads-and-checks-docs-across-configured-repos.
