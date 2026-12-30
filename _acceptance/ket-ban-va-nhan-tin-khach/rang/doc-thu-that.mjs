#!/usr/bin/env node
// E11: reads the log of the owner's trial with a buyer on the real Zalo (evidence/thu-that.jsonl): the eleven steps of AC-11 in
// their order, every one «đạt», one invitation, one message and one card on the phone, with the real library, all on one commit, and no file that
// decides what Zalo is told changed since. A line holds the listed fields only, so no number, name or text can stand in it; what is refused is
// said without repeating the line. tests/khach-thu-that.test.ts breaks each rule on a made-up trial.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const file = resolve(root, "_acceptance/ket-ban-va-nhan-tin-khach/evidence/thu-that.jsonl");
/**
 * What decides what Zalo is told and what is made of its answer: the service, the words between it and the product, the one place
 * where a task is made, and the functions of the database that give a task out and take a result or a message in. No sentence,
 * no door and no screen but one: those are asked with the fake Zalo at every grading, and none of them needs the owner's phones again.
 * The one is the group of photos: which photos stand together was tried on what the real Zalo sends.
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
  "src/modules/messaging/photo-groups.ts",
  "src/modules/messaging/ui/inbox/photo-group.tsx",
  ":(glob)db/migrations/07[3469]_*.sql",
  ":(glob)db/migrations/08[1234]_*.sql",
];

/** The first six with the second phone as a buyer, the rest with it as an owner. */
export const STEPS = [
  ...["found", "invited", "accepted", "found-again", "sent", "answered"],
  ...["three-photos-sent", "three-photos-shown", "card-sent", "card-received-once", "card-words-match"],
];
/** At these three the owner counts what came to the phone. */
const COUNTED = new Set(["invited", "sent", "card-received-once"]);
const FIELDS = new Set(["step", "at", "result", "received", "adapter", "commit"]);
/** A rehearsal with the fake Zalo writes another name here. */
const ADAPTER = /^zca-js@\d+\.\d+\.\d+$/;
const GOOD = "đạt";
const RESULTS = new Set([GOOD, "không đạt"]);

/** What is wrong with one line; `before` is the line above it. */
function wrongIn(line, before) {
  const { step } = line;
  const at = Date.parse(line.at);
  const said = [];
  for (const field of Object.keys(line)) if (!FIELDS.has(field)) said.push("a field nobody asked for");
  if (line.result !== GOOD) said.push(RESULTS.has(line.result) ? `«${line.result}»` : "no result");
  if (!ADAPTER.test(line.adapter)) said.push("not the real library");
  // The count itself is not repeated, and a count elsewhere is refused: a phone number is a number too.
  if (COUNTED.has(step) && line.received !== 1) said.push("the phone did not get exactly one");
  if (!COUNTED.has(step) && "received" in line) said.push("a count nobody asked for");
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

/**
 * The lines of the log, and which ones cannot be read. Such a line is named by its place only: whatever is on it may be a number.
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
    if (line && typeof line === "object" && !Array.isArray(line)) lines.push(line);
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
