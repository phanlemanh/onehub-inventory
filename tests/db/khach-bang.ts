// What the contract of ket-ban-va-nhan-tin-khach (row ZL-8a) expects, written by hand from its tables and read by the
// database, door and browser tests alike, so the three cannot expect different things. No import from the product but types.
import type { EntrySide } from "@/modules/messaging/entry-side";

/** K, K2: buyer's agents · D: keeps the units · F: was given conversations by hand · H: both agent roles · T: team lead · CA: admin. */
export type Reader = "K" | "K2" | "D" | "F" | "H" | "T" | "CA";
export const READERS: readonly Reader[] = ["K", "K2", "D", "F", "H", "T", "CA"];

/**
 * The people of the contract. M, U, N and P are K's; Q is K2's; R is H's. P, R and A stand on a unit now, U did once, A2 has
 * none left. G was an owner; only the test of AC-1 merges G into M, since that locks sending to M. S is a stranger. V is not in
 * the contract: K looks after the buyer and H, who has both roles, keeps the unit, so H reads one side of V and not the other.
 */
export type Somebody = "M" | "Q" | "P" | "U" | "N" | "A" | "A2" | "R" | "S" | "G" | "V";

/**
 * Who F was given by hand, M and P before anybody knew they buy. While somebody carries a buyer type the assignment is
 * suspended, also when they stand on a unit (the owner, 25/12): F reads nothing of M and nothing of P, their list side neither.
 */
export const GIVEN_TO_F: readonly Somebody[] = ["A2", "S", "M", "P"];

type LineKind = "in" | "out" | "note" | "assign" | "confirm";
export interface Line {
  of: Somebody;
  kind: LineKind;
  /** Who wrote it; a line that came in has nobody. */
  by?: Reader;
  /** Written while the person was only an owner, or only a buyer, and not what they are now. */
  when?: "owner" | "buyer";
  side: EntrySide;
  readers: readonly Reader[];
}
const people = (names: string) => names.split(" ").filter(Boolean) as Reader[];
const line = (
  of: Somebody,
  kind: LineKind,
  by: Reader | undefined,
  side: EntrySide,
  readers: string,
  when?: Line["when"],
): Line => ({
  ...{ of, kind, side, readers: people(readers) },
  ...(by && { by }),
  ...(when && { when }),
});

