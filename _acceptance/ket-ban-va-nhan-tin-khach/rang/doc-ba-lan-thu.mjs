#!/usr/bin/env node
// E11: what the owner's trials with the real Zalo show of the eleven steps of AC-11, and what they do not. Five steps were done whole on
// this code. One was seen in part, in a trial of row ZL-8, and five on an earlier version, in the trial of row ZL-7: those six are limits,
// printed at every run, and never counted as passed. The owner does no other trial. Every step is read from the log named for it, each
// trial on its one commit, and no file that decides what Zalo is told may have changed since, but the ones named here trial by trial. The
// commit of the second trial belongs to another row, so what the files held is written down in evidence/thu-that-tep.json, and checked
// against git wherever git has the commit. doc-thu-that.mjs keeps the rules of one whole trial. tests/khach-ba-lan-thu.test.ts breaks each
// rule here.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { PATHS, STEPS } from "./doc-thu-that.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const EVIDENCE = "_acceptance/ket-ban-va-nhan-tin-khach/evidence";
const TREES = `${EVIDENCE}/thu-that-tep.json`;

/** The lines of this row's kind of trial: what stands at a step, and how many the owner counted there, where anything is counted. */
const ours = (counts) => ({
  fields: ["step", "at", "result", "adapter", "commit"],
  holds: (step) => ({
    ...{ result: "đạt", adapter: "zca-js@2.4.0" },
    ...(counts[step] === undefined ? {} : { received: counts[step] }),
  }),
  steps: Object.keys(counts),
});
/** The lines of the trial of row ZL-7: where each step was seen, and how many. */
const PLACE = { p: "person", s: "screen", r: "service of record" };
const theirs = (seen) => ({
  fields: ["step", "at", "source", "host", "count", "env", "commit"],
  holds: (step) => ({ source: PLACE[seen[step][0]], count: seen[step][1], env: "local" }),
  steps: Object.keys(seen),
});

/**
 * `log`: every step that may stand in the log, those nobody asks for here among them, and what a line of it holds, value by value.
 * `since`: the files that may differ from what the trial ran on. Any other one calls the trial off.
 */
export const TRIALS = [
  {
    name: "buyer, 2026-12-30",
    file: `${EVIDENCE}/thu-that.jsonl`,
    commit: "aacf1ceec23a125b0039fc3afeea46bebf790ccd",
    steps: ["found", "invited", "accepted", "found-again", "sent"],
    log: ours({
      found: undefined,
      invited: 1,
      accepted: undefined,
      "found-again": undefined,
      sent: 1,
    }),
    since: [],
  },
  {
    name: "answer, 2026-12-30",
    file: `${EVIDENCE}/thu-that-tra-loi.jsonl`,
    commit: "ebd23515ea692d2d9303bf1a3ca25a98f4caea69",
    steps: ["answered"],
    log: ours({ "three-units": 1, "ten-units": 1, answered: 1 }),
    since: ["src/modules/messaging/tasks.ts"],
  },
  {
    name: "owner, 2026-12-28",
    file: "_acceptance/the-can-va-anh-chu-gui/evidence/thu-that.jsonl",
    commit: "83097db4aedbc13bfffa748290d3b6027c3d25da",
    steps: [
      "three-photos-sent",
      "three-photos-shown",
      "card-sent",
      "card-received-once",
      "card-words-match",
    ],
    log: theirs({
      ...{ "photo-then-words-sent": ["p", 1], "photo-shown": ["s", 1], "words-shown": ["s", 1] },
      ...{
        "three-photos-sent": ["p", 3],
        "three-photos-shown": ["s", 3],
        "large-photo-shown": ["s", 0],
      },
      ...{
        "photo-added": ["r", 1],
        "card-sent": ["s", 1],
        "card-received-once": ["p", 1],
        "card-words-match": ["p", 1],
      },
    }),
    since: [
      "db/migrations/082_phia_cua_dong.sql",
      "db/migrations/083_dau_khach_trong_hop_thu.sql",
      "db/migrations/084_tim_moi_nhan_khach.sql",
      "db/migrations/084_tinh_mot_lan_khi_co_khach.sql",
      "src/modules/messaging/photo-groups.ts",
      "src/modules/messaging/tasks.ts",
      "src/modules/messaging/ui/inbox/photo-group.tsx",
    ],
  },
];

