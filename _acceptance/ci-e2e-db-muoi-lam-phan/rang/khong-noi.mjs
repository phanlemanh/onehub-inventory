// AC-9, E9: this row loosens nothing. Compares HEAD with the merge base of main:
//   - no file of tests/db, no *.spec.ts of tests/e2e-db and no test configuration changed;
//   - ci.yml is the base with rang/ci-yml.patch applied, byte for byte;
//   - the five edited test files lost no test but the renamed ones below, and no block of theirs has fewer expect calls;
//   - no added line skips, retries or shards a test, or raises a time limit.
//   node _acceptance/ci-e2e-db-muoi-lam-phan/rang/khong-noi.mjs [--goc <ref>]   base: merge-base of origin/main, or of <ref>
// Before the verdict it runs broken copies of the change, each pinned to its message: a control that is not caught is red.
// Once this row is in main (the patch comes off the base cleanly), a difference belongs to a later row: then it checks
// that the patch still comes off HEAD, and says so.
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../../..");
const PATCH = join(ROOT, "_acceptance/ci-e2e-db-muoi-lam-phan/rang/ci-yml.patch");
const CI = ".github/workflows/ci.yml";
const LOCKED = /^(tests\/db\/|tests\/e2e-db\/.*\.spec\.ts$|vitest\.db\.config\.ts$|playwright(\.db)?\.config\.ts$)/;
const SCANNED = /^(\.github\/workflows\/ci\.yml$|db\/scripts\/|mk\/|tests\/|(vitest|playwright)[a-z.]*\.config\.ts$)/;