/** AC-1, AC-12: who reads which line, for each kind of person, line and writer. */
export const LINES: readonly Line[] = [
  // An owner whose unit D keeps.
  line("A", "in", undefined, "list", "D T CA"),
  line("A", "out", "D", "list", "D T CA"),
  line("A", "note", "D", "list", "D T CA"),
  line("A", "out", "T", "list", "D T CA"),
  line("A", "assign", "T", "list", "D T CA"),
  line("A", "confirm", "T", "list", "D T CA"),
  // An owner with no unit left, given to F.
  line("A2", "in", undefined, "list", "F T CA"),
  line("A2", "out", "F", "list", "F T CA"),
  line("A2", "note", "F", "list", "F T CA"),
  line("A2", "assign", "T", "list", "F T CA"),
  line("A2", "confirm", "T", "list", "F T CA"),
  // A buyer. What a team lead did before anyone knew that is work on an owner.
  line("M", "in", undefined, "buyer", "K T CA"),
  line("M", "out", "K", "buyer", "K T CA"),
  line("M", "note", "K", "buyer", "K T CA"),
  line("M", "out", "T", "buyer", "K T CA"),
  line("M", "assign", "T", "list", "T CA"),
  line("M", "confirm", "T", "list", "T CA"),
  // A buyer who was an owner: the lines of that time stay the owner's, and nobody keeps a unit of theirs any more.
  line("U", "in", undefined, "list", "T CA", "owner"),
  line("U", "out", "D", "list", "T CA", "owner"),
  line("U", "note", "D", "list", "T CA", "owner"),
  line("U", "in", undefined, "buyer", "K T CA"),
  line("U", "out", "K", "buyer", "K T CA"),
  line("U", "note", "K", "buyer", "K T CA"),
  line("U", "assign", "T", "list", "T CA"),
  line("U", "confirm", "T", "list", "T CA"),
  // Buys and owns at once: D keeps the unit, K looks after the buyer and reads nothing while the unit stands.
  line("P", "in", undefined, "buyer", "T CA", "buyer"),
  line("P", "out", "K", "buyer", "T CA", "buyer"),
  line("P", "note", "K", "buyer", "T CA", "buyer"),
  line("P", "in", undefined, "unclear", "T CA"),
  line("P", "out", "D", "list", "D T CA"),
  line("P", "note", "D", "list", "D T CA"),
  line("P", "out", "T", "unclear", "T CA"),
  line("P", "note", "CA", "unclear", "T CA"),
  line("P", "assign", "T", "list", "D T CA"),
  line("P", "confirm", "T", "list", "D T CA"),
  // The same, and H is both: keeps the unit and looks after the buyer. Whoever wrote an unclear line reads it back.
  line("R", "in", undefined, "buyer", "H T CA", "buyer"),
  line("R", "in", undefined, "unclear", "T CA"),
  line("R", "out", "H", "unclear", "H T CA"),
  line("R", "note", "H", "unclear", "H T CA"),
  line("R", "out", "T", "unclear", "T CA"),
  line("R", "assign", "T", "list", "H T CA"),
  line("R", "confirm", "T", "list", "H T CA"),
  // The same, with K in charge and H at the unit: H reads back the unclear lines H wrote, and no other.
  line("V", "in", undefined, "buyer", "T CA", "buyer"),
  line("V", "in", undefined, "unclear", "T CA"),
  line("V", "out", "H", "unclear", "H T CA"),
  line("V", "note", "H", "unclear", "H T CA"),
  line("V", "assign", "T", "list", "H T CA"),
  line("V", "confirm", "T", "list", "H T CA"),
  // Once an owner, and only that: K reads nothing of it, also after G is merged into M.
  line("G", "in", undefined, "list", "T CA", "owner"),
  line("G", "note", "D", "list", "T CA", "owner"),
  // Nobody knows them yet; F was given the conversation.
  line("S", "in", undefined, "none", "F T CA"),
  line("S", "out", "F", "none", "F T CA"),
  line("S", "note", "F", "none", "F T CA"),
  line("S", "assign", "T", "list", "F T CA"),
];

/**
 * AC-12: what a team lead's button does to an unclear line, and who reads it from then on. `by`: who wrote it, when it did not
 * come in. A line tagged to the other side is lost to its writer too (the owner, 25/12): H and the line about buying of V.
 */
export const TAGGED = [
  { of: "P", to: "list", readers: ["D", "T", "CA"] },
  { of: "P", to: "buyer", readers: ["T", "CA"] },
  { of: "R", to: "list", readers: ["H", "T", "CA"] },
  { of: "R", to: "buyer", readers: ["H", "T", "CA"] },
  { of: "V", by: "H", to: "list", readers: ["H", "T", "CA"] },
  { of: "V", by: "H", to: "buyer", readers: ["T", "CA"] },
] as const satisfies readonly {
  of: Somebody;
  by?: Reader;
  to: EntrySide;
  readers: readonly Reader[];
}[];

/**
 * AC-12: the sides of lines that were there before migration 082, which places them by who the person is on that day. Never
 * asked of `sideOf`: for whoever buys and once owned the answer differs from a line written now.
 */
export const OLD_LINES: readonly {
  person:
    | "only an owner"
    | "owned once"
    | "only a buyer"
    | "buys and owned once"
    | "buys and owns"
    | "neither"
    | "not tied";
  in: EntrySide;
  /** Sent or noted by who is a list agent on that day, and by anybody else, who may have been one then. */
  listAgent: EntrySide;
  other: EntrySide;
  /** Giving the conversation to somebody, or confirming a number: a buyer's agent never reads to whom it was given. */
  given: EntrySide;
}[] = [
  { person: "only an owner", in: "list", listAgent: "list", other: "list", given: "list" },
  { person: "owned once", in: "list", listAgent: "list", other: "list", given: "list" },
  { person: "only a buyer", in: "buyer", listAgent: "buyer", other: "buyer", given: "list" },
  {
    person: "buys and owned once",
    in: "unclear",
    listAgent: "list",
    other: "unclear",
    given: "list",
  },
  { person: "buys and owns", in: "unclear", listAgent: "list", other: "unclear", given: "list" },
  { person: "neither", in: "none", listAgent: "none", other: "none", given: "list" },
  { person: "not tied", in: "none", listAgent: "none", other: "none", given: "list" },
];

