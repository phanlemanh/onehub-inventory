// Reads one log of `make e2e` (Playwright's list reporter): every test with its size, file, full title and result, held
// against the counts Playwright prints itself. Used by E3, E4 and E5.
import { readFileSync } from "node:fs";
import { posix } from "node:path";
import { stripVTControlCharacters } from "node:util";
import { gunzipSync } from "node:zlib";

const LINE = /^\s+(✓|✘|-|ok|x)\s+\d+ \[([^\]]+)\] › (.+?):\d+:\d+ › (.+?)(?: \((?:[\d.]+(?:ms|s|m))\))?$/;
const RESULT = { "✓": "xanh", ok: "xanh", "✘": "đỏ", x: "đỏ", "-": "bỏ qua" };
// The list reporter prints a test's tags after its title, `--list` does not.
const untag = (title) => title.replace(/(?: @[\w-]+)+$/, "");
const SUM = ["passed", "failed", "skipped", "flaky", "did not run", "interrupted"];

export const readText = (file) => (file.endsWith(".gz") ? gunzipSync(readFileSync(file)).toString("utf8") : readFileSync(file, "utf8"));

/** { tests: Map<name, result>, sum: {passed…}, minutes, retries, problems[] }; every mismatch is a problem. */
export function readLog(text) {
  const tests = new Map();
  const problems = [];
  const lines = stripVTControlCharacters(text).split("\n").map((l) => l.trimEnd());
  let retries = 0;
  for (const l of lines) {
    const m = LINE.exec(l);
    if (!m) continue;
    if (/\(retry #\d+\)/.test(l)) retries++;
    const name = `[${m[2]}] ${posix.normalize(m[3])} › ${untag(m[4].replace(/ \(retry #\d+\)$/, ""))}`;
    if (tests.has(name) && !/\(retry #/.test(l)) problems.push(`tên trùng: ${name}`);
    tests.set(name, RESULT[m[1]]);
  }
  const sum = Object.fromEntries(SUM.map((k) => [k, 0]));
  let minutes = null;
  for (const l of lines) {
    const m = /^\s{2}(\d+) (passed|failed|skipped|flaky|did not run|interrupted)(?: \(([\d.]+)(m|s|h)\))?$/.exec(l);
    if (!m) continue;
    sum[m[2]] = Number(m[1]);
    if (m[3]) minutes = Number(m[3]) * { s: 1 / 60, m: 1, h: 60 }[m[4]];
  }
  const said = Number(/^Running (\d+) tests using \d+ workers/m.exec(lines.join("\n"))?.[1] ?? 0);
  const count = (r) => [...tests.values()].filter((v) => v === r).length;
  if (said === 0) problems.push("không có dòng Running <n> tests");
  if (tests.size !== said) problems.push(`lệch tổng kết: đọc ${tests.size} bài, Playwright khai ${said}`);
  if (count("xanh") !== sum.passed) problems.push(`lệch tổng kết: ${count("xanh")} bài xanh, Playwright in ${sum.passed}`);
  if (count("bỏ qua") !== sum.skipped) problems.push(`lệch tổng kết: ${count("bỏ qua")} bài bỏ qua, Playwright in ${sum.skipped}`);
  return { tests, sum, minutes, retries, problems };
}

/** Names and line count of a plain `playwright test --list`, whose paths are relative to tests/e2e, in the form of readLog. */
export function readList(text) {
  const names = new Set();
  let count = 0;
  for (const l of text.split("\n")) {
    const m = /^\s+\[([^\]]+)\] › (.+?):\d+:\d+ › (.+)$/.exec(l.trimEnd());
    if (!m) continue;
    count++;
    names.add(`[${m[1]}] ${posix.join("tests/e2e", m[2])} › ${untag(m[3])}`);
  }
  return { names, count };
}

/** A case of the slowed copy: the generated suite, under «cham». */
export const isSlowed = (name) => /^\[1440\] tools\/e2e_templates\/suite\.ts › cham › /.test(name);
