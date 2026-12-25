// What the two halves of the measure of the lock share (row ZL-3, E7): the facts of the pure rule as types, and what differs between
// what the database says of a conversation and what the rule says. Facts → answer: giao-su-kien.db.test.ts. Event → facts:
// giao-chuyen-that.db.test.ts.
// @ts-expect-error -- a plain .mjs file of an acceptance record, no type declarations
import * as rule from "../../_acceptance/hop-thu-giao-va-quyen/rang/khoa/luat.mjs";

export type Num = {
  id: string;
  value: string | null;
  typedFor: string;
  at: number;
  goneAt: number | null;
  unknown?: boolean;
};
export type Conv = {
  id: string;
  person: string;
  account: number;
  contact: string | null;
  saved: string | null;
  claim: string | null;
  startedAt: number | null;
  changedAt: number | null;
  leftMergeAt: number | null;
  before: string | null;
};
export type Facts = {
  t: number;
  account: number;
  connectedAt: number;
  changedAt: number | null;
  contacts: string[];
  numbers: Num[];
  merges: { from: string; to: string; at: number }[];
  removed: string[];
  units: { at: string; side: string | null; live: boolean; since: number; listing: number }[];
  convs: Conv[];
  found: {
    number: string;
    conv: string | null;
    account: number;
    firstAt: number;
    lastAt: number;
  }[];
  calls: { conv: string; contact: string; number: string; at: number; over: boolean }[];
};
export type Off = Record<string, boolean>;

export const luat = rule as {
  root: (s: Facts, c: string) => string;
  standingAt: (s: Facts, c: string) => Num[];
  isSure: (s: Facts, n: Num, v: Conv, c: string, off?: Off) => boolean;
  isOwner: (s: Facts, c: string) => boolean;
  pointsAt: (s: Facts, v: Conv) => { owners: string[] };
  basis: (s: Facts, v: Conv, off?: Off) => string | null;
  toLookUp: (s: Facts, v: Conv, c: string) => Num[];
  why: (s: Facts, v: Conv) => string | null;
  callable: (s: Facts, v: Conv, off?: Off) => { number: string } | null;
  needsReminder: (s: Facts, v: Conv) => boolean;
};

/** Sentences that name no number: nothing is looked up and nobody is called. */
const NO_NUMBER = new Set(["never-wrote", "old-account", "claimed-two"]);

export type Answer = {
  ground: string | null;
  why: string | null;
  /** The number to look up next. */
  number: string | null;
  call: boolean;
  sure: string[];
  /** Open by a number that came into the book after they may have written: whoever reads it is told. */
  reminder: boolean;
};

/** The owner a locked conversation is about: where they stand, or whom they point at. */
function ownerOf(s: Facts, v: Conv): string | undefined {
  const here = v.contact === null ? null : luat.root(s, v.contact);
  const { owners } = luat.pointsAt(s, v);
  return here === null || (!luat.isOwner(s, here) && owners.length > 0) ? owners[0] : here;
}

/** What differs between the database and the rule for one conversation; nothing, when they agree. */
export function apart(s: Facts, v: Conv, got: Answer, off: Off = {}): string[] {
  const ground = luat.basis(s, v, off);
  const out = got.ground === ground ? [] : [`ground ${got.ground} instead of ${ground}`];
  const reminder = v.startedAt !== null && luat.needsReminder(s, v);
  if (got.reminder !== reminder)
    out.push(reminder ? "late number opened without a reminder" : "a reminder nobody needs");
  if (ground !== null || got.ground !== null) return out;
  const why = luat.why(s, v);
  if (got.why !== why) out.push(`why ${got.why} instead of ${why}`);
  const call = luat.callable(s, v, off) !== null;
  if (got.call !== call) out.push(`the call is ${call ? "refused" : "offered"}`);
  const owner = ownerOf(s, v);
  if (owner === undefined || why === null || NO_NUMBER.has(why)) return out;
  const next = luat.toLookUp(s, v, owner).map((n) => n.id);
  if (got.number === null ? next.length > 0 : !next.includes(got.number))
    out.push(`looks up ${got.number} instead of one of ${next.join(" ") || "none"}`);
  const sure = luat
    .standingAt(s, owner)
    .filter((n) => luat.isSure(s, n, v, owner, off))
    .map((n) => n.id);
  if ([...got.sure].sort().join() !== sure.sort().join())
    out.push(`sure are ${got.sure.join(" ") || "none"} instead of ${sure.join(" ") || "none"}`);
  return out;
}
