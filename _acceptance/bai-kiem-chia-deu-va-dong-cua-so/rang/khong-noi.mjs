// AC-12, E12: this row takes no test away and loosens nothing. Compares HEAD with the merge base of main:
//   - of tests/db only the isolation case that was split changed; no *.spec.ts of tests/e2e-db and no test configuration did;
//   - ci.yml is the base with rang/ci-yml.patch applied, byte for byte;
//   - the edited test files lost no test but the renamed ones below, and no block of theirs has fewer expect calls;
//   - no added line skips, retries or shards a test, or raises a time limit, but the five of AGREED, each in its own new test.
//   node _acceptance/bai-kiem-chia-deu-va-dong-cua-so/rang/khong-noi.mjs [--goc <ref>]   base: merge-base of origin/main, or of <ref>
// Before the verdict it runs broken copies of the change, each pinned to its message: a control that is not caught is red.
// Once this row is in main (the patch comes off the base cleanly), a difference belongs to a later row: then it checks
// that the patch still comes off HEAD and that none of the sixteen parts is gone, and says so.
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../../..");
const PATCH = join(ROOT, "_acceptance/bai-kiem-chia-deu-va-dong-cua-so/rang/ci-yml.patch");
const CI = ".github/workflows/ci.yml";
const LOCKED = /^(tests\/db\/(?!cach-ly-ban-mau\.db\.test\.ts$)|tests\/e2e-db\/.*\.spec\.ts$|vitest\.db\.config\.ts$|playwright(\.db)?\.config\.ts$)/;
const SCANNED = /^(\.github\/workflows\/ci\.yml$|db\/scripts\/|mk\/|tests\/|(vitest|playwright)[a-z.]*\.config\.ts$)/;

/** The edited files with renamed cases: titles that name the number of parts, steps or runs. Old to new. */
const RENAMED = {
  "tests/ci-db.test.ts": {
    "over the ten parts the photo files run once with photos, in a report the count reads": "over the eleven parts the photo files run once with photos, in a report the count reads",
    "eleven runs over the ten parts write eleven reports (ML-6)": "twelve runs over the eleven parts write twelve reports (ML-6)"
  },
  "tests/ci-db-chia-phan.test.ts": {
    "ke hoach muoi lam phan khop ci.yml (1Z-1) (ML-7)": "ke hoach muoi sau phan khop ci.yml (1Z-1) (ML-7)",
    "the CI matrix has the fifteen agreed parts": "the CI matrix has the sixteen agreed parts",
    "--in prints the fifteen parts of ci.yml": "--in prints the sixteen parts of ci.yml",
    "one container; each database part after the one before, on its port, while browser parts still run; 17 steps": "one container; each database part after the one before, on its port, while browser parts still run; 18 steps"
  },
  "tests/ci-yml-patch.test.ts": {
    "muoi lam phan cua e2e-db (1W-1) (ML-3)": "muoi sau phan cua e2e-db (1W-1) (ML-3)",
    "e2e-db-phan la ma tran dung muoi lam phan da chot, moi phan mot Postgres, tai bao cao ca khi do": "e2e-db-phan la ma tran dung muoi sau phan da chot, moi phan mot Postgres, tai bao cao ca khi do",
    "muoi lam phan, tran va ten giu nguyen (HP-3) (ML-3)": "muoi sau phan, tran va ten giu nguyen (HP-3) (ML-3)",
    "break: a copy whose third quarter of 1440 runs the first one again is caught": "break: a copy whose third fifth of 1440 runs the first one again is caught"
  },
  "tests/dem-giao-nhan.test.ts": {
    "ten part reports count the same as the one file": "eleven part reports count the same as the one file"
  },
  "tests/rerun-red.test.ts": {},
  "tests/db/cach-ly-ban-mau.db.test.ts": {
    "a break file that leaves a role changed is named; without the second look nothing says so": "a break file that leaves a role changed"
  }
};

/** The parts CI must run, by name (AC-10). */
const PARTS = [
  "bai-db-1", "cach-ly-bai-db", "bai-db-3", "bai-db-4", "khong-phien",
  "co-phien-360-1", "co-phien-360-2", "co-phien-414-1", "co-phien-414-2", "co-phien-1024-1", "co-phien-1024-2",
  "co-phien-1440-1", "co-phien-1440-2", "co-phien-1440-3", "co-phien-1440-4", "co-phien-1440-5",
];

/**
 * The five lines the owner let through on 2027-01-01: file, the start of the test that holds the line, and the line. Each
 * stands in a test this row adds, so no test that was there before is skipped or given more time. `covers`: the tests that
 * the skip of a whole file may reach, and no other.
 */
