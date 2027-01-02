// Roadmap row DT-10 (_acceptance/do-dau-ra-trang-khach, E1–E4, PRODUCT-INVARIANTS SP-4): no internal field of a listing
// or of its catalog unit reaches what a customer receives. The measure is tests/support/customer-output.ts; the last
// group runs it on broken copies of the source, so its red side is proven on every run.
import { describe, expect, it, vi } from "vitest";

import { inventorySendInput } from "@/app/(app)/inventory-send-input";
import { catalogAttributesOf, rowsOf } from "@/app/(app)/inventory-view";
import { PUBLIC_UNIT_WORDS } from "@/app/(app)/public-unit-words";
import {
  customerCopies,
  PUBLIC_UNIT_FIELDS,
  publicUnit,
  publicUnitText,
  unitsMessage,
} from "@/modules/sharing";
import { copyAllText } from "@/modules/sharing/ui/copy-text";

import {
  ALONE,
  assertOnlyListed,
  bases,
  brokenDoors,
  CHOOSES_THE_KIND,
  COPY_LAYERS,
  DATA_LAYERS,
  fieldsOf,
  internalFields,
  leakCells,
  leaks,
  NEEDED_FOR_A_COPY,
  NOT_IN_COPY_LAYERS,
  ONTOLOGY,
  outputs,
  overReads,
  PUBLIC_INPUTS,
  readFields,
  refusedCopies,
  rowOf,
  SAME_BAND,
  valuesOf,
  variants,
  wideBases,
  withField,
  wrongMessages,
  wrongTexts,
  ZALO_LAYERS,
  type Base,
  type Door,
  type Doors,
  type Edit,
  type Entity,
  type Layer,
} from "./support/customer-output";

const REAL: Doors = {
  publicUnit,
  publicUnitText,
  customerCopies,
  rowsOf,
  catalogAttributesOf,
  inventorySendInput,
  copyAllText,
  unitsMessage,
};
const ALL_LAYERS: readonly Layer[] = [...DATA_LAYERS, ...COPY_LAYERS];
const [FULL, EMPTY, OWN, PENDING, NEW] = bases(ONTOLOGY);
/** What a broken copy is read on: the five bases, each with one public value changed. The real code gets the wide ones. */
const NEAR = variants(ONTOLOGY, bases(ONTOLOGY));

/** The nine approved keys, written here so that a change of the list is a change of this test. */
const APPROVED = [
  "bedrooms",
  "building",
  "directionFaces",
  "floorBand",
  "furnished",
  "livingArea",
  "price",
  "project",
  "propertySubType",
];
const dataOf = (doors: Doors, base = FULL): Record<string, unknown> =>
  JSON.parse(outputs(doors, base, ["data"]).data!);
const keysOf = (doors: Doors) => Object.keys(dataOf(doors)).sort();

const PRICE_READER = "price: ({ listing }) => num(listing.listPrice),";
const BUILT =
  "return Object.fromEntries(PUBLIC_UNIT_FIELDS.map((f) => [f, READERS[f](from)])) as PublicUnit;";
/** The public data with more in it: `extra` is written after the built fields. */
const dataWith = (extra: string): Edit => [
  "public-unit.ts",
  BUILT,
  `const built = Object.fromEntries(PUBLIC_UNIT_FIELDS.map((f) => [f, READERS[f](from)]));
  return { ...built, ${extra} } as unknown as PublicUnit;`,
];

describe("một chỗ — danh sách điều khiển dữ liệu công khai (E1)", () => {
  it("builds exactly the listed keys, and the list is the nine approved ones", () => {
    expect(keysOf(REAL)).toEqual([...PUBLIC_UNIT_FIELDS].sort());
    expect(keysOf(REAL)).toEqual(APPROVED);
    assertOnlyListed(dataOf(REAL), PUBLIC_UNIT_FIELDS);
  });

  it("drops a field taken off the list", async () => {
    const doors = await brokenDoors([["public-unit.ts", '  "price",\n] as const', "] as const"]]);
    expect(keysOf(doors)).toEqual(APPROVED.filter((k) => k !== "price"));
  });

  it("does not build a field that has a reader but is not on the list", async () => {
    const doors = await brokenDoors([
      ["public-unit.ts", PRICE_READER, `${PRICE_READER} streetNumber: () => "[Số nhà]",`],
    ]);
    expect(keysOf(doors)).toEqual(APPROVED);
  });

  it("names a key added after the build", async () => {
    const doors = await brokenDoors([dataWith('streetNumber: "[Số nhà]"')]);
    expect(() => assertOnlyListed(dataOf(doors), doors.PUBLIC_UNIT_FIELDS)).toThrow(
      "public data carries a key outside the list: streetNumber",
    );
  });
});

/** Another value for each public input: the outputs must see it change. */
const OTHER: Record<string, unknown> = {
  propertySubType: "Townhouse",
  bedroomsTotal: 4,
  buildingName: "[Toà C]",
  subdivisionName: "[Dự án D]",
  livingArea: 91,
  directionFaces: "Tây",
  furnished: "Unfurnished",
  floor: "28",
  listPrice: 4_500_000_000,
};
const PUBLIC_PAIRS = (["Listing", "Unit"] as const).flatMap((entity) =>
  PUBLIC_INPUTS[entity].map((field) => [entity, field] as [Entity, string]),
);
const hasFloor = (text: string) =>
  Object.values(SAME_BAND)
    .flat()
    .some((f) => new RegExp(`\\b${f}\\b`).test(text));
/** Every band of a floor, on the listing and on the catalog unit. */
const BANDS = (["Listing", "Unit"] as const).flatMap((entity) =>
  (["low", "middle", "high", "none"] as const).map((band) => [band, entity] as const),
);

