#!/usr/bin/env node
// The row's area (E8 of e2e-cho-tieu-diem-va-dung): every file changed since the merge-base with origin/main is one of
// the four test files or under the row's own dossier. One more file may change, by two numbers only (AC-8): the table of
// hand-written waits names two lines of bang-hang-mot-dong-cong-cu.spec.ts that this row moved. The whole file must be the
// merge-base's text with those two numbers replaced, so any other change to it is named.
//   node vung.mjs        the check, on `git diff --name-only <merge-base>` (committed and uncommitted changes)
//   node vung.mjs --thu  red direction: lists that hold a file outside the row must be named
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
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
const TABLE = "tools/e2e_templates/e2e-templates.test.ts";
const SPEC = '"tests/e2e/bang-hang-mot-dong-cong-cu.spec.ts",';
const MOVED = [
  [`  [${SPEC} 570, ");"],\n`, `  [${SPEC} 571, ");"],\n`],
  [`    ${SPEC}\n    909,\n`, `    ${SPEC}\n    908,\n`],
];

export function outside(files) {
  return files.filter((f) => !AREA.has(f) && f !== TABLE && !f.startsWith(DOSSIER));
}

/** Whether the table differs from the merge-base's by the two moved numbers and nothing else. */
export function onlyMoved(before, after) {
  if (MOVED.some(([old]) => before.split(old).length !== 2)) return false;
  return MOVED.reduce((text, [old, moved]) => text.replace(old, () => moved), before) === after;
}
const git = (...args) =>
  execFileSync("git", args, { cwd: ROOT, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });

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
  // The table: the two numbers pass, and each of these copies is refused.
  const before = `head\n${MOVED[0][0]}  [\n${MOVED[1][0]}  ],\n  ["tests/e2e/x.spec.ts", 909, "x"],\ntail\n`;
  const after = MOVED.reduce((text, [old, moved]) => text.replace(old, () => moved), before);
  const copies = [
    ["the two numbers moved", after, true],
    ["only the first number moved", before.replace(...MOVED[0]), false],
    ["another number for the same row", after.replace("571", "572"), false],
    ["the number of another row", after.replace('x.spec.ts", 909', 'x.spec.ts", 908'), false],
    ["a row taken out", after.replace('  ["tests/e2e/x.spec.ts", 909, "x"],\n', ""), false],
    ["the statement of a moved row", after.replace('571, ");"', '571, "}"'), false],
    ["a line of the guard changed", after.replace("tail", "it.skip"), false],
  ];
  for (const [name, text, want] of copies) {
    const hit = onlyMoved(before, text) === want;
    console.log(`${hit ? (want ? "passed" : "refused") : "MISSED"} · the table · ${name}`);
    if (!hit) bad++;
  }
  process.exit(bad ? 1 : 0);
}
const base = git("merge-base", "HEAD", "origin/main").trim();
const files = git("diff", "--name-only", base).split("\n").filter(Boolean);
const out = outside(files);
if (
  files.includes(TABLE) &&
  !onlyMoved(git("show", `${base}:${TABLE}`), readFileSync(resolve(ROOT, TABLE), "utf8"))
)
  out.push(`${TABLE} (more than the two moved line numbers)`);
console.log(`merge-base ${base.slice(0, 9)} · ${files.length} files changed`);
for (const f of out) console.log(`outside the row: ${f}`);
if (out.length) process.exit(1);
console.log("every changed file is one of the four test files, the two moved line numbers, or in the row's dossier");
