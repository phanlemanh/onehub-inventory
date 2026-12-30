// Row ZL-5 (nhan-chu-nha-tu-hom-nay, decision 0104): what became of the questions a list agent sent an owner about one unit.
// The mark is worked out at reading, from the messages themselves; nothing of it is stored. Pure, safe in the browser.
import type {
  ChannelState,
  ConversationView,
  EntryView,
  NotSentReason,
  SendBlock,
} from "./conversation";
import type { ZaloPeople } from "./relation";

type Incoming = Extract<EntryView, { kind: "in" }>;
type Delivery = Extract<EntryView, { kind: "out" }>["delivery"];

/** A message about the unit, to one of its owners. */
export type Ask = {
  contactId: string;
  name: string;
  seq: number;
  at: string;
  delivery: Delivery;
  why?: NotSentReason;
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
  | { kind: "sending" | "waiting" | "unclear" | "not-sent"; at: string }
  /** Something came from the owner that is on no side of the deal yet: only the team lead reads it (row ZL-8a). */
  | { kind: "held"; at: string };

/** What Today shows of the brokerage's channel: by unit, where an owner can be written to, and what came of the questions. */
export type AsksView = {
  /** Null: never connected, or disconnected. Then no row can be written from, and the marks stay. */
  zalo: "connected" | "lost" | "expired" | null;
  /** The units with an owner who has a number. */
  reach: string[];
  marks: Record<string, AskMark>;
  /** Of the presses asked about, those that are stored: also for a unit that is this person's no longer. */
  stored?: StoredPress[];
};

/** What the drawer of one unit opens on, for one of its owners. */
export type AskView = {
  /** Those with a number. */
  owners: { contactId: string; name: string }[];
  contactId: string;
  channel: ChannelState;
  /** The last messages, the oldest first; `block` is what a press would be answered now, null when it would go. */
  talk: {
    conversationId: string | null;
    block: SendBlock | "unit-moved";
    /** Only the connection is missing: once it is back a message can be sent, so what is written waits in its box. */
    waits?: true;
    /** What stands beside an owner's replies (row ZL-6), as in the inbox; absent as long as there is no conversation. */
    replies?: Pick<ConversationView, "keptUnits" | "recorded" | "unkept">;
  } & Pick<
    ConversationView,
    "entries" | "lock" | "lateNumber" | "closed" | "wroteElsewhere" | "find"
  >;
  /** The same owner was asked about another unit too: nobody can tell which one an answer is about. */
  shared: boolean;
  /** The last question of this round to this owner, when it did not go or nobody knows. */
  last?: { text: string; delivery: "not-sent" | "unclear"; why?: NotSentReason };
  /** How this owner stands on the network, and what one may do about it (row ZL-4); null when there is nothing to do or to read. */
  zalo: ZaloPeople | null;
  /** Of the presses asked about, those that are stored. */
  stored?: StoredPress[];
};

/** The unit is still kept, and the owner asked for is not one of its owners any more; `owners` are who can be written to now. */
export type NotOwner = { refused: "not-owner" | "no-number"; owners: AskView["owners"] };

/**
 * A question as it was stored. The task is how its sender hears that it never went once the unit is another's: they may not
 * read the conversation any more then, and `entry` is null when the same press is asked about that late.
 */
export type AskSent = {
  entry: EntryView | null;
  taskId: string;
  /** This press was stored before, in another conversation of the same owner than the one it names now: nothing went to that one. */
  elsewhere?: true;
};

/** The same answer, read by whoever pressed when theirs was lost. `requestId` is the id of their own press. */
export type StoredPress = Omit<AskSent, "elsewhere"> & { requestId: string };
/** How many of them one reading may ask about. */
export const PRESSES_ASKED = 8;
/**
 * What a reading names. `talk`: the conversation the drawer stays with; `press`: whose answers were lost, and the reading says what
 * became of them.
 */
export const asking = ({
  owner,
  talk,
  press,
}: {
  owner?: string | null;
  talk?: string | undefined;
  press: readonly string[];
}) => {
  const of = [
    owner && `owner=${owner}`,
    talk && `talk=${talk}`,
    press.length > 0 && `press=${press.join(",")}`,
  ];
  const said = of.filter(Boolean).join("&");
  return said && `?${said}`;
};

/** The tasks of Today, by owner, in the order of Today. */
export type NextTasks = Record<
  string,
  { listingId: string; unitCode: string; task: "price" | "waiting" }[]
>;

/** `keeps`: whether they keep a unit with an owner at all; one who does may have nothing left to do today. */
export type TasksView = { tasks: NextTasks; keeps: boolean };

export type Talk = { contactId: string; conversationId: string };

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

/** The questions of the present round. One refused because the unit had changed hands was never asked, for its keeper of now. */
export const askedSince = (asks: readonly Ask[], start: string | null): Ask[] =>
  asks.filter((a) => a.why !== "unit-moved" && (start === null || ms(a.at) >= ms(start)));

/**
 * The mark of a unit whose present round of asking began at `start` (roundStart of listings), with `owners` owners. An answer
 * comes before everything: a later question that failed must not hide it. Then a question on its way, one that arrived, one
 * that may have, one that did not. `held`: who wrote something this person may not read until the team lead has placed it. It may
 * be older than the question; the inbox says the same sentence all the while.
 */
export function markOf(
  asks: readonly Ask[],
  replies: readonly Reply[],
  start: string | null,
  owners: number,
  held: ReadonlySet<string> = new Set(),
): AskMark | null {
  const round = askedSince(asks, start);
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
  const heard = newest(
    round.filter((a) => a.delivery !== "not-sent" && held.has(a.contactId)),
    (a) => a.at,
  );
  if (heard !== null) return { kind: "held", at: heard.at };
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
