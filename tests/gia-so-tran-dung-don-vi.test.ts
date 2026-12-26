// Row gia-so-tran-dung-don-vi, E1 to E1f and the snapshot half of E2: what a bare number means in a price column whose
// header, whose person or whose past says a unit other than đồng. Every answer is written by hand before the code, and
// every case takes the real road: matchColumns, aboutOf, markTable.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { factsAt, markTable, NO_CHOICES, type PriceUnit } from "@/modules/imports";

import {
  BASE,
  column,
  columnsOfBothPrices,
  columnsToRead,
  type ColumnToRead,
  HEADER_UNIT,
  mark,
  markFile,
  mayChange,
  askedByUnit,
  mayChangeInColumn,
  read,
  shown,
  SNAP_PEOPLE,
  type Run,
  unmarked,
} from "./support/doc-gia";

type Row = readonly [cell: string, want: string];

const SPELLINGS = ["4650000", "4.650.000", "4,650,000"] as const;

describe("a number in full under another unit is asked (AC-1)", () => {
  const OTHER = ["Giá (triệu)", "Giá bán (tr)", "Giá (tỷ)", "Giá bán (tỷ đồng)"];
  const MONEY = ["Giá USD", "Giá ($)", "Giá (đô)"];

  it("in every spelling, both ends in, and just past them as today", () => {
    for (const header of [...OTHER, ...MONEY])
      for (const [cell, want] of [
        ...SPELLINGS.map((c): Row => [c, "hỏi"]),
        ["1.000.000", "hỏi"],
        ["100.000.000", "hỏi"],
        ["100000000", "hỏi"],
        ["100.000.001", "100.000001tr"],
        ["850.000.000", "850tr"],
        ["4.650.000.000", "4.65ty"],
        ["4,65 tỷ", "4.65ty"],
        ["75 triệu", "75tr"],
        ["4.650.000 đ", "4.65tr"],
      ] satisfies Row[])
        expect
          .soft(read(header, cell), `silent price under another unit: ${header} ${cell}`)
          .toBe(want);
  });

  it("one number in three spellings is one answer", () => {
    for (const [header, want] of [
      ["Giá (triệu)", "hỏi"],
      ["Giá (nghìn đồng)", "×4.65ty"],
      ["Giá/m2", "m²"],
      ["Giá bán", "4.65tr"],
    ] as const)
      for (const cell of SPELLINGS)
        expect.soft(read(header, cell), `spelling read apart: ${cell} (${header})`).toBe(want);
  });

  it("a tax typed without its marks is no rent, and a price to sell is no rent either", () => {
    for (const header of [
      "Gia chua gom thue (ty)",
      "Gia da gom thue (trieu)",
      "Gia ban (ty) chua thue phi",
      "Gia chua bao gom thue phi (ty)",
      "Gia chua gom phi, thue (ty)",
      "Gia gom VAT, thue TNCN (trieu)",
      "Giá chưa gồm thuế (tỷ)",
      "Giá bán (tỷ) cập nhật hàng tháng",
      "Giá bán/cho thuê (tỷ)",
      "GIA BAN/CHO THUE (TRIEU)",
      "Giá mua/thuê (triệu)",
      "Giá gốc/thuê (tỷ)",
      "Giá sang nhượng, cho thuê (tỷ)",
      "Giá chào/thuê (triệu)",
      "GIA CHAO/CHO THUE (TY)",
    ]) {
      const message = `silent price under another unit: ${header}`;
      expect.soft(read(header, "4.650.000"), message).toBe("hỏi");
      expect.soft(read(header, "4.650.000", { person: "Billion" }), message).toBe("hỏi");
      expect.soft(read(header, "4.650.000", { past: "Billion" }), message).toBe("hỏi");
    }
  });

  it("whoever said the unit: an earlier import, the numbers of the column, a short column", () => {
    const message = "silent price under another unit";
    expect
      .soft(column("Giá chốt", ["4650", "5200", "4.650.000"], { past: "Million" }), message)
      .toBe("4.65ty 5.2ty hỏi");
    expect.soft(column("Giá bán", ["4,65", "5,2", "4.650.000"]), message).toBe("4.65ty 5.2ty hỏi");
    // Another price column of the same file: its own numbers say billions, the file's unit is a guess for the other one.
    expect
      .soft(
        column("Giá chốt", ["4,65", "5,2", "4.650.000"], { target: "Listing.closePrice" }),
        message,
      )
      .toBe("4.65ty 5.2ty hỏi");
    expect
      .soft(
        column("Giá (triệu)", ["4650", "4.650.000.000", "4.650.000", "5200", "4800", "4,650,000"]),
        message,
      )
      .toBe("4.65ty 4.65ty hỏi 5.2ty 4.8ty hỏi");
  });
});

