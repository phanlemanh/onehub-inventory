// Runs one measure of the record: its cases, counted by name (vitest ends with exit 0 when a name filter meets no case),
// then its breaks of hai-chieu.mjs, three at a time. Exit 1 when a case is not green or a break is not red as written.
import { execFileSync, spawn, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync } from "node:fs";

import { BREAKS } from "./hai-chieu.mjs";

const RECORD = "_acceptance/nap-tep-che-so-ngan";
const TEST = "tests/nap-tep-che-so-ngan.test.ts";
/** How many cases of the test file each measure has. */
const CASES = { E1: 8, E2: 2, E3: 4, E4: 8, E5: 23, E6: 10, E7: 3, E8: 1, E9: 1 };

const id = process.argv[2] ?? "";
if (!Object.hasOwn(CASES, id)) {
  console.error(`usage: chay.sh ${Object.keys(CASES).join("|")}`);
  process.exit(2);
}
if (!existsSync(TEST)) {
  console.error(`${id}: no ${TEST}`);
  process.exit(2);
}
const OUT = ".acceptance-runs/nap-tep-che-so-ngan";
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
    else wrong.push(`the break ${name} did not throw «${says}»: ${thrown(mine).slice(0, 3).join(" | ") || "green"}`);
    console.log(`${id}: break ${name}: ${hit ? "red as written" : "NOT red as written"}`);
  }
}
await Promise.all([worker(), worker(), worker()]);
console.log(`${id}: ${red}/${total} breaks red`);

// The signed tests of the import differ from the row's base in one value of (b3) only.
const BASE = "3e3c91db0";
const DIFFER = [
  "-    const out = (await goingOut(cells)).filter((v) => !/^\\[(SĐT|STK)\\]$/.test(v));",
  '+    const out = (await goingOut([...cells, "12345678"])).filter((v) => !/^\\[(SĐT|STK)\\]$/.test(v));',
  '-    const real = ["2,5 tỷ 3 tỷ", "75m2 4,65 tỷ", "12345678"];',
  '+    const real = ["2,5 tỷ 3 tỷ", "75m2 4,65 tỷ"];',
];
if (id === "E7") {
  const signed = execFileSync(
    "git",
    ["ls-tree", "--name-only", BASE, "tests/"],
    { encoding: "utf8" },
  )
    .split("\n")
    .filter((f) => /nap-tep-ai-.*\.test\.ts$|nap-tep-boi-canh-bang\.test|nhap-tep-loi-excel-moi\.test/.test(f));
  if (signed.length < 8) wrong.push(`only ${signed.length} signed tests at ${BASE}`);
  const lines = execFileSync("git", ["diff", "-U0", BASE, "--", ...signed], { encoding: "utf8" })
    .split("\n")
    .filter((l) => /^[-+](?![-+])/.test(l));
  if (lines.join("\n") !== DIFFER.join("\n")) wrong.push(`signed tests differ elsewhere:\n${lines.join("\n")}`);
  console.log(`E7: ${signed.length} signed tests, ${lines.length} lines differ from ${BASE}`);
}
if (id === "E9") {
  const { status } = spawnSync("make", ["-s", "ontology"], { stdio: "inherit" });
  if (status !== 0) wrong.push(`make ontology exited ${status}`);
}

for (const line of wrong) console.error(`${id} RED: ${line}`);
process.exit(wrong.length > 0 ? 1 : 0);
