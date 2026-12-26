// Whether a run is red for the reason a break was made for: `node do-dung.mjs <pinned message> < what the run printed`.
// Only what a failed assertion says counts. The lines of code a runner prints around it hold the message as well, and a
// product that falls over stops at that place too. Exit 0 when it is said; 1 with the reason when not; 2 when sap.ts no
// longer tells a refusal from a crash.
import { readFileSync } from "node:fs";
import { stripVTControlCharacters } from "node:util";

import { assertionsWith, fellOver, misread } from "./sap.ts";

/** The part of a run's output that tells its failures: vitest's list of failed tests. As in the record of row ZL-4. */
function failures(out) {
  const plain = stripVTControlCharacters(out);
  const start = plain.search(/^.*⎯ Failed (?:Tests|Suites) /m);
  return start < 0 ? "" : plain.slice(start);
}

const wrong = misread();
if (wrong.length > 0) {
  console.log(`DO-HONG: sap.ts reads this wrongly: ${wrong[0]}`);
  process.exit(2);
}
const message = process.argv[2];
if (!message) {
  console.log("DO-HONG: no message to look for");
  process.exit(2);
}
const said = assertionsWith(failures(readFileSync(0, "utf8")), message);
const fell = said.map(fellOver).find(Boolean);
if (said.length === 0) console.log(`no assertion says «${message}»`);
else if (fell) console.log(`the product fell over: ${fell}`);
// Not process.exit: on macOS it can end the run before the reason above has left through the pipe.
process.exitCode = said.length > 0 && !fell ? 0 : 1;
