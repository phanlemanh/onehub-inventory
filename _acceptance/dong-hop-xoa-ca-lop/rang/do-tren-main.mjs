#!/usr/bin/env node
// E7-do of dong-hop-xoa-ca-lop (row 18f, AC-7): the close table, run on the code of the branch point with main. The
// table src/modules/contacts/ui/dong-hop-xoa.test.tsx is copied into a temporary copy of main's src/ and tests/, made
// outside the working tree (git archive, never a checkout), and run there. Every running cell must be RED on main,
// except the cells GIONG_MAIN lists, each with a reason, which must be GREEN there. Prints the counts and the list.
//
// Usage: node _acceptance/dong-hop-xoa-ca-lop/rang/do-tren-main.mjs [--base <commit>]
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, symlinkSync, copyFileSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";

const ROOT = resolve(dirname(new URL(import.meta.url).pathname), "../../..");
const TABLE = "src/modules/contacts/ui/dong-hop-xoa.test.tsx";
/** Cases of the table file that are not cells: the count and the four ways, both pure. */
// Tests of the table file that are not cells: the count, the four ways of closing, the break test (red on main by
// design) and the proof that «đã xoá từ trước» closes the box by itself (18b behaviour, green on main by design).
const NOT_CELLS = [
  /^bảng đóng hộp đủ ô/,
  /^bốn đường đóng/,
  /^a server without GET …\/erase/,
  /^đã xoá từ trước: the box closes by itself/,
];

/** GIONG_MAIN of the table, read from its source: `"<cell>": "<reason>",` lines inside the object. */
export function giongMain(source) {
  const block = /export const GIONG_MAIN[^=]*=\s*\{([\s\S]*?)\}\s*;/.exec(source);
  if (!block) throw new Error("GIONG_MAIN not found in the table");
  return Object.fromEntries(
    [...block[1].matchAll(/^\s*"([^"]+)":\s*\n?\s*"([^"]*)",?$/gm)].map((m) => [m[1], m[2]]),
  );
}

/** The verdict over the cells' results on main: what is wrong, in pinned words; empty when the table measures. */
export function judge(results, same) {
  const wrong = [];
  for (const [cell, why] of Object.entries(same))
    if (why.trim() === "") wrong.push(`GIONG_MAIN cell without a reason: ${cell}`);
  const cells = results.filter((r) => !NOT_CELLS.some((re) => re.test(r.title)));
  const known = new Set(cells.map((r) => r.title));
  for (const cell of Object.keys(same))
    if (!known.has(cell)) wrong.push(`GIONG_MAIN names no cell that ran: ${cell}`);
  for (const r of cells) {
    if (r.status === "passed" && !(r.title in same)) wrong.push(`green on main without a reason: ${r.title}`);
    if (r.status !== "passed" && r.title in same) wrong.push(`listed in GIONG_MAIN but red on main: ${r.title}`);
  }
  const red = cells.filter((r) => r.status !== "passed");
  if (cells.length > 0 && red.length === 0) wrong.push("table green on main: measures nothing");
  if (!red.some((r) => / · mất · đã xoá · hết người · /.test(r.title)))
    wrong.push("the root family «… · mất · đã xoá · hết người · …» is not red on main");
  return { cells, red, wrong };
}

function main() {
  const at = process.argv.indexOf("--base");
  const base =
    at > 0
      ? process.argv[at + 1]
      : execFileSync("git", ["-C", ROOT, "merge-base", "HEAD", "origin/main"], { encoding: "utf8" }).trim();
  const tmp = mkdtempSync(join(tmpdir(), "dhx-main-"));
  try {
    const archive = spawnSync(
      "bash",
      ["-c", 'git -C "$1" archive "$2" src tests vitest.config.ts tsconfig.json package.json | tar -x -C "$3"', "-", ROOT, base, tmp],
      { stdio: "inherit" },
    );
    if (archive.status !== 0) throw new Error(`git archive of ${base} failed`);
    mkdirSync(dirname(join(tmp, TABLE)), { recursive: true });
    copyFileSync(join(ROOT, TABLE), join(tmp, TABLE));
    symlinkSync(join(ROOT, "node_modules"), join(tmp, "node_modules"));
    const out = join(tmp, "results.json");
    spawnSync(
      join(ROOT, "node_modules/.bin/vitest"),
      ["run", TABLE, "--coverage.enabled=false", "--reporter=json", `--outputFile=${out}`],
      { cwd: tmp, stdio: ["ignore", "ignore", "inherit"] },
    );
    const json = JSON.parse(readFileSync(out, "utf8"));
    const results = json.testResults.flatMap((f) => f.assertionResults);
    const same = giongMain(readFileSync(join(ROOT, TABLE), "utf8"));
    const { cells, red, wrong } = judge(results, same);
    console.log(`do-tren-main: điểm rẽ ${base}`);
    console.log(`do-tren-main: ${red.length} ô đỏ / ${cells.length} ô chạy · ${Object.keys(same).length} ô GIONG_MAIN`);
    for (const [cell, why] of Object.entries(same)) console.log(`  GIONG_MAIN · ${cell} — ${why}`);
    for (const w of wrong) console.log(`DO ${w}`);
    process.exitCode = wrong.length === 0 && cells.length > 0 ? 0 : 1;
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
}

if (import.meta.url === `file://${process.argv[1]}`) main();
