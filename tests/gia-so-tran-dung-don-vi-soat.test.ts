// Row gia-so-tran-dung-don-vi, E1: the headers the independent review of 24/12 typed by hand, kept as fixed cases, and a
// word nobody listed put at every place of a header. The answers follow the contract, not the lists of the code.
import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { markFile, read, shown, unmarked } from "./support/doc-gia";

const CASES = "tests/fixtures/nhap-excel/gia-so-tran/ca-soat-tieu-de.tsv";
const PRIVATE_CASES = "tests/fixtures/nhap-excel/gia-so-tran/ca-soat-rieng.tsv";

describe("the headers of the independent review", () => {
  it("each cell reads as the criterion it follows says", () => {
    const [head, ...rows] = readFileSync(CASES, "utf8")
      .split("\n")
      .filter((l) => l !== "" && !l.startsWith("#"))
      .map((l) => l.split("\t"));
    const cells = head!.slice(2);
    let compared = 0;
    for (const [, header, ...answers] of rows)
      for (const [i, cell] of cells.entries()) {
        const [want, criterion] = answers[i]!.split(" ");
        compared += 1;
        for (const typed of [header!, header!.normalize("NFD")])
          expect.soft(read(typed, cell), `${criterion} broken: ${header} | ${cell}`).toBe(want);
      }
    expect(compared).toBe(691 * 9);
  });

  it("the set the review kept to itself until the code was settled", () => {
    const [, ...rows] = readFileSync(PRIVATE_CASES, "utf8")
      .split("\n")
      .filter((l) => l !== "" && !l.startsWith("#"))
      .map((l) => l.split("\t"));
    /** The answer as the review writes it: millions of đồng, or why there is none. */
    const answerOf = (header: string, cell: string) => {
      const { mark, why, value } = markFile([[header, "Listing.listPrice"]], [[cell]])
        .cells[0]![1]!;
      if (mark === "ask") return why === "price-per-sqm" ? "hỏi-m2" : "hỏi";
      return value === null ? "khoá" : String(Number((Number(value) / 1e6).toPrecision(6)));
    };
    for (const [, header, cell, answer] of rows) {
      const got = answerOf(header!, cell!);
      const isRight = answer!.split("|").includes(got);
      expect
        .soft(isRight, `the review reads ${header} | ${cell} as ${answer}, not ${got}`)
        .toBe(true);
    }
    expect(rows).toHaveLength(1144);
  });

  it("a sign for thousands that names a place or a count multiplies nothing", () => {
    for (const header of ["Giá lô K", "Giá căn K", "Giá (1.000 căn)", "Giá không (nghìn đồng)"])
      expect.soft(read(header, "4.650.000"), `multiplied by a name: ${header}`).toBe("hỏi");
    for (const cell of ["4.650,000", "4,650.000"])
      expect.soft(read("Giá (nghìn đồng)", cell), `multiplied by a guess: ${cell}`).toBe("hỏi");
  });
});

describe("a word nobody listed, at every place of the header", () => {
  const STRANGE = ["xyz", "ưu đãi", "đợt", "VIP", "Q3", "lạ hoắc"];
  /** The header with the word before it, between any two words of it, and after it. */
  const withWord = (header: string, word: string) => {
    const words = header.split(" ");
    return words.concat("").map((_, i) => words.toSpliced(i, 0, word).join(" "));
  };
  const places = (header: string) => STRANGE.flatMap((w) => withWord(header, w));

  it("a number in full is asked under any unit, and never multiplied (AC-1, AC-2, AC-4)", () => {
    for (const plain of ["Giá bán", "Giá bán (triệu)", "Giá bán (tỷ)", "Giá bán (nghìn đồng)"])
      for (const header of places(plain))
        for (const cell of ["4.650.000", "25.000.000"])
          expect.soft(read(header, cell), `a strange word let through: ${header}`).toBe("hỏi");
  });

  it("a price per square metre stays one (AC-3)", () => {
    for (const plain of ["Giá bán / m2", "Đơn giá bán", "Giá (triệu / m²)", "Giá mỗi mét vuông"])
      for (const header of places(plain).filter((h) => /m2|m²|Đơn giá|mét vuông/.test(h)))
        for (const cell of ["4.650.000", "232.500.000", "75 triệu"])
          expect.soft(read(header, cell), `a price per m² let through: ${header}`).toBe("m²");
  });

  it("a number past 100 million and a cell with its own unit read as before (AC-7)", () => {
    for (const plain of ["Giá bán", "Giá bán (triệu)", "Giá bán (tỷ)"])
      for (const header of places(plain))
        for (const [cell, want] of [
          ["232.500.000", "232.5tr"],
          ["4.650.000.000", "4.65ty"],
          ["75 triệu", "75tr"],
          ["4,65 tỷ", "4.65ty"],
        ] as const)
          expect.soft(read(header, cell), `asked beyond the promise: ${header}`).toBe(want);
  });
});

