#!/usr/bin/env node
// E12: reads the owner's trial with the real Zalo (evidence/thu-that.jsonl), then turns each rule red on a copy in memory. First of all
// somebody said that the two numbers had never written to each other: that is what the trial is for, since the fake Zalo only guesses
// that a first message to a friend goes. Then every step in its order and from its own source, the answer on the row within 60 seconds,
// Zalo asked to send once, the real library on every line, nothing beyond the listed fields and no long number in them, and no file of
// PATHS changed since. tests/nhan-chu-nha-thu-that.test.ts holds the same rules on a made-up trial.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const file = resolve(root, "_acceptance/nhan-chu-nha-tu-hom-nay/evidence/thu-that.jsonl");
/** What the owner said of files changed after the trial: `{ at, by: "owner", word, trial, files: { path: sha256 } }`, one a line. */
const word = resolve(root, "_acceptance/nhan-chu-nha-tu-hom-nay/evidence/thu-that-chap-nhan.jsonl");
/**
 * The way of a question from Today to the library and of the answer back, and the trial itself with this row's own part of what it is
 * laid on. Of the listings module, the files that say whose unit it is and what waits today. Tests carry nothing of it. Later
 * migrations and what the rows share (the doors of the listings module, playwright.db.config.ts, hop-thu-san.ts, zalo-san.ts) are
 * left out on purpose: whichever row changes the way of a message has a trial of its own.
 */
export const PATHS = [
  "src/app/(app)/page.tsx",
  "src/app/(app)/today",
  "src/app/(app)/inbox",
  "src/app/api/v1/messaging",
  "src/modules/workspace",
  "src/modules/messaging",
  "src/modules/listings/kept-units.ts",
  "src/modules/listings/today-data.ts",
  "src/modules/listings/today-queue.ts",
  "src/modules/listings/today-read.ts",
  "services/zalo",
  ":(glob)db/migrations/07[2-9]_*.sql",
  ":(glob)_acceptance/nhan-chu-nha-tu-hom-nay/rang/*thu-that*",
  "_acceptance/nhan-chu-nha-tu-hom-nay/rang/playwright.config.ts",
  "tests/e2e-db/nhan-chu-nha-san.ts",
  ":(exclude,glob)**/*.test.*",
  ":(exclude)services/zalo/test",
  ":(exclude)services/zalo/README.md",
];
/** `[step, where it is seen]`. */
export const STEPS = [
  ["never-wrote-before", "person"],
  ["box-opened", "screen"],
  ["send-pressed", "screen"],
  ["send-called", "service"],
  ["waiting-shown", "screen"],
  ["received-once", "person"],
  ["answer-sent", "person"],
  ["answer-on-the-row", "screen"],
  ["answer-in-the-inbox", "screen"],
];
const FIELDS = "adapter,at,commit,env,source,step";
const ADAPTER = /^zca-js@\d+\.\d+\.\d+$/;
const COMMIT = /^[0-9a-f]{40}$/;
const SHOWN_MS = 60_000;

/** What is wrong with the trial, or nothing. `changed` gives the files of PATHS that differ from a commit. */
export function problems(lines, changed) {
  const out = [];
  lines.forEach((l, i) => {
    const at = `line ${i + 1}, ${l.step}`;
    if (Object.keys(l).sort().join() !== FIELDS) out.push(`${at}: other fields`);
    if (!ADAPTER.test(l.adapter)) out.push(`${at}: not the real library`);
    if (!COMMIT.test(l.commit)) out.push(`${at}: no commit`);
    // A commit may hold nine digits in a row by chance; its form is asked for above.
    const { commit: _, ...rest } = l;
    if (/\d{9}/.test(JSON.stringify(rest))) out.push(`${at}: a long number`);
    if (!Number.isFinite(Date.parse(l.at))) out.push(`${at}: no time`);
    if (i > 0 && Date.parse(l.at) < Date.parse(lines[i - 1].at)) out.push(`${at}: out of time order`);
  });
  STEPS.forEach(([step, source], i) => {
    if (lines[i]?.step !== step) out.push(`step ${i + 1} is not ${step}`);
    else if (lines[i].source !== source) out.push(`${step} does not come from the ${source}`);
  });
  if (lines.length > STEPS.length) out.push("steps nobody asked for");
  if (lines.filter((l) => l.step === "send-called").length > 1)
    out.push("Zalo was asked to send more than once");
  const when = (step) => Date.parse(lines.find((l) => l.step === step)?.at ?? "");
  if (!(when("answer-on-the-row") - when("answer-sent") <= SHOWN_MS))
    out.push("the answer took over 60 seconds");
  const commits = new Set(lines.map((l) => l.commit));
  if (commits.size !== 1) out.push("lines of more than one commit");
  else for (const path of changed([...commits][0])) out.push(`changed since the trial: ${path}`);
  return out;
}

