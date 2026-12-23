// @vitest-environment jsdom
// Row NT-S (nap-tep-trang-thai-da-giao-dich): a status cell of a file that says the unit is already dealt with, and the
// two questions a person answers about it on the step of values. The words come from the contract, typed here by hand,
// never read from the code. markTable, the door's schema and ImportWizard are real; the server is a fake that answers each
// preview with markTable's own table.
import { readdirSync, readFileSync, statSync } from "node:fs";

import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { LABELS } from "@/generated/labels";
import { fold, label } from "@/modules/company-config";
import { SessionRoles } from "@/modules/identity/ui";
import {
  cellKey,
  markTable,
  NO_CHOICES,
  readTable,
  type Choices,
  type LayerView,
  type MarkedTable,
} from "@/modules/imports";
import { FORMULA_ERRORS } from "@/modules/imports/cell-readers";
import { DEALT_WORDS, saysDealt } from "@/modules/imports/deal-words";
import { createImportsHandlers } from "@/modules/imports/imports-http";
import { redactCell, redactedParts } from "@/modules/imports/redact";
import { statusGroupsOf } from "@/modules/imports/status-questions";
import { DEALT_AS_TYPED, holdsMasked, STATUS_PLAIN } from "@/modules/imports/status-written";
import { writtenValueOf } from "@/modules/imports/table";
import { VALUE_CONCEPTS } from "@/modules/imports/targets";
import { ImportWizard } from "@/modules/imports/ui";
import { IMPORT_COPY as C } from "@/modules/imports/ui/copy";
import { createListings, type NewListing } from "@/modules/listings/create";
import { detailOf, wordsOf } from "@/modules/listings/ui/record-parts/history";

const { previewImport } = vi.hoisted(() => ({
  previewImport: vi.fn(async (..._args: unknown[]) => ({})),
}));
vi.mock("server-only", () => ({}));
vi.mock("@/modules/imports/store", () => ({ BATCH_ROWS: 200, previewImport }));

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

describe("the history of a unit keeps the status the file wrote (AC-3)", () => {
  const listing = (over: Partial<NewListing>): NewListing => ({
    id: "l-1",
    unit: { upi: "u-1" },
    listAgentUserId: "m-1",
    listAgentFullName: "[Tên]",
    standardStatus: "Incomplete",
    listPrice: null,
    feeInclusion: null,
    furnished: null,
    occupantType: null,
    withdrawnReason: null,
    legalStatus: null,
    financing: null,
    customFields: {},
    lastConfirmedAt: null,
    ...over,
  });
  /** What createListings hands the database as the changes of the events it writes. */
  const changesOf = async (runId: string | null, item: NewListing): Promise<unknown[]> => {
    const sent: unknown[] = [];
    const client = {
      query: async (text: string, params: unknown[] = []) => {
        if (/insert into listing_events/.test(text)) sent.push(...params);
        return { rows: [], rowCount: 1 };
      },
    };
    await createListings(client, "c-1", runId, [item]);
    return sent;
  };

  it("the creation carries the written status to its event, and only for a file", async () => {
    const written = JSON.stringify(await changesOf("run-1", listing({ statusWritten: "Đã cọc" })));
    expect(written).toContain("statusWritten");
    expect(written).toContain("Đã cọc");
    for (const none of [undefined, null, ""])
      expect(
        JSON.stringify(await changesOf("run-1", listing({ statusWritten: none }))),
      ).not.toContain("statusWritten");
    expect(
      JSON.stringify(await changesOf(null, listing({ statusWritten: "Đã cọc" }))),
    ).not.toContain("Đã cọc");
  });

  it("the line of the creation says it word for word, and says nothing without it", () => {
    const w = wordsOf(Object.fromEntries(Object.entries(LABELS).map(([c, l]) => [c, l.pref])));
    const line = (change: Record<string, unknown>) =>
      detailOf(
        {
          kind: "Created",
          change,
          actorRoles: ["ListAgent"],
          isMe: false,
          occurredAt: "2026-12-22T09:00:00.000Z",
          listingNumber: 1,
        },
        w,
      );
    expect(line({ source: "File", statusWritten: "ĐÃ cọc - gọi lại" })).toBe(
      "Trạng thái gốc: «ĐÃ cọc - gọi lại»",
    );
    expect(line({ source: "File" })).toBeUndefined();
    expect(line({ source: "Typed" })).toBeUndefined();
    expect(line({ source: "File", statusWritten: 3 })).toBeUndefined();
  });
});

const LAYER: LayerView = { labels: [], fields: [], aliases: [], templates: [] };
/** Every unit code is one unit of the catalog, so every row the file does not repeat makes a listing. */
const ctxOf = (rows: readonly (readonly string[])[], layer: LayerView = LAYER) => ({
  layer,
  today: "2026-12-22",
  units: new Map(
    rows.map((r) => [
      fold(r[0] ?? ""),
      { kind: "catalog" as const, via: "catalog" as const, unitKeys: [`k-${fold(r[0] ?? "")}`] },
    ]),
  ),
  listed: new Set<string>(),
});
const mark = (
  headers: string[],
  rows: string[][],
  choices: Partial<Choices> = {},
  layer: LayerView = LAYER,
): MarkedTable => markTable({ headers, rows }, ctxOf(rows, layer), { ...NO_CHOICES, ...choices });
/** The dirty set of the leak suite: files with seeded personal data, and the seeds. */
const DIRTY = "evals/nap-tep-ai";
const filesIn = (dir: string): string[] =>
  readdirSync(dir).flatMap((f) => {
    const p = `${dir}/${f}`;
    return statSync(p).isDirectory() ? filesIn(p) : /\.(xlsx|csv)$/.test(f) ? [p] : [];
  });
const CODE = "Mã căn";
const STATUS = "Trạng thái";
const REASON = "Lý do ngừng";

