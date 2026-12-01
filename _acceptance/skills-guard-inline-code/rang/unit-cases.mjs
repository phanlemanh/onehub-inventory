// AC-5 (E6): the behaviour this round adds has its own cases in make check. The guard test file runs alone with the
// JSON reporter; each INLINE_WRITES line must be the title of a passing "reports … inside inline code" case, each
// INLINE_READS line the title of a passing "leaves a read alone" case, the 13 write shapes and 9 read-only lines of the
// base (matrix of autonomy-change-skill) must keep their passing cases, and no case of the file may fail or be skipped.
// Usage: node unit-cases.mjs [--root <repo>]

import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { READ_LINES, WRITE_SHAPES } from "../../autonomy-change-skill/rang/matrix.mjs";
import { GUARD, INLINE_READS, INLINE_WRITES } from "./matrix.mjs";
import { root, run, verdict } from "./lib.mjs";

const dir = root();
const problems = [];
const tmp = mkdtempSync(join(tmpdir(), "sgi-uc-"));
try {
  const out = join(tmp, "report.json");
  const r = run("npx", ["vitest", "run", GUARD, "--coverage.enabled=false", "--reporter=json", `--outputFile=${out}`], {
    cwd: dir,
    env: { ...process.env, CI: "1" },
  });
  let report;
  try {
    report = JSON.parse(readFileSync(out, "utf8"));
  } catch {
    throw new Error(`vitest wrote no JSON report for ${GUARD} (exit ${r.code}): ${(r.out + r.err).trim().split("\n").slice(-4).join(" | ")}`);
  }
  const cases = report.testResults.flatMap((f) => f.assertionResults);
  if (cases.length === 0) problems.push(`vitest ran no case of ${GUARD}`);
  for (const c of cases) {
    if (c.status !== "passed") problems.push(`${GUARD} has a ${c.status} case: ${c.title}`);
  }
  const passing = (prefix, line) =>
    cases.some((c) => c.status === "passed" && c.title.startsWith(prefix) && c.title.endsWith(line));
  for (const w of INLINE_WRITES) {
    if (!passing(`reports ${w.name} inside inline code: `, w.line)) problems.push(`${GUARD} has no passing case for the inline write: ${w.line}`);
  }
  for (const line of INLINE_READS) {
    if (!passing("leaves a read alone: ", line)) problems.push(`${GUARD} has no passing case for the inline read: ${line}`);
  }
  for (const w of WRITE_SHAPES) {
    if (!cases.some((c) => c.status === "passed" && c.title === `reports ${w.name}`)) problems.push(`${GUARD} lost the base's case "reports ${w.name}"`);
  }
  for (const line of READ_LINES) {
    if (!passing("leaves a read alone: ", line)) problems.push(`${GUARD} lost the base's case "leaves a read alone: ${line}"`);
  }
  if (r.code !== 0 && problems.length === 0) problems.push(`vitest exits ${r.code} on ${GUARD}`);
} catch (err) {
  problems.push(err.message);
} finally {
  rmSync(tmp, { recursive: true, force: true });
}

verdict(
  "unit-cases",
  problems,
  `${GUARD} passes with a passing case named for each of the ${INLINE_WRITES.length} inline-code writes and each of the ${INLINE_READS.length} inline-code read-only lines, keeps the ${WRITE_SHAPES.length} write cases and ${READ_LINES.length} read cases of the base passing, none failed or skipped`,
);
