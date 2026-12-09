// The matrix written before the measures: every measure reads it, none repeats it.

// AC-1: tier of one path under the policy at HEAD (default: low, proof.check: "gate").
export const PATH_TIERS = {
  "src/app/page.tsx": "low",
  "src/modules/listings/edit-rules.ts": "low",
  "src/modules/identity/with-company.ts": "low", // T3 for the gate all the same (AC-4)
  "docs/plan/x.md": "low",
  "wiki/log/x.md": "low",
  "package.json": "low",
  "tools/autonomy.py": "high",
  "tools/x.py": "high",
  "governance/autonomy.yaml": "high",
  ".github/workflows/ci.yml": "high",
  ".github/CODEOWNERS": "high",
  "ontology/entities/listing.yaml": "high",
  "db/migrations/0099_x.sql": "high",
  ".claude/settings.json": "high",
  "AGENTS.md": "high",
};

// AC-1: a change to test code on a copy of HEAD, and the tier it must get.
// `file` is an existing test of the repository; `edit` is what the copy does to it.
export const TEST_FILE = "src/modules/listings/edit-rules.test.ts";
export const TEST_CHANGES = {
  deleted: "medium", // the file is removed
  disabled: "medium", // one `it(` becomes `it.skip(`
  added: "low", // a new test is appended, nothing removed (control)
};

// AC-1: a dependency bot's update by semver level.
export const BOT_TIERS = { patch: "low", minor: "medium", major: "high" };

// AC-2: the owner of the rules of the game.
export const OWNER = "@phanlemanh";

// AC-3: pull requests opened by dependabot that must carry a reported `gate`.
export const BOT_PRS = [150, 112];
export const PR = 154;

// AC-4: a signed T3 record already merged into main (PR #143) and its merge commit.
export const SIGNED_MERGE = "cbd19b5a";
export const SIGNED_SLUG = "vai-dang-nhap-khong-dat-lai";
export const KIT_TAG = "v3.3.0";
export const UNSIGNED_MESSAGE = "human_signoff is empty (Gate 2 pending)";

// AC-5: the branch rule and the checks it must require.
export const RULESET = "repo-setup: protect default branch";
export const REQUIRED = ["check", "secret-scan", "conventional-title", "conventional-commits", "gate"];

// AC-6: the two lines the owner changed, and the one line `make codeowners` removed.
export const POLICY_LINES = {
  removed: ["default: medium", '  check: ""'],
  added: ["default: low", '  check: "gate"'],
};
export const CODEOWNERS_REMOVED = ["*  @phanlemanh"];
export const SLUG = "autonomy-proof-gate";
