// AC-8, E8: this row loosens nothing. Compares HEAD with the merge base of main:
//   - no file of tests/db and no test configuration changed;
//   - ci.yml is the base with exactly the lines of the ```diff block of design.md exchanged, byte for byte;
//   - the files «chỉ thêm ca» of the contract lost no line; the two edited files lost no test but the renamed ones below,
//     and no block of theirs has fewer expect calls;
//   - no added line skips, retries or shards a test, or raises a time limit.
//   node _acceptance/ci-bai-db-ba-luong/rang/khong-noi.mjs [--goc <ref>]   base: merge-base of origin/main, or of <ref>
// Before the verdict it runs four broken copies of the change, each pinned to its message: a control that is not caught
// is red. Once the branch is in main there is no difference to read: then it checks the lines of ci.yml, and says so.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../../..");
const DESIGN = "_acceptance/ci-bai-db-ba-luong/design.md";
const CI = ".github/workflows/ci.yml";
const LOCKED = /^(tests\/db\/|vitest\.db\.config\.ts$|playwright(\.db)?\.config\.ts$)/;
const ONLY_ADDS = ["tests/ci-db.test.ts", "tests/dem-giao-nhan.test.ts", "tests/bai-do.test.ts"];
const SCANNED = /^(\.github\/workflows\/ci\.yml$|db\/scripts\/|mk\/|tests\/|(vitest|playwright)[a-z.]*\.config\.ts$)/;

