// The matrix of this record, written before its measures: what the branch chore/design-assembly-adopt changed, read
// from the two commits that made it (adopt 0.140.2 wrote the frame page, decide recorded the plug choices). Every
// measure in kiem.mjs reads its expected values from here, and every red case of hai-chieu.mjs pins a message
// built from here.

// The fixed range of the change: main when the branch was cut, and its second commit.
export const BASE = "0b1e55f76b11c3e15c1fd28fdf00adead2ef170f";
export const TIP = "11a3716e";

export const OWNER = "Phan Le Manh";
export const DAY = "2026-12-12";

// The frame page and what it must name.
export const FRAME_PAGE = "design/patterns/app-frame.md";
export const FRAME_SOURCE = "src/components/templates/app-shell.tsx";
export const FRAME_QUESTION = "design/waiting/pattern-app-frame.json";
export const FRAME_PLACE = "waiting:pattern-app-frame";

// The three plug rows: ledger id → the plug its source names.
export const PLUGS = {
  "plug-foundations": "plug:tokens",
  "plug-content": "plug:ux-copy",
  "plug-accessibility-report": "plug:axe",
};

// The rules page and the skill each chosen plug tells a builder to use.
export const RULES_PAGE = ".claude/rules/design-assembly.md";
export const RULES_SECTION = "## Plugs the owner chose";
export const RULES_SKILLS = {
  "plug-content": "design:ux-copy",
  "plug-accessibility-report": "axe-core",
};

// The audit of the installed plugin, at the version design/tool-stamp.json names.
export const AUDIT_VERSION = "0.140.2";
export const AUDIT_PART = "P3";

// Every file the range changes; nothing under src/.
export const FILES = [
  ".claude/rules/design-assembly.md",
  "design/answers/2026-12-12-1.json",
  "design/answers/2026-12-12-2.json",
  "design/answers/2026-12-12-3.json",
  "design/decisions.yaml",
  "design/patterns/app-frame.md",
  "design/release-notes.md",
  "design/waiting/pattern-app-frame.json",
  "wiki/log/2026-12-12-01-adopt-design-assembly-0-140-2-trang-khun.md",
  "wiki/log/2026-12-12-02-ch-n-plug-cho-ba-c-a-design-assembly-the.md",
];