describe("a header that counts in thousands (AC-2)", () => {
  const THOUSANDS = [
    "Giá (nghìn đồng)",
    "Giá bán (ngàn đồng)",
    "Giá (k)",
    "Giá (1000đ)",
    "ĐVT: nghìn đồng - Giá",
    "Giá (1.000 đ)",
    "GIA BAN (NGHIN DONG)",
  ];

  it("is multiplied into 1 to 100 billion, and only the cell outside is asked", () => {
    for (const header of THOUSANDS)
      for (const [cell, want] of [
        ["4.650.000", "×4.65ty"],
        ["1.000.000", "×1ty"],
        ["100.000.000", "×100ty"],
        ["999.999", "hỏi"],
        ["650.000", "hỏi"],
        ["75", "hỏi"],
        ["4,65 tỷ", "4.65ty"],
        ["75 triệu", "75tr"],
        ["4.650.000 đ", "4.65tr"],
      ] satisfies Row[])
        expect.soft(read(header, cell), `thousands not counted: ${header} ${cell}`).toBe(want);
    expect
      .soft(
        column("Giá (nghìn đồng)", ["4.650.000", "850.000"]),
        "thousands not counted: a cell outside",
      )
      .toBe("×4.65ty hỏi");
  });

  it("asks when the column holds a price written in full", () => {
    const message = "thousands read in a column written in full";
    expect
      .soft(column("Giá (nghìn đồng)", ["4.650.000.000", "15.000.000", "850.000.000"]), message)
      .toBe("4.65ty hỏi hỏi");
    expect.soft(column("Giá (nghìn đồng)", ["100.000.001", "4.650.000"]), message).toBe("hỏi hỏi");
  });

  it("asks under a rent, in every word for one", () => {
    for (const rent of RENTS)
      for (const unit of ["nghìn đồng", "ngàn đồng", "nghìn", "1000đ", "k"])
        for (const cell of ["25.000", "25.000.000"])
          expect
            .soft(
              read(`${rent} (${unit})`, cell),
              `rent multiplied by a thousand: ${rent} (${unit}) ${cell}`,
            )
            .toBe("hỏi");
  });

  it("asks under a shorter spelling of thousands, and multiplies nothing by it", () => {
    for (const header of [
      "Giá ('000)",
      "Giá (000đ)",
      "Giá VND '000",
      "Giá (ngđ)",
      "Giá (nđ)",
      "Giá (ng.đ)",
      "(k) Giá",
      "Giá (k) chưa VAT",
      "Price (thousand)",
      "Giá thuê (ngđ)",
    ])
      for (const [cell, want] of [
        ["4.650.000", "hỏi"],
        ["232.500.000", "hỏi"],
        ["999.999.999", "hỏi"],
        ["4.650.000.000", "4.65ty"],
      ] satisfies Row[])
        expect
          .soft(read(header, cell), `short thousands read as đồng: ${header} ${cell}`)
          .toBe(want);
  });

  it("a fee typed without its marks is never multiplied", () => {
    for (const header of ["Kinh phi bao tri (nghin)", "KINH PHI BAO TRI (NGHIN DONG)"])
      expect.soft(read(header, "4.650.000"), `a fee multiplied: ${header}`).toBe("hỏi");
  });

  it("asks beside a word it does not know, or a second unit", () => {
    for (const header of [
      "Giá (nghìn triệu)",
      "Giá (nghìn tỷ)",
      "Giá (nghìn USD)",
      "Giá lạ (nghìn đồng)",
      // «k» is «không» here, not a thousand (Review Focus 2).
      "Giá (k gồm VAT)",
    ])
      expect
        .soft(read(header, "4.650.000"), `thousands read under a strange header: ${header}`)
        .toBe("hỏi");
    expect
      .soft(
        read("Giá (nghìn USD)", "850.000.000"),
        "thousands read under a strange header: 850 triệu",
      )
      .toBe("hỏi");
  });

  it("a multiplied price far from its column is still asked", () => {
    const five = ["4.650.000", "4.700.000", "4.800.000", "4.900.000", "5.000.000"];
    expect(column("Giá (nghìn đồng)", [...five, "60.000.000"])).toBe(
      "×4.65ty ×4.7ty ×4.8ty ×4.9ty ×5ty xa",
    );
  });
});

describe("a number with a part after the decimal mark, in both price columns", () => {
  const TARGETS = ["Listing.listPrice", "Listing.closePrice"] as const;

  it.each(TARGETS)("thousands of đồng keep their hundreds, %s (AC-2)", (target) => {
    for (const [cell, value] of [
      ["4567890,5", 4_567_890_500],
      ["4567890.5", 4_567_890_500],
      ["1234567,4", 1_234_567_400],
      ["99999999,6", 99_999_999_600],
      ["4.650.000", 4_650_000_000],
      // One part over the end of the range: it would make more than 100 billion.
      ["100000000,4", null],
      ["999999999,6", null],
    ] as const) {
      const read = mark("Giá (nghìn đồng)", [cell], { target }).cells[0]![1]!;
      const now = read.mark === "ask" ? null : Number(read.value);
      expect.soft(now, `thousands rounded before they are multiplied: ${cell}`).toBe(value);
    }
  });

  it.each(TARGETS)(
    "a far price is told by the numbers as typed, not rounded, %s (AC-2)",
    (target) => {
      // The middle price is 1.000.000.500, five times it is 5.000.002.500.
      const cells = ["1000000", "1000000,5", "1000000,5", "5000004", "1100000"];
      const far = mark("Giá (nghìn đồng)", cells, { target });
      expect(shown(far, 3), "far price told by rounded numbers").toBe("xa");
      // One part more in the middle price is enough: five times 1.000.000.400 is 5.000.002.000.
      const same = ["1000000", "1000000", "1000000,4", "5000001", "1100000"];
      const near = mark("Giá (nghìn đồng)", same, { target });
      expect(near.cells[3]![1]!.value, "near price asked by rounded numbers").toBe(5_000_001_000);
    },
  );

  it.each(TARGETS)("one number past 100 million stops the whole column, %s (AC-2)", (target) =>
    expect(column("Giá (nghìn đồng)", ["4650000", "5200000", "100000000,4"], { target })).toBe(
      "hỏi hỏi hỏi",
    ),
  );
});

