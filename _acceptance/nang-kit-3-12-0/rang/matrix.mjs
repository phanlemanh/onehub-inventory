// The matrix, written before the measures: every value a measure checks lives here, once.
// Source: CHANGELOG.md of the kit (3.11.0 and 3.12.0), design-assembly at the pinned commit, contract.md and evals.yaml.

export const SLUG = "nang-kit-3-12-0";
export const RECORD = `_acceptance/${SLUG}`;

const KIT = { url: "https://github.com/phanlemanh/delivery-loop", repo: "phanlemanh/delivery-loop", core: "plugins/acceptance-gate" };
// The kit main runs before this branch, and the one the branch moves to: tag, the commit it points at, its plugins/ tree.
export const OLD_KIT = { ...KIT, tag: "v3.10.0", sha: "526cad2b111ef9b4fa1ae62f639e7c15d25ee572", tree: "d3aa1cb0f30835e12a8498feb34ca83bcf149c45" };
export const NEW_KIT = { ...KIT, tag: "v3.12.0", sha: "5d38d52f57874e8d8fc9f24f7539c14d1931a7bf", tree: "462c6d1deaf4d166ed0a0fffddde47034bcc4c75" };

export const MARKETPLACE = "delivery-loop";
export const PLUGIN_VERSIONS = {
  "acceptance-gate": "3.12.0",
  "diagram-design": "3.0.0",
  dispatch: "3.12.0",
  "feature-loop": "3.12.0",
  knowledge: "3.12.0",
  roadmap: "3.12.0",
};
export const KEPT_PLUGIN = "superpowers@claude-plugins-official";

export const SETTINGS = ".claude/settings.json";
export const SETTINGS_CHANGED = { from: '"ref": "v3.10.0"', to: '"ref": "v3.12.0"' };
export const CI = ".github/workflows/ci.yml";
export const CI_CHANGED = { from: "KIT_TAG: v3.10.0", to: "KIT_TAG: v3.12.0" };
export const CI_PATCH = `${RECORD}/ci-kit-tag.patch`;
export const CONFIG = "_acceptance/config.yaml";

export const KIEM_BAN_CAI = {
  script: "plugins/acceptance-gate/scripts/kiem-ban-cai.mjs",
  summary: (n) => `TỔNG KẾT: ĐẠT ${n}/${n} — v3.12.0 (5d38d52f) cài đúng tag`,
};

// AC-5: git diff --name-only v3.10.0 v3.12.0 -- plugins/; each file has one row in contract.md.
export const KIT_CHANGED = [
  "plugins/acceptance-gate/.claude-plugin/plugin.json",
  "plugins/acceptance-gate/commands/acceptance-init.md",
  "plugins/acceptance-gate/lib/do-san-tren-nen.cjs",
  "plugins/acceptance-gate/lib/khoa-mac-dinh.cjs",
  "plugins/acceptance-gate/lib/tep-lenh.cjs",
  "plugins/acceptance-gate/scripts/gate-card.js",
  "plugins/acceptance-gate/scripts/hop-thu/cau-hinh.mjs",
  "plugins/acceptance-gate/scripts/hop-thu/dot.mjs",
  "plugins/acceptance-gate/scripts/hop-thu/hinh-dang.mjs",
  "plugins/acceptance-gate/scripts/lenh-so-khoa.cjs",
  "plugins/acceptance-gate/scripts/pre-merge-check.sh",
  "plugins/acceptance-gate/scripts/so-khoa.cjs",
  "plugins/acceptance-gate/scripts/vung-phu-kho.cjs",
  "plugins/acceptance-gate/skills/acceptance/references/evidence-report-template.md",
  "plugins/dispatch/.claude-plugin/plugin.json",
  "plugins/dispatch/README.md",
  "plugins/dispatch/commands/open.md",
  "plugins/dispatch/commands/resume.md",
  "plugins/dispatch/scripts/cau-hinh.mjs",
  "plugins/dispatch/scripts/chan-doan.mjs",
  "plugins/dispatch/scripts/danh-thuc.mjs",
  "plugins/dispatch/scripts/dieu-phoi.mjs",
  "plugins/dispatch/scripts/dot.mjs",
  "plugins/dispatch/scripts/ghi.mjs",
  "plugins/dispatch/scripts/hang.mjs",
  "plugins/dispatch/scripts/hinh-dang.mjs",
  "plugins/dispatch/scripts/hoi.mjs",
  "plugins/dispatch/scripts/hook-cho-nguoi.mjs",
  "plugins/dispatch/scripts/mau/LUAT.md",
  "plugins/dispatch/scripts/may-phu.mjs",
  "plugins/dispatch/scripts/may.mjs",
  "plugins/dispatch/scripts/phat-lich.mjs",
  "plugins/dispatch/scripts/tiep-tuc.mjs",
  "plugins/dispatch/scripts/viec-cho.mjs",
  "plugins/feature-loop/.claude-plugin/plugin.json",
  "plugins/feature-loop/scripts/carry-plan.mjs",
  "plugins/feature-loop/scripts/lib/cung-luot.mjs",
  "plugins/feature-loop/scripts/lib/lan-khoa.mjs",
  "plugins/feature-loop/scripts/lib/moc-mang-sang.mjs",
  "plugins/feature-loop/scripts/lib/vat-doi-sau-pin.mjs",
  "plugins/feature-loop/scripts/pr-san-sang.mjs",
  "plugins/feature-loop/scripts/repin-lane.mjs",
  "plugins/feature-loop/scripts/s4-args.mjs",
  "plugins/feature-loop/skills/feature-loop/SKILL.md",
  "plugins/feature-loop/workflows/acceptance-verify.js",
  "plugins/knowledge/.claude-plugin/plugin.json",
  "plugins/roadmap/.claude-plugin/plugin.json",
];
export const CORE_CHANGED_COUNT = 14;
export const COPY_LIST = { file: "plugins/acceptance-gate/commands/acceptance-init.md", from: 41, to: 42, added: "lib/khoa-mac-dinh.cjs" };
export const MAILBOX_KEY = "tin_hieu";
// The kit files the executors of _acceptance/config.yaml run, in file order.
export const KIT_EXECUTORS = ["scripts/product-map.mjs", "scripts/design-floor-s4.mjs", "scripts/design-floor-khuon.mjs", "scripts/design-scan.js"];

