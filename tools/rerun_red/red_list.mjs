#!/usr/bin/env node
// List the red tests of Playwright and Vitest JSON reports, so a later command can run exactly those again.
//
//   node tools/rerun_red/red_list.mjs <folder|file>…
//
// Folders are searched recursively for *.json; a file that is neither a Playwright nor a Vitest JSON report is passed
// over. One line per red test, tab-separated:
//   playwright <TAB> <project> <TAB> <file>:<line> <TAB> <describe › … › title>
//   vitest     <TAB>           <TAB> <file>:<line> <TAB> <full name, as `vitest -t` matches it>
// Red: a Playwright test whose final status is "unexpected" (red after every retry; "flaky" passed in the end), a
// Vitest assertion whose status is "failed". Playwright files are as the report names them (relative to its test
// folder); Vitest files are made relative to the current folder when they are under it.
// Exit 0 (with or without red tests) · 2 when no report could be read.
// Plain Node, imports from node: only, and no word of the repository that uses it.
import { readdirSync, readFileSync, realpathSync, statSync } from "node:fs";
import { basename, dirname, join, relative, sep } from "node:path";

/** Red tests of one Playwright JSON report. */
export function playwrightRed(report) {
  const out = [];
  const walk = (suite, titles) => {
    for (const spec of suite.specs ?? []) {
      for (const t of spec.tests ?? []) {
        if (t.status !== "unexpected") continue;
        out.push({
          kind: "playwright",
          project: t.projectName ?? "",
          file: spec.file ?? suite.file ?? "",
          line: spec.line ?? 0,
          title: [...titles, spec.title].join(" › "),
        });
      }
    }
    for (const child of suite.suites ?? []) walk(child, [...titles, child.title]);
  };
  // The top suites are files: their title is the file name, not part of the test's title path.
  for (const top of report.suites ?? []) walk(top, []);
  return out;
}

/** Red tests of one Vitest JSON report. */
export function vitestRed(report, cwd = process.cwd()) {
  const out = [];
  // The folder is resolved, not the file: a report can name a file that is gone since.
  const real = (p) => {
    try {
      return join(realpathSync(dirname(p)), basename(p));
    } catch {
      return p;
    }
  };
  for (const file of report.testResults ?? []) {
    // Both sides resolved: a temporary folder can be reached through a link (/var and /private/var on macOS).
    const rel = relative(realpathSync(cwd), real(file.name));
    const name = rel.startsWith("..") || rel.startsWith(sep) ? file.name : rel;
    for (const a of file.assertionResults ?? []) {
      if (a.status !== "failed") continue;
      out.push({
        kind: "vitest",
        project: "",
        file: name,
        line: a.location?.line ?? 0,
        title: a.fullName ?? [...(a.ancestorTitles ?? []), a.title].join(" "),
      });
    }
  }
  return out;
}

/** Which report a parsed JSON is, or null. */
export function kindOf(json) {
  if (json && Array.isArray(json.suites) && !Array.isArray(json.testResults)) return "playwright";
  if (json && Array.isArray(json.testResults)) return "vitest";
  return null;
}

function jsonFiles(path) {
  if (!statSync(path).isDirectory()) return [path];
  return readdirSync(path)
    .sort()
    .flatMap((name) => {
      const p = join(path, name);
      if (statSync(p).isDirectory()) return jsonFiles(p);
      return name.endsWith(".json") ? [p] : [];
    });
}

function main(paths) {
  if (paths.length === 0) {
    console.error("usage: node tools/rerun_red/red_list.mjs <folder|file>…");
    return 2;
  }
  let reports = 0;
  const lines = [];
  for (const file of paths.flatMap(jsonFiles)) {
    let json;
    try {
      json = JSON.parse(readFileSync(file, "utf8"));
    } catch {
      continue;
    }
    const kind = kindOf(json);
    if (kind === null) continue;
    reports++;
    const red = kind === "playwright" ? playwrightRed(json) : vitestRed(json);
    for (const t of red) lines.push([t.kind, t.project, `${t.file}:${t.line}`, t.title].join("\t"));
  }
  if (reports === 0) {
    console.error(`red_list: no Playwright or Vitest report in ${paths.join(" ")}`);
    return 2;
  }
  if (lines.length > 0) process.stdout.write(lines.join("\n") + "\n");
  return 0;
}

if (process.argv[1] && /red_list\.mjs$/.test(process.argv[1])) {
  process.exit(main(process.argv.slice(2)));
}
