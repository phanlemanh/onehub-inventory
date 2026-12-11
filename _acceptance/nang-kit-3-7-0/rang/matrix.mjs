// The matrix written before the measures: every value a measure checks lives here, once.
// Source: the v3.7.0 release notes («Kho tiêu thụ làm gì khi nhận») and _acceptance/nang-kit-3-7-0/evals.yaml.

export const SLUG = "nang-kit-3-7-0";

const URL = "https://github.com/phanlemanh/delivery-loop";
const REPO = "phanlemanh/delivery-loop";
const CORE = "plugins/acceptance-gate";

// The kit this round moves to: tag v3.7.0 (annotated tag 093d89db), peeling to b80a7fe3. Read with git ls-remote
// 2026-12-09.
export const NEW_KIT = { url: URL, repo: REPO, tag: "v3.7.0", sha: "b80a7fe3caf7e447ed41e1fcf7c95d8a27031899", core: CORE };

// The kit main runs today: the session marketplace ref and KIT_TAG of the CI gate job (annotated tag 81ec4f68).
export const OLD_KIT = { url: URL, repo: REPO, tag: "v3.6.0", sha: "d3c1dc912752d9b785448bf2210dac8996e68967", core: CORE };

export const MARKETPLACE = "delivery-loop";
export const PLUGINS = ["acceptance-gate", "dispatch", "diagram-design", "feature-loop", "knowledge", "roadmap"];
// Plugin versions at v3.7.0: five plugins at 3.7.0, diagram-design did not change and stays 3.0.0.
export const PLUGIN_VERSIONS = {
  "acceptance-gate": "3.7.0",
  dispatch: "3.7.0",
  "diagram-design": "3.0.0",
  "feature-loop": "3.7.0",
  knowledge: "3.7.0",
  roadmap: "3.7.0",
};
export const KEPT_PLUGIN = "superpowers@claude-plugins-official";

// The one line of .claude/settings.json this branch changes.
export const SETTINGS_CHANGED = { from: '"ref": "v3.6.0"', to: '"ref": "v3.7.0"' };

// The one line of .github/workflows/ci.yml this round changes, through the kept patch (not applied by the machine:
// the owner applies it to .github/workflows/).
export const CI_CHANGED = { from: "KIT_TAG: v3.6.0", to: "KIT_TAG: v3.7.0" };
export const CI_PATCH = "_acceptance/nang-kit-3-7-0/ci-kit-tag.patch";

// kiem-ban-cai of the tag, run against a fetch of the kit that has the tag: the last line it must print.
// Read 2026-12-09 on a fetch of the real tag v3.7.0 (annotated 093d89db, peeled b80a7fe3), with the claude CLI of
// this machine (found by kiem-ban-cai.mjs of this record when it is not on PATH).
export const KIEM_BAN_CAI = {
  script: "plugins/acceptance-gate/scripts/kiem-ban-cai.mjs",
  checks: 8,
  lastLine: "[kiem-ban-cai] TỔNG KẾT: ĐẠT 8/8 — v3.7.0 (b80a7fe3) cài đúng tag",
};

// AC-5: the files under plugins/ that differ between v3.6.0 and v3.7.0 (git diff --name-only), sorted.
export const KIT_CHANGED = [
  "plugins/acceptance-gate/.claude-plugin/plugin.json",
  "plugins/acceptance-gate/commands/acceptance-init.md",
  "plugins/acceptance-gate/scripts/hop-thu/hinh-dang.mjs",
  "plugins/acceptance-gate/scripts/so-khoa.cjs",
  "plugins/acceptance-gate/scripts/vung-phu-kho.cjs",
  "plugins/acceptance-gate/skills/acceptance/references/eval-executors.md",
  "plugins/dispatch/.claude-plugin/plugin.json",
  "plugins/dispatch/README.md",
  "plugins/dispatch/scripts/dieu-phoi.mjs",
  "plugins/dispatch/scripts/do-lan.mjs",
  "plugins/dispatch/scripts/dung-cay.mjs",
  "plugins/dispatch/scripts/ghi.mjs",
  "plugins/dispatch/scripts/giu-nhip.mjs",
  "plugins/dispatch/scripts/gop.mjs",
  "plugins/dispatch/scripts/hinh-dang.mjs",
  "plugins/dispatch/scripts/hook-chan-s4.mjs",
  "plugins/dispatch/scripts/lich.mjs",
  "plugins/dispatch/scripts/mau/LUAT.md",
  "plugins/dispatch/scripts/may-phu.mjs",
  "plugins/dispatch/scripts/may.mjs",
  "plugins/dispatch/scripts/phan-loai-s4.mjs",
  "plugins/dispatch/scripts/phat-lich.mjs",
  "plugins/dispatch/scripts/suc-khoe.mjs",
  "plugins/dispatch/scripts/tiep-tuc.mjs",
  "plugins/dispatch/scripts/uy-quyen.mjs",
  "plugins/dispatch/scripts/ve-sinh-ghim.mjs",
  "plugins/dispatch/scripts/yeu-cau.mjs",
  "plugins/feature-loop/.claude-plugin/plugin.json",
  "plugins/feature-loop/hooks/hooks.json",
  "plugins/feature-loop/scripts/lib/ghim-theo-phan-doi.mjs",
  "plugins/feature-loop/scripts/lib/lan-khoa.mjs",
  "plugins/feature-loop/scripts/pr-san-sang.mjs",
  "plugins/feature-loop/scripts/repin-lane.mjs",
  "plugins/feature-loop/scripts/s4-args.mjs",
  "plugins/feature-loop/scripts/truoc-khi-day.mjs",
  "plugins/feature-loop/workflows/acceptance-verify.js",
  "plugins/knowledge/.claude-plugin/plugin.json",
  "plugins/roadmap/.claude-plugin/plugin.json",
];