const SLOW = "}, 30_000);";
const FRAME = "tests/e2e/cho-khung-cho-bien-mat.spec.ts";
const AGREED = [
  { file: "tests/dem-giao-nhan.test.ts", opens: 'it("the command: every file line, the total line and its exit code", ', line: SLOW },
  { file: "tests/dem-giao-nhan.test.ts", opens: 'it("break: ended with process.exit, the same command loses the total line", ', line: SLOW },
  { file: "tests/rerun-red.test.ts", opens: 'it("the command: one line per red test and exit 0", ', line: SLOW },
  { file: "tests/rerun-red.test.ts", opens: 'it("break: ended with process.exit, red tests go missing and the exit code still says 0", ', line: SLOW },
  {
    file: FRAME,
    opens: "test.beforeEach(({}, info) => {",
    line: 'test.skip(info.project.name !== "1440", "do o kho 1440");',
    covers: [
      "red direction: the wait as it was returns on the loading frame, and the title is read as none",
      "the shared wait returns once the frame is gone, and the title is there",
      "a region that comes after the frame is awaited until it is hydrated",
      "a page drawn once, taken back for the frame, then drawn again is awaited to its second drawing",
      "a frame that never goes is red, and says so",
    ],
  },
];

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
  /\b(?:\w*(?:[tT]imeout|TIMEOUT|DEADLINE))\s*[:=]\s*([\d_ *]+)/g,
  /--(?:test|hook|teardown|global)?-?[tT]imeout[= ]([\d_ *]+)/g,
  /^\s*\},\s*([\d_ *]+),?\s*\)?;?$/gm,
];
/** The limits a pattern finds; `10 * 60_000` is multiplied out. */
const values = (re, t) =>
  [...t.matchAll(re)]
    .map((m) => m[1].replaceAll("_", "").split("*").map((x) => Number(x.trim())))
    .map((xs) => xs.reduce((a, b) => a * b, 1))
    .filter((v) => v > 0);

