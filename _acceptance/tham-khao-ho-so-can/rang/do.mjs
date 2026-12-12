// The measures of this record, one per name: refs, questions, privacy, owner, changes. Each prints one line and the
// HEAD it read, and ends 1 with a named message when the promise does not hold. Read-only.
//   node do.mjs <measure> [--root DIR] [--base SHA] (DA_PLUGIN: the plugin)
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

import * as M from "./lib.mjs";

const root = path.resolve(M.option("--root", M.ROOT));
const read = (rel) => readFileSync(path.join(root, rel), "utf8");
const json = (rel) => JSON.parse(read(rel));

function fail(message) {
  console.log(message);
  console.log(`head ${M.head(root)}`);
  process.exit(1);
}

// What references.mjs says of the record, read from it when the plugin refuses the record only because the answer
// took away the pictures of the screen as it stands (plugin gap 6: decide deletes every picture of an answered
// question from the shared folder, and references.mjs still asks for keep-*.png of a point that is a question).
const GAP_6 = /the picture keep-\d+\.png is not in .*\/shots\/(reference-[\w-]+)\. Nothing was written$/;

function fromRecord() {
  const record = json(M.RECORD);
  const page = read(`design/patterns/${M.KIND}.md`).split("\n");
  const sources = {};
  for (const item of record.items) sources[item.source] = (sources[item.source] ?? 0) + 1;
  const kinds = ["product", "research", "kit", "users"];
  const origins = new Map(record.items.map((i) => [i.id, i.origin]));
  const points = record.points.map((p) => {
    const shared = new Set(p.items.map((i) => origins.get(i))).size >= 2;
    if (p.line && !gather(page[p.line - 1] ?? "").includes(gather(p.quote ?? ""))) fail(`refs: the quote of ${p.id} is no longer at line ${p.line}`);
    const asks = shared && ["contradicts", "missing"].includes(p.page) ? `reference-${M.KIND}-${p.id}` : null;
    const row = asks && existsSync(path.join(root, `design/waiting/${asks}.json`)) ? json(`design/waiting/${asks}.json`) : null;
    const state = row ? (row.answer ? "answered" : "waits") : "new";
    return { id: p.id, state: shared ? "shared" : "idea", page: p.page, line: p.line ?? null, question: asks ? { id: asks, state } : null };
  });
  const missing = kinds.filter((k) => !sources[k]);
  return { sources, wide: kinds.length - missing.length >= 3, missing_kinds: missing, points };
}
const gather = (s) => s.replace(/\s+/g, " ").trim();

function refs() {
  const r = M.run("node", [path.join(M.PLUGIN_DIR(), "scripts/references.mjs"), "--kind", M.KIND, "--target", root, "--json"], root);
  const last = r.out.trim().split("\n").pop();
  const gap = r.status === 2 ? last.match(GAP_6) : null;
  if (r.status === 2 && !(gap && M.ANSWERED.includes(gap[1]) && json(`design/waiting/${gap[1]}.json`).answer)) {
    fail(`refs: references.mjs exits 2: ${last}`);
  }
  if (r.status !== 1 && r.status !== 2) fail(`refs: references.mjs exits ${r.status}, not 1 (the answers wait to be carried to the page)`);
  const d = gap ? fromRecord() : JSON.parse(r.stdout);
  const record = json(M.RECORD);
  if (record.language !== "vi") fail(`refs: the record is written in ${record.language}, not vi`);
  if (d.wide !== true) fail(`refs: the gathering is not wide (missing ${d.missing_kinds.join(", ")})`);
  for (const [kind, n] of Object.entries(M.SOURCES)) {
    if ((d.sources[kind] ?? 0) !== n) fail(`refs: ${d.sources[kind] ?? 0} items of ${kind}, not ${n}`);
  }
  for (const want of M.POINTS) {
    const got = d.points.find((p) => p.id === want.id);
    if (!got || got.state !== "shared") fail(`refs: ${want.id} is not a shared pattern`);
    if (got.page !== want.page || (got.line ?? null) !== want.line) {
      fail(`refs: ${want.id} stands ${got.page} at line ${got.line ?? "-"}, not ${want.page} at ${want.line ?? "-"}`);
    }
    if ((got.question?.id ?? null) !== want.question) fail(`refs: ${want.id} asks ${got.question?.id ?? "nothing"}`);
    if (want.question && got.question.state !== "answered") fail(`refs: ${want.question} is ${got.question.state}, not answered`);
  }
  const ideas = d.points.filter((p) => p.state === "idea").length;
  if (ideas !== M.IDEAS) fail(`refs: ${ideas} ideas apart, not ${M.IDEAS}`);
  const counts = Object.entries(M.SOURCES).map(([k, n]) => `${k} ${n}`).join(", ");
  const where = M.POINTS.map((p) => `${p.page} ${p.id}${p.line ? ` at line ${p.line}` : ""}`).join(", ");
  const how = gap ? `read from the record, references.mjs refusing it only for the keep pictures the answer took away (plugin gap 6)` : "read by references.mjs";
  console.log(`refs: the record of ${M.KIND} is ${how}, in vi: ${counts}, wide; ${where}; ${ideas} ideas apart; ${M.QUESTIONS.length} questions answered`);
}

