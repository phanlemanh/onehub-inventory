// The finder of personal data in a cell (row NT-C4) by itself, before anything calls it: what is sure, what a person is
// asked about and what is ordinary, by class. Phones are placeholders: their heads belong to nobody (030, 050, 071, 080)
// or are the repository's own (0900 000 0xx, 024 0000 00xx), and are put together here, never written out.
import { describe, expect, it } from "vitest";

import {
  cleanDraft,
  isPersonalWhy,
  keptText,
  learnsPersonal,
  learnsPersonalCode,
  PERSONAL_KINDS,
  personalIn,
  PUT_IN_LISTING,
  withoutPersonal,
  type ColumnReading,
} from "./personal-cell";

const READINGS: readonly ColumnReading[] = ["words", "amounts", "counts", "none"];
const at = (reads: ColumnReading, header = "Ghi chú") => ({ header, reads });

const MOBILES = ["30", "50", "71", "80", "90"].map((head) => `${head}${"0".repeat(5)}11`);
const LANDLINES = ["24", "28", "236", "299"].map((area) => area.padEnd(8, "0") + "17");
const NUMBERS = [...MOBILES, ...LANDLINES];

/** Every way to cut a text in groups of the given sizes. */
const grouped = (digits: string, shape: string, sign: string) => {
  let from = 0;
  return shape
    .split("-")
    .map((size) => digits.slice(from, (from += Number(size))))
    .join(sign);
};
const SIGNS = [" ", ".", "-"];
const MOBILE_SHAPES = ["10", "4-3-3", "3-3-4", "4-2-2-2", "4-6", "3-7"];
const LANDLINE_SHAPES = ["11", "3-4-4", "4-3-4", "4-7", "3-8"];
const ABROAD_SHAPES = ["9", "3-3-3", "2-3-4", "3-2-2-2", "3-6", "2-7"];
const WORDS_AROUND: readonly (readonly [string, string])[] = [
  ["", ""],
  ["zalo ", ""],
  ["", ", gọi sau 5h"],
  ["Nhà đẹp, gọi ", " đồng ý"],
  ["chủ nhà [Tên]: ", " Đ. [Tên]"],
  ["", " đồng chủ nhà"],
];

describe("a cell that surely holds a phone", () => {
  const written = [
    ...MOBILES.flatMap((n) =>
      MOBILE_SHAPES.flatMap((shape) => SIGNS.map((sign) => grouped(`0${n}`, shape, sign))),
    ),
    ...MOBILES.flatMap((n) =>
      ["+84", "0084"].flatMap((code) =>
        ABROAD_SHAPES.flatMap((shape) =>
          SIGNS.map((sign) => `${code}${sign}${grouped(n, shape, sign)}`),
        ),
      ),
    ),
    ...LANDLINES.filter((n) => n.length === 10).flatMap((n) =>
      LANDLINE_SHAPES.flatMap((shape) => SIGNS.map((sign) => grouped(`0${n}`, shape, sign))),
    ),
  ];

  it("the matrix holds every number, shape and sign", () => {
    expect(written).toHaveLength(5 * 6 * 3 + 5 * 2 * 6 * 3 + 4 * 5 * 3);
  });

  it.each(READINGS)("read as %s it is a phone, whatever the words around it", (reads) => {
    const missed = written.flatMap((phone) =>
      WORDS_AROUND.map(([before, after]) => `${before}${phone}${after}`).filter(
        (cell) => personalIn(cell, at(reads))[0] !== "phone-in-cell",
      ),
    );
    expect(missed, "phone cell not marked").toEqual([]);
  });
});

