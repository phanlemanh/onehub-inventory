// Runs one measure of the record: its cases, counted by name (vitest ends with exit 0 when a name filter meets no case),
// then its breaks of hai-chieu.mjs, a few at a time. Exit 1 when a case is not green or a break is not red as written.
import { execFileSync, spawn, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync } from "node:fs";

import { BREAKS } from "./hai-chieu.mjs";

const RECORD = "_acceptance/nap-tep-ten-cot-kieu-la";
const TEST = "tests/nap-tep-ten-cot-kieu-la.test.ts";
/** How many breaks, and files of signed tests, run side by side; a busy machine asks for one. */
const AT_ONCE = Math.max(1, Number(process.env.LUONG) || 3);
/** How many cases of the test file each measure has. */
const CASES = { E1: 64, E2: 2, E3: 12, E4: 44, E5: 1 };

const id = process.argv[2] ?? "";
if (!Object.hasOwn(CASES, id)) {
  console.error(`usage: chay.sh ${Object.keys(CASES).join("|")}`);
  process.exit(2);
}
if (!existsSync(TEST)) {
  console.error(`${id}: no ${TEST}`);
  process.exit(2);
}
const OUT = ".acceptance-runs/nap-tep-ten-cot-kieu-la";
mkdirSync(OUT, { recursive: true });

/** The cases of this measure in one run, each with its state and what it threw; with a break when one is named. */
function cases(broken) {
  const report = `${OUT}/${id}-${broken ?? "xanh"}-${process.pid}.json`;
  const args = ["vitest", "run", TEST, "-t", `${id} · `, "--coverage.enabled=false", "--maxWorkers=1"];
  if (broken) args.push("-c", `${RECORD}/rang/pha.config.ts`);
  args.push("--reporter=default", "--reporter=json", `--outputFile.json=${report}`);
  return new Promise((done) => {
    const child = spawn("npx", args, {
      env: { ...process.env, PHA: broken ?? "" },
      stdio: ["ignore", broken ? "ignore" : "inherit", broken ? "ignore" : "inherit"],
    });
    child.on("close", (code) => {
      const all = existsSync(report)
        ? JSON.parse(readFileSync(report, "utf8")).testResults.flatMap((f) => f.assertionResults)
        : [];
      rmSync(report, { force: true });
      const mine = all.filter((a) => a.title.startsWith(`${id} · `));
      done({ code, mine });
    });
  });
}

const wrong = [];
const green = await cases();
const passed = green.mine.filter((c) => c.status === "passed").length;
if (green.code !== 0 || passed !== CASES[id] || green.mine.length !== CASES[id])
  wrong.push(`vitest exited ${green.code}, ${passed} of ${green.mine.length} cases passed, ${CASES[id]} declared`);
console.log(`${id}: ${passed}/${CASES[id]} cases passed`);

// The first line of what a case threw, never the source a reporter prints around it.
const thrown = (mine) => mine.flatMap((c) => (c.failureMessages ?? []).map((m) => m.split("\n")[0]));
const left = Object.entries(BREAKS).filter(([, b]) => b.of === id);
const total = left.length;
let red = 0;
async function worker() {
  for (let next = left.shift(); next; next = left.shift()) {
    const [name, { says }] = next;
    const { mine } = await cases(name);
    const hit = thrown(mine).some((m) => m.startsWith(`AssertionError: ${says}`));
    if (hit) red += 1;
    else wrong.push(`the break ${name} did not throw «${says}»: ${thrown(mine).slice(0, 3).join(" | ") || (mine.length ? "green" : "the break did not fit")}`);
    console.log(`${id}: break ${name}: ${hit ? "red as written" : "NOT red as written"}`);
  }
}
await Promise.all(Array.from({ length: AT_ONCE }, worker));
console.log(`${id}: ${red}/${total} breaks red`);

// The signed tests of what an import sends, run whole on this code.
const SIGNED = /^tests\/(?:nap-tep-ai-.*|nap-tep-che-so-ngan|nap-tep-boi-canh-bang|nhap-tep-loi-excel-moi)\.test\.ts$/;
if (id === "E3") {
  const signed = execFileSync("git", ["ls-files", "tests/"], { encoding: "utf8" })
    .split("\n")
    .filter((f) => SIGNED.test(f));
  if (signed.length < 15) wrong.push(`only ${signed.length} signed test files`);
  const report = `${OUT}/${id}-da-ky-${process.pid}.json`;
  spawnSync(
    "npx",
    ["vitest", "run", ...signed, "--coverage.enabled=false", `--maxWorkers=${AT_ONCE}`, "--reporter=json", `--outputFile.json=${report}`],
    { stdio: ["ignore", "ignore", "inherit"] },
  );
  const run = existsSync(report) ? JSON.parse(readFileSync(report, "utf8")) : {};
  rmSync(report, { force: true });
  console.log(`E3: signed tests, ${signed.length} files: ${run.numPassedTests}/${run.numTotalTests} cases passed`);
  if (!(run.numTotalTests >= 2000) || run.numPassedTests !== run.numTotalTests || !run.success)
    wrong.push(`signed tests: ${run.numFailedTests} of ${run.numTotalTests} cases failed`);
}

for (const line of wrong) console.error(`${id} RED: ${line}`);
process.exit(wrong.length > 0 ? 1 : 0);
