// E1 (AC-3): outside the records and the log one file changed, and every line taken away or added is the one that was read and
// written down (doi.txt), between two fixed commits. Then the same file at HEAD: no line of it may be gone since, whoever wrote it, and none
// may have come that gives a test more room. A later row that edits this file has to read the change again and pin it anew. Exit 0 as written; 1 with one «E1: …» line per fault.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const git = (...a) =>
  execFileSync("git", ["-c", "color.ui=false", "-c", "core.quotepath=false", ...a], { encoding: "utf8", maxBuffer: 64 << 20 });
const at = (name) => fileURLToPath(new URL(name, import.meta.url));
const [BASE, CODE] = readFileSync(at("moc.txt"), "utf8").trim().split(/\s+/);
const SPEC = "tests/e2e/gui-can-zalo-bon-kho.spec.ts";

const linesOf = (diff) => diff.split("\n").filter((l) => /^(\+\+\+ b\/|--- a\/|[+-])/.test(l) || /^(deleted|new) file/.test(l));
const many = (lines) => lines.reduce((m, l) => m.set(l, (m.get(l) ?? 0) + 1), new Map());
/** What one list holds more often than the other, both ways. */
function faults(seen, written) {
  const [a, b] = [many(seen), many(written)];
  return [
    ...[...a].filter(([l, n]) => n > (b.get(l) ?? 0)).map(([l]) => `not written down: ${l}`),
    ...[...b].filter(([l, n]) => n > (a.get(l) ?? 0)).map(([l]) => `written down, not there: ${l}`),
  ];
}
const LOOSER = /retries|timeout|setTimeout|\.skip\(|\.fixme\(|\.only\(|\.slow\(|disableRules|\bexclude\(|HAIR_PX =/i;
const linesIn = (text, line) => text.split("\n").filter((l) => l === line).length;
/** What came after the pinned commit: a line that is gone, or a line that gives more room. */
function later(atCode, atHead) {
  return [
    ...[...new Set(atHead.split("\n"))].filter((l) => LOOSER.test(l) && linesIn(atHead, l) > linesIn(atCode, l)).map((l) => `looser since the pinned commit: ${l.trim()}`),
    ...[...new Set(atCode.split("\n"))].filter((l) => l.trim() && linesIn(atHead, l) < linesIn(atCode, l)).map((l) => `gone since the pinned commit: ${l.trim()}`),
  ];
}
/** What a test asks, counted: the change adds one question, of a system that keeps no widths, and takes none away. */
const ASKED = [/\bexpect(?:\.poll)?\(/g, /^test\(|^\s+test\(/gm, /toThrow\(/g, /suaTrang\(/g];
const count = (text) => ASKED.map((re) => (text.match(re) ?? []).length);
const ADDED = [1, 0, 1, 0];
const asksOtherwise = (before, after) => count(before).some((n, i) => count(after)[i] !== n + ADDED[i]);
/** The budgets set in the file, in order. */
const budgets = (text) => [...text.matchAll(/test\.setTimeout\((.+)\)/g)].map((m) => m[1]);

const seen = linesOf(git("diff", "--no-ext-diff", "--no-renames", "-U0", BASE, CODE, "--", ".", ":(exclude)_acceptance", ":(exclude)wiki"));
const written = readFileSync(at("doi.txt"), "utf8").trimEnd().split("\n");
const [before, code, head] = [BASE, CODE, "HEAD"].map((rev) => git("show", `${rev}:${SPEC}`));
const said = [...faults(seen, written), ...later(code, head)];
if (seen.filter((l) => l.startsWith("+++ b/")).join() !== `+++ b/${SPEC}`) said.push("another file changed");
if (asksOtherwise(before, code)) said.push(`other things are asked: ${count(before)} before, ${count(code)} after`);
const was = budgets(before).join(" | ");
const is = budgets(code).join(" | ");
if (was !== "TAKES_PICTURES ? 900_000 : 240_000 | 120_000 | 300_000") said.push(`the budgets before were ${was}`);
if (is !== "TAKES_PICTURES ? 900_000 : 480_000 | 120_000 | 300_000") said.push(`the budgets are ${is}`);
// Red direction, in the same run: each of these must be named.
const blind = (what, found) => found || said.push(`blind to ${what}`);
for (const extra of ["+  test.skip(true);", "+const HAIR_PX = 3;", "+++ b/src/modules/messaging/ui/sent/sent-copy.ts"])
  blind(`«${extra}»`, faults([...seen, extra], written).includes(`not written down: ${extra}`));
blind("a line taken out twice", faults(seen.slice(0, -1), written).some((l) => l.startsWith("written down, not there")));
blind("a wider hair later", later(code, code.replace("const HAIR_PX = 1;", "const HAIR_PX = 3;")).some((l) => l.startsWith("looser")));
blind("fewer parts later", later(code, code.replace("const AXE_PARTS = 6;", "const AXE_PARTS = 1;")).some((l) => l.startsWith("gone")));
for (const [what, from, to] of [
  ["a wider comparison later", "> HAIR_PX,", "> HAIR_PX * 2,"],
  ["a page that may be too wide later", "expect(await tooWide(page)", "void (await tooWide(page)"],
  ["a rule of axe left out later", '"wcag22aa"', ""],
])
  blind(what, code.includes(from) && later(code, code.replace(from, to)).some((l) => l.startsWith("gone")));
blind("a check that is gone", asksOtherwise(before, code.replace("expect(await axe(page), name).toEqual([]);", "")));
for (const line of said) console.error(`E1: ${line}`);
if (said.length > 0) process.exit(1);
console.log(`E1: one file, ${seen.length} lines as written down, none gone or looser at HEAD; one budget from 240 to 480 s; ten looser changes are each named`);
