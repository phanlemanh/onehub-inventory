#!/usr/bin/env node
// E11: reads the owner's trial with the real Zalo (evidence/thu-that.jsonl), then turns each rule red on a copy in memory.
// Every step in its order and from its own source, one invitation in the whole trial, Zalo's three numbers read before the
// phone accepted, the real library on every line, nothing that could be a number or a name, the product and the service of
// one commit, and no file of the way to Zalo changed since it. What only shows or reads what Zalo said may have changed:
// `chay.sh E11` then rehearses the whole trial with the fake Zalo on the tree it grades. tests/ket-ban-thu-that.test.ts holds the same rules on a made-up trial.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const file = resolve(root, "_acceptance/so-co-zalo-va-ket-ban/evidence/thu-that.jsonl");
const TESTS = [
  ":(exclude,glob)**/*.test.*",
  ":(exclude)services/zalo/test",
  ":(exclude)services/zalo/README.md",
];
const WAY = [
  "services/zalo",
  "src/modules/messaging",
  "src/app/api/v1/messaging",
  // Where the block is lent to the two pages, and the save that ties what was found to its owner.
  "src/app/(app)/zalo-people.ts",
  ":(literal)src/app/api/v1/listings/[id]/owners/route.ts",
  "db/migrations/072_hop_thu_zalo.sql",
  "db/migrations/073_quan_he_zalo.sql",
];
/** The server's side of a lookup and an invitation, from its doors to the library: a change here asks for a new trial. */
export const TO_ZALO = [...WAY, ":(exclude)src/modules/messaging/ui", ...TESTS];
/** The whole of it, from where the block stands. Tests carry nothing of it. */
export const PATHS = [
  ...WAY,
  "src/modules/contacts/ui/person-slots.tsx",
  "src/modules/contacts/ui/owner-part.tsx",
  "db/migrations/073_tinh_chu_nha_mot_lan.sql",
  ":(glob)_acceptance/so-co-zalo-va-ket-ban/rang/thu-that*",
  ...TESTS,
];
/** `[step, where it is seen, which of the six steps of the owner it belongs to]`. */
export const STEPS = [
  ["found-on-inventory", "screen", 1],
  ["right-person", "person", 1],
  ["invite-pressed", "screen", 2],
  ["invite-called", "service", 2],
  ["received-once", "person", 2],
  ["same-words", "person", 2],
  ["marked-on-inventory", "screen", 3],
  ["marked-on-contacts", "screen", 3],
  ["looked-before-accepting", "service", 4],
  ["still-marked", "screen", 4],
  ["accepted", "person", 5],
  ["friend-shown", "screen", 5],
  ["nobody-found", "screen", 6],
];
/** The step that carries Zalo's own answer, and what it must be for «the brokerage asked» (`relationTo` in zalo-adapter.ts). */
export const WAITING = "looked-before-accepting";
export const FLAGS = ["isFriend", "isRequested", "isRequesting"];
/** Zalo gave all three as numbers. One it left out is not a 0: the trial then says nothing of what the other two mean. */
export const saidAll = (l) => FLAGS.every((flag) => typeof l[flag] === "number");
export const NOT_TOLD = "inconclusive: Zalo did not give all three numbers";
export const readsAsAsked = (l) =>
  l.isFriend === 0 && l.isRequested === 1 && l.isRequesting === 0;

/** The service of another commit wipes what the product knows: an older one never asks Zalo for the inbox (migration 073). */
export const APART = "the product and the service run different code";
export const areApart = (l) => l.product !== l.service;

const FIELDS = ["adapter", "at", "env", "product", "service", "source", "step"];
const ADAPTER = /^zca-js@\d+\.\d+\.\d+$/;
const TIME = /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/;