describe("AC-3, AC-4 · a formula's error in the status cell says nothing", () => {
  it.each(FORMULA_ERRORS)("%s is no dealt word and asks nothing", (error) => {
    expect(saysDealt(error)).toBe(false);
    const rows = [
      ["A-1", error],
      ["A-2", ` ${error.toLowerCase()} `],
      ["A-3", "Đang bán"],
    ];
    const t = mark([CODE, STATUS], rows);
    for (const r of [0, 1])
      expect(t.cells[r]![1], "a formula's error was read").toEqual({
        mark: "keep",
        value: null,
        why: "formula-error",
      });
    expect(t.questions).toEqual([]);
    expect(statusGroupsOf(t, rows, NO_CHOICES)).toEqual([]);
  });
});

describe("AC-3 · a name masked on one row is held back wherever the column writes it again", () => {
  /** Cells the redaction rule masks: a name in title case, one in capitals, one after an honorific, an account. */
  const MASKED = [
    "Đã cọc chị Nguyễn Thị Mẫu",
    "TRẦN VĂN THỬ ĐÃ CỌC",
    "Anh Mẫu đã cọc",
    "Đã thuê, stk 123456",
  ];
  const AGAIN = [
    "nguyễn thị mẫu đang thuê",
    "đã cọc nguyễn thị mẫu",
    "đặt cọc - nguyen thi mau, chờ ký",
    "đang thuê (trần văn thử)",
    "chị mẫu đang thuê",
    "đang thuê mẫu",
    "đã cọc 123456",
  ];
  const CLEAN = [
    "Đã cọc",
    "đang thuê",
    "Đang giao dịch",
    "Đã cọc đợt 1",
    "Đang bán, view sông",
    "Đi vắng",
    "",
  ];
  const heldIn = (cells: readonly string[]) => {
    const t = mark(
      [CODE, STATUS],
      cells.map((c, i) => [`A-${i}`, c]),
    );
    const rows = new Set(t.columns[1]!.facts?.twinRows ?? []);
    return cells.filter((_, r) => rows.has(r));
  };

  it("with other words around it, in lower case, without marks, or by the given name after an honorific", () => {
    expect(heldIn([...AGAIN, ...CLEAN, ...MASKED]), "personal data reached the history").toEqual([
      ...AGAIN,
      ...MASKED,
    ]);
  });

  // Every way one name is typed twice, by hand: how it is masked first × how it is written again.
  const FIRST = [
    "Đã cọc chị Nguyễn Thị Mẫu",
    "NGUYỄN THỊ MẪU ĐÃ CỌC",
    "Nguyen Thi Mau da coc",
    "Nguyễn Thị Mẫu đã cọc".normalize("NFD"),
    "Nguyễn  Thị   Mẫu, đã cọc",
    "Đã cọc-Nguyễn.Thị.Mẫu",
    "DANG BAN CHO NGUYEN THI MAU",
  ];
  const WAYS: [string, string][] = [
    ["lower case", "nguyễn thị mẫu đang thuê"],
    ["mixed case", "nGUYỄN tHỊ mẪU đang thuê"],
    ["no marks", "dang thue nguyen thi mau"],
    ["another encoding", "đang thuê nguyễn thị mẫu".normalize("NFD")],
    ["more spaces", "đang thuê  nguyễn   thị\u00a0mẫu "],
    ["signs touching it", "đang thuê(nguyễn.thị-mẫu)?"],
    ["a mark after it", "đang thuê nguyễn thị mẫu?"],
    ["an invisible sign inside", "đang thuê nguyễn\u200bthị mẫu"],
    ["the given name after an honorific", "chị mẫu: đang thuê"],
    ["the same with a mark after it", "đang thuê, c.mẫu?"],
  ];
  it.each(WAYS)("one table of variants: %s", (_, again) => {
    for (const first of FIRST)
      expect(
        [first, heldIn([again, first, ...CLEAN])],
        "personal data reached the history",
      ).toEqual([first, [again, first]]);
  });

  it("a name masked in another column holds the status that writes it; a one-word name there does not", () => {
    const rows = [
      ["A-1", "nguyễn thị mẫu đã cọc", ""],
      ["A-2", "đã thanh toán", "Chị Nguyễn Thị Mẫu"],
      ["A-3", "chị thanh đã cọc", "Anh Thanh 0900 000 012"],
      ["A-4", "Đã cọc", "Nguyễn Thị Mẫu"],
    ];
    for (const header of ["Ghi chú", "Chủ nhà"]) {
      const t = mark([CODE, STATUS, header], rows);
      expect([header, t.columns[1]!.facts?.twinRows], "personal data reached the history").toEqual([
        header,
        [0, 2],
      ]);
    }
  });

  // Found by an independent reader: how a name is masked, then a cell that is the same person again.
  it.each([
    ["Anh Đạt đã cọc", "anh đạt đang thuê"],
    ["Chị Tâm đã cọc", "chị tâm đang thuê"],
    ["Anh Hân đã cọc", "gửi anh hân, đang thuê"],
    ["Anh Dat da coc", "anh dat dang thue"],
    ["Trần Văn Thử đã cọc", "trần thử đang thuê"],
    ["Nguyễn Văn Giao đã cọc", "nguyễn giao đang thuê"],
    ["NGUYỄN VĂN GIAO ĐÃ CỌC", "anh giao đang thuê"],
    ["Nguyễn V. Mẫu", "nguyễn văn mẫu đang thuê"],
    ["Nguyễn Văn Mẫu", "đang thuê nguyễn v. mẫu"],
    ["Anh Đinh Văn Mẫu Giữ Chỗ", "đinh văn mẫu đang thuê"],
    ["Đặng Văn Mẫu đã cọc", "đặng mẫu đang thuê"],
    ["DANG VAN MAU DA COC", "đặng văn mẫu đang thuê"],
  ])("«%s» masked: «%s» is that person again", (first, again) => {
    expect(heldIn([again, first, ...CLEAN]), "personal data reached the history").toEqual([
      again,
      first,
    ]);
  });

  // The whole class round 2 found one member of: a given name that, typed with no marks, reads as a word a status is made
  // of («Dat» is «Đạt» and «đặt»). The words are the rule's own vocabulary, so a status word added later is covered here
  // by itself. Every such word × what stands before it × how the person is written again.
  describe("a given name that reads as a status word", () => {
    const WORDS = [...STATUS_PLAIN];
    const title = (w: string) => w[0]!.toUpperCase() + w.slice(1);
    const BEFORE = ["Nguyen Tien", "Tran Quoc", "Le Thanh", "Pham Ngoc", "Nguyen Van", "Vu"];
    const masked = BEFORE.flatMap((b) =>
      WORDS.flatMap((w) => {
        const name = `${b} ${title(w)}`;
        return [`${name} da coc`, `Dang thue, ${name}`, `${name} da coc`.toUpperCase()].map(
          (first) => ({ first, surname: b.split(" ")[0]!.toLowerCase(), w }),
        );
      }),
    );

    it("the table is the whole closed list", () => {
      expect(WORDS).toEqual(expect.arrayContaining(["dat", "giao", "dang", "cho", "tam", "han"]));
      const labels = Object.values(VALUE_CONCEPTS["Listing.standardStatus"]!).map((c) => label(c));
      const vocabulary = [...DEALT_WORDS, ...labels].flatMap((t) => fold(t).split(" "));
      expect(new Set(WORDS)).toEqual(new Set(vocabulary));
      expect(masked).toHaveLength(6 * 3 * WORDS.length);
      expect(masked.every((m) => holdsMasked(m.first))).toBe(true);
    });

    it("is that person again after a surname or an honorific, in the column and from another column", () => {
      const leaks = masked.flatMap(({ first, surname, w }) =>
        [
          `anh ${w} dang thue`,
          `da coc, chi ${w}`,
          `${surname} ${w} dang thue`,
          `Dang thue (a.${w})`,
          `dang ban, goi  ${surname}\u00a0${w}?`,
          `đang thuê - ông ${w}`.normalize("NFD"),
          `đã cọc ${title(surname)}_${w}`,
        ].flatMap((again) => {
          const here = heldIn([again, first]).includes(again);
          const t = mark([CODE, STATUS, "Chủ nhà"], [["A-1", again, first]]);
          const there = t.columns[1]!.facts?.twinRows?.includes(0) === true;
          return here && there ? [] : [[first, again, here, there]];
        }),
      );
      expect(leaks, "personal data reached the history").toEqual([]);
    });

    it("takes no status typed with its marks, and no short one typed without", () => {
      const plain = ["Đã cọc", "Đặt cọc", "Đang thuê", "Đang bán", "Đang giao dịch", "Cho thuê"];
      const bare = ["da coc", "dat coc", "dang thue", "dang ban", "cho thue"];
      for (const { first } of masked)
        expect([first, heldIn([...plain, ...bare, first])], "the word of the file is lost").toEqual(
          [first, [first]],
        );
    });
  });

  it("an account of another column is the same number however its digits are grouped", () => {
    for (const [note, again] of [
      ["STK 123456", "Đã cọc 123 456"],
      ["STK 123.456.78", "Đã cọc 12345678"],
      ["stk: 1234-567", "đang thuê (1234567)"],
    ] as const) {
      const t = mark(
        [CODE, STATUS, "Ghi chú"],
        [
          ["A-1", again, note],
          ["A-2", "Đã cọc 12/2026", ""],
        ],
      );
      expect([again, t.columns[1]!.facts?.twinRows], "personal data reached the history").toEqual([
        again,
        [0],
      ]);
    }
  });

  // What the rule masks is written here by hand, so a rule that stops masking one of them is seen.
  it.each([
    ["DANG THUE", true],
    ["Dang Giao Dich", true],
    ["DANG BAN", true],
    ["Đặng Văn Mẫu đã cọc", true],
    ["Anh Đạt đã cọc", true],
    ["Chị Tâm", true],
  ])("«%s» in the column holds back no status typed with its marks", (masked, isMasked) => {
    const plain = ["Đã cọc", "Đặt cọc", "Đang thuê", "Đang bán", "Đang giao dịch", "Tạm ngừng"];
    const more = ["Đang thuê văn phòng", "Đã đặt cọc", "Chưa đủ để rao", "Ngừng hẳn"];
    expect(holdsMasked(masked)).toBe(isMasked);
    expect(heldIn([...plain, ...more, masked]), "the word of the file is lost").toEqual([masked]);
  });

  it("the dealt words with their marks are the words of the closed list, and no other", () => {
    const folded = (texts: readonly string[]) =>
      [...new Set(texts.flatMap((t) => fold(t).split(" ")))].sort();
    expect(folded([DEALT_AS_TYPED])).toEqual(folded(DEALT_WORDS));
  });

  it.each(["ANH THU ĐÃ CỌC", "Chị Đang Bán", "Cô Thuê đã cọc", "NGUYỄN VĂN BÁN ĐÃ THUÊ"])(
    "«%s» in the column takes no plain status word with it",
    (masked) => {
      const plain = ["Đã cọc", "Đang thuê", "Đang bán", "Đã thuê", "Tạm ngừng", "Đang giao dịch"];
      expect(heldIn([...plain, masked]), "the word of the file is lost").toEqual([masked]);
    },
  );

  it("the same cells with no masked name in the column hold nothing (declared limit)", () => {
    expect(heldIn([...AGAIN.slice(0, 4), ...CLEAN])).toEqual([]);
  });

  it("a cell that only differs in how its letters are encoded is no personal data, nor are its twins", () => {
    const cells = ["Đã cọc".normalize("NFD"), "Đã cọc", "Đã cọc giữ", "Đã cọc ½", "Đang thuê"];
    expect(cells[0]).not.toBe(cells[1]);
    expect(heldIn(cells), "the word of the file is lost").toEqual([]);
    expect(cells.map(holdsMasked), "the word of the file is lost").toEqual(cells.map(() => false));
  });

  it("the parts of a cell put together are the cell as it may leave, and what they stood for is the cell", async () => {
    const { seeds } = JSON.parse(readFileSync(`${DIRTY}/gieo.json`, "utf8")) as { seeds: string[] };
    const cells = new Set([...MASKED, ...AGAIN, ...CLEAN]);
    for (const s of seeds) for (const c of [s, `Đã cọc ${s} gọi lại`]) cells.add(c);
    for (const f of [...filesIn(DIRTY), ...filesIn("tests/fixtures/nhap-excel")]) {
      const read = await readTable(new File([readFileSync(f)], f), f);
      if (read.ok) for (const c of [...read.headers, ...read.rows.flat()]) cells.add(c);
    }
    expect(cells.size).toBeGreaterThan(1000);
    // Written by hand: redactCell is these parts put together, so it alone could not say they are right.
    for (const [cell, leaves, was] of [
      ["Đã cọc chị Nguyễn Thị Mẫu", "Đã cọc chị [Tên]", ["Nguyễn Thị Mẫu"]],
      ["TRẦN VĂN THỬ ĐÃ CỌC", "[Tên]", ["TRẦN VĂN THỬ ĐÃ CỌC"]],
      ["Đã thuê, stk 123456", "Đã thuê, stk [STK]", ["123456"]],
      ["gọi 0900 000 012 gặp anh Mẫu", "gọi [SĐT] gặp anh [Tên]", ["0900 000 012", "Mẫu"]],
      ["Đã cọc đợt 1", "Đã cọc đợt 1", []],
    ] as const) {
      const parts = redactedParts(cell);
      expect(parts.map((p) => p.text).join(""), "the rule masks another stretch").toBe(leaves);
      expect(parts.flatMap((p) => (p.was === undefined ? [] : [p.was]))).toEqual(was);
    }
    let masked = 0;
    for (const c of cells) {
      const parts = redactedParts(c);
      const out = parts.map((p) => p.text).join("");
      expect(out).toBe(redactCell(c));
      if (parts.some((p) => p.was !== undefined)) masked += 1;
      // Nothing is lost between the parts: only the way a letter or a digit is encoded differs from the cell.
      const back = parts.map((p) => p.was ?? p.text).join("");
      if (!/\p{N}/u.test(c.replace(/[0-9]/g, ""))) expect(back).toBe(c.normalize("NFC"));
    }
    expect(masked).toBeGreaterThan(seeds.length);
  });
});

