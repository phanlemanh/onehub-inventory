// AC-1, E1: the split takes no check away and loosens nothing. Reads the test file at the commit before it (goc.txt), as it was split
// (tach.txt, the file's blob) and at HEAD:
//   - the three cases hold exactly the expect calls of the one case, no more and no less, and start the runner three times as it did;
//   - the limits are the same two lines; no case skips, retries, returns early, runs alone or side by side;
//   - in the split itself, outside that block one remark changed and nothing else. HEAD may differ there: a later row may edit the file;
//   - the commits of this record changed no other file besides records and the log.
// Before the verdict, broken copies of the new file go through the same reading: each must be named.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "../../..");
const FILE = "tests/db/cach-ly-ban-mau.db.test.ts";
const BASE = readFileSync(join(HERE, "goc.txt"), "utf8").trim();
const SPLIT = readFileSync(join(HERE, "tach.txt"), "utf8").trim();
const git = (...a) => execFileSync("git", a, { cwd: ROOT, encoding: "utf8", maxBuffer: 1 << 28 });

const LIMITS = ["const CASE_TIMEOUT = 480_000;", "const RUN_DEADLINE = 280_000;"];
const REMARK = ["/** Up to three whole runs in one case. */", "/** One whole run in a case, or up to three side by side. */"];
const NAMES = [
  "the break files as they are leave every role as it was",
  "the role is named",
  "red direction: without the second look nothing says so",
];
const LOOSE = /\.(skip|skipIf|runIf|only|todo|fails|concurrent)\b|\b(skip|only|todo|fails|concurrent):\s*true\b|\bretry\b|^\s*return;/;

/** The block that starts at the line holding `title` and ends where its indentation closes. */
function block(text, title) {
  const lines = text.split("\n");
  const at = lines.findIndex((l) => l.includes(title));
  if (at < 0) throw new Error(`no block «${title}»`);
  const from = /^\s*"/.test(lines[at]) ? at - 1 : at;
  const pad = /^\s*/.exec(lines[from])[0];
  const to = lines.findIndex((l, i) => i > from && (l === `${pad}});` || l === `${pad});`));
  return { inside: lines.slice(from, to + 1).join("\n"), rest: [...lines.slice(0, from), ...lines.slice(to + 1)].join("\n") };
}
/** Without remarks: an expect in a remark checks nothing. */
const flat = (t) => t.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "").replace(/\s+/g, " ");
/** Every expect statement, whole, in one line each. */
const expects = (t) => [...flat(t).matchAll(/\bexpect\(.*?\);/g)].map((m) => m[0]).sort();
const count = (t, re) => (t.match(re) ?? []).length;

