// E4 (AC-4): the 20-second cap stays, and the change stays in the row's area. Reads every file this branch changes
// against the merge-base (diff -U0). In bounds: tools/coverage_matrix/buttons.py, tools/coverage_matrix/lifecycle.py,
// tests/vong-doi-thao-tac.test.ts, this dossier, and new files in wiki/log/. The test file may only gain lines, and no
// added line may set a time limit, retry, skip or narrow a case. Any vitest config change is out. The cache of
// buttons.py lives in one process, so lifecycle.py must stay the only file of tools/, tests/ and mk/ that imports it.
// Before reading the branch, the rules run on ten written cases that must each be caught (the red side), and the
// measure says «kiem-diff: đối chứng đỏ đúng 11/11».
// Usage: node kiem-diff.mjs [--base <rev>]
// Exit 0 in bounds; 1 with «ngoài phép: <file>: …» per line or file; 2 when there is nothing of the branch's own.
import { baseRev, git } from "./ban-cu.mjs";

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

const CASES = [
  { file: "vitest.config.ts", status: "M", added: ["    testTimeout: 40_000,"], removed: ["    testTimeout: 20_000,"] },
  { file: TEST, status: "M", added: ["  }, 60_000);"], removed: ["  });"] },
  { file: TEST, status: "M", added: ['  it("x", { timeout: 60000 }, () => {'], removed: [] },
  { file: TEST, status: "M", added: ["vi.setConfig({ testTimeout: 60_000 });"], removed: [] },
  { file: TEST, status: "M", added: ['describe("a", { retry: 2 }, () => {'], removed: [] },
  { file: TEST, status: "M", added: ['  it.skip("the report lists each cell", () => {'], removed: [] },
  { file: TEST, status: "M", added: ['  it.only("the report lists each cell", () => {'], removed: [] },
  { file: TEST, status: "M", added: [], removed: ["    expect(r.status).toBe(0);"] },
  { file: "tools/coverage_matrix/registry.py", status: "M", added: ["x = 1"], removed: [] },
  { file: "wiki/log/2026-12-21-01-old.md", status: "M", added: ["x"], removed: [] },
  { file: TEST, status: "M", added: [], removed: ['  "src/components",'] },
];

const caught = CASES.filter((c) => problems([c]).length > 0).length;
console.log(
  caught === CASES.length
    ? `kiem-diff: đối chứng đỏ đúng ${caught}/${CASES.length}`
    : `kiem-diff: đối chứng KHÔNG đỏ đủ — bắt ${caught}/${CASES.length}`,
);

const base = baseRev(process.argv.slice(2), "kiem-diff");
const changes = git("diff", "--name-status", base, "HEAD")
  .split("\n")
  .filter(Boolean)
  .map((l) => {
    const [status, ...paths] = l.split("\t");
    const file = paths[paths.length - 1];
    const body = git("diff", "-U0", base, "HEAD", "--", file).split("\n");
    return {
      file,
      status: status[0],
      added: body.filter((x) => x.startsWith("+") && !x.startsWith("+++")).map((x) => x.slice(1)),
      removed: body.filter((x) => x.startsWith("-") && !x.startsWith("---")).map((x) => x.slice(1)),
    };
  });
const found = problems(changes);
const importers = git("grep", "-lE", "^\\s*(import buttons|from buttons import)", "--", "tools", "tests", "mk")
  .split("\n")
  .filter(Boolean)
  .filter((f) => f !== "tools/coverage_matrix/lifecycle.py");
for (const f of importers) found.push(`ngoài phép: ${f}: nạp buttons.py — bộ nhớ đệm chỉ an toàn khi lifecycle.py là nơi duy nhất nạp nó`);
for (const l of found) console.log(l);
if (!found.length) console.log(`kiem-diff: ${changes.length} tệp đổi, đều trong vùng; trần 20 giây không đổi`);
process.exit(found.length || caught !== CASES.length ? 1 : 0);
