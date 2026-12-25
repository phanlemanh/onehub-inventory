// How the table and the stories are judged: one copy, asked by `duyet.mjs` (the grading command) and by
// `tests/giao-luat-khoa.test.ts` (every `make test`). Each answers what differs from the contract, so nothing is good.
import { CELLS, expected, judged, mayCall, play } from "./bang.mjs";
import { CASES } from "./ca.mjs";
import { callable, ground, needsReminder, why } from "./luat.mjs";
import { convOf, story } from "./viec.mjs";

/** What the rule is made of; `off` leaves one of them out. */
export const CLAUSES = [
  "gone", "side", "late", "lateCarried", "lateAccount", "moved", "taken", "aside", "elsewhere", "elsewhereCounts", "every", "changed", "claim", "saved", "shown", "pointing", "lateMessage",
  "callNumber", "callMerge", "callStart", "sureHour", "sureSide", "sureLate", "sureUnit", "sureRest",
];

const labelOf = (r) => Object.values(r).join(" · ");
const PLAYED = CELLS.map((r) => ({ r, s: play(r) }));

export const table = (off = {}) => {
  const faults = [];
  const opens = {};
  let played = 0;
  for (const { r, s } of PLAYED) {
    if (!s) {
      const isRefused = r.call === "someone else confirmed" || !mayCall({ ...r, call: "none" });
      if (!isRefused) faults.push(`a call the contract allows is refused: ${labelOf(r)}`);
      continue;
    }
    played++;
    const v = judged(s);
    const now = ground(s, v, off);
    if (now !== expected(r)) faults.push(`${now ?? "locked"} instead of ${expected(r) ?? "locked"}: ${labelOf(r)}`);
    if (r.call === "none" && Boolean(callable(s, v, off)) !== mayCall(r)) faults.push(`the call is ${mayCall(r) ? "refused" : "offered"}: ${labelOf(r)}`);
    if (now && r.call === "none") {
      const key = [r.merged, r.source, r.wrote, r.other === "someone" ? "someone" : "nobody", r.account].join(" · ");
      opens[key] = (opens[key] ?? 0) + 1;
    }
  }
  return { faults, opens, played };
};

/** A story that cannot be told to its end is wrong too. */
const told = (from, steps) => {
  try {
    return story(from, ...steps);
  } catch (error) {
    return String(error.message);
  }
};
export const cases = (off = {}, wrong) =>
  CASES.flatMap(([name, from, steps, want]) => {
    const s = told(wrong ? { ...from, wrong } : from, steps);
    if (typeof s === "string") return [`${name}: ${s}`];
    const v = convOf(s, want.who ?? "X");
    if (!v) return [`${name}: the conversation is gone`];
    const may = callable(s, v, off);
    const got = {
      answer: ground(s, v, off) ?? why(s, v) ?? "locked",
      call: may && s.numbers.find((n) => n.id === may.number).value,
      reminder: needsReminder(s, v),
    };
    return Object.keys(want).some((k) => k !== "who" && got[k] !== want[k]) ? [`${name}: ${JSON.stringify(got)} instead of ${JSON.stringify(want)}`] : [];
  });
