// The owners of the sample company on the network (row ZL-4): made-up answers for the pages without a database, so that every
// state of the state table can be opened and measured. No name of a real person, no number.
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
    state === "column"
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
  };
}
