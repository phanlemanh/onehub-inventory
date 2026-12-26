// Whose relation with the chat app the sample company shows a page (rows ZL-4 and ZL-3): the owners of the units one keeps, or for
// a team lead everybody who does not only buy. The database has the same rule: tests/db/giao-quyen-tim-moi.db.test.ts.
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { buildSampleContacts } from "@/modules/contacts";

import { sampleInventoryData } from "./inventory-sample-data";
import { samplePeople } from "./zalo-people";

const data = sampleInventoryData();
const { contacts, owners } = buildSampleContacts({
  companyId: "",
  listingIds: data.current.map((l) => l.id),
});
const shown = (scope: "own" | "company") =>
  Object.keys(samplePeople(data, "found-before", scope)!.relations!);

describe("the owners of the sample company on the chat app", () => {
  it("a list agent: the owners of the units they keep, and nobody else", () => {
    const kept = owners.filter((o) => data.keepers[o.listingId]?.kind === "viewer");
    expect(new Set(shown("own"))).toEqual(new Set(kept.map((o) => o.contactId)));
    expect(shown("own").length).toBeLessThan(new Set(owners.map((o) => o.contactId)).size);
  });

  it("a team lead: every owner, also one who buys too, and nobody who only buys", () => {
    const buyers = contacts.filter((c) => c.contactTypes === "Buyer").map((c) => c.id);
    expect(buyers.length).toBeGreaterThan(0);
    expect(new Set(shown("company"))).toEqual(
      new Set(contacts.map((c) => c.id).filter((id) => !buyers.includes(id))),
    );
  });

  it("no state asked for: the sample company is not connected", () => {
    expect(samplePeople(data, undefined, "company")).toBeNull();
  });
});
