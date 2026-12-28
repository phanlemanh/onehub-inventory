#!/usr/bin/env node
// The red side of the measures of nhan-chu-nha-tu-hom-nay: `node pha.mjs E2`, or a few evals at once. Each line of BREAKS changes the
// product in a copy of the tree, runs the one test that guards against it and asks for the message pinned in evals.yaml, on the line
// of the failed assertion and nowhere else. The copy is in the system's temporary folder and is removed at the end; neither the
// working tree nor a migration of the repository is touched. Lane Postgres: DB_LANE, DB_PORT.
// `node pha.mjs vua` asks of every break of the table whether it still fits the code that runs.
// `node pha.mjs trinh-duyet E1` runs the breaks that need the browser and the service (pha.pw.ts), one after another on one dev server.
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

import { broken } from "./di-tru.ts";
import { BREAKS } from "./pha-bang.mjs";
import { assertionsWith, fellOver, misread } from "./sap.ts";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const RANG = "_acceptance/nhan-chu-nha-tu-hom-nay/rang";
/** What this record asks of sap.ts besides its own list; sap.ts itself is the file of so-co-zalo-va-ket-ban (row ZL-4), unchanged. */
const SAMPLES = [
  ["AssertionError: x: expected [ 200, 500 ] to deeply equal [ 200, 409 ]", true],
  ["AssertionError: x: expected [ 500, { error: 'server-error' } ] to deeply equal [ 200, {} ]", true],
  ["AssertionError: x\n- Expected\n+ Received\n-   200,\n+   500,", true],
  ["AssertionError: x: expected [ 200, 200 ] to deeply equal [ 200, 500 ]", false],
  ["AssertionError: x\n+   1500,", false],
  ["Error: x\n\nExpected: 409\nReceived: 500", true],
  ["Error: x\n\nExpected: 500\nReceived: 409", false],
  ["AssertionError: x: expected 'server-error' to be 'stale'", true],
  ["AssertionError: x: expected 'stale' to be 'server-error'", false],
  ["AssertionError: x: expected '23505' to be '42501'", true],
];
const [first, ...rest] = process.argv.slice(2);
if (first === "vua") process.exit(fit() ? 0 : 1);
const inBrowser = first === "trinh-duyet";
const ids = inBrowser ? rest : [first, ...rest].filter(Boolean);
if (ids.length === 0 || ids.some((id) => !/^E([1-9]|1[01])$/.test(id))) {
  console.error("usage: pha.mjs vua | [trinh-duyet] E1..E11");
  process.exit(2);
}

function sh(cmd, args, opts = {}) {
  const r = spawnSync(cmd, args, { encoding: "utf8", maxBuffer: 256 * 1024 * 1024, ...opts });
  return { status: r.status ?? 1, out: `${r.stdout ?? ""}${r.stderr ?? ""}` };
}

/** The tracked files and the new ones as they stand, with the packages cloned in (copy on write, no space taken). */
function workingCopy() {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), "nhan-pha-")));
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

/** Writes the files with these edits into the copy, and gives back what stood there. */
function breakIn(dir, edits) {
  const changed = broken(dir, edits);
  const whole = [...changed.keys()].map((rel) => [rel, readFileSync(join(dir, rel), "utf8")]);
  for (const [rel, text] of changed) writeFileSync(join(dir, rel), text);
  return whole;
}

/** Every break of the table against the code as it stands: a second, and no database. */
function fit() {
  let misfits = 0;
  for (const { of, name, edits } of BREAKS)
    try {
      broken(ROOT, edits);
    } catch (error) {
      misfits += 1;
      console.error(`${of} ${name}: ${error instanceof Error ? error.message : error}`);
    }
  const others = SAMPLES.filter(([said, fell]) => (fellOver(said) !== null) !== fell);
  for (const said of [...misread(), ...others.map(([text]) => text)]) {
    misfits += 1;
    console.error(`sap.ts takes this for the other kind: ${said}`);
  }
  console.log(`${BREAKS.length - misfits}/${BREAKS.length} breaks fit the code that runs`);
  return misfits === 0;
}

