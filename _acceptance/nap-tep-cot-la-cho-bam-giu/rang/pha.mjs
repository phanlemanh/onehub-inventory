#!/usr/bin/env node
// Break runs of nap-tep-cot-la-cho-bam-giu: `node pha.mjs don-vi | may-chu`, or `vua` to ask only whether each break still fits
// the code. Works on a copy of the tree in the system's temporary folder, removed at the end. Exit 0 only when every break turned
// its check red with every pinned text, said by a failed assertion. Lane Postgres: DB_LANE, DB_PORT.
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const I = "src/modules/imports";
const MARK = `${I}/mark.ts`;
const HELD = `${I}/held-columns.ts`;
const TABLE = `${I}/table.ts`;
const VALUES = `${I}/ui/value-questions.tsx`;
const GUESS = `${I}/guess.ts`;
const STORE = `${I}/store.ts`;
const WIZARD = `${I}/ui/import-wizard.tsx`;
const MAPPING = `${I}/ui/column-mapping.tsx`;
const BLOCK = `${I}/ui/held-columns-block.tsx`;
const WAITS = '    target: null,\n    mark: "block",\n    why: as.why,\n';

const unit = (file) => ["npx", "vitest", "run", "--coverage.enabled=false", `tests/${file}`];
const rules = unit("nap-tep-cot-la.test.ts");
const asMain = unit("nap-tep-cot-la-so-main.test.ts");
const samples = unit("nap-tep-cot-la-tep-mau.test.ts");
const texts = unit("nap-tep-cot-la-loi-luat.test.ts");
const screen = unit("nap-tep-cot-la-man.test.tsx");
const doors = ["npx", "vitest", "run", "-c", "vitest.db.config.ts", "tests/db/nap-tep-cot-la.db.test.ts"];

