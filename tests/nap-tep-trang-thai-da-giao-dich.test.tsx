// Row NT-S (nap-tep-trang-thai-da-giao-dich): a status cell of a file that says the unit is already dealt with. The words
// come from the contract, typed here by hand, never read from the code.
import { describe, expect, it } from "vitest";

import { saysDealt } from "@/modules/imports/deal-words";

describe("which status cells say the unit is dealt with (AC-4, AC-5)", () => {
  it.each([
    "đã cọc",
    "cọc rồi",
    "đặt cọc",
    "deposit",
    "đang giao dịch",
    "đang thuê",
    "đã cho thuê",
    "đã thuê",
    "off market",
    "đã bán",
    "bán rồi",
    "sold",
    "cọc",
    "thuê",
    "off",
  ])("%s, in any case, with or without marks and punctuation", (word) => {
    const bare = word.normalize("NFD").replace(/\p{M}/gu, "").replace(/đ/g, "d");
    for (const cell of [word, word.toUpperCase(), bare, ` ${word}. `, `(${word})`])
      expect([cell, saysDealt(cell)]).toEqual([cell, true]);
  });

  it.each([
    "Đã cọc - gọi lại sau",
    "Khách đang thuê tới tháng 6",
    "Đang bán, đã cọc",
    "Available / sold",
    "Đã bán T11/2024",
    "Deposit paid",
    "Chưa cọc, đã bán",
    "Đang bán; cọc",
    "Đang bán - off",
    "Bán/Thuê",
  ])("a whole phrase in the cell or in one part of it: %s", (cell) => {
    expect(saysDealt(cell)).toBe(true);
  });

  it.each([
    "",
    "-",
    "Chưa cọc",
    "Không đặt cọc",
    "Chưa bán",
    "Cho thuê",
    "Đang cho thuê",
    "Còn hàng",
    "Đang bán",
    "Tạm ngừng",
    "Giữ chỗ",
    "Official",
    "Unsold",
    "Cọc tre",
  ])("anything else is not: %s", (cell) => {
    expect(saysDealt(cell)).toBe(false);
  });

  it("break: a phrase matched as a string of letters takes «Unsold» for sold", () => {
    expect("unsold".includes("sold")).toBe(true);
    expect(saysDealt("Unsold")).toBe(false);
  });
});
