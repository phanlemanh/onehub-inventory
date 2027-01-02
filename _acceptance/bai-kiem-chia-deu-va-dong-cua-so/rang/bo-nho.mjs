// AC-5, E5: on one machine and the same tests, the browser's top memory and the number of node processes the dev server
// opened are both lower with this row than before it.
//   node …/rang/bo-nho.mjs                               controls, then the two stored runs (do/bo-nho/truoc.json, nay.json)
//   node …/rang/bo-nho.mjs --tu-kiem                     the controls alone
// The runs are made by do-bo-nho.sh, beside this file.
//   node …/rang/bo-nho.mjs --doc <folder> <commit> <machine>   prints a run as it is stored, from its bai.log and bo-nho.tsv
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const DO = join(dirname(fileURLToPath(import.meta.url)), "../do/bo-nho");
const WINDOWS = "tests/e2e-db/giao-san.ts";
/** What the numbers hang on: the code that closes windows, and the tests that open them. */
const READ = [WINDOWS, "tests/e2e-db/hop-hoi.spec.ts", "tools/e2e_templates/runner.ts", "playwright.db.config.ts"];
/** Whether the files are the same at two commits; an unknown commit is a fault, never «the same». */
function sameAt(a, b, files) {
  const root = execFileSync("git", ["rev-parse", "--show-toplevel"], { encoding: "utf8" }).trim();
  const r = spawnSync("git", ["diff", "--quiet", a, b, "--", ...files], { cwd: root, encoding: "utf8" });
  if (r.status !== 0 && r.status !== 1) throw new Error(`E5 HONG: git cannot compare ${a} with ${b}: ${r.stderr.trim()}`);
  return r.status === 0;
}
/** What `next dev` writes once for each node process it opens; the log of a run without it was not read right. */
const PROCESS = /\(node:\d+\) Warning: The 'NO_COLOR'/;
const PASSED = /^\s*✓\s+\d+ \[([^\]]+)\] › (.+?)(?: \([\d.]+(?:ms|s|m)\))?\s*$/;

function read(folder, commit, may) {
  const log = readFileSync(join(folder, "bai.log"), "utf8").split("\n");
  const [head, ...rows] = readFileSync(join(folder, "bo-nho.tsv"), "utf8").trim().split("\n");
  const at = head.split("\t").indexOf("trinh_duyet_that");
  if (at < 0) throw new Error("bo-nho.tsv has no column trinh_duyet_that");
  return {
    commit,
    may,
    dinh_mb: Math.max(...rows.map((r) => Number(r.split("\t")[at]))),
    tien_trinh: log.filter((l) => PROCESS.test(l)).length,
    bai: log.flatMap((l) => {
      const m = PASSED.exec(l);
      // Without its line: the row itself moves the tests of a file down.
      return m ? [`${m[1]} ${m[2].replace(/:\d+:\d+(?= › )/, "")}`] : [];
    }),
  };
}

function judge(truoc, nay) {
  const out = [];
  const hong = (why) => out.push(`E5 HONG: ${why}`);
  if (truoc.may !== nay.may) hong(`two machines: ${truoc.may}, ${nay.may}`);
  if (truoc.commit === nay.commit) hong("one commit read twice");
  if (truoc.bai.length === 0 || JSON.stringify(truoc.bai) !== JSON.stringify(nay.bai))
    hong(`not the same tests: ${truoc.bai.length}, ${nay.bai.length}`);
  if (!(truoc.tien_trinh > 0) || !(nay.tien_trinh > 0)) hong("the count of processes read nothing");
  if (!(truoc.dinh_mb > 0) || !(nay.dinh_mb > 0)) hong("the memory was not read");
  if (!(nay.dinh_mb < truoc.dinh_mb)) hong(`not lower: browser ${truoc.dinh_mb} MB, then ${nay.dinh_mb} MB`);
  if (!(nay.tien_trinh < truoc.tien_trinh)) hong(`not lower: processes ${truoc.tien_trinh}, then ${nay.tien_trinh}`);
  return out;
}

/** Why the two runs do not speak for HEAD: the later one ran other code than HEAD has, or the earlier one had this row. */
function stale(truoc, nay, same = sameAt) {
  const out = [];
  if (!same(nay.commit, "HEAD", READ)) out.push(`E5 HONG: stale run: ${READ.join(", ")} changed since ${nay.commit}`);
  if (same(truoc.commit, nay.commit, [WINDOWS])) out.push(`E5 HONG: ${truoc.commit} closes the windows already`);
  return out;
}

function controls() {
  const a = { commit: "a", may: "m", dinh_mb: 12000, tien_trinh: 3000, bai: ["1", "2"] };
  const b = { ...a, commit: "b", dinh_mb: 1700, tien_trinh: 1000 };
  const cases = [
    ["lower on both", [a, b], null],
    ["the runs the other way round", [b, a], "E5 HONG: not lower"],
    ["memory alone lower", [a, { ...b, tien_trinh: 3000 }], "E5 HONG: not lower: processes"],
    ["processes alone lower", [a, { ...b, dinh_mb: 12000 }], "E5 HONG: not lower: browser"],
    ["no process counted before", [{ ...a, tien_trinh: 0 }, { ...b, tien_trinh: -1 }], "E5 HONG: the count of processes read nothing"],
    ["no process counted now", [a, { ...b, tien_trinh: 0 }], "E5 HONG: the count of processes read nothing"],
    ["one test less", [a, { ...b, bai: ["1"] }], "E5 HONG: not the same tests: 2, 1"],
    ["two machines", [a, { ...b, may: "n" }], "E5 HONG: two machines"],
    ["one commit", [a, { ...b, commit: "a" }], "E5 HONG: one commit read twice"],
  ];
  const old = [
    ["both runs speak for HEAD", [a, b], null, (x, y) => y === "HEAD"],
    ["the code changed since", [a, b], "E5 HONG: stale run", () => false],
    ["the earlier run had this row", [a, b], "E5 HONG: a closes the windows already", () => true],
  ];
  return [...cases, ...old].every(([name, [x, y], want, same]) => {
    const got = same ? stale(x, y, same) : judge(x, y);
    const good = want === null ? got.length === 0 : got.some((p) => p.startsWith(want));
    console.log(`control (${name}): ${good ? (want === null ? "green" : `red as it must be: ${got[0]}`) : `WRONG: ${got.join(" | ") || "green"}`}`);
    return good;
  });
}

const [flag, ...rest] = process.argv.slice(2);
if (flag === "--doc") {
  console.log(JSON.stringify(read(...rest), null, 1));
  process.exit(0);
}
if (!controls()) process.exit(1);
if (flag === "--tu-kiem") process.exit(0);
const files = ["truoc.json", "nay.json"].map((f) => join(DO, f));
if (!files.every((f) => existsSync(f))) {
  console.log("E5 HONG: no stored run: write do/bo-nho/truoc.json and nay.json with --doc first");
  process.exit(1);
}
const [truoc, nay] = files.map((f) => JSON.parse(readFileSync(f, "utf8")));
console.log(`${truoc.may}, ${truoc.bai.length} tests: browser ${truoc.dinh_mb} MB, then ${nay.dinh_mb} MB; processes ${truoc.tien_trinh}, then ${nay.tien_trinh}`);
const found = [...judge(truoc, nay), ...stale(truoc, nay)];
for (const p of found) console.log(p);
if (found.length > 0) process.exit(1);
console.log("bo-nho: ok");
