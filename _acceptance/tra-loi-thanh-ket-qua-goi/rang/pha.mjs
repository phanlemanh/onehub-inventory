#!/usr/bin/env node
// The red side of the measures of tra-loi-thanh-ket-qua-goi. Each line of pha-bang.mjs changes the product in a copy of the tree and
// runs the one test that guards against it: a break is seen when the run is red, the failed assertion says the pinned words and the
// product answered instead of falling over (sap.ts); a break of one layer of two when the run is green and did run. The copy lives in the system's temporary folder and is removed at the end;
// neither the working tree nor a migration of the repository is touched.
//   node pha.mjs E5 [E7…]          every break of these evals; DB_LANE and DB_PORT name the lane of Postgres
//   node pha.mjs nhe E5 [E7…]      only those whose test needs no database
//   node pha.mjs trinh-duyet E5…   the breaks that need the browser (pha.pw.ts), one after another on one dev server
//   node pha.mjs vua               asks of every break whether it still fits the code that runs, compiles, and has a test to run: no test is run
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
import { stripVTControlCharacters } from "node:util";

// tsx brings it.
import { transformSync } from "esbuild";

import { assertionsWith, fellOver, misread } from "./sap.ts";
import { BREAKS } from "./pha-bang.mjs";
import { broken, lastOf } from "./pha-di-tru.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const RANG = "_acceptance/tra-loi-thanh-ket-qua-goi/rang";
const MIGRATIONS = "db/migrations";
const [first, ...rest] = process.argv.slice(2);
const mode = ["vua", "nhe", "trinh-duyet"].includes(first) ? first : "";
const ids = mode ? rest : [first, ...rest].filter(Boolean);
if ((mode !== "vua" && ids.length === 0) || ids.some((id) => !/^E([1-9]|11)$/.test(id))) {
  console.error("usage: pha.mjs vua | [nhe | trinh-duyet] E1..E9 | E11");
  process.exit(2);
}

function sh(cmd, args, opts = {}) {
  const r = spawnSync(cmd, args, { encoding: "utf8", maxBuffer: 256 * 1024 * 1024, ...opts });
  return { status: r.status ?? 1, out: `${r.stdout ?? ""}${r.stderr ?? ""}` };
}

/** The files these edits change, whole, with every edit in. Throws where one fits nowhere, or twice. */
function changed(dir, { edits = [], rules = [], sql }) {
  const files = new Map();
  const now = (rel) => files.get(rel) ?? readFileSync(join(dir, rel), "utf8");
  for (const [rel, from, to] of edits) {
    const text = now(rel);
    const times = text.split(from).length - 1;
    if (times !== 1) throw new Error(`${rel}: stands ${times} times: ${from.trim().slice(0, 90)}`);
    if (from === to) throw new Error(`${rel}: changes nothing`);
    files.set(rel, text.replace(from, () => to));
  }
  for (const [kind, name, from, to] of rules) {
    const found = lastOf(kind, name, join(dir, MIGRATIONS));
    const rel = found.path.slice(dir.length + 1);
    if (files.has(rel)) throw new Error(`${rel}: two rules of one file in one break`);
    files.set(rel, found.sql.slice(0, found.at) + broken(found, from, to) + found.sql.slice(found.end));
  }
  if (sql) {
    const last = readdirSync(join(dir, MIGRATIONS)).filter((f) => f.endsWith(".sql")).sort().at(-1);
    files.set(`${MIGRATIONS}/${last}`, `${now(`${MIGRATIONS}/${last}`)}\n${sql}\n`);
  }
  if (files.size === 0) throw new Error("breaks nothing");
  return files;
}

/** Broken code that does not compile runs no test and is red all the same: it has to be a break of what the product does. */
function compiles(files) {
  for (const [rel, text] of files) {
    const loader = /\.tsx$/.test(rel) ? "tsx" : /\.(ts|mjs)$/.test(rel) ? "ts" : undefined;
    if (!loader) continue;
    try {
      transformSync(text, { loader, jsx: "automatic", logLevel: "silent" });
    } catch (error) {
      throw new Error(`${rel} does not compile when broken: ${error.errors?.[0]?.text ?? error}`, {
        cause: error,
      });
    }
  }
}

