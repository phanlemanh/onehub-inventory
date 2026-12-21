#!/usr/bin/env node
// The zero-case guard of chay.sh (row 18b, S4-r6 t8). Vitest exits 0 when its name filter matches no case, so a step
// could stay green after its cases were renamed. Reads the step's JSON results and asks every test file the step names
// for at least one passed case.
//
// A folder named in the arguments (E15 runs all of tests/db) asks every test file under it for at least one passed
// case, and the folder for at least one file (row 18d, S4-r1: a folder argument used to count as no file at all).
//
// Usage: node dem-ca.mjs <results.json> <the step's vitest arguments …>
import { readFileSync, statSync } from "node:fs";

const isFolder = (a) => {
  try {
    return !a.startsWith("-") && statSync(a).isDirectory();
  } catch {
    return false;
  }
};

const passedIn = (results) =>
  results.flatMap((r) => r.assertionResults).filter((c) => c.status === "passed").length;

/** The test files named in a step's arguments, with how many of their cases passed; a file with no result counts 0. */
/** A step's arguments without the files it leaves out: the value after each `--exclude` names no file the step runs. */
export const withoutExcluded = (args) => args.filter((a, i) => a !== "--exclude" && args[i - 1] !== "--exclude");

export function passedByFile(results, args) {
  const named = withoutExcluded(args)
    .filter((a) => /\.test\.tsx?$/.test(a))
    .map((file) => ({
      file,
      passed: passedIn(results.testResults.filter((r) => r.name.endsWith(`/${file}`))),
    }));
  const underFolders = args.filter(isFolder).flatMap((dir) => {
    const inside = results.testResults.filter((r) => r.name.includes(`/${dir.replace(/\/$/, "")}/`));
    if (inside.length === 0) return [{ file: `${dir} (không tệp nào)`, passed: 0 }];
    return inside.map((r) => ({ file: r.name.slice(r.name.indexOf(`/${dir.replace(/\/$/, "")}/`) + 1), passed: passedIn([r]) }));
  });
  return [...named, ...underFolders];
}

/**
 * Every name a step's filter alternates (`-t "a|b|c"`, `--grep "a|b"`) with at least one passed case whose full name
 * holds it (row 18d, S4-r2 #3): a file with one passed case no longer hides a renamed or deleted case of the same step.
 * `passedNames` are the full names of the passed cases.
 *
 * The name must stand whole in a title (row 18d, S4-r4 t3): it starts the full name or follows a space, and the title
 * goes on with «:», « (», a space or nothing. A longer name that only begins with it («nhan-can-tren-man» for
 * «nhan-can-tre») does not count.
 */
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
export const holdsWhole = (full, name) =>
  new RegExp(`(?:^|\\s)${escapeRe(name.replace(/:$/, ""))}(?=$|[:\\s(])`).test(full);

export function missingNames(passedNames, args) {
  const at = args.findIndex((a) => a === "-t" || a === "--grep" || a === "-g");
  if (at === -1 || at + 1 >= args.length) return [];
  return args[at + 1].split("|").filter((name) => !passedNames.some((full) => holdsWhole(full, name)));
}

const vitestPassed = (results) =>
  results.testResults
    .flatMap((r) => r.assertionResults)
    .filter((c) => c.status === "passed")
    .map((c) => c.fullName ?? [...(c.ancestorTitles ?? []), c.title].join(" "));

/**
 * Playwright's JSON report: one entry per spec and screen size (project), with the spec's title and describe path and
 * whether it passed there. A skipped test did not pass (row 18d, before round 5: `spec.ok` is true for a skipped test,
 * so a case skipped at every size used to count as passed).
 */
export function playwrightRuns(report) {
  const out = [];
  const walk = (suite, path) => {
    const here = suite.title ? [...path, suite.title] : path;
    for (const spec of suite.specs ?? [])
      for (const t of spec.tests ?? [])
        out.push({
          name: [...here, spec.title].join(" "),
          project: t.projectName,
          passed: ["expected", "flaky"].includes(t.status) && t.results?.at(-1)?.status === "passed",
        });
    for (const child of suite.suites ?? []) walk(child, here);
  };
  for (const s of report.suites ?? []) walk(s, []);
  return out;
}

