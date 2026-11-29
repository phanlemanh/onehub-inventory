// Who sees and changes a unit's photos (row 15, AC-5, eval E6, TypeScript side): the twin of the database functions on
// every cell of the written case table bang-quyen-anh.json. The database side is tests/db/anh-can-quyen.db.test.ts.
import { describe, expect, it } from "vitest";

import { canChangePhotos, canSeeInternal, type PhotoScope } from "@/modules/listings";
import TABLE from "@/modules/listings/photos/bang-quyen-anh.json";

type Persona = keyof typeof TABLE.personas;
type State = (typeof TABLE.states)[number];

/** The scopes of the permission table (ontology/actions.yaml) for a persona's roles. */
const SCOPES: Record<string, { view: PhotoScope; viewInternal: PhotoScope; manage: PhotoScope }> = {
  ListAgent: { view: "company", viewInternal: "own", manage: "own" },
  BuyerAgent: { view: "company", viewInternal: null, manage: null },
  TeamLead: { view: "company", viewInternal: "company", manage: "company" },
  CompanyAdmin: { view: "company", viewInternal: null, manage: null },
};

/** Who keeps the unit's open listing in each state (null: nobody). */
const KEEPER: Record<State, Persona | null> = {
  held: "A",
  unheld: null,
  closed: null,
  changed: "B",
};

function answer(persona: Persona, state: State): string {
  const role = TABLE.personas[persona][0]!;
  const viewer = { ...SCOPES[role]!, userId: persona };
  const keeper = KEEPER[state] ?? null;
  const internal = canSeeInternal(viewer, keeper);
  const send = canChangePhotos(viewer, keeper, "Sendable");
  const intern = canChangePhotos(viewer, keeper, "Internal");
  const bits = [viewer.view !== null, internal, send, intern, send, intern, send, send && intern];
  return bits.map((b) => (b ? "1" : "0")).join("");
}

describe("anh-can-quyen (TypeScript twin)", () => {
  it("answers every cell of the written case table", () => {
    const cells = TABLE.states.flatMap((state) =>
      (Object.keys(TABLE.personas) as Persona[]).map((p) => [state, p] as const),
    );
    expect(cells).toHaveLength(20);
    expect(TABLE.actions).toHaveLength(8);
    for (const [state, p] of cells)
      expect(answer(p, state), `anh-can-quyen: ${p} ${state}`).toBe(
        (TABLE.answers as Record<string, Record<string, string>>)[state]![p],
      );
  });
});
