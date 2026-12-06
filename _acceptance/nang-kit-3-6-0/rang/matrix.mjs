// The matrix written before the measures: every value a measure checks lives here, once.
// Source: docs/superpowers/specs/2026-12-06-nang-kit-3-6-0-design.md and _acceptance/nang-kit-3-6-0/evals.yaml.

export const SLUG = "nang-kit-3-6-0";

const URL = "https://github.com/phanlemanh/delivery-loop";
const REPO = "phanlemanh/delivery-loop";
const CORE = "plugins/acceptance-gate";

// The kit this round moves to: tag v3.6.0 (annotated tag 81ec4f68), peeling to the merge commit of milestone D
// (d3c1dc91, 2026-12-06). Read with git ls-remote 2026-12-06.
export const NEW_KIT = { url: URL, repo: REPO, tag: "v3.6.0", sha: "d3c1dc912752d9b785448bf2210dac8996e68967", core: CORE };

// The kit main runs today: the session marketplace ref and KIT_TAG of the CI gate job (annotated tag 29bd68d6).
export const OLD_KIT = { url: URL, repo: REPO, tag: "v3.5.0", sha: "1d35cf2b0d55a280e3dd0d30f6decc4107bcd0e6", core: CORE };

export const MARKETPLACE = "delivery-loop";
export const PLUGINS = ["acceptance-gate", "dispatch", "diagram-design", "feature-loop", "knowledge", "roadmap"];
// Plugin versions at v3.6.0: five plugins at 3.6.0, diagram-design did not change and stays 3.0.0.
export const PLUGIN_VERSIONS = {
  "acceptance-gate": "3.6.0",
  dispatch: "3.6.0",
  "diagram-design": "3.0.0",
  "feature-loop": "3.6.0",
  knowledge: "3.6.0",
  roadmap: "3.6.0",
};
export const KEPT_PLUGIN = "superpowers@claude-plugins-official";

// The one line of .claude/settings.json this branch changes.
export const SETTINGS_CHANGED = { from: '"ref": "v3.5.0"', to: '"ref": "v3.6.0"' };

// The one line of .github/workflows/ci.yml this branch changes.
export const CI_CHANGED = { from: "KIT_TAG: v3.5.0", to: "KIT_TAG: v3.6.0" };
export const CI_PATCH = "_acceptance/nang-kit-3-6-0/ci-kit-tag.patch";

// kiem-ban-cai of the tag, run against a fetch of the kit that has the tag: the last line it must print.
// Read 2026-12-06 on a fetch of the real tag v3.6.0 (annotated 81ec4f68, peeled d3c1dc91).
export const KIEM_BAN_CAI = {
  script: "plugins/acceptance-gate/scripts/kiem-ban-cai.mjs",
  checks: 8,
  lastLine: "[kiem-ban-cai] TỔNG KẾT: ĐẠT 8/8 — v3.6.0 (d3c1dc91) cài đúng tag",
};

// AC-5: the files under plugins/ that differ between v3.5.0 and v3.6.0 (git diff --name-only), sorted.
export const KIT_CHANGED = [
  "plugins/acceptance-gate/.claude-plugin/plugin.json",
  "plugins/acceptance-gate/commands/acceptance-init.md",
  "plugins/acceptance-gate/scripts/doc-ci-trang-thai.cjs",
  "plugins/acceptance-gate/scripts/gate-card.js",
  "plugins/acceptance-gate/scripts/khong-can-nguoi.mjs",
  "plugins/acceptance-gate/scripts/so-khoa.cjs",
  "plugins/dispatch/.claude-plugin/plugin.json",
  "plugins/feature-loop/.claude-plugin/plugin.json",
  "plugins/feature-loop/scripts/doc-ci.mjs",
  "plugins/feature-loop/scripts/pr-san-sang.mjs",
  "plugins/feature-loop/scripts/s4-args.mjs",
  "plugins/feature-loop/skills/feature-loop/SKILL.md",
  "plugins/feature-loop/workflows/acceptance-verify.js",
  "plugins/knowledge/.claude-plugin/plugin.json",
  "plugins/roadmap/.claude-plugin/plugin.json",
];

// The CI-layer files the 3.6.0 notes tell consumers to re-copy together (core-relative). Two changed and already
// existed at v3.5.0; one is new in v3.6.0 (khong-can-nguoi.mjs loads it with no condition).
export const CI_LAYER_RECOPY = ["scripts/doc-ci-trang-thai.cjs", "scripts/khong-can-nguoi.mjs", "scripts/so-khoa.cjs"];
export const CI_LAYER_NEW = ["scripts/doc-ci-trang-thai.cjs"];
// Where the copy list lives in the kit, and how many entries it has at v3.6.0: the 40 of v3.5.0 plus CI_LAYER_NEW.
export const COPY_LIST = { file: "plugins/acceptance-gate/commands/acceptance-init.md", count: 41, oldCount: 40 };
// The core folders the CI gate (pre-merge-check.sh) and the kit executors of _acceptance/config.yaml run from.
export const CORE_RUN_DIRS = ["scripts/", "lib/"];
// The four kit executors of _acceptance/config.yaml, in file order.
export const KIT_EXECUTORS = ["script.product_map", "design.floor", "design.khuon", "design.ui_check"];

// AC-11: the three keys this repo turns on, as so-khoa.cjs --kiem lists them.
export const ON_KEYS = ["feature_loop.route_out_of_contract", "feature_loop.merge_on_signoff", "feature_loop.red_on_base"];
// AC-11: the opt-in surface new in 3.6.0 — two keys this round leaves out (the tests read from CI, and the workflow
// whose runs are read).
export const NEW_OPT_IN_KEYS = ["feature_loop.suites_from_ci", "feature_loop.suites_from_ci_workflow"];
// AC-11: the opt-in surfaces of 3.5.0 the repo still leaves out — three keys, and the eval field no evals.yaml declares.
export const KEPT_OPT_IN_KEYS = ["feature_loop.suites_after_evals", "feature_loop.duong_nen_doc_lai", "feature_loop.suite_paths"];
export const KEPT_OPT_IN_EVAL_FIELD = "carry_inputs";
export const ABSENT_STATE = "vắng";
// The one reader of suites_from_ci that the S4 args, doc-ci.mjs, the gate card and the machine-clearing step share.
export const CI_READER = "scripts/doc-ci-trang-thai.cjs";

// AC-7: the gate cards of signed records are rendered on the merge-base with origin/main, worked out when the measure
// runs. Measured 2026-12-06 on 9142054e: 123 records with a contract, all signed (111 signed-off, 12 machine-cleared);
// every card is byte-identical between the two kits, so there is no list of cards allowed to differ.
export const SIGNED_STATES = ["signed-off", "machine-cleared"];