/** AC-1: what K finds. `inbox`: in the list as it opens; `search`: by name; the rest is refused at its address. */
export const OF_K = {
  inbox: ["M", "U"],
  search: ["M", "U", "N"],
  refused: ["Q", "P", "A"],
} as const satisfies Record<string, readonly Somebody[]>;

export type Doing = "find" | "invite" | "read" | "send" | "note" | "done";
export const DOINGS: readonly Doing[] = ["find", "invite", "read", "send", "note", "done"];
const ALL = "find invite read send note done";
const TALK = "read send note done";

/**
 * AC-8: what each of the seven may do with each of four people, and with R, whom H both keeps a unit of and looks after. Left
 * out: nothing, so F has nothing at M and P though they were given to F. K of another company: nothing at all.
 */
const MAY_SOURCE: Record<"M" | "Q" | "P" | "U" | "R", Partial<Record<Reader, string>>> = {
  M: { K: ALL, T: ALL, CA: TALK },
  Q: { K2: ALL, T: ALL, CA: TALK },
  P: { D: ALL, T: ALL, CA: TALK },
  U: { K: ALL, T: ALL, CA: TALK },
  R: { H: ALL, T: ALL, CA: TALK },
};
export const may = (of: keyof typeof MAY_SOURCE, who: Reader, doing: Doing): boolean =>
  (MAY_SOURCE[of][who] ?? "").split(" ").includes(doing);
export const MAY_OF = Object.keys(MAY_SOURCE) as (keyof typeof MAY_SOURCE)[];

/**
 * AC-7: twelve ways a buyer changes hands, and who reads the buyer's lines of `of` afterwards; at a merge that is both
 * conversations. A message, an invitation or a lookup K pressed and the service has not taken yet goes in none of the twelve,
 * also where K still looks after M: at the merge into M, and once a wrongly recorded owner is taken back. K may press again.
 */
export const HAND_OVERS: readonly {
  how: string;
  of: readonly Somebody[];
  readers: readonly Reader[];
}[] = [
  { how: "K2 looks after M", of: ["M"], readers: people("K2 T CA") },
  { how: "D looks after M", of: ["M"], readers: people("T CA") },
  { how: "K is locked", of: ["M"], readers: people("T CA") },
  { how: "K is removed", of: ["M"], readers: people("T CA") },
  { how: "K loses the role", of: ["M"], readers: people("T CA") },
  // The owner's word of 25/12: nobody of the brokerage reads the conversation of a buyer who was taken out; its lines stay.
  { how: "M is taken out of the book", of: ["M"], readers: [] },
  { how: "M is merged into Q", of: ["M", "Q"], readers: people("K2 T CA") },
  { how: "Q is merged into M", of: ["M", "Q"], readers: people("K T CA") },
  { how: "M is no buyer any more", of: ["M"], readers: people("T CA") },
  { how: "D records M as an owner", of: ["M"], readers: people("T CA") },
  { how: "D records M as an owner and takes it back", of: ["M"], readers: people("K T CA") },
  { how: "the personal data of M is erased", of: ["M"], readers: [] },
];
/** How many calls to Zalo a press of K still causes after any of the twelve, when the service had not taken it. */
export const CALLS_AFTER_HAND_OVER = 0;
export const MOMENTS = ["writing", "sent", "invited", "looking up"] as const;

/** AC-5: thirteen first messages placed straight at the door and in the database. Every one is refused, with no call to Zalo. */
export const REFUSED_FIRST = [
  "M is not a friend",
  "M was invited and has not answered",
  "M was never looked up",
  "Zalo did not say whether M is a friend",
  "M is a friend of the Zalo the brokerage had before",
  "the number of M changed after the lookup",
  "M is locked after a merge",
  "M was tied by the number they gave",
  "to Q",
  "to P",
  "to two people",
  "to a group",
  "with nobody who pressed",
] as const;

/** AC-4: the last turn of a day that is given, for buyers and for the whole brokerage; the kinds are those of a task. */
export const DAY = {
  buyers: { "find-user": 40, "ask-friend": 8 },
  company: { "find-user": 100, "ask-friend": 20 },
} as const;