/** The two edited files: titles that name the number of parts or steps, or the part that is now two. Old to new. */
const RENAMED = {
  "tests/ci-yml-patch.test.ts": {
    "muoi phan cua e2e-db (1W-1)": "muoi mot phan cua e2e-db (1W-1)",
    "e2e-db-phan la ma tran dung muoi phan da chot, moi phan mot Postgres, tai bao cao ca khi do":
      "e2e-db-phan la ma tran dung muoi mot phan da chot, moi phan mot Postgres, tai bao cao ca khi do",
  },
  "tests/ci-db-chia-phan.test.ts": {
    "ke hoach muoi phan khop ci.yml (1Z-1)": "ke hoach muoi mot phan khop ci.yml (1Z-1)",
    "the CI matrix has the ten agreed parts": "the CI matrix has the eleven agreed parts",
    "green: one postgres:16 on 127.0.0.1 named after the lane, chuan-bi cach-ly bai-db on its port while the pool runs, removed":
      "green: one postgres:16 on 127.0.0.1 named after the lane, chuan-bi cach-ly bai-db-2 on its port while the pool runs, removed",
    "%s: cach-ly-bai-db red with the reason, the nine parts still run, exit 1, no hang":
      "%s: both database parts red with the reason, the nine parts still run, exit 1, no hang",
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

/** The hunks of the design's diff block: runs of removed lines followed by the lines that take their place. */
function designHunks() {
  const block = /```diff\n([\s\S]*?)```/.exec(readFileSync(join(ROOT, DESIGN), "utf8"))?.[1] ?? "";
  const hunks = [];
  for (const l of block.split("\n").filter(Boolean)) {
    const last = hunks.at(-1);
    if (l[0] === "-" && (!last || last.add.length > 0)) hunks.push({ del: [l.slice(1)], add: [] });
    else if (l[0] === "-") last.del.push(l.slice(1));
    else if (l[0] === "+" && last) last.add.push(l.slice(1));
    else throw new Error(`design.md: unreadable diff line: ${l}`);
  }
  return hunks;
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
function problems({ base, head, hunks }) {
  const out = [];
  const files = [...new Set([...base.keys(), ...head.keys()])].sort();
  const b = (f) => base.get(f) ?? "";
  const h = (f) => head.get(f) ?? "";
  for (const f of files.filter((x) => LOCKED.test(x))) out.push(`HP-8 HONG: ${f} changed`);

  let want = b(CI);
  for (const { del, add } of hunks) {
    const from = `${del.join("\n")}\n`;
    if (want.split(from).length !== 2) out.push(`HP-8 HONG: ci.yml of the base does not have once: ${del[0].trim()}`);
    want = want.replace(from, () => `${add.join("\n")}\n`);
  }
  if (want !== h(CI)) out.push("HP-8 HONG: ci.yml differs from the design");

  for (const f of ONLY_ADDS.filter((x) => files.includes(x)))
    for (const l of lost(b(f), h(f))) out.push(`HP-8 HONG: line lost in ${f}: ${l.trim()}`);

  for (const [f, renamed] of Object.entries(RENAMED)) {
    if (!files.includes(f)) continue;
    const now = titles(h(f));
    for (const t of titles(b(f)))
      if (!now.includes(renamed[t] ?? t)) out.push(`HP-8 HONG: test lost in ${f}: ${t}`);
    const have = expects(h(f));
    for (const [block, n] of expects(b(f))) {
      const m = have.get(renamed[block] ?? block) ?? 0;
      if (m < n) out.push(`HP-8 HONG: expect lost in ${f}, «${block || "outside the blocks"}»: ${n} to ${m}`);
    }
  }

  for (const f of files.filter((x) => SCANNED.test(x))) {
    const added = lost(h(f), b(f)).join("\n");
    const gone = lost(b(f), h(f)).join("\n");
    for (const l of added.split("\n"))
      if (LOOSE.some((re) => re.test(l))) out.push(`HP-8 HONG: loosened: ${f}: ${l.trim()}`);
    for (const re of LIMITS) {
      // A limit put in the place of another is held to that one, a new one to the largest the file had.
      const old = values(re, gone);
      const top = Math.max(0, ...(old.length > 0 ? old : values(re, b(f))));
      for (const v of values(re, added))
        if (v > top) out.push(`HP-8 HONG: loosened: ${f}: limit ${v}, was ${top || "none"}`);
    }
  }
  return out;
}

/** The change with one file of HEAD edited; the edit must bite. */
function broken(change, file, edit) {
  const before = change.head.get(file) ?? "";
  const after = edit(before);
  if (after === before) throw new Error(`control on ${file} changed nothing`);
  return { ...change, head: new Map([...change.head, [file, after]]) };
}

const CONTROLS = [
  ["retry", "tests/ci-db.test.ts", (t) => `${t}it("x", { retry: 2 }, () => {});\n`, "HP-8 HONG: loosened"],
  ["a stray line in ci.yml", CI, (t) => t.replace("      fail-fast: false\n", "      fail-fast: false\n      max-parallel: 4\n"),
    "HP-8 HONG: ci.yml differs from the design"],
  ["an expect taken out", "tests/ci-yml-patch.test.ts", (t) => t.replace(/^ {4}expect\(partsOf\(workflow\)\)\.toHaveLength\(11\);\n/m, ""),
    "HP-8 HONG: expect lost"],
  ["a limit raised", "tests/ci-db-chia-phan.test.ts", (t) => t.replace("timeout: 60_000,", "timeout: 10 * 60_000,"),
    "HP-8 HONG: loosened: tests/ci-db-chia-phan.test.ts: limit 600000, was 60000"],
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

const at = process.argv.indexOf("--goc");
const ref = at > 0 ? process.argv[at + 1] : "origin/main";
const base = git("merge-base", "HEAD", ref).trim();
const head = git("rev-parse", "HEAD").trim();
const hunks = designHunks();
const counts = [hunks.flatMap((x) => x.del).length, hunks.flatMap((x) => x.add).length];
if (counts.join() !== "3,4") {
  console.log(`HP-8 HONG: design.md has ${counts.join(" and ")} lines, agreed 3 and 4`);
  process.exit(1);
}
console.log(`khong-noi: ${head.slice(0, 9)} against ${base.slice(0, 9)} (${ref})`);

if (base === head) {
  const lines = show("HEAD", CI).split("\n");
  const bad = [
    ...hunks.flatMap((x) => x.add).filter((l) => !lines.includes(l)),
    ...hunks.flatMap((x) => x.del).filter((l) => lines.includes(l)),
  ];
  for (const l of bad) console.log(`HP-8 HONG: ci.yml differs from the design: ${l.trim()}`);
  console.log("khong-noi: the branch is in main, no difference to read: only the lines of ci.yml were checked");
  process.exit(bad.length > 0 ? 1 : 0);
}

const changed = git("diff", "--name-only", "--no-renames", base, "HEAD").split("\n").filter(Boolean);
// The files the controls edit are read even when this change leaves them alone.
const wanted = [...new Set([...changed, ...CONTROLS.map((c) => c[1])])];
const read = (rev) => new Map(wanted.map((f) => [f, LOCKED.test(f) || SCANNED.test(f) ? show(rev, f) : ""]));
const change = { base: read(base), head: read("HEAD"), hunks };

let red = false;
for (const [name, file, edit, want] of CONTROLS) {
  // The control must add its message to what the real change gives.
  const before = new Set(problems(change));
  const got = problems(broken(change, file, edit)).filter((p) => !before.has(p) || p === want);
  const ok = got.some((p) => p.startsWith(want));
  red ||= !ok;
  console.log(`control (${name}): ${ok ? `red as it must be: ${got.find((p) => p.startsWith(want))}` : "NOT caught"}`);
}
const wrong = SAMPLES.filter(([line, stop]) => LOOSE.some((re) => re.test(line)) !== stop);
for (const [line] of wrong) console.log(`control (lines written here): WRONG on: ${line}`);
if (wrong.length === 0) console.log(`control (${SAMPLES.length} lines written here): each stopped or let through as written`);
red ||= wrong.length > 0;
const found = problems(change);
for (const p of found) console.log(p);
if (red || found.length > 0) process.exit(1);
console.log(`khong-noi: ok, ${changed.length} files changed, nothing loosened`);
