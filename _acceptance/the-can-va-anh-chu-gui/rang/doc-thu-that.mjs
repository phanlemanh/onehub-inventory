#!/usr/bin/env node
// E10: reads the owner's trial with the real chat app (evidence/thu-that.jsonl), then turns each rule red on a copy in memory. Every
// step in its order and from its own source, a photo still there a day later, the card sent once, nothing beyond the seven
// fields, only the photo hosts the product knows, and no file of the eval's paths changed since the commit of the trial. A photo
// over 5 MB can only be tried where the product is deployed: either it was, or the report says it was not.
// tests/the-can-anh-thu-that.test.ts holds the same rules on a made-up trial, so they are measured before there is a real one.
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const record = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const root = resolve(record, "../..");
const file = resolve(record, "evidence/thu-that.jsonl");
const PATHS = [
  "src/app/(app)/inbox",
  "src/modules/messaging",
  "src/app/api/v1/messaging",
  ":(glob)db/migrations/*_the_can_va_anh_chu_gui.sql",
  "services/zalo",
  "src/lib/pictures",
];
/**
 * The functions of the database every message of the trial went through: storing what came in, the two the service calls, what became
 * of a send, and placing one. They are watched by what they say, not by their files: a rule beside them may change. Not
 * messaging_read_task, which only reads a task back for the screen, nor messaging_refusal, whether a message may go: E1 to E3.
 */
export const DOORS = [
  "app.messaging_store_message",
  "app.messaging_service_report",
  "app.messaging_service_work",
  "app.messaging_take_result",
  "app.messaging_place_task",
];
/** What `door` says after these migrations, `[name, text]` in their order: its last definition, or null. */
function lastBody(migrations, door) {
  const word = new RegExp(
    String.raw`^(create|drop) (?:or replace )?function (?:if exists )?${door.replace(".", "\\.")}\(`,
    "gim",
  );
  for (const [, sql] of migrations.toReversed()) {
    const last = [...sql.matchAll(word)].at(-1);
    if (!last) continue;
    if (last[1].toLowerCase() === "drop") return null;
    return /^[^$]*(\$\w*\$)[^]*?\1/.exec(sql.slice(last.index))?.[0] ?? null;
  }
  return null;
}
/** What became of DOORS from one list of migrations to another. One that is not found is said: nothing was compared then. */
export function movedDoors(before, after) {
  return DOORS.flatMap((door) => {
    const [then, now] = [lastBody(before, door), lastBody(after, door)];
    if (then === null || now === null) return [`${door}: no definition found`];
    return then === now ? [] : [`${door} says other things`];
  });
}
const DIR = "db/migrations";
const byName = ([a], [b]) => (a < b ? -1 : 1);
const migrationsNow = () =>
  readdirSync(resolve(root, DIR))
    .filter((name) => name.endsWith(".sql"))
    .map((name) => [name, readFileSync(resolve(root, DIR, name), "utf8")])
    .sort(byName);
