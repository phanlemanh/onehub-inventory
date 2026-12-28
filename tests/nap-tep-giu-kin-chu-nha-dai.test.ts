// Measures of the row nap-tep-giu-kin-chu-nha that look at a whole class instead of its samples (round 3's findings):
// long headings, what rounds one and two dropped, and the two closed lists of the contract, word by word.
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { fold } from "@/modules/company-config";
import {
  isOwnerHeader as ownerRule,
  ORDINARY_PHONE,
  ORDINARY_TEL,
} from "@/modules/imports/targets";

import { inParts, remembered, slicePart } from "./fixtures/giu-kin-chu-nha/chia-phan";
import { roundOneRule } from "./fixtures/giu-kin-chu-nha/luat-vong-1";
import { roundTwoRule } from "./fixtures/giu-kin-chu-nha/luat-vong-2";

const FIXTURES = join(import.meta.dirname, "fixtures", "giu-kin-chu-nha");
const read = <T>(name: string) => JSON.parse(readFileSync(join(FIXTURES, name), "utf8")) as T;
const ORDINARY = read<Record<"tel" | "phone" | "rieng", string[]>>("ten-thuong.json");
const WRITTEN = read<Record<"chuaCum" | "canhChuaCum", string[]>>("cach-viet.json");

type Rule = (header: string) => boolean;
const isOwnerHeader = remembered(ownerRule);
const missedBy = (rule: Rule, headers: readonly string[]) => headers.filter((h) => !rule(h));

const NAMES = ["Stella", "Hotel", "OFFICETEL", "Hometel", "USDT", "Interphone"].map((n) =>
  n === "OFFICETEL" ? "Officetel" : n,
);
const LONGEST_HEADER = 200; // imports-http.ts takes no longer one
/** Words of a sheet's title that name nobody: the sixty letters the rule once read are passed many times over. */
const TITLE =
  "bảng hàng dự án khu đô thị mới phía Nam giai đoạn hai mở rộng cập nhật tháng này gồm các căn đang mở bán đợt cuối năm theo quyết định mới nhất toà phía đông thành phố";
const titles = TITLE.split(" ").map((_, i, all) => all.slice(0, i + 1).join(" "));
const DASHES = [1, 20, 59, 60, 61, 120, 170].map((n) => "-".repeat(n));

const OWNER_COLUMNS =
  "Chủ|CHỦ|chu|Căn của chủ|chính chủ|Vợ chủ|chủ mới|Owner|LANDLORD|lessor|seller|vendor|Owners|của chủ|Tên của chủ|gia chủ|người chủ|chủ hộ|Chủ nhà|Tên chủ|SĐT|SDT|Tel|Zalo".split(
    "|",
  );
/** Held under a name only, where a merged heading stands over them. */
const NAME_COLUMNS = ["Tên 1", "Họ tên", "Tên", "Họ và tên"];
const ORDINARY_COLUMNS =
  "Giá bán|DT|Tầng|Mã căn|Ghi chú|Pháp lý|chủ đầu tư|Chủ đầu tư|CHỦ QUYỀN|chủ trì|chu kỳ|Chu vi".split(
    "|",
  );
/** A name and a column with the title between them, over or beside each other, either one first. */
const ways = (name: string, title: string, column: string) =>
  [
    `${name} ${title} · ${column}`,
    `${title} ${name} · ${column}`,
    `${name} ${title} ${column}`,
    `${column} ${title} ${name}`,
    `${column} ${title} · ${name}`,
  ].filter((h) => h.length <= LONGEST_HEADER);
/** The same words typed with every space dropped: a heading is read that way wherever the rule reads it. */
const alsoGlued = (columns: readonly string[]) => [
  ...new Set(columns.flatMap((c) => [c, c.replaceAll(" ", "")])),
];
const between = (columns: readonly string[], names: readonly string[] = NAMES) =>
  names.flatMap((n) => titles.flatMap((t) => columns.flatMap((c) => ways(n, t, c))));

/** The words for a person as the contract writes them; a gap here is a gap in the measure, not in the rule. */
const OWNERS = ["chủ", "owner", "landlord", "lessor", "seller", "vendor"];
const PEOPLE = [
  ..."khách|khách hàng|khách mua|khách thuê|khách cọc|buyer|client|customer|guest|tenant".split(
    "|",
  ),
  ..."contact|LH|Mr|Mrs|Ms|anh|chị|ông|bà|vợ|đại diện|bên A|bên B".split("|"),
  ...["người", "bên"].flatMap((who) =>
    "bán|mua|nhà|thuê|cho thuê|sở hữu|đại diện|đứng tên".split("|").map((what) => `${who} ${what}`),
  ),
];
/** What the contract says is nobody, read without marks: the rule takes both ways of typing it. */
const NOBODY =
  /(?<![a-z])(?:chu ?(?:dau ?tu|quyen|tri|truong|dong|de|yeu|the|ky|vi|trinh)|khach ?san|(?:phong|nha) khach|ghi ?chu)(?![a-z])/g;

