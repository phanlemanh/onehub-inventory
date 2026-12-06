// The matrix written before the measures: every value a measure checks lives here, once.
// Source: docs/superpowers/specs/2026-12-02-nang-kit-3-4-0-design.md and _acceptance/nang-kit-3-4-0/evals.yaml.

export const SLUG = "nang-kit-3-4-0";

const URL = "https://github.com/phanlemanh/delivery-loop";
const REPO = "phanlemanh/delivery-loop";
const CORE = "plugins/acceptance-gate";

// The kit this round moves to: tag v3.4.0, expected to peel to the merge commit of milestone PR #76 (merged 2026-12-02
// 03:17Z). The tag did not exist when this matrix was written; AC-2 fails until it exists and peels to this commit.
export const NEW_KIT = { url: URL, repo: REPO, tag: "v3.4.0", sha: "a31a44a73bf2add1f880300d23cf5e99d6d4d93f", core: CORE };

// The kit main runs today: the session marketplace ref and KIT_TAG of the CI gate job.
export const OLD_KIT = { url: URL, repo: REPO, tag: "v3.3.0", sha: "c3db0a5c48cdd3f610dc72f0a33269c3d0f66e39", core: CORE };

export const MARKETPLACE = "delivery-loop";
export const PLUGINS = ["acceptance-gate", "dispatch", "diagram-design", "feature-loop", "knowledge", "roadmap"];
// Plugin versions at v3.4.0: five plugins at 3.4.0, diagram-design did not change and stays 3.0.0.
export const PLUGIN_VERSIONS = {
  "acceptance-gate": "3.4.0",
  dispatch: "3.4.0",
  "diagram-design": "3.0.0",
  "feature-loop": "3.4.0",
  knowledge: "3.4.0",
  roadmap: "3.4.0",
};
export const KEPT_PLUGIN = "superpowers@claude-plugins-official";

// The one line of .claude/settings.json this branch changes.
export const SETTINGS_CHANGED = { from: '"ref": "v3.3.0"', to: '"ref": "v3.4.0"' };

// The one line of .github/workflows/ci.yml this branch changes, and the patch kept in the record.
export const CI_CHANGED = { from: "KIT_TAG: v3.3.0", to: "KIT_TAG: v3.4.0" };
export const CI_PATCH = "_acceptance/nang-kit-3-4-0/ci-kit-tag.patch";

// kiem-ban-cai of the tag, run against a fetch of the kit that has the tag: the last line it must print.
// Filled from the run on a fetch at a31a44a7 (see the design doc); re-read when the tag exists.
export const KIEM_BAN_CAI = {
  script: "plugins/acceptance-gate/scripts/kiem-ban-cai.mjs",
  checks: 8,
  lastLine: "[kiem-ban-cai] TỔNG KẾT: ĐẠT 8/8 — v3.4.0 (a31a44a7) cài đúng tag",
};

// AC-5: the files under plugins/ that differ between v3.3.0 and v3.4.0 (git diff --name-only), sorted.
export const KIT_CHANGED = [
  "plugins/acceptance-gate/.claude-plugin/plugin.json",
  "plugins/acceptance-gate/commands/acceptance-card.md",
  "plugins/acceptance-gate/commands/acceptance-init.md",
  "plugins/acceptance-gate/lib/do-san-tren-nen.cjs",
  "plugins/acceptance-gate/lib/evidence-core.cjs",
  "plugins/acceptance-gate/scripts/anh-ho-so.cjs",
  "plugins/acceptance-gate/scripts/dinh-tuyen-may.cjs",
  "plugins/acceptance-gate/scripts/evidence-page.js",
  "plugins/acceptance-gate/scripts/gate-card.js",
  "plugins/acceptance-gate/scripts/hop-thu/hinh-dang.mjs",
  "plugins/acceptance-gate/scripts/lenh-so-khoa.cjs",
  "plugins/acceptance-gate/scripts/pre-merge-check.sh",
  "plugins/acceptance-gate/scripts/so-gioi-han.cjs",
  "plugins/acceptance-gate/scripts/so-khoa.cjs",
  "plugins/dispatch/.claude-plugin/plugin.json",
  "plugins/dispatch/commands/open.md",
  "plugins/dispatch/scripts/chan-doan.mjs",
  "plugins/dispatch/scripts/chuyen-gop.mjs",
  "plugins/dispatch/scripts/dieu-phoi.mjs",
  "plugins/dispatch/scripts/ghi.mjs",
  "plugins/dispatch/scripts/goi-dot.mjs",
  "plugins/dispatch/scripts/gop.mjs",
  "plugins/dispatch/scripts/hang.mjs",
  "plugins/dispatch/scripts/hinh-dang.mjs",
  "plugins/dispatch/scripts/hook-cho-nguoi.mjs",
  "plugins/dispatch/scripts/hook-nhip.mjs",
  "plugins/dispatch/scripts/hook-tin.mjs",
  "plugins/dispatch/scripts/nguon-hang.mjs",
  "plugins/dispatch/scripts/pha.mjs",
  "plugins/dispatch/scripts/tho.mjs",
  "plugins/dispatch/scripts/tiep-tuc.mjs",
  "plugins/dispatch/scripts/tin-dua.mjs",
  "plugins/dispatch/scripts/tin-giao.mjs",
  "plugins/feature-loop/.claude-plugin/plugin.json",
  "plugins/feature-loop/scripts/repin-lane.mjs",
  "plugins/feature-loop/scripts/s4-args.mjs",
  "plugins/feature-loop/skills/feature-loop/SKILL.md",
  "plugins/feature-loop/workflows/acceptance-verify.js",
  "plugins/knowledge/.claude-plugin/plugin.json",
  "plugins/roadmap/.claude-plugin/plugin.json",
];