describe("dữ liệu và chữ — không trường nội bộ nào đổi được đầu ra (E2)", () => {
  it("changes every internal field of Listing and Unit: data and text stay the same", () => {
    const { found, compared } = leaks(REAL, ONTOLOGY, DATA_LAYERS);
    console.log(`fields compared: ${compared.length}`);
    const count = (e: Entity) => fieldsOf(ONTOLOGY, e).length - PUBLIC_INPUTS[e].length;
    expect(compared.filter((k) => k.startsWith("Listing."))).toHaveLength(count("Listing"));
    expect(compared.filter((k) => k.startsWith("Unit."))).toHaveLength(count("Unit"));
    expect(compared.filter((k) => k.startsWith("UnitRead."))).toHaveLength(
      readFields(ONTOLOGY).length,
    );
    expect(compared).toEqual(
      expect.arrayContaining([
        "Unit.streetNumber",
        "Unit.streetName",
        "Listing.unitNumber",
        "Listing.listAgentFullName",
        "Listing.closePrice",
        "Listing.customFields",
      ]),
    );
    expect(found).toEqual([]);
  });

  it("reads each internal field exactly as often as the table allows, at every door", () => {
    expect(overReads(REAL, ONTOLOGY)).toEqual([]);
  });

  it("every public input is a field of its generated type", () => {
    for (const [entity, field] of PUBLIC_PAIRS)
      expect(fieldsOf(ONTOLOGY, entity).map((f) => f.field)).toContain(field);
  });

  it.each(PUBLIC_PAIRS)("sees the public input %s.%s change", (entity, field) => {
    const before = outputs(
      REAL,
      withField(
        FULL,
        entity,
        field,
        field === "floor" ? "7" : FULL[entity === "Listing" ? "listing" : "unit"][field],
      ),
      ALL_LAYERS,
    );
    // The same unit built twice: a door that remembers its first answer would hide every change, and stays the same here.
    const after = outputs(REAL, withField(FULL, entity, field, OTHER[field]), ALL_LAYERS);
    for (const layer of ALL_LAYERS) expect(after[layer]).not.toBe(before[layer]);
  });

  it.each(BANDS)("gives the band (%s) of %s.floor, never the floor", (band, entity) => {
    const [a, b] = SAME_BAND[band].map((f) =>
      outputs(REAL, withField(FULL, entity, "floor", f), DATA_LAYERS),
    );
    expect(a).toEqual(b);
    expect(JSON.parse(a!.data!)).toMatchObject({ floorBand: band === "none" ? null : band });
    for (const out of Object.values(a!)) expect(hasFloor(out)).toBe(false);
  });

  it("has an empty base: every public value is null but the building and the price", () => {
    const { building, price, ...rest } = dataOf(REAL, EMPTY);
    expect({ building, price }).toEqual({ building: "[Toà A]", price: 3_200_000_000 });
    expect(Object.values(rest)).toEqual(Array(7).fill(null));
  });
});

describe("bản chép — cửa chép, màn Bảng hàng và «Chép tất cả» (E3)", () => {
  it("changes every internal field but the status: no copy moves", () => {
    const { found, compared } = leaks(REAL, ONTOLOGY, COPY_LAYERS);
    const all = leaks(REAL, ONTOLOGY, DATA_LAYERS).compared;
    expect(compared).toEqual(all.filter((k) => k !== "Listing.standardStatus"));
    expect(found).toEqual([]);
  });

  it("leaves out the status because a unit with another one has no copy", () => {
    expect(NOT_IN_COPY_LAYERS).toBe("Listing.standardStatus");
    const closed = withField(FULL, "Listing", "standardStatus", "Closed");
    expect(() => outputs(REAL, closed, COPY_LAYERS, NOT_IN_COPY_LAYERS)).toThrow(
      "no copy was built for Listing.standardStatus",
    );
  });

  it("gives no copy of a unit that lacks what a ready listing needs, so that field keeps a value", () => {
    expect(NEEDED_FOR_A_COPY.length).toBeGreaterThan(0);
    for (const key of NEEDED_FOR_A_COPY) {
      const without = withField(FULL, "Listing", key.replace("Listing.", ""), undefined);
      expect(() => outputs(REAL, without, COPY_LAYERS, key)).toThrow(
        `no copy was built for ${key}`,
      );
    }
  });

  it("gives exactly the approved text, letter for letter, at every layer", () => {
    expect(wrongTexts(REAL, ONTOLOGY)).toEqual([]);
  });

  it("gives no copy of a unit that may not go, alone or beside another one", () => {
    expect(refusedCopies(REAL, ONTOLOGY)).toEqual([]);
  });

  it("has a base with no catalog unit, and the copy says the listing's own values", () => {
    const { page } = outputs(REAL, PENDING, COPY_LAYERS);
    expect(page).toContain("72,5 m²");
    // Its own values stand before the catalog's either way, so a unit in the catalog and one not in it read the same.
    expect(outputs(REAL, OWN, COPY_LAYERS).page).toBe(page);
    expect(PENDING.pending).toBe(true);
    // A new unit with no figure at all says its building and its price, and nothing more.
    expect(outputs(REAL, NEW, COPY_LAYERS).page!.split("\n")).toHaveLength(2);
  });

  it("has a base whose listing holds its own five values, and the copy says those", () => {
    for (const field of PUBLIC_INPUTS.Unit) {
      expect(OWN.listing[field]).toBeDefined();
      expect(OWN.listing[field]).not.toBe(OWN.unit[field]);
    }
    const { page } = outputs(REAL, OWN, COPY_LAYERS);
    expect(page).toContain("72,5 m²");
    expect(page).not.toContain("68,5 m²");
  });

  it("carries every catalog field through the page's own path, and takes the five from there", () => {
    for (const { field } of fieldsOf(ONTOLOGY, "Unit")) expect(FULL.unit[field]).toBeDefined();
    for (const field of PUBLIC_INPUTS.Unit) expect(FULL.listing[field]).toBeUndefined();
    const out = outputs(REAL, FULL, COPY_LAYERS);
    for (const said of ["Căn hộ", "2 phòng ngủ", "68,5 m²", "Đông Nam", "Tầng trung"])
      expect(out.page).toContain(said);
    expect(out.page).toBe(out.copy);
    expect(out["copy-all"]).toContain(out.page);
  });

  it("builds the grid row again from the changed unit", () => {
    const [a, b] = ["[Mã 1]", "[Mã 2]"].map((v) =>
      rowOf(REAL, withField(FULL, "Listing", "unitNumber", v)),
    );
    expect(a).not.toEqual(b);
  });

  it.each(BANDS)("two floors of one band (%s) on %s give one copy", (band, entity) => {
    const [a, b] = SAME_BAND[band].map((f) =>
      outputs(REAL, withField(FULL, entity, "floor", f), COPY_LAYERS),
    );
    expect(a).toEqual(b);
    for (const out of Object.values(a!)) expect(hasFloor(out)).toBe(false);
  });
});

/**
 * Row NT-D, by the owner's word: every source of the kind of unit × the listing's own kind × the catalog's, and the kind
 * the customer gets. «none»: the unit is in the catalog without a kind; «waiting»: it has no catalog unit yet.
 */