describe("a price per square metre is never the whole price (AC-3)", () => {
  const PER_SQM = [
    "Giá/m2",
    "Giá/m²",
    "Đơn giá",
    "Giá (triệu/m2)",
    "Giá (đồng/m2)",
    "Giá mỗi m²",
    "Giá/m2 đất",
    "Đơn giá đất",
    "Giá (nghìn đồng/m2)",
    "Giá USD/m2",
    "Giá thuê/mét vuông",
    "Price per sqm",
  ];
  it("asks every bare number, and a cell with its own unit up to 500 million", () => {
    for (const header of PER_SQM)
      for (const [cell, want] of [
        ["75", "m²"],
        ["75000000", "m²"],
        ["75.000.000", "m²"],
        ["75,000,000", "m²"],
        ["4.650.000.000", "m²"],
        ["75 triệu", "m²"],
        ["75tr", "m²"],
        ["499 triệu", "m²"],
        ["500 triệu", "m²"],
      ] satisfies Row[])
        expect
          .soft(
            read(header, cell),
            `price per square metre taken for the whole price: ${cell} (${header})`,
          )
          .toBe(want);
  });
  it("a metre typed another way is no whole price", () => {
    for (const header of ["Giá/m 2", "Giá/mv", "Giá/m", "Giá/mét", "Giá (tr/m)", "GIA/MET"])
      for (const cell of ["4.650.000", "232.500.000", "4.650.000.000", "75 triệu"])
        expect
          .soft(read(header, cell), `price of a piece taken for the whole price: ${header} ${cell}`)
          .toBe("m²");
  });

  it("one metre in every spelling, beside every word that says «each», is no whole price", () => {
    const metres = ["m", "mét", "met"].flatMap((m) =>
      ["2", "²", "^2", " vuông", " vuong"].map((x) => m + x),
    );
    const pieces = [
      ...metres,
      "mét",
      "met",
      "mv",
      "mvuông",
      "m2TT",
      "m²TT",
      "m2đất",
      "m2 tim tường",
      "sqm",
      "sqft",
    ];
    const headers = [
      ...pieces.flatMap((m) => [
        `Giá/${m}`,
        `Giá / ${m}`,
        `Giá (triệu/${m})`,
        ...["mỗi", "theo", "một", "1", "trên", "từng"].map((each) => `Giá ${each} ${m}`),
        `Giá ${m}`,
      ]),
      ...[
        "Giá mỗi m",
        "Giá theo m",
        "Giá (tr/m)",
        "Gia moi met",
        "psm price",
        "Price/sqft",
        "Price per square meter",
        "Đơn gía",
        "ĐG",
        "Đ.giá",
      ],
    ];
    for (const header of [...headers, ...headers.map((h) => h.toUpperCase())])
      for (const cell of ["4.650.000", "232.500.000", "75 triệu"])
        expect
          .soft(read(header, cell), `price of a piece taken for the whole price: ${header} ${cell}`)
          .toBe("m²");
  });

  it("land counted in sào or ha is outside the promise: a full number and a unit read as before (AC-7)", () => {
    for (const header of ["Giá/sào", "Giá theo sào", "Giá (triệu/ha)"]) {
      const cells = ["4.650.000", "232.500.000", "75 triệu"];
      expect
        .soft(cells.map((c) => read(header, c)).join(" "), `asked beyond the promise: ${header}`)
        .toBe("hỏi 232.5tr 75tr");
    }
  });

  it("a word that only starts like a metre, or a million written M, is not one", () => {
    for (const header of ["Giá theo công bố", "Giá mua mới", "Giá (M)", "Giá mặt tiền 5m"])
      expect
        .soft(read(header, "4.650.000.000"), `a whole price asked as per metre: ${header}`)
        .toBe("4.65ty");
  });

  it("a cell with its own unit over 500 million is the whole price, as today", () => {
    for (const header of PER_SQM)
      for (const [cell, want] of [
        ["501 triệu", "501tr"],
        ["980 triệu", "980tr"],
        ["7,5 tỷ", "7.5ty"],
      ] satisfies Row[])
        expect.soft(read(header, cell), `whole price asked: ${cell} (${header})`).toBe(want);
  });

  it("a closing price per square metre says why it asks beside an asking price of no known unit", () => {
    const asking: [string, string][] = [
      ["Giá bán", ""],
      ["Giá bán", "liên hệ"],
      ["Giá bán", "4650"],
      ["Giá bán (USD)", "4650"],
      ["Giá bán gốc CĐT đợt 1", "4650"],
      ["Giá bán (tỷ)", "4,65"],
      ["Giá bán", "4.650.000.000"],
    ];
    for (const header of ["Giá/m2", "Giá chốt/m2", "Đơn giá"])
      for (const cell of ["12", "75", "4650", "850000", "4650000", "75 triệu"])
        for (const [beside, price] of asking) {
          const prices = [
            [beside, "Listing.listPrice"],
            [header, "Listing.closePrice"],
          ] as const;
          const close = markFile(prices, [[price, cell]]).cells[0]![2]!;
          expect
            .soft(
              [close.mark, close.why],
              `reason of a price per m²: ${header} ${cell} beside ${beside} [${price}]`,
            )
            .toEqual(["ask", "price-per-sqm"]);
        }
  });
});

/** Every word for a rent the design lists, each in a header a person writes. */
const RENTS = [
  "Giá thuê",
  "Giá cho thuê",
  "Giá mướn",
  "Tiền thuê",
  "Giá/tháng",
  "Giá thuê/tháng",
  "Giá thuê theo tháng",
  "Giá thuê hàng tháng",
  "Giá thuê mỗi tháng",
  "Giá thuê 1 tháng",
  "Rent",
  "Rental price",
  "Monthly price",
  "Price per month",
];

