// AC-6: design/escapes.md has exactly one row of 2026-12-02 for this escape: Mac green at grading, Linux CI red after merge.
// Usage: node escape-row.mjs [--file <path>]
import { readFileSync } from "node:fs";

const at = process.argv.indexOf("--file");
const text = readFileSync(at > -1 ? process.argv[at + 1] : "design/escapes.md", "utf8");
const rows = text.split("\n").filter((l) => l.startsWith("| 2026-12-02") && /regionHydrated|vung-da-hydrate/.test(l));
if (rows.length !== 1) {
  console.log(`escape-row: ${rows.length === 0 ? "no row" : `${rows.length} rows`} of 2026-12-02 for the hydrate probe in design/escapes.md`);
  process.exit(1);
}
const cells = rows[0].split("|").map((c) => c.trim());
// | date | escape | layer that should have caught it | what was done |
if (!cells[3] || !cells[3].includes("Linux")) {
  console.log("escape-row: the row does not say which layer should have caught it (Linux)");
  process.exit(1);
}
if (!cells[4]) {
  console.log("escape-row: the row does not say what was done");
  process.exit(1);
}
const missing = ["Mac", "Linux", "#161"].filter((w) => !rows[0].includes(w));
if (missing.length) {
  console.log(`escape-row: the row does not name ${missing.join(", ")}`);
  process.exit(1);
}
console.log("escape-row: one row of 2026-12-02 names the Mac-green, Linux-red escape of #161");
