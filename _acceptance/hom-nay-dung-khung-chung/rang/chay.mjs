#!/usr/bin/env node
// Runs the tests of one group whole and counts them: `node chay.mjs <group>`. The files and their numbers of cases are in so-ca.tsv, so a
// case that is gone, skipped or never collected is red as a failed one is. Nothing is chosen by the name of a case.
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { BREAKS } from "./pha-bang.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "../../..");

/** The rows of so-ca.tsv: { group, kind, file, passed, skipped }. */
const TABLE = readFileSync(join(HERE, "so-ca.tsv"), "utf8")
  .split("\n")
  .filter((line) => line !== "" && !line.startsWith("#"))
  .map((line) => line.split("\t"))
  .map(([group, kind, file, passed, skipped]) => ({
    group,
    kind,
    file,
    passed: Number(passed),
    skipped: Number(skipped),
  }));

/** The groups whose eval says it opens a browser, and the kind of it: without one the group would be green on unit tests alone. */
const IN_BROWSER = {
  "goi-that": "that",
  "quyen-that": "that",
  "doc-lai-that": "that",
  "roi-that": "mau",
  "khung-that": "mau",
};

/** The browser tests that name this record, in their name or their text. */
function browserTestsOfTheRow() {
  return ["tests/e2e", "tests/e2e-db"].flatMap((dir) =>
    readdirSync(join(ROOT, dir))
      .filter((name) => name.endsWith(".spec.ts"))
      .map((name) => `${dir}/${name}`)
      .filter((file) =>
        `${file}\n${readFileSync(join(ROOT, file), "utf8")}`.includes("hom-nay-dung-khung-chung"),
      ),
  );
}

/** The breaks only a browser sees, run once by hand, and how many each eval has. A line without its red words is a promise and not a
 * measure, and so is a line taken away. */
const BY_HAND = { E2: 5, E4B: 4, E7: 15, E9: 3, E12: 1, E13: 1 };
const wrongByHand = () => {
  const lines = readFileSync(join(HERE, "pha-trinh-duyet.md"), "utf8")
    .split("\n")
    .filter((line) => /^\| E\d/.test(line));
  const of = (id) => lines.filter((line) => line.startsWith(`| ${id} |`)).length;
  return [
    ...lines
      .filter((line) => line.includes("chờ chạy"))
      .map((line) => `pha-trinh-duyet.md, not run yet:${line.split("|")[2].trimEnd()}`),
    ...Object.entries(BY_HAND)
      .filter(([id, count]) => of(id) !== count)
      .map(([id, count]) => `pha-trinh-duyet.md: ${of(id)} lines of ${id}, not ${count}`),
  ];
};

/** What is wrong with the table itself: a file that is not there, a number not filled in, a test of the row in no group, a group that says
 * it opens a browser and does not, a break whose test its group never runs on the product as it is, a break in a browser not run yet or gone. */
function wrongInTable() {
  const own = "tests/hom-nay-dung-khung-chung";
  const tests = readdirSync(join(ROOT, own))
    .filter((name) => /\.test\.tsx?$/.test(name))
    .map((name) => `${own}/${name}`);
  const listed = new Set(TABLE.map(({ file }) => file));
  return [
    ...TABLE.filter(({ file }) => !existsSync(join(ROOT, file))).map(
      ({ file }) => `${file} is not there`,
    ),
    ...TABLE.filter(({ passed }) => !(passed > 0)).map(
      ({ group, file }) => `${group}: no number for ${file}`,
    ),
    ...[...tests, ...browserTestsOfTheRow()]
      .filter((file) => !listed.has(file))
      .map((file) => `${file} is in no group`),
    ...Object.entries(IN_BROWSER)
      .filter(([group, kind]) => !TABLE.some((row) => row.group === group && row.kind === kind))
      .map(([group, kind]) => `${group}: no browser test (${kind}) is run`),
    ...BREAKS.filter(
      ({ of, check: [file] }) => !TABLE.some((row) => row.group === of && row.file === file),
    ).map(
      ({ of, name, check: [file] }) => `${of}: ${file} is not run whole, and «${name}» asks it`,
    ),
    ...wrongByHand(),
  ];
}