const [WHOLE, PART, EARLIER] = TRIALS;
/** What a green run says: five steps, and six limits. */
export const SAYS = [
  `${WHOLE.steps.length} of the ${STEPS.length} steps were done whole with the real Zalo on this code`,
  `  ${WHOLE.name}: ${WHOLE.steps.join(", ")}`,
  "  it stopped before the answer, for a line had come that the second phone had not sent (told by the run, not by the log)",
  `limit, ${PART.steps.length} step in part: ${PART.steps.join(", ")}`,
  `  ${PART.name}: a buyer's answer reached the brokerage and was put down to that buyer, seen on the screen of what was sent, not in the inbox`,
  "  tasks.ts was other in two lines there: one more reason to refuse, «has-units», and the comment above it",
  `limit, ${EARLIER.steps.length} steps on an earlier version: ${EARLIER.steps.join(", ")}`,
  `  ${EARLIER.name}: not tried with the real Zalo since these changed`,
  ...EARLIER.since.map((file) => `    ${file}`),
];

/** The places the real Zalo gave a photo from. The number in one is short: a telephone number does not fit. */
const HOST = /^photo-stal-\d{1,3}\.zdn\.vn$/;
const isHour = (at) =>
  typeof at === "string" && !Number.isNaN(Date.parse(at)) && new Date(at).toISOString() === at;

/** The line, or null when it is not one written by a trial: half a line, a list, or a field said twice, which reading alone would hide. */
function lineOf(raw) {
  try {
    const line = JSON.parse(raw);
    return line && typeof line === "object" && !Array.isArray(line) && JSON.stringify(line) === raw
      ? line
      : null;
  } catch {
    return null;
  }
}

/** What each field that is not right is said to be. */
const WRONG = {
  ...{ result: "no «đạt»", adapter: "not the real library", env: "not the real library" },
  ...{
    received: "not the right count",
    count: "not the right count",
    source: "not where it was seen",
  },
};

/** What is wrong with one line of a known step. Nothing on it is said again: whatever is there may be a name or a number. */
function wrongIn(line, before, { commit, log }) {
  const want = log.holds(line.step);
  const allowed = new Set([...log.fields, ...Object.keys(want)]);
  return [
    ...(Object.keys(line).every((field) => allowed.has(field)) ? [] : ["a field nobody asked for"]),
    ...new Set(
      Object.keys(want).flatMap((field) => (line[field] === want[field] ? [] : [WRONG[field]])),
    ),
    ...(!log.fields.includes("host") || line.host === null || HOST.test(line.host)
      ? []
      : ["not a place of Zalo's photos"]),
    ...(line.commit === commit ? [] : ["another commit"]),
    ...(isHour(line.at) ? [] : ["no hour"]),
    ...(before && isHour(line.at) && line.at < before.at ? ["before the step above it"] : []),
  ].map((words) => `${line.step}: ${words}`);
}

/** Every line of the log, not only those asked for: a name or a number may stand on any of them. */
function wrongInLog(text, trial) {
  const said = [];
  let before = null;
  for (const [i, raw] of text.split("\n").entries()) {
    if (raw === "") continue;
    const line = lineOf(raw);
    if (!line) said.push(`line ${i + 1} is not a record`);
    else if (!trial.log.steps.includes(line.step))
      said.push(`line ${i + 1} is of no step of this trial`);
    else {
      said.push(...wrongIn(line, before, trial));
      before = line;
    }
  }
  return said;
}

