// The matrix written before the measures: every value a measure checks lives here, once.
// Source: the v3.9.0 and v3.8.0 release notes («Kho tiêu thụ làm gì khi nhận») and _acceptance/nang-kit-3-9-0/evals.yaml.
// This round moves from v3.7.0 to v3.9.0 in one step and skips v3.8.0; the receiving steps of both releases apply.

export const SLUG = "nang-kit-3-9-0";

const URL = "https://github.com/phanlemanh/delivery-loop";
const REPO = "phanlemanh/delivery-loop";
const CORE = "plugins/acceptance-gate";

// The kit this round moves to: tag v3.9.0 (annotated tag 18f734b2), peeling to ed50752f. Read with git ls-remote
// 2026-12-16.
export const NEW_KIT = { url: URL, repo: REPO, tag: "v3.9.0", sha: "ed50752fd6acba3afdadc0122649b15c99055660", core: CORE };

// The kit main runs today: the session marketplace ref and KIT_TAG of the CI gate job (annotated tag 093d89db).
export const OLD_KIT = { url: URL, repo: REPO, tag: "v3.7.0", sha: "b80a7fe3caf7e447ed41e1fcf7c95d8a27031899", core: CORE };
// The release this round skips; its receiving steps still apply (copy layer, order of keys, the NM8 merge item).
export const SKIPPED_KIT = { url: URL, repo: REPO, tag: "v3.8.0", sha: "5c653064c0b02051ab89f3ba820b9fbab4951f77", core: CORE };

export const MARKETPLACE = "delivery-loop";
export const PLUGINS = ["acceptance-gate", "dispatch", "diagram-design", "feature-loop", "knowledge", "roadmap"];
// Plugin versions at v3.9.0: five plugins at 3.9.0, diagram-design did not change and stays 3.0.0.
export const PLUGIN_VERSIONS = {
  "acceptance-gate": "3.9.0",
  dispatch: "3.9.0",
  "diagram-design": "3.0.0",
  "feature-loop": "3.9.0",
  knowledge: "3.9.0",
  roadmap: "3.9.0",
};
export const KEPT_PLUGIN = "superpowers@claude-plugins-official";

// The one line of .claude/settings.json this branch changes.
export const SETTINGS_CHANGED = { from: '"ref": "v3.7.0"', to: '"ref": "v3.9.0"' };

// The one line of .github/workflows/ci.yml this round changes, through the kept patch (not applied by the machine:
// the owner applies it to .github/workflows/).
export const CI_CHANGED = { from: "KIT_TAG: v3.7.0", to: "KIT_TAG: v3.9.0" };
export const CI_PATCH = "_acceptance/nang-kit-3-9-0/ci-kit-tag.patch";

// kiem-ban-cai of the tag, run against a fetch of the kit that has the tag: the last line it must print.
// Read 2026-12-16 on a fetch of the real tag v3.9.0 (annotated 18f734b2, peeled ed50752f), with the claude CLI of
// this machine (found by kiem-ban-cai.mjs of this record when it is not on PATH).
export const KIEM_BAN_CAI = {
  script: "plugins/acceptance-gate/scripts/kiem-ban-cai.mjs",
  checks: 8,
  lastLine: "[kiem-ban-cai] TỔNG KẾT: ĐẠT 8/8 — v3.9.0 (ed50752f) cài đúng tag",
};

// AC-5: the files under plugins/ that differ between v3.7.0 and v3.9.0 (git diff --name-only), sorted. 35 files.
export const KIT_CHANGED = [
  "plugins/acceptance-gate/.claude-plugin/plugin.json",
  "plugins/acceptance-gate/lib/evidence-core.cjs",
  "plugins/acceptance-gate/lib/tep-lenh.cjs",
  "plugins/acceptance-gate/scripts/gate-card.js",
  "plugins/acceptance-gate/scripts/hop-thu/hinh-dang.mjs",
  "plugins/acceptance-gate/scripts/pre-merge-check.sh",
  "plugins/acceptance-gate/scripts/so-khoa.cjs",
  "plugins/acceptance-gate/skills/acceptance/references/eval-executors.md",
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
  "plugins/feature-loop/scripts/carry-plan.mjs",
  "plugins/feature-loop/scripts/lib/ghim-theo-phan-doi.mjs",
  "plugins/feature-loop/scripts/lib/lan-khoa.mjs",
  "plugins/feature-loop/scripts/repin-lane.mjs",
  "plugins/feature-loop/scripts/s4-args.mjs",
  "plugins/feature-loop/scripts/truoc-khi-day.mjs",
  "plugins/feature-loop/skills/feature-loop/SKILL.md",
  "plugins/feature-loop/workflows/acceptance-verify.js",
  "plugins/knowledge/.claude-plugin/plugin.json",
  "plugins/roadmap/.claude-plugin/plugin.json",
];

