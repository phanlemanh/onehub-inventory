// Runs one measure of the record and counts its cases by name. vitest ends with exit 0 when a name filter meets no case,
// so a renamed, skipped or missing case is only seen by counting: exit 1 unless exactly the declared number of cases
// whose title starts with «E<n> · » passed, and none of them failed or was skipped.
import { execFileSync, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, rmSync } from "node:fs";

const RULE = "tests/nap-tep-giu-kin-chu-nha.test.ts";
const SCREEN = "tests/nap-tep-giu-kin-chu-nha-man.test.tsx";
const STORE = "tests/db/nap-tep-giu-kin-chu-nha.db.test.ts";
/** `also`: a file of the module that must pass whole, with its least number of cases; this branch may add cases to it. */
/** `old`: files of earlier rows that must pass whole and that this branch does not edit, each with its least number of cases. */
const MEASURES = {
  E1: { file: RULE, cases: 34 },
  E2: { file: RULE, cases: 3 },
  E3: { file: RULE, cases: 4 },
  E4: {
    file: RULE,
    cases: 31,
    also: {
      "src/modules/imports/reread.test.ts": 9,
      "tests/nap-tep-giu-kin-chu-nha-dai.test.ts": 26,
      "tests/nap-tep-giu-kin-chu-nha-dinh.test.ts": 34,
      "tests/nap-tep-giu-kin-chu-nha-o-gop.test.ts": 19,
    },
    old: { "tests/nhap-excel-ghep-cot.test.ts": 10, "tests/nhap-tep-ghep-cot-dap-an.test.ts": 3 },
  },
  E5: { file: RULE, cases: 4 },
  E6: { file: STORE, cases: 3, config: "vitest.db.config.ts" },
  E7: { file: STORE, cases: 2, config: "vitest.db.config.ts" },
  E8: { file: SCREEN, cases: 5 },
  E9: { file: RULE, cases: 13, old: { "tests/nap-tep-ai-ro-ri.test.ts": 8 } },
};

const id = process.argv[2];
const measure = Object.hasOwn(MEASURES, id ?? "") ? MEASURES[id] : undefined;
if (!measure) {
  console.error(`usage: chay.sh ${Object.keys(MEASURES).join("|")}`);
  process.exit(2);
}

// The owner accepted the list of limits as it stood: the contract names its hash, and no measure runs on another list.
const RECORD = "_acceptance/nap-tep-giu-kin-chu-nha";
const locked = [
  ...readFileSync(`${RECORD}/contract.md`, "utf8").matchAll(/`gioi-han\.md`[^\n]*sha256 `([0-9a-f]{64})`/g),
].map((m) => m[1]);
const listed = createHash("sha256").update(readFileSync(`${RECORD}/gioi-han.md`)).digest("hex");
if (locked.length !== 1 || locked[0] !== listed) {
  console.error(`${id} RED: gioi-han.md is ${listed}, the contract locks ${locked.join(", ") || "none"}`);
  process.exit(1);
}

const OUT = ".acceptance-runs/nap-tep-giu-kin-chu-nha";
mkdirSync(OUT, { recursive: true });

/**
 * One vitest run; every case it knows with its state, and the run's own exit code. Given no file, vitest runs the whole
 * suite, so an empty list or a file that is not there stops the measure before it starts.
 */
function run(files, extra) {
  const absent = files.filter((f) => !f || !existsSync(f));
  if (files.length === 0 || absent.length > 0) {
    console.error(`${id} RED: no test file to run: ${absent.join(", ") || "empty list"}`);
    process.exit(1);
  }
  const report = `${OUT}/${id}-${process.pid}.json`;
  rmSync(report, { force: true });
  const args = ["vitest", "run", ...files, ...extra, "--coverage.enabled=false", "--maxWorkers=1"];
  const { status } = spawnSync(
    "npx",
    [...args, "--reporter=default", "--reporter=json", `--outputFile.json=${report}`],
    { stdio: "inherit" },
  );
  const cases = JSON.parse(readFileSync(report, "utf8")).testResults.flatMap((f) =>
    f.assertionResults.map((a) => ({ file: f.name, title: a.title, state: a.status })),
  );
  rmSync(report, { force: true });
  return { status, cases };
}

const wrong = [];
const mine = run(
  [measure.file],
  ["-t", `${id} · `, ...(measure.config ? ["-c", measure.config] : [])],
);
const named = mine.cases.filter((c) => c.title.startsWith(`${id} · `));
const passed = named.filter((c) => c.state === "passed").length;
if (mine.status !== 0) wrong.push(`vitest exited ${mine.status}`);
if (passed !== measure.cases || named.length !== measure.cases)
  wrong.push(`${passed} of ${named.length} cases named «${id} · » passed, ${measure.cases} declared`);
console.log(`${id}: ${passed}/${measure.cases} new cases passed`);

/** Runs the files whole: every case of each passes, and none has fewer than its number. */
function whole(least) {
  const files = Object.keys(least);
  const got = run(files, []);
  if (got.status !== 0) wrong.push(`vitest exited ${got.status} on ${files.join(", ")}`);
  for (const file of files) {
    const all = got.cases.filter((c) => c.file.endsWith(`/${file}`));
    const ok = all.filter((c) => c.state === "passed").length;
    if (ok !== all.length || ok < least[file])
      wrong.push(`${file}: ${ok} of ${all.length} passed, at least ${least[file]} declared`);
    console.log(`${id}: ${ok}/${all.length} cases passed in ${file}`);
  }
  return files;
}
if (measure.also) whole(measure.also);
if (measure.old) {
  const files = whole(measure.old);
  const base = execFileSync("git", ["merge-base", "HEAD", "origin/main"], { encoding: "utf8" });
  const edited = execFileSync("git", ["diff", "--name-only", base.trim(), "--", ...files], {
    encoding: "utf8",
  }).trim();
  if (edited) wrong.push(`earlier test files edited: ${edited.split("\n").join(", ")}`);
}

for (const line of wrong) console.error(`${id} RED: ${line}`);
process.exit(wrong.length > 0 ? 1 : 0);