describe("AC-7 · one reason, in one order: the file, the person, the sale proposal", () => {
  const given = (reason: "sold_elsewhere" | "owner_changed_mind" | "unreachable") => ({
    cells: { [cellKey(0, 1)]: { value: "Withdrawn", reason } },
  });

  it("a reason the person gave for a row is that row's status and reason", () => {
    const t = mark([CODE, STATUS], [["A-1", "Ngừng hẳn"]], given("unreachable"));
    expect([t.cells[0]![1]!.mark, t.cells[0]![1]!.value, t.cells[0]![1]!.why]).toEqual([
      "fixed",
      "Withdrawn",
      "chosen",
    ]);
    expect(t.rows[0]!.statusTaken, "the reason question came back").toEqual({
      standardStatus: "Withdrawn",
      withdrawnReason: "unreachable",
    });
    expect(t.questions.filter((q) => q.kind === "value")).toEqual([]);
  });

  it("the status alone, with no reason, still asks as before", () => {
    const t = mark([CODE, STATUS], [["A-1", "Ngừng hẳn"]], {
      cells: { [cellKey(0, 1)]: { value: "Withdrawn" } },
    });
    expect([t.cells[0]![1]!.mark, t.cells[0]![1]!.why]).toEqual(["ask", "status-needs"]);
    expect(t.rows[0]!.statusTaken).toBeUndefined();
  });

  const HEADERS = [CODE, STATUS, REASON, "Pháp lý"];
  it.each([
    [
      "the file's reason stands over the person's",
      "Mất liên lạc",
      "owner_changed_mind",
      false,
      null,
    ],
    [
      "the file's reason stands over the person's and the proposal",
      "Mất liên lạc",
      "owner_changed_mind",
      true,
      null,
    ],
    ["the person's, with no proposal", "", "owner_changed_mind", false, "owner_changed_mind"],
    ["the person's stands over the proposal", "", "owner_changed_mind", true, "owner_changed_mind"],
    ["the proposal's when nobody gave one", "", null, true, "sold_elsewhere"],
    ["none at all", "", null, false, null],
  ] as const)("%s", (_, inFile, person, sold, taken) => {
    const t = mark(HEADERS, [["A-1", "Ngừng hẳn", inFile, "Sổ hồng, đã bán"]], {
      ...(person ? given(person) : {}),
      proposals: { sold },
    });
    expect(
      t.rows[0]!.statusTaken?.withdrawnReason ?? null,
      "the sale proposal took the reason",
    ).toBe(taken);
    if (inFile)
      expect([t.cells[0]![1]!.value, t.cells[0]![2]!.value]).toEqual(["Withdrawn", "unreachable"]);
  });

  it.each([false, true])(
    "a row whose file gives the reason is in no box, though the person answered it (proposal %s)",
    (sold) => {
      const rows = [
        ["A-1", "Ngừng hẳn", "Mất liên lạc", "Sổ hồng, đã bán"],
        ["A-2", "Ngừng hẳn", "", "Sổ hồng"],
      ];
      const choices = { ...NO_CHOICES, ...given("owner_changed_mind"), proposals: { sold } };
      const boxes = statusGroupsOf(mark(HEADERS, rows, choices), rows, choices);
      expect(boxes.flatMap((g) => g.rows)).toEqual([1]);
    },
  );

  // On the screen such a row is asked about only once the proposal is taken, and «Withdrawn» then takes the proposal's
  // reason; a reason of its own comes through the door.
  it("a row the sale word contradicts is in the box for the reason a person gave it, never for the proposal's", () => {
    const rows = [["A-1", "Đang bán", "", "Sổ hồng, đã bán"]];
    const seen = (answer?: NonNullable<Choices["cells"]>[string]) => {
      const choices = {
        ...NO_CHOICES,
        ...(answer ? { cells: { [cellKey(0, 1)]: answer } } : {}),
        proposals: { sold: true },
      };
      const t = mark(HEADERS, rows, choices);
      return {
        reason: t.rows[0]!.statusTaken?.withdrawnReason ?? null,
        boxes: statusGroupsOf(t, rows, choices).map((g) => [g.kind, g.rows, g.chosen]),
      };
    };
    const own = { value: "Withdrawn", reason: "owner_changed_mind" } as const;
    expect(seen()).toEqual({ reason: null, boxes: [] });
    expect(seen({ value: "Withdrawn" })).toEqual({ reason: "sold_elsewhere", boxes: [] });
    expect(seen(own)).toEqual({ reason: own.reason, boxes: [["reason", [0], own]] });
  });

  it("no row is withdrawn without a reason, whatever the file, the person and the proposal say", () => {
    const answers = [
      undefined,
      { value: null },
      { value: "Active" },
      { value: "Withdrawn" },
      { value: "Withdrawn", reason: "owner_changed_mind" as const },
      // The rest of what the door takes: other statuses, one an import cannot set, a name typed, a word nobody knows, a
      // reason beside another status or beside no answer.
      { value: "Hold" },
      { value: "Incomplete" },
      { value: "Pending" },
      { value: "Closed" },
      { value: "Ngừng hẳn", reason: "unreachable" as const },
      { value: "chữ lạ", reason: "unreachable" as const },
      { value: "Active", reason: "unreachable" as const },
      { value: null, reason: "unreachable" as const },
    ];
    const seen: string[] = [];
    for (const status of ["Ngừng hẳn", "Đang bán", "Đã cọc", "Tạm ngừng", ""])
      for (const inFile of ["", "Mất liên lạc", "Chủ bán nơi khác"])
        for (const legal of ["Sổ hồng", "Sổ hồng, đã bán"])
          for (const sold of [undefined, false, true])
            for (const answer of answers) {
              const t = mark(HEADERS, [["A-1", status, inFile, legal]], {
                ...(answer ? { cells: { [cellKey(0, 1)]: answer } } : {}),
                ...(sold === undefined ? {} : { proposals: { sold } }),
              });
              const taken = t.rows[0]!.statusTaken;
              const written = taken?.standardStatus ?? writtenValueOf(t.cells[0]![1]!);
              const reason = taken?.withdrawnReason ?? writtenValueOf(t.cells[0]![2]!);
              const said = JSON.stringify([status, inFile, legal, sold, answer]);
              expect([null, "Incomplete", "Active", "Hold", "Withdrawn"], said).toContain(written);
              if (written !== "Withdrawn") expect(taken, said).toBeUndefined();
              if (written === "Withdrawn") {
                seen.push(said);
                expect(reason, `a withdrawn row has no reason: ${said}`).not.toBeNull();
                if (inFile)
                  expect(reason, `the file's reason was lost: ${said}`).toBe(
                    inFile === "Mất liên lạc" ? "unreachable" : "sold_elsewhere",
                  );
                else if (answer?.reason && ["Withdrawn", "Ngừng hẳn"].includes(answer.value ?? ""))
                  expect(reason, said).toBe(answer.reason);
                // Only the proposal is left: a reason sent beside another status, or beside no status, is not read.
                else expect([reason, sold], said).toEqual(["sold_elsewhere", true]);
              }
            }
    // A row whose file says «Đang bán» is withdrawn only by its own answer: the case the first round found must be here.
    expect(seen.filter((s) => s.startsWith('["Đang bán"')).length).toBeGreaterThan(2);
  });

  it("the person's reason answers one row, never another row written the same", () => {
    const t = mark(
      [CODE, STATUS],
      [
        ["A-1", "Ngừng hẳn"],
        ["A-2", "Ngừng hẳn"],
      ],
      given("unreachable"),
    );
    expect(t.rows.map((r) => r.statusTaken?.withdrawnReason ?? null)).toEqual([
      "unreachable",
      null,
    ]);
  });

  it("a reason sent with another status, or for a row left out, does nothing", () => {
    const other = mark([CODE, STATUS], [["A-1", "Ngừng hẳn"]], {
      cells: { [cellKey(0, 1)]: { value: "Hold", reason: "unreachable" } },
    });
    expect([other.cells[0]![1]!.value, other.rows[0]!.statusTaken]).toEqual(["Hold", undefined]);
    const skipped = mark([CODE, STATUS], [["A-1", "Ngừng hẳn"]], {
      ...given("unreachable"),
      skipRows: [0],
    });
    expect(skipped.rows[0]!.statusTaken).toBeUndefined();
  });

  describe("at the door", () => {
    beforeEach(() => previewImport.mockClear());
    const preview = (choices: unknown) =>
      createImportsHandlers({
        door: (async () => ({
          pool: {},
          ctx: { userId: "me", companyId: "A" },
          scope: "own",
        })) as never,
        withCompany: async (_p, _c, fn) => fn({} as never),
      }).preview(
        new Request("http://x/api/v1/imports/preview", {
          method: "POST",
          body: JSON.stringify({ headers: [CODE, STATUS], rows: [["A-1", "Ngừng hẳn"]], choices }),
        }),
      );

    it.each(["sold_elsewhere", "owner_changed_mind", "unreachable"])(
      "%s passes and reaches the store as sent",
      async (reason) => {
        const cells = { "0:1": { value: "Withdrawn", reason } };
        expect((await preview({ cells })).status).toBe(200);
        expect(previewImport.mock.calls[0]![2], "a row lost its reason").toMatchObject({ cells });
      },
    );
    it.each(["other", "", null, 1])("a reason of %j is refused", async (reason) => {
      expect((await preview({ cells: { "0:1": { value: "Withdrawn", reason } } })).status).toBe(
        400,
      );
    });
  });
});