// The CI-layer files the notes tell consumers to re-copy (core-relative): two from 3.8.0 (scripts/so-khoa.cjs,
// scripts/hop-thu/hinh-dang.mjs) and three from 3.9.0 (lib/evidence-core.cjs, scripts/pre-merge-check.sh,
// scripts/so-khoa.cjs again) — four distinct files. All four changed between v3.7.0 and v3.9.0 and were already at
// v3.7.0; neither release adds a file to the copy list.
export const CI_LAYER_RECOPY = ["lib/evidence-core.cjs", "scripts/hop-thu/hinh-dang.mjs", "scripts/pre-merge-check.sh", "scripts/so-khoa.cjs"];
// Which release names which re-copy file, read from each release's «Lớp chép CI» line: each file must change inside
// that release's own window (v3.7.0..v3.8.0 for 3.8.0, v3.8.0..v3.9.0 for 3.9.0).
export const RECOPY_BY_RELEASE = {
  "v3.8.0": ["scripts/hop-thu/hinh-dang.mjs", "scripts/so-khoa.cjs"],
  "v3.9.0": ["lib/evidence-core.cjs", "scripts/pre-merge-check.sh", "scripts/so-khoa.cjs"],
};
// Where the copy list lives in the kit, and how many entries it has: 41 at v3.7.0, v3.8.0 and v3.9.0, the same list.
export const COPY_LIST = { file: "plugins/acceptance-gate/commands/acceptance-init.md", count: 41 };
// The core folders the CI gate (pre-merge-check.sh) and the kit executors of _acceptance/config.yaml run from.
export const CORE_RUN_DIRS = ["scripts/", "lib/"];
// The four kit executors of _acceptance/config.yaml, in file order.
export const KIT_EXECUTORS = ["script.product_map", "design.floor", "design.khuon", "design.ui_check"];

// AC-11: the keys this repo turns on in _acceptance/config.yaml, as so-khoa.cjs --kiem lists them «bật» and
// resolveConfigKey reads them true — three since 3.3.0 to 3.6.0, suites_after_evals of 3.5.0 (turned on 2026-12-09),
// pre_push_premerge of 3.7.0 (turned on 2026-12-10).
export const ON_KEYS = [
  "feature_loop.route_out_of_contract",
  "feature_loop.merge_on_signoff",
  "feature_loop.red_on_base",
  "feature_loop.suites_after_evals",
  "feature_loop.pre_push_premerge",
];
// AC-11: a key the repo sets to a value, not «bật»: repin_scope of 3.7.0, set to diff on 2026-12-11.
export const VALUE_KEYS = { "feature_loop.repin_scope": "diff" };
// AC-11: the ledger rows v3.9.0 adds over v3.7.0 — the config.yaml opt-in surface of 3.8.0 (suite_long_running) and
// 3.9.0 (tep_chu_ho_so, eval_blank_env, dev_server.login). This round turns none on: each reads «vắng — hành vi cũ».
// The dot-package keys of 3.8.0 (gop_tha_o_do_san, luoi_gop_nhanh) are not --kiem rows; E14 checks them.
export const NEW_OPT_IN_KEYS = [
  "dev_server.login",
  "feature_loop.eval_blank_env",
  "feature_loop.suite_long_running",
  "tep_chu_ho_so",
];
// AC-11: the opt-in keys of 3.6.0 and 3.5.0 the repo still leaves out.
export const KEPT_OPT_IN_KEYS = [
  "feature_loop.suites_from_ci",
  "feature_loop.suites_from_ci_workflow",
  "feature_loop.duong_nen_doc_lai",
  "feature_loop.suite_paths",
];
// AC-11: eval fields no evals.yaml declares — carry_inputs of 3.5.0 and chay_rieng of 3.9.0.
export const KEPT_OPT_IN_EVAL_FIELDS = ["carry_inputs", "chay_rieng"];
export const ABSENT_STATE = "vắng";
// The one reader of suites_from_ci that the S4 args, doc-ci.mjs, the gate card and the machine-clearing step share.
export const CI_READER = "scripts/doc-ci-trang-thai.cjs";
// Readers in feature-loop (kit-relative) and what they must read on this repo under both kits: the pre-push hook reads
// pre_push_premerge on; the re-pin lane reads repin_scope as diff, and under v3.9.0 reads eval_blank_env as no names.
export const PRE_PUSH_READER = "plugins/feature-loop/scripts/truoc-khi-day.mjs";
export const LANE_READER = "plugins/feature-loop/scripts/lib/lan-khoa.mjs";
// The reader of tep_chu_ho_so in the gate's core (lib/evidence-core.cjs of v3.9.0): no file named, none dropped.
export const TEP_CHU_READER = "tepChuKhoKhai";

