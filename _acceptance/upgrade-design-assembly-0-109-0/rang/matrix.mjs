// The matrix written first (evals.yaml, top of file, and the contract's Coverage table), as data every
// measure of this record reads.
import { readFileSync } from "node:fs";

// Where the branch left main; the commit `adopt` wrote; the commit that records the owner's keep.
export const BASE = "aebe4210ab20ca4954045fa2e0373a12beb01868";
export const ADOPT = "f5ddd56d";
export const KEEP = "4ebe5b1e";

// AC-3: the version this record takes, the id git gives the tool folder that version hands a
// repository, as its release ledger records it and its template folder holds it.
export const RELEASE = {
  version: "0.109.0",
  tool: "1bd3ffb1ab3b4fcd0f69c7ef3a3422ed23b82456",
  files: 64,
};
export const OLD_VERSION = "0.76.0";
// adopt left the gate step as it was: the 0.109.0 template is the file the branch keeps.
export const GATE_STEP = { file: "mk/design-assembly.mk", blob: "a9af3d808fc7f156d659ada3f6528cfe3482264c" };
// The installed plugin: the plugin cache on the owner's machine. DA_PLUGIN stands in for it, in the
// break copies and on another machine.
export const PLUGIN_DIR = () =>
  process.env.DA_PLUGIN ?? `${process.env.HOME}/.claude/plugins/cache/design-assembly/design-assembly/0.109.0`;
export const PLUGIN_FILES = {
  manifest: ".claude-plugin/plugin.json",
  ledger: "references/releases.json",
  toolTemplate: "templates/tools/design-assembly",
  gateStep: "templates/mk/design-assembly.mk",
  audit: "scripts/audit.mjs",
};

export const TOOL_FOLDER = "tools/design-assembly";
export const STAMP = "design/tool-stamp.json";
export const THEME = "design/theme.json";
export const LEDGER = "design/decisions.yaml";

// AC-1, AC-2: what the gate and make check say at HEAD; at BASE the 0.76.0 tool says 26 by 41.
export const GATE = { decisions: 27, checks: 42 };
export const gateLine = ({ decisions, checks }) =>
  `design-assembly: ${decisions} decisions held by ${checks} checks, each seen failing on a changed copy`;
export const RATE = { automatic: 65, all: 77, held: 27, claimed: 38 };
export const OLD_RATE = { automatic: 64, all: 76, held: 26, claimed: 38 };
export const rateLine = ({ automatic, all }) =>
  `determinism rate: ${automatic}/${all} (${Math.round((100 * automatic) / all)}%)`;
export const heldLine = ({ held, claimed }) =>
  `${held} held and re-run here, ${claimed} claimed by another check and not re-run`;
export const TESTS = { passed: 2996, skipped: 2 };

// AC-4: the one decision new at HEAD, and the decision the break takes away from the BASE side.
export const NEW_DECISION = "structure-first";
export const BREAK_DECISION = "raw-table";

// AC-5: what the plugin's audit says of the core decisions, and the row the break drops.
export const CORE = { answered: 53, all: 71, held: 19, claimed: 27, recorded: 7 };
export const coreLine = ({ answered, all, held, claimed, recorded }) =>
  `coverage: ${answered} of ${all} core decisions answered (${held} held and re-run here, ${claimed} claimed and not re-run, ${recorded} recorded)`;
export const BREAK_CORE_ROW = "error-copy";

// AC-6: the row and the check adopt added.
export const STRUCTURE_ROW = {
  id: "structure-first",
  layer: "templates",
  kind: "closed",
  check: "tool:tools/design-assembly/check.mjs",
};
export const STRUCTURE_CHECK = { kind: "structure-first", file: "design/screens.yaml", model: "ontology" };
// What the gate says when the row is there and the theme holds no check for it.
export const ORPHAN_ROW = "structure-first: the ledger points at this tool, which holds no check for it";

