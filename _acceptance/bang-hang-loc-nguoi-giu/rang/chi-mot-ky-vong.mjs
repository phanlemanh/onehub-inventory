#!/usr/bin/env node
// E8 (bang-hang-loc-nguoi-giu): of the tests that stood before this row, only the lines written down in
// mien-ky-vong.json may change. Built like the one of row 18d (nhan-can-va-doi-nguoi-giu).
//
// Reads the git diff of every tests/** file that existed at the branch's base (the merge base with origin/main, or
// BASE=<commit>) and gives each changed line of code to the case holding it, read from TypeScript's syntax tree
// (ca-cua-dong.mjs): «describe › test», «describe › (thân)» for a line in a describe outside every case, «(ngoài ca)» for the rest. Comments and blank lines are free; a case this
// branch adds is free; an old case that changes a line, or goes, is red unless its exact lines are in the table. Red
// prints «chi-mot-ky-vong: <file> › <case> đổi ngoài hợp đồng».
//
// TIP=<commit> reads the new side from that commit instead of the working tree. While rows BH-6 stands on (18d, DT-7,
// #344, BH-5) are not on main, their own test changes are in the default diff and are red: give BASE then.
//
// Controls run first, on copies under .acceptance-runs/ (the working tree is never touched): a changed header in
// APPROVED_HEADERS, and one more change beside each kind of exempted line, must each be red. Exit 2 when a control is not
// red, 1 when the real run is, else 0.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { OUTSIDE, readCases, readerFaults } from "./ca-cua-dong.mjs";

const ROOT = execFileSync("git", ["rev-parse", "--show-toplevel"], { encoding: "utf8" }).trim();
const git = (...args) =>
  execFileSync("git", args, { cwd: ROOT, encoding: "utf8", maxBuffer: 64 << 20 });
const EXEMPT = JSON.parse(
  readFileSync(join(dirname(fileURLToPath(import.meta.url)), "mien-ky-vong.json"), "utf8"),
).muc;
const COPIES = join(ROOT, ".acceptance-runs", "bang-hang-loc-nguoi-giu", "chi-mot-ky-vong");
/** Removed and added lines of a -U0 diff, with their line numbers in the old and the new file. */
function changedLines(diff) {
  const removed = [];
  const added = [];
  let oldAt = 0;
  let newAt = 0;
  let inHunk = false;
  for (const line of diff.split("\n")) {
    const hunk = /^@@ -(\d+)(?:,\d+)? \+(\d+)(?:,\d+)? @@/.exec(line);
    if (hunk) {
      oldAt = Number(hunk[1]);
      newAt = Number(hunk[2]);
      inHunk = true;
    } else if (inHunk && line.startsWith("-")) removed.push({ at: oldAt++, text: line.slice(1) });
    else if (inHunk && line.startsWith("+")) added.push({ at: newAt++, text: line.slice(1) });
  }
  return { removed, added };
}

const sameBag = (a, b) => JSON.stringify([...a].sort()) === JSON.stringify([...b].sort());

/** The old cases of one file that changed outside the table, one pinned line each. */
function checkFile(file, oldText, newText) {
  const diff = diffOf(oldText, newText);
  const table = EXEMPT.filter((e) => e.file === file);
  const red = new Set();
  const before = readCases(file, oldText);
  const now = readCases(file, newText);
  const oldNames = new Set(before.caseOf);
  // A case the table renames is followed under its old name.
  const asOld = (ca) => table.find((e) => e.ca_moi === ca)?.ca ?? ca;
  const stillThere = new Set([...now.titles].map(asOld));
  for (const ca of before.titles) if (!stillThere.has(ca)) red.add(ca);
  const byCase = new Map();
  const note = (ca, side, text) => {
    if (!byCase.has(ca)) byCase.set(ca, { bo: [], them: [] });
    byCase.get(ca)[side].push(text);
  };
  const { removed, added } = changedLines(diff);
  for (const r of removed) if (before.code.has(r.at)) note(before.caseOf[r.at], "bo", r.text);
  for (const a of added) if (now.code.has(a.at)) note(asOld(now.caseOf[a.at]), "them", a.text);
  for (const [ca, { bo, them }] of byCase) {
    if (ca !== OUTSIDE && !oldNames.has(ca)) continue;
    const exempt = table.find((e) => e.ca === ca);
    if (!exempt || !sameBag(bo, exempt.bo) || !sameBag(them, exempt.them)) red.add(ca);
  }
  return [...red].map((ca) => `chi-mot-ky-vong: ${file} › ${ca} đổi ngoài hợp đồng`);
}