/** The five edited files: titles that name the number of parts, steps or minutes. Old to new. */
const RENAMED = {
  "tests/ci-db.test.ts": {
    "hai nua cua bai co so du lieu (HP-1)":
      "bon phan cua bai co so du lieu (HP-1) (ML-1)",
    "the repository: every database test file is in exactly one half, both halves have files":
      "the repository: every database test file is in exactly one part, and the parts are even",
    "a new file %s finds its half by itself":
      "a new file %s finds its part by itself",
    "odd places go to half 1, even places to half 2; other files of the folder to neither":
      "the files are dealt out in turn; other files of the folder go to no part",
    "half %j: exit 2, no file printed":
      "part %j: exit 2, no file printed",
    "break: a copy whose half 2 takes the odd places too is caught, naming the file":
      "break: a copy whose part 2 takes every file is caught, naming the file",
    "buoc bai-db-1 va bai-db-2 (HP-2)":
      "buoc bai-db-1 toi bai-db-4 (HP-2) (ML-1)",
    "%s runs vitest once on its half, with a report of its own":
      "%s runs vitest once on its part, with a report of its own",
    "over the eight parts the photo files run once with photos, in a report the count reads":
      "over the ten parts the photo files run once with photos, in a report the count reads",
  },
  "tests/ci-db-chia-phan.test.ts": {
    "ke hoach muoi mot phan khop ci.yml (1Z-1)":
      "ke hoach muoi lam phan khop ci.yml (1Z-1) (ML-7)",
    "the CI matrix has the eleven agreed parts":
      "the CI matrix has the fifteen agreed parts",
    "%s: both database parts red with the reason, the nine parts still run, exit 1, no hang":
      "%s: every database part red with the reason, the eleven browser parts still run, exit 1, no hang",
    "hai nua noi duoi tren Postgres thu hai (HP-5)":
      "bon phan noi duoi tren Postgres thu hai (HP-5) (ML-7)",
    "--in prints the eleven parts of ci.yml":
      "--in prints the fifteen parts of ci.yml",
    "one container; the second half after the first, on its port, while browser parts still run; 13 steps":
      "one container; each database part after the one before, on its port, while browser parts still run; 17 steps",
    "each half has its own log, result line and seconds":
      "each part has its own log, result line and seconds",
    "the first half red: the second still runs, only the first is named":
      "the first part red: the others still run, only the first is named",
    "stopped while the second half runs: nothing left running, the container removed":
      "stopped while a later part runs: nothing left running, the container removed",
    "break: a copy that runs the two halves at once is caught":
      "break: a copy that runs the database parts at once is caught",
    "a chain that dies before the second half leaves a red part, never a green run":
      "a chain that dies before the last part leaves a red part, never a green run",
  },
  "tests/ci-yml-patch.test.ts": {
    "muoi mot phan cua e2e-db (1W-1)":
      "muoi lam phan cua e2e-db (1W-1) (ML-3)",
    "e2e-db-phan la ma tran dung muoi mot phan da chot, moi phan mot Postgres, tai bao cao ca khi do":
      "e2e-db-phan la ma tran dung muoi lam phan da chot, moi phan mot Postgres, tai bao cao ca khi do",
    "muoi mot phan, tran va ten giu nguyen (HP-3)":
      "muoi lam phan, tran va ten giu nguyen (HP-3) (ML-3)",
    "break: a copy without bai-db-1 is caught":
      "break: a copy without %s is caught",
  },
  "tests/bai-do.test.ts": {
    "bai-do doc hai nua bai co so du lieu (HP-4)":
      "bai-do doc bon phan bai co so du lieu (HP-4) (ML-4)",
    "prints one Vitest command for the red test of each half":
      "prints one Vitest command for the red test of each part",
    "both halves there, every red test green when run again: all pass, no half is called missing":
      "every part there, every red test green when run again: all pass, no part is called missing",
    "both halves green: 'khong co bai do', exit 0, no half is called missing":
      "every part green: 'khong co bai do', exit 0, no part is called missing",
    "half %s left no report, the red test of the other green when run again: not a pass, and the last line says which":
      "part %s left no report, the red tests of the others green when run again: not a pass, and the last line says which",
    "half 2 left no report and the red test is red again: exit 1, and the last line still says which half":
      "part 2 left no report and the red tests are red again: exit 1, and the last line still says which part",
    "break: a copy that always calls half 2 missing is caught by a run with both halves":
      "break: a copy that always calls part 4 missing is caught by a run with every part",
    "half %s left no report: said, and the red test of the other half still listed":
      "part %s left no report: said, and the red tests of the others still listed",
    "one half green, the other without a report: exit 2, never 'khong co bai do'":
      "one part green, the others without a report: exit 2, never 'khong co bai do'",
  },
  "tests/dem-giao-nhan.test.ts": {
    "doc nhieu bao cao (1W-5)":
      "doc nhieu bao cao (1W-5) (ML-4) (ML-5)",
    "eight part reports count the same as the one file":
      "ten part reports count the same as the one file",
    "hai nua bai co so du lieu doc nhu mot (HP-4)":
      "bon phan bai co so du lieu doc nhu mot (HP-4) (ML-4)",
    "two halves count the same files, with the same passed tests, as the whole report":
      "four parts count the same files, with the same passed tests, as the whole report",
    "break: without %s the count is red and names the missing half":
      "break: without %s the count is red and names the missing part",
    "break: one half in two folders is red with 'bao cao trung phan:'":
      "break: part %s in two folders is red with 'bao cao trung phan:'",
    "break: a file both halves ran is red, naming the file":
      "break: a file two parts ran is red, naming the file",
    "break: a file neither half ran is red, naming the file":
      "break: a file no part ran is red, naming the file",
    "a file of a sub-folder that neither half ran is red, naming the file":
      "a file of a sub-folder that no part ran is red, naming the file",
    "mot nua qua dai thi canh bao, khong do (HP-7)":
      "mot nua qua dai thi canh bao, khong do (HP-7) (ML-4)",
    "66 minutes in %s: one warning naming the half and the minutes, still green":
      "121 minutes in %s: one warning naming the part and the minutes, still green",
    "65 minutes exactly, and the stored run: no warning":
      "120 minutes exactly, and the stored run: no warning",
  },
};

const git = (...a) =>
  execFileSync("git", a, { cwd: ROOT, encoding: "utf8", maxBuffer: 1 << 28, stdio: ["ignore", "pipe", "ignore"] });
const show = (rev, file) => {
  try {
    return git("show", `${rev}:${file}`);
  } catch {
    return "";
  }
};

