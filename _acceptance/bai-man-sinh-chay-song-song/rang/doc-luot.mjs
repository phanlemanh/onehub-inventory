// Usage: node doc-luot.mjs <tap|gio|cham> [--dir <so-do>] [--list <file>] [--root <checkout>]
// tap (E3): the four runs hold the same tests with the same results, and exactly the tests of `--list <file>`.
// gio (E4): the slips are of a quiet Studio, of one commit, in order, and each new run took at most 24 minutes.
// cham (E5): the slowed copy is green in the three new runs, with no retry. Exit 1 with one «KHÔNG đạt: …» line per fault.
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { isSlowed, readList, readLog, readText } from "./nhat-ky.mjs";
import { LEDGER, readRuns, STUDIO } from "./phieu.mjs";

const LIMIT_S = 1440;
const MAX_LOAD = 7;
const MIN_TESTS = 5000;
// Longest gap inside a series: the quiet wait of bam-gio.mjs (15 minutes) and a little for its own steps.
const MAX_GAP_S = 17 * 60;
const arg = (n) => (process.argv.includes(n) ? process.argv[process.argv.indexOf(n) + 1] : undefined);
const what = process.argv[2];
const root = arg("--root") ?? process.cwd();
const dir = arg("--dir") ?? join(dirname(fileURLToPath(import.meta.url)), "../so-do");
const git = (cwd, ...a) => execFileSync("git", ["-c", "color.ui=false", ...a], { cwd, encoding: "utf8", maxBuffer: 64 << 20 }).trim();
const bad = [];
const SUITE = "tools/e2e_templates/suite.ts";
const CONFIG = "playwright.config.ts";

const { runs, earlier, problems } = readRuns(dir);
bad.push(...problems);
const logs = runs.map((r) => ({ run: r, ...readLog(readText(r.log)) }));
for (const l of logs) bad.push(...l.problems.map((p) => `lượt ${l.run.stt}: ${p}`));
const [old, ...fresh] = logs;

if (what === "tap" && old) {
  const { names: list, count } = readList(readFileSync(arg("--list"), "utf8"));
  if (list.size !== count) bad.push(`danh sách của commit có tên trùng: ${count} dòng, ${list.size} tên`);
  if (list.size < MIN_TESTS) bad.push(`danh sách của commit chỉ có ${list.size} bài`);
  for (const l of logs) {
    const name = `lượt ${l.run.stt}`;
    for (const t of list) if (!l.tests.has(t)) bad.push(`${name}: thiếu so với danh sách của commit: ${t}`);
    for (const t of l.tests.keys()) if (!list.has(t)) bad.push(`${name}: bài lạ so với danh sách của commit: ${t}`);
    for (const [t, r] of old.tests) if (l.tests.has(t) && l.tests.get(t) !== r) bad.push(`${name}: đổi kết quả ${r} → ${l.tests.get(t)}: ${t}`);
  }
  if (!bad.length) console.log(`tap: ${logs.length} lượt, ${list.size} bài mỗi lượt, 0 lệch, bằng danh sách của commit`);
}

if (what === "gio") {
  // The ledger may only grow: every commit that touched it added lines and took none away.
  const history = git(dir, "log", "--no-renames", "--diff-merges=off", "--format=@%H", "--numstat", "--", LEDGER).split("\n").filter((l) => /^\d/.test(l));
  if (history.length === 0) bad.push("sổ lượt chưa nằm trong git");
  if (history.some((l) => l.split("\t")[1] !== "0") || git(dir, "status", "--porcelain", "--", ".")) bad.push("sổ lượt bị sửa: có dòng bị bỏ hay thay, hoặc có tệp chưa commit");
}

