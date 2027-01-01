#!/usr/bin/env node
// E10: reads the log of the owner's trial of units sent on the real Zalo (evidence/thu-that.jsonl): the three steps of AC-10 in their
// order, every one «đạt», one message on the phone at each, with the real library, all on one commit, and no file that decides what Zalo
// is told changed since. A line holds the listed fields only, so no number, name or text can stand in it; what is refused is said
// without repeating the line. tests/gui-can-zalo-thu-that.test.ts breaks each rule on a made-up trial.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const file = resolve(root, "_acceptance/gui-can-qua-zalo-cua-san/evidence/thu-that.jsonl");
/**
 * What decides what Zalo is told and what is made of its answer: the service, the words between it and the product, where the message
 * is put together from its units and made a task, and the functions of the database that give the task out and take a result or a
 * message in. No screen and no door: those are asked with the fake Zalo at every grading, and none needs the owner's phones again.
 * Of the functions, the bodies this row stands on: a later row that writes one of them again does not send the owner back.
 */
export const PATHS = [
  "services/zalo/src",
  "services/zalo/package.json",
  "services/zalo/package-lock.json",
  "src/app/api/v1/messaging/service/route.ts",
  "src/modules/messaging/service-http.ts",
  "src/modules/messaging/service-protocol.ts",
  "src/modules/messaging/service-request.ts",
  "src/modules/messaging/tasks.ts",
  "src/modules/messaging/send-units.ts",
  "src/modules/sharing/units-message.ts",
  ":(glob)db/migrations/07[3469]_*.sql",
  ":(glob)db/migrations/08[12346]_*.sql",
];

/** At each the owner counts the messages that came: to the buyer's phone at the first two, to the brokerage's at the last. */
export const STEPS = ["three-units", "ten-units", "answered"];
const FIELDS = new Set(["step", "at", "result", "received", "adapter", "commit"]);
/** A rehearsal with the fake Zalo writes another name here. The parts are short: a telephone number does not fit in them. */
const ADAPTER = /^zca-js@\d{1,2}\.\d{1,2}\.\d{1,2}$/;
const GOOD = "đạt";
const RESULTS = new Set([GOOD, "không đạt"]);

/** The hour as the trial writes it, to the letter: Date.parse alone passes over whatever stands in brackets beside it. */
const isHour = (at) => typeof at === "string" && !Number.isNaN(Date.parse(at)) && new Date(at).toISOString() === at;

/** What is wrong with one line; `before` is the line above it. */
function wrongIn(line, before) {
  const { step } = line;
  const said = [];
  for (const field of Object.keys(line)) if (!FIELDS.has(field)) said.push("a field nobody asked for");
  if (line.result !== GOOD) said.push(RESULTS.has(line.result) ? `«${line.result}»` : "no result");
  if (!ADAPTER.test(line.adapter)) said.push("not the real library");
  // The number itself is not repeated: a phone number is a number too.
  if (line.received !== 1) said.push("the phone did not get exactly one");
  if (!isHour(line.at)) said.push("no hour");
  else if (before && Date.parse(line.at) < Date.parse(before.at)) said.push("before the step above it");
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

/**
 * The lines of the log, and which ones cannot be read: a line has to be written as the trial writes it, for of a field said twice
 * reading alone keeps the last and hides the first. Such a line is named by its place only: whatever is on it may be a number.
 */
export function linesOf(text) {
  const lines = [];
  const broken = [];
  for (const [i, raw] of text.split("\n").entries()) {
    if (!raw) continue;
    let line = null;
    try {
      line = JSON.parse(raw);
    } catch {
      // Named below, like any other line that is no record: the parser's own words would repeat the line.
    }
    if (line && typeof line === "object" && !Array.isArray(line) && JSON.stringify(line) === raw) lines.push(line);
    else broken.push(`line ${i + 1} is not a record`);
  }
  return { lines, broken };
}

function main() {
  if (!existsSync(file)) {
    console.error("no trial yet: evidence/thu-that.jsonl is missing (thu-that.mjs, by the owner)");
    process.exit(1);
  }
  const { lines, broken } = linesOf(readFileSync(file, "utf8"));
  const changed = (commit) =>
    execFileSync("git", ["-C", root, "diff", "--name-only", commit, "--", ...PATHS], { encoding: "utf8" })
      .split("\n")
      .filter(Boolean);
  const found = [...broken, ...problems(lines, changed)];
  if (found.length) console.error(found.join("\n"));
  else console.log(`the trial is whole: ${STEPS.join(", ")}`);
  process.exit(found.length ? 1 : 0);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