describe("AC-4 · the dictionary never puts a dealt word on sale", () => {
  const taught = (...raws: string[]): LayerView => ({
    ...LAYER,
    aliases: raws.map((raw) => ({ field: "Listing.standardStatus", raw, value: "Active" })),
  });

  it.each(["Đã cọc", "đã cọc.", "Đang thuê", "OFF MARKET", "cọc", "Sold"])(
    "«%s» asks although the company taught it as on sale",
    (word) => {
      const t = mark([CODE, STATUS], [["A-1", word]], {}, taught(word));
      expect([t.cells[0]![1]!.mark, t.cells[0]![1]!.value], "a dealt unit can be sent").toEqual([
        "ask",
        null,
      ]);
    },
  );

  it.each(["Chưa cọc", "Cho thuê", "Còn hàng"])(
    "positive control: «%s» reads as taught",
    (word) => {
      const t = mark([CODE, STATUS], [["A-1", word]], {}, taught(word, "Đã cọc"));
      expect([t.cells[0]![1]!.value, t.cells[0]![1]!.why]).toEqual(["Active", "company-alias"]);
    },
  );

  it("another status taught for the same word still counts, and so does the person's own answer", () => {
    const layer = {
      ...LAYER,
      aliases: [{ field: "Listing.standardStatus", raw: "Đã cọc", value: "Hold" }],
    };
    expect(mark([CODE, STATUS], [["A-1", "Đã cọc"]], {}, layer).cells[0]![1]!.value).toBe("Hold");
    const pressed = mark(
      [CODE, STATUS],
      [["A-1", "Đã cọc"]],
      { values: { [`1|${fold("Đã cọc")}`]: { value: "Active", remember: true } } },
      taught("Đã cọc"),
    );
    expect(pressed.cells[0]![1]!.value).toBe("Active");
  });
});