/** The -U0 diff of two texts, through git on two copies. */
function diffOf(oldText, newText) {
  mkdirSync(COPIES, { recursive: true });
  writeFileSync(join(COPIES, "cu"), oldText);
  writeFileSync(join(COPIES, "moi"), newText);
  try {
    execFileSync("git", ["diff", "--no-index", "-U0", "cu", "moi"], { cwd: COPIES });
    return "";
  } catch (err) {
    // 1 is git's answer for «they differ»; anything else is a failure of the check itself.
    if (err.status !== 1) throw err;
    return String(err.stdout);
  }
}

const base = process.env.BASE || git("merge-base", "HEAD", "origin/main").trim();
const tip = process.env.TIP;
const oldOf = (file) => git("show", `${base}:${file}`);
const newOf = (file) => {
  if (tip) return git("ls-tree", "--name-only", tip, "--", file) ? git("show", `${tip}:${file}`) : "";
  // A removed file reads as empty: every old case of it is gone.
  return existsSync(join(ROOT, file)) ? readFileSync(join(ROOT, file), "utf8") : "";
};

const CONTROLS = [
  {
    name: "đổi một tiêu đề trong APPROVED_HEADERS",
    file: "tests/inventory.test.tsx",
    edit: (t) => t.replace('const APPROVED_HEADERS = [\n  "Căn",', 'const APPROVED_HEADERS = [\n  "Mã căn",'),
  },
  {
    name: "đổi thêm một dòng ghim cạnh dòng được miễn của FIELD_PIN",
    file: "tests/loc-loi-thuong.test.ts",
    edit: (t) => t.replace(/^( {2}"Listing\.standardStatus": )"ghi",$/m, '$1"không ghi",'),
  },
  {
    name: "bỏ một cột cũ khỏi CODE_TO_PRICE",
    file: "tests/e2e-db/them-can-tren-luoi.spec.ts",
    edit: (t) => t.replace(/(const CODE_TO_PRICE = \[[\s\S]*?) {2}"Listing\.standardStatus",\n/, "$1"),
  },
  {
    name: "bỏ phép đo chỗ nhìn đầu của bài bề rộng",
    file: "tests/e2e/screens/inventory-width.spec.ts",
    edit: (t) => t.replace("    expect(() => checkFirstView(m)).not.toThrow();\n", ""),
  },
  {
    name: "đếm cột khác số ghi trước",
    file: "tests/e2e/screens/inventory-width.spec.ts",
    edit: (t) => t.replace(/expect\(m\.total\)\.toBe\(\d+\)/, "expect(m.total).toBe(99)"),
  },
  {
    name: "xoá một ca cũ",
    file: "tests/e2e/screens/inventory-width.spec.ts",
    edit: (t) => t.replace(/^ {2}test\("at 1440, second column open[\s\S]*?^ {2}\}\);\n/m, ""),
  },
];
const readerWrong = readerFaults();
console.log(`đối chứng (dòng nào thuộc ca nào): ${readerWrong.length === 0 ? "đúng" : "SAI"}`);
for (const f of readerWrong) console.log(`  ${f}`);
let controlsRed = readerWrong.length === 0;
for (const c of CONTROLS) {
  const now = newOf(c.file);
  const broken = c.edit(now);
  if (broken === now) throw new Error(`đối chứng «${c.name}»: không phá được ${c.file}`);
  const before = checkFile(c.file, oldOf(c.file), now);
  const reds = checkFile(c.file, oldOf(c.file), broken);
  // Only a red the file did not have already proves the break was seen. A break inside a case that is red as it stands
  // proves nothing, and the real run below is red then.
  const seen = reds.some((m) => !before.includes(m));
  const blind = !seen && before.length > 0;
  controlsRed &&= seen || blind;
  console.log(
    `đối chứng (${c.name}): ${seen ? "đỏ đúng" : blind ? "chưa kết luận, tệp đã đỏ sẵn" : "KHÔNG đỏ"}`,
  );
  for (const m of reds) console.log(`  ${m}`);
}

const existed = new Set(git("ls-tree", "-r", "--name-only", base, "--", "tests").split("\n").filter(Boolean));
const changed = git("diff", "--name-only", base, ...(tip ? [tip] : []), "--", "tests")
  .split("\n")
  .filter((f) => existed.has(f));
const reds = changed.flatMap((file) => checkFile(file, oldOf(file), newOf(file)));
console.log(
  `lượt thật từ ${base.slice(0, 9)}${tip ? ` tới ${tip.slice(0, 9)}` : ""}, ${changed.length} tệp cũ đổi: ${reds.length === 0 ? "xanh" : `${reds.length} ca đỏ`}`,
);
for (const m of reds) console.log(m);
process.exit(!controlsRed ? 2 : reds.length > 0 ? 1 : 0);
