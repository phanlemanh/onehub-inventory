// The red direction of the record nap-tep-ai-gia-tri. In a throwaway worktree of HEAD each eval named below first runs
// as it is (green), then once per break, with the code broken the way evals.yaml says: the eval's own command must turn
// red with its pinned sentence. Nothing is written outside .acceptance-runs/; the worktree is removed at the end.
// Usage: node _acceptance/nap-tep-ai-gia-tri/rang/hai-chieu.mjs [E-id …]   (every eval when none is named)
import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const SLUG = "nap-tep-ai-gia-tri";
const IMPORTS = "src/modules/imports";
const ALIAS = "  const own = aliasByGroup(ctx.layer.aliases, field, g);\n";
const FIRST_CASE = '  it("a cell decomposed by its writer (NFD) splits on «và» the same", () => {';

// Each edit is one exact text, found exactly once, so a break that no longer fits the code stops the measure. `red` is
// the sentence of evals.yaml. `unproven` skips the green run of an eval whose whole green run is the eval itself.
const PAIRS = [
  {
    eval: "E1",
    name: "bỏ một từ của bảng",
    red: "word of the table still asked: Penthouse",
    edits: [[`${IMPORTS}/shared-words.ts`, '    penthouse: "Condominium",\n', ""]],
  },
  {
    eval: "E1",
    name: "đọc bảng không theo cột",
    red: "word read in another column",
    edits: [[`${IMPORTS}/cell-value.ts`, "entryOf(SHARED_WORDS[field as StandardTarget], g)", "entryOf(Object.assign({}, ...Object.values(SHARED_WORDS)) as Record<string, string>, g)"]],
  },
  {
    eval: "E1",
    name: "cho dán ghi cột Loại nhà",
    red: "a pasted column was written, or dropped without a word",
    edits: [[`${IMPORTS}/ui/paste-add-plan.ts`, '  "Listing.listPrice": "Listing.listPrice",\n', '  "Listing.listPrice": "Listing.listPrice",\n  "Unit.propertySubType": "Unit.propertySubType",\n']],
  },
  {
    eval: "E2",
    name: "bảng đọc trước từ của sàn",
    red: "shared word beat the company word",
    edits: [[`${IMPORTS}/cell-value.ts`, ALIAS, `  if (SHARED_WORDS[field as StandardTarget]?.[g])\n    return { mark: "fixed", value: SHARED_WORDS[field as StandardTarget]![g]!, why: "short-spelling" };\n${ALIAS}`]],
  },
  {
    eval: "E3",
    name: "bảng rỗng",
    red: "value groups left: 247",
    edits: [[`${IMPORTS}/cell-value.ts`, "ctx.sharedWords === false ?", "true ?"]],
  },
  {
    eval: "E3",
    name: "đưa bảng vào từ điển chung",
    red: "request changed: ",
    edits: [
      [`${IMPORTS}/targets.ts`, "export const VALUE_DICTIONARY: ", 'import { SHARED_WORDS } from "./shared-words";\nexport const VALUE_DICTIONARY: '],
      [`${IMPORTS}/targets.ts`, '  "Listing.feeInclusion": {\n    // Row NT-B', '  "Listing.furnished": SHARED_WORDS["Listing.furnished"]!,\n  "Unit.directionFaces": SHARED_WORDS["Unit.directionFaces"]!,\n  "Listing.feeInclusion": {\n    // Row NT-B'],
    ],
  },
  {
    eval: "E4",
    name: "thêm «còn» vào bảng",
    red: "a sold row went on sale: Còn",
    edits: [[`${IMPORTS}/shared-words.ts`, '  "Listing.furnished": {', '  "Listing.standardStatus": { con: "Active" },\n  "Listing.furnished": {']],
  },
  {
    eval: "E4",
    name: "chuyển «lk» từ danh sách để ngoài vào bảng",
    red: "word outside the table was read: LK",
    edits: [
      [`${IMPORTS}/shared-words.ts`, '    villa: "Single', '    lk: "Townhouse",\n    villa: "Single'],
      [`${IMPORTS}/shared-words.ts`, '    "lk",\n', ""],
    ],
  },
  {
    eval: "E4",
    name: "ô có phần để ngoài vẫn đọc theo bảng",
    red: "a cell was read by one part: Đ/N",
    edits: [[`${IMPORTS}/cell-value.ts`, "if (!holdsKeptOutWord(field, raw)) return ctx;", "return ctx;"]],
  },
  {
    eval: "E4",
    name: "dấu nghi ngờ che chữ để ngoài",
    red: "something written on a word left out hid it",
    edits: [[`${IMPORTS}/shared-words.ts`, "/[\\p{L}\\p{M}]+/gu", "/[\\p{L}\\p{M}?<>+~≤≥%=]+/gu"]],
  },
  {
    eval: "E4",
    name: "số dính liền che chữ để ngoài",
    red: "something written on a word left out hid it",
    edits: [[`${IMPORTS}/shared-words.ts`, "/[\\p{L}\\p{M}]+/gu", "/[\\p{L}\\p{M}\\d]+/gu"]],
  },
  {
    eval: "E4",
    name: "cả ô tra bảng mà không xét chữ để ngoài",
    red: "something written on a word left out hid it",
    edits: [[`${IMPORTS}/cell-value.ts`, " && !holdsKeptOutWord(field, raw)", ""]],
  },
  {
    eval: "E4",
    name: "phần đã tách vẫn tra bảng",
    red: "the split took a cell the table may not read",
    edits: [[`${IMPORTS}/cell-value.ts`, "markWhole(target, read, tableFor(target, raw, ctx))", "markWhole(target, read, ctx)"]],
  },
  {
    eval: "E4",
    name: "chữ để ngoài mà sàn đã dạy vẫn tắt bảng",
    red: "one of two words was taken",
    edits: [[`${IMPORTS}/cell-value.ts`, "splitCell(raw).some((part) => isTaught(part.text)) ? ctx : noTable", "noTable"]],
  },
  {
    eval: "E4",
    name: "coi «có ban công» là «cơ bản»",
    red: "a balcony or a table was taken for «cơ bản»",
    edits: [[`${IMPORTS}/shared-words.ts`, '      .replace(HAS_BALCONY_OR_TABLE, "$1$2")\n', ""]],
  },
  {
    eval: "E4",
    name: "tra bảng không kiểm khoá riêng",
    red: "a cell read as code: constructor",
    edits: [[`${IMPORTS}/cell-value.ts`, "list && Object.hasOwn(list, word) ? list[word] : undefined", "list?.[word]"]],
  },
  {
    eval: "E4",
    name: "bỏ luật ô lỗi công thức",
    red: "a formula's error became a word",
    edits: [[`${IMPORTS}/table.ts`, "      if (isFormulaError(text)) return { ...FORMULA_ERROR_MARK };\n", ""]],
  },
  {
    eval: "E5",
    name: "bỏ cờ của lượt đọc lại",
    red: "an asked cell was guessed on re-read: ĐN",
    edits: [[`${IMPORTS}/reread.ts`, "                sharedWords: false,\n", ""]],
  },
  {
    eval: "E6",
    name: "bỏ một ca của một bài cũ",
    red: "cases lost: tests/nhap-tep-tach-o.test.ts",
    unproven: true,
    edits: [["tests/nhap-tep-tach-o.test.ts", FIRST_CASE, FIRST_CASE.replace("it(", "void ((..._: unknown[]) => 0)(")]],
  },
  {
    eval: "E6",
    name: "đổi một kết quả ngoài danh sách",
    red: "signed test changed: tests/nhap-excel-gia-tri.test.ts",
    unproven: true,
    edits: [["tests/nhap-excel-gia-tri.test.ts", '["fee KBP", S("Listing.feeInclusion"), "KBP", "fixed", "Excluded"', '["fee KBP", S("Listing.feeInclusion"), "KBP", "fixed", "Included"']],
  },
];

