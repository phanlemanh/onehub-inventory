#!/usr/bin/env node
// E10: reads the owner's trial with the real chat app (evidence/thu-that.jsonl), then turns each rule red on a copy in memory. Every
// step in its order and from its own source, the card sent once, nothing beyond the seven fields, only the photo hosts the product
// knows, and no file the trial went through changed since its commit. A photo over 5 MB can only be tried where the product is
// deployed: either it was, or this prints that it was not, for the card. That a photo still opens a day later is another record, of the five
// photos of 25/12 (the owner's word of 26/12, decisions.jsonl d-20261226T010840Z-79): measured once, outside the inbox.
// tests/the-can-anh-thu-that.test.ts holds the same rules on a made-up trial, so they are measured before there is a real one.
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const record = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const root = resolve(record, "../..");
const file = resolve(record, "evidence/thu-that.jsonl");
export const DAY_FILE = resolve(record, "evidence/anh-sau-mot-ngay.jsonl");
const ofMessaging = (name) => `src/modules/messaging/${name}.ts`;
/** The files of the inbox's screen a real photo goes through: opened, shown with its words, opened large, drawn again and added. */
const SCREEN = [
  "inbox-api.ts",
  "photo-doors.ts",
  "photo-group.tsx",
  "photo-large.tsx",
  "use-add-photos.ts",
  "use-picture.ts",
];
/**
 * The files the trial answers for: what reads what only the real app sends, what makes the words that go out, and what puts that
 * very photo into a unit. Whatever takes nothing from the real app is left to E1 to E5: conversation-pane.tsx, drafts.tsx, tasks.ts.
 */
