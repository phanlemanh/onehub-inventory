// Roadmap row DT-10 (_acceptance/do-dau-ra-trang-khach, E1–E4, PRODUCT-INVARIANTS SP-4): no internal field of a listing
// or of its catalog unit reaches what a customer receives. The measure is tests/support/customer-output.ts; the last
// group runs it on broken copies of the source, so its red side is proven on every run.
import { describe, expect, it, vi } from "vitest";

import { inventorySendInput } from "@/app/(app)/inventory-send-input";
import { catalogAttributesOf, rowsOf } from "@/app/(app)/inventory-view";
import { customerCopies, PUBLIC_UNIT_FIELDS, publicUnit, publicUnitText } from "@/modules/sharing";
import { copyAllText } from "@/modules/sharing/ui/copy-text";

import {
  assertOnlyListed,
  bases,
  brokenDoors,
  COPY_LAYERS,
  DATA_LAYERS,
  fieldsOf,
  leakCells,
  leaks,
  NEEDED_FOR_A_COPY,
  NOT_IN_COPY_LAYERS,
  ONTOLOGY,
  outputs,
  overReads,
  PUBLIC_INPUTS,
  rowOf,
  SAME_BAND,
  withField,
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
};
const ALL_LAYERS: readonly Layer[] = [...DATA_LAYERS, ...COPY_LAYERS];
const [FULL, EMPTY, OWN] = bases(ONTOLOGY);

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

  it("reads no internal field on the way to the customer beyond what the two rules need", () => {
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
      DATA_LAYERS,
    );
    const after = outputs(REAL, withField(FULL, entity, field, OTHER[field]), DATA_LAYERS);
    expect(after.data).not.toBe(before.data);
    expect(after.text).not.toBe(before.text);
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
    expect(out.page).toContain("68,5 m²");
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
        "inventory-view.ts",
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
    const { found: named, compared } = leaks(doors, ONTOLOGY, DATA_LAYERS);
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
        "inventory-view.ts",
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
        const got = found(doors).join("\n");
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

  const read = (door: Door, ...keys: string[]) =>
    keys.map((k) => `internal field read on the way to the customer: ${door} ${k}`);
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
    expect(overReads(doors, ONTOLOGY)).toEqual(read("copy", key));
  });

  it("(15) the same at the other doors: the read is named at the door that made it", async () => {
    const names = await brokenDoors([copyPlus('Object.keys(l).length === 1 ? " x" : ""')]);
    expect(overReads(names, ONTOLOGY)).toEqual(
      expect.arrayContaining(read("copy", "Listing.*", "Listing.closePrice")),
    );
    const rule = await brokenDoors([dataWith("seed: listing.closePrice === 123")]);
    expect(overReads(rule, ONTOLOGY)).toEqual(read("rule", "Listing.closePrice"));
    const catalog = await brokenDoors([
      [
        "inventory-view.ts",
        "propertySubType: u.propertySubType ?? null,",
        'propertySubType: u.streetNumber === "[Số khác]" ? null : (u.propertySubType ?? null),',
      ],
    ]);
    expect(overReads(catalog, ONTOLOGY)).toEqual(read("catalog", "Unit.streetNumber"));
    const page = await brokenDoors([
      [
        "inventory-send-input.ts",
        PAGE_LINE,
        'copyText: `${copyOf.get(row.id)}${row["Listing.unitNumber"] === "[Mã khác]" ? " x" : ""}`,',
      ],
    ]);
    expect(overReads(page, ONTOLOGY)).toEqual(read("page", "Listing.unitNumber"));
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
    expect(overReads(all, ONTOLOGY)).toEqual(read("copy-all", "Listing.unitNumber"));
  });

  it("(16) every internal field read once more and shown nowhere is named", async () => {
    const doors = await brokenDoors([
      copyPlus('((globalThis as any).dt10Read(l, "Listing"), "")'),
      [
        "inventory-view.ts",
        "propertySubType: u.propertySubType ?? null,",
        'propertySubType: ((globalThis as any).dt10Read(u, "Unit"), u.propertySubType ?? null),',
      ],
    ]);
    // The ids are read freely: they only join a listing to its row and its unit.
    const keys = leaks(REAL, ONTOLOGY, DATA_LAYERS).compared.filter(
      (k) => k !== "Listing.id" && k !== "Unit.upi",
    );
    const wrong: string[] = [];
    try {
      for (const key of keys) {
        const [entity, field] = key.split(".") as [Entity, string];
        vi.stubGlobal("dt10Read", (from: Record<string, unknown>, of: Entity) =>
          of === entity ? from[field] : undefined,
        );
        const got = overReads(doors, ONTOLOGY, [FULL]).join();
        if (got !== read(entity === "Listing" ? "copy" : "catalog", key).join())
          wrong.push(`${key}: ${got}`);
      }
    } finally {
      vi.unstubAllGlobals();
    }
    expect(wrong).toEqual([]);
  });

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