/** Every test of these files by its whole name, `it.each` filled in: asked with a filter that fits none, so that none runs. */
function testNames(files) {
  const names = new Map();
  const tam = mkdtempSync(join(tmpdir(), "zl6-ten-"));
  try {
    for (const db of [true, false]) {
      const some = files.filter((file) => file.startsWith("tests/db/") === db);
      const config = db ? ["-c", "vitest.db.config.ts"] : ["--coverage.enabled=false"];
      const out = join(tam, `${db}.json`);
      const asked = ["--reporter=json", `--outputFile=${out}`, "-t", "no test has this name"];
      const r = sh("npx", ["vitest", "run", ...config, ...asked, ...some], { cwd: ROOT });
      if (!existsSync(out)) throw new Error(`the names of the tests were not read\n${r.out.slice(-1500)}`);
      for (const { name, assertionResults } of JSON.parse(readFileSync(out, "utf8")).testResults) {
        const whole = assertionResults.map((one) => [...one.ancestorTitles, one.title]);
        names.set(name.slice(ROOT.length + 1), whole.flatMap((one) => [one.join(" "), one.join(" > ")]));
      }
    }
  } finally {
    rmSync(tam, { recursive: true, force: true });
  }
  return names;
}

/** The names a test file gives its tests, as far as they are written out. */
const namesIn = (file) => readFileSync(join(ROOT, file), "utf8");

/** Every break against the code as it stands; one that fits nowhere is said and is an error. */
async function fit() {
  const misfits = [];
  const names = testNames([...new Set(BREAKS.map(({ check }) => check[0]))]);
  const look = (name, run) => {
    try {
      run();
    } catch (error) {
      misfits.push(`${name}: ${error instanceof Error ? error.message : error}`);
    }
  };
  for (const one of BREAKS)
    look(`${one.of} ${one.name}`, () => {
      compiles(changed(ROOT, one));
      if (!names.get(one.check[0])?.some((name) => name.includes(one.check[1])))
        throw new Error(`${one.check[0]} has no test «${one.check[1]}»`);
      if (Boolean(one.want) === Boolean(one.stays)) throw new Error("either `want` or `stays`");
      // A name is looked for letter by letter: one that was meant as a pattern would run no test at all.
      if (/\||\.\*/.test(one.check[1])) throw new Error(`«${one.check[1]}» is a pattern`);
      const text = namesIn(one.check[0]);
      // «said: which case»: the test puts the two together while it runs.
      if (one.want && !one.want.split(": ").every((part) => text.includes(part))) throw new Error(`${one.check[0]} never says «${one.want}»`);
    });
  const { BROWSER_BREAKS } = await import("./pha-bang-trinh-duyet.mjs");
  for (const one of BROWSER_BREAKS)
    look(`(trinh-duyet) ${one.of} ${one.name}`, () => {
      // A rule of the database is broken where the scene runs: Postgres itself says there when it does not hold it.
      if (one.edits.length > 0) compiles(changed(ROOT, one));
      else if (!one.sql) throw new Error("breaks nothing");
      const [file, start] = one.scene;
      const text = namesIn(`tests/e2e-db/goi-y-tra-loi-${file}.ts`);
      if (text.split(`"${start}`).length !== 2) throw new Error(`${file}: no one scene starts with «${start}»`);
      const said = one.words ? namesIn(one.words) : text;
      if (!one.want.split(": ").every((part) => said.includes(part))) throw new Error(`${one.words ?? file} never says «${one.want}»`);
    });
  // What evals.yaml says a measure turns red with, one break of that very eval has to be seen by. E10 pins its own in chay.sh.
  const evals = readFileSync(join(ROOT, RANG, "../evals.yaml"), "utf8").split(/^ {2}- id: /m).slice(1);
  let promised = 0;
  for (const text of evals) {
    const id = text.slice(0, text.indexOf("\n"));
    const red = /Chiều đỏ:(.*)/.exec(text)?.[1] ?? "";
    for (const [, words] of red.matchAll(/«([^»]+)»/g)) {
      promised += 1;
      const pinned =
        id === "E10"
          ? readFileSync(join(ROOT, RANG, "chay.sh"), "utf8").includes(`do_ghim "${words}"`)
          : [...BREAKS, ...BROWSER_BREAKS].some(({ of, want }) => of === id && (want === words || want?.startsWith(`${words}: `)));
      if (!pinned) misfits.push(`${id}: no break is pinned to «${words}», which evals.yaml promises`);
    }
  }
  if (promised === 0) misfits.push("evals.yaml promises no red side: it was not read");
  for (const said of misread()) misfits.push(`sap.ts takes this for the other kind: ${said}`);
  for (const line of misfits) console.error(line);
  const all = BREAKS.length + BROWSER_BREAKS.length;
  console.log(`${all} breaks, ${promised} red sides promised: ${misfits.length} do not fit the code that runs`);
  return misfits.length === 0;
}