async function questions() {
  const waiting = await import(pathToFileURL(path.join(root, "tools/design-assembly/waiting.mjs")).href);
  let list;
  try {
    list = waiting.readWaiting(root);
  } catch (error) {
    const named = M.QUESTIONS.find((q) => String(error.message).includes(q.id));
    fail(`questions: waiting.mjs refuses ${named ? named.id : "the waiting list"}: ${error.message}`);
  }
  let pictures = 0;
  for (const { id } of M.QUESTIONS) {
    const row = list.rows.find((r) => r.id === id);
    if (!row) fail(`questions: ${id} is not on the waiting list`);
    const { pictures: p, trial } = row;
    if (JSON.stringify(p?.keep) !== JSON.stringify(M.SHOTS.keep)) fail(`questions: ${id} keeps ${JSON.stringify(p?.keep)}`);
    if (JSON.stringify(p?.change) !== JSON.stringify(M.SHOTS.change)) fail(`questions: ${id} changes ${JSON.stringify(p?.change)}`);
    if (p.recommends !== "change") fail(`questions: ${id} recommends ${p.recommends}`);
    if (trial !== undefined) fail(`questions: ${id} still names the trial page ${trial.path}`);
    if (row.answer !== M.ANSWER.answer) fail(`questions: ${id} is answered ${row.answer ?? "not at all"}, not ${M.ANSWER.answer}`);
    for (const file of M.SHOTS.change) {
      if (!existsSync(path.join(root, "design/shots", id, file))) fail(`questions: ${file} of ${id} is not in design/shots/${id}/`);
      pictures += 1;
    }
  }
  console.log(
    `questions: ${M.QUESTIONS.map((q) => q.id).join(" and ")} are taken by waiting.mjs, each with keep and change at 360 and 1440, recommending change, with no trial page, kept by the owner; their ${pictures} pictures of the change are in design/shots/`,
  );
}

const PHONE = /(?<![\w/.-])(?:\+84|0)\d{2,3}[ .-]?\d{3}[ .-]?\d{3,4}(?!\w)/;
const MAIL = /[\w.+-]+@[\w-]+\.[a-z]{2,}/i;

function privacy() {
  const record = json(M.RECORD);
  const named = new Map();
  for (const item of record.items) {
    if (item.access === "own-account" && item.picture) fail(`privacy: item ${item.id} is behind a sign-in and keeps a picture`);
    if (!item.picture) continue;
    const open = (item.source === "product" && item.access === "public") || ["library", "kit"].includes(item.source);
    if (!open) fail(`privacy: item ${item.id} (${item.source}) keeps a picture`);
    if (!item.picture.startsWith(M.PICTURES)) fail(`privacy: ${item.picture} is not under ${M.PICTURES}`);
    if (!existsSync(path.join(root, item.picture))) fail(`privacy: ${item.picture} is named and missing`);
    named.set(item.picture, [...(named.get(item.picture) ?? []), item.id]);
  }
  for (const name of readdirSync(path.join(root, M.PICTURES))) {
    const file = `${M.PICTURES}${name}`;
    const by = named.get(file) ?? [];
    if (by.length !== 1) fail(`privacy: ${file} is named by ${by.length === 0 ? "no item" : by.join(", ")}`);
  }
  const ids = [...named.values()].flat();
  if (JSON.stringify([...ids].sort()) !== JSON.stringify([...M.PICTURE_ITEMS].sort())) {
    fail(`privacy: pictures are kept by ${ids.join(", ")}`);
  }
  for (const rel of [M.RECORD, M.PAGE]) {
    if (PHONE.test(read(rel))) fail(`privacy: ${rel} holds a phone number`);
    if (MAIL.test(read(rel))) fail(`privacy: ${rel} holds an e-mail address`);
  }
  console.log(
    `privacy: ${named.size} pictures, each named by one public product, library or kit item under ${M.PICTURES}; no own-account item has a picture; no phone number or e-mail address in the record or its page`,
  );
}

// Every path the branch changes against its base, the working tree and untracked files included, with git's letter.
function changed(base) {
  const lines = M.git(root, "diff", "--name-status", "--no-renames", base).trim().split("\n").filter(Boolean);
  const out = lines.map((l) => ({ status: l[0], file: l.slice(1).trim() }));
  for (const file of M.git(root, "ls-files", "--others", "--exclude-standard").trim().split("\n").filter(Boolean)) {
    out.push({ status: "A", file });
  }
  return out;
}

