// E3 (AC-4): invariant 2 of AGENTS.md is the approved text, invariants 1 and 3 are as before this round, and the old
// clause «No sending through personal Zalo» is gone from the file.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { APPROVED, BEFORE, checkSigned, OLD, blob, fail, printRoot, rootFromArgs } from "./lib.mjs";

const N = "agents";
const root = rootFromArgs(process.argv);
printRoot(N, root);
checkSigned(N, process.argv);
const text = readFileSync(join(root, "AGENTS.md"), "utf8");

function block(t) {
  const lines = t.split("\n");
  const from = lines.findIndex((l) => l.startsWith("## Product invariants"));
  const to = lines.findIndex((l, i) => i > from && l.startsWith("## "));
  if (from < 0 || to < 0) return null;
  return lines.slice(from, to);
}

const now = block(text);
if (!now) fail(N, "no «## Product invariants» section in AGENTS.md");
const two = now.find((l) => l.startsWith("2. "));
if (two !== APPROVED.agents2) fail(N, `invariant 2 is not the approved text: ${two}`);
const expected = block(blob(BEFORE.agents)).map((l) => (l === OLD.agents2 ? APPROVED.agents2 : l));
if (expected.join("\n") !== now.join("\n")) fail(N, "invariants block changed outside invariant 2");
if (text.includes("No sending through personal Zalo")) fail(N, "'No sending through personal Zalo' still in AGENTS.md");
console.log(`${N}: invariant 2 is the approved text, invariants 1 and 3 unchanged`);