/** The tracked files and the new ones as they stand, with the packages cloned in (copy on write, no space taken). */
function workingCopy() {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), "zl6-pha-")));
  const files = sh("git", ["-C", ROOT, "ls-files", "-z", "-c", "-o", "--exclude-standard"]);
  if (files.status !== 0) throw new Error(files.out);
  for (const rel of files.out.split("\0").filter(Boolean)) {
    if (!existsSync(join(ROOT, rel))) continue;
    mkdirSync(dirname(join(dir, rel)), { recursive: true });
    cpSync(join(ROOT, rel), join(dir, rel), { verbatimSymlinks: true });
  }
  // Never .cache: another run beside this one empties it, and a file that goes while it is copied fails the whole copy.
  const packages = join(ROOT, "node_modules");
  const names = readdirSync(packages).filter((name) => name !== ".cache");
  mkdirSync(join(dir, "node_modules"));
  const from = names.map((name) => join(packages, name));
  const clone = sh("cp", ["-cR", ...from, join(dir, "node_modules")]);
  if (clone.status !== 0) throw new Error(clone.out);
  // The browser suite asks git which records a run changed (tests/e2e-db/canh-ho-so.ts).
  const init = sh("git", ["init", "-q", dir]);
  if (init.status !== 0) throw new Error(init.out);
  return dir;
}

/** Writes the broken files into the copy, and gives back what stood there. */
function breakIn(dir, one) {
  const files = changed(dir, one);
  const whole = [...files.keys()].map((rel) => [rel, readFileSync(join(dir, rel), "utf8")]);
  for (const [rel, text] of files) writeFileSync(join(dir, rel), text);
  return whole;
}

/** The part of a run's output that tells its failures: the list of failed tests. */
function failures(out) {
  const plain = stripVTControlCharacters(out);
  const start = plain.search(/^.*⎯ Failed (?:Tests|Suites) /m);
  return start < 0 ? "" : plain.slice(start);
}

/** What the failed assertions say, for whoever reads the log: their first line, and what they got that they should not have. */
const saidRed = (out) =>
  out
    .split("\n")
    .filter((line) => /^\s*(→ )?\w*Error: |^\+ /.test(line))
    .join("\n");

