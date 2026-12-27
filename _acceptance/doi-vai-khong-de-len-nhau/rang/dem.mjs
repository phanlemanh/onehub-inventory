// Runs one measure of the record and counts its cases. vitest and Playwright end with exit 0 when a filter meets fewer
// cases than it should, so the count is what tells: exit 1 unless exactly the declared cases passed and none failed or
// was skipped. Exit 2: the measure could not be taken (E3, when no connection was seen waiting for the lock).
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync } from "node:fs";

import { marked, messagesIn } from "./nem.mjs";

const RULE = "tests/db/doi-vai-khong-de.db.test.ts";
const HTTP = "src/modules/identity/members-http.test.ts";
const SPEC = "tests/e2e-db/doi-vai-khong-de.spec.ts";
const DB = "vitest.db.config.ts";
/** The banner has one place: what a refusal told after the dialog closed may and may not do to it. */
const BANNER = { file: "tests/hop-doi-vai.test.tsx", least: 38 };
const NOT_MEASURED = "KHÔNG ĐO ĐƯỢC";
const RECORD = "_acceptance/doi-vai-khong-de-len-nhau";
const OUT = ".acceptance-runs/doi-vai-khong-de-len-nhau";

/**
 * Each part of a measure runs one test file. `names`: the starts of the titles to run, each of which must meet one
 * passing case. `least`: the file runs whole, every case passes and there are at least this many. `sizes`: the browser
 * file at these projects, `cases` in all.
 */
const MEASURES = {
  E1: [{ file: RULE, config: DB, names: ["doi-vai-cu:"] }],
  E2: [BANNER, { file: SPEC, sizes: ["360", "414", "1024", "1440"], cases: 12 }],
  E3: [{ file: RULE, config: DB, names: ["doi-vai-cung-luc:"] }],
  E4: [
    { file: RULE, config: DB, names: ["doi-vai-thieu-bo-cu:"] },
    { file: HTTP, names: ["refuses a body without the roles seen"] },
  ],
  E5: [
    { file: RULE, config: DB, names: ["bam-lai:"] },
    { file: HTTP, names: ["takes the roles seen and held in any order"] },
  ],
  E6: [
    {
      file: RULE,
      config: DB,
      names: ["quan-tri-cuoi:", "san-khac-va-da-go:", "mat-quyen-truoc-khoa:"],
    },
    { file: HTTP, least: 19 },
    { file: "tests/db/moi-nguoi.db.test.ts", config: DB, least: 20 },
    { file: "tests/db/bang-quyen-api.db.test.ts", config: DB, least: 6 },
    { file: "tests/db/nhat-ky-quan-tri.db.test.ts", config: DB, least: 22 },
  ],
  E7: [{ file: "tests/doi-vai-mot-cho-goi.test.ts", least: 3 }],
  // The first part of E2 alone: no Postgres, no browser. The breaks of the banner run this one.
  dai: [BANNER],
  // The pictures E8 looks at: the dialog right after the refused save, light and dark.
  anh: [
    { file: SPEC, sizes: ["360", "1440"], cases: 2, grep: "doi-vai-bi-tu-choi", pictures: true },
  ],
};

const id = process.argv[2];
const parts = Object.hasOwn(MEASURES, id ?? "") ? MEASURES[id] : undefined;
if (!parts) {
  console.error(`usage: chay.sh ${Object.keys(MEASURES).join("|")}`);
  process.exit(2);
}
// Given a path that is not there, vitest runs whatever else matches: name the missing file first.
const absent = parts.map((p) => p.file).filter((f) => !existsSync(f));
if (absent.length > 0) {
  console.error(`${id} RED: no test file: ${absent.join(", ")}`);
  process.exit(1);
}
mkdirSync(OUT, { recursive: true });

const wrong = [];
let notMeasured = false;
const tell = (messages) => messages.flatMap(marked).forEach((line) => console.log(line));

function vitest({ file, config, names, least }) {
  const report = `${OUT}/${id}-${process.pid}.json`;
  rmSync(report, { force: true });
  const args = ["vitest", "run", file, "--coverage.enabled=false", "--maxWorkers=1"];
  if (config) args.push("-c", config);
  if (names) args.push("-t", names.join("|"));
  args.push("--reporter=default", "--reporter=json", `--outputFile.json=${report}`);
  const { status } = spawnSync("npx", args, { stdio: "inherit" });
  if (status !== 0) wrong.push(`${file}: vitest exited ${status}`);
  if (!existsSync(report)) return void wrong.push(`${file}: no report`);
  const cases = JSON.parse(readFileSync(report, "utf8")).testResults.flatMap(
    (f) => f.assertionResults,
  );
  rmSync(report, { force: true });
  if (cases.some((c) => c.failureMessages.some((m) => m.includes(NOT_MEASURED)))) notMeasured = true;
  tell(cases.flatMap((c) => c.failureMessages));
  const passed = (list) => list.filter((c) => c.status === "passed").length;
  for (const name of names ?? []) {
    const named = cases.filter((c) => c.title.startsWith(name));
    if (named.length !== 1 || passed(named) !== 1)
      wrong.push(`«${name}»: ${passed(named)} of ${named.length} cases passed, 1 declared`);
  }
  if (least && (passed(cases) !== cases.length || cases.length < least))
    wrong.push(`${file}: ${passed(cases)} of ${cases.length} passed, at least ${least} declared`);
  console.log(`${id}: ${passed(cases)} cases passed in ${file}`);
}

/** The configuration's own reporters stay, the hydration guard among them, so the count is read from the last lines. */
function browser({ file, sizes, cases, grep, pictures }) {
  const args = ["playwright", "test", "-c", "playwright.db.config.ts", file];
  args.push(...sizes.map((s) => `--project=${s}`), ...(grep ? ["--grep", grep] : []));
  const { status, stdout, stderr } = spawnSync("npx", args, {
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
    env: { ...process.env, ...(pictures ? { DOI_VAI_ANH: `${RECORD}/evidence` } : {}) },
  });
  // eslint-disable-next-line no-control-regex
  const text = `${stdout}\n${stderr}`.replace(/\u001b\[[0-9;]*m/g, "");
  console.log(text.split("\n").filter((l) => l.trim() && !l.includes("[WebServer]")).join("\n"));
  tell(messagesIn(text));
  const count = (word) =>
    Number(text.match(new RegExp(`^\\s+(\\d+) ${word}\\b`, "m"))?.[1] ?? 0);
  if (status !== 0) wrong.push(`${file}: Playwright exited ${status}`);
  const others = ["failed", "flaky", "skipped", "interrupted", "did not run"].filter(count);
  if (count("passed") !== cases || others.length > 0)
    wrong.push(`${file}: ${count("passed")} passed, ${cases} declared; ${others.join(", ") || "no other"}`);
  console.log(`${id}: ${count("passed")}/${cases} browser cases passed`);
}

for (const part of parts) (part.sizes ? browser : vitest)(part);
if (notMeasured) {
  console.error(`${id} NOT MEASURED: no connection was seen waiting for the lock`);
  process.exit(2);
}
for (const line of wrong) console.error(`${id} RED: ${line}`);
process.exit(wrong.length > 0 ? 1 : 0);
