// Who looks after a conversation, and in which places of the inbox it stands (row ZL-3). Who is in charge is worked out by the
// database alone (app.messaging_in_charge); nothing here reads a column of the assignment. Safe in the browser.

export type InCharge = {
  userId: string;
  name: string;
  /** Keeps a unit of the owner, or was given the conversation. */
  how: "unit" | "assigned";
};

export type Place = "unassigned" | "mine" | "all";

/** Somebody who works here keeps a unit of the owner. */
export const hasKeeper = (row: { inCharge: readonly InCharge[] }) =>
  row.inCharge.some((person) => person.how === "unit");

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
