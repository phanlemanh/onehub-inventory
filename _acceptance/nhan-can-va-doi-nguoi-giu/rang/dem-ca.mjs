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
export function passedByFile(results, args) {
  const named = args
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

/** Playwright's JSON report: the titles, with their describe path, of the specs that passed. */
export function playwrightPassed(report) {
  const out = [];
  const walk = (suite, path) => {
    const here = suite.title ? [...path, suite.title] : path;
    for (const spec of suite.specs ?? []) if (spec.ok) out.push([...here, spec.title].join(" "));
    for (const child of suite.suites ?? []) walk(child, here);
  };
  for (const s of report.suites ?? []) walk(s, []);
  return out;
}

const main = () => {
  const argv = process.argv.slice(2);
  if (argv[0] === "--pw") {
    const [, out, ...args] = argv;
    const names = playwrightPassed(JSON.parse(readFileSync(out, "utf8")));
    const missing = missingNames(names, args);
    console.log(`dem-ca: ${names.length} ca trình duyệt đạt`);
    if (names.length === 0 || missing.length > 0) {
      console.log(`DO dem-ca: không ca nào đạt cho ${missing.join(", ") || "(bộ lọc)"}`);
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
