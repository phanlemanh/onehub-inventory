// Who looks after a conversation, and in which places of the inbox it stands (row ZL-3). Who is in charge is worked out by the
// database alone (app.messaging_in_charge); nothing here reads a column of the assignment. Safe in the browser.

export type InCharge = {
  userId: string;
  name: string;
  /** Keeps a unit of the owner, was given the conversation, or looks after the buyer (row ZL-8a). */
  how: "unit" | "assigned" | "contact";
};

export type Place = "unassigned" | "mine" | "all";

/** Somebody who works here keeps a unit of the owner. */
export const hasKeeper = (row: { inCharge: readonly InCharge[] }) =>
  row.inCharge.some((person) => person.how === "unit");

/** A buyer (row ZL-8a): somebody looks after them as one, or whoever reads the whole brokerage is told. No sentence of an owner fits. */
export const isOfBuyer = (row: { inCharge: readonly InCharge[]; isBuyer?: true }) =>
  row.isBuyer === true || row.inCharge.some((person) => person.how === "contact");

/** The same, and nobody keeps a unit of theirs: the words for a buyer fit, and none for an owner. */
export const isOnlyBuyer = (row: { inCharge: readonly InCharge[]; isBuyer?: true }) =>
  isOfBuyer(row) && !hasKeeper(row);

/**
 * «Unassigned» asks for people in charge, not for an empty assignment: a unit in the name of a locked person has nobody, and a
 * conversation nobody was given may well have its keeper. Every conversation stands in «all», so none can stand nowhere.
 */
export function placesOf(row: { inCharge: readonly InCharge[] }, me: string): Place[] {
  return [
    ...(row.inCharge.length === 0 ? (["unassigned"] as const) : []),
    ...(row.inCharge.some((person) => person.userId === me) ? (["mine"] as const) : []),
    "all",
  ];
}
