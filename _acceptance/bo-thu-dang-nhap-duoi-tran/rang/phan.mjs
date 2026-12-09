#!/usr/bin/env node
// E2 / AC-2 of row 1w: the eight signed-in parts of the split e2e-db job, together, are the whole signed-in suite.
// Lists the tests of playwright.db.config.ts (`--list --reporter=json`) once with no selection and once per part with
// the very selection db/scripts/ci-db.sh builds (`--lua-chon <size> <half>`). Green when the union of the eight lists
// equals the whole list test by test, no test (the two sign-in setup tests `phien` and `vai` aside) is in two parts,
// and every part that has a test of `co-phien-*` or `vai-*` also has the setup test it depends on.
//
//   node _acceptance/bo-thu-dang-nhap-duoi-tran/rang/phan.mjs [--pha]
//
// --pha drops `--project=vai-360` from both halves of size 360: the run must then be red with
// `1W-2 HONG: missing from the parts:`.
// Prints `1W-2 ok: <n> tests, 8 parts, 0 missing, 0 twice` (exit 0) or `1W-2 HONG: …` lines (exit 1); 2 when a listing
// cannot run.
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const pha = process.argv.includes("--pha");
const SIZES = ["360", "414", "1024", "1440"];
const HALVES = ["1/2", "2/2"];
const SETUP = new Set(["phien", "vai"]);

function list(args) {
  let out;
  try {
    out = execFileSync(
      "npx",
      ["playwright", "test", "-c", "playwright.db.config.ts", "--list", "--reporter=json", ...args],
      { cwd: ROOT, encoding: "utf8", maxBuffer: 256 * 1024 * 1024, stdio: ["ignore", "pipe", "pipe"] },
    );
  } catch (e) {
    console.error(`1W-2: listing failed: ${e.message}`);
    process.exit(2);
  }
  // The configuration prints a line or two before the report.
  const report = JSON.parse(out.slice(out.indexOf("\n{") + 1));
  // A test is its project, its top file (the spec file that runs it), and its title path. The register-driven suite
  // declares its tests in a shared template, so the template's file and line repeat; the title path tells them apart.
  const ids = [];
  const walk = (s, top, titles) => {
    for (const spec of s.specs ?? [])
      for (const t of spec.tests ?? [])
        ids.push(`${t.projectName} › ${top} › ${[...titles, spec.title].join(" › ")}`);
    for (const c of s.suites ?? []) walk(c, top, [...titles, c.title]);
  };
  for (const s of report.suites ?? []) walk(s, s.file ?? s.title, []);
  return ids;
}

function selection(size, half) {
  const out = execFileSync("bash", ["db/scripts/ci-db.sh", "--lua-chon", size, half], {
    cwd: ROOT,
    encoding: "utf8",
  });
  const args = out.split("\n").filter(Boolean);
  return pha && size === "360" ? args.filter((a) => a !== "--project=vai-360") : args;
}

const project = (id) => id.split(" › ")[0];
const whole = list([]);
const seen = new Map();
const problems = [];
let parts = 0;
for (const size of SIZES)
  for (const half of HALVES) {
    const name = `co-phien-${size}-${half[0]}`;
    const ids = list(selection(size, half));
    parts++;
    const projects = new Set(ids.map(project));
    for (const [dep, setup] of [
      [`co-phien-${size}`, "phien"],
      [`vai-${size}`, "vai"],
    ])
      if (projects.has(dep) && !projects.has(setup))
        problems.push(`1W-2 HONG: part ${name} runs ${dep} without its setup test ${setup}`);
    for (const id of ids) {
      if (SETUP.has(project(id))) continue;
      if (seen.has(id)) problems.push(`1W-2 HONG: in two parts (${seen.get(id)}, ${name}): ${id}`);
      else seen.set(id, name);
    }
  }
const missing = whole.filter((id) => !SETUP.has(project(id)) && !seen.has(id));
const extra = [...seen.keys()].filter((id) => !whole.includes(id));
if (missing.length > 0)
  problems.unshift(
    `1W-2 HONG: missing from the parts: ${missing.length} tests, e.g. ${missing.slice(0, 5).join(" | ")}`,
  );
if (extra.length > 0)
  problems.push(`1W-2 HONG: in a part but not in the whole list: ${extra.slice(0, 5).join(" | ")}`);
if (problems.length > 0) {
  for (const p of problems) console.log(p);
  process.exit(1);
}
// The whole list counts each setup test once, as the configuration runs it once.
console.log(`1W-2 ok: ${whole.length} tests, ${parts} parts, 0 missing, 0 twice`);
