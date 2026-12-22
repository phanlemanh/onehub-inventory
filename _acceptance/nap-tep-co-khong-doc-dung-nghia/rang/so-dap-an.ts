// E5 of nap-tep-co-khong-doc-dung-nghia (AC-6): the signed tests of nap-tep-co-khong-giu-chu, NT-C3 and row 11, line by line
// against the merge commit of #405 (goc.txt). The lines that changed must EQUAL the list below, typed by hand from the
// contract's «Đáp án đã ký sẽ đổi»: nothing outside it, nothing in it left as it was, no case removed.
//   npx tsx _acceptance/nap-tep-co-khong-doc-dung-nghia/rang/so-dap-an.ts [folder holding the tests, for the red directions]
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const RANG = import.meta.dirname;
const REPO = join(RANG, "../../..");
const TREE = process.argv[2] ?? REPO;
const BASE = readFileSync(join(RANG, "goc.txt"), "utf8").trim();
const UNIT = "tests/nhap-tep-co-khong-giu-chu.test.ts";
const SCREEN = "tests/nhap-tep-co-khong-giu-chu-man.test.tsx";

/** The seven signed answers that change: where, the cell, the line as signed and the line it becomes. */
const matrix = (cell: string, was: string) => ({
  file: UNIT,
  cell,
  was: `{ cell: "${cell}", want: { value: false, note: "${was}", homeless: "ask" } },`,
  now: `{ cell: "${cell}", want: { value: false, note: "${cell}", homeless: "ask" } },`,
});
const LISTED = [
  matrix("chưa-sold", "-sold"),
  matrix("chưa: sold", ": sold"),
  matrix("chưa có sold", "có sold"),
  matrix("chưa sold", "sold"),
  matrix("không bán rồi", "bán rồi"),
  {
    file: UNIT,
    cell: "chưa có ảnh?",
    was: '{ raw: "chưa có ảnh?", field: "Có ảnh", value: false, read: "chưa", rest: "có ảnh?" },',
    now: '{ raw: "chưa có ảnh?", field: "Có ảnh", value: false, read: "chưa", rest: "chưa có ảnh?" },',
  },
  {
    file: SCREEN,
    cell: "chưa sold (màn)",
    was: 'expect(linesOf()).toEqual([C.partTo("chưa", FIELD), C.partTo("sold", C.toNote)]);',
    now: 'expect(linesOf()).toEqual([C.partTo("chưa", FIELD), C.partTo("chưa sold", C.toNote)]);',
  },
];

/**
 * The one change that is no answer: the signed counter asks for each character in ONE place, and AC-2 puts the no word in
 * the field and at the head of the note. Listed line by line, so the counter cannot be loosened any further.
 */
const COUNTER_WAS = ["value: [words[0]!],", "note: row.note ? row.note.split(NOTE_PARTS) : [],"];
const COUNTER_NOW = [
  "const note = row.note ? row.note.split(NOTE_PARTS) : [];",
  "// nap-tep-co-khong-doc-dung-nghia, AC-2: a no stands in the field and again at the head of the note that keeps its",
  "// whole phrase, and there alone: it counts once, in the note.",
  "const noAgain = mark.value === false && note[0]?.startsWith(words[0]!) === true;",
  "value: noAgain ? [] : [words[0]!],",
  "note,",
];

const git = (...args: string[]) =>
  execFileSync("git", ["-C", REPO, ...args], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
const SIGNED =
  /^tests\/(db\/)?(nhap-tep-co-khong-giu-chu|nhap-tep-tach-o|nhap-excel-gia-tri|nap-tep-ai-cho-qua)[^/]*\.test\.tsx?$/;
const files = git("ls-tree", "-r", "--name-only", BASE, "tests").split("\n").filter((f) => SIGNED.test(f));

/** The lines of a text, each trimmed with how often it stands there; order plays no part. */
function linesOf(text: string): Map<string, number> {
  const out = new Map<string, number>();
  for (const line of text.split("\n").map((l) => l.trim()))
    if (line !== "") out.set(line, (out.get(line) ?? 0) + 1);
  return out;
}
/** The lines one text has more often than another, each as many times as it is more. */
const more = (a: Map<string, number>, b: Map<string, number>): string[] =>
  [...a].flatMap(([line, n]) => Array<string>(Math.max(0, n - (b.get(line) ?? 0))).fill(line));
/** Takes one line out of a list; false when it is not there. */
function take(list: string[], line: string): boolean {
  const at = list.indexOf(line);
  if (at >= 0) list.splice(at, 1);
  return at >= 0;
}
const CASES = /\b(cell|raw): "|\bit(\.each)?\(/g;

const wrong: string[] = [];
let changed = 0;
for (const file of files) {
  const path = join(TREE, file);
  const was = git("show", `${BASE}:${file}`);
  const now = existsSync(path) ? readFileSync(path, "utf8") : "";
  const gone = more(linesOf(was), linesOf(now));
  const added = more(linesOf(now), linesOf(was));
  for (const l of LISTED.filter((x) => x.file === file)) {
    const [out, back] = [take(gone, l.was), take(added, l.now)];
    if (out && back) changed += 1;
    else wrong.push(`listed answer not changed: ${l.cell}`);
  }
  if (file === UNIT) {
    for (const line of COUNTER_WAS) take(gone, line);
    for (const line of COUNTER_NOW) take(added, line);
  }
  const lost = (was.match(CASES) ?? []).length - (now.match(CASES) ?? []).length;
  if (lost > 0) wrong.push(`signed case removed: ${file}, ${lost} fewer · ${gone.join(" | ")}`);
  else
    for (const line of [...gone, ...added])
      wrong.push(`signed answer changed outside the list: ${file} · ${line}`);
}
if (files.length < 8) wrong.push(`too few signed test files read: ${files.length}`);
console.log(`base ${BASE.slice(0, 9)} · signed test files ${files.length} · listed answers changed ${changed}/${LISTED.length}`);
for (const w of wrong) console.log(w);
process.exit(wrong.length === 0 && changed === LISTED.length ? 0 : 1);
