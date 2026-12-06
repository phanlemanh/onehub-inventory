#!/usr/bin/env node
// E10 / AC-10 of row 1w: faster without weaker. Compares the base of the branch (`git merge-base HEAD origin/main`)
// with HEAD and is red on any loosening of the proof:
//   - playwright.db.config.ts runs one worker, and the `retries` lines of both Playwright configurations are unchanged;
//   - every e2e-db job of ci.yml has `timeout-minutes: 90`, and ci.yml has no other ceiling;
//   - no line added under the full run (ci.yml, db/scripts/ci-db.sh, the Playwright configurations, tests/**,
//     tools/e2e_templates/**) carries test.skip, --grep-invert or --last-failed;
//   - no `it(` title of tests/ci-yml-patch.test.ts is gone, and each of its old describe blocks has at least as many
//     `expect(` as before;
//   - rang/doi-cho.txt, the list of moved assertions, is the file pinned at the scope gate (sha256 below);
//   - tools/rerun_red/** carries no word of this repository (the list of tests/rerun-red.test.ts, block 1W-10).
//
//   node _acceptance/bo-thu-dang-nhap-duoi-tran/rang/khong-noi.mjs [--pha]
//
// --pha adds one `test.skip` line to the added lines as they are read: the run must be red with `1W-10 HONG: weaker:`.
// Prints `1W-10 ok: …` (exit 0) or `1W-10 HONG: …` lines (exit 1); 2 when git cannot run.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "..", "..", "..");
const pha = process.argv.includes("--pha");
// rang/doi-cho.txt as committed at the scope gate (commit a2dd708e).
const DOI_CHO_SHA256 = "e8d70a5e82dbcb8de59729a611ae0e7e1e23b30a1f37f7217f091088454b243b";
const FULL_RUN = [
  ".github/workflows/ci.yml",
  "db/scripts/ci-db.sh",
  "playwright.config.ts",
  "playwright.db.config.ts",
  "tests",
  "tools/e2e_templates",
];
const LOOSE = /test\.skip|--grep-invert|--last-failed/;
const INVENTORY_WORDS = ["co-phien", "khong-phien", "ci-db", "postgres", "hydration", "e2e-db", "360", "414", "1024", "1440"];

function git(...a) {
  try {
    return execFileSync("git", a, { cwd: ROOT, encoding: "utf8", maxBuffer: 256 * 1024 * 1024 });
  } catch (e) {
    console.log(`1W-10: không chạy được — git ${a.slice(0, 2).join(" ")}: ${e.message.split("\n")[0]}`);
    process.exit(2);
  }
}
const at = (rev, path) => {
  try {
    return execFileSync("git", ["show", `${rev}:${path}`], { cwd: ROOT, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
  } catch {
    return "";
  }
};

const base = git("merge-base", "HEAD", "origin/main").trim();
const problems = [];

// Workers and retries.
const dbHead = at("HEAD", "playwright.db.config.ts");
if (!/^\s*workers: 1,/m.test(dbHead)) problems.push("1W-10 HONG: playwright.db.config.ts does not run one worker");
for (const f of ["playwright.config.ts", "playwright.db.config.ts"]) {
  const lines = (t) => t.split("\n").filter((l) => /\bretries\b/.test(l)).join("\n");
  if (lines(at(base, f)) !== lines(at("HEAD", f))) problems.push(`1W-10 HONG: retries changed in ${f}`);
}

// Ceilings of the e2e-db jobs.
const ci = at("HEAD", ".github/workflows/ci.yml");
const jobs = [...ci.matchAll(/^ {2}([a-z0-9-]+):\n([\s\S]*?)(?=^ {2}[a-z0-9-]+:\n|(?![\s\S]))/gm)];
let tran = 0;
for (const [, name, body] of jobs) {
  const t = /^ {4}timeout-minutes: (\d+)/m.exec(body)?.[1];
  if (/^e2e-db/.test(name)) {
    tran++;
    if (t !== "90") problems.push(`1W-10 HONG: ${name} has timeout-minutes ${t ?? "none"}, not 90`);
  } else if (t && t !== "90") problems.push(`1W-10 HONG: ${name} has timeout-minutes ${t}`);
}
if (tran === 0) problems.push("1W-10 HONG: ci.yml has no e2e-db job");

// Added lines that skip or narrow the full run.
const added = [];
let file = "";
let line = 0;
for (const l of git("diff", "-U0", base, "HEAD", "--", ...FULL_RUN).split("\n")) {
  if (l.startsWith("+++ ")) file = l.slice(6);
  else if (l.startsWith("@@")) line = Number(/\+(\d+)/.exec(l)[1]);
  else if (l.startsWith("+")) added.push(`${file}:${line++}: ${l.slice(1).trim()}`);
}
if (pha) added.push("tests/e2e-db/pha.spec.ts:1: test.skip(true, \"pha\");");
const loose = added.filter((a) => LOOSE.test(a.split(": ").slice(1).join(": ")));
if (loose.length > 0) problems.push(`1W-10 HONG: weaker: ${loose.join(" | ")}`);

// The CI pins: no `it` gone, no old block with fewer expect(.
const PIN = "tests/ci-yml-patch.test.ts";
const its = (t) => [...t.matchAll(/\bit\(\s*\n?\s*"([^"]+)"/g)].map((m) => m[1]);
const pinBase = at(base, PIN);
const pinHead = at("HEAD", PIN);
const gone = its(pinBase).filter((t) => !its(pinHead).includes(t));
if (gone.length > 0) problems.push(`1W-10 HONG: weaker: ${PIN} lost it(${gone.map((t) => JSON.stringify(t)).join(", ")})`);
const blocks = (t) => {
  const at = [...t.matchAll(/\bdescribe\(\s*\n?\s*"([^"]+)"/g)];
  return new Map(at.map((m, i) => [m[1], (t.slice(m.index, at[i + 1]?.index).match(/\bexpect\(/g) ?? []).length]));
};
const before = blocks(pinBase);
const after = blocks(pinHead);
for (const [name, n] of before) {
  const m = after.get(name) ?? 0;
  if (m < n) problems.push(`1W-10 HONG: weaker: ${PIN} block «${name}» has ${m} expect(, was ${n}`);
}

// The list of moved assertions, as pinned.
const doiCho = createHash("sha256").update(readFileSync(join(HERE, "doi-cho.txt"))).digest("hex");
if (doiCho !== DOI_CHO_SHA256) problems.push(`1W-10 HONG: rang/doi-cho.txt is not the file pinned at the scope gate (${doiCho.slice(0, 12)})`);

// The generic tools carry no word of this repository.
const words = [];
const scan = (dir) => {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) scan(p);
    else
      readFileSync(p, "utf8")
        .split("\n")
        .forEach((t, i) => {
          if (INVENTORY_WORDS.some((w) => t.toLowerCase().includes(w))) words.push(`${relative(ROOT, p)}:${i + 1}: ${t.trim()}`);
        });
  }
};
scan(join(ROOT, "tools/rerun_red"));
if (words.length > 0) problems.push(`1W-10 HONG: weaker: ${words.join(" | ")}`);

if (problems.length > 0) {
  for (const p of problems) console.log(p);
  process.exit(1);
}
console.log(
  `1W-10 ok: base ${base.slice(0, 8)} → HEAD · workers 1, retries unchanged · ${tran} e2e-db jobs at 90 min · ${added.length} added lines, none skips · ${its(pinHead).length} it, ${[...before.keys()].length} old blocks kept their expect( · doi-cho.txt as pinned · tools/rerun_red generic`,
);
