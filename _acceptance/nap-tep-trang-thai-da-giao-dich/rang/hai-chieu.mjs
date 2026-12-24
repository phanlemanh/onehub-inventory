// The red direction of the record nap-tep-trang-thai-da-giao-dich. In a throwaway worktree of HEAD each eval named below first runs
// as it is (green), then once per break, with the code broken the way evals.yaml says: the eval's own command must turn
// red with its pinned sentence. Nothing is written outside .acceptance-runs/; the worktree is removed at the end.
// Usage: node _acceptance/nap-tep-trang-thai-da-giao-dich/rang/hai-chieu.mjs [E-id …]   (every eval when none is named)
import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const SLUG = "nap-tep-trang-thai-da-giao-dich";
const IMPORTS = "src/modules/imports";

// Each edit is one exact text, found exactly once, so a break that no longer fits the code stops the measure. `red` is
// the sentence of evals.yaml. `unproven` skips the green run of an eval whose whole green run is the eval itself.
const PAIRS = [
  {
    eval: "E1",
    name: "luật đọc bỏ qua lý do",
    red: "the reason question came back",
    edits: [[`${IMPORTS}/table.ts`, 'option.value === "Withdrawn" && answer.reason', 'option.value === "Withdrawn" && false && answer.reason']],
  },
  {
    eval: "E2",
    name: "cửa không nhận lý do",
    red: "a row lost its reason",
    edits: [[`${IMPORTS}/imports-http.ts`, '            reason: z.enum(REASON_VALUES).optional(),\n', ""]],
  },
  {
    eval: "E3",
    name: "trả câu chung cho trạng thái không đặt được",
    red: "the old sentence is back",
    edits: [[`${IMPORTS}/ui/copy.ts`, "UNREAD_WHY[why] ?? (isStatus ? UNKNOWN_STATUS : UNKNOWN_WORD)", "(isStatus ? undefined : UNREAD_WHY[why]) ?? UNKNOWN_WORD"]],
  },
  {
    eval: "E3",
    name: "hỏi cả dòng tiêu đề nhóm",
    red: "a line of words was asked about",
    edits: [[`${IMPORTS}/status-questions.ts`, '"formula-error", "context-row"]', '"formula-error"]']],
  },
  {
    eval: "E3",
    name: "bỏ nghĩa sàn đã dạy",
    red: "a taught word has a box of its own",
    edits: [[`${IMPORTS}/status-questions.ts`, "statusNamed(text) ?? cell.names ?? null", "statusNamed(text)"]],
  },
  {
    eval: "E3",
    name: "luật của dòng làm rơi nghĩa sàn đã dạy",
    red: "the box of a dealt word went away",
    edits: [[`${IMPORTS}/table.ts`, "  ...(before.names ? { names: before.names } : {}),\n", ""]],
  },
  {
    eval: "E3",
    name: "nhận đề xuất bán dù tệp nói khác",
    red: "the sale was taken against the file's word",
    edits: [[`${IMPORTS}/table.ts`, "if (accepted && against) {", "if (accepted && against && !statusSpeaks) {"]],
  },
  {
    eval: "E3",
    name: "dòng trái đề xuất không được hỏi",
    red: "the row against the sale was not asked",
    edits: [[`${IMPORTS}/table.ts`, "        if (statusSpeaks) {", "        if (!statusSpeaks) {"]],
  },
  {
    eval: "E4",
    name: "không chuyển chữ của tệp sang lịch sử",
    red: "the word of the file is lost",
    edits: [[`${IMPORTS}/store.ts`, 'l.statusWritten = statusForHistory(input.rows[r]![statusAt] ?? "", l.standardStatus);', "l.statusWritten = null;"]],
  },
  {
    eval: "E4",
    name: "ghi mọi ô, không so danh sách đóng",
    red: "personal data reached the history",
    edits: [[`${IMPORTS}/store.ts`, "return saysOnlyStatus(text) ? text", "return saysOnlyStatus !== undefined ? text"]],
  },
  {
    eval: "E4",
    name: "một phần đúng cụm là đủ",
    red: "personal data reached the history",
    edits: [[`${IMPORTS}/status-written.ts`, "parts.every(isPhrase)", "parts.some(isPhrase)"]],
  },
  {
    eval: "E4",
    name: "chữ có dấu khác được coi là chữ không dấu",
    red: "personal data reached the history",
    edits: [[`${IMPORTS}/status-written.ts`, "phrase.every((p, i) => words[i] === p.plain)", "phrase.every((p, i) => fold(words[i]!) === p.plain)"]],
  },
  {
    eval: "E4",
    name: "so từng chữ thay vì cả cụm",
    red: "personal data reached the history",
    edits: [[`${IMPORTS}/status-written.ts`, "      phrase.length === words.length &&\n", "      words.every((w) => PHRASES.flat().some((p) => w === p.typed || w === p.plain)) ||\n"]],
  },
  {
    eval: "E4",
    name: "trộn chữ có dấu với chữ không dấu trong một cụm",
    red: "personal data reached the history",
    edits: [[`${IMPORTS}/status-written.ts`, "phrase.every((p, i) => words[i] === p.plain)", "phrase.every((p, i) => words[i] === p.typed || words[i] === p.plain)"]],
  },
  {
    eval: "E4",
    name: "máy bỏ một chữ lỗi công thức",
    red: "the errors here are not the ones the import knows",
    edits: [[`${IMPORTS}/cell-readers.ts`, '  "#SPILL!",\n', ""]],
  },
  {
    eval: "E5",
    name: "từ điển đưa chữ đã giao dịch lên Đang bán",
    red: "a dealt unit can be sent",
    edits: [[`${IMPORTS}/table.ts`, "a.value === \"Active\" && saysDealt(a.raw)", "a.value === \"Active\" && false && saysDealt(a.raw)"]],
  },
  {
    eval: "E6",
    name: "bỏ luật ở lượt ghi cuối",
    red: "the dictionary learned a dealt word as active",
    edits: [[`${IMPORTS}/store.ts`, 'if (dealt && v.value === "Active") continue;', ""]],
  },
  {
    eval: "E6",
    name: "không thay câu cũ của sàn",
    red: "the answer was not kept",
    edits: [[`${IMPORTS}/store.ts`, '...(dealt ? { insteadOf: "Active" } : {}),', ""]],
  },
  {
    eval: "E6",
    name: "hoàn tác không trả câu cũ",
    red: "the undo lost the old spelling",
    edits: [["src/modules/company-config/import-learn.ts", "  for (const id of ids.replacedAliasIds ?? []) await putBack(run, id);\n", ""]],
  },
  {
    eval: "E6",
    name: "hoàn tác không xem chữ đã có câu khác",
    red: "an undo was refused",
    edits: [["src/modules/company-config/import-learn.ts", "b.raw_fold = a.raw_fold and b.retired_at is null)", "b.raw_fold = a.raw_fold and b.retired_at is null and false)"]],
  },
  {
    eval: "E7",
    name: "sửa một dòng của một bài cũ",
    red: "an old case was changed",
    unproven: true,
    edits: [["tests/nhap-excel-gia-tri.test.ts", 'describe("gia-tri"', 'describe("gia-tri "']],
  },
  {
    eval: "E7",
    name: "bỏ qua một bài",
    red: "a case was skipped",
    unproven: true,
    edits: [["tests/nap-tep-trang-thai-da-giao-dich.test.tsx", 'describe("AC-4 · the dictionary', 'describe.skip("AC-4 · the dictionary']],
  },
  {
    eval: "E8",
    name: "màn không vẽ chữ gốc",
    red: "the record hides the word of the file",
    edits: [["src/modules/listings/ui/record-parts/history.tsx", 'typeof e.change.statusWritten === "string"', 'typeof e.change.statusWritten === "never"']],
  },
  {
    eval: "E9",
    name: "luật đọc của main",
    red: "questions left unanswered: 53",
    edits: [[`${IMPORTS}/table.ts`, 'option.value === "Withdrawn" && answer.reason', 'option.value === "Withdrawn" && false && answer.reason']],
  },
  {
    eval: "E13",
    name: "đề xuất đè lý do của tệp và của người",
    red: "the sale proposal took the reason",
    edits: [[`${IMPORTS}/table.ts`, "rowAnswerOf(choices, r, columns[statusAt]!, ctx.layer)?.reason : undefined", "undefined : undefined"]],
  },
  {
    eval: "E14",
    name: "lượt lưu đọc từ điển chưa lọc",
    red: "a note is not the one the preview promised",
    edits: [
      [`${IMPORTS}/store.ts`, "  return withoutDealtOnSale(await readLayer(run));", "  return await readLayer(run);"],
      ["tests/nap-tep-trang-thai-da-giao-dich.test.tsx", 'it("every step of an import reads', 'it.skip("every step of an import reads'],
    ],
  },
  {
    eval: "E14",
    name: "một bước đọc từ điển ở chỗ khác",
    red: "a step of the import reads the dictionary unfiltered",
    edits: [[`${IMPORTS}/store.ts`, "const cellLayer = await importLayer(run);", "const cellLayer = await readLayer(run);"]],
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
