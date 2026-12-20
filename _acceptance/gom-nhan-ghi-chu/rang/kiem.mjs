// Checks of the record gom-nhan-ghi-chu, one sub-command per check, called by rang/chay.sh. Each prints its own red line,
// as the eval pins it, and exits 1 when red. Plain Node, no project import, so it reads a copy of the base as well as HEAD.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const WORD_CHAR = "[\\p{L}\\p{M}\\p{N}]";
const TERM = "Ghi chú";
// The rule of tests/language.test.ts (containsTerm): the label counts only as a whole word.
const containsTerm = (text, term) =>
  new RegExp(`(?<!${WORD_CHAR})${term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?!${WORD_CHAR})`, "u").test(text);

const red = (line) => {
  console.log(line);
  process.exitCode = 1;
};

/** E1: the three concepts in labels.yaml (two JSON dumps: HEAD and base). */
function nhan(headJson, baseJson) {
  const head = JSON.parse(readFileSync(headJson, "utf8")).concepts;
  const base = JSON.parse(readFileSync(baseJson, "utf8")).concepts;
  const want = { Note: "Ghi chú", OwnerCallNote: "Ghi chú cuộc gọi", ReportUnitErrorBasis: "Ghi chú căn cứ" };
  for (const [code, pref] of Object.entries(want)) {
    const c = head[code];
    if (!c) {
      red(`chay.sh E1: thiếu khái niệm ${code}`);
      continue;
    }
    if (c.pref !== pref) red(`chay.sh E1: ${code} có nhãn «${c.pref}», không phải «${pref}»`);
    if (c.kind !== "field") red(`chay.sh E1: ${code} có kind ${c.kind}, không phải field`);
    if (c.own !== true) red(`chay.sh E1: ${code} không khai own: true`);
    if (!c.en) red(`chay.sh E1: ${code} thiếu nhãn tiếng Anh`);
  }
  const added = Object.keys(head).length - Object.keys(base).length;
  if (added !== 3) red(`chay.sh E1: khái niệm mới ${added} khác 3`);
}

function sourceFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return name === "generated" ? [] : sourceFiles(path);
    return /\.tsx?$/.test(name) ? [path] : [];
  });
}

/** E2: no .ts/.tsx under <root>/src (generated left out) holds the word; paths are printed from <root>. */
function quet(root) {
  for (const file of sourceFiles(join(root, "src")))
    if (containsTerm(readFileSync(file, "utf8"), TERM)) red(`chay.sh E2: còn chữ nhãn: ${relative(root, file)}`);
}

const isComment = (line) => /^\s*(\*|\/\/|\/\*)/.test(line);

/** E3: the base matrix (lines of `git grep -n` on the five files) against the case table of chay.sh. */
function maTran(grepFile, tableFile, testFile) {
  const lines = readFileSync(grepFile, "utf8")
    .split("\n")
    .filter(Boolean)
    .map((l) => {
      const [, file, no, text] = /^[^:]*:([^:]+):(\d+):(.*)$/.exec(l) ?? [];
      return { at: `${file}:${no}`, text };
    })
    .filter((l) => l.at !== "undefined:undefined" && !isComment(l.text));
  if (lines.length !== 6) red(`chay.sh E3: ma trận gốc có ${lines.length} dòng, không phải 6`);
  const table = new Map(
    readFileSync(tableFile, "utf8")
      .split("\n")
      .filter((l) => l.includes(" => "))
      .map((l) => l.split(" => ").map((s) => s.trim())),
  );
  const tests = readFileSync(testFile, "utf8");
  for (const { at } of lines) {
    const name = table.get(at);
    if (!name || !tests.includes(`"${name}"`)) red(`chay.sh E3: chỗ chưa ghim ${at}`);
  }
}