/** ci.yml with the patch put on, or taken off with `back`; null when it does not fit. */
function patched(text, back = false) {
  const dir = mkdtempSync(join(tmpdir(), "khong-noi-"));
  try {
    mkdirSync(dirname(join(dir, CI)), { recursive: true });
    writeFileSync(join(dir, CI), text);
    // A folder outside any repository: git apply then works on plain files.
    const env = { ...process.env, GIT_CEILING_DIRECTORIES: dirname(dir) };
    execFileSync("git", ["apply", ...(back ? ["-R"] : []), PATCH], { cwd: dir, env, stdio: ["ignore", "ignore", "ignore"] });
    return readFileSync(join(dir, CI), "utf8");
  } catch {
    return null;
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

/** Lines of `a` that `b` does not have, counted. */
function lost(a, b) {
  const have = new Map();
  for (const l of b.split("\n")) have.set(l, (have.get(l) ?? 0) + 1);
  return a.split("\n").filter((l) => {
    const n = have.get(l) ?? 0;
    have.set(l, n - 1);
    return n <= 0;
  });
}

const TITLE = /(?:\b(?:describe|it|test)|\))\(\s*"((?:[^"\\]|\\.)*)",/g;
/** Titles of describe, it and test, also behind the table of an it.each. */
const titles = (t) => [...t.matchAll(TITLE)].map((m) => m[1]);

/** expect calls of each top-level describe, by title; what is outside every block counts under "". */
function expects(text) {
  const out = new Map();
  let at = "";
  for (const l of text.split("\n")) {
    const d = /^describe\("((?:[^"\\]|\\.)*)"/.exec(l);
    if (d) at = d[1];
    out.set(at, (out.get(at) ?? 0) + (l.match(/\bexpect(?:\.\w+)?\(/g) ?? []).length);
    if (/^\}\);$/.test(l)) at = "";
  }
  return out;
}

/** Ways to run fewer tests, run them again, or go on after a red one. */
const LOOSE = [
  /\.(skip|skipIf|runIf|only|todo|fixme|fails)\b(?=[.(])/,
  /\b(skip|only|todo|fixme|fails):\s*true\b/,
  /\bretry\s*[:=]/,
  /\bretries\b/,
  /--(retry|shard|grep-invert|last-failed|only-changed|exclude|changed|bail|pass-with-no-tests|passWithNoTests)\b/,
  /\bpassWithNoTests\b/,
  /\bcontinue-on-error\b/,
];
const LIMITS = [
  /timeout-minutes:\s*([\d_ *]+)/g,
  /\b(?:\w*[tT]imeout)\s*[:=]\s*([\d_ *]+)/g,
  /--(?:test|hook|teardown|global)?-?[tT]imeout[= ]([\d_ *]+)/g,
  /^\s*\},\s*([\d_ *]+),?\s*\)?;?$/gm,
];
/** The limits a pattern finds; `10 * 60_000` is multiplied out. */
const values = (re, t) =>
  [...t.matchAll(re)]
    .map((m) => m[1].replaceAll("_", "").split("*").map((x) => Number(x.trim())))
    .map((xs) => xs.reduce((a, b) => a * b, 1))
    .filter((v) => v > 0);

