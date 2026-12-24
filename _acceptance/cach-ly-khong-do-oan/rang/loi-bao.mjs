// E8 (AC-8): when a run is red, the message of each of the three long cases holds the run's HỎNG lines, whole. A fake
// runner prints two known lines and exits 1; the tests are copied into a small tree where that fake stands in its place.
import { spawn } from "node:child_process";
import { cpSync, mkdirSync, readFileSync, symlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { before, end, startPg, workDir } from "./chung.mjs";

const RED = ["HỎNG ca-gia-mot: dòng thứ nhất biết trước", "HỎNG ca-gia-hai: dòng thứ hai biết trước"];
const FILES = ["tests/db/cach-ly.db.test.ts", "tests/db/cach-ly-hai-luot.db.test.ts"];
const CASES = [
  "two untagged runs on one lane at the same time both pass",
  "control: an unchanged copy passes",
  "a deleted, two harmless and an unparsable break file are each named",
];
const work = workDir("e8");
const { env } = startPg("tam");

/** The real runner, so that its lists can still be read, which stops right after its first database is made. The
 *  database stays: one case waits to see it, and the test file drops what it made. */
function fakeRunner(lines, code) {
  const text = readFileSync("db/scripts/cach-ly.sh", "utf8");
  const first = '\nfresh_db "$lanh"\n';
  if (text.split(first).length !== 2) throw new Error("no single place where the first database is made");
  const say = lines.map((l) => `echo "${l}"\n`).join("");
  return text.replace(first, () => `${first}created=()\n${say}exit ${code}\n`);
}

/** Runs the three cases of one version of the two files with one fake; returns case → { status, message }. */
function run(label, texts, runner) {
  const tree = join(work, label);
  for (const d of ["tests/db", "tests/support", "tests/fixtures", "tests/e2e-db"]) mkdirSync(join(tree, d), { recursive: true });
  cpSync("tests/support", join(tree, "tests/support"), { recursive: true });
  cpSync("tests/fixtures", join(tree, "tests/fixtures"), { recursive: true });
  for (const f of ["helpers.ts", "rieng-cum.ts"]) cpSync(`tests/db/${f}`, join(tree, "tests/db", f));
  // The global setup of vitest imports this one from tests/e2e-db.
  cpSync("tests/e2e-db/don-dung-tam.ts", join(tree, "tests/e2e-db/don-dung-tam.ts"));
  cpSync("db", join(tree, "db"), { recursive: true });
  writeFileSync(join(tree, "db/scripts/cach-ly.sh"), runner);
  for (const d of ["src", "ontology"]) symlinkSync(join(process.cwd(), d), join(tree, d));
  for (const f of ["vitest.db.config.ts", "package.json", "tsconfig.json"]) cpSync(f, join(tree, f));
  FILES.forEach((f, i) => writeFileSync(join(tree, f), texts[i]));
  const report = join(tree, "bao-cao.json");
  const filter = CASES.map((c) => c.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|");
  return new Promise((resolve, reject) => {
    const child = spawn(
      "npx",
      ["vitest", "run", "--root", tree, "-c", join(tree, "vitest.db.config.ts"), "-t", filter, "--reporter=json", `--outputFile=${report}`],
      { env, stdio: ["ignore", "ignore", "pipe"] },
    );
    let err = "";
    child.stderr.on("data", (d) => (err += d));
    child.on("close", () => {
      let all;
      try {
        all = JSON.parse(readFileSync(report, "utf8")).testResults.flatMap((t) => t.assertionResults);
      } catch {
        return reject(new Error(`${label}: vitest wrote no report\n${err.slice(-2000)}`));
      }
      // No case at all is a broken copy, not a red run: say what vitest said.
      if (all.length === 0) return reject(new Error(`${label}: vitest loaded no case\n${err.slice(-2000)}`));
      resolve(new Map(CASES.map((c) => {
        const hit = all.filter((t) => t.title.startsWith(c) && t.status !== "skipped" && t.status !== "pending");
        return [c, { status: hit[0]?.status ?? "không chạy", message: hit.flatMap((t) => t.failureMessages).join("\n") }];
      })));
    });
  });
}
const missing = (r) =>
  CASES.flatMap((c) => RED.filter((l) => !r.get(c).message.includes(l)).map((l) => `lời báo thiếu dòng HỎNG: «${c}» thiếu «${l}»`));

const nowTexts = FILES.map((f) => readFileSync(f, "utf8"));
const [red, quiet, old] = await Promise.all([
  run("moi-do", nowTexts, fakeRunner(RED, 1)),
  run("moi-khong-dong-hong", nowTexts, fakeRunner([], 0)),
  run("goc-do", FILES.map(before), fakeRunner(RED, 1)),
]);
const faults = missing(red);
for (const [label, r] of [["mới", red], ["mới, không dòng HỎNG", quiet], ["gốc", old]])
  for (const c of CASES) {
    const { status, message } = r.get(c);
    console.log(`${label} · ${c}: ${status}, ${RED.filter((l) => message.includes(l)).length}/2 dòng HỎNG`);
    if (status !== "failed") faults.push(`${label}: «${c}» phải đỏ, nhưng ${status}`);
  }
for (const c of CASES) if (quiet.get(c).message.includes("HỎNG ")) faults.push(`lời báo có HỎNG khi lượt không in dòng nào: «${c}»`);
const oldMissing = missing(old);
console.log(`chiều đỏ, hai tệp bài gốc: ${oldMissing.length} lỗi, đầu tiên «${oldMissing[0] ?? "—"}»`);
for (const c of [CASES[0], CASES[2]])
  if (!oldMissing.some((f) => f.includes(`«${c}»`))) faults.push(`chiều đỏ: bản gốc không thiếu dòng nào ở «${c}»`);
end("E8", faults);