describe("a word the machine does not know, and a rent (AC-4)", () => {
  it("asks under a strange word", () => {
    for (const header of ["Giá lạ", "Giá (mil)", "Giá đơn vị", "Giá/đơn vị"])
      for (const [cell, want] of [
        ...SPELLINGS.map((c): Row => [c, "hỏi"]),
        ["1.000.000", "hỏi"],
        ["100.000.000", "hỏi"],
        ["100.000.001", "100.000001tr"],
        ["4.650.000.000", "4.65ty"],
      ] satisfies Row[])
        expect
          .soft(read(header, cell), `silent price under a strange header: ${header} ${cell}`)
          .toBe(want);
  });

  it("a header of known words without the word for a price is no strange header", () => {
    for (const header of ["Chào", "Chốt", "", "Cột 5"])
      expect.soft(read(header, "4.650.000"), `known words asked: «${header}»`).toBe("4.65tr");
  });

  it("a rent in full stays đồng, whatever unit its header says", () => {
    for (const rent of [...RENTS, "GIA THUE"])
      for (const unit of ["", " (triệu)", " (tỷ)"])
        expect
          .soft(read(`${rent}${unit}`, "25.000.000"), `rent in full asked: ${rent}${unit}`)
          .toBe("25tr");
  });

  it("a rent beside any other price, or a home sold with its tenant, is asked", () => {
    const others = [
      "chốt",
      "chủ gửi",
      "niêm yết",
      "đề xuất",
      "gốc",
      "mong muốn",
      "thực tế",
      "công ty",
    ];
    const headers = [
      ...others.flatMap((w) => [`Giá ${w}/thuê`, `Giá ${w}, giá thuê`, `Giá ${w} và cho thuê`]),
      ...["Giá cập nhật hàng tháng", "Giá mới nhất tháng", "Giá báo khách hàng tháng"],
      ...["Asking price / rent", "Price/Rent", "Price and rent", "Rent/Price"],
      ...["Giá kèm HĐ thuê", "Giá có khách thuê", "Giá đã có hợp đồng thuê", "Giá đang cho thuê"],
      ...["Giá/thuê", "Giá chào/thuê"],
    ];
    for (const header of [...headers, ...headers.map(unmarked)])
      for (const unit of ["(triệu)", "(tỷ)"])
        expect
          .soft(
            read(`${header} ${unit}`, "4.650.000"),
            `silent price under another unit: ${header} ${unit}`,
          )
          .toBe("hỏi");
  });

  it("a rent in another currency or per square metre is asked", () => {
    for (const rent of RENTS) {
      expect
        .soft(
          read(`${rent} (USD)`, "25.000.000"),
          `silent price under a strange header: ${rent} (USD)`,
        )
        .toBe("hỏi");
      expect
        .soft(
          read(`${rent}/m2`, "25.000.000"),
          `price per square metre taken for the whole price: ${rent}/m2`,
        )
        .toBe("m²");
    }
  });
});

describe("a stated unit, a tax and a fee (AC-5)", () => {
  it("«ĐVT» and «đơn vị» right before a unit say nothing of their own", () => {
    for (const [header, cell, want] of [
      ["Giá (ĐVT: tỷ)", "4,65", "4.65ty"],
      ["Giá bán (đơn vị: tỷ)", "4,65", "4.65ty"],
      ["Giá (đơn vị tính: tỷ đồng)", "4,65", "4.65ty"],
      ["Giá (ĐVT: triệu)", "4650", "4.65ty"],
      ["Giá (ĐVT: triệu)", "4.650", "4.65ty"],
      ["Giá (ĐVT: triệu)", "4.650.000", "hỏi"],
      ["Giá (ĐVT: đồng)", "4.650.000.000", "4.65ty"],
      ["Giá (ĐVT: đồng)", "25.000.000", "25tr"],
      ["Giá (ĐVT: nghìn đồng)", "4.650.000", "×4.65ty"],
      ["GIA BAN (DVT: TY)", "4,65", "4.65ty"],
      ["Giá - ĐVT (tỷ)", "4,65", "4.65ty"],
      ["Giá bán, đơn vị tỷ", "4,65", "4.65ty"],
      ["Giá/đơn vị tính: tỷ", "4,65", "4.65ty"],
    ] as const)
      expect.soft(read(header, cell), `stated unit asked: ${header} ${cell}`).toBe(want);
  });

  it("a price of one unit is no price in billions", () => {
    for (const header of ["Giá đơn vị", "Giá/đơn vị"])
      expect.soft(read(header, "75"), `a unit price read in billions: ${header}`).toBe("hỏi");
    // The unit stands beside the name of the column, not after «đơn vị» as what it is counted in.
    for (const header of [
      "Giá đơn vị (tỷ)",
      "Giá/đơn vị (tỷ)",
      "Giá/đơn vị: tỷ",
      "Gia/don vi (ty)",
    ])
      expect.soft(read(header, "4,65"), `a unit price read in billions: ${header}`).toBe("hỏi");
  });

  it("a tax or a fee is asked whatever its size", () => {
    for (const header of [
      "Giá phí chưa gồm thuế",
      "Số tiền thuế đã gồm phí",
      "Giá thuế",
      "Tiền thuế (nghìn đồng)",
      "Tiền phí bảo trì",
    ])
      for (const cell of ["2", "75", "4.650.000", "232.500.000", "4.650.000.000"])
        expect.soft(read(header, cell), `a tax read as the price: ${header} ${cell}`).toBe("hỏi");
    expect.soft(read("Số tiền thuế đã gồm phí", "2 tỷ"), "a cell with its own unit").toBe("2ty");
    // Signed on 22/12: the person's unit stands over the header.
    expect
      .soft(read("Số tiền thuế đã gồm phí", "2", { person: "Billion" }), "the person was not heard")
      .toBe("2ty");
  });

  it("a price that says a tax is in it or out of it reads as today", () => {
    for (const header of [
      "Giá đã gồm VAT",
      "Giá gồm thuế phí",
      "Giá VAT included",
      "Giá VAT chưa KPBT",
      "Giá thuế phí đã gồm",
    ]) {
      expect.soft(read(header, "2"), `price asked beside its tax: ${header} 2`).toBe("2ty");
      expect
        .soft(read(header, "25.000.000"), `price asked beside its tax: ${header} 25.000.000`)
        .toBe("25tr");
    }
  });
});