describe("a cell that may hold a phone", () => {
  /** Cut anywhere, with any sign: seven signs nobody lists, on every number without its first zero or with a bare 84. */
  const ODD = [",", "/", "_", " - ", "  ", "·", "\n"];
  const written = NUMBERS.flatMap((n) =>
    [n, `84${n}`].flatMap((digits) => [
      digits,
      ...ODD.flatMap((sign) =>
        Array.from(
          { length: digits.length - 1 },
          (_, i) => `${digits.slice(0, i + 1)}${sign}${digits.slice(i + 1)}`,
        ),
      ),
    ]),
  );

  it("in words is never taken for ordinary", () => {
    const missed = written.flatMap((digits) =>
      WORDS_AROUND.map(([before, after]) => `${before}${digits}${after}`).filter(
        (cell) => personalIn(cell, at("words")).length === 0,
      ),
    );
    expect(missed, "phone cell not marked").toEqual([]);
    expect(written.length).toBeGreaterThan(1_000);
  });

  it.each(["amounts", "none"] as const)("alone in a column read as %s is asked about", (reads) => {
    for (const n of NUMBERS)
      for (const digits of [n, `84${n}`])
        expect(personalIn(digits, at(reads, "Giá")), digits).toEqual(["phone-maybe"]);
  });

  it("in a column of counts is a mobile or a number with 84, and never a landline without its zero", () => {
    for (const n of MOBILES)
      for (const digits of [n, `84${n}`])
        expect(personalIn(digits, at("counts", "PN")), digits).toEqual(["phone-maybe"]);
    for (const n of LANDLINES) {
      expect(personalIn(n, at("counts", "PN")), n).toEqual([]);
      expect(personalIn(`84${n}`, at("counts", "PN")), n).toEqual(["phone-maybe"]);
    }
    expect(personalIn("2147483647", at("counts", "PN"))).toEqual([]);
  });

  it("a round sum in a column of amounts is money, and is doubted where nobody gave the column a target", () => {
    const round = `9${"0".repeat(8)}`;
    expect(personalIn(round, at("amounts", "Giá"))).toEqual([]);
    expect(personalIn(round, at("counts", "PN"))).toEqual([]);
    expect(personalIn(round, at("none"))).toEqual(["phone-maybe"]);
    expect(personalIn(round, at("words"))).toEqual(["phone-maybe"]);
  });
});

describe("a mail address", () => {
  // The redaction reads numbers first: nine digits around the sign are one account to it, and the address is gone.
  it("is found, and leaves nothing of itself on the record, with digits on both sides of its sign", () => {
    for (const mail of ["mau123456@163.com", "mau12@3456789.example.com"]) {
      expect(personalIn(mail, at("words"))[0], mail).toBe("email-in-cell");
      expect(keptText(mail, at("words")), mail).not.toMatch(/mau|com/);
    }
  });
  const MAILS = ["mau@example.com", "a.mau+nha@mail.example.org", "MAU_01@EXAMPLE.COM"];
  const AROUND = [
    ["", ""],
    ["mail:", ""],
    ["chủ nhà (", ")"],
    ["Nhà đẹp, ", ", gọi sau"],
    ["liên hệ <", ">"],
  ] as const;

  it.each(READINGS)(
    "is found in a column read as %s and leaves no trace on the record",
    (reads) => {
      for (const mail of MAILS)
        for (const [before, after] of AROUND) {
          const cell = `${before}${mail}${after}`;
          expect(personalIn(cell, at(reads)), cell).toEqual(["email-in-cell"]);
          expect(keptText(cell, at(reads)), cell).not.toMatch(/@|example/i);
        }
    },
  );

  it("typed with full-width signs is one too", () => {
    expect(personalIn("mau＠example．com", at("words"))).toEqual(["email-in-cell"]);
  });

  it("is not a price a unit, a floor or an at sign alone", () => {
    for (const cell of ["2PN @ 4,65 tỷ", "@12", "giá tốt @ tầng 5"])
      expect(personalIn(cell, at("words")), cell).toEqual([]);
  });

  it("beside a phone gives both reasons, the phone first", () => {
    const cell = "mau@example.com, 0900 000 011";
    expect(personalIn(cell, at("words"))).toEqual(["phone-in-cell", "email-in-cell"]);
    expect(keptText(cell, at("words"))).not.toMatch(/@|900/);
  });
});

describe("an address", () => {
  it.each([
    "12 đường [Tên]",
    "Số 12A ngõ 5 phố [Tên]",
    "34/5 đường [Tên], phường [Tên]",
    "Nằm góc, đường [Tên], quận [Tên]",
  ])("«%s» is one, and nothing of the cell stays on the record", (cell) => {
    expect(personalIn(cell, at("words"))).toEqual(["address-in-cell"]);
    expect(keptText(cell, at("words"))).toBe("[địa chỉ]");
  });

  it.each([
    "gần đường lớn",
    "quận trung tâm",
    "đường 12m, hẻm 5m",
    "Nhà mặt tiền đường [Tên], kinh doanh tốt",
    "gần trường, đường rộng",
    "đường 2 ô tô tránh",
  ])("«%s» is an ordinary note", (cell) => {
    expect(personalIn(cell, at("words"))).toEqual([]);
    expect(keptText(cell, at("words"))).toBeNull();
  });
});

describe("an ordinary cell", () => {
  it.each([
    "4.650.000.000",
    "4,650,000,000 đ",
    "900.000.000 đồng",
    "31/12/2026",
    "2026-12-31",
    "01/12/2026 - 31/12/2026",
    "từ 08:30 đến 17:45",
    "S2.05 tầng 12A",
    "75,2 m² - 2PN",
    "Sổ hồng, full nội thất",
    "[Tên] giữ chìa khoá",
  ])("«%s» is neither asked about nor stopped", (cell) => {
    expect(personalIn(cell, at("words"))).toEqual([]);
  });
});