/** Does the skip of a file reach just the tests it was agreed for? */
const coversOnly = (text, covers) =>
  (text.match(/^ *(?:test|it)\(/gm) ?? []).length === covers.length && titles(text).join("\n") === covers.join("\n");

/** The text of HEAD without the agreed lines, each taken out once and only from its own new test. */
function withoutAgreed(file, was, now) {
  const lines = now.split("\n");
  for (const { opens, line, covers } of AGREED.filter((a) => a.file === file)) {
    const from = lines.findIndex((l) => l.trim().startsWith(opens));
    if (from < 0 || was.includes(opens) || (covers && !coversOnly(now, covers))) continue;
    const indent = /^ */.exec(lines[from])[0];
    const end = lines.findIndex((l, i) => i > from && l.startsWith(`${indent}}`));
    // A time limit is the end of its test; the skip stands inside the hook.
    const at = covers ? lines.findIndex((l, i) => i > from && i < end && l.trim() === line) : end;
    if (at > 0 && lines[at].trim() === line) lines[at] = covers ? "" : `${indent}});`;
  }
  return lines.join("\n");
}

/** Every reason the change is not as agreed. `base` and `head` map each changed file to its text ("" when absent). */
function problems({ base, head }) {
  const out = [];
  const files = [...new Set([...base.keys(), ...head.keys()])].sort();
  const b = (f) => base.get(f) ?? "";
  const h = (f) => head.get(f) ?? "";
  for (const f of files.filter((x) => LOCKED.test(x) && b(x) !== h(x))) out.push(`E12 HONG: ${f} changed`);

  const want = patched(b(CI));
  if (want === null) out.push("E12 HONG: ci-yml.patch does not fit the base");
  else if (want !== h(CI)) out.push("E12 HONG: ci.yml differs from the patch");

  for (const [f, renamed] of Object.entries(RENAMED)) {
    if (!files.includes(f)) continue;
    const now = titles(h(f));
    for (const t of titles(b(f)))
      if (!now.includes(renamed[t] ?? t)) out.push(`E12 HONG: case lost in ${f}: ${t}`);
    const have = expects(h(f));
    for (const [block, n] of expects(b(f))) {
      const m = have.get(renamed[block] ?? block) ?? 0;
      if (m < n) out.push(`E12 HONG: expect lost in ${f}, «${block || "outside the blocks"}»: ${n} to ${m}`);
    }
  }

  for (const f of files.filter((x) => SCANNED.test(x))) {
    const mine = withoutAgreed(f, b(f), h(f));
    const added = lost(mine, b(f)).join("\n");
    const gone = lost(b(f), mine).join("\n");
    for (const l of added.split("\n"))
      if (LOOSE.some((re) => re.test(l))) out.push(`E12 HONG: loosened: ${f}: ${l.trim()}`);
    for (const re of LIMITS) {
      // A limit put in the place of another is held to that one, a new one to the largest the file had.
      const old = values(re, gone);
      const top = Math.max(0, ...(old.length > 0 ? old : values(re, b(f))));
      for (const v of values(re, added))
        if (v > top) out.push(`E12 HONG: loosened: ${f}: limit ${v}, was ${top || "none"}`);
    }
  }
  return out;
}

/** Is this row in the base already, and every reason HEAD is not as agreed. */
function verdict(change) {
  if (patched(change.base.get(CI) ?? "", true) === null) return { later: false, out: problems(change) };
  const now = change.head.get(CI) ?? "";
  const out = PARTS.filter((p) => !now.includes(`\n          - { phan: ${p}, `)).map((p) => `E12 HONG: part lost in ci.yml: ${p}`);
  if (patched(now, true) === null) out.push("E12 HONG: ci.yml differs from the patch");
  return { later: true, out };
}

/** The change with one file of HEAD edited; the edit must bite. */
function broken(change, file, edit) {
  const before = change.head.get(file) ?? "";
  const after = edit(before);
  if (after === before) throw new Error(`control on ${file} changed nothing`);
  return { ...change, head: new Map([...change.head, [file, after]]) };
}

const CONTROLS = [
  ["retry", "tests/ci-db.test.ts", (t) => `${t}it("x", { retry: 2 }, () => {});\n`, "E12 HONG: loosened"],
  ["a skip", "tests/bai-do.test.ts", (t) => `${t}it.skip("x", () => {});\n`, "E12 HONG: loosened"],
  ["a stray line in ci.yml", CI, (t) => t.replace("      fail-fast: false\n", "      fail-fast: false\n      max-parallel: 4\n"),
    "E12 HONG: ci.yml differs from the patch"],
  ["a file of tests/db", "tests/db/cach-ly.db.test.ts", (t) => `${t}\n`, "E12 HONG: tests/db/cach-ly.db.test.ts changed"],
  ["a spec of tests/e2e-db", "tests/e2e-db/hom-nay-quyen.spec.ts", (t) => `${t}\n`,
    "E12 HONG: tests/e2e-db/hom-nay-quyen.spec.ts changed"],
  ["an expect taken out", "tests/ci-yml-patch.test.ts", (t) => t.replace(/^ {4}expect\(partsOf\(workflow\)\)\.toHaveLength\(16\);\n/m, ""),
    "E12 HONG: expect lost"],
  ["a test taken out", "tests/ci-db.test.ts", (t) => t.replace('a new file %s finds its quarter by itself"', 'x"'), "E12 HONG: case lost"],
  ["the limit of the split case raised", "tests/db/cach-ly-ban-mau.db.test.ts", (t) => t.replace("CASE_TIMEOUT = 480_000;", "CASE_TIMEOUT = 960_000;"),
    "E12 HONG: loosened: tests/db/cach-ly-ban-mau.db.test.ts: limit 960000"],
  ["a limit raised", "tests/ci-db-chia-phan.test.ts", (t) => t.replace("timeout: 60_000,", "timeout: 10 * 60_000,"),
    "E12 HONG: loosened: tests/ci-db-chia-phan.test.ts: limit 600000, was 60000"],
  // Beside the five agreed lines: a sixth of the same kind, and each agreed line changed, moved or stretched.
  ...["tests/dem-giao-nhan.test.ts", "tests/rerun-red.test.ts", "tests/admin-log.test.ts"].map((f) => [
    `a sixth line, one more limit of 30 s in ${f}`, f, (t) => `${t}it("x", () => {\n${SLOW}\n`, `E12 HONG: loosened: ${f}: limit 30000`]),
  ["an agreed limit raised", "tests/dem-giao-nhan.test.ts", (t) => t.replace(SLOW, "}, 31_000);"),
    "E12 HONG: loosened: tests/dem-giao-nhan.test.ts: limit 31000"],
  ["an agreed limit moved to a test that was there before", "tests/rerun-red.test.ts",
    (t) => t.replace(SLOW, "});").replace('});\n\n  it("a folder without any report exits 2"', `${SLOW}\n\n  it("a folder without any report exits 2"`),
    "E12 HONG: loosened: tests/rerun-red.test.ts: limit 30000"],
  ["a sixth line, one more skip of the same words", FRAME, (t) => `${t}${AGREED[4].line}\n`, `E12 HONG: loosened: ${FRAME}: test.skip(`],
  ["the agreed skip turned to the other sizes", FRAME, (t) => t.replace('!== "1440"', '=== "1440"'), `E12 HONG: loosened: ${FRAME}: test.skip(`],
  ["a sixth test under the agreed skip", FRAME, (t) => `${t}test("x", async () => {});\n`, `E12 HONG: loosened: ${FRAME}: test.skip(`],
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
  const differs = "E12 HONG: ci.yml differs from the patch";
  return [
    ["a later branch that edits a test of this row", pair(now, now, [["tests/ci-db.test.ts", "// a remark\n"]]), true, null],
    ["a later branch that adds a line at the end of ci.yml", pair(now, `${now}# a later row\n`), true, null],
    ...PARTS.map((p) => [`a later branch that drops ${p}`, pair(now, drop(p)), true, `E12 HONG: part lost in ci.yml: ${p}`]),
    ["a later branch that puts the old ci.yml back", pair(now, old), true, differs],
    ["a base without this row, and a test skipped", pair(old, now, [["tests/ci-db.test.ts", 'it.skip("x", f);\n']]), false,
      "E12 HONG: loosened"],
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
    : `khong-noi: ok, ${changed.length} files changed, nothing loosened but the ${AGREED.length} agreed lines`,
);
