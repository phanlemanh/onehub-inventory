// The matrix written before the measures: every value a measure checks lives here, once.
// Source: the v3.8.0 release notes («Kho tiêu thụ làm gì khi nhận», CHANGELOG.md of the kit) and
// _acceptance/nang-kit-3-8-0/evals.yaml.

export const SLUG = "nang-kit-3-8-0";

const URL = "https://github.com/phanlemanh/delivery-loop";
const REPO = "phanlemanh/delivery-loop";
const CORE = "plugins/acceptance-gate";

// The kit this round moves to: tag v3.8.0, set on the merge commit of the release PR phanlemanh/delivery-loop#137
// (5c653064, merged 2026-12-13 05:46 UTC). Read with git ls-remote once the tag exists.
export const NEW_KIT = { url: URL, repo: REPO, tag: "v3.8.0", sha: "5c653064c0b02051ab89f3ba820b9fbab4951f77", core: CORE };

// The kit main runs today: the session marketplace ref and KIT_TAG of the CI gate job (annotated tag 093d89db).
export const OLD_KIT = { url: URL, repo: REPO, tag: "v3.7.0", sha: "b80a7fe3caf7e447ed41e1fcf7c95d8a27031899", core: CORE };

export const MARKETPLACE = "delivery-loop";
export const PLUGINS = ["acceptance-gate", "dispatch", "diagram-design", "feature-loop", "knowledge", "roadmap"];
// Plugin versions at v3.8.0: five plugins at 3.8.0 (roadmap and knowledge only change the number), diagram-design did
// not change and stays 3.0.0.
export const PLUGIN_VERSIONS = {
  "acceptance-gate": "3.8.0",
  dispatch: "3.8.0",
  "diagram-design": "3.0.0",
  "feature-loop": "3.8.0",
  knowledge: "3.8.0",
  roadmap: "3.8.0",
};
export const KEPT_PLUGIN = "superpowers@claude-plugins-official";

// The one line of .claude/settings.json this branch changes.
export const SETTINGS_CHANGED = { from: '"ref": "v3.7.0"', to: '"ref": "v3.8.0"' };

// The one line of .github/workflows/ci.yml this round changes, through the kept patch (the machine cannot edit
// .github/workflows/: the owner applies it).
export const CI_CHANGED = { from: "KIT_TAG: v3.7.0", to: "KIT_TAG: v3.8.0" };
export const CI_PATCH = "_acceptance/nang-kit-3-8-0/ci-kit-tag.patch";

// kiem-ban-cai of the tag in its isolated mode (--ref: installs the tag's tree into a temp CLAUDE_CONFIG_DIR, never
// the real one), run against a fetch of the kit that has the tag: the last line it must print. The --may mode reads
// this machine's install ledger and can only pass once a session has installed v3.8.0, after the merge.
export const KIEM_BAN_CAI = {
  script: "plugins/acceptance-gate/scripts/kiem-ban-cai.mjs",
  checks: 8,
  lastLine: "[kiem-ban-cai] TỔNG KẾT: ĐẠT 8/8 — v3.8.0 (5c653064) cài đúng tag",
};

// AC-5: the files under plugins/ that differ between v3.7.0 and v3.8.0 (git diff --name-only), sorted.
export const KIT_CHANGED = [
  "plugins/acceptance-gate/.claude-plugin/plugin.json",
  "plugins/acceptance-gate/scripts/hop-thu/hinh-dang.mjs",
  "plugins/acceptance-gate/scripts/so-khoa.cjs",
  "plugins/dispatch/.claude-plugin/plugin.json",
  "plugins/dispatch/README.md",
  "plugins/dispatch/commands/open.md",
  "plugins/dispatch/commands/resume.md",
  "plugins/dispatch/scripts/chan-doan.mjs",
  "plugins/dispatch/scripts/chuyen-gop.mjs",
  "plugins/dispatch/scripts/do-gop.mjs",
  "plugins/dispatch/scripts/giu-nhip.mjs",
  "plugins/dispatch/scripts/gop.mjs",
  "plugins/dispatch/scripts/hinh-dang.mjs",
  "plugins/dispatch/scripts/lich.mjs",
  "plugins/dispatch/scripts/mau/LUAT.md",
  "plugins/dispatch/scripts/may-phu.mjs",
  "plugins/dispatch/scripts/may.mjs",
  "plugins/dispatch/scripts/phat-lich.mjs",
  "plugins/dispatch/scripts/the.mjs",
  "plugins/feature-loop/.claude-plugin/plugin.json",
  "plugins/feature-loop/scripts/s4-args.mjs",
  "plugins/feature-loop/workflows/acceptance-verify.js",
  "plugins/knowledge/.claude-plugin/plugin.json",
  "plugins/roadmap/.claude-plugin/plugin.json",
];