const baseSha = () => M.option("--base") ?? M.baseOf(root).sha;

// The ledger's rows by id, each as its lines.
function rowsOf(text) {
  const rows = new Map();
  let id = null;
  for (const line of text.split("\n")) {
    const m = line.match(/^ {2}- id: (\S+)/);
    if (m) id = m[1];
    else if (/^\S/.test(line)) id = null;
    if (id) rows.set(id, `${rows.get(id) ?? ""}${line}\n`);
  }
  return rows;
}

function owner() {
  const base = baseSha();
  const files = changed(base);
  const added = files.filter((f) => f.file.startsWith("design/answers/")).map((f) => f.file);
  if (JSON.stringify(added) !== JSON.stringify([M.ANSWERS_FILE])) fail(`owner: the branch adds the answers ${added.join(", ") || "none"}`);
  const held = json(M.ANSWERS_FILE);
  const where = held.entries.map((e) => e.where).sort();
  const want = M.ANSWERED.map((id) => `waiting:${id}`).sort();
  if (JSON.stringify(where) !== JSON.stringify(want)) fail(`owner: ${M.ANSWERS_FILE} holds ${where.join(", ")}`);
  if (held.by !== M.ANSWER.by || held.on !== M.ANSWER.on || held.entries.some((e) => e.answer !== M.ANSWER.answer)) {
    fail(`owner: ${M.ANSWERS_FILE} is not «${M.ANSWER.answer}» by ${M.ANSWER.by} on ${M.ANSWER.on}`);
  }
  const asked = files.filter((f) => f.file.startsWith("design/waiting/")).map((f) => f.file).sort();
  if (JSON.stringify(asked) !== JSON.stringify([...M.NEW_QUESTIONS].sort())) {
    fail(`owner: the branch changes the questions ${asked.join(", ")}`);
  }
  for (const file of asked) {
    const row = json(file);
    const answered = M.ANSWERED.includes(row.id);
    const key = M.OWNER_KEYS.find((k) => k in row);
    if (!answered && key) fail(`owner: ${row.id} carries ${key}`);
    if (answered && (row.answer !== M.ANSWER.answer || row.by !== M.ANSWER.by || row.on !== M.ANSWER.on)) {
      fail(`owner: ${row.id} is not «${M.ANSWER.answer}» by ${M.ANSWER.by} on ${M.ANSWER.on}`);
    }
  }
  const before = rowsOf(M.git(root, "show", `${base}:${M.LEDGER}`));
  const after = rowsOf(read(M.LEDGER));
  const gone = [...before.keys()].filter((id) => !after.has(id));
  const differ = [...after.keys()].filter((id) => before.get(id) !== after.get(id));
  if (JSON.stringify(gone) !== JSON.stringify([M.LEDGER_REMOVED]) || differ.length > 0) {
    fail(`owner: the ledger changes more than the row ${M.LEDGER_REMOVED} (gone: ${gone.join(", ") || "none"}; changed: ${differ.join(", ") || "none"})`);
  }
  console.log(
    `owner: ${M.ANSWERED.length} of the ${asked.length} new questions carry the owner's «${M.ANSWER.answer}» (${M.ANSWER.by}, ${M.ANSWER.on}), held by ${M.ANSWERS_FILE} alone; the other ${asked.length - M.ANSWERED.length} carry no answer, and the ledger only loses the row ${M.LEDGER_REMOVED}`,
  );
}

function changes() {
  const base = baseSha();
  const files = changed(base).map((f) => f.file);
  const inMatrix = (file) => M.BRANCH_MAY_CHANGE.some((m) => (m.endsWith("/") ? file.startsWith(m) : file === m));
  for (const file of files) {
    if (M.NEVER.some((p) => file.startsWith(p)) || !inMatrix(file)) fail(`changes: the branch changes ${file}, outside the matrix`);
  }
  const where = M.option("--base") ? base.slice(0, 12) : `${M.baseOf(root).ref.replace(/^refs\/(heads|remotes)\//, "")} (${base.slice(0, 12)})`;
  console.log(`changes: from where it leaves ${where} the branch changes ${files.length} files, all in the matrix; none under ${M.NEVER.join(", ")}`);
}

const MEASURES = { refs, questions, privacy, owner, changes };
const name = process.argv[2];
if (!MEASURES[name]) {
  console.error(`do.mjs: name one of ${Object.keys(MEASURES).join(", ")}`);
  process.exit(2);
}
await MEASURES[name]();
console.log(`head ${M.head(root)}`);