// AC-7: the icon set row, the lockfile, the installed package and the owner's answer.
export const ICON = {
  row: "design/sources/lucide-react.json",
  package: "lucide-react",
  version: "1.70.0",
  licence: "ISC",
  waiting: "design/waiting/icon-set-lucide-react.json",
  question: "icon-set-lucide-react",
  answer: { answer: "keep", by: "Manh Phan", on: "2026-12-01" },
};
export const LOCKFILE = "package-lock.json";

// AC-8: the shallow-clone test, its new FALLS_BACK line, and the action a probe adds to the model.
export const SHALLOW_TEST = "tests/ci-ban-sao-nong.test.ts";
export const FALLS_BACK_KEY = '"tools/design-assembly/structure-first.mjs":';
export const HISTORY_CALL = "goi lich su git: tools/design-assembly/structure-first.mjs:207";
export const ACTIONS = "ontology/actions.yaml";
export const PROBE_ACTION =
  "  - name: probeArchiveMember\n    description: Probe of this record.\n    entity: Member\n    kind: delete\n    status: planned\n    scope: { CompanyAdmin: company }\n";

// AC-9: every file each commit changes (git diff, renames off, against its parent).
export const ADOPT_CHANGES = [
  ".claude/rules/design-assembly.md",
  "DESIGN.md",
  "design/decisions.yaml",
  "design/export/system/README.md",
  "design/export/system/assets.json",
  "design/export/system/components.md",
  "design/export/system/tokens.json",
  "design/sources/lucide-react.json",
  "design/theme.json",
  "design/tool-stamp.json",
  "design/waiting/icon-set-lucide-react.json",
  "design/waiting/plug-design-review.json",
  "design/waiting/plug-reference.json",
  "design/waiting/plug-screen-build.json",
  "tests/ci-ban-sao-nong.test.ts",
  "tools/design-assembly/adapters/playwright-contrast-states.d.mts",
  "tools/design-assembly/adapters/playwright-contrast-states.mjs",
  "tools/design-assembly/adapters/playwright-focus.d.mts",
  "tools/design-assembly/adapters/playwright-focus.mjs",
  "tools/design-assembly/adapters/playwright-structure-rules.d.mts",
  "tools/design-assembly/adapters/playwright-structure-rules.mjs",
  "tools/design-assembly/adapters/playwright-targets.d.mts",
  "tools/design-assembly/adapters/playwright-targets.mjs",
  "tools/design-assembly/check.mjs",
  "tools/design-assembly/contract.mjs",
  "tools/design-assembly/governance.mjs",
  "tools/design-assembly/owner-calls.mjs",
  "tools/design-assembly/patterns.mjs",
  "tools/design-assembly/record-states.mjs",
  "tools/design-assembly/screen-actions-seen.d.mts",
  "tools/design-assembly/screen-actions-seen.mjs",
  "tools/design-assembly/screen-actions.mjs",
  "tools/design-assembly/screen-ledger.mjs",
  "tools/design-assembly/screens.mjs",
  "tools/design-assembly/sources-ledger.mjs",
  "tools/design-assembly/structure-facts.mjs",
  "tools/design-assembly/structure-first.mjs",
  "tools/design-assembly/structure-record.mjs",
  "tools/design-assembly/structure-rules.mjs",
  "tools/design-assembly/waiting.mjs",
  "tools/design-assembly/yaml.mjs",
];
export const KEEP_CHANGES = [
  "design/waiting/icon-set-lucide-react.json",
  "wiki/log/2026-12-01-05-design-adopt-with-design-assembly-0-109.md",
];
export const SLUG = "upgrade-design-assembly-0-109-0";
export const BRANCH_MAY_CHANGE = [
  ...ADOPT_CHANGES,
  ...KEEP_CHANGES,
  `_acceptance/${SLUG}/`,
  `docs/superpowers/specs/2026-12-01-${SLUG}-design.md`,
  `docs/superpowers/plans/2026-12-01-${SLUG}.md`,
];

export const readJson = (file) => JSON.parse(readFileSync(file, "utf8"));