/** [which run, what is broken, the texts its red has to say, the edits [file, from, to], the check]. */
const BREAKS = [
  ["don-vi", "a column nobody answered becomes a field", ["AssertionError: fields nobody pressed for: expected ["], [[MARK, WAITS, '    target: proposed,\n    mark: "fixed",\n    why: as.why,\n']], samples],
  ["don-vi", "a waiting column only asks, and the file may be applied", ["AssertionError: cells kept while the column waits: expected 3 to be +0"], [[MARK, WAITS, '    target: null,\n    mark: "ask",\n    why: as.why,\n']], rules],
  ["don-vi", "a column taken out of a standard field counts as kept", ["AssertionError: the column taken out waits: expected false to be true"], [[MARK, '      else hold(c, { why: c.why, field: own ? { custom: own.code } : fieldOf(g) }, read);\n', '      else Object.assign(c, { target: own ? { custom: own.code } : { newField: { name: ownFieldName(c), ...fieldOf(g) } }, mark: "fixed" });\n']], rules],
  ["don-vi", "no column looks like a person's", ["AssertionError: expected undefined to be 'name'", "AssertionError: expected undefined to be 'cells'"], [[HELD, "export function personSign(header: string, cells: readonly string[]): HeldSign | undefined {\n", "export function personSign(header: string, cells: readonly string[]): HeldSign | undefined {\n  if (header || cells) return undefined;\n"]], rules],
  ["don-vi", "a phone goes into the company's field unasked", ["AssertionError: a cell of a person went into the field unasked: expected"], [[HELD, "  if (SAYS_CONTACT.test(name)) return false;\n", "  if (name) return false;\n"]], rules],
  ["don-vi", "a named column that counts up is dropped", ["AssertionError: expected 'sequence' not to be 'sequence'"], [[GUESS, '(ctx.header ?? "").trim() === ""))', "true))"]], rules],
  ["don-vi", "a person's cells become choices", ["AssertionError: names offered as choices: expected"], [[GUESS, "  ![...new Set(cells)].some(holdsPersonalData);", "  cells.length > 0;"]], rules],
  ["don-vi", "a list sent for a person's cells stands", ["AssertionError: names sent as choices: expected"], [[MARK, '  return draft.kind === "single_select" && cells && !mayBeChoices(cells)', '  return draft.kind === "single_select" && cells && cells.length < 0']], rules],
  ["don-vi", "the template speaks over the person", ["AssertionError: the template over the person: expected"], [[MARK, 'if (t && (!chosen || isSameCode || ("standard" in t && !isTakenOut)))', "if (t)"]], rules],
  ["don-vi", "the same press sent again asks for a second field", ["AssertionError: the field made by the first import: expected"], [[MARK, "if (t && chosen && asksForField(chosen.target, t, layer))", "if (t && chosen && !index)"]], rules],
  ["don-vi", "the company's memory takes back a column taken out", ["AssertionError: the column went back to the price: expected"], [[MARK, '("standard" in t && !isTakenOut)', '"standard" in t']], rules],
  ["don-vi", "the screen does not say the column was taken out", ["AssertionError: a column moved to another field is not said to be taken out: expected"], [[MAPPING, "const out = [...returned, ...moved.map((c) => c.index)];", "const out = [...returned];"]], screen],
  ["don-vi", "a press sent again is no press", ["AssertionError: a column already answered waits again: expected true to be false"], [[MARK, 'target: t, mark: "fixed", why: "chosen", learnLabel: null };\n', 'target: t, mark: "keep", why: "template", learnLabel: null };\n']], rules],
  ["don-vi", "a column of a field no longer in use only asks", ["AssertionError: cells kept while the column waits: expected ["], [[MARK, 'if (c.why === "returned" || c.why === "target-retired") {', 'if (c.why === "returned") {']], rules],
  ["don-vi", "the button counts a waiting column twice", ["TestingLibraryElementError: Unable to find an accessible element with the role \"button\" and name \"Tiếp (4)\""], [[WIZARD, 'marked?.questions.filter((q) => q.kind !== "column" || !heldAt.has(q.column)).length ?? 0', "marked?.questions.length ?? 0"]], screen],
  ["don-vi", "the blocks are counted by the cell", ["AssertionError: blocks counted: expected"], [[WIZARD, "(marked?.counts.block ?? 0) - heldCells + heldAt.size", "marked?.counts.block ?? 0"]], screen],
  ["don-vi", "«Áp» does not name the columns that wait", ["AssertionError: every waiting column by name: expected 'Còn 3 chỗ chặn"], [[WIZARD, "      ? heldAt.size > 0\n", "      ? heldAt.size < 0\n"]], screen],
  ["don-vi", "«Áp» names only the columns asked alone", ["AssertionError: every waiting column by name: expected"], [[WIZARD, "const named = [...waiting.alone, ...waiting.together];", "const named = [...waiting.alone];"]], screen],
  ["don-vi", "the one press keeps the person's columns too", ["AssertionError: expected [ '1', '2', '3', '4' ] to deeply equal [ '3', '4' ]"], [[BLOCK, "onClick={() => keep(together)}", "onClick={() => keep([...alone, ...together])}"]], screen],
  ["don-vi", "the keyboard is left on nothing", ["AssertionError: the keyboard moved on: expected false to be true"], [[BLOCK, '    setTimeout(() => (root.current?.querySelector<HTMLElement>("button") ?? root.current)?.focus());\n', ""]], screen],
  ["don-vi", "what the machine will do is hidden while a column waits", ["AssertionError: supplied while the column waits: expected [] to deeply equal [", "AssertionError: chon-tep/nhieu-cot.csv: expected { supplied: []"], [[HELD, '  row.fate === "create" || row.waits === true;\n', '  row.fate === "create";\n']], rules],
  ["don-vi", "a row stopped for another reason too is promised", ["AssertionError: supplied to rows that make no listing: expected ["], [[TABLE, "stops.every(isHeld)", "stops.some(isHeld)"]], rules],
  ["don-vi", "the values step shows no cut cell while a column waits", ["AssertionError: the sale words and the cut cells while a column waits: expected [ 1, +0 ] to deeply equal [ 1, 2 ]"], [[VALUES, "    if (!willCreate(marked.rows[r]!)) return;\n", '    if (marked.rows[r]!.fate !== "create") return;\n']], screen],
  ["don-vi", "the unit code is still asked about", ["AssertionError: the unit code is asked about: expected 1 to be +0"], [[MARK, "    delete stack.proposed;\n", ""]], rules],
  ["don-vi", "a dropped column goes in as the unit code", ["AssertionError: the dropped column went in as the code: expected"], [[MARK, ' || stack.why === "chosen" || stack.pressed', ""]], rules],
  ["don-vi", "a bare stack chosen by hand is a unit code against the company's memory", ["AssertionError: a way in that main had shut: expected ["], [[MARK, "      if (bare) hold(bare,", "      if (bare && rows.length < 0) hold(bare,"]], asMain],
  ["don-vi", "the tower column itself is a whole code", ["AssertionError: a way in that main had shut: expected ["], [[HELD, "  if (tower === code.index || floor === code.index) return code;\n", ""]], asMain],
  ["don-vi", "the remembered code column chosen again makes no whole code", ["AssertionError: expected 'no-unit-column' to be 'composed'"], [[MARK, "      if (t && (!chosen || isSameCode || (", "      if (t && (!chosen || ("]], rules],
  ["don-vi", "the column that blocks leaves the step once it is chosen as the unit code", ["AssertionError: the column that blocks is not on the step: expected undefined to be truthy"], [[MAPPING, "(!answer || isUnitCode(answer))", "!answer"]], screen],
  ["don-vi", "an answer the company's memory stood over is lost", ["AssertionError: the answer was lost and the column still blocks: expected true to be false"], [[MARK, "    if (unheard.some((index) => !choices.returned?.includes(index)))", "    if (unheard.length > 999)"]], rules],
  ["don-vi", "the ontology says the owner rule sees every column", ["AssertionError: what the rule does not see: expected"], [["ontology/entities/ImportRun.yaml", "This rule reads the name of a column and never its cells, so it does not see every column about an owner: a column", "This rule sees every column about an owner: a column"]], texts],
  ["may-chu", "an import of the older code writes on", ["AssertionError: a batch of an import opened before the row: expected [ 200, undefined ]"], [[STORE, '  if (isOpenedUnasked(run.columns)) return { ok: false, problem: "table-changed" };\n', ""]], doors],
  ["may-chu", "a column nobody answered becomes a field", ["AssertionError: expected [ 201, undefined ] to deeply equal [ 400, 'blocked-cells' ]"], [[MARK, WAITS, '    target: proposed,\n    mark: "fixed",\n    why: as.why,\n']], doors],
  ["may-chu", "another floor and another tower go into the units of the first", ["AssertionError: a unit of the first file taken for one of the second: expected ["], [[MARK, "      if (bare) hold(bare,", "      if (bare && rows.length < 0) hold(bare,"]], doors],
  ["may-chu", "the writing door lets a waiting column by", ["AssertionError: expected [ 200, undefined ] to deeply equal [ 400, 'blocked-cells' ]"], [[STORE, '  if (marked.counts.block > 0) return { ok: false, problem: "blocked-cells" };\n  const agentFullName', "  const agentFullName"]], doors],
  ["may-chu", "a kept cell goes round the gate", ["AssertionError: cells past the gate: expected [ 'dấu-ba', 'dấu-bốn' ]"], [[STORE, 'const out = cellOut({ place: "kept", row, header, raw, value: cell.value });', "const out = { raw, value: cell.value };"]], doors],
  ["may-chu", "a field goes round the gate", ["AssertionError: cells past the gate: expected [ 'dấu-một', 'dấu-hai' ]"], [[STORE, 'cellOut({ place: "field", row, header, raw, value })?.value ?? undefined;', "(void row, void header, void raw, value);"]], doors],
  ["may-chu", "the note goes round the gate", ["AssertionError: cells past the gate: expected [ 'dấu-ba' ] to deeply equal []"], [[STORE, 'cellOut({ place: "note", row, raw: note, value: null })?.raw;', "(void row, note);"]], doors],
];