// The CI-layer files the 3.8.0 notes tell consumers to re-copy (core-relative). Both changed, both were already at
// v3.7.0; 3.8.0 adds no file to the copy list.
export const CI_LAYER_RECOPY = ["scripts/hop-thu/hinh-dang.mjs", "scripts/so-khoa.cjs"];
// Where the copy list lives in the kit, and how many entries it has: 41 at v3.7.0 and the same 41 at v3.8.0.
export const COPY_LIST = { file: "plugins/acceptance-gate/commands/acceptance-init.md", count: 41 };
// The core folders the CI gate (pre-merge-check.sh) and the kit executors of _acceptance/config.yaml run from.
export const CORE_RUN_DIRS = ["scripts/", "lib/"];
// The four kit executors of _acceptance/config.yaml, in file order.
export const KIT_EXECUTORS = ["script.product_map", "design.floor", "design.khuon", "design.ui_check"];

// AC-11: the boolean keys this repo turns on, as so-khoa.cjs --kiem lists them («bật»). Since 3.7.0 the repo also
// turned on pre_push_premerge (2026-12-10) and suites_after_evals (2026-12-09).
export const ON_KEYS = [
  "feature_loop.route_out_of_contract",
  "feature_loop.merge_on_signoff",
  "feature_loop.red_on_base",
  "feature_loop.suites_after_evals",
  "feature_loop.pre_push_premerge",
];
// AC-11: keys the repo sets to a value, with the value the ledger prints under both kits.
export const VALUED_KEYS = { "feature_loop.repin_scope": "diff", "feature_loop.repin_retry": "1" };
// AC-11: the config.yaml opt-in key new in 3.8.0 (NM11), which this round leaves out.
export const NEW_OPT_IN_KEYS = ["feature_loop.suite_long_running"];
// AC-11: the opt-in keys of 3.6.0 and 3.5.0 the repo still leaves out, and the eval field of 3.5.0 no evals.yaml declares.
export const KEPT_OPT_IN_KEYS = [
  "feature_loop.suites_from_ci",
  "feature_loop.suites_from_ci_workflow",
  "feature_loop.duong_nen_doc_lai",
  "feature_loop.suite_paths",
];
export const KEPT_OPT_IN_EVAL_FIELD = "carry_inputs";
export const ABSENT_STATE = "vắng";
// The one reader of suites_from_ci that the S4 args, doc-ci.mjs, the gate card and the machine-clearing step share.
export const CI_READER = "scripts/doc-ci-trang-thai.cjs";
// The readers of two keys the repo turned on in 3.7.0 (kit-relative), and what they must read under both kits.
export const PRE_PUSH_READER = "plugins/feature-loop/scripts/truoc-khi-day.mjs";
export const REPIN_SCOPE_READER = "plugins/feature-loop/scripts/lib/lan-khoa.mjs";
export const REPIN_SCOPE_ON = "diff";
// The reader of suite_long_running in feature-loop v3.8.0 (kit-relative): s4-args.mjs reads it with resolveConfigList.
export const LONG_RUNNING_READER = "plugins/feature-loop/scripts/s4-args.mjs";

// AC-11 (E14): the dot-package keys new in dispatch 3.8.0 (dieu-phoi.config.json, NM7), which every dot package of this
// repo leaves out: dispatch 3.7.0 refuses both as «khoá lạ», so a package that declared them would not open.
export const DOT_GLOB_DIR = "docs/plan";
export const DOT_FILE = "dieu-phoi.config.json";
export const DISPATCH_SHAPE = "plugins/dispatch/scripts/hinh-dang.mjs";
export const NEW_DOT_KEYS = ["gop_tha_o_do_san", "luoi_gop_nhanh"];
// AC-11 (E14): the whole-repo paths check of acceptance-gate (since 3.7.0) and the eval field that names an exception.
export const SCOPE_CHECK = "scripts/vung-phu-kho.cjs";
export const SCOPE_EXCEPTION_FIELD = "vung_toan_kho";

// AC-6 / AC-7: the gate and the gate cards of signed records run on the merge-base with origin/main, worked out when
// the measure runs. gate-card.js and pre-merge-check.sh did not change between the tags, so every card is expected
// byte-identical and there is no list of cards allowed to differ.
export const SIGNED_STATES = ["signed-off", "machine-cleared"];
