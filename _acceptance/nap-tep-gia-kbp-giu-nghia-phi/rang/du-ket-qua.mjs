#!/usr/bin/env node
// `node du-ket-qua.mjs <vitest json> <list of files>`: every file of the list has a result of its own, passed, with at least one case
// that ran. A file the run dropped, or whose cases were all skipped, is «no result».
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const [json, list] = process.argv.slice(2);
const files = readFileSync(list, "utf8").split("\n").filter(Boolean);
const results = new Map(JSON.parse(readFileSync(json, "utf8")).testResults.map((r) => [resolve(r.name), r]));
const bad = files.filter((file) => {
  const r = results.get(resolve(file));
  return !r || r.status !== "passed" || !r.assertionResults.some((a) => a.status === "passed");
});
for (const file of bad) console.error(`no result: ${file}`);
if (files.length === 0) console.error("no result: the list is empty");
console.log(`${files.length - bad.length}/${files.length} files with a result of their own`);
process.exit(files.length > 0 && bad.length === 0 ? 0 : 1);
