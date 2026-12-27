// Who may do what in the inbox (row ZL-3, AC-2): the table the owner approved with the scope, written out before the code and
// never read from it. The doors, the screen and the database are each measured against this one copy.

/** D and E are list agents who keep units, F one it was given to, K a buyer's agent, G the team lead, Q the admin. */
export const PEOPLE = ["D", "E", "F", "K", "G", "Q"] as const;
export type Who = (typeof PEOPLE)[number];

export const TALKS = {
  /** D keeps the unit. */
  kept: ["SA5 12.08"],
  /** D keeps the first unit, nobody the second, and the conversation was given to F. */
  given: ["S2 03.11", "S2 04.12"],
  /** Nobody keeps the unit and it was given to nobody. */
  nobody: ["S3 05.05"],
  /** E keeps the unit. */
  theirs: ["T1 01.01"],
} as const;
export type Talk = keyof typeof TALKS;

const ALL: Record<Talk, readonly Who[]> = {
  kept: ["D", "G", "Q"],
  given: ["D", "F", "G", "Q"],
  nobody: ["G", "Q"],
  theirs: ["E", "G", "Q"],
};
const GIVERS: Record<Talk, readonly Who[]> = {
  kept: ["G", "Q"],
  given: ["G", "Q"],
  nobody: ["G", "Q"],
  theirs: ["G", "Q"],
};
/** Whom each work is open to; everybody else is refused, and nothing is written. */
export const MAY = {
  view: ALL,
  reply: ALL,
  note: ALL,
  done: ALL,
  assign: GIVERS,
  find: { kept: ["D", "G"], given: ["D", "G"], nobody: ["G"], theirs: ["E", "G"] },
} as const satisfies Record<string, Record<Talk, readonly Who[]>>;
export type Work = keyof typeof MAY;

export const may = (who: Who, work: Work, talk: Talk): boolean =>
  (MAY[work][talk] as readonly Who[]).includes(who);

/** The units that stand beside a conversation: a keeper sees their own, everybody else who reads it sees all of that owner. */
export const besideOf = (who: Who, talk: Talk): readonly string[] =>
  !may(who, "view", talk) ? [] : who === "D" ? TALKS[talk].slice(0, 1) : TALKS[talk];

export const CELLS = (Object.keys(MAY) as Work[]).flatMap((work) =>
  (Object.keys(TALKS) as Talk[]).flatMap((talk) => PEOPLE.map((who) => ({ work, talk, who }))),
);