const CROSS_HEADERS = [
  "Giá (nghìn đồng)",
  "Giá/m2",
  "Giá (nghìn đồng/m2)",
  "Giá USD",
  "Giá thuê",
  "Giá phí chưa gồm thuế",
] as const;
const CROSS_CELLS = ["75", "4.650.000", "75 triệu"] as const;
/** Who said the unit × the header × the cell: which rule comes first. */
const CROSS: Record<"chưa ai" | PriceUnit, readonly string[]> = {
  "chưa ai": [
    "hỏi ×4.65ty 75tr",
    "m² m² m²",
    "m² m² m²",
    "hỏi hỏi 75tr",
    "hỏi 4.65tr 75tr",
    "hỏi hỏi 75tr",
  ],
  Dong: [
    "hỏi 4.65tr 75tr",
    "hỏi 4.65tr m²",
    "hỏi 4.65tr m²",
    "hỏi 4.65tr 75tr",
    "hỏi 4.65tr 75tr",
    "hỏi 4.65tr 75tr",
  ],
  Million: [
    "75tr hỏi 75tr",
    "75tr hỏi m²",
    "75tr hỏi m²",
    "75tr hỏi 75tr",
    "75tr 4.65tr 75tr",
    "75tr hỏi 75tr",
  ],
  Billion: [
    "75ty hỏi 75tr",
    "75ty hỏi m²",
    "75ty hỏi m²",
    "75ty hỏi 75tr",
    "75ty 4.65tr 75tr",
    "75ty hỏi 75tr",
  ],
  MillionPerSqm: ["m² m² m²", "m² m² m²", "m² m² m²", "m² m² m²", "m² m² m²", "m² m² m²"],
};

describe("the person's word (AC-6) and the order of the rules", () => {
  it.each(Object.entries(CROSS))("the order of the rules, the unit said: %s", (who, answers) => {
    const run: Run = who === "chưa ai" ? {} : { person: who as PriceUnit };
    CROSS_HEADERS.forEach((header, h) => {
      const want = answers[h]!.split(" ");
      CROSS_CELLS.forEach((cell, c) =>
        expect.soft(read(header, cell, run), `rule order: ${who} ${header} ${cell}`).toBe(want[c]),
      );
    });
  });

  it("«Đồng» for the file is đồng in every column and every spelling", () => {
    for (const header of [...CROSS_HEADERS, "Giá (triệu)", "Giá (tỷ)", "Giá lạ"])
      for (const cell of SPELLINGS)
        expect
          .soft(
            read(header, cell, { person: "Dong" }),
            `the person was not heard: ${header} ${cell}`,
          )
          .toBe("4.65tr");
  });

  it("an answer with its unit is the price of its cell in any column", () => {
    for (const header of [...CROSS_HEADERS, "Giá (triệu)", "Giá lạ"])
      for (const [answer, want] of [
        ["4,65 tỷ", "4.65ty"],
        ["25 triệu", "25tr"],
        ["650 triệu", "650tr"],
      ] as const)
        expect
          .soft(
            read(header, "liên hệ", { answers: { "liên hệ": answer } }),
            `the person was not heard: ${header} ← ${answer}`,
          )
          .toBe(want);
    expect
      .soft(
        column("Giá/m2", ["75 triệu", "75.000.000"], {
          answers: { "75 triệu": "7,5 tỷ", "75.000.000": "300 triệu" },
        }),
        "the person was not heard: Giá/m2",
      )
      .toBe("7.5ty 300tr");
  });

  it("an answer that is a bare number leaves the question open, never multiplied (Review Focus 1)", () => {
    const message = "a bare answer was read in silence";
    const by = (raw: string, answer: string): Run => ({ answers: { [raw]: answer } });
    expect
      .soft(
        column("Giá (nghìn đồng)", ["4.650.000", "650.000"], by("650.000", "4.700.000")),
        message,
      )
      .toBe("×4.65ty hỏi");
    expect
      .soft(read("Giá (nghìn đồng)", "liên hệ", by("liên hệ", "4.700.000")), message)
      .toBe("hỏi");
    expect.soft(read("Giá (triệu)", "liên hệ", by("liên hệ", "4.650.000")), message).toBe("hỏi");
  });
});

describe("what a cell outside the promise reads as (AC-7)", () => {
  it("a column with no cell the rules touch carries no new fact", () => {
    for (const [header, cells] of [
      ["Giá bán", ["4.650.000.000", "4,65 tỷ"]],
      ["Giá (triệu)", ["4.650.000.000", "4,65 tỷ"]],
      ["Giá thuê", ["25.000.000"]],
      ["Giá (nghìn đồng)", ["4,65 tỷ", "liên hệ"]],
      ["Giá/m2", ["7,5 tỷ", "liên hệ"]],
    ] as const)
      expect
        .soft(
          Object.keys(mark(header, cells).columns[1]!.facts ?? {}),
          `a fact without a cell: ${header}`,
        )
        .not.toContain("priceDoubt");
  });

  it("a later batch reads its rows by the whole file", () => {
    const whole = ["4.650.000", "4.700.000", "4.650.000.000"];
    const t = mark("Giá (nghìn đồng)", whole);
    expect(whole.map((_, i) => shown(t, i)).join(" ")).toBe("hỏi hỏi 4.65ty");
    whole.forEach((cell, i) => {
      const batch = markTable(
        { headers: [HEADER_UNIT, "Giá (nghìn đồng)"], rows: [["A1-09", cell]] },
        { ...BASE, columns: factsAt(t.columns, i, 1) },
        NO_CHOICES,
      );
      expect
        .soft(batch.cells[0]![1], `batch ${i} apart from the whole file`)
        .toEqual(t.cells[i]![1]);
    });
  });
});

// ---- E2: every cell outside the promise is as it was ------------------------------------------------------------------

