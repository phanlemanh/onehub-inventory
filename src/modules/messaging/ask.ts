// Row ZL-5 (nhan-chu-nha-tu-hom-nay, decision 0104): what became of the questions a list agent sent an owner about one unit.
// The mark is worked out at reading, from the messages themselves; nothing of it is stored. Pure, safe in the browser.
import type { EntryView, NotSentReason } from "./conversation";

type Incoming = Extract<EntryView, { kind: "in" }>;
type Delivery = Extract<EntryView, { kind: "out" }>["delivery"];

/** A message about the unit, to one of its owners. */
export type Ask = {
  contactId: string;
  name: string;
  seq: number;
  at: string;
  delivery: Delivery;
  /** «unit-moved»: refused because the person who pressed kept the unit no longer when it was about to go. */
  why?: NotSentReason | "unit-moved";
};

/** A message of an owner. */
export type Reply = {
  contactId: string;
  seq: number;
  wroteAt: string;
  body: Incoming["body"];
  text?: string;
};

export type AskMark =
  /** `from` names the owner who answered, when the unit has several. */
  | { kind: "replied"; at: string; reply: Reply; from: string | null }
  | { kind: "sending" | "waiting" | "unclear" | "not-sent"; at: string };

const ms = (at: string): number => Date.parse(at);

/** The later of two by the moment, then by the place in the conversation. */
function newest<T extends { seq: number }>(of: readonly T[], when: (x: T) => string): T | null {
  return of.reduce<T | null>((best, x) => {
    if (best === null) return x;
    const gap = ms(when(x)) - ms(when(best));
    return gap > 0 || (gap === 0 && x.seq > best.seq) ? x : best;
  }, null);
}

/** Words answer a question that arrived, or may have: written after it, and standing after it. */
const answers = (reply: Reply, ask: Ask): boolean =>
  (ask.delivery === "delivered" || ask.delivery === "unclear") &&
  reply.contactId === ask.contactId &&
  reply.seq > ask.seq &&
  ms(reply.wroteAt) > ms(ask.at);

/**
 * The mark of a unit whose present round of asking began at `start` (roundStart of listings), with `owners` owners. An answer
 * comes before everything: a later question that failed must not hide it. Then a question on its way, one that arrived, one
 * that may have, one that did not.
 */
export function markOf(
  asks: readonly Ask[],
  replies: readonly Reply[],
  start: string | null,
  owners: number,
): AskMark | null {
  const round = asks.filter(
    (a) => a.why !== "unit-moved" && (start === null || ms(a.at) >= ms(start)),
  );
  const last = newest(round, (a) => a.at);
  if (last === null) return null;

  const reply = newest(
    replies.filter((r) => round.some((a) => answers(r, a))),
    (r) => r.wroteAt,
  );
  if (reply !== null) {
    const from = round.find((a) => a.contactId === reply.contactId)?.name ?? null;
    return { kind: "replied", at: reply.wroteAt, reply, from: owners > 1 ? from : null };
  }

  if (last.delivery === "sending") return { kind: "sending", at: last.at };
  for (const [delivery, kind] of [
    ["delivered", "waiting"],
    ["sending", "sending"],
    ["unclear", "unclear"],
  ] as const) {
    const one = newest(
      round.filter((a) => a.delivery === delivery),
      (a) => a.at,
    );
    if (one !== null) return { kind, at: one.at };
  }
  return { kind: "not-sent", at: last.at };
}
