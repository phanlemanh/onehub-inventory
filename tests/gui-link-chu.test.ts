// Row 16 (gui-link): every sentence of sending units, read with the words of the label table, as design doc §4c
// writes them (docs/superpowers/specs/2026-12-08-gui-link-design.md).
import { describe, expect, it } from "vitest";

import { label } from "../src/modules/company-config";

import { SEND_COPY as C } from "../src/modules/sharing/ui/send-copy";

const u = label("Unit").toLocaleLowerCase("vi");

describe("SEND_COPY", () => {
  it("the selection strip of Inventory", () => {
    expect(C.stripPicked(4, u)).toBe(`4 ${u} đã chọn`);
    expect(C.stripNotSendable(1, u)).toBe(`1 ${u} không gửi được`);
    expect(C.sendToCustomer(3)).toBe("Gửi cho khách (3)");
    expect(C.clear).toBe("Bỏ chọn");
    expect(C.pickLabel("1101", u)).toBe(`Chọn ${u} 1101`);
    expect(C.pickAllLabel(u)).toBe(`Chọn tất cả ${u} đang hiện`);
  });

  // Row 16a: the panel's own words moved to copy-text.ts (tests/chep-cho-khach-ngan.test.tsx); the link, the recipient
  // and the toast after a send left the product (decision 0078).
  it("the button of Sent and the limit of one send", () => {
    expect(C.title(u)).toBe(`Gửi ${u}`);
    expect(C.limit(30, 2, u)).toBe(`Một lần gửi tối đa 30 ${u} — bỏ bớt 2 ${u}.`);
  });
});
