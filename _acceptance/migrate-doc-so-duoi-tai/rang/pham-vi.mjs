// E5 of migrate-doc-so-duoi-tai (AC-5): the branch keeps to the scope the supervisor approved (C-1, 1 and 4).
//   node _acceptance/migrate-doc-so-duoi-tai/rang/pham-vi.mjs [--goc <sha>]
// The base is git merge-base HEAD origin/main unless --goc is given. Every changed line of db/scripts/cach-ly.sh
// (both sides of the diff) must fall outside the header (lines up to `set -uo pipefail`) and the blocks CA_SQL,
// CA_LENH and pha_thu_tep, which PR #204, #207 and #208 edit. A planted edit inside CA_SQL must be caught.
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const RUNNER = "db/scripts/cach-ly.sh";
const git = (...args) => execFileSync("git", args, { encoding: "utf8" });

function arg(name) {
  const i = process.argv.indexOf(name);
  return i === -1 ? undefined : process.argv[i + 1];
}

/** 1-based inclusive line ranges of the blocks no one may touch, in one version of the runner. */
export function blocks(text) {
  const lines = text.split("\n");
  const find = (re, from = 0) => {
    for (let i = from; i < lines.length; i++) if (re.test(lines[i])) return i;
    return -1;
  };
  const out = [];
  const header = find(/^set -uo pipefail$/);
  if (header === -1) throw new Error("không thấy dòng set -uo pipefail");
  out.push({ name: "header", from: 1, to: header + 1 });
  for (const [name, start, end] of [
    ["CA_SQL", /^CA_SQL=\($/, /^\)$/],
    ["CA_LENH", /^CA_LENH=\($/, /^\)$/],
    ["pha_thu_tep", /^pha_thu_tep\(\) \{$/, /^\}$/],
  ]) {
    const a = find(start);
    const b = a === -1 ? -1 : find(end, a + 1);
    if (a === -1 || b === -1) throw new Error(`không thấy khối ${name}`);
    out.push({ name, from: a + 1, to: b + 1 });
  }
  return out;
}

/** Changed lines between two texts: [{side: "old"|"new", line}]. */
export function changedLines(oldText, newText) {
  const dir = mkdtempSync(join(tmpdir(), "pham-vi-"));
  try {
    writeFileSync(join(dir, "old"), oldText);
    writeFileSync(join(dir, "new"), newText);
    let diff = "";
    try {
      diff = execFileSync("git", ["diff", "--no-index", "-U0", join(dir, "old"), join(dir, "new")], {
        encoding: "utf8",
      });
    } catch (err) {
      if (err.status !== 1) throw err;
      diff = err.stdout;
    }
    const out = [];
    for (const m of diff.matchAll(/^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/gm)) {
      const [a, b, c, d] = [Number(m[1]), m[2] === undefined ? 1 : Number(m[2]), Number(m[3]), m[4] === undefined ? 1 : Number(m[4])];
      for (let i = 0; i < b; i++) out.push({ side: "old", line: a + i });
      for (let i = 0; i < d; i++) out.push({ side: "new", line: c + i });
    }
    return out;
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

/** Faults of one runner version against the base: "cach-ly.sh line <n> in <block>", and the count of lines outside. */
export function scopeFaults(oldText, newText) {
  const old = blocks(oldText);
  const now = blocks(newText);
  const faults = [];
  let outside = 0;
  for (const { side, line } of changedLines(oldText, newText)) {
    const hit = (side === "old" ? old : now).find((b) => line >= b.from && line <= b.to);
    if (hit) faults.push(`cach-ly.sh line ${line} in ${hit.name}`);
    else outside++;
  }
  return { faults, outside };
}

const base = arg("--goc") ?? git("merge-base", "HEAD", "origin/main").trim();
const errors = [];

try {
  git("diff", "--quiet", base, "--", "db/scripts/khoi-phuc-thu.sh");
} catch {
  errors.push("AC-5 HONG: db/scripts/khoi-phuc-thu.sh changed");
}
if (existsSync("tests/migrate-so-da-ap.test.ts")) errors.push("AC-5 HONG: tests/migrate-so-da-ap.test.ts present");
if (readFileSync("db/scripts/migrate.sh", "utf8").includes('<<<"$done_list"'))
  errors.push("AC-5 HONG: db/scripts/migrate.sh still reads the ledger by here-string");

const oldText = git("show", `${base}:${RUNNER}`);
const newText = readFileSync(RUNNER, "utf8");
const { faults, outside } = scopeFaults(oldText, newText);
for (const f of faults) errors.push(`AC-5 HONG: ${f}`);
if (outside === 0) errors.push("AC-5 HONG: cach-ly.sh has 0 changed lines outside the guarded blocks");

// Control: one line inside CA_SQL of the current runner edited must be named.
const lines = newText.split("\n");
const caSql = blocks(newText).find((b) => b.name === "CA_SQL");
lines[caSql.from] = `${lines[caSql.from]} # planted`;
const planted = scopeFaults(oldText, lines.join("\n")).faults;
if (!planted.some((f) => f.endsWith("in CA_SQL")))
  errors.push("AC-5 HONG: a planted edit in CA_SQL is not caught — the check does not tell");

if (errors.length) {
  for (const e of errors) console.error(e);
  process.exit(1);
}
console.log(
  `AC-5 ok: khoi-phuc-thu.sh unchanged; tests/migrate-so-da-ap.test.ts absent; migrate.sh has no here-string ledger read; ${outside} changed lines of cach-ly.sh outside the header, CA_SQL, CA_LENH, pha_thu_tep; a planted edit in CA_SQL is caught`,
);
