import { AxiError } from "axi-sdk-js";
import { loadRawConfig, parseToml, type Value } from "docs-axi/lib/config";
import {
  type AgentProfile,
  type CheckDeps,
  type CheckResult,
  checkProfile,
  defaultCheckDeps,
  loadProfiles,
} from "./agent.js";
import { type CommitStyle, commitStyle } from "./commitstyle.js";
import { checkFile, checkMerged } from "./configcheck.js";
import { type Guidance, loadGuidance } from "./guidance.js";
import { TIERS, tierProfile } from "./spec.js";

export {
  REPO_PLATFORMS,
  type RepoConfig,
  readRepoConfigs,
  repoConfigs,
} from "docs-axi/lib/repohost";

export type Tier = (typeof TIERS)[number];

export interface ResolvedTier {
  tier: Tier;
  profile?: string;
  model?: string;
  effort?: string;
}

export interface PlanConfig {
  profiles: AgentProfile[];
  tiers: Partial<Record<Tier, string>>;
  rules: Guidance["tiers"];
  default_tier?: string;
  agent?: string;
  commit: CommitStyle;
  resolved: ResolvedTier[];
}

/** Merged user+repo plan config as one read model. */
export function readPlanConfig(root: string): PlanConfig {
  const profiles = loadProfiles(root);
  const guidance = loadGuidance(root);
  const tiers: PlanConfig["tiers"] = {};
  const resolved: ResolvedTier[] = [];
  for (const tier of TIERS) {
    const name = tierProfile(root, tier);
    if (name !== undefined) tiers[tier] = name;
    const entry: ResolvedTier = { tier };
    const p =
      name === undefined ? undefined : profiles.find((x) => x.name === name);
    if (p) {
      entry.profile = p.name;
      if (p.model) entry.model = p.model;
      if (p.effort) entry.effort = p.effort;
    }
    resolved.push(entry);
  }
  const agent = loadRawConfig(root)["apply.agent"];
  const cfg: PlanConfig = {
    profiles,
    tiers,
    rules: guidance.tiers,
    commit: commitStyle(root),
    resolved,
  };
  if (guidance.default_tier) cfg.default_tier = guidance.default_tier;
  if (typeof agent === "string" && agent.trim() !== "")
    cfg.agent = agent.trim();
  return cfg;
}

/** Structural errors in a raw config map, as messages (warnings omitted; no live checks). */
export function planConfigProblems(raw: Record<string, Value>): string[] {
  const files = [{ file: ".plan-axi.toml", raw }];
  return [...checkFile(files[0]!.file, raw), ...checkMerged(files)]
    .filter((p) => p.severity === "error")
    .map((p) => p.message);
}

/** Throws VALIDATION_ERROR when candidate config text has structural problems. */
export function validatePlanConfig(candidateText: string): void {
  const problems = planConfigProblems(
    parseToml(candidateText, ".plan-axi.toml"),
  );
  if (problems.length > 0) {
    throw new AxiError(
      problems.join("; "),
      "VALIDATION_ERROR",
      problems.map((p) => `Fix: ${p}`),
    );
  }
}

export interface ProfileVerification {
  profile: string;
  results: CheckResult[];
}

/** Live harness checks for the named profiles (all when omitted). Unknown names throw VALIDATION_ERROR. */
export function verifyProfiles(
  root: string,
  names?: string[],
  deps: CheckDeps = defaultCheckDeps,
): ProfileVerification[] {
  const profiles = loadProfiles(root);
  const picked =
    names === undefined
      ? profiles
      : names.map((n) => {
          const hit = profiles.find((p) => p.name === n);
          if (!hit)
            throw new AxiError(
              `unknown agent profile "${n}"`,
              "VALIDATION_ERROR",
              [
                `Defined profiles: ${profiles.map((p) => p.name).join(", ") || "none"}`,
              ],
            );
          return hit;
        });
  return picked.map((p) => ({
    profile: p.name,
    results: checkProfile(p, deps),
  }));
}
