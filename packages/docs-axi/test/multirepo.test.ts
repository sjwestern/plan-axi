import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { main } from "../src/cli.js";
import { tempRepo } from "./helpers.js";

let code: string;
let t: ReturnType<typeof tempRepo>;

const adr = (root: string, file: string, title: string, body = ""): void => {
  mkdirSync(join(root, "docs/decisions"), { recursive: true });
  writeFileSync(
    join(root, "docs/decisions", file),
    `---\ntitle: ${title}\nsummary: ${title} summary\nstatus: accepted\n---\n\n# ${title}\n\n${body}\n`,
  );
};
const doc = (root: string, file: string, title: string, body: string): void => {
  mkdirSync(join(root, "docs/architecture"), { recursive: true });
  writeFileSync(
    join(root, "docs/architecture", file),
    `---\ntitle: ${title}\nsummary: ${title} summary\n---\n\n# ${title}\n\n${body}\n`,
  );
};

const runAt = async (
  cwd: string,
  ...argv: string[]
): Promise<{ out: string; code: number }> => {
  let out = "";
  process.exitCode = undefined;
  await main({
    argv,
    cwd,
    stdout: {
      write: (chunk: string) => {
        out += chunk;
        return true;
      },
    },
  });
  const code = typeof process.exitCode === "number" ? process.exitCode : 0;
  process.exitCode = undefined;
  return { out, code };
};

beforeEach(async () => {
  t = tempRepo();
  code = mkdtempSync(join(tmpdir(), "docs-axi-code-"));
  mkdirSync(join(code, ".git"));
  adr(code, "0009-legacy-first.md", "Legacy first");
  doc(code, "billing.md", "Billing rules", "Invoices use the portal.");
  adr(t.dir, "0001-own-decision.md", "Own decision");
  doc(t.dir, "flow.md", "Flow", "Plans live here.");
  writeFileSync(
    join(t.dir, ".plan-axi.toml"),
    `[repos.app]\npath = "${code}"\ndocs = "docs"\n`,
  );
  await t.run("index");
});
afterEach(() => {
  t.cleanup();
  rmSync(code, { recursive: true, force: true });
});

