// Who may do and read what of an owner on the network (row ZL-4, AC-7, eval E7), written down before it is measured: eight
// people, six things, three layers, 144 cells. The database and the doors are held against it in
// tests/db/ket-ban-ai-lam-gi.db.test.ts, the screen in src/modules/messaging/ui/person/person.test.tsx.

/** In this order: look them up, read one's own lookup, read a colleague's, invite, read the mark, read the column. */
export const THINGS = [
  "look",
  "own result",
  "a colleague's result",
  "invite",
  "mark",
  "column",
] as const;
export type Thing = (typeof THINGS)[number];
export type Layer = "screen" | "door" | "table";

/** What the page of the contacts is given: this owner with the rest, everything but this owner, or not a word of the network. */
export type Page = "theirs" | "not theirs" | "nothing";

// Who somebody is on the network is for the one who pressed alone: a colleague's lookup is «no» for everybody.
const ALL = { screen: "yy-yyy", door: "yy-yyy", table: "yy-yyy" };
const NONE = { screen: "------", door: "------", table: "------" };

export const WHO_MAY: Record<string, Record<Layer, string> & { page: Page }> = {
  "the list agent who keeps the unit": { ...ALL, page: "theirs" },
  "another list agent": { ...NONE, page: "not theirs" },
  // Row ZL-3 (AC-2) gives them the owners of every unit.
  "the team lead": { ...ALL, page: "theirs" },
  // Row ZL-8a (AC-2): a buyer's agent looks up their own buyers, so the page is given what is known, and nothing of an owner.
  "a buyer's agent": { ...NONE, page: "not theirs" },
  "the company admin": { ...NONE, page: "nothing" },
  "a team lead who is a list agent and keeps a unit of theirs": { ...ALL, page: "theirs" },
  "no list agent any more, still named on the unit": { ...NONE, page: "not theirs" },
  "a list agent of another company": { ...NONE, page: "not theirs" },
};
