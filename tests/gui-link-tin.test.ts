// Row 16 (gui-link) E10: the message the share sheet opens with says how many units, in the product's own word, and
// nothing about any one of them — no unit number, list price, owner's phone or agent's name (SP-4). The limits of a
// send refuse a recipient name over 80 characters and a message over 1 000.
import { describe, expect, it } from "vitest";

import { label } from "../src/modules/company-config";
import {
  RECIPIENT_NAME_MAX,
  SEND_MESSAGE_MAX,
  checkSendDraft,
  defaultSendMessage,
} from "../src/modules/sharing";

/** A made-up unit as the sender sees it on Inventory: everything the message must not carry. */
interface SampleUnit {
  unitNumber: string;
  listPrice: string;
  ownerPhone: string;
  agentName: string;
}

const UNITS: SampleUnit[] = Array.from({ length: 30 }, (_, i) => ({
  unitNumber: `T${String(i + 1).padStart(2, "0")}-0905`,
  listPrice: `${(3.25 + i / 10).toFixed(2)} tỷ`,
  ownerPhone: `0900 000 0${String(i).padStart(2, "0")}`,
  agentName: `[Tên] đầu chủ ${i + 1}`,
}));

const unitWord = label("Unit").toLocaleLowerCase("vi");

type Build = (units: readonly SampleUnit[], unitWord: string, recipientName?: string) => string;

/** What the measure says of a message maker: nothing when the message is clean, else what it carries. */
function judge(build: Build): string[] {
  const problems = new Set<string>();
  for (const n of [1, 2, 30]) {
    const units = UNITS.slice(0, n);
    for (const name of [undefined, "[Tên]"]) {
      const message = build(units, unitWord, name);
      if (!message.includes(`${n} ${unitWord}`))
        problems.add(`message does not say ${n} ${unitWord}`);
      for (const u of units) {
        if (message.includes(u.unitNumber)) problems.add("message carries a unit number");
        if (message.includes(u.listPrice)) problems.add("message carries a list price");
        if (message.includes(u.ownerPhone)) problems.add("message carries the owner's phone");
        if (message.includes(u.agentName)) problems.add("message carries the agent's name");
      }
    }
  }
  return [...problems];
}

const real: Build = (units, word, name) => defaultSendMessage(units.length, word, name);

describe("the message of a send (E10)", () => {
  it("says the number of units in the product's word, and nothing about any one unit", () => {
    expect(unitWord).not.toBe("");
    expect(judge(real)).toEqual([]);
  });

  it("control: the strings the message must not carry are in what it is built from", () => {
    const all = UNITS.flatMap((u) => [u.unitNumber, u.listPrice, u.ownerPhone, u.agentName]);
    expect(all.length).toBe(120);
    expect(new Set(all).size).toBe(120);
  });

  it("greets the recipient by name when the sender gave one, else anh/chị", () => {
    expect(defaultSendMessage(2, unitWord, "[Tên]")).toBe(
      `Em gửi [Tên] 2 ${unitWord} đang bán, [Tên] xem ở link dưới ạ.`,
    );
    expect(defaultSendMessage(1, unitWord, "  ")).toBe(
      `Em gửi anh/chị 1 ${unitWord} đang bán, anh/chị xem ở link dưới ạ.`,
    );
  });

  it("break: a message that lists the unit numbers is named", () => {
    const leaky: Build = (units, word, name) =>
      `${real(units, word, name)} ${units.map((u) => u.unitNumber).join(", ")}`;
    expect(judge(leaky)).toEqual(["message carries a unit number"]);
  });
});

describe("the limits of a send (E10)", () => {
  const ok = { listingIds: ["a"], recipientName: "", message: "" };

  it("a recipient name of 80 characters passes, of 81 is refused", () => {
    expect(RECIPIENT_NAME_MAX).toBe(80);
    expect(checkSendDraft({ ...ok, recipientName: "ă".repeat(80) })).toBeNull();
    expect(checkSendDraft({ ...ok, recipientName: "ă".repeat(81) })).toBe("recipient-too-long");
  });

  it("a message of 1 000 characters passes, of 1 001 is refused", () => {
    expect(SEND_MESSAGE_MAX).toBe(1000);
    expect(checkSendDraft({ ...ok, message: "ạ".repeat(1000) })).toBeNull();
    expect(checkSendDraft({ ...ok, message: "ạ".repeat(1001) })).toBe("message-too-long");
  });

  it("no unit and more than 30 units are refused", () => {
    expect(checkSendDraft({ ...ok, listingIds: [] })).toBe("no-listings");
    expect(checkSendDraft({ ...ok, listingIds: UNITS.map((u) => u.unitNumber) })).toBeNull();
    expect(checkSendDraft({ ...ok, listingIds: [...UNITS.map((u) => u.unitNumber), "x"] })).toBe(
      "too-many-listings",
    );
  });
});
