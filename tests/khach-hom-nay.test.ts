// Row ZL-8a (ket-ban-va-nhan-tin-khach, eval E12): whoever owns the unit buys as well, and what they answered is on no side yet.
// Today says the sentence the inbox says (AC-12), word for word from the state table, and no longer that it waits for the owner.
import { expect, it } from "vitest";

import type { Listing } from "@/generated/ontology";
import type { AskMark } from "@/modules/messaging";
import { byAsk } from "@/modules/workspace/ask-order";
import { askLine } from "@/modules/workspace/ui/today-copy";

const AT = "2026-12-28T02:30:00.000Z";
const held: AskMark = { kind: "held", at: AT };

it("says that something came and who is looking, and not that it waits for the owner", () => {
  expect(askLine(held, new Date(AT))).toEqual({ text: "Có tin mới, Trưởng nhóm đang xem." });
});

it("stands with the rows that only wait: there is nothing in it for this person to do", () => {
  const of = (id: string) => ({ listing: { id } as Listing });
  const rows = byAsk([of("held"), of("new"), of("waiting")], {
    held,
    waiting: { kind: "waiting", at: AT },
  });
  expect(rows.map((row) => row.listing.id)).toEqual(["new", "held", "waiting"]);
});
