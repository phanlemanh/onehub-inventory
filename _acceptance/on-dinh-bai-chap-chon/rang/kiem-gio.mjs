// E2 (AC-2), E3 (AC-3): a slow case carries its own limit; the shared limit and every other case stay as they were.
// Usage: node kiem-gio.mjs --nhom <b|c> [--base <rev>] [--tep <path>=<copy>]... [--cau-hinh <copy of vitest.config.ts>]
//                          [--so-do <copy of so-do/truoc-c.json>]
// Reads each test file with the TypeScript parser, not as text: every it()/test() call, its name (a string literal, or
// the template text with ${…} kept as written) and its third argument. The cases that must carry their own limit come
// from rang/gio-rieng.json; for group c that list must equal the set the before-measurement names (every case whose
// longest of three runs reached NGUONG_MS), so the list cannot drift from the numbers.
// Exit 0 in bounds; 1 with one pinned line per fault; 2 when a file, a case name or the measurement cannot be read.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = execFileSync("git", ["rev-parse", "--show-toplevel"], { encoding: "utf8" }).trim();
const ts = createRequire(join(root, "package.json"))("typescript");

const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : fallback;
};
const many = (name) => args.flatMap((a, i) => (a === name ? [args[i + 1]] : []));
const nhom = opt("--nhom");
if (nhom !== "b" && nhom !== "c") {
  console.error("kiem-gio: --nhom phải là b hoặc c");
  process.exit(2);
}
const git = (...a) => execFileSync("git", a, { cwd: root, encoding: "utf8", maxBuffer: 64 << 20 });
// Cases outside the list are compared with where this branch last met main (the merge-base with origin/main): main may
// add or change cases, and the branch must not change the limit of any it did not list.
const base = opt("--base", git("merge-base", "HEAD", "origin/main").trim());
const copies = Object.fromEntries(many("--tep").map((p) => p.split("=")));
const SHARED = 20_000;

const list = JSON.parse(readFileSync(join(here, "gio-rieng.json"), "utf8"));
// The limit and the threshold are the owner's answer to Hỏi-1, kept in one place for both groups.
const LIMIT = list.gio_cho_ms;
const NGUONG_MS = list.nguong_ms;
if (!Number.isInteger(LIMIT) || !Number.isInteger(NGUONG_MS)) {
  console.error("kiem-gio: gio-rieng.json thiếu gio_cho_ms hay nguong_ms");
  process.exit(2);
}
const spec = list[nhom];
if (!spec) {
  console.error(`kiem-gio: gio-rieng.json không có nhóm ${nhom}`);
  process.exit(2);
}

/** Every it()/test() call of a source: [{ name, line, limit }] with limit = the third argument's text or null. */
function cases(source, label) {
  const sf = ts.createSourceFile(label, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const out = [];
  const visit = (node) => {
    if (ts.isCallExpression(node) && ts.isIdentifier(node.expression) && ["it", "test"].includes(node.expression.text)) {
      const [first, , third] = node.arguments;
      let name = null;
      if (first && (ts.isStringLiteral(first) || ts.isNoSubstitutionTemplateLiteral(first))) name = first.text;
      else if (first && ts.isTemplateExpression(first)) name = first.getText(sf).slice(1, -1);
      const line = sf.getLineAndCharacterOfPosition(node.getStart(sf)).line + 1;
      if (name !== null) out.push({ name, line, limit: third ? third.getText(sf).replace(/_/g, "") : null });
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);
  return out;
}

const errors = [];
const say = (m) => errors.push(m);

// The shared limit: vitest.config.ts keeps testTimeout at 20 000 ms, as on the base.
const cfgPath = opt("--cau-hinh", join(root, "vitest.config.ts"));
const cfg = readFileSync(cfgPath, "utf8");
const shared = /testTimeout:\s*([\d_]+)/.exec(cfg);
if (!shared) {
  console.error(`kiem-gio: không đọc được testTimeout trong ${cfgPath}`);
  process.exit(2);
}
const sharedNow = Number(shared[1].replace(/_/g, ""));
if (sharedNow !== SHARED) say(`trần chung đổi: ${SHARED} → ${sharedNow} (${cfgPath})`);

// Group c: the list equals the measured set.
if (nhom === "c") {
  const soDo = JSON.parse(readFileSync(opt("--so-do", join(here, "..", "so-do", "truoc-c.json")), "utf8"));
  const measured = new Set();
  for (const [file, byCase] of Object.entries(soDo.ca)) {
    for (const [name, runs] of Object.entries(byCase)) {
      if (runs.length !== 3) {
        console.error(`kiem-gio: số đo của «${name}» có ${runs.length} lượt, cần 3`);
        process.exit(2);
      }
      if (Math.max(...runs) >= NGUONG_MS) measured.add(`${file}|${name}`);
    }
  }
  const listed = new Set(Object.entries(spec).flatMap(([f, names]) => names.map((n) => `${f}|${n}`)));
  for (const k of measured) if (!listed.has(k)) say(`đo chậm mà không có trong danh sách: ${k}`);
  for (const k of listed) if (!measured.has(k)) say(`trong danh sách mà số đo dưới ${NGUONG_MS} ms: ${k}`);
}

let counted = 0;
for (const [file, names] of Object.entries(spec)) {
  const path = copies[file] ?? join(root, file);
  const now = cases(readFileSync(path, "utf8"), path);
  const was = cases(git("show", `${base}:${file}`), `${base}:${file}`);
  const wasByName = new Map(was.map((c) => [c.name, c]));
  for (const want of names) {
    const hits = now.filter((c) => c.name === want);
    if (hits.length !== 1) {
      console.error(`kiem-gio: «${want}» có ${hits.length} ca trong ${file}, cần đúng 1`);
      process.exit(2);
    }
    const [c] = hits;
    if (c.limit !== String(LIMIT)) say(`thiếu giờ riêng: ${path}:${c.line} «${want}» (đối số ba: ${c.limit ?? "không có"})`);
    else counted += 1;
  }
  for (const c of now) {
    if (names.includes(c.name)) continue;
    const old = wasByName.get(c.name);
    const before = old ? old.limit : null;
    if (c.limit !== before) say(`giờ riêng ngoài danh sách: ${path}:${c.line} «${c.name}» (${before ?? "không có"} → ${c.limit ?? "không có"})`);
  }
}

if (errors.length) {
  for (const e of errors) console.error(`kiem-gio: ${e}`);
  process.exit(1);
}
console.log(`kiem-gio: nhóm ${nhom}: ${counted} ca có giờ riêng ${LIMIT} ms, trần chung ${SHARED} ms, ca khác giữ như ${base}`);