/** What the failed assertions say: their first line, and what they got that they should not have. Not the code around them. */
const saidRed = (out) =>
  out
    .split("\n")
    .filter((line) => /^\s*(→ )?(\w*Error|error): |^\+ /.test(line))
    .join("\n");

/** The part of a run's output that tells its failures: vitest's list of failed tests, Playwright's first one. A log line above it says nothing of why it is red. */
function failures(out, sample) {
  const plain = stripVTControlCharacters(out);
  const start = plain.search(sample ? /^ {2}1\) \[/m : /^.*⎯ Failed (?:Tests|Suites) /m);
  return start < 0 ? "" : plain.slice(start);
}

function red({ name, want, check: [file, only, size] }, dir, env) {
  // The suite on the sample company: its own dev server on the copy, and no database.
  const sample = file.startsWith("tests/e2e/");
  const config = file.startsWith("tests/db/")
    ? ["-c", "vitest.db.config.ts"]
    : ["--coverage.enabled=false"];
  const pattern = only.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const r = sample
    ? sh("npx", ["playwright", "test", `--project=${size}`, file, "--grep", pattern], {
        cwd: dir,
        env: { ...env, DATABASE_URL: "" },
      })
    : sh("npx", ["vitest", "run", ...config, "--maxWorkers=1", file, "-t", pattern], {
        cwd: dir,
        env,
      });
  const pinned = r.status === 0 ? [] : assertionsWith(failures(r.out, sample), want);
  if (pinned.some((said) => !fellOver(said))) {
    console.log(`${name}: red with «${want}»`);
    // The whole of it: another reader of what is red is then tried on the log, without running the breaks again.
    console.log(pinned.join("\n").replace(/^/gm, "    | "));
    return true;
  }
  if (pinned.length > 0) {
    console.error(`${name}: THE PRODUCT FELL OVER, «${fellOver(pinned[0])}»: this break proves nothing`);
    console.error(pinned[0]);
    return false;
  }
  const ran = (sample ? /^\s+\d+ (passed|failed)/m : /Tests\s+.*\b\d+ (passed|failed)/).test(r.out);
  const said = r.status === 0 ? "STAYED GREEN" : `red without «${want}»`;
  console.error(`${name}: ${ran ? said : `NO TEST RAN for «${only}»`}`);
  console.error(saidRed(r.out).split("\n").slice(0, 12).join("\n") || r.out.slice(-1500));
  return false;
}

let dir;
let failed = 0;
try {
  dir = workingCopy();
  const env = { ...process.env, NO_COLOR: "1", ZALO_BAN_SAO: dir, INIT_CWD: dir, PWD: dir };
  if (inBrowser) {
    // What pha.pw.ts asks to know which code the dev server serves.
    mkdirSync(join(dir, "src/app/api/pha-do"), { recursive: true });
    writeFileSync(
      join(dir, "src/app/api/pha-do/route.ts"),
      'export const dynamic = "force-dynamic";\nexport const GET = () => new Response("goc");\n',
    );
    // The dev server of the copy looks at the files itself: macOS tells it of a change late when the machine is busy.
    breakIn(dir, [
      [
        "next.config.ts",
        "const config: NextConfig = {\n",
        "const config: NextConfig = {\n  watchOptions: { pollIntervalMs: 500 },\n",
      ],
    ]);
    const which = `(${ids.join("|")}) `;
    const r = spawnSync(
      "npx",
      ["playwright", "test", "-c", `${RANG}/playwright.config.ts`, "--grep", which],
      { cwd: dir, env, stdio: "inherit" },
    );
    if (r.status !== 0) failed += 1;
  } else {
    const mine = BREAKS.filter(({ of }) => ids.includes(of));
    for (const id of ids) if (!mine.some(({ of }) => of === id)) throw new Error(`no break of ${id}`);
    for (const one of mine) {
      let whole = [];
      try {
        whole = breakIn(dir, one.edits);
        if (!red({ ...one, name: `${one.of} ${one.name}` }, dir, env)) failed += 1;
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
