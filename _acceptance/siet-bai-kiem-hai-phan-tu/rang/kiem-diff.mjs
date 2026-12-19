#!/usr/bin/env node
// The diff guard of siet-bai-kiem-hai-phan-tu (E7, plan Task 5): the row tightens tests without loosening any.
//   node kiem-diff.mjs            check the working tree against the merge-base with origin/main
//   node kiem-diff.mjs --tu-thu   the red direction: eleven breaks, each on a throwaway copy, each must be named
// Exit: 0 when the diff keeps every expectation and interval, 1 otherwise (each fault printed with its file and line).
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "../../..");
const LIST = "_acceptance/siet-bai-kiem-hai-phan-tu/rang/dong-duoc-sua.txt";
// What the row does not count as a test change: its own record, its plan and the wiki.
const OUT_OF_SCOPE = [/^_acceptance\//, /^docs\//, /^wiki\//];
const FROZEN = [/^src\//, /^playwright(\.db)?\.config\.ts$/];
// A declared line may carry none of these: an expectation, a time limit or a measured span.
const NOT_DECLARABLE = /\bexpect\b|timeout|Timeout|runFor|waitForTimeout|_MS\b|\b\d{3,}\b|\b\d+_\d{3}\b/;
const NEW_LOOSENING = [
  [/\.first\(\)/, ".first()"],
  [/\.skip\(|\btest\.skip\b|\bskip:/, "skip"],
  [/\bfixme\b/, "fixme"],
  [/\bretries\b/, "retries"],
];
const WAIT = /\bwaitFor\w*\(|\bblocksGone\(|\bpageReady\(|\bpageShown\(|\bopenTab\(|\btoBeVisible\(|\btoHaveText\(/;

// The limit each shared wait carries in its own definition, printed beside every new call of it.
const HELPER_LIMIT = {
  blocksGone: "SWAP_LIMIT_MS = 5 000 ms (tools/e2e_templates/settle.ts)",
  openTab: "TAB_LIMIT_MS = 5 000 ms (tests/e2e/photo-tab.ts)",
  pageShown: "pageReady 20 000 ms (tests/e2e/sua-trang.ts), rồi hạn mặc định của expect",
  pageReady: "20 000 ms (tests/e2e/sua-trang.ts)",
};

const git = (cwd, ...a) => execFileSync("git", a, { cwd, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });

/** Parses `git diff -U0` into removed and added lines, each with its file and line number. */
export function parseDiff(text) {
  const removed = [];
  const added = [];
  let file = null;
  let oldLine = 0;
  let newLine = 0;
  for (const line of text.split("\n")) {
    if (line.startsWith("diff --git ")) file = line.split(" b/")[1] ?? null;
    else if (line.startsWith("--- ") || line.startsWith("+++ ")) continue;
    else if (line.startsWith("@@")) {
      const m = /@@ -(\d+)(?:,\d+)? \+(\d+)/.exec(line);
      oldLine = Number(m?.[1] ?? 0);
      newLine = Number(m?.[2] ?? 0);
    } else if (line.startsWith("-") && file) removed.push({ file, line: oldLine++, text: line.slice(1) });
    else if (line.startsWith("+") && file) added.push({ file, line: newLine++, text: line.slice(1) });
  }
  return { removed, added };
}

/** Reads the declared list: `<file>\t<old line>` per line, `#` comments skipped. */
function readList(root) {
  const path = join(root, LIST);
  if (!existsSync(path)) return [];
  return readFileSync(path, "utf8")
    .split("\n")
    .filter((l) => l.trim() && !l.startsWith("#"))
    .map((l) => {
      const [file, ...rest] = l.split("\t");
      return { file, text: rest.join("\t").trim(), raw: l };
    });
}

/** Every fault of the working tree at `root` against `base`, one string each naming file and line. */
export function check(root, base) {
  const faults = [];
  const files = git(root, "diff", "--name-only", base).split("\n").filter(Boolean);
  for (const f of files) if (FROZEN.some((r) => r.test(f))) faults.push(`${f}: tệp không được đổi (src/ hay cấu hình Playwright)`);
  const { removed, added } = parseDiff(git(root, "diff", "-U0", base));
  const list = readList(root);
  console.log(`danh sách khai sẵn (${list.length} dòng, nguyên văn):`);
  for (const d of list) console.log(`  ${d.raw}`);
  for (const d of list)
    // An import names constants; it carries no limit of its own.
    if (!/^import\b/.test(d.text) && NOT_DECLARABLE.test(d.text)) faults.push(`${LIST}: dòng khai mang expect, thời hạn hay khoảng đo: ${d.raw}`);
  const left = new Map();
  for (const d of list) left.set(`${d.file}\t${d.text}`, (left.get(`${d.file}\t${d.text}`) ?? 0) + 1);
  for (const r of removed) {
    if (OUT_OF_SCOPE.some((x) => x.test(r.file)) || !r.text.trim()) continue;
    const key = `${r.file}\t${r.text.trim()}`;
    const n = left.get(key) ?? 0;
    if (n > 0) left.set(key, n - 1);
    else faults.push(`${r.file}:${r.line}: dòng bị bỏ hay sửa mà không khai: ${r.text.trim()}`);
  }
  for (const a of added) {
    if (OUT_OF_SCOPE.some((x) => x.test(a.file)) || a.file.endsWith("kiem-diff.mjs")) continue;
    for (const [re, name] of NEW_LOOSENING)
      if (re.test(a.text)) faults.push(`${a.file}:${a.line}: ${name} mới: ${a.text.trim()}`);
    if (WAIT.test(a.text)) {
      const limit =
        /timeout:\s*([\w_]+)/.exec(a.text)?.[1] ??
        Object.entries(HELPER_LIMIT).find(([fn]) => a.text.includes(`${fn}(`))?.[1] ??
        "mặc định của Playwright";
      console.log(`chờ mới: ${a.file}:${a.line} · hạn: ${limit} · ${a.text.trim()}`);
    }
  }
  return faults;
}

function report(faults) {
  for (const f of faults) console.log(`KHÔNG đạt: ${f}`);
  if (faults.length === 0) console.log("đạt: diff giữ mọi điều các bài đang kiểm");
  return faults.length === 0 ? 0 : 1;
}

/** The eleven breaks of E7's red direction: [name, file, old text, new text, the text the fault must quote]. */
const BREAKS = [
  ["bỏ một expect", "tests/e2e/frame.spec.ts", '    await expect(page.locator("h1")).toHaveText("Bản mẫu khung", { timeout: 10_000 });\n', "", "toHaveText(\"Bản mẫu khung\""],
  ["đổi giá trị mong đợi", "tests/e2e/frame.spec.ts", 'toHaveText("Bản mẫu khung", { timeout: 10_000 })', 'toHaveText("Bản mẫu", { timeout: 10_000 })', "toHaveText(\"Bản mẫu khung\""],
  ["đổi timeout 10_000 thành 20_000", "tests/e2e/frame.spec.ts", '"Bản mẫu khung", { timeout: 10_000 }', '"Bản mẫu khung", { timeout: 20_000 }', "timeout: 10_000"],
  ["đổi runFor(500) thành runFor(2000)", "tests/e2e/grid.spec.ts", "await page.clock.runFor(500);", "await page.clock.runFor(2000);", "runFor(500)"],
  ["đổi runFor(600)", "tests/e2e/grid.spec.ts", "await page.clock.runFor(600);", "await page.clock.runFor(900);", "runFor(600)"],
  ["bỏ một expect và khai nó", "tests/e2e/frame.spec.ts", '    await expect(page.locator("h1")).toHaveText("Bản mẫu khung", { timeout: 10_000 });\n', "", "dòng khai mang expect, thời hạn hay khoảng đo: tests/e2e/frame.spec.ts\tawait expect(page.locator(\"h1\"))", { khai: 'tests/e2e/frame.spec.ts\tawait expect(page.locator("h1")).toHaveText("Bản mẫu khung", { timeout: 10_000 });' }],
  ["thêm .first()", "tests/e2e/frame.spec.ts", 'await expect(page.locator("h1")).toHaveText("Bản mẫu khung", { timeout: 10_000 });', 'await expect(page.locator("h1")).toHaveText("Bản mẫu khung", { timeout: 10_000 });\n    await page.locator("h1").first().click();', ".first() mới"],
  ["thêm skip", "tests/e2e/frame.spec.ts", 'test.describe("frame", () => {', 'test.describe("frame", () => {\n  test.skip(true, "tạm");', "skip mới"],
  ["thêm fixme", "tests/e2e/frame.spec.ts", 'test.describe("frame", () => {', 'test.describe("frame", () => {\n  test.fixme();', "fixme mới"],
  ["thêm retries", "tests/e2e/frame.spec.ts", 'test.describe("frame", () => {', 'test.describe("frame", () => {\n  test.describe.configure({ retries: 2 });', "retries mới"],
  ["đổi một tệp src/", "src/app/(app)/proto/[slug]/page.tsx", "const SLOW_MS = 4000;", "const SLOW_MS = 4001;", "src/app/(app)/proto/[slug]/page.tsx"],
];

function tuThu(base) {
  const home = join(ROOT, ".acceptance-runs", "siet-bai-kiem-hai-phan-tu");
  mkdirSync(home, { recursive: true });
  const copy = join(home, `kiem-diff-${process.pid}`);
  git(ROOT, "worktree", "add", "--detach", copy, "HEAD");
  let fail = 0;
  try {
    for (const [name, file, old, neu, quote, opts] of BREAKS) {
      git(copy, "checkout", "--", ".");
      const path = join(copy, file);
      const text = readFileSync(path, "utf8");
      if (text.split(old).length - 1 < 1) {
        console.log(`KHÔNG đạt: ca «${name}» không đặt được — không thấy chỗ sửa trong ${file}`);
        fail = 1;
        continue;
      }
      writeFileSync(path, text.replace(old, neu));
      if (opts?.khai) writeFileSync(join(copy, LIST), `${readFileSync(join(copy, LIST), "utf8")}${opts.khai}\n`);
      const log = console.log;
      console.log = () => {};
      const faults = check(copy, base);
      console.log = log;
      const hit = faults.find((f) => f.includes(quote));
      if (hit) console.log(`đạt: ca «${name}» đỏ — ${hit}`);
      else {
        console.log(`KHÔNG đạt: ca «${name}» ${faults.length ? `đỏ mà không nêu «${quote}»: ${faults.join(" | ")}` : "xanh — bộ gác không bắt"}`);
        fail = 1;
      }
    }
  } finally {
    git(ROOT, "worktree", "remove", "--force", copy);
  }
  return fail;
}

function main() {
  git(ROOT, "fetch", "--quiet", "origin", "main");
  // The breaks only need a base to diff against; the real check also needs the branch to hold the latest main.
  if (process.argv.includes("--tu-thu")) return tuThu(git(ROOT, "merge-base", "HEAD", "origin/main").trim());
  try {
    git(ROOT, "merge-base", "--is-ancestor", "origin/main", "HEAD");
  } catch {
    console.log("KHÔNG đạt: nhánh chưa gộp main mới nhất");
    return 1;
  }
  return report(check(ROOT, git(ROOT, "merge-base", "HEAD", "origin/main").trim()));
}

process.exitCode = main();