/** The titles, with their describe path, of the specs that passed at one size at least. */
export const playwrightPassed = (report) => [...new Set(playwrightRuns(report).filter((r) => r.passed).map((r) => r.name))];

/**
 * The sizes a step measures, by name: `DEM_KHO="name=1440,360;other=414"`. A case the spec skips by design at some
 * sizes is declared here with the sizes it runs at; every other name must pass at every size of the configuration.
 */
export function declaredSizes(text) {
  const out = new Map();
  for (const part of (text ?? "").split(";").map((p) => p.trim()).filter(Boolean)) {
    const [name, sizes] = part.split("=");
    out.set(name.trim(), (sizes ?? "").split(",").map((x) => x.trim()).filter(Boolean));
  }
  return out;
}

/**
 * Every «name at size» the step's --grep asks for and no passed test answers. A name must pass, whole (holdsWhole), at
 * every size it has a test at in the run (a skipped test is there and did not pass), or at the sizes declared for it.
 * A name with no test at all, a declared name the filter does not hold, a declared size the configuration does not
 * have, or a declaration with no size is a fault of the step and counts as missing.
 */
export function missingRuns(runs, args, declared, sizes) {
  const at = args.findIndex((a) => a === "--grep" || a === "-g");
  const names = at === -1 || at + 1 >= args.length ? [] : args[at + 1].split("|");
  const missing = [];
  for (const [name, want] of declared) {
    if (!names.includes(name)) missing.push(`${name} (khai khổ mà bộ lọc không có)`);
    if (want.length === 0) missing.push(`${name} (khai không khổ nào)`);
    for (const s of want) if (!sizes.includes(s)) missing.push(`${name} @${s} (khổ không có trong cấu hình)`);
  }
  for (const name of names) {
    const ran = [...new Set(runs.filter((r) => holdsWhole(r.name, name)).map((r) => r.project))];
    if (ran.length === 0) missing.push(`${name} (không ca nào chạy)`);
    for (const size of declared.get(name) ?? ran)
      if (!runs.some((r) => r.passed && r.project === size && holdsWhole(r.name, name))) missing.push(`${name} @${size}`);
  }
  return missing;
}

const main = () => {
  const argv = process.argv.slice(2);
  if (argv[0] === "--pw") {
    const [, out, ...args] = argv;
    const report = JSON.parse(readFileSync(out, "utf8"));
    const runs = playwrightRuns(report);
    const sizes = (report.config?.projects ?? []).map((p) => p.name);
    const declared = declaredSizes(process.env.DEM_KHO);
    const missing = missingRuns(runs, args, declared, sizes);
    const passed = runs.filter((r) => r.passed);
    console.log(`dem-ca: ${new Set(passed.map((r) => r.name)).size} ca trình duyệt đạt, ${passed.length} lượt theo khổ`);
    for (const [name, want] of declared) console.log(`dem-ca: ${name} chỉ đo ở khổ ${want.join(", ")} (khai trong chay.sh)`);
    if (passed.length === 0 || sizes.length === 0 || missing.length > 0) {
      console.log(`DO dem-ca: không đạt ở ${missing.join(", ") || "(bộ lọc hoặc cấu hình không khổ nào)"}`);
      process.exitCode = 1;
    }
    return;
  }
  const [out, ...args] = argv;
  const results = JSON.parse(readFileSync(out, "utf8"));
  const files = passedByFile(results, args);
  const empty = files.filter((f) => f.passed === 0);
  for (const f of files) console.log(`dem-ca: ${f.passed} ca đạt ở ${f.file}`);
  if (files.length === 0 || empty.length > 0) {
    console.log(`DO dem-ca: không ca nào chạy ở ${empty.map((f) => f.file).join(", ") || "(không tệp nào)"}`);
    process.exitCode = 1;
  }
  const missing = missingNames(vitestPassed(results), args);
  if (missing.length > 0) {
    console.log(`DO dem-ca: tên trong bộ lọc không có ca nào đạt: ${missing.join(", ")}`);
    process.exitCode = 1;
  }
};
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split("/").pop())) main();
