#!/usr/bin/env node
// E15 (nhan-can-va-doi-nguoi-giu), run in pieces: joins the Playwright JSON reports of the tests/e2e-db pieces and checks
// them against the full list of the same run (G 20/12, rule 44). The pieces must together hold every test of the list,
// each once or more (a setup project runs in every piece that needs it), and no test may be red or flaky.
//
//   node gop-manh.mjs <list.json> <piece.json>…
//
// list.json: `playwright test … --list --reporter=json` of the same command without --shard.
// Exit 0: every listed test is in a piece and none is red. Exit 1: a test is missing or red; each one is named.
// Exit 2: a report cannot be read.
import { readFileSync } from "node:fs";

const [listPath, ...piecePaths] = process.argv.slice(2);
if (!listPath || piecePaths.length === 0) {
  console.error("gop-manh: dùng: gop-manh.mjs <list.json> <piece.json>…");
  process.exit(2);
}

/** Every test of a Playwright JSON report: key (project › file › titles › line) and status. */
function tests(path) {
  let report;
  try {
    report = JSON.parse(readFileSync(path, "utf8"));
  } catch (e) {
    console.error(`gop-manh: không đọc được ${path}: ${e.message}`);
    process.exit(2);
  }
  const out = [];
  const walk = (suite, titles) => {
    for (const spec of suite.specs ?? []) {
      for (const t of spec.tests ?? []) {
        const key = [t.projectName, spec.file, ...titles, spec.title, spec.line].join(" › ");
        out.push({ key, status: t.status });
      }
    }
    for (const child of suite.suites ?? []) walk(child, [...titles, child.title]);
  };
  for (const s of report.suites ?? []) walk(s, []);
  return out;
}

const listed = new Set(tests(listPath).map((t) => t.key));
const seen = new Set();
const red = [];
for (const path of piecePaths) {
  const ts = tests(path);
  const count = (s) => ts.filter((t) => t.status === s).length;
  console.log(
    `gop-manh: ${path}: ${ts.length} ca — đạt ${count("expected")}, bỏ qua ${count("skipped")}, đỏ ${count("unexpected")}, chập chờn ${count("flaky")}`,
  );
  for (const t of ts) {
    seen.add(t.key);
    if (t.status === "unexpected" || t.status === "flaky") red.push(`${t.status}: ${t.key}`);
    if (!listed.has(t.key)) red.push(`ngoài danh sách: ${t.key}`);
  }
}
const missing = [...listed].filter((k) => !seen.has(k));
console.log(`gop-manh: danh sách ${listed.size} ca, các mảnh phủ ${seen.size} ca khác nhau, thiếu ${missing.length}`);
for (const k of missing) console.error(`gop-manh: thiếu: ${k}`);
for (const r of red) console.error(`gop-manh: ${r}`);
process.exit(missing.length > 0 || red.length > 0 || listed.size === 0 ? 1 : 0);