// The five CI-layer files the 3.4.0 notes tell consumers to re-copy (core-relative): four changed, one new at v3.4.0.
export const CI_LAYER_RECOPY = [
  "lib/do-san-tren-nen.cjs",
  "lib/evidence-core.cjs",
  "scripts/hop-thu/hinh-dang.mjs",
  "scripts/pre-merge-check.sh",
  "scripts/so-khoa.cjs",
];
export const CI_LAYER_NEW = "scripts/so-khoa.cjs";
// Where the copy list lives in the kit, and how many entries it has at v3.4.0.
export const COPY_LIST = { file: "plugins/acceptance-gate/commands/acceptance-init.md", count: 40 };
// The core folders the CI gate (pre-merge-check.sh) and the kit executors of _acceptance/config.yaml run from.
export const CORE_RUN_DIRS = ["scripts/", "lib/"];
// The four kit executors of _acceptance/config.yaml, in file order.
export const KIT_EXECUTORS = ["script.product_map", "design.floor", "design.khuon", "design.ui_check"];

// AC-11/AC-12: the three config keys this repo writes under their old names, the new name 3.4.0 reads them as, and
// the value _acceptance/config.yaml gives each (2026-12-02). The CI gate reads do_san_tren_nen through so-khoa.cjs.
export const OLD_NAME_KEYS = [
  { old: "feature_loop.ngoai_n_tu_dinh_tuyen", new: "feature_loop.route_out_of_contract", value: "true" },
  { old: "feature_loop.gop_theo_loi_ky", new: "feature_loop.merge_on_signoff", value: "true" },
  { old: "feature_loop.do_san_tren_nen", new: "feature_loop.red_on_base", value: "true" },
];

// AC-7: the gate cards of signed records are rendered on this fixed tree (origin/main when the contract was written).
export const FIXED_TREE = "47a61c123d688b4ff77dccda05cf9cb069b2781c";
export const SIGNED_STATES = ["signed-off", "machine-cleared"];
// AC-7: the signed records whose card gains the «Khung ảnh ui-check» line under v3.4.0 (records with ui-check frames,
// AN1 of the kit; measured 2026-12-02 on FIXED_TREE with a fetch at a31a44a7: 104 signed, 69 byte-identical, these 35
// differ). Each may differ only by that one added line; no line of the v3.3.0 card may change or go.
export const FRAME_LINE_PREFIX = "Khung ảnh ui-check — ";
export const CARD_FRAMES = [
  "app-shell-chon-tu-reui",
  "app-shell-khuon-dau-trang",
  "bang-hang-ban-doc",
  "bang-hang-du-lieu-that",
  "bang-hang-dung-tay-nhu-sheet",
  "bang-hang-theo-dia-ly",
  "bo-nut-theo-quyen",
  "bo-o-tim-cua-vung",
  "chuan-hoa-he-design",
  "da-gui-tren-luoi",
  "dan-tu-excel",
  "dang-nhap-chon-tu-reui",
  "dang-nhap-ma-email",
  "dung-he-theo-figma",
  "english-query-words",
  "english-route-names",
  "hanh-vi-trong-luoi-khung",
  "ho-so-can",
  "hoi-dau-chu-bao-sai",
  "khung-luoi-va-ngan-chi-tiet",
  "khung-luoi-va-ngan-chi-tiet-2",
  "khung-va-giao-dien",
  "loi-vao-ho-so",
  "lop-rieng-cua-san",
  "luoi-va-o-theo-kieu",
  "luu-goc-nhin-cot-hai",
  "moi-nguoi-gan-vai",
  "ngan-chi-tiet-ghim-thanh-cot",
  "nhap-excel",
  "sua-thong-tin-can",
  "sua-tren-o",
  "thanh-vien-chon-tu-reui",
  "thue-phi",
  "tin-rao-giu-gia-tri-rieng",
  "va-dang-nhap",
];
