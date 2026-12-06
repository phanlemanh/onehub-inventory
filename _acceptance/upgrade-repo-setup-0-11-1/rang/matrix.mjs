// The matrix of upgrade-repo-setup-0-11-1, written before grading. Every measure reads it.
// The expected values come from the tag repo-setup-v0.11.1 (its CHANGELOG, apply.py and
// tests/replay_tiers.py), the pull request's description and main before the pull request, never
// from the measured tree itself.

export const REPO = "phanlemanh/onehub-inventory";
export const PR = 189;
// Where the branch left origin/main (the merge of PR 139), and the commit of the upgrade.
export const BASE = "4aadcd3c9cef5fedff01351838028e3e5412ec57";
export const UPGRADE = "86f55e6368342365629de47e228c08848a023e5a";
export const PLUGIN_REPO = "phanlemanh/repo-standards";
export const PLUGIN_TAG = "repo-setup-v0.11.1";
export const PLUGIN_COMMIT = "8db52d5caa89f98a848629dc96902770cce053ba";
export const OLD_VERSION = "0.11.0";
export const NEW_VERSION = "0.11.1";

// apply.py of the tag on the base, --dry-run: these lists, nothing merged, dropped or in conflict.
export const CREATED = [".github/workflows/autonomy-gate.yml", "governance/outside.toml", "tools/sdlc_counterweights.py"];
export const UPDATED = [
  ".github/pull_request_template.md", "tools/autonomy.py", "tools/autonomy_card.py", "tools/github_setup.py",
  "tools/sdlc_jobs.py", "tools/sdlc_limits.py", "tools/sdlc_metrics.py", "tools/sdlc_pulls.py", "tools/sdlc_report.py",
];
export const MERGED = [];
export const MARKED = [".github/CODEOWNERS", "AGENTS.md", "governance/autonomy.yaml"];
// The files the repository removed and the tag does not make again (the 8 samples of 0.11.0, and
// the skill this repository took out on 2026-12-01).
export const REMOVED = [
  ".claude/skills/autonomy-change/SKILL.md", "src/greet.ts", "src/index.ts", "src/modules/loyalty/index.ts",
  "src/modules/sales/index.ts", "src/modules/sales/pricing.ts", "tests/greet.test.ts", "tests/modules.test.ts",
  "tsconfig.build.json",
];
// Taken as the tag writes them on a copy of the base, byte for byte.
export const TAKEN = [...CREATED, ...UPDATED];
export const MANIFEST = ".repo-setup.json";
export const UPGRADE_FILES = [...TAKEN, ...MARKED, MANIFEST];
// HEAD, --dry-run: `edited` is the base's plus these two (the policy, and AGENTS.md as resolved).
export const EDITED_GAIN = ["AGENTS.md", "governance/autonomy.yaml"];

// The three marked files take the 0.11.1 side of every marked block (the owner's choice,
// 2026-12-05). AGENTS.md then takes these edits of that side, in order, each found exactly once:
//   - the sentence pointing to a skill this repository removed (the upgrade commit);
//   - the heading of the repository's own section that the marked block swallowed (Hỏi-1).
export const SKILL_SENTENCE = [
  "  it. To change who decides a merge (`governance/autonomy.yaml`), follow\n  `.claude/skills/autonomy-change/SKILL.md`.\n",
  "  it.\n",
];
export const HEADING = "## Infrastructure standing permission";
export const HEADING_RESTORED = true;
export const HEADING_EDIT = [
  "- Never loosen an `agent:` setting in `ontology/` on your own.\n\nThe owner approved this standing permission",
  `- Never loosen an \`agent:\` setting in \`ontology/\` on your own.\n\n${HEADING}\n\nThe owner approved this standing permission`,
];
export const AGENTS_EDITS = HEADING_RESTORED ? [SKILL_SENTENCE, HEADING_EDIT] : [SKILL_SENTENCE];
// Lines of the repository's side of the AGENTS.md block that the 0.11.1 side may drop: the owner chose
// that side. Every other line of the repository's side must still be in HEAD's AGENTS.md.
export const AGENTS_DROPPED = [
  "- Do not edit `governance/`: humans own it. A change to `.github/workflows/` goes in a pull request that a code owner",
  "  merges.",
];
export const GONE_SKILL = ".claude/skills/autonomy-change/";

