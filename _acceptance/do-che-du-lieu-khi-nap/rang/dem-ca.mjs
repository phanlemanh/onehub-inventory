#!/usr/bin/env node
// Case counter of do-che-du-lieu-khi-nap. Vitest exits 0 when a name filter matches no case, so a step could stay green
// after its case was renamed or skipped. Reads vitest's JSON results and asks for passed cases by name.
//
//   node dem-ca.mjs <results.json> --ten "<case name>"   one named case passed (E1, E2, E3)
//   node dem-ca.mjs <results.json> --tat-ca              exactly the cases of ca.json passed, no more, no fewer (E4)
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const NAMES = JSON.parse(readFileSync(join(dirname(fileURLToPath(import.meta.url)), "ca.json"), "utf8"));

/** The titles of the passed cases of a vitest JSON results file. */
export const passedTitles = (results) =>
  results.testResults.flatMap((r) => r.assertionResults).filter((c) => c.status === "passed").map((c) => c.title);

/** What is wrong with one named case, or undefined. */
export const oneFault = (titles, name) => (titles.includes(name) ? undefined : `thiếu ca: ${name}`);

/** What is wrong with the whole file: the count first, then every pinned name with no passed case. */
export function allFaults(titles, names = NAMES) {
  const out = [];
  if (titles.length !== names.length) out.push(`${titles.length} ca đạt, cần ${names.length}`);
  for (const n of names) if (!titles.includes(n)) out.push(`thiếu ca: ${n}`);
  return out;
}

const main = () => {
  const [file, mode, name] = process.argv.slice(2);
  const titles = passedTitles(JSON.parse(readFileSync(file, "utf8")));
  const faults = mode === "--ten" ? [oneFault(titles, name)].filter(Boolean) : allFaults(titles);
  console.log(`dem-ca: ${titles.length} ca đạt`);
  for (const f of faults) console.log(`DO dem-ca: ${f}`);
  if (faults.length > 0 || (mode !== "--ten" && mode !== "--tat-ca")) process.exitCode = 1;
};
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split("/").pop())) main();