/** The file with the break in it; words that stand nowhere, or twice, break nothing and are an error. */
function broken(whole, [file, from, to]) {
  const places = whole.split(from).length - 1;
  if (places !== 1) throw new Error(`the break fits ${places} places of ${file}`);
  return whole.replace(from, () => to);
}

// Each edit is written from the whole file: a second one in the same file would undo the first, and break nothing.
for (const [, name, , edits] of BREAKS)
  if (new Set(edits.map(([file]) => file)).size !== edits.length) throw new Error(`${name}: two edits in one file`);

const which = process.argv[2] ?? "";
if (which === "vua") {
  let bad = 0;
  for (const [, name, , edits] of BREAKS)
    for (const edit of edits)
      try {
        broken(readFileSync(join(ROOT, edit[0]), "utf8"), edit);
      } catch (error) {
        bad += 1;
        console.error(`${name}: ${error.message}`);
      }
  console.log(`${BREAKS.length - bad}/${BREAKS.length} breaks fit the code`);
  process.exit(bad === 0 ? 0 : 1);
}
const breaks = BREAKS.filter(([of]) => of === which);
if (breaks.length === 0) {
  console.error("usage: pha.mjs vua | don-vi | may-chu");
  process.exit(2);
}

function sh(cmd, args, opts = {}) {
  const r = spawnSync(cmd, args, { encoding: "utf8", maxBuffer: 256 * 1024 * 1024, ...opts });
  return { status: r.status ?? 1, out: `${r.stdout ?? ""}${r.stderr ?? ""}` };
}