describe("what the record keeps", () => {
  it("masks whatever the preview doubts, by every reading, two numbers run together included", () => {
    const cells = [
      ...NUMBERS.flatMap((n) => [n, `0${n}`, `84${n}`, `+84 ${n}`, `Nhà đẹp ${n}`]),
      ...MOBILES.flatMap((n, i) => {
        const next = NUMBERS[(i + 1) % NUMBERS.length]!;
        return [`${n}${next}`, `${n} ${next}`, `0${n}/0${next}`, `${n}.${next}`];
      }),
      `9${"0".repeat(8)}`,
      `849${"0".repeat(8)}`,
    ];
    let doubted = 0;
    for (const reads of READINGS)
      for (const cell of cells) {
        if (personalIn(cell, at(reads)).length === 0) continue;
        doubted += 1;
        const kept = keptText(cell, at(reads));
        const left = kept === null ? cell : kept;
        expect(
          left.replace(/\D/g, "").length,
          `kept shows a phone under reading ${reads}: ${cell}`,
        ).toBeLessThan(6);
      }
    expect(doubted).toBeGreaterThan(cells.length * 3);
  });

  it("keeps the words around the number, and an ordinary cell as written", () => {
    expect(keptText("Nhà đẹp, gọi 0900 000 011", at("words"))).toBe("Nhà đẹp, gọi [SĐT]");
    expect(keptText("4650000000", at("amounts", "Giá"))).toBeNull();
    expect(keptText("Sổ hồng", at("none"))).toBeNull();
  });

  it("masks the landline a column of counts reads as its number", () => {
    expect(personalIn(LANDLINES[0]!, at("counts", "PN"))).toEqual([]);
    expect(keptText(LANDLINES[0]!, at("counts", "PN"))).toBe("[SĐT]");
  });
});

describe("what the company learns and the column guess reads", () => {
  it("takes no word with personal data, folded or not, nor the machine's own answer", () => {
    for (const word of ["gọi 0900000011", "goi 0900000011", "mau@example.com", PUT_IN_LISTING])
      expect(learnsPersonal(word), word).toBe(true);
    expect(learnsPersonal("Nằm góc")).toBe(false);
    expect(learnsPersonalCode("0900.000.011")).toBe(true);
    expect(learnsPersonalCode("S2.05-12A")).toBe(false);
  });

  it("drops the options of a new field that hold any, and makes it text when none is left", () => {
    const field = { name: "Kiểu nằm", kind: "single_select" as const };
    const options = ["Nằm góc", "gọi 0900000011", "mau@example.com"];
    expect(cleanDraft({ ...field, options }, "Kiểu nằm")).toEqual({
      ...field,
      options: ["Nằm góc"],
    });
    expect(cleanDraft({ ...field, options: options.slice(1) }, "Kiểu nằm")).toEqual({
      ...field,
      kind: "text",
      options: [],
    });
    const clean = { ...field, options: ["Nằm góc"] };
    expect(cleanDraft(clean, "Kiểu nằm")).toBe(clean);
  });

  it("reads a column without its personal cells, each kept in its place", () => {
    expect(withoutPersonal(["Nằm góc", "0900 000 011", "mau@example.com"], "Kiểu nằm")).toEqual([
      "Nằm góc",
      "",
      "",
    ]);
  });

  it("knows its own reasons only", () => {
    expect(PERSONAL_KINDS.every(isPersonalWhy)).toBe(true);
    expect(isPersonalWhy("price-far")).toBe(false);
  });
});

describe("a big sum, a long decimal and a long code in a column of words", () => {
  it.each([
    ["a round sum in groups by spaces", ["350 500 000", "1 250 500 000", "Cọc 500 000 000"]],
    ["a round sum by dots or commas", ["350.500.000", "1,250,500,000", "350 500 000 đ"]],
    [
      "a third as a sheet writes it",
      ["57.33333333333333", "0,1234567890123", "57,333333333333 m2"],
    ],
  ])("%s says nothing of a person", (_, cells) => {
    for (const cell of cells) expect(personalIn(cell, at("words")), cell).toEqual([]);
  });

  it.each([
    ["a phone without its zero by spaces", ["900 000 015", "gọi 900 000 015", "912 345 000"]],
    ["what is left of a phone beside a sum", ["1 000 000 000 15", "0 900 000 000 15"]],
    ["a decimal a phone may be", ["57.3333334", "12,84900000015", "900000015.900000016"]],
    ["a long code, a sum odd to the last đồng", ["HD100000012", "530.434.559đ"]],
  ])("%s may be a phone", (_, cells) => {
    for (const cell of cells) expect(personalIn(cell, at("words")), cell).toEqual(["phone-maybe"]);
  });
});
