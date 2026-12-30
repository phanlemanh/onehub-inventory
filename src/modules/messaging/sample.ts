// The owners of the sample company on the network (row ZL-4): made-up answers for the pages without a database, so that every
// state of the state table can be opened and measured. No name of a real person, no number.
import type { AskMark, AsksView } from "./ask";
import { openingGreeting } from "./greeting";
import type { RelationView, ZaloOffer, ZaloPeople } from "./relation";

const DAY = 86_400_000;
const NOBODY = { relation: "unknown", missed: false, talked: false } as const;
const COLLEAGUE = "[Tên] B";

type Known = (contactId: string, now: number) => RelationView;
const person =
  (change: Partial<RelationView>): Known =>
  (contactId) => ({
    known: "person",
    conversationId: `sample-${contactId}`,
    relation: "none",
    missed: false,
    talked: false,
    ...change,
  });
const invited =
  (
    days: number,
    change: Partial<NonNullable<RelationView["invitation"]>> = {},
    rest: Partial<RelationView> = {},
  ): Known =>
  (contactId, now) => ({
    ...person(rest)(contactId, now),
    invitation: {
      state: "asked",
      at: new Date(now - days * DAY).toISOString(),
      by: COLLEAGUE,
      mine: false,
      held: days <= 30,
      lookedSince: false,
      ...change,
    },
  });

/** What is known of an owner, by the name of its state. */
const KNOWN = {
  ready: () => ({ known: "never", ...NOBODY }),
  "found-before": person({}),
  friend: person({ relation: "friend" }),
  "asked-us": person({ relation: "asked-us" }),
  pending: person({ relation: "asked" }),
  unknown: person({ relation: "unknown" }),
  "other-contact": () => ({ known: "attached", ...NOBODY }),
  "not-found": () => ({ known: "not-found", ...NOBODY }),
  "number-changed": () => ({ known: "number-changed", ...NOBODY }),
  inviting: invited(0, { state: "going" }),
  invited: invited(3),
  "invited-long-ago": invited(35),
  unclear: invited(1, { state: "unclear" }),
  "still-unclear": invited(1, { state: "unclear", lookedSince: true }, { relation: "unknown" }),
} satisfies Record<string, Known>;

/** A friend there is a conversation with, and so a way to it from their record (row ZL-5). Not one of the states of the column above. */
const TALKED = person({ relation: "friend", talked: true });

/** What stops everybody of the brokerage. */
const OFFERS: Record<string, Partial<ZaloOffer>> = {
  "look-full": { lookRoom: false },
  "invite-full": { inviteRoom: false },
  expired: { state: "expired", admins: ["[Tên]"] },
};
const isKnown = (state: string): state is keyof typeof KNOWN => Object.hasOwn(KNOWN, state);

/**
 * `state`: a name above puts every owner in it; `column` puts them in one after another; a name of what stops everybody
 * leaves them found before. Anything else is a brokerage that is not connected.
 */
export function sampleZaloPeople(
  state: string | undefined,
  contactIds: readonly string[],
  now = Date.now(),
): ZaloPeople | null {
  if (!state) return null;
  const offer = {
    state: "connected",
    lookRoom: true,
    inviteRoom: true,
    greeting: openingGreeting("[Tên]"),
  } as const;
  const all = Object.values(KNOWN) as Known[];
  const pick = (n: number): Known | undefined =>
    state === "talked"
      ? TALKED
      : state === "column"
        ? all[n % all.length]
        : isKnown(state)
          ? KNOWN[state]
          : Object.hasOwn(OFFERS, state)
            ? KNOWN["found-before"]
            : undefined;
  if (!pick(0)) return state === "unread" ? { offer, relations: null } : null;
  return {
    offer: { ...offer, ...OFFERS[state] },
    relations: Object.fromEntries(contactIds.map((id, n) => [id, pick(n)!(id, now)])),
    ...(state === "talked" && {
      talks: Object.fromEntries(contactIds.map((id) => [id, `sample-${id}`])),
    }),
  };
}

/** What can become of a question to an owner, one of each (row ZL-5). */
const MARKS: ((at: string) => AskMark)[] = [
  (at) => ({ kind: "waiting", at }),
  (at) => ({
    ...{ kind: "replied", at, from: null },
    reply: { contactId: "", seq: 2, wroteAt: at, body: "text", text: "Vẫn giá cũ em nhé." },
  }),
  (at) => ({ kind: "sending", at }),
  (at) => ({ kind: "not-sent", at }),
  (at) => ({ kind: "unclear", at }),
];

/**
 * Today's questions on the sample company. `asked` gives the units one mark after another; any other state is a brokerage that
 * can ask and did not yet; none at all is one that is not connected.
 */
export function sampleAsks(
  state: string | undefined,
  listingIds: readonly string[],
  now = Date.now(),
): AsksView | null {
  if (!state) return null;
  const at = new Date(now).toISOString();
  const marked = state === "asked" ? listingIds.slice(0, MARKS.length) : [];
  return {
    zalo: state === "expired" ? "expired" : "connected",
    reach: [...listingIds],
    marks: Object.fromEntries(marked.map((id, n) => [id, MARKS[n]!(at)])),
  };
}
