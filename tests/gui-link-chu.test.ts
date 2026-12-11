// Row 16 (gui-link): every sentence of sending units, read with the words of the label table, as design doc §4c
// writes them (docs/superpowers/specs/2026-12-08-gui-link-design.md).
import { describe, expect, it } from "vitest";

import { label } from "../src/modules/company-config";

import { SEND_COPY as C } from "../src/modules/sharing/ui/send-copy";

const u = label("Unit").toLocaleLowerCase("vi");
const sent = label("Sent");

describe("SEND_COPY", () => {
  it("the selection strip of Inventory", () => {
    expect(C.stripPicked(4, u)).toBe(`4 ${u} đã chọn`);
    expect(C.stripNotSendable(1, u)).toBe(`1 ${u} không gửi được`);
    expect(C.sendToCustomer(3)).toBe("Gửi cho khách (3)");
    expect(C.clear).toBe("Bỏ chọn");
    expect(C.pickLabel("1101", u)).toBe(`Chọn ${u} 1101`);
    expect(C.removeLabel("1101", u)).toBe(`Bỏ ${u} 1101 khỏi lần gửi`);
    expect(C.pickAllLabel(u)).toBe(`Chọn tất cả ${u} đang hiện`);
  });

  it("the «Gửi cho khách» panel", () => {
    expect(C.title(u)).toBe(`Gửi ${u}`);
    expect(C.panelTitle(3, u)).toBe(`Gửi cho khách · 3 ${u}`);
    expect(C.recipientHint(sent)).toBe(
      `Tên khách, không bắt buộc — để bạn nhận ra lần gửi ở ${sent}`,
    );
    expect(C.unitsHeading(3, u)).toMatch(
      new RegExp(`^${u.charAt(0).toLocaleUpperCase("vi")}.* sẽ gửi \\(3\\)$`),
    );
    expect(C.excludedOne("0905", "đang giao dịch")).toBe("0905 không gửi được vì đang giao dịch.");
    expect(
      C.excludedMany(
        [
          { code: "0905", why: "đang giao dịch" },
          { code: "1203", why: "chưa có giá" },
        ],
        u,
      ),
    ).toBe(`2 ${u} không gửi được: 0905 (đang giao dịch), 1203 (chưa có giá).`);
    expect(C.limit(30, 2, u)).toBe(`Một lần gửi tối đa 30 ${u} — bỏ bớt 2 ${u}.`);
  });

  it("the toast after a send opens with the name of the Sent screen", () => {
    expect(C.sent(sent, 3, u, "[Tên]")).toBe(`${sent} 3 ${u} cho [Tên]`);
    expect(C.sent(sent, 1, u)).toBe(`${sent} 1 ${u}`);
    expect(C.viewSent(sent)).toBe(`Xem ở ${sent}`);
  });
});
