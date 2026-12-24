#!/usr/bin/env node
// The case counter of chay.sh (row 3i, taken from BH-6). Vitest and Playwright both exit 0 when a filter matches nothing or when a
// case skips itself, so a step could stay green with its cases gone. This reads the run's JSON and is red unless every
// case the filter names passed, at the first try, in the number written down beforehand.
//
// Usage: node dem-ca.mjs <vitest|playwright> <results.json> <count, or + for one or more> "<name>|<name>…"
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

/** Every case of a Vitest JSON report: its full name and whether it passed. */
export const vitestCases = (report) =>
  report.testResults.flatMap((file) =>
    file.assertionResults.map((c) => ({
      name: c.fullName ?? [...(c.ancestorTitles ?? []), c.title].join(" "),
      state: c.status,
      ok: c.status === "passed",
    })),
  );

/**
 * Every case of a Playwright JSON report, one per project. `expected` is a pass at the first try; a skipped, flaky or
 * failed one is not (the report's own `ok` is true for a skipped case).
 */
export function playwrightCases(report) {
  const out = [];
  const walk = (suite, path) => {
    const here = suite.title ? [...path, suite.title] : path;
    for (const spec of suite.specs ?? [])
      for (const t of spec.tests)
        out.push({
          name: `${[...here, spec.title].join(" ")} [${t.projectName}]`,
          state: t.status,
          ok: t.status === "expected",
        });
    for (const child of suite.suites ?? []) walk(child, here);
  };
  for (const s of report.suites ?? []) walk(s, []);
  return out;
}

/** What is wrong with a run, in words; empty when it is what was written down. */
export function faults(cases, want, names) {
  // Vitest lists the cases a filter left out as skipped, so only the cases the filter names are judged.
  const mine = names.length === 0 ? cases : cases.filter((c) => names.some((n) => c.name.includes(n)));
  const passed = mine.filter((c) => c.ok);
  return [
    ...mine.filter((c) => !c.ok).map((c) => `không đạt (${c.state}): ${c.name}`),
    ...names.filter((n) => !passed.some((c) => c.name.includes(n))).map((n) => `không ca nào đạt cho «${n}»`),
    ...(want === "+"
      ? passed.length > 0
        ? []
        : ["không ca nào đạt"]
      : passed.length === Number(want)
        ? []
        : [`${passed.length} ca đạt, ghi trước là ${want}`]),
  ];
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [kind, file, want, filter = ""] = process.argv.slice(2);
  if (!["vitest", "playwright"].includes(kind) || !file || !/^(\+|[1-9]\d*)$/.test(want ?? "")) {
    console.error('usage: dem-ca.mjs <vitest|playwright> <results.json> <count|+> "<name>|<name>"');
    process.exit(2);
  }
  const report = JSON.parse(readFileSync(file, "utf8"));
  const cases = kind === "vitest" ? vitestCases(report) : playwrightCases(report);
  // The filter is a pattern for the runner («axe \(light\)»); here its names are read as plain words.
  const names = filter.split("|").map((n) => n.replace(/\\(.)/g, "$1")).filter(Boolean);
  const found = faults(cases, want, names);
  for (const f of found) console.log(`DO dem-ca: ${f}`);
  if (found.length === 0) console.log(`dem-ca: đủ ${want === "+" ? "mọi" : want} ca, không ca nào bỏ qua`);
  process.exit(found.length === 0 ? 0 : 1);
}
