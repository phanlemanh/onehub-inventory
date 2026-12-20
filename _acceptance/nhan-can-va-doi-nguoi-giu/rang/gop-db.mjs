#!/usr/bin/env node
// Joins the two turns of E15's tests/db step (row 18d, G 21/12, rule 44). The step used to run tests/db in one vitest
// run; it now runs every file but the two that start the isolation runner, then those two alone. Splitting by file
// keeps every case of a file in the turn that runs the file, so the join checks files, then cases:
//   - every file vitest lists for tests/db (`vitest list --filesOnly --json`) ran in exactly one turn;
//   - no turn ran a file the list does not hold;
//   - no case of either turn failed, and each turn passed at least one case.
// It prints each turn's counts and the total, which the one-run step used to print as «Tests … (N)».
//
// Usage: node gop-db.mjs <files.json> <turn-1 results.json> <turn-2 results.json> …
// Exit 0: joined and green. Exit 1: a file missing, run twice or not listed, or a case red. Exit 2: an unreadable file.
import { readFileSync } from "node:fs";

const read = (path) => {
  try {
    return JSON.parse(readFileSync(path, "utf8"));
  } catch (e) {
    console.error(`gop-db: không đọc được ${path}: ${e.message}`);
    process.exit(2);
  }
};

const short = (file) => {
  const at = file.indexOf("/tests/db/");
  return at === -1 ? file : file.slice(at + 1);
};

/** Each turn: its files and how many of its cases passed, were skipped or failed. */
export function turnCounts(results) {
  const files = results.testResults.map((r) => short(r.name));
  const cases = results.testResults.flatMap((r) => r.assertionResults);
  const count = (s) => cases.filter((c) => c.status === s).length;
  const failedFiles = results.testResults.filter((r) => r.status === "failed").map((r) => short(r.name));
  return { files, passed: count("passed"), skipped: count("skipped") + count("pending") + count("todo"), failed: count("failed"), failedFiles };
}

/** What is wrong with the join, one line each; empty when every listed file ran once and every case is green. */
export function joinProblems(listed, turns) {
  const problems = [];
  const where = new Map();
  turns.forEach((t, i) => t.files.forEach((f) => where.set(f, [...(where.get(f) ?? []), i + 1])));
  for (const f of listed) {
    const ran = where.get(f) ?? [];
    if (ran.length === 0) problems.push(`thiếu tệp: ${f} không chạy ở lượt nào`);
    if (ran.length > 1) problems.push(`tệp chạy hai lần: ${f} (lượt ${ran.join(", ")})`);
  }
  for (const f of where.keys()) if (!listed.includes(f)) problems.push(`tệp không có trong danh sách: ${f}`);
  turns.forEach((t, i) => {
    if (t.failed > 0 || t.failedFiles.length > 0)
      problems.push(`lượt ${i + 1}: ${t.failed} ca đỏ (${t.failedFiles.join(", ") || "lỗi ngoài ca"})`);
    if (t.passed === 0) problems.push(`lượt ${i + 1}: không ca nào đạt`);
  });
  return problems;
}

function main() {
  const [listPath, ...turnPaths] = process.argv.slice(2);
  if (!listPath || turnPaths.length === 0) {
    console.error("usage: node gop-db.mjs <files.json> <turn results.json> …");
    process.exit(2);
  }
  const listed = read(listPath).map((e) => short(e.file));
  const turns = turnPaths.map((p) => turnCounts(read(p)));
  turns.forEach((t, i) =>
    console.log(`gop-db: lượt ${i + 1}: ${t.files.length} tệp, ${t.passed} đạt, ${t.skipped} bỏ qua, ${t.failed} đỏ`),
  );
  const total = (k) => turns.reduce((s, t) => s + t[k], 0);
  console.log(`gop-db: danh sách ${listed.length} tệp; cộng hai lượt ${total("passed")} đạt, ${total("skipped")} bỏ qua, ${total("failed")} đỏ`);
  const problems = joinProblems(listed, turns);
  for (const p of problems) console.log(`gop-db: ${p}`);
  process.exit(problems.length === 0 ? 0 : 1);
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split("/").pop())) main();