// AC-4: tests/replay_tiers.py of the tag over the merges of main in this window, three ways.
export const REPLAY = { since: "2026-11-10 00:00:00", until: "2026-12-04 00:00:00", merges: 150 };
export const REPLAY_WAYS = {
  before: { policy: "base", tools: "base", high: 27, medium: 63 },
  "policy kept": { policy: "base", tools: "head", high: 27, medium: 1 },
  "this pull request": { policy: "head", tools: "head", high: 24, medium: 0 },
};

// AC-5: the tier HEAD's tools/autonomy.py gives each change under HEAD's policy, one commit each on a
// copy of HEAD. `edit` is applied to the file's text (or makes the file).
export const TIER_CASES = [
  { name: "the policy", file: "governance/autonomy.yaml", tier: "high" },
  { name: "the agents' rules", file: "AGENTS.md", tier: "high" },
  { name: "the session's settings", file: ".claude/settings.json", tier: "high", json: true },
  { name: "the autonomy gate", file: ".github/workflows/autonomy-gate.yml", tier: "high" },
  { name: "the tier tool", file: "tools/autonomy.py", tier: "high" },
  { name: "CODEOWNERS", file: ".github/CODEOWNERS", tier: "high" },
  { name: "a CI job removed", file: ".github/workflows/ci.yml", tier: "high", cut: ["  e2e-db:\n", "  # The one check that stands"] },
  { name: "a CI job added", file: ".github/workflows/ci.yml", tier: "low", replace: ["  gate:\n", "  extra:\n    runs-on: ubuntu-latest\n    steps:\n      - run: echo extra\n\n  gate:\n"] },
  // The pin is whatever ci.yml holds today (main moves it: v3.5.0 when the round was written, v3.6.0 after #192);
  // the case moves its minor up by one.
  { name: "the kit pin moved up", file: ".github/workflows/ci.yml", tier: "low", bump: /KIT_TAG: v(\d+)\.(\d+)\.\d+/g },
  { name: "a migration", file: "db/migrations/9999_example.sql", tier: "low", make: "select 1;\n" },
  { name: "product code", file: "src/modules/listings/index.ts", tier: "low" },
  { name: "the docs", file: "docs/van-hanh/README.md", tier: "low" },
  { name: "a skill", file: ".claude/skills/verify/SKILL.md", tier: "low" },
];

// AC-6: with the PR, these paths still need a signed dossier before merge (the gate, pre-merge-check
// of the kit CI pins), and a docs change does not.
export const GATED = ["db/migrations/9999_example.sql", "src/modules/identity/index.ts", "src/modules/sharing/index.ts"];
export const NOT_GATED = "docs/van-hanh/README.md";
export const GATE_MESSAGE = "T3 paths (t3_paths) changed but the PR carries NO _acceptance/<slug>/ artifacts";

// AC-7: besides the upgrade commit, the pull request may change only these.
export const DOSSIER = "_acceptance/upgrade-repo-setup-0-11-1/";
export const DESIGN_DOC = "docs/superpowers/specs/2026-12-05-upgrade-repo-setup-0-11-1-design.md";
export const WIKI_LOG_DIR = "wiki/log/";
// The one file the round may change beyond the upgrade commit, for Hỏi-1: AGENTS.md, one heading line. Measured
// against the base's AGENTS.md with the upgrade commit's own change to it applied, so what main changes in the
// file after the branch left it (#194 rewrote invariant 2) is main's, not the pull request's.
export const FIX_FILE = "AGENTS.md";
// Paths the pull request must not touch: the CI that runs the gate, the gate's config, the session's
// settings, the hook and its wiring, the product rules, and the lines decision 0046 keeps.
export const UNTOUCHED = [
  ".github/workflows/ci.yml", ".github/workflows/deploy.yml", ".github/workflows/release.yml",
  ".github/workflows/security.yml", ".claude/settings.json", ".claude/hooks/", "CLAUDE.md", "PRODUCT-INVARIANTS.md",
  ".gitattributes", ".pre-commit-config.yaml", "tools/commit_msg.py", "_acceptance/config.yaml",
];

// AC-9: the run of the new workflow on this pull request.
export const WORKFLOW_NAME = "Autonomy gate";
export const HOLD_STEP = "Hold a change that is no longer low (an earlier push may have turned auto-merge on)";
// The tier GitHub gives #189: by the rules of the base branch (the workflow loads them from there).
export const WANT_TIER = "high";

// AC-7: the round records itself in exactly one new wiki log entry that names the pull request.
export const WIKI_LOG_MENTION = "#189";

// AC-3: the standing permission keeps forbidding the machine to edit governance/ on its own (Hỏi-2).
export const NEVER_GOVERNANCE = "- merge a change to `.github/workflows/`, or edit `governance/`;";
