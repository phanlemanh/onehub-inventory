// The matrix written before the measures: every value a measure checks lives here, once.
// Source: docs/superpowers/specs/2026-12-04-nang-kit-3-5-0-design.md and _acceptance/nang-kit-3-5-0/evals.yaml.

export const SLUG = "nang-kit-3-5-0";

const URL = "https://github.com/phanlemanh/delivery-loop";
const REPO = "phanlemanh/delivery-loop";
const CORE = "plugins/acceptance-gate";

// The kit this round moves to: tag v3.5.0 (annotated tag 29bd68d6), peeling to the merge commit of milestone C
// (1d35cf2b, 2026-12-03). Read with git ls-remote 2026-12-04.
export const NEW_KIT = { url: URL, repo: REPO, tag: "v3.5.0", sha: "1d35cf2b0d55a280e3dd0d30f6decc4107bcd0e6", core: CORE };

// The kit main runs today: the session marketplace ref and KIT_TAG of the CI gate job.
export const OLD_KIT = { url: URL, repo: REPO, tag: "v3.4.0", sha: "a31a44a73bf2add1f880300d23cf5e99d6d4d93f", core: CORE };

export const MARKETPLACE = "delivery-loop";
export const PLUGINS = ["acceptance-gate", "dispatch", "diagram-design", "feature-loop", "knowledge", "roadmap"];
// Plugin versions at v3.5.0: five plugins at 3.5.0, diagram-design did not change and stays 3.0.0.
export const PLUGIN_VERSIONS = {
  "acceptance-gate": "3.5.0",
  dispatch: "3.5.0",
  "diagram-design": "3.0.0",
  "feature-loop": "3.5.0",
  knowledge: "3.5.0",
  roadmap: "3.5.0",
};
export const KEPT_PLUGIN = "superpowers@claude-plugins-official";

// The one line of .claude/settings.json this branch changes.
export const SETTINGS_CHANGED = { from: '"ref": "v3.4.0"', to: '"ref": "v3.5.0"' };

// The one line of .github/workflows/ci.yml this branch changes.
export const CI_CHANGED = { from: "KIT_TAG: v3.4.0", to: "KIT_TAG: v3.5.0" };
export const CI_PATCH = "_acceptance/nang-kit-3-5-0/ci-kit-tag.patch";

// kiem-ban-cai of the tag, run against a fetch of the kit that has the tag: the last line it must print.
// Read 2026-12-04 on a fetch of the real tag v3.5.0 (annotated 29bd68d6, peeled 1d35cf2b).
export const KIEM_BAN_CAI = {
  script: "plugins/acceptance-gate/scripts/kiem-ban-cai.mjs",
  checks: 8,
  lastLine: "[kiem-ban-cai] TỔNG KẾT: ĐẠT 8/8 — v3.5.0 (1d35cf2b) cài đúng tag",
};

// AC-5: the files under plugins/ that differ between v3.4.0 and v3.5.0 (git diff --name-only), sorted.
export const KIT_CHANGED = [
  "plugins/acceptance-gate/.claude-plugin/plugin.json",
  "plugins/acceptance-gate/commands/acceptance-card.md",
  "plugins/acceptance-gate/scripts/gate-card.js",
  "plugins/acceptance-gate/scripts/so-khoa.cjs",
  "plugins/acceptance-gate/skills/acceptance/references/duong-nen-template.md",
  "plugins/dispatch/.claude-plugin/plugin.json",
  "plugins/feature-loop/.claude-plugin/plugin.json",
  "plugins/feature-loop/scripts/carry-plan.mjs",
  "plugins/feature-loop/scripts/duong-nen.mjs",
  "plugins/feature-loop/scripts/s4-args.mjs",
  "plugins/feature-loop/skills/feature-loop/SKILL.md",
  "plugins/feature-loop/workflows/acceptance-verify.js",
  "plugins/knowledge/.claude-plugin/plugin.json",
  "plugins/roadmap/.claude-plugin/plugin.json",
];

// The CI-layer file the 3.5.0 notes tell consumers to re-copy (core-relative): it changed and already existed at v3.4.0.
export const CI_LAYER_RECOPY = ["scripts/so-khoa.cjs"];
// Where the copy list lives in the kit, and how many entries it has at v3.5.0 (unchanged from v3.4.0).
export const COPY_LIST = { file: "plugins/acceptance-gate/commands/acceptance-init.md", count: 40 };
// The core folders the CI gate (pre-merge-check.sh) and the kit executors of _acceptance/config.yaml run from.
export const CORE_RUN_DIRS = ["scripts/", "lib/"];
// The four kit executors of _acceptance/config.yaml, in file order.
export const KIT_EXECUTORS = ["script.product_map", "design.floor", "design.khuon", "design.ui_check"];

// AC-11: the three keys this repo turns on (new names since PR doi-ten-ba-khoa-kit), as so-khoa.cjs --kiem lists them.
export const ON_KEYS = ["feature_loop.route_out_of_contract", "feature_loop.merge_on_signoff", "feature_loop.red_on_base"];
// AC-11: the opt-in surfaces new in 3.5.0 — three keys this round leaves out, and the eval field no evals.yaml declares.
export const NEW_OPT_IN_KEYS = ["feature_loop.suites_after_evals", "feature_loop.duong_nen_doc_lai", "feature_loop.suite_paths"];
export const NEW_OPT_IN_EVAL_FIELD = "carry_inputs";
export const ABSENT_STATE = "vắng";

// AC-7: the gate cards of signed records are rendered on this fixed tree (origin/main when the contract was written).
export const FIXED_TREE = "890d1c3feabf374f9040544dcfcef0232928b92a";
export const SIGNED_STATES = ["signed-off", "machine-cleared"];
// AC-7: the signed records whose card gains the «Nền hạ tầng» block under v3.5.0 (NV2 of the kit: a verified or
// machine-cleared record whose duong-nen.md says nen: do or dang-do; measured 2026-12-04 on FIXED_TREE: 112 signed,
// 110 byte-identical, these 2 differ). Each may differ only by that block added once; no line of the v3.4.0 card may
// change or go.
export const NEN_BLOCK_HEAD = "Nền hạ tầng (máy kiểm trước khi vòng viết gì)";
export const NEN_STATES = ["verified", "machine-cleared"];
export const NEN_RED = ["do", "dang-do"];
export const CARD_NEN = ["do-hydrate-khong-theo-tran", "roadmap-merge-driver"];
