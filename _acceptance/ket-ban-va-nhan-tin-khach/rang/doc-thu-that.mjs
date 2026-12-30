#!/usr/bin/env node
// E11: reads the log of the owner's trial with a buyer on the real Zalo (evidence/thu-that.jsonl): the six steps of AC-11 in
// their order, every one «đạt», one invitation and one message on the phone, all on one commit, and no file of the Zalo
// path changed since. A line holds the listed fields only, so no number, name or text can stand in it; what is refused is
// said without repeating the line. tests/khach-thu-that.test.ts breaks each rule on a made-up trial.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const file = resolve(root, "_acceptance/ket-ban-va-nhan-tin-khach/evidence/thu-that.jsonl");
const PATHS = [
  "src/app/(app)/inbox",
  "src/app/api/v1/messaging",
  "src/modules/messaging",
  "services/zalo",
  ":(glob)db/migrations/08[234]_*.sql",
];

export const STEPS = ["found", "invited", "accepted", "found-again", "sent", "answered"];
/** At these two the owner counts what came to the phone. */
const COUNTED = new Set(["invited", "sent"]);
const FIELDS = new Set(["step", "at", "result", "received", "commit"]);
const GOOD = "đạt";
const RESULTS = new Set([GOOD, "không đạt"]);

/** What is wrong with one line; `before` is the line above it. */
function wrongIn(line, before) {
  const { step } = line;
  const at = Date.parse(line.at);
  const said = [];
  for (const field of Object.keys(line)) if (!FIELDS.has(field)) said.push(`a field nobody asked for: ${field}`);
  if (line.result !== GOOD) said.push(RESULTS.has(line.result) ? `«${line.result}»` : "no result");
  if (COUNTED.has(step) && line.received !== 1) said.push(`the phone got ${Number(line.received)}, not one`);
  if (Number.isNaN(at)) said.push("no hour");
  else if (before && at < Date.parse(before.at)) said.push("before the step above it");
  return said.map((words) => `${step}: ${words}`);
}

/** What is wrong with the trial, or nothing. `changed` gives the files of PATHS that differ from a commit. */
export function problems(lines, changed) {
  const known = lines.filter((line) => STEPS.includes(line.step));
  const steps = known.map((line) => line.step);
  const commits = [...new Set(lines.map((line) => String(line.commit)))];
  const isCommit = commits.length === 1 && /^[0-9a-f]{40}$/.test(commits[0]);
  return [
    ...STEPS.filter((step) => !steps.includes(step)).map((step) => `the step «${step}» is missing`),
    ...(known.length < lines.length ? ["a line of no step"] : []),
    ...(steps.join() === STEPS.filter((step) => steps.includes(step)).join() ? [] : ["the steps are not in their order"]),
    ...known.flatMap((line, i) => wrongIn(line, known[i - 1])),
    ...(commits.length > 1 ? ["lines of more than one commit"] : []),
    ...(commits.length === 1 && !isCommit ? ["no commit"] : []),
    ...(isCommit ? changed(commits[0]).map((path) => `changed since the trial: ${path}`) : []),
  ];
}

function main() {
  if (!existsSync(file)) {
    console.error("no trial yet: evidence/thu-that.jsonl is missing (thu-that.mjs, by the owner)");
    process.exit(1);
  }
  const lines = readFileSync(file, "utf8").split("\n").filter(Boolean).map((line) => JSON.parse(line));
  const changed = (commit) =>
    execFileSync("git", ["-C", root, "diff", "--name-only", commit, "--", ...PATHS], { encoding: "utf8" })
      .split("\n")
      .filter(Boolean);
  const found = problems(lines, changed);
  if (found.length) console.error(found.join("\n"));
  else console.log(`the trial is whole: ${STEPS.join(", ")}`);
  process.exit(found.length ? 1 : 0);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
