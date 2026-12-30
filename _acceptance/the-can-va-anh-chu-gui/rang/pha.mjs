#!/usr/bin/env node
// The red side of the measures of the-can-va-anh-chu-gui: `node pha.mjs E3`, or a few evals at once. Each line of BREAKS changes the
// product in a copy of the tree and runs the one test that guards against it: the assertion that carries the words of the line has to
// be the one that is red, on an answer and not on a crash (do.ts), or, where another layer still holds the harm (`want: null`), to run and stay green. The copy is in
// the system's temporary folder and is removed at the end; the working tree is never written. Lane Postgres: DB_LANE, DB_PORT.
// `node pha.mjs trinh-duyet E4` runs the breaks that need the browser and the service (pha.pw.ts), one after another on one server.
// `node pha.mjs trang-thai` runs those of the state table (E9): the browser, and no database.
// `node pha.mjs nhe` runs every break whose test needs neither a database nor a browser.
// `node pha.mjs bang` writes the table of chieu-do.md: what evals.yaml promises to be red, the break and the words.
// `node pha.mjs vua` asks of every break whether it still fits the code and its test is still there: a second, and no database.
import { spawnSync } from "node:child_process";
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { promises, table } from "./chieu-do.mjs";
import { broken, definitionOf, replaceOnce } from "./di-tru.ts";
import { failures, heard, misreadRuns, wrongRun } from "./do.ts";
import { BROWSER_BREAKS } from "./pha-bang-trinh-duyet.ts";
import { BREAKS } from "./pha-bang.mjs";
import { STATE_BREAKS } from "./pha-bang-trang-thai.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const RANG = "_acceptance/the-can-va-anh-chu-gui/rang";
const STATES = "tests/e2e/the-can-anh.spec.ts";
const [first, ...rest] = process.argv.slice(2);
const isId = (id) => /^E[1-8]$/.test(id);
const needsDatabase = ({ check: [file] }) => file.startsWith("tests/db/");

if (first === "vua" && rest.length === 0) process.exit(fit() ? 0 : 1);
if (first === "bang" && rest.length === 0) {
  console.log(table(ROOT));
  process.exit(0);
}
const inBrowser = first === "trinh-duyet";
const ids = inBrowser ? rest : [first, ...rest].filter(Boolean);
const word = ["nhe", "trang-thai"].includes(first) && rest.length === 0 ? first : null;
if (!word && (ids.length === 0 || !ids.every(isId))) {
  console.error("usage: pha.mjs vua | bang | nhe | trang-thai | [trinh-duyet] E1..E8");
  process.exit(2);
}

function sh(cmd, args, opts = {}) {
  const r = spawnSync(cmd, args, { encoding: "utf8", maxBuffer: 256 * 1024 * 1024, ...opts });
  if (r.error) throw r.error;
  return { status: r.status ?? 1, out: `${r.stdout ?? ""}${r.stderr ?? ""}` };
}

/** The tracked files and the new ones as they stand, with the packages cloned in (copy on write, no space taken). */
function workingCopy() {
  const to = realpathSync(mkdtempSync(join(tmpdir(), "the-can-anh-pha-")));
  dir = to;
  const files = sh("git", ["-C", ROOT, "ls-files", "-z", "-c", "-o", "--exclude-standard"]);
  if (files.status !== 0) throw new Error(files.out);
  for (const rel of files.out.split("\0").filter(Boolean)) {
    if (!existsSync(join(ROOT, rel))) continue;
    mkdirSync(dirname(join(to, rel)), { recursive: true });
    cpSync(join(ROOT, rel), join(to, rel), { verbatimSymlinks: true });
  }
  // Never `.cache`: another run beside this one may be clearing it, and the copy would stop on a file that is gone.
  mkdirSync(join(to, "node_modules"));
  const packages = readdirSync(join(ROOT, "node_modules")).filter((name) => name !== ".cache");
  const clone = sh("cp", ["-cR", ...packages.map((name) => join(ROOT, "node_modules", name)), join(to, "node_modules")]);
  if (clone.status !== 0) throw new Error(clone.out);
  // The browser suite asks git which records a run changed (tests/e2e-db/canh-ho-so.ts).
  const init = sh("git", ["init", "-q", to]);
  if (init.status !== 0) throw new Error(init.out);
}

