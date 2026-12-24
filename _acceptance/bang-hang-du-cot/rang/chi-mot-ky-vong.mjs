#!/usr/bin/env node
// E10 (bang-hang-du-cot): of the tests that stood before this row, only the lines written down in
// mien-ky-vong.json may change. Built like the one of row 18d (nhan-can-va-doi-nguoi-giu).
//
// Reads the git diff of every file under tests/, and of every test beside the code under src/, that existed at the branch's base (the merge base with origin/main, or
// BASE=<commit>) and gives each changed line of code to the case holding it, read from TypeScript's syntax tree
// (ca-cua-dong.mjs): «describe › test», «describe › (thân)» for a line in a describe outside every case, «(ngoài ca)» for the rest. Comments and blank lines are free; a case this
// branch adds is free; an old case that changes a line, or goes, is red unless its exact lines are in the table. Red
// prints «chi-mot-ky-vong: <file> › <case> đổi ngoài hợp đồng».
//
// TIP=<commit> reads the new side from that commit instead of the working tree. While rows this one stands on (18d, DT-7,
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
const { muc: EXEMPT, dung_tren: DUNG_TREN, cung_dong: CUNG_DONG } = JSON.parse(
  readFileSync(join(dirname(fileURLToPath(import.meta.url)), "mien-ky-vong.json"), "utf8"),
);
const COPIES = join(ROOT, ".acceptance-runs", "bang-hang-du-cot", "chi-mot-ky-vong");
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
  // The line is the same for every red, so the controls can tell a new red from one that stood already; what changed goes
  // to .acceptance-runs for the person who reads it.
  for (const ca of red) CHANGED.push({ file, ca, ...byCase.get(ca) });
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

/**
 * The side the tree is compared with. BASE=<commit> gives it as it is. Otherwise: where the branch leaves origin/main,
 * with the rows this one stands on (`dung_tren` of mien-ky-vong.json) merged over it, each while it is not on main yet. Two
 * of them change the same line in a few files; the line written down for it (`cung_dong`) is then the old one, and a
 * clash nobody wrote down stops the check.
 */
const stands = process.env.BASE
  ? [process.env.BASE]
  : [
      git("merge-base", "HEAD", "origin/main").trim(),
      ...DUNG_TREN.map((d) => d.commit).filter((c) => !isIn(c, "origin/main")),
    ];
function isIn(commit, ref) {
  try {
    execFileSync("git", ["merge-base", "--is-ancestor", commit, ref], { cwd: ROOT });
    return true;
  } catch (err) {
    if (err.status !== 1) throw err;
    return false;
  }
}
const tip = process.env.TIP;
const CHANGED = [];
const textAt = (ref, file) =>
  git("ls-tree", "--name-only", ref, "--", file) ? git("show", `${ref}:${file}`) : null;
const CLASH = /^<<<<<<< .*\n[\s\S]*?^>>>>>>> .*\n/gm;

/** The text of an old test file with every row it stands on merged in; null when none of them has it. */
function oldOf(file) {
  let text = textAt(stands[0], file);
  for (let i = 1; i < stands.length; i += 1) {
    const theirs = textAt(stands[i], file);
    const from = textAt(git("merge-base", stands[i], ...stands.slice(0, i)).trim(), file);
    if (theirs === from || theirs === text) continue;
    if (text === from) text = theirs;
    else text = mergeText(file, text ?? "", from ?? "", theirs ?? "");
  }
  const clashes = text?.match(CLASH) ?? [];
  if (clashes.length === 0) return text;
  const said = CUNG_DONG.find((c) => c.file === file);
  if (!said || clashes.length !== 1)
    throw new Error(`${file}: hai hàng đứng dưới cùng đổi một dòng, chưa ghi ở cung_dong của mien-ky-vong.json`);
  return text.replace(CLASH, () => `${said.dong.join("\n")}\n`);
}

function mergeText(file, ours, from, theirs) {
  mkdirSync(COPIES, { recursive: true });
  for (const [name, t] of [["ta", ours], ["goc", from], ["ho", theirs]]) writeFileSync(join(COPIES, name), t);
  try {
    return execFileSync("git", ["merge-file", "-p", "ta", "goc", "ho"], { cwd: COPIES, encoding: "utf8", maxBuffer: 64 << 20 });
  } catch (err) {
    // Its exit code is the number of clashes, left in the text; from 128 on it is a failure of git itself.
    if (!(err.status > 0 && err.status < 128)) throw err;
    return String(err.stdout);
  }
}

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
    name: "nới một câu kiểm của bài nằm cạnh mã, trong src/",
    file: "src/modules/listings/ui/listing-cell-edit.test.tsx",
    edit: (t) => t.replace('.toBe("2,8 tỷ");', ".toBeTruthy();"),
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

// A file that reads the same as every row it stands on changed nothing; only the others are merged and read.
const touched = new Set(
  stands.flatMap((ref) =>
    git("diff", "--name-only", "--no-renames", ref, ...(tip ? [tip] : []), "--", "tests", ":(glob)src/**/*.test.ts", ":(glob)src/**/*.test.tsx").split("\n").filter(Boolean),
  ),
);
const changed = [...touched].sort().filter((f) => {
  const old = oldOf(f);
  return old !== null && old !== newOf(f);
});
CHANGED.length = 0;
const reds = changed.flatMap((file) => checkFile(file, oldOf(file), newOf(file)));
console.log(
  `lượt thật từ ${stands.map((c) => c.slice(0, 9)).join(" + ")}${tip ? ` tới ${tip.slice(0, 9)}` : ""}, ${changed.length} tệp cũ đổi: ${reds.length === 0 ? "xanh" : `${reds.length} ca đỏ`}`,
);
for (const m of reds) console.log(m);
mkdirSync(COPIES, { recursive: true });
writeFileSync(join(COPIES, "do.json"), `${JSON.stringify(CHANGED, null, 2)}\n`);
process.exit(!controlsRed ? 2 : reds.length > 0 ? 1 : 0);