/** Only those that name one of DOORS: git is asked once for each file. */
function migrationsAt(commit) {
  const git = (...args) =>
    execFileSync("git", ["-C", root, ...args], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  return git("grep", "-lE", DOORS.join("|"), commit, "--", DIR)
    .split("\n")
    .filter((line) => line.endsWith(".sql"))
    .map((line) => [line.slice(line.lastIndexOf("/") + 1), git("show", line)])
    .sort(byName);
}
/** The files of PATHS that are not what `commit` holds, those git does not know yet among them, and the DOORS that say other things. */
export function changedSince(commit) {
  if (!/^[0-9a-f]{40}$/.test(String(commit))) return ["no commit"];
  const git = (...args) =>
    execFileSync("git", ["-C", root, ...args, "--", ...PATHS], { encoding: "utf8" })
      .split("\n")
      .filter(Boolean);
  return [
    ...git("diff", "--name-only", commit),
    ...git("ls-files", "--others", "--exclude-standard"),
    ...movedDoors(migrationsAt(commit), migrationsNow()),
  ];
}
export const NOT_BEFORE = "not an ancestor of what is graded";
/** What the trial's commit cannot answer for: that it comes before what is graded, and what changed since. */
export function against(commit, at = root) {
  if (!/^[0-9a-f]{40}$/.test(String(commit))) return ["no commit"];
  try {
    execFileSync("git", ["-C", at, "merge-base", "--is-ancestor", commit, "HEAD"], {
      stdio: "ignore",
    });
  } catch {
    return [NOT_BEFORE];
  }
  return changedSince(commit);
}
/** `[step, where it is seen, how many there may be]`. */
export const STEPS = [
  ["photo-with-words-sent", "person", [1]],
  ["photo-shown", "screen", [1]],
  ["three-photos-sent", "person", [3]],
  ["three-photos-shown", "screen", [3]],
  ["photo-added", "service of record", [1]],
  ["card-sent", "screen", [1]],
  ["card-received-once", "person", [1]],
  ["card-words-match", "person", [1]],
  ["photo-after-24h", "screen", [1, 0]],
  // Whether it opens without a session of the chat app: written down for the owner, and no rule of its own.
  ["photo-without-sign-in", "service of record", [0, 1]],
];
/**
 * The photo over 5 MB. On staging: both or neither. The trial on this machine writes the first of them too, whichever way it was: 1
 * when one of the three was over 5 MB and the product gave it whole, else 0.
 */
export const LARGE = [
  ["large-photo-shown", "screen"],
  ["large-photo-added", "service of record"],
];
export const NOT_TRIED = "ảnh trên 5 MB trên bản thử: chưa đo";
export const ENVS = ["local", "staging"];
export const HOSTS = ["zadn.vn", "zdn.vn"];
const FIELDS = ["step", "at", "source", "host", "count", "env", "commit"];
const DAY_MS = 24 * 3_600_000;
const LARGE_STEPS = LARGE.map(([step]) => step);
/** What one sitting cannot say. */
export const LATER = ["photo-after-24h", "photo-without-sign-in"];
/** The steps where the product itself read a photo. */
const READ = new Set([
  "photo-shown",
  "three-photos-shown",
  "photo-added",
  "photo-after-24h",
  ...LARGE_STEPS,
]);
const allowed = (host) =>
  typeof host === "string" && HOSTS.some((h) => host === h || host.endsWith(`.${h}`));

/** What is wrong with the trial, or nothing. `changed` gives the files of PATHS that differ from a commit. */
export function problems(lines, changed, report) {
  const out = [];
  const now = Date.now();
  lines.forEach((line, i) => {
    const n = `line ${i + 1}`;
    for (const key of Object.keys(line))
      if (!FIELDS.includes(key)) out.push(`${n}: unexpected field ${key}`);
    for (const key of FIELDS) if (!(key in line)) out.push(`${n}: no field ${key}`);
    if (!ENVS.includes(line.env)) out.push(`${n}: not a place it can be tried in`);
    if (!Number.isFinite(Date.parse(line.at))) out.push(`${n}: no time`);
    if (Date.parse(line.at) > now) out.push(`${n}: a time that has not come`);
    if (i > 0 && Date.parse(line.at) < Date.parse(lines[i - 1].at)) out.push(`${n}: out of order`);
    if (line.host === null ? READ.has(line.step) : !allowed(line.host))
      out.push(`${n}: not a photo host`);
  });
  const main = lines.filter(({ step }) => !LARGE_STEPS.includes(step));
  for (const [step, source, counts] of STEPS) {
    const found = main.filter((line) => line.step === step);
    if (found.length === 0) out.push(`missing step ${step}`);
    if (found.length > 1) out.push(`step twice ${step}`);
    for (const line of found) {
      if (line.source !== source) out.push(`${step} does not come from the ${source}`);
      if (!counts.includes(line.count)) out.push(`${step}: not the right count`);
    }
  }
  // One sitting is one version of the product; what is seen a day later, or on staging, names its own.
  const sitting = main.filter(({ step }) => !LATER.includes(step));
  if (new Set(sitting.map(({ commit }) => commit)).size > 1) out.push("one sitting on two commits");
  if (main.some(({ env }) => env === "staging")) out.push("a step of the sitting tried elsewhere");
  const ofThree = lines.filter((l) => l.step === LARGE_STEPS[0] && l.env === "local");
  if (ofThree.length !== 1 || ![0, 1].includes(ofThree[0].count))
    out.push("nothing says whether one of the three was over 5 MB");
  const names = STEPS.map(([step]) => step);
  const known = main.filter(({ step }) => names.includes(step)).map(({ step }) => step);
  if (known.join() !== names.filter((step) => known.includes(step)).join())
    out.push("steps in another order");
  for (const { step } of main)
    if (!names.includes(step)) out.push(`a step nobody asked for ${step}`);

  const at = (step) => main.find((line) => line.step === step);
  const later = at("photo-after-24h");
  if (later) {
    if (!(Date.parse(later.at) - Date.parse(at("photo-shown")?.at) >= DAY_MS))
      out.push("looked again before a day had passed");
    if (later.count === 0) out.push("photo gone within a day");
  }

  const large = LARGE.map(([step, source]) =>
    lines.some(
      (l) => l.step === step && l.source === source && l.env === "staging" && l.count === 1,
    ),
  );
  if (!large.every(Boolean) && !report.includes(NOT_TRIED))
    out.push("large photo neither tried nor declared");

  for (const commit of new Set(lines.map((line) => line.commit)))
    for (const path of changed(commit)) out.push(`changed since the trial: ${path}`);
  return out;
}

/** Every rule broken once on a copy of a good trial with the large photo: `[name, copy, changed, report, what must be said]`. */
export function breaks(lines) {
  const none = () => [];
  const index = (step) => lines.findIndex((line) => line.step === step);
  const change = (step, more) =>
    lines.map((line) => (line.step === step ? { ...line, ...more } : line));
  const swapped = lines.with(index("card-sent"), lines[index("photo-added")]);
  swapped[index("photo-added")] = lines[index("card-sent")];
  const soon = new Date(Date.parse(lines[index("photo-shown")].at) + DAY_MS - 1).toISOString();
  const { at: _at, ...noTime } = lines[0];
  return [
    ...STEPS.map(([step]) => [
      `without ${step}`,
      lines.filter((line) => line.step !== step),
      none,
      "",
      `missing step ${step}`,
    ]),
    ...STEPS.map(([step]) => [
      `${step} told by somebody else`,
      change(step, { source: "log" }),
      none,
      "",
      `${step} does not come from`,
    ]),
    ["two steps changed about", swapped, none, "", "steps in another order"],
    [
      "the card sent twice",
      lines.toSpliced(index("card-sent"), 0, lines[index("card-sent")]),
      none,
      "",
      "step twice card-sent",
    ],
    ["two calls for one card", change("card-sent", { count: 2 }), none, "", "not the right count"],
    [
      "a photo lost on the way",
      change("three-photos-shown", { count: 2 }),
      none,
      "",
      "not the right count",
    ],
    [
      "a step off the list",
      change("card-words-match", { step: "x" }),
      none,
      "",
      "nobody asked for",
    ],
    ["a field off the list", change("photo-shown", { address: "x" }), none, "", "unexpected field"],
    ["a field left out", lines.with(0, noTime), none, "", "no field at"],
    [
      "a day later written down before it came",
      change("photo-without-sign-in", { at: new Date(Date.now() + DAY_MS).toISOString() }),
      none,
      "",
      "a time that has not come",
    ],
    ["no time", change("photo-shown", { at: "x" }), none, "", "no time"],
    ["another host", change("photo-shown", { host: "example.com" }), none, "", "not a photo host"],
    [
      "a host that ends alike",
      change("photo-shown", { host: "evilzdn.vn" }),
      none,
      "",
      "not a photo host",
    ],
    [
      "no host where one was asked",
      change("photo-added", { host: null }),
      none,
      "",
      "not a photo host",
    ],
    [
      "looked again too soon",
      change("photo-after-24h", { at: soon }),
      none,
      "",
      "before a day had passed",
    ],
    [
      "gone a day later",
      change("photo-after-24h", { count: 0 }),
      none,
      "",
      "photo gone within a day",
    ],
    ...LARGE.map(([step]) => [
      `without ${step}, and nothing said of it`,
      lines.filter((line) => line.step !== step),
      none,
      "",
      "large photo neither tried nor declared",
    ]),
    [
      "the large photo tried on the machine only",
      change("large-photo-shown", { env: "local" }),
      none,
      "",
      "large photo neither tried nor declared",
    ],
    [
      "nothing said of the size of the three",
      lines.filter((line) => line.step !== LARGE_STEPS[0] || line.env !== "local"),
      none,
      "",
      "nothing says whether one of the three was over 5 MB",
    ],
    [
      "one sitting, two versions of the product",
      change("card-sent", { commit: "1".repeat(40) }),
      none,
      "",
      "one sitting on two commits",
    ],
    [
      "tried in a place nobody knows",
      change("card-sent", { env: "production" }),
      none,
      "",
      "not a place it can be tried in",
    ],
    [
      "the card sent on staging",
      change("card-sent", { env: "staging" }),
      none,
      "",
      "a step of the sitting tried elsewhere",
    ],
    [
      "a version that is not before the graded one",
      lines,
      () => [NOT_BEFORE],
      "",
      `changed since the trial: ${NOT_BEFORE}`,
    ],
    [
      "a file changed since",
      lines,
      () => ["services/zalo/src/main.ts"],
      "",
      "changed since the trial: services/zalo/src/main.ts",
    ],
  ];
}

function main() {
  if (!existsSync(file)) {
    console.error(
      "missing step: no trial yet, evidence/thu-that.jsonl is not there (by the owner)",
    );
    process.exit(1);
  }
  const lines = readFileSync(file, "utf8")
    .split("\n")
    .filter(Boolean)
    .map((line) => JSON.parse(line));
  const report = resolve(record, "evidence-report.md");
  const said = existsSync(report) ? readFileSync(report, "utf8") : "";
  const found = problems(lines, against, said);
  if (found.length) {
    console.error(found.join("\n"));
    process.exit(1);
  }
  console.log(`the trial is whole: ${lines.map(({ step }) => step).join(", ")}`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
