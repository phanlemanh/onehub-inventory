// Row ZL-6 (tra-loi-thanh-ket-qua-goi, AC-2): every price in a sentence an owner wrote, read whole or not at all.
import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { hasUnreadPrice, priceBeside, pricesIn } from "@/modules/listings/price-in-text";

// Rounded: 4.1 * 1_000_000_000 is a hair under 4_100_000_000 in floating point.
const ty = (n: number) => Math.round(n * 1_000_000_000);
const tr = (n: number) => Math.round(n * 1_000_000);
const values = (text: string) =>
  pricesIn(text)
    .filter((p) => !p.bare)
    .map((p) => p.value);

const SPELLINGS: [string, number][] = [
  ["4 tỷ 1", ty(4.1)],
  ["bớt còn 4 tỷ 1 em nhé", ty(4.1)],
  ["4ty1", ty(4.1)],
  ["4t1", ty(4.1)],
  ["thôi đăng 4t15 đi e", ty(4.15)],
  ["4t ko dc đâu", ty(4)],
  ["4 tỏi 1", ty(4.1)],
  ["4,2 tỷ", ty(4.2)],
  ["gio ban 3.85 ty", ty(3.85)],
  ["3 tỷ 950", ty(3.95)],
  ["2ty750 nha", ty(2.75)],
  ["2 tỷ 750 triệu.", ty(2.75)],
  ["2 tỷ 50 triệu", ty(2.05)],
  ["chu ha con 4 ty ruoi", ty(4.5)],
  ["lên 4 tỷ rưỡi nhé", ty(4.5)],
  ["9 tỷ tròn", ty(9)],
  ["3.450.000.000 nha em", ty(3.45)],
  ["4200000000", ty(4.2)],
  ["ok vậy để 4100tr", ty(4.1)],
  ["4.100 triệu", ty(4.1)],
  ["15tr/tháng", tr(15)],
  ["9tr5 r e", tr(9.5)],
  ["8 triệu 500 nhé", tr(8.5)],
  ["8 triệu 500 nghìn", tr(8.5)],
  ["12 củ thôi", tr(12)],
  ["７ tỷ", ty(7)],
  ["4 tỷ 1".normalize("NFD"), ty(4.1)],
  ["4  tỷ\u00a0 1", ty(4.1)],
  ["4 tỷ từ hôm nay nhé", ty(4)],
  ["4 tỷ làm luôn nhé", ty(4)],
  ["4 tỷ 25/12 đăng", ty(4)],
  ["căn S1.01-0905 4,1 tỷ nhé", ty(4.1)],
  ["căn 0905 4,1 tỷ nhé", ty(4.1)],
  ["ban can 4 ty 1 nhe", ty(4.1)],
  ["giảm còn 12tr 1 tháng nhé", tr(12)],
  ["thứ hai tới xem nhà, 4 tỷ nhé", ty(4)],
];

const UNREAD = [
  "từ hôm nay a để 4 tỉ mốt nhé",
  "Hạ giá rao xuống năm tỷ hai nhé em.",
  "4 tỷ năm",
  "4 tỷ mấy",
  "4 mấy thôi",
  "4 tỷ hơn",
  "4 tỷ 50",
  "4,1 tỷ 5",
  "4 tỷ 2 căn",
  "ba tỷ",
  "4 tỷ 5 nghìn",
  "4 triệu 5 triệu",
  "4 tỷ, một trăm",
  "4 tỷ-1",
  "4 tỷ 1oo",
  "4ty1xx",
  "4tr5em",
  "4 rưỡi",
  "4 tỷ nửa",
  "4 phẩy 1",
  "4 tỷ 1 rưỡi",
  "4 tỷ 1 ngủ",
  "tỷ hai nhé",
  "3 trăm triệu",
];

// A price stands there, and beside it a number that is not accounted for: nobody may act on the price alone.
const BESIDE_UNREAD = [
  "3,9-4 tỷ nhé",
  "3,9/4 tỷ",
  "3/4 tỷ",
  "4-4,2 tỷ",
  "3 950 triệu nhé",
  "3 950 000 000",
  "4 tỷ, 1234567",
];

