# 01 - Parse repo-prefixed Docs impact paths

Owns: packages/change-axi/src/archive.ts, packages/change-axi/test/archive.test.ts
Docs: none

## Goal

parseDocsImpact returns `{repo?, path}` for entries like `api:docs/x.md`.

## Context

Today `/`([^`\s]+\.md)`/` keeps the whole string as path. No tier guidance configured, so no tier. Rules per ADR-0017-docs-impact-paths-carry-an-optional-repo-prefix.

## Work

1. Add `repo?: string` to `DocsImpact` in archive.ts.
2. In `parseDocsImpact`, split `^([\w.-]+):(.+)$` off each path before the adr regex; dedupe on repo+path.
3. A prefixed path that matches the ADR dir pattern sets a flag so the caller can reject it (ADR-0017-docs-impact-paths-carry-an-optional-repo-prefix).
4. Windows drive letters (`C:\...`) are not a prefix: require 2+ chars before the colon.
5. Add parse cases to test/archive.test.ts: plain, prefixed, drive-letter, prefixed ADR, dedupe.

## Done when

`npm test -w packages/change-axi -- archive` passes with the new parse cases; existing archive tests unchanged.
