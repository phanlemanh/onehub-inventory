#!/usr/bin/env node
// The row's area (E8 of e2e-cho-tieu-diem-va-dung): every file changed since the merge-base with origin/main is one of
// the four test files or under the row's own dossier.
//   node vung.mjs        the check, on `git diff --name-only <merge-base>` (committed and uncommitted changes)
//   node vung.mjs --thu  red direction: lists that hold a file outside the row must be named
import { execFileSync } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const AREA = new Set([
  "tests/e2e/sua-tren-o.spec.ts",
  "tests/e2e/bang-hang-mot-dong-cong-cu.spec.ts",
  "tests/e2e/bang-hang-mot-dong-cong-cu-buoc.ts",
  "tests/e2e-db/dong-hop-xoa.spec.ts",
]);
const DOSSIER = "_acceptance/e2e-cho-tieu-diem-va-dung/";

export function outside(files) {
  return files.filter((f) => !AREA.has(f) && !f.startsWith(DOSSIER));
}

if (process.argv.includes("--thu")) {
  const cases = [
    ["src/x.ts", "outside the row: src/x.ts"],
    ["tests/e2e/dung-yen.ts", "outside the row: tests/e2e/dung-yen.ts"],
    ["tools/e2e_templates/settle.ts", "outside the row: tools/e2e_templates/settle.ts"],
  ];
  let bad = 0;
  for (const [file, want] of cases) {
    const got = outside([...AREA, file]).map((f) => `outside the row: ${f}`);
    const hit = got.includes(want);
    console.log(`${hit ? "named" : "MISSED"} · ${want}`);
    if (!hit) bad++;
  }
  process.exit(bad ? 1 : 0);
}
const base = execFileSync("git", ["merge-base", "HEAD", "origin/main"], { cwd: ROOT, encoding: "utf8" }).trim();
const files = execFileSync("git", ["diff", "--name-only", base], { cwd: ROOT, encoding: "utf8" }).split("\n").filter(Boolean);
const out = outside(files);
console.log(`merge-base ${base.slice(0, 9)} · ${files.length} files changed`);
for (const f of out) console.log(`outside the row: ${f}`);
if (out.length) process.exit(1);
console.log("every changed file is one of the four test files or in the row's dossier");
