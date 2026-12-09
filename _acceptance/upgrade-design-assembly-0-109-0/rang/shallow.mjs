// AC-8: the shallow-clone test passes with structure-first in its FALLS_BACK list; a depth-1 clone of
// HEAD is shallow and its design gate is green with the line of AC-1; and in that same shallow clone a
// commit that adds an action to the model's table, with no row of design/structure.yaml, turns the
// gate red on structure-first — so the check found where the branch left main, on a shallow clone,
// instead of reading nothing.
// Usage: node shallow.mjs [--root <repository>] [--depth full] [--probe none]
//   (--depth full makes a clone with the whole history; --probe none commits a change that adds no
//   action: the break copies of the measure itself)
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

import { git, head, option, ROOT, run, shallowClone, workClone } from "./lib.mjs";
import { ACTIONS, FALLS_BACK_KEY, GATE, gateLine, PROBE_ACTION, SHALLOW_TEST } from "./matrix.mjs";

const root = path.resolve(option("--root", ROOT));
const depth = option("--depth", "1");
const probe = option("--probe", "action");
const found = [];

// The test, on the tree as it is.
const testText = readFileSync(path.join(root, SHALLOW_TEST), "utf8");
if (!testText.includes(FALLS_BACK_KEY)) found.push(`${SHALLOW_TEST} has no FALLS_BACK line ${FALLS_BACK_KEY}`);
// One file of the suite: the suite's coverage threshold is for the whole suite, so coverage is off here.
const test = run("npx", ["vitest", "run", "--coverage.enabled=false", SHALLOW_TEST], root);
if (test.status !== 0) {
  const why = test.out.split("\n").filter((line) => line.includes("goi lich su git")).map((line) => line.trim().replace(/[",]+$/, "").replace(/^\+ "/, ""));
  found.push(`${SHALLOW_TEST} is red${why.length ? `: ${why.join("; ")}` : ` (exit ${test.status})`}`);
}

// The gate on a clone, then on the same clone with one more commit.
const clone =
  depth === "full"
    ? (() => {
        const c = workClone(root);
        return { kho: c.dir, remove: c.remove };
      })()
    : shallowClone(root, "HEAD", { mainAt: "origin/main" });
try {
  const shallowAnswer = git(clone.kho, "rev-parse", "--is-shallow-repository").trim();
  if (shallowAnswer !== "true") found.push("the clone is not shallow");
  const gate = run("node", ["tools/design-assembly/check.mjs"], clone.kho);
  if (gate.status !== 0) found.push(`on the shallow clone the gate exit ${gate.status}`);
  if (!gate.out.includes(gateLine(GATE))) found.push(`on the shallow clone the gate did not say: ${gateLine(GATE)}`);
  const file = path.join(clone.kho, ACTIONS);
  const text = readFileSync(file, "utf8");
  if (probe === "action") {
    if (!text.includes("\nactions:\n")) throw new Error(`${ACTIONS} has no actions key to add to`);
    writeFileSync(file, text.replace("\nactions:\n", `\nactions:\n${PROBE_ACTION}\n`));
  } else {
    writeFileSync(file, `${text}\n# a change that adds no action\n`);
  }
  git(clone.kho, "add", ACTIONS);
  git(clone.kho, "-c", "user.name=t", "-c", "user.email=t@t", "commit", "-q", "-m", "probe");
  const red = run("node", ["tools/design-assembly/check.mjs"], clone.kho);
  if (red.status === 0 || !/^\s+structure-first: not decided before it is built: Member × remove/m.test(red.out)) {
    found.push("the gate did not name structure-first for the new action");
  }
} finally {
  clone.remove();
}
for (const line of found) process.stdout.write(`shallow: ${line}\n`);
if (found.length === 0) {
  process.stdout.write(
    `shallow: ${SHALLOW_TEST} passes with structure-first in FALLS_BACK; a depth-1 clone of HEAD is shallow, its design gate exits 0 and says ${GATE.decisions} by ${GATE.checks}, and a commit there that adds an action to ${ACTIONS} with no row of design/structure.yaml turns the gate red on structure-first (at ${head(root).slice(0, 12)})\n`,
  );
}
process.exitCode = found.length ? 1 : 0;
