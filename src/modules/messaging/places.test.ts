// Row ZL-3 (E1): in which places of the inbox a conversation stands, and that none stands nowhere.
import { describe, expect, it } from "vitest";

import { placesOf, type InCharge } from "./places";

const D: InCharge = { userId: "d", name: "[Tên] D", how: "unit" };
const F: InCharge = { userId: "f", name: "[Tên] F", how: "assigned" };
/** A list agent who became a team lead while a unit still stands in their name. */
const H: InCharge = { userId: "h", name: "[Tên] H", how: "unit" };

const CONVERSATIONS: [string, { units: string[]; inCharge: InCharge[] }][] = [
  ["owner of a unit D keeps", { units: ["S1.01-0905"], inCharge: [D] }],
  ["owner without a unit any more", { units: [], inCharge: [] }],
  ["unit in the name of a locked person", { units: ["S1.01-0906"], inCharge: [] }],
  ["unit in the name of someone who is a team lead now", { units: ["S1.01-0907"], inCharge: [H] }],
  ["someone not recognised yet", { units: [], inCharge: [] }],
];
const PEOPLE = { G: "g", Q: "q", D: "d", H: "h", F: "f" };

describe("placesOf", () => {
  it.each(CONVERSATIONS)("%s: for every person in at least one place", (_name, row) => {
    for (const me of Object.values(PEOPLE)) {
      const places = placesOf(row, me);
      expect(places, "conversation in no place").toContain("all");
      expect(places.includes("unassigned")).toBe(row.inCharge.length === 0);
      expect(places.includes("mine")).toBe(row.inCharge.some((p) => p.userId === me));
    }
  });

  it("the three places of a team lead hold exactly the conversations written down beforehand", () => {
    const at = (me: string, place: string) =>
      CONVERSATIONS.filter(([, row]) => placesOf(row, me).some((p) => p === place)).map(
        ([name]) => name,
      );
    expect(
      at(PEOPLE.G, "unassigned"),
      "a conversation with its keeper stands in unassigned",
    ).toEqual([
      "owner without a unit any more",
      "unit in the name of a locked person",
      "someone not recognised yet",
    ]);
    expect(at(PEOPLE.G, "mine")).toEqual([]);
    expect(at(PEOPLE.H, "mine")).toEqual(["unit in the name of someone who is a team lead now"]);
    expect(at(PEOPLE.G, "all")).toHaveLength(CONVERSATIONS.length);
  });

  it("someone it was given to and the keeper of the unit both have it, and it is not unassigned", () => {
    const row = { inCharge: [D, F] };
    expect(placesOf(row, "d")).toEqual(["mine", "all"]);
    expect(placesOf(row, "f")).toEqual(["mine", "all"]);
    expect(placesOf(row, "g")).toEqual(["all"]);
  });
});