describe("words put together by the machine", () => {
  // Typed here by hand, apart from the lists of the code: words brokers put beside a price, none of which is a unit.
  const SALE = (
    "bán|chào|chốt|gốc|mới|cuối cùng|chủ gửi|khách báo|niêm yết|mong muốn|thực tế|dự kiến|thị trường|hợp đồng|" +
    "chuyển nhượng|biệt thự|chung cư|full nội thất|chưa VAT|đã gồm thuế phí|trước chiết khấu|2026"
  ).split("|");
  const RENT = ["thuê", "cho thuê", "thuê/tháng", "thuê 1 tháng", "thuê văn phòng", "thuê nhà"];
  /** Without marks these say two things, so a question is right wherever the marked header is read. */
  const TWICE = /(?:^|\s)(?:thue|ca|can|cu|ky|lo)(?=\s|$)/i;
  type Unit = readonly [typed: string, full: string, large: string];
  // What 4.650.000 and 232.500.000 read as under each unit of a price to sell.
  const UNITS: readonly Unit[] = [
    ["", "4.65tr", "232.5tr"],
    [" (VNĐ)", "4.65tr", "232.5tr"],
    [" (triệu)", "hỏi", "232.5tr"],
    [" (tỷ đồng)", "hỏi", "232.5tr"],
    [" - ĐVT: tỷ", "hỏi", "232.5tr"],
    [" (nghìn đồng)", "×4.65ty", "hỏi"],
    [" - đơn vị: nghìn đồng", "×4.65ty", "hỏi"],
    ["/m2", "m²", "m²"],
    [" (triệu/m²)", "m²", "m²"],
  ];
  const pairs = SALE.flatMap((a) => SALE.filter((b) => a !== b).map((b) => `Giá ${a} ${b}`));

  it("a price to sell: every pair of known words under every unit, with marks and without", () => {
    for (const name of ["Giá", ...SALE.map((w) => `Giá ${w}`), ...pairs])
      for (const [unit, full, large] of UNITS) {
        const header = name + unit;
        const bare = unmarked(header);
        for (const [cell, want] of [
          ["4.650.000", full],
          ["232.500.000", large],
        ] as const) {
          expect.soft(read(header, cell), `pair read apart: ${header} | ${cell}`).toBe(want);
          const got = read(bare, cell);
          if (got === "hỏi" && TWICE.test(bare)) continue;
          expect.soft(got, `pair read apart: ${bare} | ${cell}`).toBe(want);
        }
      }
    // Every pair under every unit: about eighteen seconds on a slow machine.
  }, 90_000);

  it("a rent stays đồng under its units, and is asked in thousands, in dollars or per m²", () => {
    for (const rent of RENT)
      for (const header of [`Giá ${rent}`, `Tiền ${rent}`])
        for (const form of [header, unmarked(header), unmarked(header).toUpperCase()])
          for (const [unit, want] of [
            ["", "15tr"],
            [" (triệu)", "15tr"],
            [" (tỷ)", "15tr"],
            [" (nghìn đồng)", "hỏi"],
            [" (USD)", "hỏi"],
            ["/m2", "m²"],
          ] as const)
            expect
              .soft(read(form + unit, "15.000.000"), `rent read apart: ${form}${unit}`)
              .toBe(want);
  });
});