describe("docs across repos", () => {
  it("uses the target repo layout for --docs, --repo and --all-repos check and config", async () => {
    writeFileSync(
      join(t.dir, ".plan-axi.toml"),
      `[repos.api]\npath = "${code}"\ndocs = "docs"\n`,
    );
    writeFileSync(
      join(code, ".plan-axi.toml"),
      `[docs]\nsections = ["architecture", "decisions", "flows"]\nadr = "decisions"\n[docs.section.flows]\nguide = "Service flows"\n`,
    );
    mkdirSync(join(code, "docs/flows"), { recursive: true });
    writeFileSync(
      join(code, "docs/flows/x.md"),
      "---\ntitle: X\nsummary: X flow\n---\n\n# X\n",
    );
    await runAt(code, "index");

    for (const result of [
      await t.run("check", "--docs", join(code, "docs")),
      await t.run("check", "--repo", "api"),
      await t.run("check", "--all-repos"),
    ]) {
      expect(result.code).toBe(0);
      expect(result.out).not.toContain("UNMANAGED");
    }
    const config = await t.run("config", "--repo", "api");
    expect(config.code).toBe(0);
    expect(config.out).toContain("flows");
  });

  it("checks bidirectional repo links from an orchestrator and a standalone child", async () => {
    writeFileSync(
      join(t.dir, ".plan-axi.toml"),
      `[repos.orch]\npath = "${t.dir}"\ndocs = "docs"\n\n[repos.api]\npath = "${code}"\ndocs = "docs"\n`,
    );
    writeFileSync(
      join(code, ".plan-axi.toml"),
      `[workspace]\nroot = "${t.dir}"\n\n[docs]\nsections = ["architecture", "decisions"]\nadr = "decisions"\n`,
    );
    doc(
      t.dir,
      "flow.md",
      "Flow",
      "See [billing](api:architecture/billing.md).",
    );
    doc(
      code,
      "billing.md",
      "Billing rules",
      "See [flow](orch:architecture/flow.md).",
    );
    await t.run("index");
    await runAt(code, "index");

    expect((await t.run("check")).code).toBe(0);
    expect((await t.run("check", "--repo", "api")).code).toBe(0);
    expect((await runAt(code, "check")).code).toBe(0);
  });

  it("warns and succeeds when a child's workspace root is unavailable", async () => {
    const missing = join(code, "missing-workspace");
    writeFileSync(
      join(code, ".plan-axi.toml"),
      `[workspace]\nroot = "${missing}"\n`,
    );
    doc(
      code,
      "links.md",
      "Links",
      "See [flow](orch:architecture/flow.md) and orch:ADR-0001-own-decision.",
    );
    await runAt(code, "index");

    const result = await runAt(code, "check");
    expect(result.code).toBe(0);
    expect(result.out).toContain("DOC_SOURCE_UNAVAILABLE");
    expect(result.out).toContain("ADR_SOURCE_UNAVAILABLE");
  });

  it("keeps --all-repos check failing when a later repo succeeds", async () => {
    mkdirSync(join(t.dir, "docs/architecture"), { recursive: true });
    writeFileSync(join(t.dir, "docs/architecture/broken.md"), "# Broken\n");
    await t.run("index");
    expect((await runAt(code, "index")).code).toBe(0);

    const result = await t.run("check", "--all-repos");
    expect(result.code).toBe(1);
    expect(result.out).toContain("NO_FRONTMATTER");
  });

  it("reads another repo with --repo", async () => {
    const r = await t.run("search", "invoices", "--repo", "app");
    expect(r.out).toContain("architecture/billing.md");
    expect((await t.run("search", "invoices")).out).not.toContain("billing.md");
    expect(
      (await t.run("show", "decisions/0009-legacy-first.md", "--repo", "app"))
        .out,
    ).toContain("Legacy first");
  });

  it("lists and searches every repo with --all-repos", async () => {
    const r = await t.run("adr", "list", "--all-repos");
    expect(r.out).toContain("0001");
    expect(r.out).toContain("0009");
    expect(r.out).toContain("app:");
    const s = await t.run("search", "plans invoices", "--all-repos");
    expect(s.out).toContain("flow.md");
  });

  it("refuses writes, --all-repos with show, and unknown repos", async () => {
    expect(
      (
        await t.run(
          "new",
          "architecture",
          "X",
          "--summary",
          "y",
          "--repo",
          "app",
        )
      ).out,
    ).toContain("only work with read commands");
    expect(
      (await t.run("show", "architecture/flow.md", "--all-repos")).out,
    ).toContain("--all-repos works with");
    const unknown = await t.run("search", "x", "--repo", "nope");
    expect(unknown.code).not.toBe(0);
    expect(unknown.out).toContain("Repos: app");
  });

  it("show and sections accept repo:path", async () => {
    const plain = await t.run(
      "show",
      "architecture/billing.md",
      "--repo",
      "app",
      "--section",
      "Billing rules",
    );
    const q = await t.run(
      "show",
      "app:architecture/billing.md",
      "--section",
      "Billing rules",
    );
    expect(q.code).toBe(0);
    expect(q.out).toBe(plain.out);
    expect(
      (await t.run("show", "app:decisions/0009-legacy-first.md")).out,
    ).toContain("Legacy first");
    expect(
      (await t.run("sections", "app:architecture/billing.md")).out,
    ).toContain("Billing rules");
    expect(
      (await t.run("show", "app:architecture/billing.md", "--repo", "app"))
        .code,
    ).toBe(0);
  });

  it("prints repo:path for other repos and show accepts it", async () => {
    const l = await t.run("list", "--repo", "app");
    expect(l.out).toContain("app:architecture/billing.md");
    const s = await t.run("search", "plans invoices", "--all-repos");
    expect(s.out).toContain("app:architecture/billing.md");
    expect(s.out).toMatch(/\n\s+architecture\/flow\.md/);
    expect(s.out).not.toContain("app:architecture/flow.md");
    const a = await t.run("adr", "list", "--repo", "app");
    expect(a.out).toContain("app:0009");
    expect((await t.run("show", "app:0009")).out).toContain("Legacy first");
    expect((await t.run("list")).out).not.toContain("app:");
    const printed = /app:architecture\/billing\.md/.exec(l.out)?.[0] as string;
    expect((await t.run("show", printed)).out).toContain("Billing rules");
  });

  it("rejects an unknown repo prefix and a conflicting --repo", async () => {
    const unknown = await t.run("show", "nope:architecture/billing.md");
    expect(unknown.code).not.toBe(0);
    expect(unknown.out).toContain("no readable docs repo");
    expect(unknown.out).toContain("NOT_FOUND");
    expect(unknown.out).toContain("Repos: app");
    const conflict = await t.run(
      "sections",
      "app:architecture/billing.md",
      "--repo",
      "other",
    );
    expect(conflict.code).not.toBe(0);
    expect(conflict.out).toContain("VALIDATION_ERROR");
  });

  it("check resolves plain and qualified refs to a source repo and flags wrong ones", async () => {
    doc(
      t.dir,
      "cites.md",
      "Cites",
      "See ADR-0009-legacy-first and app:ADR-0009-legacy-first.",
    );
    await t.run("index");
    expect((await t.run("check")).out).not.toContain("ADR_REF");
    doc(
      t.dir,
      "cites.md",
      "Cites",
      "See ADR-0009-wrong and nope:ADR-0009-legacy-first.",
    );
    await t.run("index");
    const r = await t.run("check");
    expect(r.out).toContain("ADR_REF_UNKNOWN");
  });

  it("check verifies repo-qualified doc links", async () => {
    doc(
      t.dir,
      "links.md",
      "Links",
      "See [b](app:architecture/billing.md#top) and [h](https://example.com) and [m](mailto:a@b.c).",
    );
    await t.run("index");
    const ok = await t.run("check");
    expect(ok.code).toBe(0);
    expect(ok.out).not.toContain("BROKEN_LINK");
    expect(ok.out).not.toContain("UNKNOWN_LINK_REPO");
    doc(t.dir, "links.md", "Links", "See [b](app:architecture/missing.md).");
    await t.run("index");
    const bad = await t.run("check");
    expect(bad.code).not.toBe(0);
    expect(bad.out).toContain("BROKEN_LINK");
    expect(bad.out).toContain("app");
  });

  it("check warns on a mistyped link repo prefix", async () => {
    doc(t.dir, "links.md", "Links", "See [b](ap:architecture/billing.md).");
    await t.run("index");
    const r = await t.run("check");
    expect(r.code).toBe(0);
    expect(r.out).toContain("UNKNOWN_LINK_REPO");
    expect(r.out).toContain("ap");
  });

  it("check warns once when a linked source repo is unreadable", async () => {
    doc(
      t.dir,
      "links.md",
      "Links",
      "See [b](app:architecture/billing.md) and [c](app:architecture/x.md).",
    );
    await t.run("index");
    rmSync(join(code, "docs"), { recursive: true, force: true });
    const r = await t.run("check");
    expect(r.code).toBe(0);
    expect(r.out.match(/DOC_SOURCE_UNAVAILABLE/g)).toHaveLength(1);
    expect(r.out).not.toContain("BROKEN_LINK");
  });

  it("check reports a broken qualified link in a doc outside the layout as a warning", async () => {
    mkdirSync(join(t.dir, "docs/misc"), { recursive: true });
    writeFileSync(
      join(t.dir, "docs/misc/note.md"),
      "# Note\n\n[x](app:architecture/gone.md)\n",
    );
    await t.run("index");
    const r = await t.run("check");
    expect(r.code).toBe(0);
    expect(r.out).toContain("BROKEN_LINK");
  });

  it("check warns when a source repo is unreadable", async () => {
    rmSync(join(code, "docs"), { recursive: true, force: true });
    const r = await t.run("check");
    expect(r.out).toContain("ADR_SOURCE_UNAVAILABLE");
  });
});