// AC-11 (E14): the dot-package keys new in dispatch 3.8.0 (dieu-phoi.config.json), which every dot package of this repo
// leaves out: the 3.8.0 notes say turn the kit up first and these keys on after — dispatch 3.7.0 refuses them as unknown.
export const DOT_GLOB_DIR = "docs/plan";
export const DOT_FILE = "dieu-phoi.config.json";
export const DISPATCH_SHAPE = "plugins/dispatch/scripts/hinh-dang.mjs";
export const NEW_DOT_KEYS = ["gop_tha_o_do_san", "luoi_gop_nhanh"];
// AC-11 (E14): the whole-repo paths check of acceptance-gate 3.7.0 and the eval field that names an exception.
export const SCOPE_CHECK = "scripts/vung-phu-kho.cjs";
export const SCOPE_EXCEPTION_FIELD = "vung_toan_kho";

// AC-6 / AC-7: the gate and the gate cards of signed records run on the merge-base with origin/main, worked out when
// the measure runs. Counted 2026-12-16 on 83c53424: 178 records with a contract, all signed. gate-card.js changed
// between the tags: v3.9.0 draws two new blocks on the Evidence-gate card. «bang-dieu-kien» (conditions of a PASS)
// lists what a PASS still lacks and takes over the old line «N eval mang kết quả từ lượt trước»; «trong-hop-dong»
// lists in-contract findings still open, the change of default behaviour the 3.9.0 notes name. Rendered on 83c53424,
// 12 of 178 cards differ, each only by these blocks; every other card is byte-identical. The list below pins them:
// a card that differs and is not here, or differs outside its blocks, is red.
export const CARDS_ALLOWED_DIFF = {
  "bring-out-claude-design": ["trong-hop-dong"],
  "can-cho-khop-muon-du-an": ["bang-dieu-kien"],
  "clear-lint-warnings": ["bang-dieu-kien"],
  "dang-nhap-bao-thieu-ma-lan-sau": ["bang-dieu-kien"],
  "do-hydrate-khong-theo-tran": ["bang-dieu-kien"],
  "goi-y-nep-cho-trang-gan": ["bang-dieu-kien"],
  "ledger-checks-0412": ["bang-dieu-kien"],
  "lint-bo-qua-thu-muc-ngoai-git": ["trong-hop-dong"],
  "pin-reui-source": ["bang-dieu-kien"],
  "roadmap-merge-driver": ["trong-hop-dong"],
  "skills-guard-inline-code": ["bang-dieu-kien"],
  "sua-tin-rao-cat-gia-1024": ["bang-dieu-kien"],
};
// The v3.7.0 line that «bang-dieu-kien» takes over; only a card pinned with that block may lose it.
export const CARRY_LINE = /^<div class="flag fwarn">\d+ eval mang kết quả từ lượt trước — lượt này không chạy lại: [^<]*<\/div>\n/m;
export const SIGNED_STATES = ["signed-off", "machine-cleared"];