/** Every reason `head` is not the agreed split of `base`. */
function problems(base, head, whole = true) {
  const out = [];
  const was = block(base, "a break file that leaves a role changed is named; without the second look nothing says so");
  const now = block(head, 'describe("a break file that leaves a role changed"');
  const [a, b] = [expects(was.inside), expects(now.inside)];
  for (const e of a) if (!b.includes(e)) out.push(`expect lost: ${e}`);
  for (const e of b) if (!a.includes(e)) out.push(`expect not in the old case: ${e}`);
  if (a.length !== b.length) out.push(`expect calls: ${a.length} to ${b.length}`);
  for (const n of NAMES) if (count(now.inside, new RegExp(`"${n}"`, "g")) !== 1) out.push(`case missing: ${n}`);
  if (count(now.inside, /\bit\(/g) !== NAMES.length) out.push(`cases in the block: ${count(now.inside, /\bit\(/g)}`);
  // The old case called the runner three times; now one case calls it, and two go through changedRun, which calls it once.
  const runs = count(now.inside, /await runRunner\(/g) - 1 + count(now.inside, /await changedRun\(/g);
  if (count(was.inside, /await runRunner\(/g) !== 3 || runs !== 3) out.push(`whole runs: ${runs}, not three`);
  if (count(now.inside, /\bCASE_TIMEOUT,/g) !== NAMES.length) out.push("a case without the file's own limit");
  for (const l of LIMITS) if (!head.split("\n").includes(l)) out.push(`limit changed, wanted: ${l}`);
  for (const l of now.inside.split("\n")) if (LOOSE.test(l)) out.push(`loosened: ${l.trim()}`);
  if (whole && was.rest.replace(REMARK[0], REMARK[1]) !== now.rest) out.push("the file changed outside the case");
  return out;
}

const base = git("show", `${BASE}:${FILE}`);
const split = git("cat-file", "blob", SPLIT);
const head = git("show", `HEAD:${FILE}`);
const swap = (t, from, to) => {
  if (!t.includes(from)) throw new Error(`control changed nothing: ${from}`);
  return t.replace(from, () => to);
};
const CONTROLS = [
  ["an expect taken out", (t) => swap(t, "          expect(changed.code).toBe(1);\n", ""), "expect lost: expect(changed.code).toBe(1);"],
  ["an expect put in a remark", (t) => swap(t, "          expect(roleLines(red)).toEqual([]);", "          // expect(roleLines(red)).toEqual([]);"), "expect lost: expect(roleLines(red)).toEqual([]);"],
  ["a case that returns early", (t) => swap(t, "          expect(changed.code).toBe(1);\n", "          return;\n          expect(changed.code).toBe(1);\n"), "loosened: return;"],
  ["an expect made weaker", (t) => swap(t, 'toEqual(["HỎNG vai-cum-doi: quy_hang_app"])', "not.toEqual([])"), "expect lost: expect(roleLines(changed))"],
  ["a case taken out", (t) => swap(t, '"the role is named"', '"x"'), "case missing: the role is named"],
  ["a run taken out", (t) => swap(t, "const clean = await runRunner(`${MARK}p`, { at });", "const clean = { code: 0, out: '' };"), "whole runs: 2"],
  ["the case limit raised", (t) => swap(t, LIMITS[0], "const CASE_TIMEOUT = 960_000;"), "limit changed"],
  ["the run limit raised", (t) => swap(t, LIMITS[1], "const RUN_DEADLINE = 380_000;"), "limit changed"],
  ["a retry", (t) => swap(t, '"the role is named",', '"the role is named", { retry: 2 },'), "loosened"],
  ["a skip", (t) => swap(t, 'it(\n        "the role is named"', 'it.skip(\n        "the role is named"'), "loosened"],
  ["an edit elsewhere", (t) => swap(t, "expect(kinds).toHaveLength(13);", "expect(kinds).toHaveLength(12);"), "the file changed outside the case"],
];

let red = false;
for (const [name, edit, want] of CONTROLS) {
  const got = problems(base, edit(split)).find((p) => p.startsWith(want));
  if (!got) red = true;
  console.log(`control (${name}): ${got ? `named: ${got.slice(0, 90)}` : "E1 HONG: blind to it"}`);
}
const found = [...problems(base, split).map((p) => `the split: ${p}`), ...problems(base, head, false).map((p) => `HEAD: ${p}`)];

// What the commits of this record changed, merges aside: main's own files are not theirs.
const own = /^(_acceptance\/cach-ly-chia-ba\/|wiki\/log\/|PRODUCT-MAP\.md$|LO-TRINH\.html$)/;
const files = [...new Set(git("log", "--no-merges", "--full-diff", "--format=", "--name-only", `${BASE}..HEAD`, "--", "_acceptance/cach-ly-chia-ba/").split("\n").filter(Boolean))];
if (!files.includes(FILE)) found.push("the split is in no commit of this record");
for (const f of files) if (f !== FILE && !own.test(f)) found.push(`another file changed: ${f}`);

for (const p of found) console.log(`E1 HONG: ${p}`);
if (red || found.length > 0) process.exit(1);
console.log(`E1: ${expects(block(base, "leaves a role changed is named").inside).length} expect calls before, the same after; three runs in three cases; limits as they were; ${CONTROLS.length} controls named; ${files.length} files in the commits of this record`);
