// The whole lock, without a database: `node _acceptance/hop-thu-giao-va-quyen/rang/khoa/duyet.mjs`
//   1. the table: every combination of the eight things a lock depends on, against the sentences of the contract
//   2. the sentences of E7 and E13 as stories
//   3. every order of events up to a depth: only the events with a ground may open, a stranger never does, keeping either
//      contact in a merge gives the same answer, the same lookup again changes nothing, an old message locks after a call
//   4. the same questions along long orders drawn by lot, the same lot every run; 3 and 4 again with a third person, less deep
//   5. each clause of the rule left out once: at least one of the four must turn red
//   6. each fact written wrongly on purpose: at least one of them must turn red
// Exit 0 only when all six hold and 3 and 4 together reach every reason for a lock. About four minutes; DEPTH=2 LOTS=3000
// is quick, for use while writing, and a smaller run than that may not reach every reason.
import { CELLS, DIMENSIONS } from "./bang.mjs";
import { CASES } from "./ca.mjs";
import { MENU, STARTS, WIDE, walk, wander } from "./duong.mjs";
import { CLAUSES, cases, table } from "./xet.mjs";

const DEPTH = Number(process.env.DEPTH ?? 4);
const WIDE_DEPTH = Math.max(1, DEPTH - 2);
const LOTS = Number(process.env.LOTS ?? 20_000);
const SEED = Number(process.env.SEED ?? 1);
const LENGTH = 40;
/** Every sentence of a locked conversation. One that no order of events ever reaches would make «0 faults» say nothing of it. */
const REASONS = [
  "never-wrote", "number-changed", "old-account", "claimed-two", "claimed-other-person", "claimed-owner", "late-message", "other-confirmed",
  "once-set-aside", "merged", "merged-no-number", "merged-other", "merged-late", "merged-nobody",
];
const WRONG = [
  "the unit takes the side of the contact that was kept", "looking again moves the first hour", "being found takes back what they said",
  "a unit both sides owned keeps the side of the contact that was kept", "nobody remembers that both owned a unit",
  "erasing a contact takes a conversation that has moved on", "nobody is kept as standing there when 074 arrives",
  "erasing a contact takes back a number somebody else still has",
];
const startsWith = (wrong) => Object.fromEntries(Object.entries(STARTS).map(([name, from]) => [name, wrong ? { ...from, wrong } : from]));
const walks = (depth, off, stopAtFirst, wrong, menu) => Object.entries(startsWith(wrong)).map(([name, from]) => ({ name, ...walk(from, depth, off, stopAtFirst, menu) }));
const wanders = (lots, off, stopAtFirst, wrong, menu) => Object.values(startsWith(wrong)).map((from, i) => wander(from, lots, LENGTH, SEED * 7919 + i * 104729, off, stopAtFirst, menu));
const add = (rows, key) =>
  rows.reduce((all, r) => Object.entries(r[key]).reduce((x, [k, n]) => ({ ...x, [k]: (x[k] ?? 0) + n }), all), {});

const one = table();
const two = cases();
const three = walks(DEPTH);
const four = wanders(LOTS);
const wide = [...walks(WIDE_DEPTH, {}, false, null, WIDE), ...wanders(LOTS, {}, false, null, WIDE)];
const reached = { ...add(three, "names"), ...add(four, "names") };
const unreached = REASONS.filter((name) => !reached[name]);
const five = CLAUSES.map((clause) => {
  const off = { [clause]: true };
  const by = [
    table(off).faults.length && "table",
    cases(off).length && "cases",
    walks(2, off, true).some((w) => w.faults.length) && "walk",
    wanders(400, off, true).some((w) => w.faults.length) && "lot",
  ].filter(Boolean);
  return { clause, by };
});
const six = WRONG.map((wrong) => ({
  wrong,
  by: [
    cases({}, wrong).length && "cases",
    walks(3, {}, true, wrong).some((w) => w.faults.length) && "walk",
    wanders(2_000, {}, true, wrong).some((w) => w.faults.length) && "lot",
  ].filter(Boolean),
}));

console.log(`1. table: ${CELLS.length} cells of ${Object.keys(DIMENSIONS).length} things, ${one.played} played, ${CELLS.length - one.played} calls refused, ${one.faults.length} differ from the contract`);
console.log("   without a call, these and no others open:");
for (const key of Object.keys(one.opens).sort()) console.log(`     ${key}`);
console.log(`2. sentences of E7 and E13: ${CASES.length}, ${two.length} wrong`);
console.log(`3. every order of ${DEPTH} events out of ${MENU.length} from ${three.length} states: ${three.reduce((n, w) => n + w.states, 0)} states, ${three.reduce((n, w) => n + w.steps, 0)} steps, ${three.reduce((n, w) => n + w.faults.length, 0)} faults`);
console.log(`   what opened: ${JSON.stringify(add(three, "opened"))}`);
console.log(`   why locked: ${JSON.stringify(add(three, "names"))}`);
console.log(`4. ${four.length * LOTS} orders of up to ${LENGTH} events drawn by lot: ${four.reduce((n, w) => n + w.steps, 0)} steps, ${four.reduce((n, w) => n + w.faults.length, 0)} faults`);
console.log(`   the same questions with a third person, ${WIDE.length} events, every order of ${WIDE_DEPTH} and ${wide.length / 2 * LOTS} by lot: ${wide.reduce((n, w) => n + w.steps, 0)} steps, ${wide.reduce((n, w) => n + w.faults.length, 0)} faults`);
console.log(`   ${REASONS.length - unreached.length} of ${REASONS.length} reasons for a lock were reached`);
console.log(`5. each of ${CLAUSES.length} clauses left out: ${five.filter((x) => x.by.length).length} caught`);
for (const { clause, by } of five) console.log(`     ${clause}: ${by.join(", ") || "NOT CAUGHT"}`);
console.log(`6. each of ${WRONG.length} facts written wrongly: ${six.filter((x) => x.by.length).length} caught`);
for (const { wrong, by } of six) console.log(`     ${wrong}: ${by.join(", ") || "NOT CAUGHT"}`);

const faults = [...one.faults, ...two, ...three.flatMap((w) => w.faults), ...four.flatMap((w) => w.faults), ...wide.flatMap((w) => w.faults), ...unreached.map((name) => `no order of events ever reaches ${name}`), ...five.filter((x) => !x.by.length).map((x) => `clause ${x.clause} is not needed or not measured`),
  ...six.filter((x) => !x.by.length).map((x) => `nobody notices that ${x.wrong}`)];
for (const f of faults.slice(0, 20)) console.error(`RED ${f}`);
process.exit(faults.length ? 1 : 0);