/** What is wrong with the trial, or nothing. `changed` gives the files of TO_ZALO that differ from a commit. */
export function problems(lines, changed) {
  const out = [];
  lines.forEach((l, i) => {
    const at = `line ${i + 1}`;
    const fields = [...FIELDS, ...(l.step === WAITING ? FLAGS : [])].sort().join();
    // Every field is one of a list, a time or a commit: no room for a number or a name.
    if (Object.keys(l).sort().join() !== fields) out.push(`${at}: other fields`);
    if (!ADAPTER.test(l.adapter)) out.push(`${at}: not the real library`);
    if (!TIME.test(l.at)) out.push(`${at}: no time`);
    if (l.env !== "trial") out.push(`${at}: not a trial`);
    if (areApart(l)) out.push(`${at}: ${APART}`);
    if (i > 0 && !(l.at >= lines[i - 1].at)) out.push(`${at}: out of time order`);
  });
  STEPS.forEach(([step, source], i) => {
    if (lines[i]?.step !== step) out.push(`step ${i + 1} is not ${step}`);
    else if (lines[i].source !== source) out.push(`${step} does not come from the ${source}`);
  });
  if (lines.length > STEPS.length) out.push("steps nobody asked for");
  if (lines.filter((l) => l.step === "invite-called").length > 1)
    out.push("Zalo was asked for more than one invitation");
  const waiting = lines.find((l) => l.step === WAITING);
  if (waiting && !saidAll(waiting)) out.push(NOT_TOLD);
  else if (!waiting || !readsAsAsked(waiting))
    out.push("Zalo's numbers do not read as «the brokerage asked»");
  const commits = new Set(lines.map((l) => l.product));
  if (commits.size !== 1) out.push("lines of more than one commit");
  else for (const path of changed([...commits][0])) out.push(`changed since the trial: ${path}`);
  return out;
}

/** A commit nobody made. */
export const OTHER = "f".repeat(40);

/** Every rule broken once on a copy of a good trial: `[name, copy, changed, what must be said]`. */
export function breaks(lines) {
  const none = () => [];
  const index = (step) => lines.findIndex((l) => l.step === step);
  const change = (i, more) => lines.map((l, n) => (n === i ? { ...l, ...more } : l));
  const called = index("invite-called");
  const waiting = index(WAITING);
  const asked = "Zalo's numbers do not read as «the brokerage asked»";
  return [
    ...lines.map((line, i) => [
      `without ${line.step}`,
      lines.filter((_, n) => n !== i),
      none,
      `step ${i + 1} is not ${STEPS[i][0]}`,
    ]),
    [
      "a second invitation",
      lines.toSpliced(called, 0, lines[called]),
      none,
      "Zalo was asked for more than one invitation",
    ],
    ["the other way round", change(waiting, { isRequested: 0, isRequesting: 1 }), none, asked],
    ["both at once", change(waiting, { isRequesting: 1 }), none, asked],
    ["friends already", change(waiting, { isFriend: 1 }), none, asked],
    [
      "a number of Zalo missing",
      change(waiting, { isRequested: undefined }),
      none,
      NOT_TOLD,
    ],
    [
      "a step of the person told by the screen",
      change(index("received-once"), { source: "screen" }),
      none,
      "received-once does not come from the person",
    ],
    ["a stand-in library", change(0, { adapter: "fake" }), none, "not the real library"],
    ["a service of another commit", change(0, { service: OTHER }), none, APART],
    [
      "the code changed on the way",
      change(0, { product: OTHER, service: OTHER }),
      none,
      "lines of more than one commit",
    ],
    ["a field off the list", change(0, { name: "x" }), none, "other fields"],
    ["words where the time is", change(0, { at: "0900 000 001" }), none, "no time"],
    [
      "a file changed since",
      lines,
      () => ["services/zalo/src/zalo-adapter.ts"],
      "changed since the trial: services/zalo/src/zalo-adapter.ts",
    ],
  ];
}

/** Whether the problems hold this one, of a line or of the whole. */
export const says = (found, want) => found.some((p) => p === want || p.endsWith(`: ${want}`));

/** The files of `paths` that differ from `commit`, those git does not know yet among them. */
export function changedSince(commit, paths = PATHS) {
  if (!/^[0-9a-f]{40}$/.test(String(commit))) return ["no commit"];
  const git = (...args) =>
    execFileSync("git", ["-C", root, ...args, "--", ...paths], { encoding: "utf8" })
      .split("\n")
      .filter(Boolean);
  return [
    ...git("diff", "--name-only", commit),
    ...git("ls-files", "--others", "--exclude-standard"),
  ];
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
  const found = problems(lines, (commit) => changedSince(commit, TO_ZALO));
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