export const PATHS = [
  "services/zalo/src",
  "services/zalo/package.json",
  "services/zalo/package-lock.json",
  ...["service-protocol", "service-request", "service-http"].map(ofMessaging),
  ...["owner-pictures", "photos-http", "photo-store", "photo-groups", "card-store"].map(
    ofMessaging,
  ),
  ...SCREEN.map((name) => `src/modules/messaging/ui/inbox/${name}`),
  "src/app/api/v1/messaging/service",
  "src/app/api/v1/messaging/photos",
  // Literal: `[id]` would be a set of letters.
  ":(literal)src/app/api/v1/messaging/conversations/[id]/cards",
  ":(literal)src/app/api/v1/messaging/conversations/[id]/messages",
  "src/lib/pictures/read.ts",
  "src/modules/listings/photos.ts",
  "src/modules/listings/photo-metadata.ts",
  "src/modules/listings/photos-server.ts",
  "src/modules/listings/ui/photos/redraw.ts",
  ...["unit-card", "customer-copy", "public-unit", "pick", "with-card"].map(
    (name) => `src/modules/sharing/${name}.ts`,
  ),
  "src/app/(app)/public-unit-words.ts",
  ":(glob)db/migrations/*_the_can_va_anh_chu_gui.sql",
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
/** The files of PATHS that are not what `commit` holds, those git does not know yet among them. */
export function changedFiles(commit, at = root) {
  const git = (...args) =>
    execFileSync("git", ["-C", at, "-c", "core.quotePath=off", ...args, "--", ...PATHS], {
      encoding: "utf8",
    })
      .split("\n")
      .filter(Boolean);
  return [
    ...git("diff", "--name-only", commit),
    ...git("ls-files", "--others", "--exclude-standard"),
  ];
}
/** The same, and the DOORS that say other things. */
export function changedSince(commit) {
  if (!/^[0-9a-f]{40}$/.test(String(commit))) return ["no commit"];
  return [...changedFiles(commit), ...movedDoors(migrationsAt(commit), migrationsNow())];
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
  // Two messages: Zalo on a phone sends no photo with words in it (the owner, on Android and iOS, 28/12).
  ["photo-then-words-sent", "person", [1]],
  ["photo-shown", "screen", [1]],
  ["words-shown", "screen", [1]],
  ["three-photos-sent", "person", [3]],
  ["three-photos-shown", "screen", [3]],
  ["photo-added", "service of record", [1]],
  ["card-sent", "screen", [1]],
  ["card-received-once", "person", [1]],
  ["card-words-match", "person", [1]],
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
const onStaging = (lines) =>
  lines.filter((l) => LARGE_STEPS.includes(l.step) && l.env === "staging");
/** What E10 prints of it while nothing of it was tried on staging. */
const declared = (lines) => (onStaging(lines ?? []).length === 0 ? [NOT_TRIED] : []);
export const ENVS = ["local", "staging"];
export const HOSTS = ["zadn.vn", "zdn.vn"];
const FIELDS = ["step", "at", "source", "host", "count", "env", "commit"];
const DAY_MS = 24 * 3_600_000;
const LARGE_STEPS = LARGE.map(([step]) => step);
/** The steps where the product itself read a photo. */
const READ = new Set([
  "photo-shown",
  "three-photos-shown",
  "photo-added",
  "photo-arrived",
  "photo-after-24h",
  ...LARGE_STEPS,
]);
const allowed = (host) =>
  typeof host === "string" && HOSTS.some((h) => host === h || host.endsWith(`.${h}`));

/** What a line of either record may be. */
function shapes(lines) {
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
  return out;
}

/** What E10 prints of the day-later record, for the report to carry. */
export const OUTSIDE = "ảnh sau một ngày: đo ngoài màn Hộp thư, trên bản mã cũ hơn bản chấm";
const PHOTOS = 5;
const BY_READER = "reader of the product, outside the screen";
const DAY_STEPS = [
  ["photo-arrived", "trial outside the product", PHOTOS],
  ["photo-after-24h", BY_READER, PHOTOS],
  ["photo-without-sign-in", BY_READER, 1],
];
/**
 * What is wrong with the record of the five photos, or nothing. The nth that arrived is the nth looked at again. The version is
 * older than what is graded, as the owner knows: it is named, not compared.
 */
export function dayProblems(lines) {
  const out = shapes(lines);
  const of = (step) => lines.filter((line) => line.step === step);
  for (const [step, source, many] of DAY_STEPS) {
    if (of(step).length === 0) out.push(`missing step ${step}`);
    else if (of(step).length !== many) out.push(`${step}: not ${many}`);
    if (of(step).some((line) => line.source !== source))
      out.push(`${step} does not come from the ${source}`);
  }
  for (const { step } of lines)
    if (!DAY_STEPS.some(([name]) => name === step)) out.push(`a step nobody asked for ${step}`);
  const again = of("photo-after-24h");
  of("photo-arrived").forEach((first, i) => {
    if (first.count !== 1) out.push(`photo ${i + 1} never arrived`);
    if (!again[i]) return;
    if (again[i].host !== first.host) out.push(`photo ${i + 1} is another photo`);
    if (!(Date.parse(again[i].at) - Date.parse(first.at) >= DAY_MS))
      out.push(`photo ${i + 1} looked at again before a day had passed`);
    if (again[i].count === 0) out.push("photo gone within a day");
    else if (again[i].count !== 1) out.push("photo-after-24h: not the right count");
  });
  for (const { commit } of [...again, ...of("photo-without-sign-in")])
    if (!/^[0-9a-f]{40}$/.test(String(commit))) out.push("no commit");
  const [open] = of("photo-without-sign-in");
  // Either way it is only written down for the owner.
  if (open && !(Number.isInteger(open.count) && open.count >= 0 && open.count <= PHOTOS))
    out.push("photo-without-sign-in: not the right count");
  return out;
}

/** Every rule of that record broken once: `[name, copy, what must be said]`. */
export function dayBreaks(lines) {
  const first = (step) => lines.findIndex((line) => line.step === step);
  const change = (step, more) => lines.with(first(step), { ...lines[first(step)], ...more });
  const arrived = Date.parse(lines[first("photo-arrived")].at);
  return [
    ...DAY_STEPS.map(([step]) => [
      `without ${step}`,
      lines.filter((line) => line.step !== step),
      `missing step ${step}`,
    ]),
    ...DAY_STEPS.map(([step, source]) => [
      `${step} told by somebody else`,
      change(step, { source: "person" }),
      `${step} does not come from the ${source}`,
    ]),
    ["four photos", lines.toSpliced(first("photo-after-24h"), 1), "photo-after-24h: not 5"],
    ["one gone", change("photo-after-24h", { count: 0 }), "photo gone within a day"],
    [
      "one looked at again too soon",
      lines.with(first("photo-after-24h"), {
        ...lines[first("photo-after-24h")],
        at: new Date(arrived + DAY_MS - 1).toISOString(),
      }),
      "photo 1 looked at again before a day had passed",
    ],
    ["another photo", change("photo-after-24h", { host: "x.zdn.vn" }), "photo 1 is another photo"],
    ["one that never came", change("photo-arrived", { count: 0 }), "photo 1 never arrived"],
    ["another host", change("photo-arrived", { host: "example.com" }), "not a photo host"],
    ["an address", change("photo-arrived", { address: "x" }), "unexpected field address"],
    ["no version", change("photo-after-24h", { commit: null }), "no commit"],
    ["six of five", change("photo-without-sign-in", { count: 6 }), "not the right count"],
    ["a step off the list", [...lines, { ...lines.at(-1), step: "x" }], "nobody asked for x"],
  ];
}

/**
 * What is wrong with the trial, or nothing. `changed` gives the files of PATHS that differ from a commit, `printed` what E10 says
 * beside it.
 */
export function problems(lines, changed, printed) {
  const out = shapes(lines);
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
  // One sitting is one version of the product; what is seen on staging names its own.
  if (new Set(main.map(({ commit }) => commit)).size > 1) out.push("one sitting on two commits");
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

  const large = LARGE.map(([step, source]) =>
    lines.some(
      (l) => l.step === step && l.source === source && l.env === "staging" && l.count === 1,
    ),
  );
  // Half a try is no declaration's to excuse.
  if (!large.every(Boolean) && (onStaging(lines).length > 0 || !printed.includes(NOT_TRIED)))
    out.push("large photo neither tried nor declared");

  for (const commit of new Set(lines.map((line) => line.commit)))
    for (const path of changed(commit)) out.push(`changed since the trial: ${path}`);
  return out;
}

/** Every rule broken once on a copy of a good trial with the large photo: `[name, copy, changed, printed, what must be said]`. */
export function breaks(lines) {
  const none = () => [];
  const index = (step) => lines.findIndex((line) => line.step === step);
  const change = (step, more) =>
    lines.map((line) => (line.step === step ? { ...line, ...more } : line));
  const swapped = lines.with(index("card-sent"), lines[index("photo-added")]);
  swapped[index("photo-added")] = lines[index("card-sent")];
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
      "written down before it came",
      change("card-words-match", { at: new Date(Date.now() + DAY_MS).toISOString() }),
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

const read = (path) =>
  readFileSync(path, "utf8")
    .split("\n")
    .filter(Boolean)
    .map((line) => JSON.parse(line));

/** One run of E10 on the two records: what it prints, what is wrong, how it ends. `declare` is given by the tests alone. */
export function runOf(day, lines, changed, declare = declared) {
  const gone = dayProblems(day);
  if (gone.length) return { code: 1, printed: [], wrong: gone };
  const printed = [`${OUTSIDE} (${day.at(-1).commit})`, ...declare(lines)];
  const wrong = lines
    ? problems(lines, changed, printed.join("\n"))
    : ["missing step: no trial yet, evidence/thu-that.jsonl is not there (by the owner)"];
  if (wrong.length === 0)
    printed.push(`the trial is whole: ${lines.map(({ step }) => step).join(", ")}`);
  return { code: wrong.length ? 1 : 0, printed, wrong };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { code, printed, wrong } = runOf(
    existsSync(DAY_FILE) ? read(DAY_FILE) : [],
    existsSync(file) ? read(file) : null,
    against,
  );
  if (printed.length) console.log(printed.join("\n"));
  if (wrong.length) console.error(wrong.join("\n"));
  process.exit(code);
}
