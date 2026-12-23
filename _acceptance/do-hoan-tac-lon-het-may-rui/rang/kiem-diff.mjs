// E6 (AC-6): the row changes only migration 071, the undo test (added lines only), its own record and wiki pages.
// Usage: node kiem-diff.mjs --base <sha> [--root <checkout>]
// Compares the checkout with the base through git, untracked files included. Of another record only the two files a
// re-pin writes may change. Exit 0 in bounds; 1 with one «ngoài phép: …» line per fault; an empty diff is a fault.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const arg = (name) => (process.argv.includes(name) ? process.argv[process.argv.indexOf(name) + 1] : undefined);
const cwd = arg("--root") ?? process.cwd();
const base = arg("--base");
if (!base) throw new Error("thiếu --base");
// Colours, an external diff tool or rename detection set on the machine must not change what is read.
const git = (...a) => execFileSync("git", ["-c", "color.ui=false", "-c", "core.quotepath=false", ...a], { cwd, encoding: "utf8", maxBuffer: 64 << 20 });

const MIGRATION = "db/migrations/071_chi_muc_can_cho_cua_tin.sql";
const TEST = "tests/db/hoan-tac-lan-nhap-lon.db.test.ts";
const ALLOWED = [/^_acceptance\/do-hoan-tac-lon-het-may-rui\//, /^_acceptance\/[^/]+\/(run-log\.jsonl|evidence-report\.md)$/, /^wiki\//];
const caseNames = (text) => [...text.matchAll(/\bit\(\s*"([^"]+)"/g)].map((m) => m[1]);

const changed = git("diff", "--no-ext-diff", "--no-renames", "--name-status", base, "--")
  .split("\n")
  .filter(Boolean)
  .map((l) => l.split("\t"));
for (const f of git("ls-files", "--others", "--exclude-standard").split("\n")) if (f) changed.push(["A", f]);
const kind = new Map(changed.map(([k, f]) => [f, k]));
const errors = [];
if (kind.size === 0) errors.push("không tệp nào đổi");
for (const f of kind.keys()) if (f !== MIGRATION && f !== TEST && !ALLOWED.some((r) => r.test(f))) errors.push(`${f}: tệp ngoài danh sách`);
if (kind.get(MIGRATION) !== "A") errors.push(`${MIGRATION}: không phải tệp mới`);
if (kind.get(TEST) !== "M") errors.push(`${TEST}: không đổi, hay bị dời, bị xoá`);
else {
  const removed = Number(git("diff", "--no-ext-diff", "--no-renames", "--numstat", base, "--", TEST).split("\t")[1]);
  if (removed !== 0) errors.push(`${TEST}: ${removed} dòng bị bỏ hay sửa`);
  const now = readFileSync(join(cwd, TEST), "utf8");
  const before = caseNames(git("show", `${base}:${TEST}`));
  if (before.length === 0) errors.push(`${TEST}: không đọc được tên ca ở gốc`);
  for (const name of before) if (!caseNames(now).includes(name)) errors.push(`${TEST}: mất ca «${name}»`);
  const off = /\b(?:it|describe|test)\.(?:skip|only|todo|skipIf|runIf|fails)\b/.exec(now);
  if (off) errors.push(`${TEST}: có «${off[0]}»`);
}
if (errors.length) {
  for (const e of errors) console.error(`kiem-diff: ngoài phép: ${e}`);
  process.exit(1);
}
console.log(`kiem-diff: ${kind.size} tệp đổi so với ${base.slice(0, 9)}, đều trong phép; bài đo chỉ thêm dòng`);
