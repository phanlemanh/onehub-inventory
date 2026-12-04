#!/usr/bin/env node
// Measures of the dossier ledger-checks-0412. Each measure reads the tree this file sits in (three folders up), prints
// one green line naming the HEAD it measured, or a red line naming what is wrong and exits 1. Exit 2: it could not run.
//
//   node _acceptance/ledger-checks-0412/rang/do.mjs <measure> [--base <sha>]
//
// Measures: hang (AC-1), dan (AC-2), ghim (AC-3), audit (AC-4), nguyen (AC-5).
// --base is the commit the branch left main at; without it, `git merge-base origin/main HEAD`.
// The design-assembly plugin is read from $DA_PLUGIN, default the installed 0.112.0.
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const PLUGIN =
  process.env.DA_PLUGIN ?? join(homedir(), ".claude/plugins/cache/design-assembly/design-assembly/0.112.0");

/** The seven rows and the file each points at; each file is one the row's note already names. */
const SEVEN = {
  "submit-not-disabled": "test:tests/ap-0312/nut-gui.test.tsx",
  "leave-unsaved-asks": "test:tests/ap-0312/bo-thay-doi.test.tsx",
  "button-verbs-by-task": "test:tests/ap-0312/dong-tu-nut.test.tsx",
  "form-field-layout": "e2e:tests/e2e-db/nhap-excel.spec.ts",
  "focus-after-action": "test:tests/ap-0312/tieu-diem-sau-go.test.tsx",
  "navigation-in-frame": "test:tests/ap-0312/thanh-duoi-vai.test.ts",
  "way-back": "e2e:tests/e2e/thanh-duoi.spec.ts",
};
const PASTE = { "paste-login-code": "test:tests/dan-ma-dang-nhap.test.tsx" };
const EIGHT = { ...SEVEN, ...PASTE };
const PINNED = ["tests/e2e-db/login.spec.ts", "tests/dang-nhap-giu-loi.test.ts"];

const args = process.argv.slice(2);
const measure = args[0];
const at = args.indexOf("--base");
const git = (...a) => execFileSync("git", a, { cwd: ROOT, encoding: "utf8", maxBuffer: 1 << 26 });
const head = () => git("rev-parse", "--short", "HEAD").trim();
const base = () => (at > 0 ? args[at + 1] : git("merge-base", "origin/main", "HEAD").trim());
const read = (file) => readFileSync(join(ROOT, file), "utf8");
const red = (line) => {
  console.log(`${measure}: RED — ${line}`);
  process.exit(1);
};
const run = (cmd, a) => spawnSync(cmd, a, { cwd: ROOT, encoding: "utf8", maxBuffer: 1 << 26 });

/** Rows of the ledger as {id: {key: raw value}}; the ledger is kept in block style, one key per line. */
function rows(text) {
  const out = {};
  for (const chunk of text.split(/\n {2}- id: /).slice(1)) {
    const [first, ...rest] = chunk.split("\n");
    const row = {};
    for (const line of rest) {
      const m = line.match(/^ {4}(\w+): (.*)$/);
      if (m) row[m[1]] = m[2];
    }
    out[first.trim()] = row;
  }
  return out;
}
const unquote = (v) => (v ?? "").replace(/^"|"$/g, "");
const tagged = (file, id) => new RegExp(`decision:${id}(?![\\w-])`).test(read(file));

function hang() {
  const ledger = rows(read("design/decisions.yaml"));
  for (const [id, want] of Object.entries(SEVEN)) {
    const row = ledger[id];
    if (!row) red(`${id}: no such row`);
    const check = unquote(row.check);
    if (check !== want) red(`${id}: check is ${JSON.stringify(check)}, not ${want}`);
    const file = check.split(":")[1];
    if (!existsSync(join(ROOT, file))) red(`${id}: ${file} does not exist`);
    if (!unquote(row.note).includes(file)) red(`${id}: ${file} is not named in its note`);
    if (!tagged(file, id)) red(`${id}: ${file} does not name decision:${id}`);
  }
  const tool = run("python3", ["tools/design_check.py"]);
  if (tool.status !== 0) red(`tools/design_check.py says: ${(tool.stdout + tool.stderr).trim().split("\n").join(" | ")}`);
  console.log(`hang: the seven rows name their check, each file names its decision; design_check green @${head()}`);
}

function dan() {
  const row = rows(read("design/decisions.yaml"))["paste-login-code"];
  const check = unquote(row?.check);
  if (check !== PASTE["paste-login-code"]) red(`paste-login-code: check is ${JSON.stringify(check)}`);
  const file = check.split(":")[1];
  if (!existsSync(join(ROOT, file))) red(`${file} does not exist`);
  if (!tagged(file, "paste-login-code")) red(`${file} does not name decision:paste-login-code`);
  const test = run("npx", ["vitest", "run", file, "--reporter=verbose", "--coverage.enabled=false"]);
  const out = test.stdout + test.stderr;
  if (test.status !== 0) {
    const why = out.split("\n").find((l) => l.includes("dan-ma:")) ?? out.trim().split("\n").slice(-3).join(" | ");
    red(`${file} fails: ${why.trim()}`);
  }
  const cases = [...out.matchAll(/✓ [^\n]*dan-ma-dang-nhap > ([^\n]*?)(?: \d+ms)?$/gm)].map((m) => m[1].trim());
  if (cases.length !== 3) red(`${file}: ${cases.length} green case(s), not 3: ${cases.join(" | ")}`);
  console.log(`dan: paste-login-code held by ${file}: ${cases.join("; ")} @${head()}`);
}