describe("every word of the tables in every way to type it", () => {
  /** The word in the header, in brackets, in capitals and without its marks. */
  const typedForms = (before: string, word: string, after = "") => {
    const plain = [
      `${before} ${word}${after}`,
      `${before} (${word})${after}`,
      `${before} - ${word}${after}`,
    ];
    return plain.flatMap((h) => [h, h.toUpperCase(), unmarked(h), unmarked(h).toUpperCase()]);
  };
  const FULL = "4.650.000";

  it("a unit, a price per m², thousands and a currency", () => {
    for (const [words, full, large] of [
      ["triệu|triệu đồng|tr|trđ|tỷ|tỉ|tỷ đồng|bn|billion", "hỏi", "232.5tr"],
      ["USD|đô la|won", "hỏi", "232.5tr"],
      ["đồng|VNĐ|vnd", "4.65tr", "232.5tr"],
      ["nghìn đồng|ngàn đồng|nghìn|1.000 đồng|1000đ|k đồng", "×4.65ty", "hỏi"],
      ["ngđ|'000|000đ|nđ|thousand", "hỏi", "hỏi"],
      ["m2|m²|㎡|mét vuông|m vuông|sqm|sq m|PSM|đơn giá|triệu/m2|triệu/mét", "m²", "m²"],
      ["mỗi mét|theo m2|trên mét vuông|một mét|1 mét|per sqm", "m²", "m²"],
    ] as const)
      for (const word of words.split("|"))
        for (const header of typedForms("Giá bán", word)) {
          expect.soft(read(header, FULL), `word read apart: ${header} | ${FULL}`).toBe(full);
          const cell = "232.500.000";
          expect.soft(read(header, cell), `word read apart: ${header} | ${cell}`).toBe(large);
        }
  });

  it("a sign that is a name, a size or a street is none of them", () => {
    for (const word of [
      ...["lô K", "căn K", "căn hộ K", "khu K", "block K", "lô 1000", "1.000 căn", "tầng 1000"],
      ...["đường 12 mét", "đất 100 mét", "mặt tiền 5 mét", "mặt đg", "theo mẫu", "theo công văn"],
      ...["theo công thức", "ngân hàng", "ngắn hạn"],
    ])
      for (const unit of ["", " (VNĐ)", " - đồng"])
        for (const header of typedForms("Giá", word, unit))
          for (const [cell, want] of [
            [FULL, "hỏi"],
            ["4.650.000.000", "4.65ty"],
            ["75 triệu", "75tr"],
          ] as const)
            expect.soft(read(header, cell), `name read as a unit: ${header} | ${cell}`).toBe(want);
  });

  it("a tax in the price or out of it, and «thue» that may be one", () => {
    for (const word of [
      "full",
      "đủ",
      "đầy đủ",
      "gồm",
      "đã gồm",
      "chưa",
      "bao",
      "net",
      "kèm",
      "theo",
    ])
      for (const unit of [" (triệu)", " (tỷ)"])
        for (const tax of ["thuế", "thuế phí", "thuế nhà đất"])
          for (const header of typedForms("Giá", `${word} ${tax}`, unit))
            expect.soft(read(header, FULL), `a tax read as a rent: ${header}`).toBe("hỏi");
  });

  it("a tax or a fee by its whole name is asked whatever its size (AC-5)", () => {
    const names =
      "thuế trước bạ|phí trước bạ|phí bảo trì|phí cả năm|phí sau bán hàng|phí quản lý|thuế TNCN|thuế đất|phí công chứng";
    for (const name of names.split("|"))
      for (const noun of ["Giá", "Tiền", "Số tiền"])
        for (const unit of ["", " (triệu)", " (nghìn đồng)"])
          for (const typed of [`${noun} ${name}${unit}`, `${noun} ${name}${unit}`.toUpperCase()])
            for (const cell of ["2", FULL, "232.500.000", "4.650.000.000"])
              expect
                .soft(read(typed, cell), `a tax read as the price: ${typed} | ${cell}`)
                .toBe("hỏi");
    // Typed without marks «thue» is a rent; «phi» is still a fee.
    for (const typed of ["Gia phi bao tri", "Tien phi truoc ba", "Gia phi ca nam"])
      expect.soft(read(typed, "232.500.000"), `a tax read as the price: ${typed}`).toBe("hỏi");
  });

  it("a tax or a fee that opens the header, or stands after «tiền» or «tính», is one too (AC-5)", () => {
    const heads =
      "Thuế|Phí|Thuế trước bạ|Phí trước bạ|Lệ phí trước bạ|Phí công chứng|Thuế TNCN|Phí sang tên|Phí môi giới|VAT|" +
      "Tiền VAT|Số tiền VAT|Tiền lệ phí|Giá lệ phí trước bạ|Giá tính thuế|Giá chịu thuế|Kinh phí bảo trì|Tax|Fees|" +
      "Tổng phí sang tên|Tổng thuế phí phải nộp|Mức phí quản lý|Chi phí sang tên|Khoản thuế phí|Toàn bộ thuế phí|" +
      "Dự kiến thuế phí|Các khoản phí|Maintenance fee|Transfer tax|Agency fee|Tạm tính phí sang tên|Phí QL/tháng|Ước thuế TNCN";
    for (const head of heads.split("|"))
      for (const typed of [head, head.toUpperCase(), `${head} (triệu)`, `${head} (nghìn đồng)`])
        for (const cell of ["2", FULL, "232.500.000", "4.650.000.000"])
          expect.soft(read(typed, cell), `a tax read as the price: ${typed} | ${cell}`).toBe("hỏi");
  });

  it("a price that says who pays the tax, or whether it is counted in, reads as before (AC-7)", () => {
    const nouns = ["Giá", "Giá bán", "Giá chốt", "Tổng giá", "Thành tiền"];
    const says =
      "bên mua chịu|, khách chịu|(bên bán chịu|chưa tính|đã tính|không tính|chưa bao gồm|không chịu|chưa cộng|+|,|gồm";
    const others =
      "Giá VAT|VAT đã gồm trong giá|Giá bán chịu thuế GTGT|Giá chưa tính các khoản thuế phí|Tổng (thuế phí bên mua chịu)|" +
      "Tổng đã gồm VAT|Tổng gồm thuế phí|Total price, transfer tax excluded|Total incl. tax|Tổng tiền gồm phí|Thành tiền (đã thuế)|Chào bán bên mua chịu thuế|Bán, khách chịu phí|" +
      "Phí thuê nhà|Chủ thu khách chịu thuế|Thu về bên mua chịu phí|Khách trả phí|Before tax|After tax|Thu về sau thuế|Phi cong chung|Tong phi sang ten";
    const prices = [
      ...nouns.flatMap((noun) =>
        says
          .split("|")
          .flatMap((say) =>
            ["thuế", "phí", "thuế phí", "phí sang tên"].map((tax) => `${noun} ${say} ${tax}`),
          ),
      ),
      ...others.split("|"),
    ];
    for (const price of prices)
      for (const typed of [price, price.toUpperCase(), `${price} (đồng)`])
        for (const [cell, want] of [
          ["232.500.000", "232.5tr"],
          ["4.650.000.000", "4.65ty"],
          ["75 triệu", "75tr"],
        ] as const)
          expect
            .soft(read(typed, cell), `price asked beside its tax: ${typed} | ${cell}`)
            .toBe(want);
  });

  it("a sign of times before the thousand says nothing more (AC-2)", () => {
    for (const times of [
      "x 1.000 đồng",
      "x1.000 đồng",
      "x1.000đ",
      "x 1000đ",
      "* 1.000 đồng",
      "×1.000 đồng",
    ])
      for (const plain of [`Giá bán (${times})`, `Giá bán ${times}`, `Giá bán (đvt: ${times})`])
        for (const typed of [plain, plain.toUpperCase(), unmarked(plain)])
          expect.soft(read(typed, FULL), `times taken for a word: ${typed}`).toBe("×4.65ty");
    for (const typed of ["Giá bán (x1000)", "Giá bán (*1000)", "Giá bán (x nghìn đồng)"])
      expect.soft(read(typed, FULL), `times taken for a word: ${typed}`).toBe("×4.65ty");
    for (const typed of [
      ...[
        "Giá lô X (đồng)",
        "Giá lô x 1.000 đồng",
        "Giá lô 5x20 (1.000 đồng)",
        "Giá căn 5 x 1.000 đồng",
      ],
      ...["Giá (x 1.000.000)", "Giá (x triệu)", "Giá thuê (x 1.000 đồng)"],
    ])
      expect.soft(read(typed, FULL), `multiplied by a size: ${typed}`).toBe("hỏi");
  });

  it("a rent stays one beside every plain word", () => {
    for (const word of (
      "căn hộ|nhà|văn phòng|phòng|mặt bằng|đất|1 năm|năm|theo năm|ngày|quý|12 tháng|6 tháng|full nội thất|" +
      "đủ nội thất|đầy đủ nội thất|nội thất|kho|biệt thự|chung cư|2026"
    ).split("|"))
      for (const unit of ["", " (triệu)", " (tỷ)"])
        for (const header of typedForms("Giá thuê", word, unit).filter((h) => !h.includes(" - ")))
          expect.soft(read(header, "15.000.000"), `rent asked: ${header}`).toBe("15tr");
    for (const header of ["Rent/month", "Rent per year", "Rental/day", "Rent for 1 year"])
      expect.soft(read(header, "15.000.000"), `rent asked: ${header}`).toBe("15tr");
  });
});

