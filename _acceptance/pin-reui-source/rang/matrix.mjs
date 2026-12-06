// The matrix written first (evals.yaml, top of file, and the contract's Coverage table), as data every
// measure of this record reads.
import { readFileSync } from "node:fs";
import path from "node:path";

// The commit that pins ReUI as a block source.
export const PIN = "45efeef8";
export const PIN_CHANGES = [
  "DESIGN.md",
  "design/export/system/README.md",
  "design/export/system/assets.json",
  "design/export/system/components.md",
  "design/export/system/tokens.json",
  "design/sources/reui.json",
  "wiki/log/2026-12-01-05-design-pin-reui-as-a-block-source-before.md",
];
export const SLUG = "pin-reui-source";
export const BRANCH_MAY_CHANGE = [
  "DESIGN.md",
  "design/export/system/",
  "design/sources/reui.json",
  "wiki/log/",
  `_acceptance/${SLUG}/`,
  `docs/superpowers/specs/2026-12-02-${SLUG}-design.md`,
  `docs/superpowers/plans/2026-12-02-${SLUG}.md`,
];

export const SOURCE_ROW = "design/sources/reui.json";
export const CATALOG = "design/reui-catalog.json";
export const SNAPSHOT = "tools/reui_catalog/snapshot";
export const ITEMS = 1969;
export const STAMP = "design/tool-stamp.json";
export const THEME = "design/theme.json";
export const COMPONENTS = "components.json";
export const REGISTRY = "@reui";

// AC-2: a need both the starter kit (AppFrame) and ReUI (app-shell-*) answer.
export const NEED = "application frame";
export const NEED_KEY = "probe-shell";
export const REUI_FIRST = /^app-shell-\d+$/;

// AC-4: what the plugs board says of ReUI, pinned and not.
export const PINNED_LINE = "reui is in this repository and pinned as the source reui: it stands on rung 2 of intake at the components socket.";
export const UNPINNED_LINE = "reui is in this repository and is no pinned source";

// The installed plugin at the version the repository's tool stamp names; DA_PLUGIN stands in for it.
export const stampVersion = (root) => JSON.parse(readFileSync(path.join(root, STAMP), "utf8")).version;
export const PLUGIN_DIR = (root) =>
  process.env.DA_PLUGIN ?? `${process.env.HOME}/.claude/plugins/cache/design-assembly/design-assembly/${stampVersion(root)}`;
export const pluginVersion = (dir) => JSON.parse(readFileSync(path.join(dir, ".claude-plugin/plugin.json"), "utf8")).version;

export const gateLinePattern = /^design-assembly: \d+ decisions held by \d+ checks, each seen failing on a changed copy$/m;