function ghim() {
  const changed = git("diff", "--name-only", base(), "--", ...PINNED).trim();
  if (changed) red(`${changed.split("\n").join(", ")} changed since main`);
  const test = run("npx", ["vitest", "run", "tests/dang-nhap-giu-loi.test.ts", "--coverage.enabled=false"]);
  if (test.status !== 0) red("tests/dang-nhap-giu-loi.test.ts fails");
  console.log(`ghim: the sign-in test and its hash table are as on main, the pin is green @${head()}`);
}

function audit() {
  const r = run("node", [join(PLUGIN, "scripts", "audit.mjs"), "--target", ROOT]);
  const out = r.stdout;
  if (!out.includes("tiers:")) {
    console.log(`audit: could not run: ${(r.stderr || out).trim().split("\n")[0]}`);
    process.exit(2);
  }
  const tiers = out.slice(out.indexOf("tiers:"), out.indexOf("\nnext:"));
  const block = (name) => {
    const start = tiers.indexOf(`  ${name}:`);
    const rest = tiers.slice(start + 1);
    const end = rest.search(/\n {2}[a-z-]+:/);
    return end < 0 ? rest : rest.slice(0, end);
  };
  const pc = block("patterns-and-content");
  if (/patterns-and-content: not reached/.test(pc)) red(`patterns-and-content not reached: ${pc.trim().split("\n").slice(1).join(" | ").replace(/\s+/g, " ")}`);
  const json = run("node", [join(PLUGIN, "scripts", "audit.mjs"), "--target", ROOT, "--json"]);
  let decisions;
  try {
    decisions = JSON.parse(json.stdout).decisions;
  } catch {
    console.log("audit: could not read --json");
    process.exit(2);
  }
  const states = [];
  for (const [id, check] of Object.entries(EIGHT)) {
    const d = decisions.find((x) => x.id === id);
    if (!d || d.state !== "claimed" || d.by !== check) red(`${id} is ${d ? `${d.state} by ${d.by ?? "nothing"}` : "absent"}, not claimed by ${check}`);
    states.push(`${id}=${d.state}`);
  }
  const tpl = block("templates");
  const missing = [...tpl.matchAll(/^\s+(?:not held|recorded|no row|bypassed)\s+([\w-]+):/gm)].map((m) => m[1]);
  if (missing.join(",") !== "web-vitals") red(`templates lacks ${missing.join(",") || "nothing"}, not web-vitals alone`);
  console.log(
    `audit: ${pc.trim().split("\n")[0].trim()}; templates lacks web-vitals only; the eight claimed by their checks (${states.join(", ")}) @${head()}`,
  );
}

function nguyen() {
  const b = base();
  const names = [
    ...git("diff", "--name-status", b).trim().split("\n"),
    // Files not yet tracked are changes too: `git diff` does not list them.
    ...git("ls-files", "--others", "--exclude-standard").trim().split("\n").map((f) => f && `A\t${f}`),
  ].filter(Boolean);
  for (const line of names) {
    const [status, file] = line.split("\t");
    if (file.startsWith("src/")) red(`src changed: ${file}`);
    if (status === "M" && /^tests\//.test(file)) {
      const diff = git("diff", "-U0", b, "--", file);
      for (const l of diff.split("\n")) {
        if (!/^[+-]/.test(l) || /^(\+\+\+|---) /.test(l)) continue;
        if (!/^[+-]\s*\/\//.test(l)) red(`${file}: a changed line is not a comment: ${l.slice(0, 120)}`);
      }
    }
  }
  const before = rows(git("show", `${b}:design/decisions.yaml`));
  const after = rows(read("design/decisions.yaml"));
  const ids = new Set([...Object.keys(before), ...Object.keys(after)]);
  const answer = (note) => unquote(note).split("; ")[0];
  for (const id of ids) {
    const was = before[id];
    const now = after[id];
    if (!was || !now) red(`row ${id} added or removed`);
    if (!(id in EIGHT)) {
      if (JSON.stringify(was) !== JSON.stringify(now)) red(`rows other than the eight changed: ${id}`);
      continue;
    }
    for (const key of ["layer", "source"]) if (was[key] !== now[key]) red(`${id}: ${key} changed`);
    // The owner chose on 2026-12-04 (ledger revisit line): the seven go from judgment to closed, nothing else.
    const kindOk = id in SEVEN ? was.kind === "judgment" && now.kind === "closed" : was.kind === now.kind;
    if (!kindOk) red(`${id}: kind ${was.kind} -> ${now.kind}, not the change the owner chose`);
    if (id in SEVEN && was.note !== now.note) red(`${id}: note changed`);
    if (answer(was.note) !== answer(now.note) || !answer(now.note).startsWith("answered by Manh Phan")) {
      red(`${id}: the owner's answer in the note changed`);
    }
  }
  console.log(`nguyen: src untouched, only comment lines in existing tests, the eight rows keep source and answer, the seven judgment -> closed @${head()}`);
}

const MEASURES = { hang, dan, ghim, audit, nguyen };
if (!MEASURES[measure]) {
  console.error(`usage: do.mjs <${Object.keys(MEASURES).join("|")}> [--base <sha>]`);
  process.exit(2);
}
MEASURES[measure]();