function seen({ want, stays, name, check: [file, only] }, dir, env) {
  const config = file.startsWith("tests/db/") ? ["-c", "vitest.db.config.ts"] : ["--coverage.enabled=false"];
  const pattern = only.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  // A run clears what dead runs left in the shared temporary folder, and two that do so at once fall over: each has its own.
  const tam = mkdtempSync(join(dir, ".git", "tam-"));
  const r = sh("npx", ["vitest", "run", ...config, "--maxWorkers=1", file, "-t", pattern], {
    cwd: dir,
    env: { ...env, TMPDIR: tam },
  });
  const ran = /^\s*Tests\s.*\b[1-9]\d* (?:passed|failed)/m.test(r.out);
  if (stays && r.status === 0 && ran) {
    console.log(`${name}: still refused, by the other layer`);
    return true;
  }
  if (r.out.includes("migrate.sh ")) {
    console.error(`${name}: THE DATABASE DOES NOT TAKE THE BREAK\n${r.out.match(/^.*(?:ERROR|lỗi).*$/gm)?.slice(0, 4).join("\n") ?? ""}`);
    return false;
  }
  const pinned = want && r.status !== 0 ? assertionsWith(failures(r.out), want) : [];
  const real = pinned.find((said) => !fellOver(said));
  if (real !== undefined) {
    // In its own words, so that whoever reads the log can judge again whether the product answered or fell over.
    console.log(`${name}: red with «${want}»\n${real.replace(/^/gm, "    | ")}`);
    return true;
  }
  if (pinned.length > 0) {
    console.error(`${name}: THE PRODUCT FELL OVER, «${fellOver(pinned[0])}»: this break proves nothing`);
    console.error(pinned[0]);
    return false;
  }
  const what = !ran
    ? "NO TEST RAN"
    : stays
      ? "RED WITH ONE LAYER GONE"
      : r.status === 0
        ? "STAYED GREEN"
        : `red without «${want}»`;
  console.error(`${name}: ${what}`);
  console.error(saidRed(r.out).split("\n").slice(0, 12).join("\n") || r.out.slice(-1500));
  return false;
}

if (mode === "vua") process.exit((await fit()) ? 0 : 1);

let dir;
let failed = 0;
try {
  dir = workingCopy();
  const env = { ...process.env, NO_COLOR: "1", ANTHROPIC_API_KEY: "", ZALO_BAN_SAO: dir, INIT_CWD: dir, PWD: dir };
  if (mode === "trinh-duyet") {
    // What pha.pw.ts asks to know which code the dev server serves.
    mkdirSync(join(dir, "src/app/api/pha-do"), { recursive: true });
    writeFileSync(
      join(dir, "src/app/api/pha-do/route.ts"),
      'export const dynamic = "force-dynamic";\nexport const GET = () => new Response("goc");\n',
    );
    // The dev server of the copy looks at the files itself: macOS tells it of a change late when the machine is busy.
    const head = "const config: NextConfig = {\n";
    breakIn(dir, { edits: [["next.config.ts", head, `${head}  watchOptions: { pollIntervalMs: 500 },\n`]] });
    const r = spawnSync(
      "npx",
      ["playwright", "test", "-c", `${RANG}/playwright.config.ts`, "--grep", `(${ids.join("|")}) `],
      { cwd: dir, env: { ...env, ZL6_RANG: "pha.pw.ts" }, stdio: "inherit" },
    );
    if (r.status !== 0) failed += 1;
  } else {
    const mine = BREAKS.filter(({ of }) => ids.includes(of)).filter(
      ({ check }) => mode !== "nhe" || !check[0].startsWith("tests/db/"),
    );
    for (const id of ids)
      if (!mine.some(({ of }) => of === id)) throw new Error(`no break of ${id}${mode && ` in ${mode}`}`);
    for (const one of mine) {
      let whole = [];
      try {
        whole = breakIn(dir, one);
        if (!seen({ ...one, name: `${one.of} ${one.name}` }, dir, env)) failed += 1;
      } catch (error) {
        failed += 1;
        console.error(`${one.of} ${one.name}: ${error instanceof Error ? error.message : error}`);
      }
      for (const [rel, text] of whole) writeFileSync(join(dir, rel), text);
    }
    console.log(`${mine.length - failed}/${mine.length} breaks were seen`);
  }
} catch (error) {
  failed += 1;
  console.error(String(error instanceof Error ? error.message : error));
} finally {
  if (dir) rmSync(dir, { recursive: true, force: true });
}
process.exit(failed === 0 ? 0 : 1);