function escaped(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Every break against the code as it stands; one that fits nowhere, or whose test is gone, is said and is an error. */
function fit() {
  const misfits = [];
  const look = (name, change) => {
    try {
      change();
    } catch (error) {
      misfits.push(`${name}: ${error instanceof Error ? error.message : error}`);
    }
  };
  /** The test itself, from its name to the next one: named once, and one assertion of it carries the words. */
  const guarded = (file, named, want) => {
    // A filter of vitest or Playwright reads this one as «or»: a name with it can choose no test at all, and end with 0.
    if (named.includes("|")) throw new Error(`«${named}» holds a bar`);
    const [, own, ...again] = readFileSync(join(ROOT, file), "utf8").split(named);
    if (own === undefined || again.length > 0)
      throw new Error(
        `${own === undefined ? 0 : again.length + 1} tests of ${file} are named «${named}»`,
      );
    const body = own.split(/^(?:\s*(?:it|test|describe)\b[^\n]*\(| {2}(?:\[?["`]E\d))/m)[0];
    if (want !== null && !new RegExp(`["\`]${escaped(want)}["\`:]`).test(body))
      throw new Error(`no assertion of «${named}» says «${want}»`);
  };
  for (const {
    of,
    name,
    want,
    edits,
    check: [file, only],
  } of BREAKS)
    look(`${of} ${name}`, () => {
      broken(ROOT, edits);
      guarded(file, only, want);
    });
  for (const [name, { of, scene, want, files = [], objects = [] }] of Object.entries(
    BROWSER_BREAKS,
  ))
    look(`(trinh-duyet) ${name}`, () => {
      broken(ROOT, files);
      for (const [object, from, to] of objects)
        replaceOnce(definitionOf(ROOT, object), from, to, object);
      guarded(`tests/e2e-db/the-can-anh-${of}.ts`, `"${scene}`, want);
    });
  for (const { name, edits, only } of STATE_BREAKS)
    look(`(trang-thai) ${name}`, () => {
      broken(ROOT, edits);
      if (
        !readFileSync(join(ROOT, STATES), "utf8").includes(only.replace(/light$/, "${colorScheme}"))
      )
        throw new Error(`no test of ${STATES} is named «${only}»`);
    });
  // An eval with no break of its own, or with none of its scenes, would only ever be asked whether it is green.
  for (const id of ["E1", "E2", "E3", "E4", "E5", "E6", "E7", "E8"]) {
    if (!BREAKS.some(({ of }) => of === id)) misfits.push(`${id}: no break`);
    if (!Object.keys(BROWSER_BREAKS).some((name) => name.startsWith(`${id} `)))
      misfits.push(`${id}: no break of a scene`);
  }
  for (const { id, words, by } of promises(ROOT))
    if (by.length === 0)
      misfits.push(`${id}: evals.yaml promises «${words}», and no break asks for it`);
  for (const run of misreadRuns()) misfits.push(`do.ts takes this for the other kind: ${run}`);
  for (const line of misfits) console.error(line);
  const all = BREAKS.length + Object.keys(BROWSER_BREAKS).length + STATE_BREAKS.length;
  console.log(`${all - misfits.length}/${all} breaks fit the code that runs`);
  return misfits.length === 0;
}

/** Writes the files with these edits into the copy, and gives back what stood there. */
function breakIn(edits) {
  const changed = broken(dir, edits);
  const whole = [...changed.keys()].map((rel) => [rel, readFileSync(join(dir, rel), "utf8")]);
  for (const [rel, text] of changed) writeFileSync(join(dir, rel), text);
  return whole;
}

/** What the failed assertions say: their first line, and what they got that they should not have. Not the code around them. */
const saidRed = (out) =>
  out
    .split("\n")
    .filter((line) => /^\s*(→ )?(\w*[Ee]rror: |Serialized Error: )|^\s*\+ /.test(line))
    .join("\n");
const ran = (out, how) =>
  Number(
    new RegExp(`(\\d+) ${how}`).exec(
      /^\s*(Tests .*|\d+ (passed|failed).*)$/m.exec(out)?.[0] ?? "",
    )?.[1] ?? 0,
  );

function seen({ name, want }, { status, out }) {
  if (want === null) {
    // A name that fits no test ends with 0 as well: something has to have run.
    if (status === 0 && ran(out, "passed") > 0) {
      console.log(`${name}: still blocked`);
      return true;
    }
    console.error(`${name}: ${status === 0 ? "NOTHING RAN" : "NOT BLOCKED ANY MORE"}`);
  } else {
    const wrong = status === 0 ? "STAYED GREEN" : wrongRun(failures(out), want);
    if (wrong === null) {
      console.log(`${name}: red with «${want}»\n${heard(out, want)}`);
      return true;
    }
    console.error(
      `${name}: ${ran(out, "passed") + ran(out, "failed") > 0 ? wrong : "NOTHING RAN"}`,
    );
  }
  console.error(saidRed(out).split("\n").slice(0, 12).join("\n") || out.slice(-1500));
  return false;
}

function unitOrDatabase(one, env) {
  const [file, only] = one.check;
  const config = needsDatabase(one) ? ["-c", "vitest.db.config.ts"] : ["--coverage.enabled=false"];
  const args = ["vitest", "run", ...config, "--maxWorkers=1", file, "-t", escaped(only)];
  return seen(one, sh("npx", args, { cwd: dir, env }));
}
function statePage(one, env) {
  const args = ["playwright", "test", STATES, "--project=1440", "--grep", escaped(one.only)];
  return seen(one, sh("npx", args, { cwd: dir, env: { ...env, DATABASE_URL: "" } }));
}

/** Each break in the whole copy, one after another; a file is put back whatever happened. */
function each(breaks, look, env) {
  if (breaks.length === 0) throw new Error("no break was asked for");
  let missed = 0;
  for (const one of breaks) {
    let whole = [];
    const name = `${one.of} ${one.name}`;
    try {
      whole = breakIn(one.edits);
      if (!look({ ...one, name }, env)) missed += 1;
    } catch (error) {
      missed += 1;
      console.error(`${name}: ${error instanceof Error ? error.message : error}`);
    }
    for (const [rel, text] of whole) writeFileSync(join(dir, rel), text);
  }
  console.log(`${breaks.length - missed}/${breaks.length} breaks behaved as written`);
  return missed;
}

let dir;
let failed = 0;
try {
  workingCopy();
  const env = {
    ...process.env,
    NO_COLOR: "1",
    FORCE_COLOR: "0",
    ZALO_BAN_SAO: dir,
    INIT_CWD: dir,
    PWD: dir,
  };
  if (inBrowser) {
    for (const id of ids)
      if (!Object.keys(BROWSER_BREAKS).some((name) => name.startsWith(`${id} `)))
        throw new Error(`no break of a scene of ${id}`);
    // What pha.pw.ts asks to know which code the dev server serves.
    mkdirSync(join(dir, "src/app/api/pha-do"), { recursive: true });
    writeFileSync(
      join(dir, "src/app/api/pha-do/route.ts"),
      'export const dynamic = "force-dynamic";\nexport const GET = () => new Response("goc");\n',
    );
    // The dev server of the copy looks at the files itself: macOS tells it of a change late when the machine is busy.
    breakIn([
      [
        "next.config.ts",
        "const config: NextConfig = {\n",
        "const config: NextConfig = {\n  watchOptions: { pollIntervalMs: 500 },\n",
      ],
    ]);
    const r = spawnSync(
      "npx",
      ["playwright", "test", "-c", `${RANG}/playwright.config.ts`, "--grep", `(${ids.join("|")}) `],
      { cwd: dir, env: { ...env, ZALO_RANG: "pha.pw.ts" }, stdio: "inherit" },
    );
    if (r.status !== 0) failed += 1;
  } else if (word === "trang-thai") failed += each(STATE_BREAKS, statePage, env);
  else {
    for (const id of word ? [] : ids)
      if (!BREAKS.some(({ of }) => of === id)) throw new Error(`no break of ${id}`);
    const mine = BREAKS.filter((one) => (word ? !needsDatabase(one) : ids.includes(one.of)));
    failed += each(mine, unitOrDatabase, env);
  }
} catch (error) {
  failed += 1;
  console.error(String(error instanceof Error ? error.message : error));
} finally {
  if (dir) rmSync(dir, { recursive: true, force: true });
}
process.exit(failed === 0 ? 0 : 1);