const NOT_PRICES = [
  "0900 000 012",
  "0900000012",
  "+84 900 000 012",
  "stk 0000 1234 5678",
  "căn 2PN",
  "tầng 16",
  "căn 0905",
  "S1.01-0905",
  "A1205",
  "12/3",
  "15h30",
  "1%",
  "2 căn",
  "16 tháng",
  "thứ 6",
  "80m2",
  "3 phòng ngủ",
  "ngày 20",
  "căn 75m2",
  "8 tối anh gọi",
  "15h anh gọi",
  "năm tới",
  "một tí anh gửi sổ",
  "thứ hai tới",
  "năm 2026",
  "tòa S1.02",
  "công ty em",
  "cong ty em",
];

describe("prices in a sentence", () => {
  it.each(SPELLINGS)("reads «%s» whole", (text, value) => {
    expect(values(text), `price cut short: «${text}»`).toEqual([value]);
    expect(hasUnreadPrice(text)).toBe(false);
  });

  it.each(UNREAD)("says that «%s» is not read whole", (text) => {
    expect(values(text), `price cut short: «${text}»`).toEqual([]);
    expect(hasUnreadPrice(text)).toBe(true);
  });

  it.each(BESIDE_UNREAD)("does not pass over a number it cannot read in «%s»", (text) => {
    expect(hasUnreadPrice(text), `price cut short: «${text}»`).toBe(true);
  });

  it.each(NOT_PRICES)("finds no price in «%s»", (text) => {
    expect(pricesIn(text)).toEqual([]);
    expect(hasUnreadPrice(text)).toBe(false);
  });

  it("finds two prices, each where it stands in the text as typed", () => {
    const text = "Không phải 4 tỷ 2, giờ anh bán 4,1 tỷ nhé";
    expect(pricesIn(text).map((p) => [text.slice(p.at, p.end), p.value])).toEqual([
      ["4 tỷ 2", ty(4.2)],
      ["4,1 tỷ", ty(4.1)],
    ]);
    const apart = text.normalize("NFD");
    expect(pricesIn(apart).map((p) => apart.slice(p.at, p.end).normalize("NFC"))).toEqual([
      "4 tỷ 2",
      "4,1 tỷ",
    ]);
  });

  it("takes a number alone for a price only beside a list price", () => {
    const one = (text: string) => pricesIn(text)[0]!;
    const sale = (listPrice: number | null) => ({ listPrice, transaction: "sale" as const });
    const lease = (listPrice: number) => ({ listPrice, transaction: "lease" as const });
    expect(one("4.1 nhé em")).toMatchObject({ bare: true, value: 4.1 });
    expect(priceBeside(one("4.1 nhé em"), sale(ty(4.2)))).toBe(ty(4.1));
    expect(priceBeside(one("4,1"), sale(ty(9)))).toBeNull();
    expect(priceBeside(one("4,1"), sale(null))).toBeNull();
    expect(priceBeside(one("để 16 đi em"), lease(tr(15)))).toBe(tr(16));
    expect(priceBeside(one("12 nhé"), lease(tr(10)))).toBe(tr(12));
    expect(priceBeside(one("12,1 nhé"), lease(tr(10)))).toBeNull();
    // «12t» for a rent is not twelve billion.
    expect(priceBeside(one("12t nhé"), lease(tr(12)))).toBeNull();
    // «giảm 2 triệu» off a rent of 12 is not a rent of 2, and a price past double is not one either.
    expect(priceBeside(one("giảm 2 triệu"), lease(tr(12)))).toBeNull();
    expect(priceBeside(one("4 tỷ"), sale(ty(1.9)))).toBeNull();
    expect(priceBeside(one("4 tỷ"), sale(ty(2)))).toBe(ty(4));
    expect(priceBeside(one("4 tỷ"), sale(ty(8)))).toBe(ty(4));
  });

  it("reads the price of every sample answer that changes one, or says it cannot", () => {
    const messages = JSON.parse(
      readFileSync("_acceptance/tra-loi-thanh-ket-qua-goi/evidence/mau-tin.json", "utf8"),
    ) as { id: string; reply: string[]; expect: { price?: number } }[];
    const priced = messages.filter((m) => m.expect.price !== undefined);
    expect(priced).toHaveLength(26);
    const silent = priced.filter((m) => m.reply.some(hasUnreadPrice)).map((m) => m.id);
    expect(silent).toEqual(["m-032", "m-042"]);
    for (const m of priced.filter((x) => !silent.includes(x.id)))
      expect(new Set(m.reply.flatMap(values)), m.id).toEqual(new Set([m.expect.price]));
  });
});
