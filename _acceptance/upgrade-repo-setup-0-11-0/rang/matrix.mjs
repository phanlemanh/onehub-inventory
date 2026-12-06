// The matrix of upgrade-repo-setup-0-11-0, written before grading. Every measure reads it.
// The expected values come from the tag repo-setup-v0.11.0 (its CHANGELOG and apply.py), the pull
// request's description and main before the pull request, never from the measured tree itself.

export const REPO = "phanlemanh/onehub-inventory";
export const PR = 153;
// Where the branch left origin/main (the merge of PR 149), and the two commits of the upgrade.
export const BASE = "d6f095ec77e5292719417e26ef25ea2f303ab21e";
export const UPGRADE = "32de85616dc23660373e72ce640f6d5422ecdf37";
export const WIKI_LOG = "5f9cd6ff0aff17e4515a463cd8fcac54e3f352ce";
export const PLUGIN_REPO = "phanlemanh/repo-standards";
export const PLUGIN_TAG = "repo-setup-v0.11.0";
export const PLUGIN_COMMIT = "9bb5896f25471f71701c7b670126aab636484967";
export const OLD_VERSION = "0.10.3";
export const NEW_VERSION = "0.11.0";

// apply.py of the tag on the base, --dry-run: these lists, nothing dropped, nothing in conflict.
export const CREATED = [
  ".claude/skills/autonomy-change/SKILL.md", "governance/outside.toml", "mk/autonomy.mk", "mk/outside.mk", "ops/outside.toml",
  "tools/autonomy_card.py", "tools/github_check.py", "tools/ledgers_glossary.py", "tools/ontology_checks.py", "tools/outside.py",
  "tools/outside_ledger.py",
];
export const UPDATED = [
  ".claude/rules/ontology.md", ".claude/skills/ontology-add/SKILL.md", ".claude/skills/review-change/SKILL.md",
  ".github/pull_request_template.md", "mk/derived.mk", "ontology/README.md", "tools/autonomy.py", "tools/ci_inputs.py",
  "tools/github_setup.py", "tools/ledgers.py",
];
export const MERGED = ["README.md", "ontology/entities/_template.yaml", "tools/ontology_codegen.py"];
export const MARKED = [".claude/settings.json", "AGENTS.md", "governance/autonomy.yaml", "tools/ontology_actions.py", "tools/wiki_lint.py"];

// Kept as the repository has them (HEAD is the base byte for byte), with why:
export const KEPT = {
  ".claude/settings.json": "the 0.11.0 side drops the two Edit deny lines: taking it loosens the session's permissions",
  "AGENTS.md": "the owner's rules",
  "governance/autonomy.yaml": "governance/ is the owner's",
  "tools/ontology_actions.py": "0.11.0 reads scope (own/all) and states unlike the permission table of decision 0016",
  ".claude/rules/ontology.md": "describes the 0.11.0 model, not decision 0016",
  "ontology/README.md": "describes the 0.11.0 model, not decision 0016",
  "ontology/entities/_template.yaml": "describes the 0.11.0 model, not decision 0016",
  ".claude/skills/ontology-add/SKILL.md": "describes the 0.11.0 model, not decision 0016",
};
// Not laid: the 0.11.0 file the repository leaves to the owner (governance/ is the owner's). Its hash
// is left out of .repo-setup.json, so the next upgrade still lays it.
export const NOT_LAID = "governance/outside.toml";
// Merged by hand: both sides of the one marked block, the repository's then 0.11.0's.
export const HAND_MERGED = "tools/wiki_lint.py";
export const HAND_FUNCS = ["check_decision_numbers", "not_drawn"];
// Taken as the tag writes them on a copy of the base, byte for byte.
export const TAKEN = [...CREATED, ...UPDATED, ...MERGED].filter((f) => !(f in KEPT) && f !== NOT_LAID);
export const MANIFEST = ".repo-setup.json";
export const UPGRADE_FILES = [...TAKEN, HAND_MERGED, MANIFEST];
// In the PR but called by nothing (the repository's ontology_actions.py does not hand over to it).
export const UNCALLED = "tools/ontology_checks.py";

// HEAD, --dry-run: only NOT_LAID is created; `edited` is the base's plus these eleven.
export const EDITED_GAIN = [...Object.keys(KEPT), "README.md", "tools/ontology_codegen.py", HAND_MERGED];
export const REMOVED = [
  "src/greet.ts", "src/index.ts", "src/modules/loyalty/index.ts", "src/modules/sales/index.ts", "src/modules/sales/pricing.ts",
  "tests/greet.test.ts", "tests/modules.test.ts", "tsconfig.build.json",
];
// .repo-setup.json: every file at 0.11.0 but the 8 deleted samples, which keep 0.4.0.
export const NEW_COUNT = 101;

// The two deny lines that keeping .claude/settings.json keeps.
export const DENY_LINES = ['"Edit(./.github/workflows/**)"', '"Edit(./governance/**)"'];

// Besides the upgrade, the pull request may change only its wiki log entries and the files of this round.
export const DOSSIER = "_acceptance/upgrade-repo-setup-0-11-0/";
export const DESIGN_DOC = "docs/superpowers/specs/2026-12-01-upgrade-repo-setup-0-11-0-design.md";
export const WIKI_LOG_DIR = "wiki/log/";
// Paths the pull request must not touch: CI, the rules, the hook and its wiring, and the lines decision
// 0046 says an upgrade keeps.
export const UNTOUCHED = [
  ".github/workflows/", "governance/", ".claude/settings.json", "AGENTS.md", "CLAUDE.md", "PRODUCT-INVARIANTS.md",
  ".gitattributes", ".pre-commit-config.yaml", "tools/commit_msg.py", "_acceptance/config.yaml",
];
