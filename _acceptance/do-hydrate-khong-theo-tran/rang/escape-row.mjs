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
const missing = ["Mac", "Linux", "#161"].filter((w) => !rows[0].includes(w));
if (missing.length) {
  console.log(`escape-row: the row does not name ${missing.join(", ")}`);
  process.exit(1);
}
console.log("escape-row: one row of 2026-12-02 names the Mac-green, Linux-red escape of #161");