const SNAPSHOT = join(__dirname, "fixtures/nhap-excel/gia-so-tran/truoc.json");
const SNAP_HEADERS: readonly string[] = [
  ..."Giá (nghìn đồng)|Giá bán (ngàn đồng)|Giá (k)|Giá (1000đ)|ĐVT: nghìn đồng - Giá|Giá (triệu)|Giá bán (tr)".split(
    "|",
  ),
  ..."Giá (triệu đồng)|Giá (ĐVT: triệu)|Giá (tỷ)|Giá bán (tỷ đồng)|Giá (ĐVT: tỷ)|Giá bán (đơn vị: tỷ)|Giá ($)".split(
    "|",
  ),
  ..."Giá USD|Giá (đô)|Giá/m2|Đơn giá|Giá (triệu/m2)|Giá (đồng/m2)|Giá|Giá bán|Giá (đồng)|Giá (VNĐ)|Giá thuê".split(
    "|",
  ),
  ..."Giá thuê/tháng|Giá thuê (triệu)|Giá đơn vị|Giá/đơn vị|Giá mỗi m²|Giá/m2 đất|Giá/m2 thông thủy|Đơn giá đất".split(
    "|",
  ),
  ..."Giá (nghìn đồng/m2)|Giá USD/m2|Giá thuê/m2|Price per sqm|Giá (nghìn triệu)|Giá (nghìn USD)".split(
    "|",
  ),
  ..."Giá lạ (nghìn đồng)|Giá thuê (nghìn đồng)|Giá (mil)|Giá thuê 1 tháng|Giá thuê theo tháng".split(
    "|",
  ),
  ..."Giá thuê hàng tháng|Tiền thuê|Rental price|Rent|Giá VAT chưa KPBT|Giá + VAT, chưa gồm KPBT".split(
    "|",
  ),
  ..."Giá VAT included|Giá gồm thuế phí|Giá đã gồm VAT|Giá thuế phí đã gồm|Giá phí chưa gồm thuế".split(
    "|",
  ),
  ..."Số tiền thuế đã gồm phí|Chào|Chốt|Giá thuế|GIA THUE|Tỷ giá|Giá căn hộ 75m2".split("|"),
];
const SNAP_CELLS: readonly string[] =
  "2|4,65|75|4.650|4650|650.000|999999|1200000|4.650.000|4650000|4,650,000|75.000.000|100.000.000|100.000.001|499.000.000|850.000.000|4.650.000.000|4,65 tỷ|4650 triệu|75 triệu|150 triệu|500 triệu|501 triệu|980 triệu|120.000.000|75tr/m2|4.650.000 đ|4.650.000 nghìn|180.000 USD|liên hệ".split(
    "|",
  );
/** One line for each person and header: the reading of every cell of SNAP_CELLS, in order. */
const snapshotNow = (): Record<string, string[]> =>
  Object.fromEntries(
    SNAP_PEOPLE.flatMap((who) =>
      SNAP_HEADERS.map((header) => [
        `${who}|${header}`,
        SNAP_CELLS.map((cell) => {
          const t = mark(header, [cell], who === "" ? {} : { person: who });
          const { mark: m, value, why } = t.cells[0]![1]!;
          return `${m} ${String(value)} ${why}`;
        }),
      ]),
    ),
  );

// ---- E2, whole columns: what a cell reads as can hang on the other cells ----------------------------------------------

/** Two sets of columns, each with what the base commit read them as and how many cells each criterion changes. */
const COLUMN_SETS = [
  {
    name: "asking prices",
    columns: columnsToRead,
    snapshot: join(__dirname, "fixtures/nhap-excel/gia-so-tran/truoc-cot.json"),
    // AC-1 was 1555 before row cot-gia-hieu-phay-nghin, and the group of that row was not there. It was 1672 before row
    // gia-chua-ro-don-vi, which asks about nine more cells of it, and the two groups of that row were not there.
    changes: {
      "AC-1": 1681,
      "AC-2": 511,
      "AC-3": 133,
      "AC-4": 179,
      "AC-5": 830,
      "phay-nghin AC-4": 3,
      "chua-ro two marks": 164,
      "chua-ro lone price in full": 13,
    },
  },
  {
    name: "asking and closing prices",
    columns: columnsOfBothPrices,
    snapshot: join(__dirname, "fixtures/nhap-excel/gia-so-tran/truoc-cot-hai-gia.json"),
    // AC-1 was 1303 before row cot-gia-hieu-phay-nghin, and the three groups of that row were not there. It was 1361 before
    // row gia-chua-ro-don-vi, and the two groups of that row were not there.
    changes: {
      "AC-1": 1383,
      "AC-2": 781,
      "AC-3": 794,
      "AC-4": 223,
      "AC-5": 1261,
      "phay-nghin AC-3": 52,
      "phay-nghin AC-4": 5,
      "phay-nghin AC-8": 4,
      "chua-ro two marks": 119,
      "chua-ro lone price in full": 7,
    },
  },
];
/**
 * What row cot-gia-hieu-phay-nghin changed after this one, opened by the owner at its scope gate (Hỏi-4, 2026-12-25): under
 * a plain header, with a unit remembered from an earlier import and none said by a person. Written from its AC-3, AC-4 and
 * AC-8 alone; its AC-2 is AC-1 of this row said again, and is counted there.
 */