describe("nap-tep-giu-kin-chu-nha · whole classes", () => {
  const long = inParts(NAMES.length, (k) => {
    const names = [NAMES[k]!];
    const held = [
      ...between(alsoGlued(OWNER_COLUMNS), names),
      ...names.flatMap((n) =>
        titles.flatMap((t) => NAME_COLUMNS.flatMap((c) => ways(n, t, c).slice(0, 1))),
      ),
    ];
    const free = between(alsoGlued(ORDINARY_COLUMNS), names);
    return {
      asked: [held.length, free.length] as const,
      missed: missedBy(isOwnerHeader, held),
      taken: free.filter(isOwnerHeader),
    };
  });
  it.each(long.each)(
    "E4 · a title of any length between a name and a column, name %i of %i",
    (_n, _of, k) => {
      expect(long.part(k).missed).toEqual([]);
      expect(long.part(k).taken).toEqual([]);
    },
  );
  it("E4 · a title of any length between a name and a column never changes the answer", () => {
    const sum = (at: 0 | 1) => long.all().reduce((n, part) => n + part.asked[at], 0);
    expect(sum(0)).toBeGreaterThan(10_000);
    expect(sum(1)).toBeGreaterThan(5_000);
    expect(long.all().flatMap((part) => [...part.missed, ...part.taken])).toEqual([]);
  });

  it("E4 · a row of dashes of any length is no distance between a name and a person", () => {
    const apart = NAMES.flatMap((n) =>
      DASHES.flatMap((d) =>
        [...OWNERS, "người bán", "khách", "Tenant"].flatMap((p) => [
          `${n} ${d} ${p}`,
          `${p} ${d} ${n}`,
        ]),
      ),
    ).filter((h) => h.length <= LONGEST_HEADER);
    expect(missedBy(isOwnerHeader, apart)).toEqual([]);
    expect(isOwnerHeader(`Stella ${DASHES[3]} Giá bán`)).toBe(false);
    // However many of the names stand first.
    for (const many of [19, 20, 21, 30])
      expect(isOwnerHeader(`${"Hotel ".repeat(many)}Telkhách`)).toBe(true);
  });

  it("E4 · red: a rule that reads sixty letters lets long headings through, and rounds one and two let some", () => {
    const short: Rule = (h) => isOwnerHeader(h.slice(0, 60)) || isOwnerHeader(h.slice(-10));
    const over = titles.slice(12).map((t) => `Hotel ${t} · Căn của chủ`);
    expect(missedBy(short, over).length).toBeGreaterThan(5);
    expect(missedBy(isOwnerHeader, over)).toEqual([]);
  });

  it("E4 · the two closed lists are the lists of the contract, no word more and no word less", () => {
    expect([...ORDINARY_TEL].toSorted()).toEqual([...ORDINARY.tel].toSorted());
    expect([...ORDINARY_PHONE].toSorted()).toEqual([...ORDINARY.phone, "usdt"].toSorted());
  });

  it("E4 · every word for a person that the contract writes shuts each ordinary word beside it", () => {
    expect([OWNERS.length, PEOPLE.length]).toEqual([6, 39]);
    const typed = (s: string) => [s, s.toUpperCase(), s[0]!.toUpperCase() + s.slice(1)];
    const beside = NAMES.flatMap((n) =>
      [...OWNERS, ...PEOPLE].flatMap((p) =>
        alsoGlued(typed(p)).flatMap((t) => [
          `${n} ${t}`,
          `${t} ${n}`,
          `${n}: ${t}`,
          `${n} ${t} Nam`,
        ]),
      ),
    );
    expect(NAMES.filter(isOwnerHeader)).toEqual([]); // each name goes in alone, so the person is what shuts it
    expect(missedBy(isOwnerHeader, beside)).toEqual([]);
  });

  const words = [...ORDINARY.tel, ...ORDINARY.phone, "usdt"].join("|");
  const listed = new RegExp(`(?<!\\p{L})(?:${words})(?!\\p{L})`, "giu");
  const asTyped = new RegExp(`(?<!\\p{L})(?:${ORDINARY.rieng.join("|")})(?!\\p{L})`, "gu");
  // A capital after a small letter shows where a space was dropped: «hotelsTầng» is read as two words.
  const plain = (h: string) =>
    h
      .replace(/(\p{Ll})(?=\p{Lu})/gu, "$1 ")
      .replace(listed, "x")
      .replace(asTyped, "x");
  // A phone or an owner shuts the word from anywhere, a guest only from beside it; «x» is where the word stood.
  const contact =
    /(?<![a-z])(?:sdt|tel|phone|zalo)(?![a-z])|chu(?:ho|moi|nha)?(?![a-z])|owner|landlord|lessor|seller|vendor/;
  const guest =
    /(?<![a-z])x[^a-z]+(?:khach|(?:nguoi|ben) ?ban)(?![a-z])|(?:khach(?: ?thue)?|(?:nguoi|ben) ?ban)[^a-z]+x(?![a-z])/;
  /** What may never be opened: a phone or a person beside the word, or a column that is held without the word. */
  const isWrong = (h: string) => {
    const rest = plain(h);
    const column = h.includes(" · ") ? h.slice(h.lastIndexOf(" · ") + 3) : "";
    if (
      !/(?<!\p{L})x(?!\p{L})/u.test(rest) ||
      roundTwoRule(rest) ||
      (column !== "" && roundTwoRule(plain(column)))
    )
      return true;
    const text = fold(rest).replace(NOBODY, " ");
    // A column of its own about a guest or a seller goes the way it goes alone: a limit written in gioi-han.md.
    const isGuestsColumn = / · (?:khach|khach ?thue|(?:nguoi|ben) ?ban)$/.test(fold(h));
    return contact.test(text) || (guest.test(text) && !isGuestsColumn);
  };
  it("E4 · the filter of what may never be opened knows a bad header from a good one", () => {
    // The filter itself, first: typed with marks or without, near or far, in a column of its own or not.
    const bad =
      "Stella SDT|SDT Stella|STELLA KHACH|Hotel chu|stella chủ|Stella · Tên 1|Interphone · Họ tên|Montela|Hotel tel|USDT owner|Vợchủ Stella|Stella · Têncủachủ|Ngườibán Hotel|chuho Stella".split(
        "|",
      );
    expect(bad.filter((h) => !isWrong(h))).toEqual([]);
    expect(["Stella", "Giá USDT", "Hotel chủ đầu tư", "Stella · Khách"].filter(isWrong)).toEqual(
      [],
    );
  });

  const letters = (s: string) =>
    s.normalize("NFD").replace(/\p{M}/gu, "").replace(/đ/g, "d").replace(/Đ/g, "D");
  const cols = alsoGlued([
    ...[...OWNER_COLUMNS, ...NAME_COLUMNS, ...ORDINARY_COLUMNS],
    ...["Khách", "Khách thuê", "Người bán", "Bên bán", "Tên người bán"],
  ]);
  const listedWords = [...ORDINARY.tel, ...ORDINARY.phone, ...ORDINARY.rieng];
  const near = (some: readonly string[]) =>
    some.flatMap((w) =>
      cols.flatMap((c) =>
        ["", " ", "-", " · "].flatMap((by) => [w + by + c, c + by + w, letters(w + by + c)]),
      ),
    );
  const NEAR_PARTS = 6;
  // Asked of the rule of today first: what it holds was never opened, whatever the rules of before said of it.
  const opened = inParts(NEAR_PARTS + NAMES.length + 1, (k) => {
    const some =
      k < NEAR_PARTS
        ? near(slicePart(listedWords, k, NEAR_PARTS))
        : k < NEAR_PARTS + NAMES.length
          ? between(cols, [NAMES[k - NEAR_PARTS]!])
          : [...WRITTEN.chuaCum, ...WRITTEN.canhChuaCum];
    const free = [...new Set(some)].filter((h) => !isOwnerHeader(h));
    const [one, two] = [free.filter(roundOneRule), free.filter(roundTwoRule)];
    return {
      one: one.length,
      two: two.length,
      wrong: [...new Set([...one, ...two])].filter(isWrong),
    };
  });
  it.each(opened.each)(
    "E4 · what round one or round two dropped, part %i of %i, goes in only for a word of the list",
    (_n, _of, k) => {
      expect(opened.part(k).wrong).toEqual([]);
    },
  );
  it("E4 · what round one or round two dropped goes in only for a word of the list, with nobody named in it", () => {
    // A rule that opens nothing would prove nothing.
    for (const round of ["one", "two"] as const)
      expect(opened.all().reduce((n, part) => n + part[round], 0)).toBeGreaterThan(50);
    expect(opened.all().flatMap((part) => part.wrong)).toEqual([]);
  });
});
