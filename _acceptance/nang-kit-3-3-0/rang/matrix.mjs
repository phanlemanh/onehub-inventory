// The matrix written before the measures: every value a measure checks lives here, once.
// Source: docs/superpowers/specs/2026-11-29-nang-kit-3-3-0-design.md and _acceptance/nang-kit-3-3-0/evals.yaml.

export const SLUG = "nang-kit-3-3-0";

const URL = "https://github.com/phanlemanh/delivery-loop";
const REPO = "phanlemanh/delivery-loop";
const CORE = "plugins/acceptance-gate";

// The kit this round moves to: tag v3.3.0 (annotated tag 5f8ab92e), peeled to the merge commit of milestone PR #60.
export const NEW_KIT = { url: URL, repo: REPO, tag: "v3.3.0", sha: "c3db0a5c48cdd3f610dc72f0a33269c3d0f66e39", core: CORE };

// The kit main runs today: the session marketplace ref and KIT_TAG of the CI gate job.
export const OLD_KIT = { url: URL, repo: REPO, tag: "v3.1.1", sha: "1193bc2203a47f7a5664999bd9b1259595baa1e3", core: CORE };

// The milestone between them, read only to say which core lib files changed in 3.3.0 itself.
export const MID_KIT = { url: URL, repo: REPO, tag: "v3.2.0", sha: "c3ecef50ae97333db4f2375304869371d5987b5c", core: CORE };

export const MARKETPLACE = "delivery-loop";
export const PLUGINS = ["acceptance-gate", "dispatch", "diagram-design", "feature-loop", "knowledge", "roadmap"];
// Plugin versions at v3.3.0: five plugins at 3.3.0, diagram-design did not change and stays 3.0.0.
export const PLUGIN_VERSIONS = {
  "acceptance-gate": "3.3.0",
  dispatch: "3.3.0",
  "diagram-design": "3.0.0",
  "feature-loop": "3.3.0",
  knowledge: "3.3.0",
  roadmap: "3.3.0",
};
export const KEPT_PLUGIN = "superpowers@claude-plugins-official";

// The one line of .claude/settings.json this branch changes.
export const SETTINGS_CHANGED = { from: '"ref": "v3.1.1"', to: '"ref": "v3.3.0"' };

// The one line of .github/workflows/ci.yml this branch changes, and the patch kept in the record.
export const CI_CHANGED = { from: "KIT_TAG: v3.1.1", to: "KIT_TAG: v3.3.0" };
export const CI_PATCH = "_acceptance/nang-kit-3-3-0/ci-kit-tag.patch";

// kiem-ban-cai of the tag, run against a fetch of the kit that has the tag: the last line it must print (8 checks,
// measured 2026-11-29 on a fetch at c3db0a5c).
export const KIEM_BAN_CAI = {
  script: "plugins/acceptance-gate/scripts/kiem-ban-cai.mjs",
  checks: 8,
  lastLine: "[kiem-ban-cai] TỔNG KẾT: ĐẠT 8/8 — v3.3.0 (c3db0a5c) cài đúng tag",
};

