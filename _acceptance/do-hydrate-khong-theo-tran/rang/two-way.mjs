// Red sides of diff-guard (AC-4) and escape-row (AC-6), each on a changed copy of the real input.
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const dir = mkdtempSync(path.join(tmpdir(), "do-hydrate-"));
const run = (script, args) => spawnSync("node", [path.join(here, script), ...args], { encoding: "utf8" });
let failed = 0;
const pair = (name, script, whole, broken, want) => {
  const g = run(script, whole);
  const r = run(script, broken);
  const ok = g.status === 0 && r.status !== 0 && r.stdout.includes(want);
  if (!ok) failed++;
  console.log(`two-way: ${name} ${ok ? "green on the whole input, red on the broken copy" : "FAILED"}: ${(r.stdout || "").trim().split("\n")[0]}`);
};

// diff-guard: the real diff, then the same diff with one more removed assertion.
const real = execFileSync("git", ["diff", "--unified=0", "origin/main...HEAD", "--", "tests/"], { encoding: "utf8" });
writeFileSync(path.join(dir, "real.diff"), real);
writeFileSync(
  path.join(dir, "loose.diff"),
  `${real}\ndiff --git a/tests/e2e/screens/sent.spec.ts b/tests/e2e/screens/sent.spec.ts\n--- a/tests/e2e/screens/sent.spec.ts\n+++ b/tests/e2e/screens/sent.spec.ts\n@@ -80 +80,0 @@\n-    await expect(panel(page)).toBeVisible();\n`,
);
pair("diff-guard", "diff-guard.mjs", ["--diff", path.join(dir, "real.diff")], ["--diff", path.join(dir, "loose.diff")], "diff-guard: tests/e2e/screens/sent.spec.ts removes an assertion");

// escape-row: the real ledger, then a copy without the row.
const ledger = readFileSync("design/escapes.md", "utf8");
writeFileSync(path.join(dir, "escapes.md"), ledger);
writeFileSync(path.join(dir, "escapes-cut.md"), ledger.split("\n").filter((l) => !(l.startsWith("| 2026-12-02") && /regionHydrated|vung-da-hydrate/.test(l))).join("\n"));
pair("escape-row", "escape-row.mjs", ["--file", path.join(dir, "escapes.md")], ["--file", path.join(dir, "escapes-cut.md")], "escape-row: no row");

process.exit(failed ? 1 : 0);
