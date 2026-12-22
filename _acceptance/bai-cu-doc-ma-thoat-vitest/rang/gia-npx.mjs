#!/usr/bin/env node
// A fake `npx` for the evals of bai-cu-doc-ma-thoat-vitest. bai-cu.mjs of DT-8 runs `npx vitest run … <files>
// --reporter=json --outputFile=<out>`; put a copy of this file named `npx` first on PATH and this answers instead.
// It writes a vitest JSON report in which every file named in the arguments has the number of passed cases pinned in
// bai-cu.json (GIA_NPX_GHIM: path, GIA_NPX_LOAI: unit|db), then ends as GIA_NPX says:
//   0 · 1          exit with that code
//   term           stop itself with SIGTERM after writing the report
//   term-no-report stop itself with SIGTERM before writing any report
//   no-report      exit 1 without writing the report
//   cut-report     write the first bytes of the report only, then stop itself with SIGTERM
//   bad-report     write `{}` (JSON, not vitest's shape) as the report, exit 0
//   null-case      the report's first file holds a null case, exit 0
//   red            the first file gets one failed case on top of its passed ones, exit 1
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { execFileSync } from "node:child_process";

const args = process.argv.slice(2);
const mode = process.env.GIA_NPX ?? "0";
const pinned = JSON.parse(readFileSync(process.env.GIA_NPX_GHIM, "utf8"))[process.env.GIA_NPX_LOAI ?? "unit"];
const root = execFileSync("git", ["rev-parse", "--show-toplevel"], { encoding: "utf8" }).trim();
const out = args.find((a) => a.startsWith("--outputFile="))?.slice("--outputFile=".length);
const files = args.filter((a) => a in pinned);

const cases = (n, status) => Array.from({ length: n }, (_, i) => ({ title: `ca ${i}`, status }));
const report = {
  testResults: files.map((f, i) => {
    const red = mode === "red" && i === 0;
    return {
      name: join(root, f),
      status: red ? "failed" : "passed",
      assertionResults: [...cases(pinned[f], "passed"), ...(red ? cases(1, "failed") : [])],
    };
  }),
};
if (mode === "null-case" && report.testResults[0]) report.testResults[0].assertionResults.push(null);
const text = { "cut-report": JSON.stringify(report).slice(0, 24), "bad-report": "{}" }[mode] ?? JSON.stringify(report);
if (mode !== "no-report" && mode !== "term-no-report" && out) writeFileSync(out, text);
console.log(`gia-npx: ${files.length} files, mode ${mode}`);
if (["term", "term-no-report", "cut-report"].includes(mode)) process.kill(process.pid, "SIGTERM");
else process.exit(["0", "bad-report", "null-case"].includes(mode) ? 0 : 1);
