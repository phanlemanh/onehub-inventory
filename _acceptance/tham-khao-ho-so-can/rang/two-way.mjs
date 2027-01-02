// Each measure of do.mjs both ways: green on a sound copy of the repository, red with its pinned message on a copy
// broken one way. Every case works on a temporary clone sharing this repository's objects, at HEAD, and on a copy of
// the shared folder of pictures; the repository and its pictures are never written.
//   node two-way.mjs [--only <measure>]
import { appendFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import * as M from "./lib.mjs";

const DO = path.join(M.HERE, "do.mjs");
const edit = (dir, rel, change) => writeFileSync(path.join(dir, rel), change(readFileSync(path.join(dir, rel), "utf8")));
const editJson = (dir, rel, change) => edit(dir, rel, (text) => `${JSON.stringify(change(JSON.parse(text)), null, 2)}\n`);
const [SO, GAP] = M.QUESTIONS.map((q) => q.id);

const CASES = {
  refs: [
    ["as it is", null, null],
    [
      "with the research items removed",
      (dir) =>
        editJson(dir, M.RECORD, (r) => {
          const gone = new Set(r.items.filter((i) => i.source === "research").map((i) => i.id));
          return {
            ...r,
            items: r.items.filter((i) => !gone.has(i.id)),
            points: r.points.map((p) => ({ ...p, items: p.items.filter((id) => !gone.has(id)) })),
          };
        }),
      "refs: the gathering is not wide",
    ],
    [
      "with a quote moved off its line",
      (dir) =>
        editJson(dir, M.RECORD, (r) => ({
          ...r,
          points: r.points.map((p) => (p.id === "so-chinh-canh-gia" ? { ...p, quote: "Một dòng trang không có" } : p)),
        })),
      "refs: references.mjs exits 2",
    ],
    [
      "with a question left unanswered",
      (dir) =>
        editJson(dir, `design/waiting/${SO}.json`, (q) => {
          const { answer, by, on, ...rest } = q;
          return rest;
        }),
      "refs: references.mjs exits 2",
    ],
  ],
  questions: [
    ["as it is", null, null],
    [
      "with the keep pictures removed",
      (dir) =>
        editJson(dir, `design/waiting/${SO}.json`, (q) => {
          const { keep, ...pictures } = q.pictures;
          return { ...q, pictures };
        }),
      `questions: waiting.mjs refuses ${SO}`,
    ],
    [
      "with a taken picture missing from the tree",
      (dir) => rmSync(path.join(dir, "design/shots", GAP, "change-1440.png")),
      `questions: change-1440.png of ${GAP} is not in design/shots/${GAP}/`,
    ],
    [
      "with a question not answered",
      (dir) =>
        editJson(dir, `design/waiting/${GAP}.json`, (q) => {
          const { answer, by, on, ...rest } = q;
          return rest;
        }),
      `questions: ${GAP} is answered not at all, not keep`,
    ],
  ],
  privacy: [
    ["as it is", null, null],
    [
      "with a picture on an own-account item",
      (dir) =>
        editJson(dir, M.RECORD, (r) => ({
          ...r,
          items: r.items.map((i) => (i.id === "batdongsan" ? { ...i, access: "own-account" } : i)),
        })),
      "privacy: item batdongsan is behind a sign-in and keeps a picture",
    ],
    [
      "with a phone number on the page",
      (dir) => appendFileSync(path.join(dir, M.PAGE), "\nGọi 0900 000 001.\n"),
      `privacy: ${M.PAGE} holds a phone number`,
    ],
    [
      "with a picture no item names",
      (dir) => writeFileSync(path.join(dir, M.PICTURES, "lac.png"), ""),
      `privacy: ${M.PICTURES}lac.png is named by no item`,
    ],
  ],
  owner: [
    ["as it is", null, null],
    [
      "with an answer written on a question the owner left",
      (dir) => editJson(dir, "design/waiting/plug-content.json", (q) => ({ ...q, answer: "keep" })),
      "owner: plug-content carries answer",
    ],
    [
      "with a file of answers added",
      (dir) => {
        mkdirSync(path.join(dir, "design/answers"), { recursive: true });
        writeFileSync(path.join(dir, "design/answers/2026-12-12-1.json"), "{}\n");
      },
      "owner: the branch adds the answers",
    ],
    [
      "with the answers under another name",
      (dir) => editJson(dir, M.ANSWERS_FILE, (a) => ({ ...a, by: "[Tên]" })),
      `owner: ${M.ANSWERS_FILE} is not «keep» by ${M.ANSWER.by}`,
    ],
    [
      "with another ledger row changed",
      (dir) => edit(dir, M.LEDGER, (t) => t.replace('source: "plug:rules-page"', 'source: "plug:none"')),
      `owner: the ledger changes more than the row ${M.LEDGER_REMOVED}`,
    ],
  ],
  changes: [
    ["as it is", null, null],
    [
      "with a tool file changed",
      (dir) => appendFileSync(path.join(dir, "tools/design-assembly/waiting.mjs"), "\n"),
      "changes: the branch changes tools/design-assembly/waiting.mjs, outside the matrix",
    ],
    [
      "with README.md changed",
      (dir) => appendFileSync(path.join(dir, "README.md"), "\n"),
      "changes: the branch changes README.md, outside the matrix",
    ],
    [
      "with a product file changed",
      (dir) => appendFileSync(path.join(dir, "src/modules/listings/ui/listing-record-full.tsx"), "\n"),
      "changes: the branch changes src/modules/listings/ui/listing-record-full.tsx, outside the matrix",
    ],
  ],
};

function workCopy(base) {
  const top = mkdtempSync(path.join(tmpdir(), "tham-khao-ho-so-can-"));
  const dir = path.join(top, "repo");
  M.git(M.ROOT, "clone", "-q", "--shared", "--no-checkout", M.ROOT, dir);
  M.git(dir, "checkout", "-q", M.git(M.ROOT, "rev-parse", "HEAD").trim());
  // The answers took the pictures out of the shared folder (decide), so the copy's own shared folder stays empty.
  const shots = path.join(dir, ".git/design-assembly/shots");
  return { dir, shots, base, remove: () => rmSync(top, { recursive: true, force: true }) };
}

const only = M.option("--only");
const names = only ? [only] : Object.keys(CASES);
if (names.some((n) => !CASES[n])) {
  console.error(`two-way.mjs: --only is one of ${Object.keys(CASES).join(", ")}`);
  process.exit(2);
}
const base = M.baseOf(M.ROOT).sha;
let broken = 0;
for (const name of names) {
  for (const [label, breakIt, message] of CASES[name]) {
    const copy = workCopy(base);
    try {
      if (breakIt) breakIt(copy.dir, copy.shots);
      const r = M.run("node", [DO, name, "--root", copy.dir, "--base", copy.base], copy.dir);
      const held = message === null ? r.status === 0 : r.status === 1 && r.out.includes(message);
      const said = r.out.trim().split("\n")[0];
      if (held) console.log(`held: ${name} ${label}${message === null ? " (green)" : ` — ${name}: the measure said «${said}»`}`);
      else {
        broken += 1;
        console.log(`NOT HELD: ${name} ${label}: exit ${r.status}, «${said}»${message ? `, wanted «${message}»` : ""}`);
      }
    } finally {
      copy.remove();
    }
  }
}
console.log(`head ${M.head(M.ROOT)}`);
process.exit(broken === 0 ? 0 : 1);