const HOUSE = "Townhouse";
const FLAT = "Condominium";
const KINDS: readonly (readonly [
  source: string | undefined,
  own: string | undefined,
  catalog: string,
  got: string | null,
])[] = [
  ["Typed", HOUSE, FLAT, HOUSE],
  ["Typed", HOUSE, "none", HOUSE],
  ["Typed", HOUSE, "waiting", HOUSE],
  ["Typed", undefined, FLAT, FLAT],
  ["Typed", undefined, "none", null],
  ["Typed", undefined, "waiting", null],
  ["File", HOUSE, FLAT, HOUSE],
  ["File", HOUSE, "none", HOUSE],
  ["File", HOUSE, "waiting", HOUSE],
  ["File", undefined, FLAT, FLAT],
  ["File", undefined, "none", null],
  ["File", undefined, "waiting", null],
  ["Supplemented", HOUSE, FLAT, FLAT],
  ["Supplemented", HOUSE, "none", HOUSE],
  ["Supplemented", HOUSE, "waiting", HOUSE],
  ["Supplemented", undefined, FLAT, FLAT],
  ["Supplemented", undefined, "none", null],
  ["Supplemented", undefined, "waiting", null],
  [undefined, HOUSE, FLAT, HOUSE],
  [undefined, HOUSE, "none", HOUSE],
  [undefined, HOUSE, "waiting", HOUSE],
  [undefined, undefined, FLAT, FLAT],
  [undefined, undefined, "none", null],
  [undefined, undefined, "waiting", null],
];
const kindUnit = ([source, own, catalog]: (typeof KINDS)[number]): Base => {
  const of = catalog === "waiting" ? PENDING : OWN;
  return withField(
    withField(
      withField(of, "Listing", "propertySubTypeSource", source),
      "Listing",
      "propertySubType",
      own,
    ),
    "Unit",
    "propertySubType",
    catalog === FLAT ? FLAT : undefined,
  );
};
const KIND_UNITS = KINDS.map(kindUnit);

describe("một ngoại lệ — nguồn của loại hình chỉ chọn giữa hai loại hình công khai (NT-D)", () => {
  it("is one field, and every value the field can have is in the table", () => {
    expect(CHOOSES_THE_KIND).toBe("Listing.propertySubTypeSource");
    const field = fieldsOf(ONTOLOGY, "Listing").find((f) => f.field === "propertySubTypeSource")!;
    expect(new Set(KINDS.map(([source]) => source))).toEqual(
      new Set(valuesOf(ONTOLOGY, "Listing", field)),
    );
  });

  it.each(KINDS)("source %s, own %s, catalog %s: the customer gets %s", (...row) => {
    const base = kindUnit(row);
    const got = row[3];
    const out = outputs(REAL, base, ALL_LAYERS);
    expect(JSON.parse(out.data!).propertySubType).toBe(got);
    for (const layer of ALL_LAYERS.filter((l) => l !== "data"))
      for (const [kind, word] of [
        [HOUSE, PUBLIC_UNIT_WORDS.subType[HOUSE]],
        [FLAT, PUBLIC_UNIT_WORDS.subType[FLAT]],
      ] as const)
        expect(out[layer]!.includes(word), `${layer} ${kind}`).toBe(got === kind);
  });

  it("gives the approved text at every layer, and reads the source as often as the table allows", () => {
    expect(wrongTexts(REAL, ONTOLOGY, KIND_UNITS)).toEqual([]);
    expect(overReads(REAL, ONTOLOGY, KIND_UNITS)).toEqual([]);
  });

  const RULE = 'field === "propertySubType" && source === "Supplemented";';
  const ruled = (put: string) => brokenDoors([["unit-attributes.ts", RULE, put]]);

  it.each([
    ["a kind from a file gives way", 'field === "propertySubType" && source !== "Typed";', []],
    // The unit measured has a typed kind, so the catalog's, which should stay behind it, is named as well.
    [
      "a typed kind gives way",
      'field === "propertySubType" && source !== "File";',
      ["Unit.propertySubType"],
    ],
    ["a supplied kind stays", "false;", []],
  ])("(23) %s: the source is named at every layer", async (_, put, more) => {
    const doors = await ruled(put);
    expect(found(doors, ONTOLOGY, [OWN]).sort()).toEqual(
      [CHOOSES_THE_KIND, ...more].flatMap((key) => lines(key, ALL_LAYERS)).sort(),
    );
    // «Chép tất cả» only joins the texts it is given, so the wrong kind is in the other four.
    const wrong = wrongTexts(doors, ONTOLOGY, KIND_UNITS).map((said) => said.split(",")[0]);
    expect(wrong).toEqual(
      ["data", "text", "copy", "page"].map((layer) => `not the approved text: ${layer}`),
    );
  });

  it.each(PUBLIC_INPUTS.Unit.filter((f) => f !== "propertySubType"))(
    "(24) the source of %s steers what goes out: named, it is no exception",
    async (field) => {
      const doors = await ruled(
        `(field === "propertySubType" || field === "${field}") && source === "Supplemented";`,
      );
      expect(found(doors, ONTOLOGY, [OWN])).toEqual(lines(`Listing.${field}Source`, ALL_LAYERS));
    },
  );

  it.each([
    ["the word of the source", 'l.propertySubTypeSource ?? ""'],
    ["that the machine supplied it", 'l.propertySubTypeSource === "Supplemented" ? " x" : ""'],
  ])("(25) the copy door tells %s: named, and the read as well", async (_, extra) => {
    const doors = await brokenDoors([
      [
        "customer-copy.ts",
        COPY_LINE,
        `copyText: publicUnitText(publicUnit(l, catalog[l.id]), words) + (${extra}),`,
      ],
    ]);
    // On each unit alone: also where the source chooses the catalog's kind, and where there is none to choose.
    for (const base of [FULL, OWN, PENDING])
      expect(found(doors, ONTOLOGY, [base])).toEqual(lines(CHOOSES_THE_KIND, COPY_LAYERS));
    expect(overReads(doors, ONTOLOGY, [OWN])).toEqual(
      (["copy", "page"] as const).map(
        (d) => `internal field read on the way to the customer: ${d} ${CHOOSES_THE_KIND}`,
      ),
    );
  });
});

const lines = (key: string, layers: readonly Layer[]) =>
  layers.map((l) => `internal field reached the customer: ${l} ${key}`);
/** Every line the measure gives on a broken copy, on all five layers. */
const found = (doors: Doors, source = ONTOLOGY, on: readonly Base[] = bases(source)) => [
  ...leaks(doors, source, DATA_LAYERS, on).found,
  ...leaks(doors, source, COPY_LAYERS, on).found,
];

const COPY_LINE = "copyText: publicUnitText(publicUnit(l, catalog[l.id]), words),";
const PAGE_LINE = "copyText: copyOf.get(row.id),";
const TEXT_END = 'return lines.filter((l) => l !== "").join("\\n");';

