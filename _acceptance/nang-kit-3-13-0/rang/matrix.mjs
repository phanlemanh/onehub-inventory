// The matrix: every value a measure checks lives here, once. Source: the 3.13.0 entry of the kit's CHANGELOG.md, read at
// the release commit, and contract.md.

export const SLUG = "nang-kit-3-13-0";
export const RECORD = `_acceptance/${SLUG}`;

const KIT = { url: "https://github.com/phanlemanh/delivery-loop", repo: "phanlemanh/delivery-loop", core: "plugins/acceptance-gate" };
// The kit main runs before this branch, and the one the branch moves to: tag, the commit it points at, its plugins/ tree.
export const OLD_KIT = { ...KIT, tag: "v3.12.0", sha: "5d38d52f57874e8d8fc9f24f7539c14d1931a7bf", tree: "462c6d1deaf4d166ed0a0fffddde47034bcc4c75" };
export const NEW_KIT = { ...KIT, tag: "v3.13.0", sha: "9db540a4b172284b8b05b51456e52776aa70d3a9", tree: "720dfc53e10f95395793050d4d43d369270c6440" };
// design-assembly stays where it is; this round only pins it. The repository already carries this version.
export const DA = {
  url: "https://github.com/phanlemanh/design-assembly",
  repo: "phanlemanh/design-assembly",
  tag: "v0.145.0",
  sha: "8e23150313365cb6a6bc112d04a7c5f941023101",
  stamp: "design/tool-stamp.json",
};

export const MARKETPLACE = "delivery-loop";
export const PLUGIN_VERSIONS = {
  "acceptance-gate": "3.13.0",
  "diagram-design": "3.0.0",
  dispatch: "3.13.0",
  "feature-loop": "3.13.0",
  knowledge: "3.13.0",
  roadmap: "3.13.0",
};

export const SETTINGS = ".claude/settings.json";
// The two edits of the settings file; each `from` stands there exactly once.
export const SETTINGS_EDITS = [
  { from: '"ref": "v3.12.0"', to: '"ref": "v3.13.0"' },
  { from: '"repo": "phanlemanh/design-assembly"\n', to: '"repo": "phanlemanh/design-assembly",\n        "ref": "v0.145.0"\n' },
];
export const CI = ".github/workflows/ci.yml";
export const CI_CHANGED = { from: "KIT_TAG: v3.12.0", to: "KIT_TAG: v3.13.0" };
export const CI_PATCH = `${RECORD}/ci-kit-tag.patch`;
export const CONFIG = "_acceptance/config.yaml";

export const KIEM_BAN_CAI = {
  script: "plugins/acceptance-gate/scripts/kiem-ban-cai.mjs",
  summary: (n) => `TỔNG KẾT: ĐẠT ${n}/${n} — v3.13.0 (9db540a4) cài đúng tag`,
};

// AC-5: git diff --name-only v3.12.0 v3.13.0 -- plugins/
const under = (dir, files) => files.map((f) => `plugins/${dir}/${f}`);
const GATE_AND_LOOP = [
  ...under("acceptance-gate/scripts", [
    "ban-do-khuon.cjs",
    "do-vong.mjs",
    "evidence-page.js",
    "gate-card.js",
    "kiem-ban-cai.mjs",
    "loop-health.mjs",
    "start-scan.mjs",
    "tri-thuc-ghi.mjs",
    "yaml-chuan.cjs",
  ]),
  ...under("feature-loop/scripts", ["dem-dung-lai-model.mjs", "duong-nen.mjs", "giu-tuoi.mjs", "pr-san-sang.mjs", "s4-args.mjs"]),
];
// In these files the only thing added is the room for the output of git; without it each one is the old file.
export const ONLY_BUFFER = GATE_AND_LOOP;
export const BUFFER = /, maxBuffer: 1 << 28/g;
export const KIT_CHANGED = [
  ...GATE_AND_LOOP,
  ...["acceptance-gate", "dispatch", "feature-loop", "knowledge", "roadmap"].map((p) => `plugins/${p}/.claude-plugin/plugin.json`),
  ...under("dispatch", ["README.md", "commands/open.md", "commands/resume.md"]),
  ...under("dispatch/scripts", [
    "ban-giao.mjs",
    "chuyen-gop.mjs",
    "dieu-phoi.mjs",
    "do-gop.mjs",
    "doi-soat.mjs",
    "ghi.mjs",
    "gop.mjs",
    "khai-cho.mjs",
    "mau/LUAT.md",
    "muc-day.mjs",
    "phat-lich.mjs",
    "tien-do.mjs",
    "tiep-tuc.mjs",
    "tin.mjs",
    "uy-quyen.mjs",
    "ve-sinh-ghim.mjs",
    "wip.mjs",
  ]),
];
export const COPY_LIST = { file: "plugins/acceptance-gate/commands/acceptance-init.md", entries: 42 };
// The kit files the executors of _acceptance/config.yaml run, in file order.
export const KIT_EXECUTORS = ["scripts/product-map.mjs", "scripts/design-floor-s4.mjs", "scripts/design-floor-khuon.mjs", "scripts/design-scan.js"];

// AC-6: the check before the card, and the size above which the old kit cannot read the list of files.
export const FRESH_CHECK = "plugins/feature-loop/scripts/pr-san-sang.mjs";
export const LIMIT = 1_048_576;

// AC-8: every red direction pinned in evals.yaml, as measure -> case names. two-way.mjs must hold each exactly once.
export const CASES = {
  settings: ["base", "no-design-ref", "permission", "plugin-off"],
  tag: ["tree", "commit", "missing", "version", "design-commit", "design-stamp"],
  "ci-line": ["base", "second-line", "patch", "other-job"],
  "kiem-ban-cai": ["old-source", "one-short", "none"],
  "kit-diff": ["matrix", "code-line", "copy-list", "copy", "executor", "fetch", "run"],
  "long-list": ["not-fixed", "other-answer", "short", "old-passes", "gate"],
  "gate-branch": ["no-record", "signed", "after-signature", "other-tag", "no-rules", "no-stop"],
  "ci-run": ["in-progress", "other-workflow", "old-kit", "no-rules-line"],
};
