// E4 (AC-4): the 20-second cap stays, and the change stays in the row's area. Reads every file this branch changes
// against the merge-base (diff -U0). In bounds: tools/coverage_matrix/buttons.py, tools/coverage_matrix/lifecycle.py,
// tests/vong-doi-thao-tac.test.ts, this dossier, and new files in wiki/log/. The test file may only gain lines, and no
// added line may set a time limit, retry, skip or narrow a case. Any vitest config change is out. The cache of
// buttons.py lives in one process, so lifecycle.py must stay the only file of tools/, tests/ and mk/ that imports it.
// A moved file counts at both ends: leaving its old place is a change there.
// Before reading the branch, the rules run on written cases (the red side). Each case names the message that must catch
// it, so a case never passes on another rule's account, and the measure says «kiem-diff: đối chứng đỏ đúng 21/21».
// Usage: node kiem-diff.mjs [--base <rev>]
// Exit 0 in bounds; 1 with «ngoài phép: <file>: …» per line or file; 2 when there is nothing of the branch's own.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { baseRev, git, root } from "./ban-cu.mjs";

const SLUG = "vong-doi-bao-cao-nhanh-ca";
const TEST = "tests/vong-doi-thao-tac.test.ts";
const CODE = new Set(["tools/coverage_matrix/buttons.py", "tools/coverage_matrix/lifecycle.py", TEST]);
const LOOSEN = [
  [/},\s*\d[\d_]*\s*\)/, "đặt giới hạn giờ cho một ca"],
  [/\btimeout\s*:/i, "đặt timeout"],
  [/testTimeout|hookTimeout|vi\.setConfig/, "đổi giới hạn giờ của bộ chạy"],
  [/\bretry\b|\.retries?\(/, "cho chạy lại"],
  [/\.(skip|only|todo|fails|skipIf|runIf)\b/, "bỏ hoặc thu hẹp ca"],
];

// One problem line per rule broken by a changed file; `status` is git's letter (A, M, D, R…).
function problems(changes) {
  const out = [];
  for (const { file, status, added, removed } of changes) {
    if (file.startsWith(`_acceptance/${SLUG}/`)) continue;
    if (file.startsWith("wiki/log/") && file.endsWith(".md") && status === "A") continue;
    if (/^vitest\.config\./.test(file)) {
      out.push(`ngoài phép: ${file}: đổi cấu hình bộ chạy (trần 20 giây nằm ở đây)`);
      continue;
    }
    if (!CODE.has(file)) {
      out.push(`ngoài phép: ${file}: ngoài vùng của hàng`);
      continue;
    }
    if (file !== TEST) continue;
    // The test file may only gain lines: a removed or rewritten line could weaken a case or make its set-up cheaper.
    for (const l of removed) out.push(`ngoài phép: ${file}: bỏ hay sửa một dòng «${l.trim()}»`);
    for (const l of added)
      for (const [re, why] of LOOSEN) if (re.test(l)) out.push(`ngoài phép: ${file}: ${why} «${l.trim()}»`);
  }
  return out;
}

// One line of `git diff --name-status` as the files it touches; a rename or copy names two, and both are read.
function filesOf(line) {
  const [status, ...paths] = line.split("\t");
  if (paths.length === 1) return [{ file: paths[0], status: status[0] }];
  return [
    { file: paths[0], status: "D" },
    { file: paths[1], status: "A" },
  ];
}