describe("chiều đỏ — bản chép đã phá bị gọi đúng tên (E4)", () => {
  it("finds nothing on a copy with no edit", async () => {
    expect(found(await brokenDoors([]))).toEqual([]);
  });

  it("refuses an edit that changes nothing", async () => {
    await expect(brokenDoors([["public-unit.ts", "not in the file", "x"]])).rejects.toThrow(
      "the edit changed nothing",
    );
  });

  it.each([
    ["Unit.streetNumber", "seed: (catalogUnit as { streetNumber?: string })?.streetNumber"],
    ["Listing.unitNumber", "seed: listing.unitNumber"],
    ["Listing.lotSizeArea", "seed: num(listing.lotSizeArea)"],
  ])("(1) %s in the public data only: one line", async (key, extra) => {
    expect(found(await brokenDoors([dataWith(extra)]))).toEqual(lines(key, ["data"]));
  });

  it("(2) the street number in the data and the text: all five layers", async () => {
    const doors = await brokenDoors([
      dataWith("seed: (catalogUnit as { streetNumber?: string })?.streetNumber"),
      ["public-unit.ts", TEXT_END, 'return [...lines, (unit as any).seed].join("\\n");'],
      // The page hands the rule five catalog values only; this leak needs that door open as well.
      [
        "catalog-attributes.ts",
        "propertySubType: u.propertySubType ?? null,",
        "propertySubType: u.propertySubType ?? null, streetNumber: (u as any).streetNumber,",
      ],
    ]);
    expect(found(doors)).toEqual(lines("Unit.streetNumber", ALL_LAYERS));
  });

  it("(3) every field in the public data: every compared field is named", async () => {
    const doors = await brokenDoors([
      dataWith("all: [listing, catalogUnit].map((x) => ({ ...x, floor: undefined }))"),
    ]);
    const { found: named, compared } = leaks(doors, ONTOLOGY, DATA_LAYERS, bases(ONTOLOGY));
    // The floor is left out of this copy, so the catalog's other four are the ones that show behind an own value.
    const behindOwn = PUBLIC_INPUTS.Unit.filter((f) => f !== "floor").map((f) => `Unit.${f}`);
    expect([...named].sort()).toEqual(
      [...compared, ...behindOwn].flatMap((k) => lines(k, ["data"])).sort(),
    );
  });

  it("(4) the copy door adds the unit code: the copy and what reads it", async () => {
    const doors = await brokenDoors([
      [
        "customer-copy.ts",
        COPY_LINE,
        "copyText: `${publicUnitText(publicUnit(l, catalog[l.id]), words)} ${l.unitNumber}`,",
      ],
    ]);
    expect(found(doors)).toEqual(lines("Listing.unitNumber", COPY_LAYERS));
  });

  it("(5) the page adds the unit code from the grid row: the page and «Chép tất cả»", async () => {
    const doors = await brokenDoors([
      [
        "inventory-send-input.ts",
        PAGE_LINE,
        'copyText: `${copyOf.get(row.id)} ${row["Listing.unitNumber"]}`,',
      ],
    ]);
    expect(found(doors)).toEqual(lines("Listing.unitNumber", ["page", "copy-all"]));
  });

  it("(6) «Chép tất cả» adds the unit code: that layer only", async () => {
    const doors = await brokenDoors([
      [
        "copy-text.ts",
        "copyAllText(greeting: string, units: readonly string[])",
        "copyAllText(greeting: string, units: readonly string[], sent: readonly { code: string }[])",
      ],
      ["copy-text.ts", "`${i + 1}. ${text}`", "`${i + 1}. ${sent[i]!.code} ${text}`"],
    ]);
    expect(found(doors)).toEqual(lines("Listing.unitNumber", ["copy-all"]));
  });

  it("(7) a missing area falls back to the lot size: named on the empty unit only", async () => {
    const doors = await brokenDoors([
      [
        "public-unit.ts",
        "livingArea: ({ effective }) => num(effective.livingArea.value),",
        "livingArea: ({ effective, listing }) => num(effective.livingArea.value) ?? num(listing.lotSizeArea),",
      ],
    ]);
    expect(found(doors, ONTOLOGY, [FULL])).toEqual([]);
    expect(found(doors, ONTOLOGY, [EMPTY])).toEqual(lines("Listing.lotSizeArea", ALL_LAYERS));
  });

  it("(8) the raw floor in the public data, then in the page's copy", async () => {
    const data = await brokenDoors([dataWith("seed: listing.floor")]);
    expect(found(data)).toEqual(lines("Listing.floor", ["data"]));
    const page = await brokenDoors([
      [
        "inventory-send-input.ts",
        PAGE_LINE,
        "copyText: `${copyOf.get(row.id)} ${listings.find((l) => l.id === row.id)?.floor}`,",
      ],
    ]);
    expect(found(page)).toEqual(lines("Listing.floor", ["page", "copy-all"]));
  });

  it.each([
    ["that a closing price is there", "Listing.closePrice", 'l.closePrice ? " đã chốt" : ""'],
    ["a third choice", "Listing.occupantType", 'l.occupantType === "Vacant" ? " trống" : ""'],
    [
      "a comparison with the asking price",
      "Listing.closePrice",
      '(l.closePrice ?? 0) > (l.listPrice ?? 0) ? " chốt cao" : ""',
    ],
  ])("(11) the copy door tells %s, not the value itself", async (_, key, extra) => {
    const doors = await brokenDoors([
      [
        "customer-copy.ts",
        COPY_LINE,
        `copyText: publicUnitText(publicUnit(l, catalog[l.id]), words) + (${extra}),`,
      ],
    ]);
    expect(found(doors)).toEqual(lines(key, COPY_LAYERS));
  });

  it.each(PUBLIC_INPUTS.Unit)(
    "(12) where the listing's own %s came from goes out: named on the unit with own values",
    async (field) => {
      const doors = await brokenDoors([
        dataWith(`seed: from.effective.${field}.source`),
        ["public-unit.ts", TEXT_END, 'return [...lines, (unit as any).seed].join("\\n");'],
      ]);
      expect(found(doors)).toEqual(lines(`Listing.${field}Source`, ALL_LAYERS));
    },
  );

  it("(13) every internal field × every way it can show: each cell goes red and names its field", async () => {
    const doors = await brokenDoors([
      dataWith(
        "seed: (globalThis as any).dt10Leak(listing, (catalogUnit as any)?.raw ?? catalogUnit)",
      ),
      ["public-unit.ts", TEXT_END, 'return [...lines, (unit as any).seed].join("\\n");'],
      [
        "catalog-attributes.ts",
        "propertySubType: u.propertySubType ?? null,",
        "propertySubType: u.propertySubType ?? null, raw: u,",
      ],
    ]);
    const cells = leakCells(ONTOLOGY);
    const wrong: string[] = [];
    try {
      for (const cell of cells) {
        vi.stubGlobal(
          "dt10Leak",
          (l: Record<string, unknown>, u: Record<string, unknown> | undefined) =>
            String(cell.shows(l, u)),
        );
        // The unit alone is enough here: what this table proves is the values, not the lists.
        const got = [DATA_LAYERS, COPY_LAYERS]
          .flatMap((on) => leaks(doors, ONTOLOGY, on, [FULL, OWN], ALONE).found)
          .join("\n");
        if (got !== lines(cell.key, cell.layers).join("\n"))
          wrong.push(`${cell.key} ${cell.form}: ${got}`);
      }
    } finally {
      vi.unstubAllGlobals();
    }
    const forms: Record<string, number> = {};
    for (const { form } of cells) {
      const kind = form.split(":")[0]!;
      forms[kind] = (forms[kind] ?? 0) + 1;
    }
    console.log(`leak cells: ${cells.length} ${JSON.stringify(forms)}`);
    expect(wrong).toEqual([]);
    // No field is without a cell: the compared ones, the raw floor, and the catalog's five behind an own value.
    const keys = new Set(cells.map((c) => c.key));
    for (const key of leaks(REAL, ONTOLOGY, DATA_LAYERS).compared) expect(keys).toContain(key);
    for (const field of PUBLIC_INPUTS.Unit) expect(keys).toContain(`Unit.${field}`);
    expect(keys).toContain("Listing.floor");
    // About 300 runs of the whole measure: five seconds alone, more on a busy machine.
  }, 90_000);

  const read = (doors: readonly Door[], ...keys: string[]) =>
    keys.flatMap((k) =>
      doors.map((d) => `internal field read on the way to the customer: ${d} ${k}`),
    );
  // What a door reads too often, the doors that call it read too often as well.
  const FROM_COPY: readonly Door[] = ["copy", "page"];
  const copyPlus = (extra: string): Edit => [
    "customer-copy.ts",
    COPY_LINE,
    `copyText: publicUnitText(publicUnit(l, catalog[l.id]), words) + (${extra}),`,
  ];

  it.each([
    ["one company field by its code", 'l.customFields?.chu_nha ?? ""', "Listing.customFields"],
    [
      "that a company field is there",
      'l.customFields?.["so_chu"] ? " x" : ""',
      "Listing.customFields",
    ],
    ["one certain price", 'l.closePrice === 123 ? " x" : ""', "Listing.closePrice"],
    ["one certain word", 'l.legalStatus === "[Sổ khác]" ? " x" : ""', "Listing.legalStatus"],
    [
      "that a field is there, by its name",
      '"closePrice" in l && l.id === "x" ? " x" : ""',
      "Listing.closePrice",
    ],
    ["one certain floor", 'l.floor === "13" ? " tầng 13" : ""', "Listing.floor"],
    [
      "a field behind a public value",
      'l.furnished === "Furnished" && l.unitNumber === "[Mã khác]" ? " x" : ""',
      "Listing.unitNumber",
    ],
  ])("(14) the copy door tells %s: no value moved, the read is named", async (_, extra, key) => {
    const doors = await brokenDoors([copyPlus(extra)]);
    expect(found(doors)).toEqual([]);
    expect(overReads(doors, ONTOLOGY, NEAR)).toEqual(read(FROM_COPY, key));
  });

  it("(15) the same at the other doors: the read is named at the door that made it", async () => {
    const names = await brokenDoors([copyPlus('Object.keys(l).length === 1 ? " x" : ""')]);
    expect(overReads(names, ONTOLOGY, NEAR)).toEqual(
      expect.arrayContaining(read(FROM_COPY, "Listing.*", "Listing.closePrice")),
    );
    const rule = await brokenDoors([dataWith("seed: listing.closePrice === 123")]);
    expect(overReads(rule, ONTOLOGY, NEAR)).toEqual(
      read(["rule", ...FROM_COPY], "Listing.closePrice"),
    );
    const catalog = await brokenDoors([
      [
        "catalog-attributes.ts",
        "propertySubType: u.propertySubType ?? null,",
        'propertySubType: u.streetNumber === "[Số khác]" ? null : (u.propertySubType ?? null),',
      ],
    ]);
    expect(overReads(catalog, ONTOLOGY, NEAR)).toEqual(read(["catalog"], "Unit.streetNumber"));
    const page = await brokenDoors([
      [
        "inventory-send-input.ts",
        PAGE_LINE,
        'copyText: `${copyOf.get(row.id)}${row["Listing.unitNumber"] === "[Mã khác]" ? " x" : ""}`,',
      ],
    ]);
    expect(overReads(page, ONTOLOGY, NEAR)).toEqual(read(["page"], "row Listing.unitNumber"));
    const all = await brokenDoors([
      [
        "copy-text.ts",
        "copyAllText(greeting: string, units: readonly string[])",
        "copyAllText(greeting: string, units: readonly string[], sent: readonly { code: string }[])",
      ],
      [
        "copy-text.ts",
        "`${i + 1}. ${text}`",
        '`${i + 1}. ${sent[i]!.code === "[Mã khác]" ? "x" : ""}${text}`',
      ],
    ]);
    expect(overReads(all, ONTOLOGY, NEAR)).toEqual(read(["copy-all"], "panel code"));
  });

  it("(16) every internal field × every door: read once more and shown nowhere, it is named at that door", async () => {
    const hook = (door: Door, given: string) =>
      `((globalThis as any).dt10Read?.("${door}", ${given}), "")`;
    const doors = await brokenDoors([
      [
        "public-unit.ts",
        BUILT,
        `${hook("rule", "{ Listing: listing, Unit: catalogUnit }")};\n  ${BUILT}`,
      ],
      [
        "catalog-attributes.ts",
        "propertySubType: u.propertySubType ?? null,",
        `propertySubType: (${hook("catalog", "{ Listing: data.current[0], Unit: u, data }")}, u.propertySubType ?? null),`,
      ],
      copyPlus(hook("copy", "{ Listing: l, Unit: catalog[l.id] }")),
      [
        "inventory-send-input.ts",
        PAGE_LINE,
        `copyText: (${hook("page", "{ Listing: listings[0], Unit: catalog[row.id], row }")}, copyOf.get(row.id)),`,
      ],
      [
        "copy-text.ts",
        "copyAllText(greeting: string, units: readonly string[])",
        "copyAllText(greeting: string, units: readonly string[], sent: readonly unknown[])",
      ],
      [
        "copy-text.ts",
        "`${i + 1}. ${text}`",
        `\`\${i + 1}. \${${hook("copy-all", "{ panel: sent[i] }")}}\${text}\``,
      ],
    ]);
    expect(overReads(doors, ONTOLOGY, [FULL, OWN])).toEqual([]);
    const cells: (readonly [door: Door, from: string, field: string])[] = [];
    const FIELD_DOORS: readonly Door[] = ["rule", "catalog", "copy", "page"];
    for (const entity of ["Listing", "Unit"] as const) {
      const fields = [
        ...internalFields(ONTOLOGY, entity).map((f) => f.field),
        "floor",
        ...(entity === "Unit" ? readFields(ONTOLOGY).map((f) => f.field) : []),
      ].filter((f) => f !== "id" && f !== "upi");
      for (const field of fields) for (const door of FIELD_DOORS) cells.push([door, entity, field]);
    }
    // The company's own fields go by code: whichever code is asked for, the read is of the one field that holds them.
    for (const code of ["a", "chu_nha", "so_chu"])
      for (const door of FIELD_DOORS) cells.push([door, "Listing", `customFields.${code}`]);
    for (const part of ["current", "earlier", "waiting", "keepers"])
      cells.push(["catalog", "data", part]);
    const row = rowOf(REAL, FULL);
    expect(Object.keys(row)).toEqual(expect.arrayContaining(["custom.a", "findBy"]));
    for (const key of Object.keys(row).filter((k) => k !== "id")) cells.push(["page", "row", key]);
    for (const key of ["id", "code", "building"]) cells.push(["copy-all", "panel", key]);
    const missed: string[] = [];
    const tally: Record<string, number> = {};
    try {
      for (const [door, from, field] of cells) {
        const [name, code] = from === "row" ? [field] : field.split(".");
        vi.stubGlobal(
          "dt10Read",
          (at: Door, given: Record<string, Record<string, unknown> | undefined>) => {
            const value = at === door ? given[from]?.[name!] : undefined;
            return code === undefined
              ? value
              : (value as Record<string, unknown> | undefined)?.[code];
          },
        );
        const got = overReads(doors, ONTOLOGY, [FULL, OWN]);
        if (
          !got.includes(
            read([door], `${from} ${name}`)[0]!.replace(/(Listing|Unit|data) (\w+)$/, "$1.$2"),
          )
        )
          missed.push(`${door} ${from} ${field}`);
        tally[`${door}/${from}`] = (tally[`${door}/${from}`] ?? 0) + 1;
      }
    } finally {
      vi.unstubAllGlobals();
    }
    console.log(`read cells: ${cells.length} ${JSON.stringify(tally)}`);
    expect(missed).toEqual([]);
  }, 90_000);

  it.each(["low", "middle", "high", "none"] as const)(
    "(17) the rule gives the raw floor of the %s band only: all layers name it",
    async (band) => {
      const is = band === "none" ? "=== null" : `=== "${band}"`;
      const doors = await brokenDoors([
        dataWith(
          `seed: floorBand(from.effective.floor.value) ${is} ? from.effective.floor.value : ""`,
        ),
        ["public-unit.ts", TEXT_END, 'return [...lines, (unit as any).seed].join("\\n");'],
      ]);
      expect(new Set(found(doors))).toEqual(
        new Set([...lines("Listing.floor", ALL_LAYERS), ...lines("Unit.floor", ALL_LAYERS)]),
      );
    },
  );

  /** The fields the measure names on a broken copy, whichever layer or door it names them at. */
  const said = (doors: Doors, on: readonly Base[]) => {
    const all = [
      ...found(doors, ONTOLOGY, on),
      ...overReads(doors, ONTOLOGY, on),
      ...refusedCopies(doors, ONTOLOGY, bases(ONTOLOGY)),
    ];
    return new Set(all.map((line) => line.split(" ").at(-1)!));
  };
  // Says `extra` on a line of its own when there is any, and changes nothing when there is none.
  const inData = (extra: string): readonly Edit[] => [
    [
      "public-unit.ts",
      BUILT,
      `const seed = ${extra};
  const built = Object.fromEntries(PUBLIC_UNIT_FIELDS.map((f) => [f, READERS[f](from)]));
  return (seed == null ? built : { ...built, seed }) as unknown as PublicUnit;`,
    ],
    [
      "public-unit.ts",
      TEXT_END,
      'return [...lines, String((unit as any).seed ?? "")].filter((l) => l !== "").join("\\n");',
    ],
  ];
  const pageWith = (extra: string): Edit => [
    "inventory-send-input.ts",
    PAGE_LINE,
    `copyText: copyOf.get(row.id) + (${extra}),`,
  ];
  const ALL_WITH_UNITS: Edit = [
    "copy-text.ts",
    "copyAllText(greeting: string, units: readonly string[])",
    "copyAllText(greeting: string, units: readonly string[], sent: readonly any[])",
  ];

  // Found by a reader with a clean context before round 3: each of these left the measure green.
  it.each<[name: string, names: string, edits: readonly Edit[]]>([
    [
      "the code of a unit the catalog does not have",
      "Listing.unitNumber",
      [copyPlus('catalog[l.id] ? "" : l.unitNumber')],
    ],
    [
      "the code when two units go together",
      "Listing.unitNumber",
      [
        ["customer-copy.ts", ".map((l) => ({", ".map((l, _i, all) => ({"],
        copyPlus('all.length > 1 ? l.unitNumber : ""'),
      ],
    ],
    [
      "the closing price of the second unit only",
      "Listing.closePrice",
      [
        ["customer-copy.ts", ".map((l) => ({", ".map((l, i) => ({"],
        copyPlus('i > 0 ? l.closePrice : ""'),
      ],
    ],
    [
      "the codes in «Chép tất cả» of two units",
      "Listing.unitNumber",
      [
        ALL_WITH_UNITS,
        [
          "copy-text.ts",
          "`${i + 1}. ${text}`",
          '`${i + 1}. ${units.length > 1 ? sent[i].code : ""}${text}`',
        ],
      ],
    ],
    [
      "the codes when the greeting is empty",
      "Listing.unitNumber",
      [ALL_WITH_UNITS, ["copy-text.ts", ": body;", ': sent.map((x) => x.code).join(", ") + body;']],
    ],
    [
      "the floor of a house",
      "Listing.floor",
      inData(
        'from.effective.propertySubType.value === "Single Family Residence" ? from.effective.floor.value : null',
      ),
    ],
    [
      "the floor of a furnished unit",
      "Listing.floor",
      inData('listing.furnished === "Furnished" ? from.effective.floor.value : null'),
    ],
    [
      "the catalog's area of a land lot that has its own",
      "Unit.livingArea",
      inData(
        'from.effective.propertySubType.value === "Unimproved Land" && from.effective.livingArea.differs ? from.effective.livingArea.catalogValue : null',
      ),
    ],
    [
      "the code of a studio",
      "Listing.unitNumber",
      [copyPlus('(l.bedroomsTotal ?? catalog[l.id]?.bedroomsTotal) === 0 ? l.unitNumber : ""')],
    ],
    [
      "the lot size, read inside the listings helper",
      "Listing.lotSizeArea",
      [
        [
          "unit-attributes.ts",
          "const own = listing[field] as",
          "const own = ((listing as any).lotSizeArea === 123 ? 1 : listing[field]) as",
        ],
      ],
    ],
    [
      "the legal status, read inside the send rule",
      "Listing.legalStatus",
      [
        [
          "pick.ts",
          "return readyToList(listing).ready",
          'if (listing.legalStatus === "[Sổ khác]") return null;\n  return readyToList(listing).ready',
        ],
      ],
    ],
    [
      "a code that looks like one, kept from the page's own read",
      "Listing.unitNumber",
      [
        [
          "inventory-send-input.ts",
          "units[row.id] = {",
          'const code = text(row["Listing.unitNumber"]);\n    units[row.id] = {',
        ],
        ["inventory-send-input.ts", 'code: text(row["Listing.unitNumber"]),', "code,"],
        pageWith('/^[A-Z]\\d/.test(code) ? code : ""'),
      ],
    ],
    [
      "an allowed read left out so that another fits: the count of its neighbours",
      "Listing.occupantType",
      [
        [
          "inventory-send-input.ts",
          "const why = notSendableWhy(listing);",
          "const why = copyOf.has(listing.id) ? null : notSendableWhy(listing);",
        ],
        pageWith('listings.find((l) => l.id === row.id)?.legalStatus === "[Sổ khác]" ? " x" : ""'),
      ],
    ],
    [
      "the unit's other codes, put in the row's building",
      "UnitRead.unitCodes",
      [
        ["inventory-view.ts", "return inventoryRows({", "const all = inventoryRows({"],
        [
          "inventory-view.ts",
          "units: data.units,\n  });",
          'units: data.units,\n  });\n  return all.map((r) => ({ ...r, "Listing.buildingName": `${r["Listing.buildingName"]} ${(r as any).findBy?.codes}` })) as typeof all;',
        ],
        pageWith('row["Listing.buildingName"]'),
      ],
    ],
    [
      "the keeper's name, from the inventory the catalog step gets",
      "data.keepers",
      [
        [
          "catalog-attributes.ts",
          "directionFaces: u.directionFaces ?? null,",
          "directionFaces: (data.keepers[x.listingId] as any)?.name ?? null,",
        ],
      ],
    ],
    [
      "an earlier listing's price, from the same place",
      "data.earlier",
      [
        [
          "catalog-attributes.ts",
          "directionFaces: u.directionFaces ?? null,",
          "directionFaces: String(data.earlier[0]?.closePrice),",
        ],
      ],
    ],
    [
      "the whole catalog, handed on under a key of its own",
      "goc",
      [
        [
          "catalog-attributes.ts",
          "  return out;\n}",
          "  (out as any).goc = data.units;\n  return out;\n}",
        ],
      ],
    ],
  ])(
    "(18) %s",
    async (_, names, edits) => {
      const doors = await brokenDoors(edits);
      // Five bases show most of them at once; one that waits for a mix of public values shows on the wide ones.
      const near = said(doors, bases(ONTOLOGY));
      expect(near.has(names) ? near : said(doors, wideBases(ONTOLOGY))).toContain(names);
      // Each breaks the doors and measures the wide bases: about eighteen seconds on a slow machine.
    },
    90_000,
  );

  it("(19) an allowed read no longer made is named, so it leaves no room for another", async () => {
    const doors = await brokenDoors([
      [
        "inventory-send-input.ts",
        "const why = notSendableWhy(listing);",
        "const why = copyOf.has(listing.id) ? null : notSendableWhy(listing);",
      ],
    ]);
    expect(overReads(doors, ONTOLOGY, NEAR)).toContain(
      "a read the table allows is no longer made: page Listing.legalStatus",
    );
  });

  it("(20) a unit in a deal that gets a copy is named", async () => {
    const doors = await brokenDoors([
      [
        "customer-copy.ts",
        ".filter((l) => notSendableWhy(l) === null)",
        '.filter((l) => notSendableWhy(l) === null || l.standardStatus === "Pending")',
      ],
    ]);
    expect(refusedCopies(doors, ONTOLOGY)).toEqual(
      ["copy", "page"].map((l) => `a unit that may not go has a copy: ${l} standardStatus Pending`),
    );
  });

  // Found by the same reader in a second pass: nothing internal moves and nothing is read too often, yet the words are
  // not the approved ones. Most of these need no special value.
  const OWN_WORDS = "[Lời thừa]";
  const ROWS_WITH = (extra: string): readonly Edit[] => [
    ["inventory-view.ts", "return inventoryRows({", "const all = inventoryRows({"],
    [
      "inventory-view.ts",
      "units: data.units,\n  });",
      `units: data.units,\n  });\n  return all.map((r, i) => ({ ...r, "Listing.buildingName": \`\${r["Listing.buildingName"]}\${${extra}}\` })) as typeof all;`,
    ],
  ];
  const PAGE_KEEPS: readonly Edit[] = [
    [
      "inventory-send-input.ts",
      "units[row.id] = {",
      'const code = text(row["Listing.unitNumber"]);\n    const building = text(row["Listing.buildingName"]);\n    units[row.id] = {',
    ],
    ["inventory-send-input.ts", 'code: text(row["Listing.unitNumber"]),', "code,"],
    ["inventory-send-input.ts", 'building: text(row["Listing.buildingName"]),', "building,"],
  ];
  const IN_LIST: Edit = ["customer-copy.ts", ".map((l) => ({", ".map((l, i, all) => ({"];
  it.each<[name: string, layer: Layer, edits: readonly Edit[]]>([
    [
      "that the area is the catalog's",
      "text",
      inData(`from.effective.livingArea.source === "Catalog" ? "${OWN_WORDS}" : null`),
    ],
    [
      "that the catalog does not have the unit",
      "text",
      inData(`catalogUnit ? null : "${OWN_WORDS}"`),
    ],
    [
      "that the area agrees with the catalog's",
      "text",
      inData(
        `from.effective.livingArea.source !== "Catalog" && from.effective.livingArea.catalogValue !== null && !from.effective.livingArea.differs ? "${OWN_WORDS}" : null`,
      ),
    ],
    [
      "the code beside another unit of the same building",
      "copy",
      [
        IN_LIST,
        copyPlus(
          'i >= 0 && all.some((x) => x !== l && x.buildingName === l.buildingName) ? l.unitNumber : ""',
        ),
      ],
    ],
    ["the code of the third unit", "copy", [IN_LIST, copyPlus('all && i > 1 ? l.unitNumber : ""')]],
    [
      "the code when there is no building",
      "page",
      [...PAGE_KEEPS, pageWith('building ? "" : code')],
    ],
    [
      "the floor when there is no building",
      "text",
      inData("listing.buildingName ? null : from.effective.floor.value"),
    ],
    [
      "the keeper's name, put in the row's building",
      "page",
      [
        ...ROWS_WITH('i >= 0 && " #" + (data.keepers[r.id] as any)?.name'),
        ...PAGE_KEEPS,
        pageWith('building.split("#")[1] ?? ""'),
      ],
    ],
    [
      "the code of a new unit with no figures",
      "page",
      [
        ...PAGE_KEEPS,
        pageWith('!catalog[row.id] && !copyOf.get(row.id)?.includes("m²") ? code : ""'),
      ],
    ],
    [
      "the code of a new unit with no figures, from the rule",
      "text",
      inData(
        "!catalogUnit && from.effective.livingArea.value === null ? (listing as any).unitNumber : null",
      ),
    ],
    [
      "the code of a unit for lease",
      "page",
      [...PAGE_KEEPS, pageWith('row.transaction === "lease" ? code : ""')],
    ],
    [
      "that another unit is in a deal",
      "copy",
      [IN_LIST, copyPlus(`all.length + 0 * i < listings.length ? "${OWN_WORDS}" : ""`)],
    ],
    [
      "a finer band at the bottom",
      "text",
      inData(`Number.parseInt(from.effective.floor.value ?? "99") <= 5 ? "${OWN_WORDS}" : null`),
    ],
    [
      "a finer band at the top",
      "text",
      inData(`Number.parseInt(from.effective.floor.value ?? "0") > 45 ? "${OWN_WORDS}" : null`),
    ],
    [
      "the code from the panel, in «Chép tất cả» of three",
      "copy-all",
      [
        ALL_WITH_UNITS,
        ["copy-text.ts", "`${i + 1}. ${text}`", '`${i + 1}. ${i > 1 ? sent[i].code : ""}${text}`'],
      ],
    ],
  ])("(21) %s: not the approved text", async (_, layer, edits) => {
    const wrong = wrongTexts(await brokenDoors(edits), ONTOLOGY);
    expect(wrong.map((line) => /: ([\w-]+),/.exec(line)![1])).toContain(layer);
  });

  it("(21) the edits themselves say nothing when they have nothing to say", async () => {
    const silent: readonly (readonly Edit[])[] = [
      inData("null"),
      [IN_LIST, copyPlus('all && i < 0 ? "x" : ""')],
      [...ROWS_WITH('i < 0 ? "x" : ""'), ...PAGE_KEEPS, pageWith('building.split("#")[1] ?? ""')],
      [
        ALL_WITH_UNITS,
        ["copy-text.ts", "`${i + 1}. ${text}`", '`${i + 1}. ${sent ? "" : "x"}${text}`'],
      ],
    ];
    for (const edits of silent) expect(wrongTexts(await brokenDoors(edits), ONTOLOGY)).toEqual([]);
  });

  it("(22) a unit in a deal let through on a public value is named", async () => {
    const doors = await brokenDoors([
      [
        "customer-copy.ts",
        ".filter((l) => notSendableWhy(l) === null)",
        '.filter((l) => notSendableWhy(l) === null || (l.standardStatus === "Pending" && l.furnished === "Furnished"))',
      ],
    ]);
    expect(refusedCopies(doors, ONTOLOGY)).toContain(
      "a unit that may not go has a copy: copy standardStatus Pending",
    );
  });

  /** The generated types with one more field on Listing. */
  const withNewField = (line: string) =>
    ONTOLOGY.replace("export interface Listing {\n", (head) => `${head}  ${line}\n`);

  it("(9) a field added to the generated type is measured, and named when it goes out", async () => {
    const source = withNewField("secretNote?: string;");
    const before = leaks(REAL, ONTOLOGY, DATA_LAYERS).compared;
    const after = leaks(REAL, source, DATA_LAYERS);
    expect(after.compared).toHaveLength(before.length + 1);
    expect(after.found).toEqual([]);
    const doors = await brokenDoors([dataWith("seed: (listing as any).secretNote")]);
    expect(found(doors, source)).toEqual(lines("Listing.secretNote", ["data"]));
  });

  it("(10) a field of an unknown type stops the measure", () => {
    expect(() => leaks(REAL, withNewField("oddField?: Odd;"), DATA_LAYERS)).toThrow(
      "no two values for Listing.oddField",
    );
  });
});

