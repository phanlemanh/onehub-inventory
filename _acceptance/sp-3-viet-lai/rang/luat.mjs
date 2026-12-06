// E1 (AC-1, AC-2): in PRODUCT-INVARIANTS.md only the «Vì sao» line of SP-3 differs from the file before this round, it
// is the approved text, and the file still holds exactly the rules SP-1, SP-3, SP-4.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { APPROVED, BEFORE, checkSigned, blob, fail, printRoot, rootFromArgs } from "./lib.mjs";

const N = "luat";
const root = rootFromArgs(process.argv);
printRoot(N, root);
checkSigned(N, process.argv);
const now = readFileSync(join(root, "PRODUCT-INVARIANTS.md"), "utf8").split("\n");
const before = blob(BEFORE.rules).split("\n");

const rules = now.filter((l) => /^## SP-\d+ /.test(l)).map((l) => l.split(" ")[1]);
if (rules.join(",") !== "SP-1,SP-3,SP-4") fail(N, `expected 3 rules SP-1, SP-3, SP-4, found ${rules.join(", ") || "none"}`);
if (now.length !== before.length) fail(N, `line count ${now.length}, before ${before.length}: lines added or removed`);

const sp3 = before.findIndex((l) => l.startsWith("## SP-3 "));
const whyAt = before.findIndex((l, i) => i > sp3 && l.startsWith("- Vì sao: "));
for (let i = 0; i < now.length; i++) {
  if (i === whyAt) continue;
  if (now[i] !== before[i]) fail(N, `line ${i + 1} changed outside SP-3 «Vì sao»: ${now[i]}`);
}
if (now[whyAt] !== APPROVED.why) fail(N, `SP-3 «Vì sao» is not the approved text: ${now[whyAt]}`);
console.log(`${N}: only SP-3 «Vì sao» changed, and it is the approved text; 3 rules`);
