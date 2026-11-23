---
title: Docs impact paths carry an optional repo prefix
summary: "Why Docs impact entries may be repo:path with repo-root-relative paths, checked per repo in the slug worktree"
status: accepted
---

# Docs impact paths carry an optional repo prefix

## Context

Docs impact checks assumed every doc lives in the plan repo, so a multi-repo change could not finish.

## Decision

An entry may be <repo>:<path>, path relative to that repo root. Existence is checked in the slug worktree, else the base checkout. Touched is the base...slug diff in that repo. Prefixed ADRs are rejected. --skip-docs-check skips only the untouched list.

## Consequences

Multi-repo changes finish from the worktree dry run and the main checkout. Docs impact paths differ from docs-axi repo:path links, which are docs-dir-relative. Merged repos get an existence-only check.
