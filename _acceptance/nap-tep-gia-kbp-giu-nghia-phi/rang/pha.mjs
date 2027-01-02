#!/usr/bin/env node
// Break runs of nap-tep-gia-kbp-giu-nghia-phi: `node pha.mjs E1 … E6 | E9`, or `vua` to ask only whether each break still fits the code.
// The runner is the one of nap-tep-cot-la-cho-bam-giu: it works on a copy of the tree in the system's temporary folder, removed at
// the end and when a signal stops the run. Exit 0 only when every break turned its check red with every pinned text, said by
// a failed assertion. Lane Postgres: DB_LANE, DB_PORT.
import { spawn, spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const I = "src/modules/imports";
const MARK = `${I}/mark.ts`;
const STORE = `${I}/store.ts`;
const HTTP = `${I}/imports-http.ts`;
const TARGETS = `${I}/targets.ts`;
const ROW = "nap-tep-gia-kbp-giu-nghia-phi";
const rules = ["npx", "vitest", "run", "--coverage.enabled=false", `tests/${ROW}.test.ts`];
const screen = ["npx", "vitest", "run", "--coverage.enabled=false", `tests/${ROW}-man.test.tsx`];
/** The cases of the Postgres file whose red a break pins, and no others: a pattern that fits none leaves the run green, an error here. */
const doors = (pattern) => ["npx", "vitest", "run", "-c", "vitest.db.config.ts", `tests/db/${ROW}.db.test.ts`, "-t", pattern];
const browser = ["npx", "playwright", "test", "-c", "playwright.db.config.ts", `tests/e2e-db/${ROW}.spec.ts`, "--project=1440", "--retries=0", "-g", "nothing pressed"];

const SAYS = "if (implies && isListPrice(c.target)) c.implies = implies;";
const ONLY_DICTIONARY = [[MARK, SAYS, SAYS.replace("implies &&", 'implies && c.why === "header-dictionary" &&')]];
const GUESSED_PASTE = [[MARK, "if (!choices.pasted)", "if (!pinned)"]];
const DEFAULT = "chosen?.learnLabel ?? !(";
const WRITES = "if (col.implies && l.feeInclusion === null)";
// The way of every column of a row, before the writer leaves out one that goes nowhere; and the way of one kept in a field.
const EVERY = "if (!col.target || value === null) return;";
const IN_A_FIELD = 'if ("custom" in col.target) {';
const REREADS = 'if (/KBP$/.test(col.header) && l.feeInclusion === null) l.feeInclusion = "Excluded";';

/** [which eval, what is broken, the texts its red has to say, the edits [file, from, to], the check]. */
const BREAKS = [
  ["E1", "the fee comes only with the dictionary's own way", ["AssertionError: the fee meaning is lost (mau-nhap, khong-co-o)", "AssertionError: the fee meaning is lost (ten-rieng, khong-co-o)", "AssertionError: the fee meaning is lost (nguoi-chon-lai, de-nguyen)"], ONLY_DICTIONARY, rules],
  ["E1", "the fee comes whatever the column goes into", ["AssertionError: a dropped column still sets the fee"], [[MARK, SAYS, "if (implies) c.implies = implies;"]], rules],
  ["E1", "the two names say each other's fee", ["AssertionError: the fee meaning is swapped"], [[TARGETS, '"Excluded" } },\n  "gia bp": { target: "Listing.listPrice", implies: { feeInclusion: "Included" } }', '"Included" } },\n  "gia bp": { target: "Listing.listPrice", implies: { feeInclusion: "Excluded" } }']], rules],
  ["E1", "the box comes back ticked once the person picks the column", ["AssertionError: the box is ticked again after a pick: expected true to be false"], [[MARK, DEFAULT, "chosen?.learnLabel ?? !(!chosen && "]], rules],
  ["E2", "the fee comes only with the dictionary's own way", ["AssertionError: the second import wrote no fee condition"], ONLY_DICTIONARY, doors("moi duong: «Giá KBP».* the first import")],
  ["E9", "the writer reads the header of every column again, a dropped one too", ["dropped: a dropped column wrote the fee"], [[STORE, EVERY, `${REREADS}\n      ${EVERY}`]], doors("cot khac: .* dropped, kept")],
  ["E9", "the writer reads the header of a column kept in a field", ["field: a dropped column wrote the fee"], [[STORE, IN_A_FIELD, `${IN_A_FIELD}\n        ${REREADS}`]], doors("cot khac: .* dropped, kept")],
  ["E3", "the header speaks over the fee column", ["AssertionError: the header overrode the fee cell"], [[STORE, WRITES, "if (col.implies)"]], doors("cot phi: ")],
  ["E4", "the door loses the mark of a pasted block", ["AssertionError: a pasted listing got a fee condition"], [[HTTP, "  ...(c.pasted ? { pasted: c.pasted } : {}),\n", ""]], doors("dan vao luoi: ")],
  ["E4", "a paste is guessed from the boxes", ["AssertionError: a file with every box unticked is taken for a paste"], GUESSED_PASTE, doors("dan vao luoi: ")],
  ["E4", "a page opened before this row is not known by the name it sends", ["AssertionError: a paste from a page opened before got a fee condition"], [[STORE, "input.fileName === PASTE_ADD_COPY.fileName ?", "false ?"]], doors("dan vao luoi: .* opened before")],
  ["E4", "the mark of a paste goes into the choices the batches are held to", ["AssertionError: the old page cannot write"], [[STORE, "tableHash(input.headers, input.choices, input.about),\n      slices", "tableHash(input.headers, choices, input.about),\n      slices"]], doors("dan vao luoi: .* opened before")],
  ["E5", "the box of the fee header starts ticked", ["AssertionError: the box of the fee header is ticked"], [[MARK, DEFAULT, "chosen?.learnLabel ?? !(false && "]], screen],
  ["E5", "a paste is guessed from the boxes", ["AssertionError: a file with every box unticked lost the fee"], GUESSED_PASTE, screen],
  ["E6", "the fee comes only with the dictionary's own way", ["Về tay is empty after the second import"], ONLY_DICTIONARY, browser],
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
  console.error("usage: pha.mjs vua | E1 | E2 | E3 | E4 | E5 | E6 | E9");
  process.exit(2);
}

function sh(cmd, args, opts = {}) {
  const r = spawnSync(cmd, args, { encoding: "utf8", maxBuffer: 256 * 1024 * 1024, ...opts });
  return { status: r.status ?? 1, out: `${r.stdout ?? ""}${r.stderr ?? ""}` };
}

let child;
/** As `sh`, but a signal is heard while it runs. The command leads a group of its own, so its workers stop with it. */
function run(cmd, args, opts) {
  return new Promise((done) => {
    child = spawn(cmd, args, { ...opts, detached: true, stdio: ["ignore", "pipe", "pipe"] });
    const parts = [];
    child.stdout.on("data", (part) => parts.push(part));
    child.stderr.on("data", (part) => parts.push(part));
    child.on("error", (error) => done({ status: 1, out: error.message }));
    child.on("close", (status) => done({ status: status ?? 1, out: Buffer.concat(parts).toString("utf8") }));
  });
}

/** The tracked files and the new ones as they stand, with the packages cloned in (copy on write, no space taken). */
function workingCopy() {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), "gia-kbp-pha-")));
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
for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"])
  process.on(signal, () => {
    try {
      if (child?.pid && child.exitCode === null) process.kill(-child.pid, "SIGKILL");
    } catch {
      // The group is gone already.
    }
    if (dir) rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
    console.error(`stopped by ${signal}, the copy is removed`);
    process.exit(1);
  });
try {
  dir = workingCopy();
  const env = { ...process.env, INIT_CWD: dir, PWD: dir, NO_COLOR: "1" };
  for (const [, name, want, edits, [cmd, ...args]] of breaks) {
    const wholes = edits.map((edit) => [join(dir, edit[0]), readFileSync(join(dir, edit[0]), "utf8"), edit]);
    for (const [path, whole, edit] of wholes) writeFileSync(path, broken(whole, edit));
    const r = await run(cmd, args, { cwd: dir, env });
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
