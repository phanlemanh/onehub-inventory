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
  valueKey,
  type Choices,
  type LayerView,
  type MarkedTable,
} from "@/modules/imports";
import { FORMULA_ERRORS } from "@/modules/imports/cell-readers";
import { saysDealt } from "@/modules/imports/deal-words";
import { createImportsHandlers } from "@/modules/imports/imports-http";
import { statusGroupsOf } from "@/modules/imports/status-questions";
import { KNOWN_STATUS_PHRASES, saysOnlyStatus } from "@/modules/imports/status-written";
import { writtenValueOf } from "@/modules/imports/table";
import { VALUE_CONCEPTS, type StandardTarget, type Target } from "@/modules/imports/targets";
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
// The words of a failed formula, typed by hand (row NT-H): a case taken from the code's own list would leave with the word.
const ERRORS = [
  "#REF!",
  "#N/A",
  "#VALUE!",
  "#DIV/0!",
  "#NAME?",
  "#NUM!",
  "#NULL!",
  "#SPILL!",
  "#CALC!",
  "#FIELD!",
  "#BLOCKED!",
  "#CONNECT!",
  "#UNKNOWN!",
  "#BUSY!",
  "#PYTHON!",
  "#GETTING_DATA",
  "#EXTERNAL!",
  "#TIMEOUT!",
  "#ERROR!",
];
const CODE = "Mã căn";
const STATUS = "Trạng thái";
const REASON = "Lý do ngừng";