const asked = process.argv.slice(2);
const known = new Set(PAIRS.map((p) => p.eval));
for (const e of asked) if (!known.has(e)) throw new Error(`no break for ${e}; there are ${[...known].join(", ")}`);
const pairs = PAIRS.filter((p) => asked.length === 0 || asked.includes(p.eval));

const git = (...args) => execFileSync("git", args, { cwd: ROOT, encoding: "utf8" }).trim();
const home = join(ROOT, ".acceptance-runs", SLUG, `hai-chieu-${new Date().toISOString().replace(/[:.]/g, "-")}`);
const tree = join(home, "cay");
mkdirSync(home, { recursive: true });

function measure(id, name) {
  const r = spawnSync("bash", [`_acceptance/${SLUG}/rang/chay.sh`, id], { cwd: tree, encoding: "utf8", maxBuffer: 1 << 28 });
  const out = `${r.stdout ?? ""}${r.stderr ?? ""}`;
  writeFileSync(join(home, `${name}.log`), out);
  return { code: r.status ?? 1, out };
}
function edit([file, from, to]) {
  const path = join(tree, file);
  const text = readFileSync(path, "utf8");
  const n = text.split(from).length - 1;
  if (n !== 1) throw new Error(`${file}: «${from.trim()}» occurs ${n} times, not once`);
  writeFileSync(path, text.replace(from, () => to));
}
let ok = true;
const say = (good, line) => {
  if (!good) ok = false;
  console.log(`${good ? "đạt " : "SAI "} ${line}`);
};

git("worktree", "add", "--detach", tree, "HEAD");
try {
  // Turbopack does not follow a linked node_modules: a copy-on-write clone (APFS) costs no disk.
  execFileSync("cp", ["-cR", join(ROOT, "node_modules"), join(tree, "node_modules")]);
  for (const id of new Set(pairs.filter((p) => !p.unproven).map((p) => p.eval))) {
    const { code } = measure(id, `${id}-xanh`);
    say(code === 0, `${id} trên HEAD: ${code === 0 ? "xanh" : `đỏ, thoát ${code}`}`);
  }
  for (const [i, p] of pairs.entries()) {
    p.edits.forEach(edit);
    const { code, out } = measure(p.eval, `${p.eval}-pha-${i + 1}`);
    execFileSync("git", ["checkout", "HEAD", "--", "."], { cwd: tree });
    const why = code === 0 ? "xanh, phải đỏ" : out.includes(p.red) ? "đỏ đúng câu" : "đỏ nhưng thiếu câu";
    say(code !== 0 && out.includes(p.red), `${p.eval} · ${p.name}: ${why} «${p.red}»`);
  }
} finally {
  git("worktree", "remove", "--force", tree);
}
console.log(ok ? `${pairs.length} chiều đỏ đều đúng` : `có dòng SAI; nhật ký ở ${home}`);
process.exit(ok ? 0 : 1);
