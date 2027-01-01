// Row ZL-8 (gui-can-qua-zalo-cua-san, AC-8): a unit that went to a buyer in a message is not removed, and whoever asked is told in the
// words of the approved contract. What the database refuses is in tests/db; the door's answer is in listings/remove.test.ts.
import { describe, expect, it } from "vitest";

import { REMOVE_COPY } from "@/modules/listings/ui/record-parts/remove-copy";

describe("removing a unit that was sent to a buyer", () => {
  it("says so in the words of the contract, and not in those of a link", () => {
    expect(REMOVE_COPY.refused.sent("S1.03-0703")).toBe(
      "Chưa xoá được S1.03-0703: căn đã gửi cho khách qua Zalo của sàn. Hỏi Trưởng nhóm để biết lần gửi nào.",
    );
    expect(REMOVE_COPY.refused.shared("S1.03-0703")).toBe(
      "Chưa xoá được S1.03-0703: căn đã gửi cho khách trong một link.",
    );
  });
});