/** Every rule broken once on a copy of a good trial: `[name, copy, changed, what must be said]`. */
export function breaks(lines) {
  const none = () => [];
  const index = (step) => lines.findIndex((l) => l.step === step);
  const change = (i, more) => lines.map((l, n) => (n === i ? { ...l, ...more } : l));
  const called = index("send-called");
  const late = new Date(Date.parse(lines[index("answer-sent")].at) + SHOWN_MS + 1).toISOString();
  return [
    ...lines.map((line, i) => [
      `without ${line.step}`,
      lines.filter((_, n) => n !== i),
      none,
      `step ${i + 1} is not ${STEPS[i][0]}`,
    ]),
    [
      "two calls to send",
      lines.toSpliced(called, 0, lines[called]),
      none,
      "Zalo was asked to send more than once",
    ],
    [
      "a step of the screen told by the service",
      change(index("waiting-shown"), { source: "service" }),
      none,
      "waiting-shown does not come from the screen",
    ],
    ["a stand-in library", change(0, { adapter: "fake" }), none, "not the real library"],
    ["a field off the list", change(0, { name: "x" }), none, "other fields"],
    ["a number in a field", change(1, { env: "0900000001" }), none, "a long number"],
    ["the answer too late", change(index("answer-on-the-row"), { at: late }), none, "the answer took over 60 seconds"],
    ["a line of another commit", change(2, { commit: "f".repeat(40) }), none, "lines of more than one commit"],
    [
      "a file changed since",
      lines,
      () => ["services/zalo/src/main.ts"],
      "changed since the trial: services/zalo/src/main.ts",
    ],
  ];
}

/** Whether the problems hold this one, of a line or of the whole. */
export const says = (found, want) => found.some((p) => p === want || p.endsWith(`: ${want}`));

const hashOf = (path) =>
  existsSync(path) ? createHash("sha256").update(readFileSync(path)).digest("hex") : "no file";
/**
 * The files the owner said, after the trial, that it still counts for, each at the one content they were told of. A line without
 * the owner's word, or about another trial, accepts nothing.
 */
export const accepted = (lines, commit) =>
  Object.assign(
    {},
    ...lines
      .filter((l) => l.by === "owner" && l.word?.trim() && l.trial === commit)
      .map((l) => l.files),
  );

/** The files of PATHS that differ from `commit`, those git does not know yet among them, except the ones accepted as they are. */
export function changedSince(commit, tree = root, taken = {}) {
  if (!COMMIT.test(String(commit))) return ["no commit"];
  const git = (...args) =>
    execFileSync("git", ["-C", tree, ...args, "--", ...PATHS], { encoding: "utf8" })
      .split("\n")
      .filter(Boolean);
  return [
    ...git("diff", "--name-only", commit),
    ...git("ls-files", "--others", "--exclude-standard"),
  ].filter((path) => !Object.hasOwn(taken, path) || taken[path] !== hashOf(resolve(tree, path)));
}

function main() {
  if (!existsSync(file)) {
    console.error("no trial yet: evidence/thu-that.jsonl is missing (thu-that.mjs, by the owner)");
    process.exit(1);
  }
  const lines = readFileSync(file, "utf8")
    .split("\n")
    .filter(Boolean)
    .map((l) => JSON.parse(l));
  const words = existsSync(word)
    ? readFileSync(word, "utf8")
        .split("\n")
        .filter(Boolean)
        .map((l) => JSON.parse(l))
    : [];
  const found = problems(lines, (commit) => changedSince(commit, root, accepted(words, commit)));
  if (found.length) {
    console.error(found.join("\n"));
    process.exit(1);
  }
  console.log(`the trial is whole: ${lines.map((l) => l.step).join(", ")}`);
  let ok = true;
  for (const [name, copy, change, want] of breaks(lines)) {
    const red = says(problems(copy, change), want);
    console.log(`${name}: ${red ? `red with «${want}»` : "STAYED GREEN"}`);
    ok &&= red;
  }
  process.exit(ok ? 0 : 1);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
