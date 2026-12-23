#!/usr/bin/env node
// Reads the summary line that doi-chieu.mjs prints last, from a log file, and checks it.
//   node ket.mjs do <log> <pinned words>   one run that must be failed, its first error holding the words (red side)
//   node ket.mjs xanh <log>                every run passed (green side)
//   node ket.mjs du <log>                  failed 0, passed + skipped = runs listed by the config, at least one passed
import { readFileSync } from "node:fs";

const [mode, log, words] = process.argv.slice(2);
const last = readFileSync(log, "utf8").trim().split("\n").filter((l) => l.startsWith("{")).pop();
if (!last) {
  console.log(`no summary line in ${log}`);
  process.exit(2);
}
const r = JSON.parse(last);
const tag = `${r.ca} ${r.ban} ${r.tiem}`;
if (mode === "do") {
  const failed = r.runs.filter((x) => x.status === "failed");
  if (r.passed > 0 && failed.length === 0) {
    console.log(`${tag}: cu did not go red — the injection does not show the race`);
    process.exit(1);
  }
  const hit = failed.find((x) => x.error.includes(words));
  if (!hit) {
    console.log(`${tag}: cu went red, but not at «${words}»: ${failed.map((x) => x.error).join(" | ")}`);
    process.exit(1);
  }
  console.log(`cu red as expected: ${words} (${hit.project}: ${hit.error.slice(0, 160)})`);
} else if (mode === "xanh") {
  if (r.failed > 0 || r.passed === 0) {
    console.log(`${tag}: ${r.passed} of ${r.runs.length} passed — ${r.runs.filter((x) => x.status === "failed").map((x) => `${x.project}: ${x.error.slice(0, 160)}`).join(" | ")}`);
    process.exit(1);
  }
  console.log(`moi green: ${tag}, ${r.passed} passed`);
} else if (mode === "du") {
  const ok = r.failed === 0 && r.passed >= 1 && r.passed + r.skipped === r.listed && r.runs.length === r.listed;
  const by = r.runs.map((x) => `${x.project}:${x.status}`).join(" ");
  if (!ok) {
    console.log(`${tag}: ${r.passed} of ${r.listed} passed (${r.skipped} skipped by the case) — ${by}`);
    process.exit(1);
  }
  console.log(`${tag}: ${r.passed} passed, ${r.skipped} skipped by the case, ${r.listed} listed — ${by}`);
} else {
  console.log(`unknown mode ${mode}`);
  process.exit(2);
}