// AC-6: the keys «absent means on» of 3.12.0, the value each must read here, and who must give it.
export const DEFAULT_KEYS = [
  { key: "feature_loop.repin_retry", value: "1", from: "kho" },
  { key: "feature_loop.red_on_base", value: "true", from: "kho" },
  { key: "feature_loop.suites_after_evals", value: "true", from: "kho" },
  { key: "risk_tiers.stale_scope", value: "paths", from: "kho" },
  { key: "feature_loop.cung_luot_khi_vat_khong_doi", value: "true", from: "mac-dinh" },
];
export const DOT_DIR = "docs/plan";
export const DOT_FILE = "dieu-phoi.config.json";
export const DISPATCH_SHAPE = "plugins/dispatch/scripts/hinh-dang.mjs";
export const DOT_NEW_KEY = "dot_dung_phut";

// AC-8: the builder of the grading arguments, and the fields that carry a time or a folder of this machine.
export const ARGS_BUILDER = "plugins/feature-loop/scripts/s4-args.mjs";
export const TRONG_DOT = "plugins/feature-loop/scripts/trong-dot.mjs";
export const VOLATILE_KEYS = ["invokedAt", "generated_at", "personasPath", "templatePath", "repoRoot", "contractPath"];
export const MAIN_BRANCH_KEY = "mainBranchInfo";

// AC-11, AC-12: design-assembly 0.145.0. The release has no tag, so the commit and the trees are pinned.
export const TOOL = "tools/design-assembly";
export const GATE_STEP = "mk/design-assembly.mk";
export const STAMP = "design/tool-stamp.json";
export const THEME = "design/theme.json";
export const NOTES = "design/release-notes.md";
export const WAITING = "design/waiting";
export const DA = {
  url: "https://github.com/phanlemanh/design-assembly",
  sha: "8e23150313365cb6a6bc112d04a7c5f941023101",
  dir: "plugins/design-assembly",
  pluginTree: "0379cf8f2d1caad17f148f5ca8c8f0e32ea8b12c",
  from: "0.142.0",
  version: "0.145.0",
  toolTree: "6c331bc3f37af6fce599cae8190c4ae968b8d701",
  toolFiles: 80,
  notedToolFiles: 9,
  addedCheck: { decision: "ledger-shapes", check: { kind: "template-use" } },
  upgradeFiles: [
    "design/release-notes.md",
    "design/theme.json",
    "design/tool-stamp.json",
    "mk/design-assembly.mk",
    "tools/design-assembly/affected.mjs",
    "tools/design-assembly/check.mjs",
    "tools/design-assembly/contract.mjs",
    "tools/design-assembly/owner-calls.mjs",
    "tools/design-assembly/screens.mjs",
    "tools/design-assembly/template-props.mjs",
    "tools/design-assembly/template-use.mjs",
    "tools/design-assembly/template-uses.mjs",
    "tools/design-assembly/waiting.mjs",
  ],
};
export const KIT_PART = [SETTINGS, CI];
// Every file the branch may change against where it leaves main; a trailing slash is a folder.
export const MAY_CHANGE = [
  ...KIT_PART,
  ...DA.upgradeFiles,
  `${RECORD}/`,
  `docs/superpowers/specs/2026-12-31-${SLUG}-design.md`,
  `docs/superpowers/plans/2026-12-31-${SLUG}.md`,
  "wiki/log/",
];

// AC-10: every red direction pinned in evals.yaml, as measure -> case names. two-way.mjs must hold each exactly once.
export const CASES = {
  settings: ["base", "second-line", "plugin-off"],
  tag: ["tree", "commit", "missing", "version"],
  "ci-line": ["base", "second-line", "patch", "other-job"],
  "kiem-ban-cai": ["old-source", "one-short", "none"],
  "kit-diff": ["matrix", "contract", "mailbox", "copy", "fetch", "run", "executor"],
  keys: ["default-on", "declared-off", "stale-scope", "comment", "dot-unknown-key", "dot-new-key", "no-dot"],
  "gate-control": ["main-line", "head-line", "no-rules", "card", "outside-core", "stale-fixture"],
  "s4-args": ["suites", "evals", "extra-key", "stale-main", "exit", "batch"],
  "gate-branch": ["no-record", "signed", "other-tag", "no-rules", "no-stop"],
  "ci-run": ["in-progress", "other-workflow", "old-kit", "no-rules-line"],
  "da-content": ["tool-byte", "stamp", "gate-step", "notes", "theme", "outside", "both-parts", "plugin-tree"],
  "da-states": ["check-dropped", "decision-unheld", "audit", "mark", "problem", "reader"],
};
