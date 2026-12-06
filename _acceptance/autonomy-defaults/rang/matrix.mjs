// The matrix written before the measures: every measure reads it, none repeats it.

// AC-1: [tier under the policy at HEAD, tier of the acceptance gate in _acceptance/config.yaml].
// The second column says who still holds the door when the first says low: T3 asks the owner's
// signature at the evidence gate, T2 asks a record a machine may clear, T1 asks nothing.
export const PATH_TIERS = {
  // the three high globs: the rules of the game
  "governance/autonomy.yaml": ["high", "T3"],
  ".claude/settings.json": ["high", "T3"],
  ".claude/settings.local.json": ["high", "T2"],
  ".github/workflows/ci.yml": ["high", "T1"],
  ".github/workflows/deploy.yml": ["high", "T3"],
  // high on main, low by default now
  "ontology/entities/listing.yaml": ["low", "T3"],
  "tools/autonomy.py": ["low", "T3"],
  "Makefile": ["low", "T3"],
  "mk/governance.mk": ["low", "T3"],
  "db/migrations/0099_x.sql": ["low", "T3"],
  ".claude/hooks/x.sh": ["low", "T3"],
  ".pre-commit-config.yaml": ["low", "T3"],
  ".gitleaks.toml": ["low", "T3"],
  "AGENTS.md": ["low", "T1"],
  "CLAUDE.md": ["low", "T1"],
  ".mcp.json": ["low", "T2"],
  "eslint.config.mjs": ["low", "T2"],
  "tsconfig.json": ["low", "T2"],
  ".github/CODEOWNERS": ["low", "T2"],
  ".github/dependabot.yml": ["low", "T2"],
  // low by default on main already (default: low since PR 154)
  "_acceptance/config.yaml": ["low", "T2"],
  "PRODUCT-INVARIANTS.md": ["low", "T3"],
  "src/modules/identity/with-company.ts": ["low", "T3"],
  "src/app/page.tsx": ["low", "T2"],
  "package.json": ["low", "T2"],
  // the low list
  "wiki/log/x.md": ["low", "T1"],
  "docs/plan/x.md": ["low", "T1"],
  "tests/e2e/x.spec.ts": ["low", "T2"],
};

// AC-1: a change to test code on a copy of HEAD, and the tier it must get.
export const TEST_FILE = "src/modules/listings/edit-rules.test.ts";
export const TEST_CHANGES = { deleted: "medium", disabled: "medium", added: "low" };

// AC-1: an ontology action guarded for agents, then loosened (or left alone) on a copy.
export const ONTOLOGY_FILE = "ontology/entities/zz-measure.yaml";
export const GUARD_CHANGES = { loosened: "high", kept: "low" };

// AC-1: a dependency bot's update by semver level.
export const BOT_TIERS = { patch: "low", minor: "medium", major: "high" };

// AC-3: the owner of the rules of the game, and the globs the policy keeps high.
export const OWNER = "@phanlemanh";
export const HIGH = ["governance/**", ".claude/settings*", ".github/workflows/**"];

// AC-4: what the owner changed; every other key of the policy stays as on main.
export const CHANGED_KEYS = { "owners.medium": [[OWNER], []] };
export const SLUG = "autonomy-defaults";

// AC-5: the branch rule, and the words that keep medium and high.
export const RULESET = "repo-setup: protect default branch";
export const PROOF = "gate";
// Compared with AGENTS.md after every run of white space becomes one space.
export const KEPT_BY_WORD = "Do not merge a pull request yourself. A `low` one merges itself when the checks pass; any other merge is a person's decision.";
