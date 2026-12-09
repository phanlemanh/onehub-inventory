// AC-3: the repository's own tool reads the source reui — not unreadable, every item of the catalog,
// its two snapshot files matching their pinned hashes.
// Usage: node source-row.mjs [--root <repository or a copy of it>]
import path from "node:path";
import { pathToFileURL } from "node:url";

import { head, option, ROOT } from "./lib.mjs";
import { CATALOG, ITEMS } from "./matrix.mjs";

const root = path.resolve(option("--root", ROOT));
const { readPinnedSources } = await import(pathToFileURL(path.join(root, "tools/design-assembly/sources-ledger.mjs")).href);
const found = [];
const source = readPinnedSources(root).find((s) => s.id === "reui");
if (!source) found.push("no pinned source reui");
else {
  if (source.unreadable) found.push(`reui is unreadable: ${source.unreadable}`);
  else if ((source.items ?? []).length !== ITEMS) found.push(`reui has ${source.items.length} items, not ${ITEMS}`);
  if (source.catalog !== CATALOG) found.push(`reui reads ${source.catalog}, not ${CATALOG}`);
  if ((source.blind ?? []).length) found.push(`reui compares no snapshot: ${source.blind.join("; ")}`);
}
for (const line of found) process.stdout.write(`source: ${line}\n`);
if (found.length === 0) {
  process.stdout.write(`source: reui reads, ${ITEMS} items from ${CATALOG}, its two snapshot files match their pinned hashes (at ${head(root).slice(0, 12)})\n`);
}
process.exitCode = found.length ? 1 : 0;