/** E3: the files the branch changes since the base, against the declared list (one path or `dir/**` per line). */
function phamVi(changedFile, allowFile) {
  const allow = readFileSync(allowFile, "utf8").split("\n").map((s) => s.trim()).filter(Boolean);
  const ok = (f) => allow.some((a) => (a.endsWith("/**") ? f.startsWith(a.slice(0, -2)) : f === a));
  for (const f of readFileSync(changedFile, "utf8").split("\n").filter(Boolean))
    if (!ok(f)) red(`chay.sh E3: diff chạm tệp ngoài danh sách: ${f}`);
}

/** E3: two exports of the words, deep equal, first difference named by its JSON path. */
function soChu(baseJson, headJson) {
  const a = JSON.parse(readFileSync(baseJson, "utf8"));
  const b = JSON.parse(readFileSync(headJson, "utf8"));
  const diff = (x, y, path) => {
    if (JSON.stringify(x) === JSON.stringify(y)) return null;
    if (x && y && typeof x === "object" && typeof y === "object") {
      for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) {
        const d = diff(x[k], y[k], `${path}.${k}`);
        if (d) return d;
      }
    }
    return `chay.sh E3: chữ đổi ở ${path}: ${JSON.stringify(x)} → ${JSON.stringify(y)}`;
  };
  const d = diff(a, b, "$");
  if (d) red(d);
}

/** E4: `git diff -U0` of known-words.ts holds the two allowed changes and nothing else. */
function kw(diffFile) {
  const body = readFileSync(diffFile, "utf8").split("\n").filter((l) => !/^(\+\+\+|---) /.test(l));
  const minus = body.filter((l) => l.startsWith("-"));
  const plus = body.filter((l) => l.startsWith("+"));
  const allowedMinus =
    minus.length === 2 &&
    minus.some((l) => l.includes('"Ghi chú",')) &&
    minus.some((l) => isComment(l.slice(1)) && l.includes("«Ghi chú / Note»"));
  const allowedPlus = plus.length === 2 && plus.some((l) => l.includes('label("Note")'));
  if (!allowedMinus || !allowedPlus) red("chay.sh E4: known-words.ts đổi ngoài hai chỗ");
}

/** E5: a test file keeps every assertion and case of the base, and reads its sample name from the Note label. */
function khangDinh(baseFile, file, shown) {
  const count = (t, re) => (t.match(re) ?? []).length;
  const a = readFileSync(baseFile, "utf8");
  const b = readFileSync(file, "utf8");
  const ok =
    count(b, /expect\(/g) === count(a, /expect\(/g) &&
    count(b, /\b(it|test)(\.each\([^)]*\))?\(/g) === count(a, /\b(it|test)(\.each\([^)]*\))?\(/g);
  if (!ok) red(`chay.sh E5: bớt khẳng định ở ${shown}`);
  else if (!/(label\(\s*"Note"|LABELS\.Note\b)/.test(b)) red(`chay.sh E5: ${shown} không đọc tên mẫu từ nhãn Note`);
}

/** E6: a call prototype reads OwnerCallNote in the title of its call-note group. */
function proto(file, shown) {
  const t = readFileSync(file, "utf8");
  if (!/title=\{[^}]*OwnerCallNote[^}]*\}/.test(t)) red(`chay.sh E6: ${shown} không đọc OwnerCallNote`);
}

/** E6: the frame showcase builds its sample field name from Note and « thử». */
function showcase(file) {
  const t = readFileSync(file, "utf8");
  const fromNote = /(label\(\s*"Note"\s*\)|LABELS\.Note\.pref)[^\n]*thử/.test(t);
  if (!fromNote || containsTerm(t, TERM)) red("chay.sh E6: frame-showcase không dựng «Ghi chú thử» từ Note");
}

const [cmd, ...rest] = process.argv.slice(2);
const run = { nhan, quet, "ma-tran": maTran, "pham-vi": phamVi, "so-chu": soChu, kw, "khang-dinh": khangDinh, proto, showcase }[cmd];
if (!run) {
  console.error(`kiem.mjs: lệnh lạ ${cmd}`);
  process.exit(2);
}
run(...rest);