function changedByCommaRow(
  { header, run, beside }: ColumnToRead,
  cell: string,
  [was, is]: readonly [string, string],
): string | null {
  const isPlain = /^(?:Giá|Giá bán|Giá đã gồm VAT)$/.test(header);
  if (!isPlain || (run.past !== "Million" && run.past !== "MillionPerSqm")) return null;
  const isBare = /^[\d.,]+$/.test(cell);
  const price = isBare ? Number(cell.replace(/[.,]/g, "")) : 0;
  const isPerSqm = run.past === "MillionPerSqm";
  if (isPerSqm && price >= 1e6 && price <= 5e8) return is === "ask:m²" ? "phay-nghin AC-3" : null;
  // The one way from asked to written: a whole price of more than 500 million.
  if (isPerSqm && price > 5e8 && was.startsWith("ask:"))
    return is === "ask:xa" || !is.startsWith("ask:") ? "phay-nghin AC-3" : null;
  const isBesidePlain = run.target === "Listing.closePrice" && beside?.header === "Giá";
  if (isPerSqm && isBare && isBesidePlain) return is === "ask:m²" ? "phay-nghin AC-8" : null;
  // With the small numbers out of the column, a price stands far from the others, or is asked for another reason.
  return is === "ask:xa" || (was === "ask:xa" && is === "ask:hỏi") ? "phay-nghin AC-4" : null;
}
/**
 * What row gia-chua-ro-don-vi asks about since, opened by the owner at its scope gate (2026-12-26): a cell typed with both
 * marks, and a lone price in full on a first import, each only from written to asked.
 */
function askedSince(
  column: ColumnToRead,
  i: number,
  was: string,
  now: readonly string[],
): string | null {
  if (was.startsWith("ask:") || now[i] !== "ask:hỏi") return null;
  const kind = askedByUnit(
    column,
    i,
    now.map((x) => x.slice(x.indexOf(":") + 1)),
  );
  return kind === "two marks" || kind === "lone price in full" ? `chua-ro ${kind}` : null;
}
/** The mark and the reading of each cell of each column. */
const columnsNow = (columns: readonly ColumnToRead[]) =>
  columns.map(({ header, run, cells, beside }) => {
    const target = run.target ?? "Listing.listPrice";
    const other = target === "Listing.listPrice" ? "Listing.closePrice" : "Listing.listPrice";
    const t = beside
      ? markFile(
          [
            [header, target],
            [beside.header, other],
          ],
          cells.map((c, i) => [c, beside.cells[i]!]),
          run,
        )
      : mark(header, cells, run);
    return cells.map((_, i) => `${t.cells[i]![1]!.mark}:${shown(t, i)}`).join(" ");
  });