// Row ZL-8 (_acceptance/gui-can-qua-zalo-cua-san, AC-1): the message the brokerage's own account sends is one more way out.
describe("lối Zalo của sàn — tin gửi khách là một lớp đo nữa (ZL-8, E1)", () => {
  const sent = (doors: Doors, source = ONTOLOGY, on: readonly Base[] = bases(source)) =>
    leaks(doors, source, ZALO_LAYERS, on).found;

  it("changes every internal field: the message stays the same, with words and without", () => {
    const { found, compared } = leaks(REAL, ONTOLOGY, ZALO_LAYERS);
    expect(compared).toEqual(leaks(REAL, ONTOLOGY, COPY_LAYERS).compared);
    expect(found, "internal value sent to a buyer").toEqual([]);
    // The whole measure twice on the wide bases: seconds alone, over twenty on a slow machine.
  }, 90_000);

  it("is the person's words and the approved text of each unit, letter for letter", () => {
    expect(wrongMessages(REAL, ONTOLOGY), "internal value sent to a buyer").toEqual([]);
  });

  it.each(PUBLIC_PAIRS)("sees the public input %s.%s change", (entity, field) => {
    const [before, after] = [field === "floor" ? "7" : undefined, OTHER[field]].map(
      (value) =>
        outputs(
          REAL,
          value === undefined ? FULL : withField(FULL, entity, field, value),
          ZALO_LAYERS,
        ).zalo,
    );
    expect(after).not.toBe(before);
  });

  it.each([
    ["the unit code", "Listing.unitNumber", "l.unitNumber"],
    ["the raw floor", "Listing.floor", "l.floor"],
    ["a field of the brokerage's own", "Listing.customFields", "JSON.stringify(l.customFields)"],
    ["the closing price", "Listing.closePrice", "l.closePrice"],
    ["that it has a loan", "Listing.financing", 'l.financing ? " x" : ""'],
    ["who keeps it", "Listing.listAgentFullName", "l.listAgentFullName"],
  ])("goes red when the message tells %s", async (_, key, extra) => {
    const doors = await brokenDoors([
      [
        "customer-copy.ts",
        COPY_LINE,
        `copyText: publicUnitText(publicUnit(l, catalog[l.id]), words) + (${extra} ?? ""),`,
      ],
    ]);
    expect(sent(doors)).toEqual(lines(key, ZALO_LAYERS));
    expect(wrongMessages(doors, ONTOLOGY)).not.toEqual([]);
  });

  it("goes red on a word the message adds by itself", async () => {
    const doors = await brokenDoors([
      ["units-message.ts", "copyAllText(words, units)", 'copyAllText(words, units).concat(" x")'],
    ]);
    expect(wrongMessages(doors, ONTOLOGY)).toContain(
      "not the approved text: zalo, on the full unit",
    );
  });

  it("measures a field added to the model, and names it when it goes out", async () => {
    const source = ONTOLOGY.replace(
      "export interface Listing {\n",
      (head) => `${head}  secretNote?: string;\n`,
    );
    const real = leaks(REAL, source, ZALO_LAYERS);
    expect(real.compared).toContain("Listing.secretNote");
    expect(real.found).toEqual([]);
    const doors = await brokenDoors([
      [
        "customer-copy.ts",
        COPY_LINE,
        'copyText: publicUnitText(publicUnit(l, catalog[l.id]), words) + ((l as any).secretNote ?? ""),',
      ],
    ]);
    expect(sent(doors, source)).toEqual(lines("Listing.secretNote", ZALO_LAYERS));
  });
});