/** How each kind is run, and where it says what it counted. */
const RUN = {
  unit: (files, out) => ({
    args: [
      "vitest",
      "run",
      "--coverage.enabled=false",
      "--reporter=default",
      "--reporter=json",
      `--outputFile.json=${out}`,
      ...files,
    ],
    env: {},
  }),
  mau: (files, out) => ({
    args: ["playwright", "test", "--reporter=list,json", ...files],
    env: { DATABASE_URL: "", PLAYWRIGHT_JSON_OUTPUT_FILE: out },
  }),
  that: (files, out) => ({
    args: [
      "playwright",
      "test",
      "-c",
      "playwright.db.config.ts",
      "--project=360",
      "--project=1440",
      "--reporter=list,json",
      ...files,
    ],
    env: { PLAYWRIGHT_JSON_OUTPUT_FILE: out },
  }),
};

/** What vitest's report says of each file, by its path in the repository. */
function countedByVitest(report) {
  return new Map(
    report.testResults.map(({ name, assertionResults }) => {
      const of = (...states) => assertionResults.filter((a) => states.includes(a.status)).length;
      const passed = of("passed");
      const skipped = of("skipped", "pending", "todo");
      return [
        relative(ROOT, name),
        { passed, skipped, red: assertionResults.length - passed - skipped },
      ];
    }),
  );
}

/** What Playwright's report says of each file: a case that passed only when it was run again is red. */
function countedByPlaywright(report) {
  const counts = new Map();
  const walk = (suite) => {
    for (const spec of suite.specs ?? [])
      for (const test of spec.tests) {
        const file = relative(ROOT, resolve(report.config.rootDir, spec.file));
        const now = counts.get(file) ?? { passed: 0, skipped: 0, red: 0 };
        const as = { expected: "passed", skipped: "skipped" }[test.status] ?? "red";
        counts.set(file, { ...now, [as]: now[as] + 1 });
      }
    for (const inner of suite.suites ?? []) walk(inner);
  };
  for (const suite of report.suites) walk(suite);
  return counts;
}

/** Runs one kind of a group's files; the lines that say what is not as so-ca.tsv has it. */
function wrongIn(kind, rows) {
  const dir = mkdtempSync(join(tmpdir(), "khung-chung-"));
  try {
    const out = join(dir, "report.json");
    const { args, env } = RUN[kind](
      rows.map(({ file }) => file),
      out,
    );
    const run = spawnSync("npx", args, {
      cwd: ROOT,
      env: { ...process.env, ...env },
      stdio: "inherit",
    });
    const report = JSON.parse(readFileSync(out, "utf8"));
    const counted = kind === "unit" ? countedByVitest(report) : countedByPlaywright(report);
    const wrong = rows.flatMap(({ file, passed, skipped }) => {
      const got = counted.get(file) ?? { passed: 0, skipped: 0, red: 0 };
      const isRight = got.red === 0 && got.passed === passed && got.skipped === skipped;
      console.log(
        `${isRight ? "ok " : "RED"} ${file}: ${got.passed} passed, ${got.skipped} skipped, ${got.red} red`,
      );
      return isRight ? [] : [`${file}: wanted ${passed} passed and ${skipped} skipped`];
    });
    return run.status === 0 ? wrong : [...wrong, `${kind}: exit ${run.status}`];
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

const group = process.argv[2] ?? "";
if (group === "vua") {
  const wrong = wrongInTable();
  for (const line of wrong) console.error(line);
  console.log(
    wrong.length === 0
      ? `${TABLE.length} rows of so-ca.tsv stand`
      : `${wrong.length} things do not stand`,
  );
  process.exit(wrong.length === 0 ? 0 : 1);
}
const rows = TABLE.filter((row) => row.group === group);
if (rows.length === 0) {
  console.error(`chay.mjs: no file of the group «${group}» in so-ca.tsv`);
  process.exit(2);
}
const wrong = Object.keys(RUN)
  .map((kind) => [kind, rows.filter((row) => row.kind === kind)])
  .filter(([, its]) => its.length > 0)
  .flatMap(([kind, its]) => wrongIn(kind, its));
for (const line of wrong) console.error(line);
process.exit(wrong.length === 0 ? 0 : 1);
