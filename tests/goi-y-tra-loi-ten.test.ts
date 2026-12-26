// Row ZL-6 (tra-loi-thanh-ket-qua-goi, AC-7): a reply leaves only when the names to hide in it could be read.
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import type { DbClient } from "@/modules/identity/server";
import { namesFor } from "@/modules/messaging/reply/store";

/** A database that answers by the table or the function asked. */
const having = (contacts: string[], members: string[]): DbClient => ({
  query: async (text) => {
    const rows = text.includes("from contacts")
      ? contacts.map((name) => ({ id: "c", name, phones: 1 }))
      : text.includes("reply_names_to_hide")
        ? members.map((name) => ({ name }))
        : [];
    return { rows, rowCount: rows.length };
  },
  release: () => undefined,
});
const names = (contacts: string[], members: string[]) =>
  namesFor(having(contacts, members), { id: "t", contactId: "c", locked: false }, []);

describe("the names hidden before a reply leaves", () => {
  it("are the owner's and the company's", async () => {
    expect(await names(["Mẫu"], ["Thử"])).toEqual({ owner: ["Mẫu"], company: ["Thử"] });
  });

  it.each<[what: string, contacts: string[], members: string[]]>([
    ["the owner", [], ["Thử"]],
    ["the owner's name", [" "], ["Thử"]],
    ["the people of the company", ["Mẫu"], []],
  ])("are not known when %s cannot be read, and that is said", async (_what, contacts, members) => {
    expect(await names(contacts, members), "sent without knowing whom to hide").toBeNull();
  });
});
