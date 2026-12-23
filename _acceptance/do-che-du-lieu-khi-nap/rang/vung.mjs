#!/usr/bin/env node
// Area check of do-che-du-lieu-khi-nap (AC-5): reads changed file paths, one per line, on stdin and names every file
// outside the row's area. Red on any file under src/ with its own line, so a change to the redaction rule is named.
import { readFileSync } from "node:fs";

const AREA = (f) => f === "tests/nhap-tep-gia-tri-nhom-toc-do.test.ts" || f.startsWith("_acceptance/do-che-du-lieu-khi-nap/");

/** Every fault of a list of changed files: one line per file outside the area, and one line when src/ changed. */
export function faults(files) {
  const out = files.filter((f) => !AREA(f)).map((f) => `vung: ${f}`);
  if (files.some((f) => f.startsWith("src/"))) out.push("vung: src/ đổi");
  return out;
}

/**
 * The staleness fault (gap-probe P2): a merge commit on the branch brought in a commit that this machine's origin/main
 * does not hold, so the diff from the merge base would list the main line's own files. `inMain` holds, for the second
 * parent of each merge commit on the branch, whether it is an ancestor of origin/main.
 */
export const staleFault = (inMain) => (inMain.some((x) => !x) ? "vung: origin/main cũ hơn nhánh" : undefined);

const main = () => {
  const stale = staleFault((process.env.VUNG_CHA ?? "").split(",").filter(Boolean).map((x) => x === "1"));
  if (stale) {
    console.log(`DO ${stale}`);
    process.exitCode = 1;
    return;
  }
  const files = readFileSync(0, "utf8").split("\n").map((l) => l.trim()).filter(Boolean);
  const out = faults(files);
  console.log(`vung: ${files.length} tệp đổi`);
  for (const f of out) console.log(`DO ${f}`);
  if (files.length === 0) console.log("DO vung: không tệp nào đổi");
  if (out.length > 0 || files.length === 0) process.exitCode = 1;
};
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split("/").pop())) main();