describe("the matrix before this row (E2)", () => {
  it("a cell far from the others is still asked when the question about another cell leaves under five prices", () => {
    for (const [header, cells, now] of [
      ["Giá (triệu)", ["4650", "4700", "4800", "46500", "4.650.000"], "4.65ty 4.7ty 4.8ty xa hỏi"],
      ["Giá (tỷ)", ["4,65", "4,7", "4,8", "46,5", "4.650.000"], "4.65ty 4.7ty 4.8ty xa hỏi"],
      ["Giá", ["4,65 tỷ", "4,7 tỷ", "4,8 tỷ", "46,5 tỷ", "4.650.000"], "4.65ty 4.7ty 4.8ty xa hỏi"],
      // Four prices in all were never enough to compare.
      ["Giá (triệu)", ["4650", "4700", "46500", "4.650.000"], "4.65ty 4.7ty 46.5ty hỏi"],
      // The asked cells are most of the column: the one left is compared as before this row, never written in silence.
      [
        "Giá (triệu)",
        ["46500", "4.650.000", "4.700.000", "4.800.000", "4.900.000"],
        "xa hỏi hỏi hỏi hỏi",
      ],
      // Two readings of one spelling: asked, and still one of the prices of its column (thousands).
      [
        "Giá (nghìn đồng)",
        ["4.650.000", "4.700.000", "4.800.000", "4.650,000", "46,5 tỷ"],
        "×4.65ty ×4.7ty ×4.8ty hỏi xa",
      ],
      [
        "Giá (nghìn đồng)",
        ["4.650.000", "4.700.000", "46.500.000", "4.650,000", "4.700,000"],
        "×4.65ty ×4.7ty xa hỏi hỏi",
      ],
      // One price in full: nothing is in thousands, and it is as far from the others as it was.
      [
        "Giá (nghìn đồng)",
        ["4.650.000", "4.700.000", "4.650.000", "4.700.000", "4.650.000.000"],
        "hỏi hỏi hỏi hỏi xa",
      ],
      // A tax: every bare number is asked, and the cells with their own unit are compared as before.
      [
        "Số tiền thuế đã gồm phí",
        ["4,7", "49 tỷ", "49 tỷ", "120.000.000", "120.000.000"],
        "hỏi xa xa hỏi hỏi",
      ],
    ] as const)
      expect.soft(column(header, cells), `far price written in silence: ${header}`).toBe(now);
  });

  it("a closing price is compared, and read by the unit an earlier import left, as before", () => {
    const small = ["4,65", "4,7", "4,8"];
    for (const [header, cells, past, now] of [
      ["Giá (tỷ)", [...small, "46,5", "4.650.000"], undefined, "4.65ty 4.7ty 4.8ty xa hỏi"],
      // The column is read in đồng, or per m², whatever most of its numbers look like.
      ["Giá chốt", [...small, "4.650.000"], "Dong", "hỏi hỏi hỏi 4.65tr"],
      ["Giá chốt", [...small, "4.650.000"], "MillionPerSqm", "m² m² m² m²"],
    ] as const)
      expect
        .soft(
          column(header, cells, { target: "Listing.closePrice", ...(past ? { past } : {}) }),
          `closing price read otherwise: ${header} ${past ?? ""}`,
        )
        .toBe(now);
  });

  it("beside an asking price that says no unit, a closing price keeps the unit an earlier import left", () => {
    const asking = ["650.000", "liên hệ", "4,65", "4.650.000"];
    const closing = ["4,65", "4,7", "4,8", "4.650.000"];
    for (const [past, now] of [
      ["Dong", "hỏi hỏi hỏi 4.65tr"],
      ["MillionPerSqm", "m² m² m² m²"],
    ] as const) {
      const file = markFile(
        [
          ["Giá", "Listing.listPrice"],
          ["Giá chốt", "Listing.closePrice"],
        ],
        closing.map((c, i) => [asking[i]!, c]),
        { past },
      );
      expect
        .soft(
          closing.map((_, i) => shown(file, i, 2)).join(" "),
          `closing price read otherwise beside a price: ${past}`,
        )
        .toBe(now);
    }
  });

  it("in a file with two prices a far price is still asked in both, whatever an earlier import left", () => {
    const cells = ["4,65", "4,7", "4,8", "46,5", "4.650.000"];
    for (const asking of ["Giá (tỷ)", "Giá"])
      for (const past of [undefined, "Dong", "MillionPerSqm"] as const) {
        const file = markFile(
          [
            [asking, "Listing.listPrice"],
            ["Giá chốt", "Listing.closePrice"],
          ],
          cells.map((c) => [c, c]),
          past ? { past } : {},
        );
        for (const col of [1, 2])
          expect
            .soft(
              cells.map((_, i) => shown(file, i, col)).join(" "),
              `two prices read otherwise: ${asking} ${past ?? ""} column ${col}`,
            )
            .toBe("4.65ty 4.7ty 4.8ty xa hỏi");
      }
  });

  it.runIf(process.env["GHI_ANH_CHUP"] === "1")(
    "writes the snapshot of whole columns, on the base commit only",
    () => {
      for (const { columns, snapshot } of COLUMN_SETS)
        writeFileSync(snapshot, `${JSON.stringify(columnsNow(columns()), null, 1)}\n`);
    },
  );

  it.each(COLUMN_SETS)(
    "every cell of a whole column outside the promise is the same: $name",
    (set) => {
      expect(existsSync(set.snapshot), "no snapshot of the base commit").toBe(true);
      const before = JSON.parse(readFileSync(set.snapshot, "utf8")) as string[];
      const columns = set.columns();
      const now = columnsNow(columns);
      expect(before.length).toBe(columns.length);
      expect(new Set(columns.map((c) => JSON.stringify(c))).size).toBeGreaterThan(2900);
      const changed: Record<string, number> = {};
      before.forEach((line, k) =>
        line.split(" ").forEach((was, i) => {
          const [column, is] = [columns[k]!, now[k]!.split(" ")[i]!];
          if (is === was) return;
          const cell = column.cells[i]!;
          const promise =
            mayChangeInColumn(column, cell, [was, is]) ??
            changedByCommaRow(column, cell, [was, is]) ??
            askedSince(column, i, was, now[k]!.split(" "));
          expect
            .soft(
              promise,
              `cell changed in its column: ${JSON.stringify(column.run)} ${column.header} [${column.cells.join(" ; ")}]${column.beside ? ` beside ${column.beside.header} [${column.beside.cells.join(" ; ")}]` : ""} ${column.cells[i]}: ${was} → ${is}`,
            )
            .not.toBeNull();
          if (promise) changed[promise] = (changed[promise] ?? 0) + 1;
        }),
      );
      process.stdout.write(
        `changed cells of whole columns by criterion: ${JSON.stringify(changed)}\n`,
      );
      expect(changed, "cell changed in its column: how many for each criterion").toEqual(
        set.changes,
      );
    },
  );

  it("a whole column with «ĐVT: tỷ» in its header reads as one with «tỷ» alone (AC-5)", () => {
    const said = columnsToRead().filter((c) => c.header === "Giá (ĐVT: tỷ)");
    expect(said.length).toBeGreaterThan(100);
    const plain = columnsNow(said.map((c) => ({ ...c, header: "Giá (tỷ)" })));
    columnsNow(said).forEach((line, k) =>
      expect.soft(line, `ĐVT read otherwise: [${said[k]!.cells.join(" ; ")}]`).toBe(plain[k]),
    );
  });

  it.runIf(process.env["GHI_ANH_CHUP"] === "1")(
    "writes the snapshot, on the base commit only",
    () => {
      const read = Object.fromEntries(
        Object.entries(snapshotNow()).map(([k, line]) => [k, line.join(" | ")]),
      );
      writeFileSync(
        SNAPSHOT,
        `${JSON.stringify({ cells: SNAP_CELLS.join(" | "), read }, null, 2)}\n`,
      );
    },
  );

  it("every cell outside the promise is the same", () => {
    expect(existsSync(SNAPSHOT), "no snapshot of the base commit").toBe(true);
    const before = JSON.parse(readFileSync(SNAPSHOT, "utf8")) as {
      cells: string;
      read: Record<string, string>;
    };
    const now = snapshotNow();
    expect(before.cells).toBe(SNAP_CELLS.join(" | "));
    expect(Object.keys(now)).toEqual(Object.keys(before.read));
    const changed: Record<string, number> = {};
    for (const [key, line] of Object.entries(before.read))
      line.split(" | ").forEach((was, i) => {
        const [is, cell] = [now[key]![i]!, SNAP_CELLS[i]!];
        if (is === was) return;
        const [who, header] = key.split("|") as [(typeof SNAP_PEOPLE)[number], string];
        const promise = mayChange(who, header, cell);
        expect
          .soft(promise, `cell changed outside the promise: ${key} ${cell}: ${was} → ${is}`)
          .not.toBeNull();
        if (promise) changed[promise] = (changed[promise] ?? 0) + 1;
      });
    // A limit moved down leaves a promised cell as it was, which the loop above cannot see, so the counts are held too.
    process.stdout.write(`changed cells by criterion: ${JSON.stringify(changed)}\n`);
    expect(changed, "cell changed outside the promise: how many for each criterion").toEqual({
      "AC-1": 678,
      "AC-2": 80,
      "AC-3": 667,
      "AC-4": 18,
      "AC-5": 77,
    });
  });
});