if (what === "gio" && old) {
  const base = arg("--base");
  const commit = old.run.commit;
  try {
    git(root, "merge-base", "--is-ancestor", commit, "HEAD");
  } catch {
    bad.push(`phiếu của bản khác: commit ${commit} không phải tổ tiên của HEAD`);
  }
  const now = { suite: git(root, "rev-parse", `HEAD:${SUITE}`), config: git(root, "rev-parse", `HEAD:${CONFIG}`), old: git(root, "rev-parse", `${base}:${SUITE}`) };
  const tree = git(root, "rev-parse", `${commit}^{tree}`);
  // An earlier series is printed, and one that failed on the same code (comments aside) is never replaced by a later one.
  const code = (blob) => git(root, "cat-file", "blob", blob).split("\n").map((l) => l.trim()).filter((l) => l && !l.startsWith("//")).join("\n");
  for (const r of earlier) {
    console.log(`gio: loạt ${r.loat} trước đó, lượt ${r.stt} (cách ${r.ban === "cu" ? "cũ" : "mới"}): ${r.giay ?? "?"} giây, thoát ${r.ma}; đo lại vì: ${r.vi_sao}`);
    const failed = typeof r.ma === "number" && (r.ma !== 0 || (r.ban === "moi" && r.giay > LIMIT_S));
    if (failed && code(r.suite_moi) === code(now.suite)) bad.push(`đo lại cùng một bản: lượt ${r.stt} đã hỏng ở đúng mã này`);
  }
  let end = 0;
  for (const { run: r, minutes } of logs) {
    const n = `lượt ${r.stt}`;
    if (r.may !== STUDIO || r.nhan !== 14) bad.push(`${n}: không phải Studio 14 nhân`);
    if (r.commit !== commit) bad.push(`${n}: phiếu của bản khác: ${r.commit}`);
    if (r.suite !== (r.ban === "cu" ? now.old : now.suite) || r.config !== now.config) bad.push(`${n}: phiếu của bản khác: băm của suite.ts hay playwright.config.ts`);
    if (r.cay_ban.join() !== (r.ban === "cu" ? SUITE : "")) bad.push(`${n}: cây không sạch: ${r.cay_ban.join(", ")}`);
    if (!(r.tai_truoc <= MAX_LOAD) || r.khac.length) bad.push(`${n}: máy không yên: tải ${r.tai_truoc}, ${r.khac.length} tiến trình kiểm khác`);
    if (r.ma !== 0) bad.push(`${n}: thoát ${r.ma}`);
    if (Date.parse(r.bat_dau) < end) bad.push(`${n}: chồng lên lượt trước`);
    if (end && Date.parse(r.bat_dau) - end > MAX_GAP_S * 1000) bad.push(`${n}: không liền lượt trước`);
    if (r.cay !== tree) bad.push(`${n}: phiếu của bản khác: băm cây ${r.cay}`);
    end = Date.parse(r.ket_thuc);
    if (Math.abs((end - Date.parse(r.bat_dau)) / 1000 - r.giay) > 2) bad.push(`${n}: số giây không khớp giờ bắt đầu và kết thúc`);
    if (minutes === null || r.giay < minutes * 60 - 4) bad.push(`${n}: bấm ${r.giay} giây, ít hơn ${minutes} phút Playwright tự in`);
    if (r.ban === "moi" && r.giay > LIMIT_S) bad.push(`${n}: vượt 24 phút: ${r.giay} giây`);
  }
  const mmss = (s) => `${Math.floor(s / 60)} phút ${String(s % 60).padStart(2, "0")} giây`;
  for (const { run: r } of logs) console.log(`gio: lượt ${r.stt} (cách ${r.ban === "cu" ? "cũ" : "mới"}): ${r.giay} giây = ${mmss(r.giay)} · tải trước ${r.tai_truoc}`);
  // For information only: the run inside a grading round shares the machine with `make check`.
  const long = join(root, ".acceptance-runs/bai-man-sinh-chay-song-song/s4-lenh-dai");
  for (const f of existsSync(long) ? readdirSync(long).filter((x) => x.endsWith(".log")) : []) {
    const l = readLog(readFileSync(join(long, f), "utf8"));
    if (l.tests.size >= MIN_TESTS && l.minutes) console.log(`gio: để biết, make e2e trong lượt chấm ${f}: ${l.minutes} phút`);
  }
}

if (what === "cham" && old) {
  const slowed = (l) => [...l.tests].filter(([t]) => isSlowed(t));
  const ran = (l) => slowed(l).filter(([, r]) => r !== "bỏ qua").length;
  if (ran(old) <= 100) bad.push(`lượt cũ chỉ có ${ran(old)} bài hãm CPU`);
  fresh.forEach((l, i) => {
    const n = `lượt ${l.run.stt}`;
    for (const [t, r] of l.tests) if (r === "đỏ") bad.push(`${n}: bài đỏ: ${t}`);
    if (l.retries || l.sum.flaky) bad.push(`${n}: có thử lại`);
    if (l.sum.failed || l.sum["did not run"] || l.sum.interrupted || l.run.ma !== 0) bad.push(`${n}: có bài đỏ, dở dang hay không chạy`);
    if (ran(l) !== ran(old)) bad.push(`${n}: ${ran(l)} bài hãm CPU, cách cũ ${ran(old)}`);
    if (!bad.length) console.log(`cham: lượt mới ${i + 1}: ${ran(l)} xanh, 0 đỏ, 0 thử lại`);
  });
}

if (!["tap", "gio", "cham"].includes(what)) bad.push(`không có phép đọc «${what}»`);
for (const b of bad.slice(0, 40)) console.error(`KHÔNG đạt: ${b}`);
process.exit(bad.length ? 1 : 0);
