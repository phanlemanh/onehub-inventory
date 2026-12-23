// The matrix written before the measures: every value a measure checks lives here, once.
// Source: the 3.10.0 release notes (CHANGELOG.md of the tag), contract.md and evals.yaml of nang-kit-3-10-0.

export const SLUG = "nang-kit-3-10-0";

const URL = "https://github.com/phanlemanh/delivery-loop";
const REPO = "phanlemanh/delivery-loop";
const CORE = "plugins/acceptance-gate";

// The kit this round moves to: tag v3.10.0 (annotated tag fbdee7d5), peeling to 526cad2b. Read with git ls-remote
// 2026-12-19.
export const NEW_KIT = { url: URL, repo: REPO, tag: "v3.10.0", sha: "526cad2b111ef9b4fa1ae62f639e7c15d25ee572", core: CORE };

// The kit main runs today: the session marketplace ref and KIT_TAG of the CI gate job (annotated tag 18f734b2).
export const OLD_KIT = { url: URL, repo: REPO, tag: "v3.9.0", sha: "ed50752fd6acba3afdadc0122649b15c99055660", core: CORE };

export const MARKETPLACE = "delivery-loop";
export const PLUGINS = ["acceptance-gate", "dispatch", "diagram-design", "feature-loop", "knowledge", "roadmap"];
// Plugin versions at v3.10.0: five plugins at 3.10.0, diagram-design did not change and stays 3.0.0.
export const PLUGIN_VERSIONS = {
  "acceptance-gate": "3.10.0",
  dispatch: "3.10.0",
  "diagram-design": "3.0.0",
  "feature-loop": "3.10.0",
  knowledge: "3.10.0",
  roadmap: "3.10.0",
};
export const KEPT_PLUGIN = "superpowers@claude-plugins-official";

// The one line of .claude/settings.json this branch changes.
export const SETTINGS_CHANGED = { from: '"ref": "v3.9.0"', to: '"ref": "v3.10.0"' };

// The one line of .github/workflows/ci.yml this round changes, through the kept patch (the owner applies it to
// .github/workflows/, Hỏi-1).
export const CI_CHANGED = { from: "KIT_TAG: v3.9.0", to: "KIT_TAG: v3.10.0" };
export const CI_PATCH = "_acceptance/nang-kit-3-10-0/ci-kit-tag.patch";

// kiem-ban-cai of the tag, run against a fetch of the kit that has the tag: the summary line it must print, with the
// count of checks read on a real run (kiem-ban-cai.mjs of this record finds the claude CLI when it is not on PATH).
export const KIEM_BAN_CAI = {
  script: "plugins/acceptance-gate/scripts/kiem-ban-cai.mjs",
  summary: (n) => `TỔNG KẾT: ĐẠT ${n}/${n} — v3.10.0 (526cad2b) cài đúng tag`,
};

// AC-5: the files under plugins/ that differ between v3.9.0 and v3.10.0 (git diff --name-only), sorted. 22 files; each
// has one row in the «Ma trận tệp đổi» table of contract.md.
export const KIT_CHANGED = [
  "plugins/acceptance-gate/.claude-plugin/plugin.json",
  "plugins/acceptance-gate/scripts/hop-thu/cau-hinh.mjs",
  "plugins/acceptance-gate/scripts/hop-thu/hinh-dang.mjs",
  "plugins/dispatch/.claude-plugin/plugin.json",
  "plugins/dispatch/README.md",
  "plugins/dispatch/scripts/cau-hinh.mjs",
  "plugins/dispatch/scripts/chan-doan.mjs",
  "plugins/dispatch/scripts/ghi.mjs",
  "plugins/dispatch/scripts/hinh-dang.mjs",
  "plugins/dispatch/scripts/hook-chan-s4.mjs",
  "plugins/dispatch/scripts/lich.mjs",
  "plugins/dispatch/scripts/mau/LUAT.md",
  "plugins/dispatch/scripts/may-phu.mjs",
  "plugins/dispatch/scripts/phat-lich.mjs",
  "plugins/dispatch/scripts/the.mjs",
  "plugins/dispatch/scripts/tho.mjs",
  "plugins/dispatch/scripts/tiep-tuc.mjs",
  "plugins/feature-loop/.claude-plugin/plugin.json",
  "plugins/feature-loop/scripts/s4-args.mjs",
  "plugins/feature-loop/workflows/acceptance-verify.js",
  "plugins/knowledge/.claude-plugin/plugin.json",
  "plugins/roadmap/.claude-plugin/plugin.json",
];

// AC-5: the only core files (core-relative) that change between the tags.
export const CORE_CHANGED = [".claude-plugin/plugin.json", "scripts/hop-thu/cau-hinh.mjs", "scripts/hop-thu/hinh-dang.mjs"];
// AC-5: the core files the gate, the card and the key ledger read, which must be byte-identical at both tags.
export const CORE_SAME = ["scripts/pre-merge-check.sh", "lib/", "scripts/gate-card.js", "scripts/so-khoa.cjs"];
// Where the copy list lives in the kit, and how many entries it has: 41 at v3.9.0 and v3.10.0, the same list.
export const COPY_LIST = { file: "plugins/acceptance-gate/commands/acceptance-init.md", count: 41 };
// The two mailbox files of the core that changed; the copy list carries them only for a repo that declares tin_hieu.
export const MAILBOX_FILES = ["scripts/hop-thu/cau-hinh.mjs", "scripts/hop-thu/hinh-dang.mjs"];
export const MAILBOX_KEY = "tin_hieu";
// The core folders the CI gate (pre-merge-check.sh) and the kit executors of _acceptance/config.yaml run from.
export const CORE_RUN_DIRS = ["scripts/", "lib/"];
// The four kit executors of _acceptance/config.yaml, in file order.
export const KIT_EXECUTORS = ["script.product_map", "design.floor", "design.khuon", "design.ui_check"];

// AC-6: feature-loop's S4 args builder and workflow, and the fields of the args that carry a time or a package path.
export const S4_ARGS = "plugins/feature-loop/scripts/s4-args.mjs";
export const TRONG_DOT = "plugins/feature-loop/scripts/trong-dot.mjs";
export const VERIFY_WORKFLOW = "plugins/feature-loop/workflows/acceptance-verify.js";
export const VOLATILE_KEYS = ["invokedAt", "personasPath", "templatePath", "toolKillRule"];
export const MAY_PHU_KEY = "mayPhuS4";
export const MAY_PHU_MARKERS = { open: "// <<<MAY-PHU-S4", close: "// MAY-PHU-S4>>>" };

// AC-7: the dot packages and the shape check of dispatch.
export const DOT_GLOB_DIR = "docs/plan";
export const DOT_FILE = "dieu-phoi.config.json";
export const DISPATCH_SHAPE = "plugins/dispatch/scripts/hinh-dang.mjs";