describe("AC-3, AC-4 · a formula's error in the status cell says nothing", () => {
  it("the errors written here are the ones the import knows", () => {
    expect(
      [...FORMULA_ERRORS].toSorted(),
      "the errors here are not the ones the import knows",
    ).toEqual(ERRORS.toSorted());
  });

  it.each(ERRORS)("%s is no dealt word and asks nothing", (error) => {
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

describe("AC-2 · the question says what an import can set, and only of the units it makes", () => {
  const TAUGHT: LayerView = {
    ...LAYER,
    aliases: [
      { field: "Listing.standardStatus", raw: "Sold", value: "Closed" },
      { field: "Listing.standardStatus", raw: "BQ", value: "Pending" },
    ],
  };
  const boxesOf = (t: MarkedTable, rows: string[][], choices: Partial<Choices> = {}) =>
    statusGroupsOf(t, rows, { ...NO_CHOICES, ...choices }).map((g) => [
      g.kind,
      g.spellings,
      g.rows,
    ]);

  it.each([
    ["alone", ["ĐÃ BÁN", "Đang bán", "Đang bán"], []],
    ["beside a real unit", ["ĐÃ BÁN", "Đã bán", "Đang bán"], [["unreachable", ["Đã bán"], [1]]]],
    ["the other status", ["Đang giao dịch", "Đang bán", "Đang bán"], []],
    ["a withdrawal", ["Ngừng hẳn", "Đang bán", "Đang bán"], []],
  ])("a line of words in the status column asks nothing: %s", (_, words, boxes) => {
    const rows = words.map((w, i) => [i === 0 ? "" : `A-${i}`, w]);
    const t = markTable(
      { headers: [CODE, STATUS], rows },
      { ...ctxOf(rows), about: { textRows: [0], contexts: [] } as never },
      NO_CHOICES,
    );
    expect(t.rows[0]!.fate, "the line of words made a unit").toBe("skipped");
    expect(boxesOf(t, rows), "a line of words was asked about").toEqual(boxes);
  });

  it("a word the company taught as such a status is in that status's one box", () => {
    const rows = [
      ["A-1", "Sold"],
      ["A-2", "Đã bán"],
      ["A-3", "BQ"],
      ["A-4", "SOLD"],
    ];
    const t = mark([CODE, STATUS], rows, {}, TAUGHT);
    expect(boxesOf(t, rows), "a taught word has a box of its own").toEqual([
      ["unreachable", ["Sold", "Đã bán"], [0, 1, 3]],
      ["unreachable", ["BQ"], [2]],
    ]);
  });

  it("an answer of that box reaches every spelling and leaves the box there", () => {
    const rows = [
      ["A-1", "Sold"],
      ["A-2", "Đã bán"],
    ];
    const values = Object.fromEntries(
      ["Sold", "Đã bán"].map((w) => [valueKey(1, w), { value: "Hold", remember: false }]),
    );
    const t = mark([CODE, STATUS], rows, { values }, TAUGHT);
    expect(t.cells.map((r) => r[1]!.value)).toEqual(["Hold", "Hold"]);
    const [box] = statusGroupsOf(t, rows, { ...NO_CHOICES, values });
    expect([box?.rows, box?.chosen], "the box went away once answered").toEqual([
      [0, 1],
      { value: "Hold" },
    ]);
  });
});

describe("AC-5 · one press never answers the next file, and no other taught spelling is asked again", () => {
  const OWN = {
    code: "f_1",
    name: "Hướng cửa",
    kind: "single_select" as const,
    options: ["Trong", "Ngoài"],
  };
  const SETS: [string, Target, string[]][] = [
    ...Object.entries(VALUE_CONCEPTS).map(([field, concepts]): [string, Target, string[]] => [
      field,
      { standard: field as StandardTarget },
      Object.keys(concepts!),
    ]),
    ["Unit.directionFaces", { standard: "Unit.directionFaces" }, ["Đông", "Tây Nam"]],
    [OWN.code, { custom: OWN.code }, OWN.options],
  ];

  it("only a status an import cannot set, and «on sale» for a dealt word, of every column with a dictionary", () => {
    const asked = SETS.flatMap(([field, target, values]) =>
      values.flatMap((value) =>
        ["zz lạ", "Đã cọc"].flatMap((raw) => {
          const layer = { ...LAYER, fields: [OWN], aliases: [{ field, raw, value }] };
          const t = markTable(
            { headers: [CODE, "Cột"], rows: [["A-1", raw]] },
            ctxOf([["A-1", raw]], layer),
            { ...NO_CHOICES, columns: { 1: { target, learnLabel: false } } },
          );
          expect(t.columns[1]!.target, field).toEqual(target);
          const { mark: read, why } = t.cells[0]![1]!;
          return read === "ask" ? [`${field} ${value} «${raw}» ${why}`] : [];
        }),
      ),
    );
    expect(SETS.length).toBeGreaterThanOrEqual(5);
    // «Ngừng hẳn» is read and asks the row's reason: that answer is one row's and never a spelling (Q11).
    const S = "Listing.standardStatus";
    expect(asked.toSorted(), "a taught spelling of another column is asked again").toEqual(
      [
        `${S} Active «Đã cọc» unknown-value`,
        ...["Pending", "Closed"].flatMap((v) => [
          `${S} ${v} «zz lạ» status-not-reachable`,
          `${S} ${v} «Đã cọc» status-not-reachable`,
        ]),
        `${S} Withdrawn «zz lạ» status-needs`,
        `${S} Withdrawn «Đã cọc» status-needs`,
      ].toSorted(),
    );
  });
});

describe("AC-3 · the history keeps known status phrases and nothing else", () => {
  /** The statuses a file may write in its own words, by hand; the labels of the statuses themselves come after. */
  const KEPT = [
    "Đã cọc",
    "ĐÃ CỌC",
    "da coc",
    "đã cọc.",
    "  Đã   cọc ",
    "Đã\u00a0cọc",
    "Đã cọc".normalize("NFD"),
    "Cọc rồi",
    "Đặt cọc",
    "dat coc",
    "Đang giao dịch",
    "DANG THUE",
    "Đã cho thuê",
    "Đã bán",
    "Đã bán / SOLD",
    "Off market",
    "off-market",
    "(Đã bán)",
    "Còn hàng",
    "Trống",
    "Giữ chỗ",
    "Under offer",
    "Deposit paid",
    "Chưa mở bán",
  ];
  const lost = (cells: readonly string[]) => cells.filter((c) => !saysOnlyStatus(c));
  const kept = (cells: readonly string[]) => cells.filter(saysOnlyStatus);

  it("every known phrase, in capitals, without its marks, in another encoding, with signs around it", () => {
    expect(lost(KEPT), "the word of the file is lost").toEqual([]);
    const labels = Object.values(VALUE_CONCEPTS["Listing.standardStatus"]!).map((c) => label(c));
    const all = [...KNOWN_STATUS_PHRASES, ...labels];
    expect(all.length).toBeGreaterThan(60);
    const ways = all.flatMap((p) => [
      p,
      p.toLocaleUpperCase("vi"),
      fold(p),
      p.normalize("NFD"),
      ` ${p}. `,
      `${p} / ${all[0]!}`,
    ]);
    expect(lost(ways), "the word of the file is lost").toEqual([]);
  });

  it("every dealt word of the contract is a known phrase", () => {
    const dealt = ["đã cọc", "cọc rồi", "đặt cọc", "deposit", "đang giao dịch", "đang thuê"];
    const more = ["đã cho thuê", "đã thuê", "off market", "đã bán", "bán rồi", "sold"];
    const alone = ["cọc", "thuê", "off"];
    const cells = [...dealt, ...more, ...alone];
    expect(cells.filter((c) => !saysDealt(c))).toEqual([]);
    expect(lost(cells), "the word of the file is lost").toEqual([]);
  });

  /** Names and numbers written every way three readers found, by hand: none may pass, whatever stands beside it. */
  const PEOPLE = [
    ...["Nguyễn Văn Mẫu", "nguyễn văn mẫu", "NGUYỄN VĂN MẪU", "nguyen van mau", "nguyenvanmau"],
    ...[
      "Nguyễn Đạt",
      "nguyễn tiến đạt",
      "Nguyen Tien Dat",
      "anh dat",
      "dat",
      "Đạt",
      "ĐẠT",
      "dat nguyen",
    ],
    ...[
      "chị giao linh",
      "giao",
      "Dang Dat",
      "dang tam dan",
      "đặng",
      "chị tâm",
      "tâm",
      "hân",
      "anh hằng",
    ],
    ...[
      "mẫu nguyễn",
      "ng. thị mẫu",
      "n.t. mẫu",
      "lê t.t. hà",
      "Ðỗ Văn Mẫu",
      "lí mẫu",
      "Trương Văn Mẫu",
    ],
    ...[
      "Đinh Thị Mẫu",
      "cháu mẫu",
      "sếp mẫu",
      "bạn mẫu",
      "khách Mẫu Thử",
      "chi mau",
      "ong mau",
      "a.mẫu",
    ],
    ...[
      "0900 000 012",
      "0900000012",
      "+84 900 000 012",
      "0900 000 zalo 012",
      "stk 123456",
      "123 456",
    ],
    ...[
      "mau.nguyen@example.com",
      "mau.nguyen @ example.com",
      "[Tên]",
      "zalo mẫu",
      "nguyễn\u200bthị mẫu",
    ],
  ];

  it("no name and no number, alone or beside any phrase, on either side, whatever joins them", () => {
    expect(kept(PEOPLE), "personal data reached the history").toEqual([]);
    const cells = PEOPLE.flatMap((who) =>
      KNOWN_STATUS_PHRASES.flatMap((phrase) =>
        [" ", ", ", " - ", "\n", "/"].flatMap((by) => [
          `${who}${by}${phrase}`,
          `${phrase}${by}${who}`,
        ]),
      ),
    );
    // Only a person called by one word that is a whole phrase could pass; no name of the table is one.
    expect(cells.length).toBe(PEOPLE.length * KNOWN_STATUS_PHRASES.length * 10);
    expect(kept(cells), "personal data reached the history").toEqual([]);
  });

  it("a word of the vocabulary is no phrase: a name that reads as one passes nowhere, alone or doubled", () => {
    const phrases = new Set(
      [
        ...KNOWN_STATUS_PHRASES,
        ...Object.values(VALUE_CONCEPTS["Listing.standardStatus"]!).map((c) => label(c)),
      ].map((p) => fold(p)),
    );
    const words = [...new Set([...phrases].flatMap((p) => p.split(" ")))];
    const loose = words.filter((w) => !phrases.has(w));
    expect(loose).toEqual(expect.arrayContaining(["dat", "giao", "dang", "cho", "tam", "hang"]));
    const cells = loose.flatMap((w) => [
      w,
      `anh ${w}`,
      `${w} dang thue`,
      `da coc ${w}`,
      `${w} ${w}`,
    ]);
    expect(
      kept(cells).filter((c) => !phrases.has(c)),
      "personal data reached the history",
    ).toEqual([]);
    // «trong» is «Trống» and also «Trọng»: the two are one text only when the whole part is that word.
    expect(kept(["trong", "anh trong", "trong dang thue", "Trọng", "chị hold"])).toEqual(["trong"]);
  });

  it("the class round 2 found one member of: every word of the vocabulary as a given name, written again", () => {
    const before = ["Nguyen Tien", "Tran Quoc", "Le Thanh", "Pham Ngoc", "Nguyen Van", "Vu"];
    const words = [...new Set(KNOWN_STATUS_PHRASES.flatMap((p) => fold(p).split(" ")))];
    const cells = before.flatMap((b) =>
      words.flatMap((w) => {
        const surname = b.split(" ")[0]!.toLowerCase();
        const name = `${b} ${w[0]!.toUpperCase()}${w.slice(1)}`;
        return [
          ...[`${name} da coc`, `Dang thue, ${name}`, `${name} da coc`.toUpperCase()],
          ...[`anh ${w} dang thue`, `da coc, chi ${w}`, `${surname} ${w} dang thue`],
          ...[`Dang thue (a.${w})`, `dang ban, goi  ${surname}\u00a0${w}?`],
          ...[`đang thuê - ông ${w}`.normalize("NFD"), `đã cọc ${surname}_${w}`],
        ];
      }),
    );
    expect(cells.length).toBe(6 * 10 * words.length);
    expect(words).toEqual(expect.arrayContaining(["dat", "ban", "trong", "giao"]));
    expect(kept(cells), "personal data reached the history").toEqual([]);
  });

  it("a cell with one strange part stays out whole, never cut to its known part", () => {
    const cells = [
      "Đã cọc, Nguyễn Đạt",
      "Đã cọc / view sông",
      "Đã bán; SOLD; anh Mẫu",
      "Đã cọc\nMẫu",
    ];
    expect(kept(cells), "personal data reached the history").toEqual([]);
    expect(kept(["Đã cọc, đã bán", "ĐÃ CỌC / da ban"])).toHaveLength(2);
  });

  it("a word typed with marks must carry the phrase's own", () => {
    const cells = [
      "Đạt cọc",
      "đạt đang thuê",
      "Đã bạn",
      "Cho thuế",
      "Trọng",
      "con hằng",
      "Giữ chó",
    ];
    expect(kept(cells), "personal data reached the history").toEqual([]);
  });

  it("a cell that says more than a status stays out whole, and so does a formula's error", () => {
    const more = ["Đang bán, view sông", "Đã cọc đợt 1", "Đã cọc 12/2026", "ĐÃ cọc - gọi lại"];
    expect(
      kept([...more, ...ERRORS, "#ERROR!", "Err:502", "", " ", "-", "?", " , / - ", "\t\n"]),
    ).toEqual([]);
  });

  it("no cell of the dirty set and the fixtures that holds a seeded person or number passes", async () => {
    const { seeds } = JSON.parse(readFileSync(`${DIRTY}/gieo.json`, "utf8")) as { seeds: string[] };
    const cells = new Set(seeds.flatMap((x) => [x, `Đã cọc ${x}`, `${x}, đã cọc`]));
    for (const f of [...filesIn(DIRTY), ...filesIn("tests/fixtures/nhap-excel")]) {
      const read = await readTable(new File([readFileSync(f)], f), f);
      if (read.ok) for (const c of [...read.headers, ...read.rows.flat()]) cells.add(c);
    }
    expect(cells.size).toBeGreaterThan(1000);
    const through = kept([...cells]);
    expect(through.length).toBeGreaterThan(5);
    const words = (x: string) =>
      ` ${(
        x
          .normalize("NFC")
          .toLocaleLowerCase("vi")
          .match(/[\p{L}\p{M}\p{N}]+/gu) ?? []
      ).join(" ")} `;
    expect(
      through.filter((c) => seeds.some((x) => words(c).includes(words(x)))),
      "personal data reached the history",
    ).toEqual([]);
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

/**
 * Two rules of a row take the place of its status cell: the one that asks why a unit is withdrawn, and the one that shows
 * it against the row's own sale word. A row is against that word by its status or by its reason, so each case below
 * stands under every reason, every sale word, every answer to the proposal and every answer of the person.
 */
describe("AC-2 · the question says what an import can set, and no rule of a row takes the file's word away", () => {
  const HEADERS = [CODE, STATUS, REASON, "Pháp lý"];
  const TAUGHT: LayerView = {
    ...LAYER,
    aliases: [{ field: "Listing.standardStatus", raw: "Sold", value: "Closed" }],
  };
  const everyRow = (
    status: string,
    visit: (t: MarkedTable, c: Choices, rows: string[][], said: string) => void,
  ) => {
    const byRow = [
      undefined,
      { value: null },
      { value: "Active" },
      { value: "Hold" },
      { value: "Withdrawn" },
      { value: "Withdrawn", reason: "owner_changed_mind" as const },
    ];
    const byWord = [
      undefined,
      { value: null, remember: false },
      { value: "Hold", remember: false },
      { value: "Withdrawn", remember: false },
    ];
    for (const reason of ["", "Mất liên lạc", "Chủ bán nơi khác", "chữ lạ", "#REF!"])
      for (const legal of ["Sổ hồng", "Sổ hồng, đã bán"])
        for (const sold of [undefined, false, true])
          for (const cell of byRow)
            for (const word of byWord) {
              const rows = [["A-1", status, reason, legal]];
              const choices: Choices = {
                ...NO_CHOICES,
                ...(cell ? { cells: { [cellKey(0, 1)]: cell } } : {}),
                ...(word ? { values: { [valueKey(1, status)]: word } } : {}),
                ...(sold === undefined ? {} : { proposals: { sold } }),
              };
              visit(
                mark(HEADERS, rows, choices, TAUGHT),
                choices,
                rows,
                JSON.stringify([status, reason, legal, sold, cell, word]),
              );
            }
  };

  it.each(["Đã bán", "Đang giao dịch", "Sold"])(
    "%s keeps its box, whatever was answered",
    (status) => {
      const lost: string[] = [];
      everyRow(status, (t, choices, rows, said) => {
        const boxes = statusGroupsOf(t, rows, choices).filter((g) => g.kind === "unreachable");
        if (boxes.length !== 1 || boxes[0]!.rows[0] !== 0) lost.push(said);
      });
      expect(lost, "the box of a dealt word went away").toEqual([]);
    },
  );

  it.each(["Đã cọc", "Đã bán", "Đang giao dịch", "Đang thuê", "Sold"])(
    "%s beside a reason of the file: that reason stands, and the row is in no reason box",
    (status) => {
      const said: Record<string, string> = {
        "Mất liên lạc": "unreachable",
        "Chủ bán nơi khác": "sold_elsewhere",
      };
      const lost: string[] = [];
      let withdrawn = 0;
      everyRow(status, (t, choices, rows, at) => {
        const [, , inFile] = rows[0]!;
        const mine = said[inFile!];
        if (!mine) return;
        const taken = t.rows[0]!.statusTaken;
        if (statusGroupsOf(t, rows, choices).some((g) => g.kind === "reason")) lost.push(at);
        if ((taken?.withdrawnReason ?? writtenValueOf(t.cells[0]![2]!)) !== mine) lost.push(at);
        if ((taken?.standardStatus ?? writtenValueOf(t.cells[0]![1]!)) === "Withdrawn")
          withdrawn += 1;
      });
      expect(lost, "the file's own reason was lost or asked again").toEqual([]);
      expect(withdrawn).toBeGreaterThan(10);
    },
  );

  // Where this row and row NT-H meet in markTable: a yes to the sale, and the file's own words against it.
  it.each([
    ["Đang bán", "", null],
    ["Đang bán", "Chủ bán nơi khác", "sold_elsewhere"],
    ["Đang bán", "Mất liên lạc", "unreachable"],
    ["Tạm ngừng", "Chủ bán nơi khác", "sold_elsewhere"],
    ["Ngừng hẳn", "Mất liên lạc", "unreachable"],
  ])(
    "«%s» with reason «%s»: a yes to the sale is not taken, and that row asks",
    (status, reason, value) => {
      const rows = [
        ["A-1", status, reason, "Sổ hồng, đã bán"],
        ["A-2", "", "Chủ bán nơi khác", "Sổ hồng, đã bán"],
      ];
      const t = mark(HEADERS, rows, { proposals: { sold: true } });
      expect(t.rows[0]!.statusTaken, "the sale was taken against the file's word").toBeUndefined();
      expect(t.cells[0]![1]!.why, "the row against the sale was not asked").toBe(
        "proposal-against",
      );
      expect(t.cells[0]![2]!.value).toBe(value);
      // Control: a row whose file says nothing against the sale takes it.
      expect(t.rows[1]!.statusTaken).toEqual({
        standardStatus: "Withdrawn",
        withdrawnReason: "sold_elsewhere",
      });
    },
  );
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

  // The preview and the save cut a cell by the same spellings only when both read the layer through one function. The
  // reread of older imports reads unit attributes alone, never the status column.
  it("every step of an import reads the dictionary through the one function that leaves those out", () => {
    const dir = "src/modules/imports";
    const calls = readdirSync(dir)
      .filter((f) => f.endsWith(".ts") && !f.endsWith(".test.ts"))
      .flatMap((f) =>
        readFileSync(`${dir}/${f}`, "utf8")
          .split("\n")
          .filter((line) => /\breadLayer\(/.test(line))
          .map((line) => `${f}: ${line.trim()}`),
      );
    expect(calls, "a step of the import reads the dictionary unfiltered").toEqual([
      "reread.ts: const layer: LayerView = await readLayer((fn) => fn(c));",
      "store.ts: return withoutDealtOnSale(await readLayer(run));",
    ]);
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

  it("a status word with buttons no longer says to type; another column says to choose too", async () => {
    await openRows(FILE);
    expect(whyOf(boxOf("Đã cọc"))).toBe(NOT_KNOWN);
    expect(whyOf(boxOf("abc"))).toBe("Máy chưa hiểu chữ này. Chọn cách hiểu đúng.");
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