/** What was written down of the files has to be files and what git calls them: no other word has a place there. */
const isTree = (tree) =>
  Object.entries(tree).every(
    ([file, held]) =>
      /^(services\/zalo|src|db\/migrations)\/[\w./()[\]-]+$/.test(file) &&
      !/\d{7}/.test(file) &&
      /^[0-9a-f]{40}$/.test(held),
  );

/** The files that are not what they were. */
export const moved = (then, now) =>
  [...new Set([...Object.keys(then), ...Object.keys(now)])]
    .filter((file) => then[file] !== now[file])
    .sort();

function wrongWith(trial, text, then, now) {
  if (text === null || text === undefined) return ["its log is missing"];
  const steps = text.split("\n").map((raw) => lineOf(raw)?.step);
  const times = (step) => steps.filter((one) => one === step).length;
  return [
    ...trial.steps
      .filter((step) => times(step) === 0)
      .map((step) => `the step «${step}» is missing`),
    ...trial.log.steps
      .filter((step) => times(step) > 1)
      .map((step) => `the step «${step}» stands twice`),
    ...wrongInLog(text, trial),
    ...(!then
      ? ["no record of its files"]
      : !isTree(then)
        ? ["the record of its files holds something else"]
        : []),
    ...(then && isTree(then)
      ? moved(then, now)
          .filter((file) => !trial.since.includes(file))
          .map((file) => `changed since the trial: ${file}`)
      : []),
  ];
}

/** What is wrong with the three, or nothing. `trees` and `now` give each watched file the name git has for what it holds. */
export const judge = ({ logs, trees, now }) => [
  ...TRIALS.flatMap((trial) =>
    wrongWith(trial, logs[trial.file], trees[trial.commit], now).map(
      (words) => `${trial.name}: ${words}`,
    ),
  ),
  ...(Object.keys(trees).every((commit) => TRIALS.some((trial) => trial.commit === commit))
    ? []
    : ["the record of the files is of another trial too"]),
];

const git = (args, more = {}) =>
  execFileSync("git", ["-C", root, ...args], { encoding: "utf8", ...more });
const rows = (text) => text.split("\n").filter(Boolean);
const read = (file) =>
  existsSync(resolve(root, file)) ? readFileSync(resolve(root, file), "utf8") : null;

/** The watched files as they lie in this folder, those git does not know yet among them. */
function treeNow() {
  const listed = git(["ls-files", "--cached", "--others", "--exclude-standard", "--", ...PATHS]);
  const files = [...new Set(rows(listed))].filter((file) => existsSync(resolve(root, file)));
  const names = rows(git(["hash-object", "--stdin-paths"], { input: files.join("\n") + "\n" }));
  return Object.fromEntries(files.map((file, i) => [file, names[i]]));
}

const has = (commit) => {
  try {
    git(["cat-file", "-e", `${commit}^{commit}`], { stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
};

/** Where git has the commit, what was written down of it has to be what git says. */
function untrue(trees, now) {
  return TRIALS.filter(({ commit }) => trees[commit] && has(commit)).flatMap(({ name, commit }) => {
    const listed = [
      ...rows(git(["diff", "--name-only", "--no-renames", commit, "--", ...PATHS])),
      ...rows(git(["ls-files", "--others", "--exclude-standard", "--", ...PATHS])),
    ];
    const same = [...new Set(listed)].sort().join() === moved(trees[commit], now).join();
    return same ? [] : [`${name}: the record of its files is not what git has`];
  });
}

function main() {
  const trees = JSON.parse(read(TREES) ?? "{}");
  const now = treeNow();
  const logs = Object.fromEntries(TRIALS.map(({ file }) => [file, read(file)]));
  const found = [...judge({ logs, trees, now }), ...untrue(trees, now)];
  if (found.length) console.error(found.join("\n"));
  else console.log(SAYS.join("\n"));
  for (const { name, commit } of TRIALS)
    if (!has(commit))
      console.log(`${name}: its commit is not here, its files were compared by the record`);
  process.exit(found.length ? 1 : 0);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
