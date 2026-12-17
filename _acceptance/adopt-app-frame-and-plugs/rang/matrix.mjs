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
// The component the page names, and the file that draws it: where the kit's check of the page's slots has something to read.
export const FRAME_NAME = "AppShell";
export const FRAME_USE = "src/app/(app)/layout.tsx";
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
// What the audit's frame part (framePart, release-parts.mjs of that version) says only once a page has given the
// frame's source: the part reached by it, or the fault of one of the steps that come after it. hai-chieu.mjs reads the
// plugin's own steps and fails when one is not here.
export const AFTER_THE_FRAME = [
  `the frame from the repository's running code (${FRAME_SOURCE}) (${FRAME_PAGE})`,
  "a page that names no source: ",
  "no page of a kind of screen under ",
  "the ledger of screens cannot be read: ",
  "design/screens.yaml is missing",
  "a screen whose kind has no page: ",
  "off the contract's shape: ",
  `${RULES_PAGE} is missing, so nothing of it reaches the builder`,
  `${RULES_PAGE} does not read it`,
];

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

// What the branch may differ from main by, at the commit under test, while the change is not on main yet: the files of
// the range (the three answers took new numbers when main was merged), this record, its design page, its wiki log
// entries, and the two tests that round 1 found red on main's own code. Nothing under src/ is here.
export const BRANCH_FILES = [
  ...FILES.filter((file) => file !== "design/answers/2026-12-12-1.json"),
  "design/answers/2026-12-12-4.json",
  "docs/superpowers/specs/2026-12-12-adopt-app-frame-and-plugs-design.md",
  "wiki/log/2026-12-12-03-h-s-nghi-m-thu-adopt-app-frame-and-plugs.md",
  "wiki/log/2026-12-17-05-the-app-frame-page-names-appshell-as-it.md",
  "tests/e2e/anh-can.spec.ts",
  "tests/vai-man-so-man.test.ts",
];
export const BRANCH_FOLDER = "_acceptance/adopt-app-frame-and-plugs/";