/** Every reason the change is not as agreed. `base` and `head` map each changed file to its text ("" when absent). */
function problems({ base, head }) {
  const out = [];
  const files = [...new Set([...base.keys(), ...head.keys()])].sort();
  const b = (f) => base.get(f) ?? "";
  const h = (f) => head.get(f) ?? "";
  for (const f of files.filter((x) => LOCKED.test(x) && b(x) !== h(x))) out.push(`ML-9 HONG: ${f} changed`);

  const want = patched(b(CI));
  if (want === null) out.push("ML-9 HONG: ci-yml.patch does not fit the base");
  else if (want !== h(CI)) out.push("ML-9 HONG: ci.yml differs from the patch");

  for (const [f, renamed] of Object.entries(RENAMED)) {
    if (!files.includes(f)) continue;
    const now = titles(h(f));
    for (const t of titles(b(f)))
      if (!now.includes(renamed[t] ?? t)) out.push(`ML-9 HONG: case lost in ${f}: ${t}`);
    const have = expects(h(f));
    for (const [block, n] of expects(b(f))) {
      const m = have.get(renamed[block] ?? block) ?? 0;
      if (m < n) out.push(`ML-9 HONG: expect lost in ${f}, «${block || "outside the blocks"}»: ${n} to ${m}`);
    }
  }

  for (const f of files.filter((x) => SCANNED.test(x))) {
    const added = lost(h(f), b(f)).join("\n");
    const gone = lost(b(f), h(f)).join("\n");
    for (const l of added.split("\n"))
      if (LOOSE.some((re) => re.test(l))) out.push(`ML-9 HONG: loosened: ${f}: ${l.trim()}`);
    for (const re of LIMITS) {
      // A limit put in the place of another is held to that one, a new one to the largest the file had.
      const old = values(re, gone);
      const top = Math.max(0, ...(old.length > 0 ? old : values(re, b(f))));
      for (const v of values(re, added))
        if (v > top) out.push(`ML-9 HONG: loosened: ${f}: limit ${v}, was ${top || "none"}`);
    }
  }
  return out;
}

/** Is this row in the base already, and every reason HEAD is not as agreed. */
function verdict(change) {
  if (patched(change.base.get(CI) ?? "", true) === null) return { later: false, out: problems(change) };
  const kept = patched(change.head.get(CI) ?? "", true) !== null;
  return { later: true, out: kept ? [] : ["ML-9 HONG: ci.yml differs from the patch"] };
}

/** The change with one file of HEAD edited; the edit must bite. */
function broken(change, file, edit) {
  const before = change.head.get(file) ?? "";
  const after = edit(before);
  if (after === before) throw new Error(`control on ${file} changed nothing`);
  return { ...change, head: new Map([...change.head, [file, after]]) };
}

const CONTROLS = [
  ["retry", "tests/ci-db.test.ts", (t) => `${t}it("x", { retry: 2 }, () => {});\n`, "ML-9 HONG: loosened"],
  ["a skip", "tests/bai-do.test.ts", (t) => `${t}it.skip("x", () => {});\n`, "ML-9 HONG: loosened"],
  ["a stray line in ci.yml", CI, (t) => t.replace("      fail-fast: false\n", "      fail-fast: false\n      max-parallel: 4\n"),
    "ML-9 HONG: ci.yml differs from the patch"],
  ["a file of tests/db", "tests/db/cach-ly.db.test.ts", (t) => `${t}\n`, "ML-9 HONG: tests/db/cach-ly.db.test.ts changed"],
  ["a spec of tests/e2e-db", "tests/e2e-db/hom-nay-quyen.spec.ts", (t) => `${t}\n`,
    "ML-9 HONG: tests/e2e-db/hom-nay-quyen.spec.ts changed"],
  ["an expect taken out", "tests/ci-yml-patch.test.ts", (t) => t.replace(/^ {4}expect\(partsOf\(workflow\)\)\.toHaveLength\(15\);\n/m, ""),
    "ML-9 HONG: expect lost"],
  ["a test taken out", "tests/ci-db.test.ts", (t) => t.replace('a new file %s finds its part by itself"', 'x"'), "ML-9 HONG: case lost"],
  ["a limit raised", "tests/ci-db-chia-phan.test.ts", (t) => t.replace("timeout: 60_000,", "timeout: 10 * 60_000,"),
    "ML-9 HONG: loosened: tests/ci-db-chia-phan.test.ts: limit 600000, was 60000"],
];