describe("a file with several price columns", () => {
  const COLUMNS = [
    ["Giá (nghìn đồng)", "Listing.listPrice"],
    ["Giá chốt (triệu)", "Listing.closePrice"],
  ] as const;
  const rowOf = (cells: readonly string[], run = {}) => {
    const t = markFile(COLUMNS, [cells], run);
    return cells.map((_, i) => shown(t, 0, i + 1)).join(" ");
  };

  it("each column is read by its own header", () => {
    const both = ["4.650.000", "4.650.000"];
    expect.soft(rowOf(both), "one column read by the header of another").toBe("×4.65ty hỏi");
    // A price in full in one column says nothing of the thousands of the other.
    const full = ["4.650.000", "4.650.000.000"];
    expect.soft(rowOf(full), "one column read by the cells of another").toBe("×4.65ty 4.65ty");
  });

  it("the unit a person says holds for both", () => {
    const both = ["4.650.000", "4.650.000"];
    for (const [person, want] of [
      ["Dong", "4.65tr 4.65tr"],
      ["Million", "hỏi hỏi"],
      ["Billion", "hỏi hỏi"],
      ["MillionPerSqm", "m² m²"],
    ] as const)
      expect.soft(rowOf(both, { person }), `the person was not heard: ${person}`).toBe(want);
  });
});
