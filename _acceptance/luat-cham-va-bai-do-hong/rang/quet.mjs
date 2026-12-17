#!/usr/bin/env node
// Lệnh quét cả lớp của hồ sơ luat-cham-va-bai-do-hong (AC-3). Tự tìm, không đọc bang-lop.tsv để biết tìm gì.
//   C1 thước điểm-rẽ-nhánh: phép máy của hồ sơ đã ký mà lệnh, hay mã của tệp rang/ nó gọi, dùng tham chiếu sống
//      (nhánh chính, điểm rẽ, @{u}, «…HEAD»): kết quả đổi khi nhánh đã gộp hay nhánh chính đi tiếp.
//   C2 bài đọc kho đang sống: mã của tệp rang/ mà phép máy gọi liệt kê tệp của cây đang chạy (git ls-files, đọc thư mục
//      _acceptance) — kết quả đổi khi kho thêm hay bớt tệp.
//   C5 mặc định rơi sang dãy khác: biến dãy CSDL (DB_LANE, DB_PORT) có giá trị mặc định trong mã bài kiểm, công cụ, rang/.
// Chỉ đọc mã (bỏ dòng chú thích). In JSON: [{lop, ho_so, phep, tep, dong, chu}] — mỗi chỗ một phần tử.
//   node …/quet.mjs [--root <kho>] [--lop C1,C2,C5]
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const HERE = dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);
const ROOT = argv.includes("--root") ? argv[argv.indexOf("--root") + 1] : join(HERE, "..", "..", "..");
const LOP = new Set((argv.includes("--lop") ? argv[argv.indexOf("--lop") + 1] : "C1,C2,C5").split(","));
const SELF = "luat-cham-va-bai-do-hong";

// The kit's own YAML reader: the same one the gate uses.
function kit() {
  const r = process.env.CLAUDE_PLUGIN_ROOT || execFileSync("node", [join(ROOT, "tools", "kit-root.mjs")], { encoding: "utf8" }).trim();
  if (!r || !existsSync(join(r, "lib", "eval-yaml.cjs"))) {
    console.log("quet: không chạy được — không có kit");
    process.exit(2);
  }
  return require(join(r, "lib", "eval-yaml.cjs"));
}
const Y = kit();
const files = execFileSync("git", ["ls-files", "-z"], { cwd: ROOT, encoding: "utf8", maxBuffer: 1 << 30 }).split("\0").filter(Boolean);
const tracked = new Set(files);
const read = (f) => readFileSync(join(ROOT, f), "utf8");
/** Code lines only: a line that is a comment (//, #, *) is not code; a trailing «// …» is cut. */
const code = (txt) =>
  txt.split("\n").map((l, i) => ({ i: i + 1, l: /^\s*(\/\/|#|\*|\/\*)/.test(l) ? "" : l.replace(/\s\/\/\s.*$/, "") }));

export const SONG = [/origin\/main/, /merge-base/, /@\{u\}/, /\.\.\.?HEAD\b/];
export const SONG_CMD = [/--base\s+origin\/main/, ...SONG];
export const DOC_CAY = [/git\s+ls-files/, /["']ls-files["']/, /readdirSync\([^)]*_acceptance/];
export const LANE_MAKE = /^\s*(DB_LANE|DB_PORT)\s*\?=/;
export const LANE = /\b(DB_LANE|DB_PORT)\b[^\n]{0,60}?(\?\?|\|\||:-)\s*["'`]?[\w]/;

const status = (s) => (/^status:\s*(\S+)/m.exec(tracked.has(`_acceptance/${s}/contract.md`) ? read(`_acceptance/${s}/contract.md`) : "") || [])[1] || "";
const signed = (s) => ["signed-off", "machine-cleared"].includes(status(s));

/** rang/ files an eval reaches: named in its cmd, plus rang/ files of the same record named inside those (one hop). */
function reach(s, cmd) {
  const direct = (cmd.match(new RegExp(`_acceptance/${s}/rang/[\\w./-]+`, "g")) || []).filter((f) => tracked.has(f));
  const all = new Set(direct);
  for (const f of direct) {
    const t = read(f);
    for (const g of files) if (g.startsWith(`_acceptance/${s}/rang/`) && g !== f && t.includes(g.split("/").pop())) all.add(g);
  }
  return [...all];
}

const out = [];
const slugs = [...new Set(files.filter((f) => /^_acceptance\/[^/]+\/evals\.yaml$/.test(f)).map((f) => f.split("/")[1]))].sort();
for (const s of slugs) {
  if (s === SELF || !signed(s)) continue;
  const evs = Y.parseEvals(read(`_acceptance/${s}/evals.yaml`), ["executor", "status", "cmd"]);
  for (const e of evs) {
    if (!["test", "script"].includes(String(e.executor).trim()) || String(e.status).trim() === "not-run") continue;
    const cmd = String(e.cmd || "");
    if (LOP.has("C1")) for (const re of SONG_CMD) if (re.test(cmd)) out.push({ lop: "C1", ho_so: s, phep: e.id, tep: "evals.yaml", dong: 0, chu: cmd.slice(0, 160) });
    for (const f of reach(s, cmd)) {
      for (const { i, l } of code(read(f))) {
        if (!l) continue;
        if (LOP.has("C1") && SONG.some((re) => re.test(l))) out.push({ lop: "C1", ho_so: s, phep: e.id, tep: f, dong: i, chu: l.trim().slice(0, 160) });
        if (LOP.has("C2") && DOC_CAY.some((re) => re.test(l))) out.push({ lop: "C2", ho_so: s, phep: e.id, tep: f, dong: i, chu: l.trim().slice(0, 160) });
      }
    }
  }
}
if (LOP.has("C5")) {
  for (const f of files) {
    // Root configs (playwright.db.config.ts) and make files too: the first table missed the config (added 29/11).
    const make = /^(Makefile|mk\/.*\.mk)$/.test(f);
    if (!make && !/^((tests|tools|db\/scripts|_acceptance\/[^/]+\/rang)\/.*\.(ts|tsx|js|mjs|cjs|sh|py)|[^/]+\.config\.(ts|mjs|js))$/.test(f)) continue;
    if (f.startsWith(`_acceptance/${SELF}/`)) continue;
    for (const { i, l } of code(read(f))) if (l && (make ? LANE_MAKE : LANE).test(l)) out.push({ lop: "C5", ho_so: f.startsWith("_acceptance/") ? f.split("/")[1] : "", phep: "", tep: f, dong: i, chu: l.trim().slice(0, 160) });
  }
}
console.log(JSON.stringify(out, null, 1));