// AC-5: the files under plugins/ that differ between v3.1.1 and v3.3.0 (git diff --name-only), sorted.
export const KIT_CHANGED = [
  "plugins/acceptance-gate/.claude-plugin/plugin.json",
  "plugins/acceptance-gate/commands/acceptance-card.md",
  "plugins/acceptance-gate/lib/bang-dieu-kien.cjs",
  "plugins/acceptance-gate/lib/doc-tep.cjs",
  "plugins/acceptance-gate/lib/evidence-core.cjs",
  "plugins/acceptance-gate/lib/out-of-contract.cjs",
  "plugins/acceptance-gate/lib/tep-lenh.cjs",
  "plugins/acceptance-gate/lib/workspace-record.cjs",
  "plugins/acceptance-gate/scripts/dinh-tuyen-may.cjs",
  "plugins/acceptance-gate/scripts/gate-card.js",
  "plugins/acceptance-gate/scripts/so-man.cjs",
  "plugins/acceptance-gate/skills/acceptance/references/eval-executors.md",
  "plugins/acceptance-gate/skills/acceptance/references/ux-spec-template.md",
  "plugins/dispatch/.claude-plugin/plugin.json",
  "plugins/dispatch/README.md",
  "plugins/dispatch/commands/close.md",
  "plugins/dispatch/commands/open.md",
  "plugins/dispatch/commands/resume.md",
  "plugins/dispatch/scripts/ban-giao.mjs",
  "plugins/dispatch/scripts/dem.mjs",
  "plugins/dispatch/scripts/dieu-phoi.mjs",
  "plugins/dispatch/scripts/doi-soat.mjs",
  "plugins/dispatch/scripts/ghi.mjs",
  "plugins/dispatch/scripts/gop.mjs",
  "plugins/dispatch/scripts/lich.mjs",
  "plugins/dispatch/scripts/mau/LUAT.md",
  "plugins/dispatch/scripts/muc-day.mjs",
  "plugins/dispatch/scripts/phat-lich.mjs",
  "plugins/dispatch/scripts/the.mjs",
  "plugins/dispatch/scripts/thu-tu-gop.mjs",
  "plugins/dispatch/scripts/tiep-tuc.mjs",
  "plugins/dispatch/scripts/uy-quyen.mjs",
  "plugins/feature-loop/.claude-plugin/plugin.json",
  "plugins/feature-loop/scripts/lib/vat-doi-sau-pin.mjs",
  "plugins/feature-loop/scripts/pr-san-sang.mjs",
  "plugins/feature-loop/scripts/repin-lane.mjs",
  "plugins/feature-loop/scripts/s4-args.mjs",
  "plugins/feature-loop/skills/feature-loop/SKILL.md",
  "plugins/feature-loop/workflows/acceptance-verify.js",
  "plugins/knowledge/.claude-plugin/plugin.json",
  "plugins/roadmap/.claude-plugin/plugin.json",
];

// The three CI-layer files the 3.3.0 release notes tell consumers to re-copy; each changed between v3.2.0 and v3.3.0.
export const CI_LAYER_RECOPY = ["lib/evidence-core.cjs", "lib/out-of-contract.cjs", "lib/workspace-record.cjs"];
// Where the copy list lives in the kit, and how many entries it has at v3.3.0.
export const COPY_LIST = { file: "plugins/acceptance-gate/commands/acceptance-init.md", count: 39 };
// The core folders the CI gate (pre-merge-check.sh) and the kit executors of _acceptance/config.yaml run from.
export const CORE_RUN_DIRS = ["scripts/", "lib/"];
// The four kit executors of _acceptance/config.yaml, in file order.
export const KIT_EXECUTORS = ["script.product_map", "design.floor", "design.khuon", "design.ui_check"];

// AC-7: the gate cards of signed records are rendered on this fixed tree (origin/main when the contract was written).
export const FIXED_TREE = "7e620f0bd5ce81c706f2a3f573974ed0f473f2c8";
export const SIGNED_STATES = ["signed-off", "machine-cleared"];
// The one signed record whose card changes under 3.3.0 (Hỏi-9), and the only text lines allowed to change, verbatim
// (read 2026-11-30 from the two real cards at 7e620f0b): the count line of kit v3.1.1 becomes the count line of
// v3.3.0, and the carried-evals line is added once. Every byte of the three lines is pinned, tails included.
export const CARD_EXCEPTION = {
  slug: "english-query-words",
  countOld: "5/17 phép kiểm máy đạt · 12 CHƯA đạt — xem lại trước khi ký.",
  countNew:
    "17/17 phép kiểm máy đều đạt · 2 thật sự mới (chạy code cũ là hỏng → đúng là test feature) · 1 canh hồi quy · bằng chứng đủ, không lỗi.",
  added: "12 eval mang kết quả từ lượt trước — lượt này không chạy lại: E2, E4, E5, E6, E7, E8, E9, E11, E13, E14, E15, E16",
};