// ---- The screen ----

beforeAll(() => {
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
  Element.prototype.getAnimations ??= () => [];
  window.matchMedia ??= ((query: string) => ({
    matches: false,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    onchange: null,
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

type Body = { headers: string[]; rows: string[][]; choices: Choices };
/** Opens the screen on a file and goes to the step of values. */
async function openRows(rows: readonly (readonly string[])[]) {
  const sent: Body[] = [];
  const tables: MarkedTable[] = [];
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init?: RequestInit) => {
      if (!init?.method || init.method === "GET") return Response.json([]);
      if (!url.endsWith("/preview")) return Response.json({}, { status: 404 });
      const body = JSON.parse(String(init.body)) as Body;
      sent.push(body);
      tables.push(markTable(body, ctxOf(body.rows), body.choices));
      return Response.json(tables.at(-1));
    }),
  );
  render(
    <SessionRoles roles={["ListAgent"]}>
      <ImportWizard />
    </SessionRoles>,
  );
  const csv = rows.map((r) => r.map((c) => `"${c.replaceAll('"', '""')}"`).join(",")).join("\n");
  await act(async () => {
    fireEvent.change(screen.getByLabelText(C.drop), {
      target: { files: [new File([csv], "tep.csv")] },
    });
  });
  await waitFor(() => expect(sent).toHaveLength(1));
  await act(async () => {
    fireEvent.click(screen.getAllByRole("tab")[2]!);
  });
  return {
    choices: () => sent.at(-1)!.choices,
    table: () => tables.at(-1)!,
    /** Presses a button and waits for the preview it sends. */
    press: async (button: HTMLElement) => {
      const before = sent.length;
      await act(async () => {
        fireEvent.click(button);
      });
      await waitFor(() => expect(sent.length).toBeGreaterThan(before));
      await act(async () => {});
    },
  };
}
const reasonBoxes = () => [...document.querySelectorAll<HTMLElement>('[data-slot="ly-do-ngung"]')];
const boxOf = (raw: string, among = [...document.querySelectorAll<HTMLElement>("fieldset")]) => {
  const found = among.filter((f) => f.querySelector("legend")?.textContent?.startsWith(`«${raw}»`));
  if (found.length !== 1) throw new Error(`${found.length} questions for «${raw}»`);
  return found[0]!;
};
const legendOf = (box: HTMLElement) => box.querySelector("legend")!.textContent;
/** The sentence of the box itself, before those of the rows under it. */
const whyOf = (box: HTMLElement) => box.querySelector('[data-slot="ly-do"]')!.textContent;
const button = (box: HTMLElement, name: string) => within(box).getByRole("button", { name });
const buttonsOf = (box: HTMLElement) =>
  within(box)
    .getAllByRole("button")
    .map((b) => b.textContent);
const pressedIn = (box: HTMLElement) =>
  within(box)
    .getAllByRole("button")
    .filter((b) => b.getAttribute("aria-pressed") === "true")
    .map((b) => b.textContent);

/** The buttons that carry a drawn mark: the chosen one is told by it, not by its colour alone (E10). */
const ticksIn = (box: HTMLElement) =>
  within(box)
    .getAllByRole("button")
    .filter((b) => b.querySelector("svg"))
    .map((b) => b.textContent);

const REASONS = ["Chủ bán nơi khác", "Chủ đổi ý", "Mất liên lạc"];
const OTHERS = ["Chưa đủ để rao", "Đang bán", "Tạm ngừng"];

describe("AC-1 · one reason for each spelling", () => {
  /** 40 rows withdrawn, 3 rows of a word answered withdrawn, one row the file gave a reason for. */
  const FILE = [
    [CODE, STATUS, REASON],
    ...Array.from({ length: 40 }, (_, i) => [`N-${i}`, "Ngừng hẳn", ""]),
    ...Array.from({ length: 3 }, (_, i) => [`B-${i}`, "Đã bán", ""]),
    ["R-1", "Ngừng hẳn", "Mất liên lạc"],
  ];
  const openAnswered = async () => {
    const s = await openRows(FILE);
    await s.press(button(boxOf("Đã bán"), "Ngừng hẳn"));
    return s;
  };

  it("two boxes with their cell counts, three reasons, the other statuses, nothing pressed", async () => {
    await openAnswered();
    expect(reasonBoxes().map(legendOf)).toEqual([
      C.inColumn("Ngừng hẳn", STATUS, 40),
      C.inColumn("Đã bán", STATUS, 3),
    ]);
    for (const box of reasonBoxes()) {
      expect(buttonsOf(box)).toEqual([...REASONS, ...OTHERS]);
      expect(pressedIn(box)).toEqual([]);
      expect(whyOf(box)).toBe(C.unreadWhy("status-needs"));
    }
  });

  it("one press answers every row of the box, stays, and can be changed", async () => {
    const s = await openAnswered();
    const forty = () => boxOf("Ngừng hẳn", reasonBoxes());
    const values = s.choices().values;
    await s.press(button(forty(), "Mất liên lạc"));
    expect(ticksIn(forty()), "the chosen button is told by its colour alone").toEqual([
      "Mất liên lạc",
    ]);
    const cells = () => Object.values(s.choices().cells ?? {});
    expect(cells()).toEqual(Array(40).fill({ value: "Withdrawn", reason: "unreachable" }));
    expect(s.choices().values, "a row answer reached the dictionary's answers").toEqual(values);
    expect(pressedIn(forty()), "the reason question came back").toEqual(["Mất liên lạc"]);
    expect(legendOf(forty())).toBe(C.inColumn("Ngừng hẳn", STATUS, 40));
    expect(
      s.table().rows.filter((r) => r.statusTaken),
      "the reason question came back",
    ).toHaveLength(40);

    await s.press(button(forty(), "Chủ đổi ý"));
    expect(cells()).toEqual(Array(40).fill({ value: "Withdrawn", reason: "owner_changed_mind" }));
    expect(pressedIn(forty())).toEqual(["Chủ đổi ý"]);

    await s.press(button(forty(), "Tạm ngừng"));
    expect(cells(), "the old reason stayed").toEqual(Array(40).fill({ value: "Hold" }));
    expect(pressedIn(forty())).toEqual(["Tạm ngừng"]);
    expect(s.table().rows.filter((r) => r.statusTaken)).toHaveLength(0);
  });

  it("the other box is answered apart, and a new answer to its word drops the reason it had", async () => {
    const s = await openAnswered();
    await s.press(button(boxOf("Đã bán", reasonBoxes()), "Chủ bán nơi khác"));
    expect(Object.keys(s.choices().cells ?? {})).toEqual(["40:1", "41:1", "42:1"]);
    expect(pressedIn(boxOf("Ngừng hẳn", reasonBoxes()))).toEqual([]);
    const word = [...document.querySelectorAll<HTMLElement>("fieldset")].find(
      (f) => legendOf(f) === C.inColumn("Đã bán", STATUS, 3) && !reasonBoxes().includes(f),
    )!;
    await s.press(button(word, "Đang bán"));
    expect(s.choices().cells ?? {}, "the old reason stayed").toEqual({});
    expect(reasonBoxes()).toHaveLength(1);
    expect(
      s
        .table()
        .cells.slice(40, 43)
        .map((r) => r[1]!.value),
    ).toEqual(Array(3).fill("Active"));
  });

  it("the answers row by row are under the box, one for each row", async () => {
    await openAnswered();
    const rows = boxOf("Ngừng hẳn", reasonBoxes()).querySelectorAll("details fieldset");
    expect(rows).toHaveLength(40);
    expect(rows[0]!.querySelector("legend")!.textContent).toMatch(/^Dòng 1 · «Ngừng hẳn»/);
    expect(rows[0]!.querySelectorAll("input")).toHaveLength(1);
  });

  it("a row that has its answer stops saying one is needed, and shows the reason it took", async () => {
    const s = await openAnswered();
    const row = (n: number) =>
      boxOf("Ngừng hẳn", reasonBoxes()).querySelectorAll<HTMLElement>("details fieldset")[n]!;
    const says = (n: number) => row(n).querySelector('[data-slot="ly-do"]')?.textContent ?? null;
    const type = async (n: number, text: string) =>
      act(async () => {
        const input = row(n).querySelector("input")!;
        fireEvent.change(input, { target: { value: text } });
        fireEvent.blur(input);
      });
    expect(says(0)).toBe(C.unreadWhy("status-needs"));
    await s.press(button(boxOf("Ngừng hẳn", reasonBoxes()), "Mất liên lạc"));
    expect([says(0), says(39)], "an answered row still asks").toEqual(
      Array(2).fill("Mất liên lạc"),
    );
    await type(0, "Đang bán");
    expect(says(0), "an answered row still asks").toBeNull();
    await type(1, "chữ lạ");
    expect(says(1), "a word nobody can read is no answer").toBe(C.unreadWhy("status-needs"));
    expect(says(2)).toBe("Mất liên lạc");
  });

  it("leaving a row's box as it was changes no answer", async () => {
    const s = await openAnswered();
    await s.press(button(boxOf("Ngừng hẳn", reasonBoxes()), "Mất liên lạc"));
    const before = s.choices().cells;
    await act(async () => {
      fireEvent.blur(boxOf("Ngừng hẳn", reasonBoxes()).querySelector("details input")!);
    });
    await s.press(button(boxOf("Đã bán", reasonBoxes()), "Chủ đổi ý"));
    expect(s.choices().cells).toMatchObject(before!);
  });

  it("spellings of one key share a box; a row left out, repeated, or settled elsewhere is in none", () => {
    const headers = [CODE, STATUS, REASON, "Pháp lý"];
    const rows = [
      ["A-1", "Đã bán", "", ""],
      ["A-2", "đã bán.", "", ""],
      ["A-3", "Ngừng hẳn", "", ""],
      ["A-3", "Ngừng hẳn", "", ""],
      ["A-4", "Ngừng hẳn", "", ""],
      ["A-5", "Ngừng hẳn", "chữ lạ", ""],
      ["A-6", "Ngừng hẳn", "", "Sổ hồng, đã bán"],
    ];
    const choices: Choices = {
      ...NO_CHOICES,
      values: Object.fromEntries(
        ["Đã bán", "đã bán."].map((w) => [`1|${fold(w)}`, { value: "Withdrawn", remember: false }]),
      ),
      skipRows: [4],
      proposals: { sold: true },
    };
    const groups = statusGroupsOf(mark(headers, rows, choices), rows, choices);
    expect(
      groups.filter((g) => g.kind === "reason").map((g) => [g.spelling, g.rows, g.keys, g.chosen]),
    ).toEqual([
      ["Đã bán", [0, 1], ["0:1", "1:1"], null],
      ["Ngừng hẳn", [2], ["2:1"], null],
    ]);
  });
});

describe("AC-2 · the question says what an import can set", () => {
  const FILE = [
    [CODE, STATUS, "Nội thất"],
    ["A-1", "Đã bán", "abc"],
    ["A-2", "đã bán.", ""],
    ["A-3", "ĐÃ BÁN", ""],
    ["A-4", "Đang giao dịch", ""],
    ["A-5", "Đã cọc", ""],
  ];
  const CANNOT =
    "Căn mới nạp chưa đặt được trạng thái này. Chọn trạng thái khác; chưa chọn thì căn ở «Chưa đủ để rao».";
  const NOT_KNOWN =
    "Máy chưa biết chữ này. Chọn một trạng thái; chưa chọn thì căn ở «Chưa đủ để rao».";

  it("one box for each status it cannot set, with its spellings counted, buttons and no box to type", async () => {
    await openRows(FILE);
    expect([legendOf(boxOf("Đã bán")), legendOf(boxOf("Đang giao dịch"))]).toEqual([
      C.inColumn("Đã bán", STATUS, 3),
      C.inColumn("Đang giao dịch", STATUS, 1),
    ]);
    for (const raw of ["Đã bán", "Đang giao dịch"]) {
      expect(whyOf(boxOf(raw)), "the old sentence is back").toBe(CANNOT);
      expect(buttonsOf(boxOf(raw))).toEqual([
        "Chưa đủ để rao",
        "Đang bán",
        "Tạm ngừng",
        "Ngừng hẳn",
        C.keepAsWritten,
      ]);
      expect(boxOf(raw).querySelectorAll("input")).toHaveLength(0);
    }
  });

  it.each([
    ["Chưa đủ để rao", "Incomplete"],
    ["Đang bán", "Active"],
    ["Tạm ngừng", "Hold"],
    ["Ngừng hẳn", null],
  ])("«%s» answers all three spellings, and the box stays to change it", async (name, value) => {
    const s = await openRows(FILE);
    await s.press(button(boxOf("Đã bán"), name));
    expect(
      s
        .table()
        .cells.slice(0, 3)
        .map((r) => r[1]!.value),
    ).toEqual(Array(3).fill(value));
    expect(s.table().cells[3]![1]!.mark, "another status was answered too").toBe("ask");
    const word = [...document.querySelectorAll<HTMLElement>("fieldset")].find(
      (f) => legendOf(f) === C.inColumn("Đã bán", STATUS, 3) && !reasonBoxes().includes(f),
    )!;
    expect(pressedIn(word)).toEqual([name]);
    expect(reasonBoxes().map(legendOf)).toEqual(
      value === null ? [C.inColumn("Đã bán", STATUS, 3)] : [],
    );
  });

  it("a status word with buttons no longer says to type; another column keeps its sentence", async () => {
    await openRows(FILE);
    expect(whyOf(boxOf("Đã cọc"))).toBe(NOT_KNOWN);
    expect(whyOf(boxOf("abc"))).toBe("Máy chưa hiểu chữ này — gõ cách viết đúng");
    cleanup();
    await openRows([
      [CODE, STATUS],
      ["A-1", "Đã cọc 0900 000 012"],
    ]);
    const typed = boxOf("Đã cọc 0900 000 012");
    expect([
      within(typed).queryAllByRole("button"),
      typed.querySelectorAll("input").length,
    ]).toEqual([[], 1]);
    expect(whyOf(typed), "a box to type tells to press a button").toBe(
      "Máy chưa hiểu chữ này — gõ cách viết đúng",
    );
    expect(C.depositCells(2)).toBe("2 ô ghi đã cọc — giữ nguyên chữ, không thành đề xuất.");
    expect(C.unreadWhy("status-needs")).toBe(
      "Cần lý do ngừng. Chưa chọn thì căn ở «Chưa đủ để rao».",
    );
  });
});
