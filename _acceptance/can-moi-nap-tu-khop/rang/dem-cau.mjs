// E6: how many statements more a batch of 200 rows takes than on a copy of the tree with the match of the made units
// taken out, same file and same catalog. The counts come from the cases of the group E6; the limits are the contract's.
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { BREAKS, ROOT, breakTree, copyTree } from "./ban-chep.mjs";

/** Case, statements more at most, units matched on the tree. */
const LIMITS = [
  ["no-low-rise", 5, 0],
  ["all-there", 450, 200],
  ["none-of-the-codes", 650, 0],
];
const scratch = mkdtempSync(join(tmpdir(), "tu-khop-dem-"));
const count = (tree, name) => {
  const out = join(scratch, `${name}.jsonl`);
  execFileSync(
    "npx",
    ["vitest", "run", "-c", "vitest.db.config.ts", "tests/db/can-moi-nap-tu-khop.db.test.ts", "-t", "E6 ·"],
    { cwd: tree, stdio: "inherit", env: { ...process.env, TU_KHOP_OUT: out } },
  );
  const rows = existsSync(out) ? readFileSync(out, "utf8").trim().split("\n").map((l) => JSON.parse(l)) : [];
  return new Map(rows.map((r) => [r.name, r]));
};
const faults = [];
let missing = false;
try {
  const without = copyTree(join(scratch, "tree"));
  breakTree(without, BREAKS.find((b) => b.id === "no-match"));
  const [now, before] = [count(ROOT, "now"), count(without, "before")];
  for (const [name, limit, matched] of LIMITS) {
    const [a, b] = [now.get(name), before.get(name)];
    if (!a || !b) {
      missing = true;
      console.error(`no count of the case ${name}`);
      continue;
    }
    const more = a.statements - b.statements;
    console.log(`${name}: ${b.statements} → ${a.statements}, ${more} more (at most ${limit}); ${a.matched} matched`);
    if (more > limit) faults.push(`a batch takes ${more} statements more: ${name}, at most ${limit}`);
    if (a.matched !== matched) faults.push(`${name}: ${a.matched} units matched, ${matched} wanted`);
    if (b.matched !== 0) faults.push(`${name}: the copy without the match matched ${b.matched}`);
  }
} catch (err) {
  faults.push(`the count did not run: ${err.message}`);
} finally {
  rmSync(scratch, { recursive: true, force: true });
}
if (faults.length > 0) console.error(faults.join("\n"));
process.exit(faults.length > 0 ? 1 : missing ? 3 : 0);