/** The tracked files and the new ones as they stand, with the packages cloned in (copy on write, no space taken). */
function workingCopy() {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), "cot-la-pha-")));
  const files = sh("git", ["-C", ROOT, "ls-files", "-z", "-c", "-o", "--exclude-standard"]);
  if (files.status !== 0) throw new Error(files.out);
  for (const rel of files.out.split("\0").filter(Boolean)) {
    if (!existsSync(join(ROOT, rel))) continue;
    mkdirSync(dirname(join(dir, rel)), { recursive: true });
    cpSync(join(ROOT, rel), join(dir, rel), { verbatimSymlinks: true });
  }
  // Never `.cache`: another run beside this one may be clearing it, and the copy would stop on a file that is gone.
  mkdirSync(join(dir, "node_modules"));
  const packages = readdirSync(join(ROOT, "node_modules")).filter((name) => name !== ".cache");
  const clone = sh("cp", ["-cR", ...packages.map((name) => join(ROOT, "node_modules", name)), join(dir, "node_modules")]);
  if (clone.status !== 0) throw new Error(clone.out);
  // Tests that ask git which files the tree holds find a repository.
  const init = sh("git", ["init", "-q", dir]);
  if (init.status !== 0) throw new Error(init.out);
  return dir;
}

/** What the failed assertions say: vitest's list of failed tests, or playwright's first failure on. */
function failures(out) {
  const start = out.search(/^.*⎯ Failed (?:Tests|Suites) |^ +1\) \[/m);
  return start < 0 ? "" : out.slice(start);
}

let dir;
let ok = true;
try {
  dir = workingCopy();
  const env = { ...process.env, INIT_CWD: dir, PWD: dir, NO_COLOR: "1" };
  for (const [, name, want, edits, [cmd, ...args]] of breaks) {
    const wholes = edits.map((edit) => [join(dir, edit[0]), readFileSync(join(dir, edit[0]), "utf8"), edit]);
    for (const [path, whole, edit] of wholes) writeFileSync(path, broken(whole, edit));
    const r = sh(cmd, args, { cwd: dir, env });
    const said = failures(r.out);
    const missing = want.filter((text) => !said.includes(text));
    if (r.status !== 0 && missing.length === 0) console.log(`${name}: red with «${want.join("», «")}»`);
    else {
      ok = false;
      console.error(`${name}: ${r.status === 0 ? "STAYED GREEN" : `red without «${missing.join("», «")}»`}`);
      console.error(r.out.split("\n").slice(-80).join("\n"));
    }
    for (const [path, whole] of wholes) writeFileSync(path, whole);
  }
} catch (error) {
  ok = false;
  console.error(error instanceof Error ? error.message : String(error));
} finally {
  if (dir) rmSync(dir, { recursive: true, force: true });
}
process.exit(ok ? 0 : 1);