// The CI-layer files the 3.7.0 notes tell consumers to re-copy together (core-relative). Both changed, both were
// already at v3.6.0; 3.7.0 adds no file to the copy list.
export const CI_LAYER_RECOPY = ["scripts/hop-thu/hinh-dang.mjs", "scripts/so-khoa.cjs"];
// Where the copy list lives in the kit, and how many entries it has: 41 at v3.6.0 and the same 41 at v3.7.0.
export const COPY_LIST = { file: "plugins/acceptance-gate/commands/acceptance-init.md", count: 41 };
// The core folders the CI gate (pre-merge-check.sh) and the kit executors of _acceptance/config.yaml run from.
export const CORE_RUN_DIRS = ["scripts/", "lib/"];
// The four kit executors of _acceptance/config.yaml, in file order.
export const KIT_EXECUTORS = ["script.product_map", "design.floor", "design.khuon", "design.ui_check"];

// AC-11: the three keys this repo turns on, as so-khoa.cjs --kiem lists them.
export const ON_KEYS = ["feature_loop.route_out_of_contract", "feature_loop.merge_on_signoff", "feature_loop.red_on_base"];
// AC-11: the config.yaml opt-in surface new in 3.7.0 — two keys this round leaves out (the pre-merge net before each
// push, and the re-pin lane that re-runs only the evals whose paths meet the diff).
export const NEW_OPT_IN_KEYS = ["feature_loop.pre_push_premerge", "feature_loop.repin_scope"];
// AC-11: the opt-in keys of 3.6.0 and 3.5.0 the repo still leaves out, and the eval field of 3.5.0 no evals.yaml declares.
export const KEPT_OPT_IN_KEYS = [
  "feature_loop.suites_from_ci",
  "feature_loop.suites_from_ci_workflow",
  "feature_loop.suites_after_evals",
  "feature_loop.duong_nen_doc_lai",
  "feature_loop.suite_paths",
];
export const KEPT_OPT_IN_EVAL_FIELD = "carry_inputs";
export const ABSENT_STATE = "vắng";
// The one reader of suites_from_ci that the S4 args, doc-ci.mjs, the gate card and the machine-clearing step share.
export const CI_READER = "scripts/doc-ci-trang-thai.cjs";
// The readers of the two new keys in feature-loop v3.7.0 (kit-relative), and what they must read on this repo.
export const PRE_PUSH_READER = "plugins/feature-loop/scripts/truoc-khi-day.mjs";
export const REPIN_SCOPE_READER = "plugins/feature-loop/scripts/lib/lan-khoa.mjs";
export const REPIN_SCOPE_DEFAULT = "full";

// AC-11 (E14): the dot-package keys new in dispatch 3.7.0 (dieu-phoi.config.json), which every dot package of this repo
// leaves out. suc_khoe.ap_luc_can_so_do is read by scripts/suc-khoe.mjs of v3.7.0 but has no row in so-khoa.cjs and no
// shape check in hinh-dang.mjs, so only this list guards it.
export const DOT_GLOB_DIR = "docs/plan";
export const DOT_FILE = "dieu-phoi.config.json";
export const DISPATCH_SHAPE = "plugins/dispatch/scripts/hinh-dang.mjs";
export const NEW_DOT_KEYS = ["ghim_lai_chi_dau_hang_gop", "may_phu", "lan_db", "suc_khoe.ap_luc_can_so_do"];
// AC-11 (E14): the whole-repo paths check new in acceptance-gate 3.7.0 and the eval field that names an exception.
export const SCOPE_CHECK = "scripts/vung-phu-kho.cjs";
export const SCOPE_EXCEPTION_FIELD = "vung_toan_kho";

// AC-6 / AC-7: the gate and the gate cards of signed records run on the merge-base with origin/main, worked out when
// the measure runs. Counted 2026-12-09 on 4a94bd2e: 146 records with a contract, all signed (134 signed-off, 12
// machine-cleared). gate-card.js and pre-merge-check.sh did not change between the tags, so every card is expected
// byte-identical and there is no list of cards allowed to differ.
export const SIGNED_STATES = ["signed-off", "machine-cleared"];