/** Lines written here, and whether the check must stop at them. */
const SAMPLES = [
  ...[
    'it.skip("x", f);', 'it.skip.each([1])("x", f);', 'it.skipIf(ci)("x", f);', 'it.runIf(false)("x", f);',
    'test.only("x", f);', 'describe.only("x", f);', 'test.fixme("x");', 'it("x", { skip: true }, f);', "  retries: 2,",
    "vitest run --retry=3", "playwright test --retries=3", "vitest run --shard=1/2", "playwright test --grep-invert x",
    "playwright test --last-failed", "vitest run --exclude tests/db/a.db.test.ts", "        continue-on-error: true",
  ].map((l) => [l, true]),
  ...['const only = files[0];', "# a red first part does not skip the second", 'expect(t.status === "skipped").toBe(true);'].map((l) => [l, false]),
];

/** Branches opened after this row is in main: their base has the patched ci.yml. */
function laterControls(now, old) {
  const pair = (from, to, more = []) => ({ base: new Map([[CI, from]]), head: new Map([[CI, to], ...more]) });
  const drop = (phan) => now.replace(new RegExp(`^ {10}- \\{ phan: ${phan}, .*\\n`, "m"), "");
  const differs = "ML-9 HONG: ci.yml differs from the patch";
  return [
    ["a later branch that edits a test of this row", pair(now, now, [["tests/ci-db.test.ts", "// a remark\n"]]), true, null],
    ["a later branch that adds a line at the end of ci.yml", pair(now, `${now}# a later row\n`), true, null],
    ...["bai-db-4", "co-phien-1440-3"].map((p) => [`a later branch that drops ${p}`, pair(now, drop(p)), true, differs]),
    ["a later branch that puts the old ci.yml back", pair(now, old), true, differs],
    ["a base without this row, and a test skipped", pair(old, now, [["tests/ci-db.test.ts", 'it.skip("x", f);\n']]), false,
      "ML-9 HONG: loosened"],
  ];
}

const at = process.argv.indexOf("--goc");
const ref = at > 0 ? process.argv[at + 1] : "origin/main";
const base = git("merge-base", "HEAD", ref).trim();
const head = git("rev-parse", "HEAD").trim();
console.log(`khong-noi: ${head.slice(0, 9)} against ${base.slice(0, 9)} (${ref})`);

const changed = git("diff", "--name-only", "--no-renames", base, "HEAD").split("\n").filter(Boolean);
// The files the controls edit are read even when this change leaves them alone.
const wanted = [...new Set([...changed, ...CONTROLS.map((c) => c[1])])];
const read = (rev) => new Map(wanted.map((f) => [f, LOCKED.test(f) || SCANNED.test(f) ? show(rev, f) : ""]));
const change = { base: read(base), head: read("HEAD") };
const now = change.head.get(CI) ?? "";

let red = false;
for (const [name, made, later, want] of laterControls(now, patched(now, true) ?? "")) {
  const got = verdict(made);
  const ok = got.later === later && (want === null ? got.out.length === 0 : got.out.some((p) => p.startsWith(want)));
  red ||= !ok;
  console.log(`control (${name}): ${ok ? (want === null ? "green" : "red as it must be") : `WRONG: ${got.out[0] ?? "green"}`}`);
}
const { later, out: found } = verdict(change);
// The next controls edit the difference this row makes. A later row's difference is not that one.
for (const [name, file, edit, want] of later ? [] : CONTROLS) {
  // The control must add its message to what the real change gives.
  const before = new Set(found);
  const got = problems(broken(change, file, edit)).filter((p) => !before.has(p) || p === want);
  const ok = got.some((p) => p.startsWith(want));
  red ||= !ok;
  console.log(`control (${name}): ${ok ? `red as it must be: ${got.find((p) => p.startsWith(want))}` : "NOT caught"}`);
}
const wrong = SAMPLES.filter(([line, stop]) => LOOSE.some((re) => re.test(line)) !== stop);
for (const [line] of wrong) console.log(`control (lines written here): WRONG on: ${line}`);
if (wrong.length === 0) console.log(`control (${SAMPLES.length} lines written here): each stopped or let through as written`);
red ||= wrong.length > 0;
for (const p of found) console.log(p);
if (red || found.length > 0) process.exit(1);
console.log(
  later
    ? "khong-noi: ok, this row is in the base: only its lines of ci.yml were checked"
    : `khong-noi: ok, ${changed.length} files changed, nothing loosened`,
);