// Every way a Python file can load buttons.py into its own process.
const LOADS = [
  /^\s*import\s[^#]*\bbuttons\b/,
  /^\s*from\s+[\w.]*\bbuttons\s+import\b/,
  /^\s*from\s+[\w.]+\s+import\s[^#]*\bbuttons\b/,
  /(spec_from_file_location|import_module|__import__|run_path|run_module|SourceFileLoader)\s*\([^#]*\bbuttons\b/,
];
const loadsButtons = (line) => LOADS.some((re) => re.test(line));

const M = (file, added, removed, why) => ({ changes: [{ file, status: "M", added, removed }], why });
const moved = (from, to, why) => ({
  changes: filesOf(`R100\t${from}\t${to}`).map((f) => ({ ...f, added: [], removed: [] })),
  why,
});
const CASES = [
  M("vitest.config.ts", ["    testTimeout: 40_000,"], ["    testTimeout: 20_000,"], "đổi cấu hình bộ chạy"),
  M(TEST, ["  }, 60_000);"], [], "đặt giới hạn giờ cho một ca"),
  M(TEST, ['  it("x", { timeout: 60000 }, () => {'], [], "đặt timeout"),
  M(TEST, ["vi.setConfig({ testTimeout: 60_000 });"], [], "đổi giới hạn giờ của bộ chạy"),
  M(TEST, ['describe("a", { retry: 2 }, () => {'], [], "cho chạy lại"),
  M(TEST, ['  it.skip("the report lists each cell", () => {'], [], "bỏ hoặc thu hẹp ca"),
  M(TEST, ['  it.only("the report lists each cell", () => {'], [], "bỏ hoặc thu hẹp ca"),
  M(TEST, [], ["    expect(r.status).toBe(0);"], "bỏ hay sửa một dòng"),
  M("tools/coverage_matrix/registry.py", ["x = 1"], [], "ngoài vùng của hàng"),
  M("wiki/log/2026-12-21-01-old.md", ["x"], [], "ngoài vùng của hàng"),
  M(TEST, [], ['  "src/components",'], "bỏ hay sửa một dòng"),
  moved("tests/x.test.ts", `_acceptance/${SLUG}/x.test.ts`, "tests/x.test.ts: ngoài vùng của hàng"),
  moved("tests/y.test.ts", TEST, "tests/y.test.ts: ngoài vùng của hàng"),
];
const LOAD_CASES = [
  ["import buttons  # noqa: E402", true],
  ["import registry, buttons", true],
  ["from buttons import used_files", true],
  ["from coverage_matrix import buttons", true],
  ['spec = importlib.util.spec_from_file_location("b", tools / "buttons.py")', true],
  ['b = importlib.import_module("coverage_matrix.buttons")', true],
  ["table = buttons.build(root)", false],
  ['"""The buttons the keeper excuses on a screen."""', false],
];

const total = CASES.length + LOAD_CASES.length;
const missed = [
  ...CASES.filter((c) => !problems(c.changes).some((l) => l.includes(c.why))).map((c) => `${c.changes[0].file}: ${c.why}`),
  ...LOAD_CASES.filter(([line, want]) => loadsButtons(line) !== want).map(([line]) => `lối nạp: ${line}`),
];
console.log(
  missed.length === 0
    ? `kiem-diff: đối chứng đỏ đúng ${total}/${total}`
    : `kiem-diff: đối chứng KHÔNG đỏ đủ — ${total - missed.length}/${total}, sót: ${missed.join(" · ")}`,
);

const base = baseRev(process.argv.slice(2), "kiem-diff");
const changes = git("diff", "--name-status", base, "HEAD")
  .split("\n")
  .filter(Boolean)
  .flatMap(filesOf)
  .map(({ file, status }) => {
    const body = git("diff", "--no-renames", "-U0", base, "HEAD", "--", file).split("\n");
    return {
      file,
      status,
      added: body.filter((x) => x.startsWith("+") && !x.startsWith("+++")).map((x) => x.slice(1)),
      removed: body.filter((x) => x.startsWith("-") && !x.startsWith("---")).map((x) => x.slice(1)),
    };
  });
const found = problems(changes);
const importers = git("ls-files", "--", "tools", "tests", "mk")
  .split("\n")
  .filter((f) => f.endsWith(".py") && f !== "tools/coverage_matrix/lifecycle.py")
  .filter((f) => readFileSync(join(root, f), "utf8").split("\n").some(loadsButtons));
if (!readFileSync(join(root, "tools/coverage_matrix/lifecycle.py"), "utf8").split("\n").some(loadsButtons))
  found.push("ngoài phép: tools/coverage_matrix/lifecycle.py: không còn thấy lối nạp buttons.py — phép tìm lối nạp hỏng");
for (const f of importers) found.push(`ngoài phép: ${f}: nạp buttons.py — bộ nhớ đệm chỉ an toàn khi lifecycle.py là nơi duy nhất nạp nó`);
for (const l of found) console.log(l);
if (!found.length) console.log(`kiem-diff: ${changes.length} tệp đổi, đều trong vùng; trần 20 giây không đổi`);
process.exit(found.length || missed.length ? 1 : 0);
