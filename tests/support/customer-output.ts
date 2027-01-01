// Roadmap row DT-10 (_acceptance/do-dau-ra-trang-khach, PRODUCT-INVARIANTS SP-4): what a customer receives, measured by
// changing one internal field at a time. Everything the customer path builds is built again from the same unit for each
// value of that one field, no value among them; an output that moves carries the field. Comparing builds also catches a
// value that changed form on the way (a number written the Vietnamese way, a choice turned into its label) and one that
// only shows as being there, which a search for a canary string misses. A leak that waits for a value nobody tried moves
// nothing, so what the path reads is counted as well (`overReads`), against a table written here by hand. And since both
// compare the path with itself, what it gives is also held against the approved text, written here from the public
// inputs alone (`wrongTexts`): a word that is not in it is a leak, wherever it came from. The path is
// passed in as `doors`, so the real code and a broken copy of it go through one measure.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import type { InventorySendProps } from "@/modules/sharing/ui";
import { READY_CONDITIONS, type InventoryData } from "@/modules/listings";
import type { Listing, Unit } from "@/generated/ontology";
import type * as SendInput from "@/app/(app)/inventory-send-input";
import type * as InventoryView from "@/app/(app)/inventory-view";
import type * as CustomerCopyDoor from "@/modules/sharing/customer-copy";
import type * as Rule from "@/modules/sharing/public-unit";
import type * as UnitsMessage from "@/modules/sharing/units-message";
import { PUBLIC_UNIT_WORDS } from "@/app/(app)/public-unit-words";
import { formatArea, formatCount, formatMoney } from "@/lib/format";

import { tempDir } from "./temp-dir";

const ROOT = join(import.meta.dirname, "../..");
const read = (path: string) => readFileSync(join(ROOT, path), "utf8");

/** The generated types, as text: the list of fields comes from here when the test runs, so a new field is measured too. */
export const ONTOLOGY = read("src/generated/ontology.ts");

/** What the inventory page reads of a catalog unit beside the generated type: its other codes, its number, its road. */
const UNIT_READ = read("src/modules/listings/inventory-data.ts");

export type Entity = "Listing" | "Unit";
export type Layer = "data" | "text" | "copy" | "page" | "copy-all" | "zalo";
export const DATA_LAYERS: readonly Layer[] = ["data", "text"];
export const COPY_LAYERS: readonly Layer[] = ["copy", "page", "copy-all"];
/** What the brokerage's own account sends (row ZL-8). It stands apart from the copies: a break of «Chép tất cả» may need the panel's units, which this path never has. */
export const ZALO_LAYERS: readonly Layer[] = ["zalo"];
type Values = Record<string, unknown>;
type SentUnit = InventorySendProps["units"][string];

/** The functions a unit's values go through on their way to the customer, in order. */
export interface Doors {
  publicUnit: typeof Rule.publicUnit;
  publicUnitText: typeof Rule.publicUnitText;
  customerCopies: typeof CustomerCopyDoor.customerCopies;
  rowsOf: typeof InventoryView.rowsOf;
  catalogAttributesOf: typeof InventoryView.catalogAttributesOf;
  inventorySendInput: typeof SendInput.inventorySendInput;
  /** The real function takes two arguments; the units are there for a broken copy that reads more than the texts. */
  copyAllText: (greeting: string, texts: readonly string[], units: readonly SentUnit[]) => string;
  /** Only the Zalo layer asks for it. */
  unitsMessage?: typeof UnitsMessage.unitsMessage;
}

/** The approved public inputs, written once: nine fields of the listing, and the five the catalog may stand in for. */
export const PUBLIC_INPUTS: Readonly<Record<Entity, readonly string[]>> = {
  Listing: [
    "propertySubType",
    "bedroomsTotal",
    "buildingName",
    "subdivisionName",
    "livingArea",
    "directionFaces",
    "furnished",
    "floor",
    "listPrice",
  ],
  Unit: ["propertySubType", "bedroomsTotal", "livingArea", "directionFaces", "floor"],
};

/** Only one value lets a unit through the copy door, so it cannot be changed there; the data layers measure it. */
export const NOT_IN_COPY_LAYERS = "Listing.standardStatus";

/**
 * The one internal field that chooses between two public values, by the owner's word (row NT-D, _acceptance/
 * nap-tep-boi-canh-va-bo-sung): a kind of unit the machine supplied gives way to the catalog's, a kind from a file or
 * from a person never does. It is still measured: it may choose the kind and move nothing else, and its word never goes
 * out. Written by name: another source that steers the customer's text is a leak.
 */
export const CHOOSES_THE_KIND = "Listing.propertySubTypeSource";

/** What a listing must have before it may be sent: with no value here there is no copy. */
export const NEEDED_FOR_A_COPY: readonly string[] = READY_CONDITIONS.map((f) => `Listing.${f}`);

export interface Field {
  field: string;
  type: string;
  /** The entity may have no value here. */
  optional: boolean;
}

/** Every field of a generated interface with its type; a string the generator marks as a date reads as "date". */
export function fieldsOf(source: string, entity: string): Field[] {
  const block = new RegExp(`export interface ${entity} \\{([\\s\\S]*?)\\n\\}`).exec(source)?.[1];
  if (!block) throw new Error(`${entity} interface not found in src/generated/ontology.ts`);
  const out: Field[] = [];
  let date = false;
  for (const line of block.split("\n")) {
    if (/^\s*\/\*\* ISO date/.test(line)) date = true;
    const m = /^ {2}(\w+)(\??): (.+);$/.exec(line);
    if (!m) continue;
    const type = date && m[3] === "string" ? "date" : m[3]!;
    out.push({ field: m[1]!, type, optional: m[2] === "?" });
    date = false;
  }
  return out;
}

/** The values of what only the page's read of a unit has. A field added there and not here is an error, never skipped. */
const READ_VALUES: Readonly<Record<string, readonly unknown[]>> = {
  unitCodes: [["S1.02-1508"], ["0703", "0704"], undefined],
  bareNumber: ["1508", "0703", undefined],
  subdivisionName: ["[Dự án danh mục]", "[Dự án khác]", undefined],
  projectKey: ["vnre-1508", "mau-du-an-khac", undefined],
  complexName: ["[Khu danh mục]", "[Khu khác]", undefined],
  rowRoad: [{ roadWidth: 3 }, { roadWidth: 57 }, undefined],
};
export function readFields(source: string): { field: string; values: readonly unknown[] }[] {
  const block = /export interface InventoryUnitRead [^{]*\{([\s\S]*?)\n\}/.exec(UNIT_READ)?.[1];
  if (!block) throw new Error("InventoryUnitRead not found in inventory-data.ts");
  const known = new Set(fieldsOf(source, "Unit").map((f) => f.field));
  return [...block.matchAll(/^ {2}(\w+)\??: /gm)]
    .map((m) => m[1]!)
    .filter((field) => !known.has(field))
    .map((field) => {
      const values = READ_VALUES[field];
      if (!values) throw new Error(`no values for InventoryUnitRead.${field}`);
      return { field, values };
    });
}

/** The fields that must never reach a customer: all of them but the public inputs. */
export function internalFields(source: string, entity: Entity) {
  return fieldsOf(source, entity).filter((f) => !PUBLIC_INPUTS[entity].includes(f.field));
}

/** Values as people write them, for the texts the path reads anyway: a leak may wait for something that looks like one. */
const AS_WRITTEN: Readonly<Record<string, readonly string[]>> = {
  unitNumber: ["S1.02-1508", "0703"],
  legalStatus: ["Sổ hồng", "Sổ đỏ", "Hợp đồng mua bán"],
};

/**
 * The values a field is given, all of its own type, at least two: every choice of a union, both booleans, and no value
 * when the field is optional. Numbers, and the numbers texts start with, lie in different floor bands, so a rule that
 * only lets a band out still moves; the last number is above any asking price, so a comparison with the price moves too.
 * A type not known here is an error: a field is never skipped.
 */
export function valuesOf(
  source: string,
  entity: Entity,
  { field, type, optional }: Field,
): unknown[] {
  const none = optional ? [undefined] : [];
  if (type === "string")
    return [`3-CANH-${field}-A`, `57-CANH-${field}-B`, ...(AS_WRITTEN[field] ?? []), ...none];
  if (type === "date") return ["1987-03-14T04:05:06.000Z", "2031-11-25T04:05:06.000Z", ...none];
  if (type === "number") return [3, 57, 9_000_000_000_000, ...none];
  if (type === "boolean") return [true, false, ...none];
  if (type.startsWith("Record<string, unknown>"))
    return [{ a: "[Tên]" }, { a: "0900 000 001" }, ...none];
  const union = /^\w+$/.test(type) && new RegExp(`export type ${type} = ([^;]+);`).exec(source);
  const choices = union ? [...union[1]!.matchAll(/"([^"]+)"/g)].map((m) => m[1]!) : [];
  if (choices.length < 2) throw new Error(`no two values for ${entity}.${field}`);
  return [...choices, ...none];
}

export interface Base {
  name: "full" | "empty" | "own" | "pending" | "new";
  listing: Values;
  unit: Values;
  /** The listing has no catalog unit yet: `unit` is not linked, and the rule gets none. */
  pending?: true;
}
type Unnamed = Omit<Base, "name">;

/** What a listing needs to go to a customer at all (notSendableWhy). */
const SENDABLE = {
  id: "can-1",
  standardStatus: "Active",
  unitNumber: "[Mã]",
  legalStatus: "[Sổ]",
  occupantType: "Owner",
  buildingName: "[Toà A]",
  listPrice: 3_200_000_000,
};

/** Every internal field of an entity filled with its first value. */
const filled = (source: string, entity: Entity): Values =>
  Object.fromEntries(
    internalFields(source, entity).map((f) => [f.field, valuesOf(source, entity, f)[0]]),
  );

/**
 * Five units to change fields on. The full one has every public value, the five attributes from the catalog, and every
 * internal field filled. The empty one has no public value but the two a sendable unit must have, and no internal field
 * it can do without, so a fallback («no area, take the lot size») runs. The own one is the full one with the listing's
 * own values of the five, so where each came from is read (`effectiveAttributes` asks only when an own value is there). The pending one is the own one with no catalog unit,
 * and the new one has neither a catalog unit nor any figure of its own.
 */
export function bases(
  source: string,
): [full: Base, empty: Base, own: Base, pending: Base, fresh: Base] {
  const full: Base = {
    name: "full",
    listing: {
      ...filled(source, "Listing"),
      ...SENDABLE,
      subdivisionName: "[Dự án B]",
      furnished: "Partially",
    },
    unit: {
      ...filled(source, "Unit"),
      ...Object.fromEntries(readFields(source).map((f) => [f.field, f.values[0]])),
      upi: "upi-1",
      livingArea: 68.5,
      bedroomsTotal: 2,
      directionFaces: "Đông Nam",
      propertySubType: "Condominium",
      floor: "15A",
    },
  };
  const own = {
    livingArea: 72.5,
    bedroomsTotal: 3,
    directionFaces: "Tây Bắc",
    propertySubType: "Townhouse",
    floor: "8",
  };
  return [
    full,
    { name: "empty", listing: { ...SENDABLE }, unit: { upi: "upi-1" } },
    { name: "own", listing: { ...full.listing, ...own }, unit: full.unit },
    { name: "pending", listing: { ...full.listing, ...own }, unit: full.unit, pending: true },
    { name: "new", listing: { ...SENDABLE }, unit: { upi: "upi-1" }, pending: true },
  ];
}

/** Public values a condition is likely to turn on, beside those of `bases`: a studio, a rent, a price in each range. */
const PUBLIC_TRIES: readonly (readonly [string, unknown])[] = [
  ["bedroomsTotal", 0],
  ["listPrice", 18_000_000],
  ["listPrice", 7_000_000_000],
  ["listPrice", 45_000_000_000],
];

/**
 * The bases in every mix of sub type and furnishing, and at each of `PUBLIC_TRIES`: a value the path may read can still
 * go to the wrong place on one kind of unit only. The catalog's five are set where the base takes them from.
 */
export function wideBases(source: string): Base[] {
  const of = (entity: Entity, field: string) =>
    valuesOf(
      source,
      entity,
      fieldsOf(source, entity).find((f) => f.field === field)!,
    );
  const put = (base: Base, field: string, value: unknown) =>
    withField(
      base,
      PUBLIC_INPUTS.Unit.includes(field) && base.listing[field] === undefined ? "Unit" : "Listing",
      field,
      value,
    );
  return bases(source).flatMap((base) => [
    base,
    ...of("Listing", "propertySubType").flatMap((kind) =>
      of("Listing", "furnished").map((furnished) =>
        put(put(base, "propertySubType", kind), "furnished", furnished),
      ),
    ),
    ...PUBLIC_TRIES.map(([field, value]) => put(base, field, value)),
  ]);
}

/** Lists of units sent together, made around the one unit measured. */
type Lists = (one: Unnamed) => readonly (readonly Unnamed[])[];
/** A second unit of the same company, never changed: what is sent together must not depend on what is internal. */
const OTHER_UNIT: Unnamed = {
  listing: {
    ...SENDABLE,
    id: "can-2",
    unitNumber: "[Mã khác]",
    buildingName: "[Toà E]",
    closePrice: 2_900_000_000,
  },
  unit: { upi: "upi-2", livingArea: 54, streetNumber: "[Số khác]", floor: "12" },
};
export const ALONE: Lists = (one) => [[one]];
/** The one unit alone, first of two, and second of two. */
const listsWith: Lists = (one) => [[one], [one, OTHER_UNIT], [OTHER_UNIT, one]];

/** The company's inventory holding these units, each link following the two ids, with every other part of it filled. */
function inventoryOf(units: readonly Unnamed[]): InventoryData {
  const linked = units.filter((u) => !u.pending);
  return {
    current: units.map((u) => u.listing),
    earlier: units.map((u) => ({
      ...u.listing,
      id: `cu-${u.listing.id}`,
      standardStatus: "Closed",
    })),
    listingUnits: linked.map((u) => ({ listingId: u.listing.id, upi: u.unit.upi })),
    units: linked.map((u) => u.unit),
    waiting: Object.fromEntries(units.map((u) => [u.unit.upi, { projectName: "[Dự án chờ]" }])),
    keepers: Object.fromEntries(
      units.map((u) => [u.listing.id, { kind: "other", name: "[Tên] 0900 000 001" }]),
    ),
  } as unknown as InventoryData;
}

/** The grid row of the unit, for the case that shows the rows are rebuilt from the changed unit. */
export const rowOf = (doors: Doors, base: Unnamed) => doors.rowsOf(inventoryOf([base]))[0]!;

const GREETING = "[Lời chào]";

/** What the copy layers give for a list of units; the last one with the greeting and with an empty one. */
function walk(doors: Doors, units: readonly Unnamed[], key: string): Record<string, string> {
  const inventory = inventoryOf(units);
  const catalog = doors.catalogAttributesOf(inventory);
  const copies = doors.customerCopies(inventory.current, PUBLIC_UNIT_WORDS, catalog);
  const sent = doors.inventorySendInput(inventory.current, doors.rowsOf(inventory), catalog);
  const panels = units.map((u) => sent.units[u.listing.id as string]);
  const texts = panels.map((p) => p?.copyText);
  if (copies.length !== units.length || copies.some((c) => !c.copyText) || texts.some((t) => !t))
    throw new Error(`no copy was built for ${key}`);
  const all = (greeting: string) =>
    doors.copyAllText(greeting, texts as string[], panels as SentUnit[]);
  return {
    copy: copies.map((c) => c.copyText).join("\n\n"),
    page: texts.join("\n\n"),
    "copy-all": all(GREETING),
    "no greeting": all(""),
  };
}

/**
 * The message of a list of units as the door that sends it builds it (readUnitsNow in src/modules/messaging/send-units.ts): each unit
 * goes to the copy door alone, with its own catalog values. That the real door does the same is asked on Postgres
 * (tests/db/gui-can-zalo-dau-rieng.db.test.ts).
 */
function messageOf(doors: Doors, units: readonly Unnamed[], key: string, words: string): string {
  if (!doors.unitsMessage) throw new Error("the Zalo layer needs unitsMessage");
  const inventory = inventoryOf(units);
  const catalog = doors.catalogAttributesOf(inventory);
  const texts = inventory.current.map((listing) => {
    const own = catalog[listing.id];
    const [copy] = doors.customerCopies(
      [listing],
      PUBLIC_UNIT_WORDS,
      own ? { [listing.id]: own } : {},
    );
    if (!copy?.copyText) throw new Error(`no copy was built for ${key}`);
    return copy.copyText;
  });
  return doors.unitsMessage(words, texts);
}

/**
 * What each layer gives for one unit, built from nothing each time. The copy layers walk the inventory page's own path:
 * rows, the catalog's values, the copy door, the panel's units, «Chép tất cả».
 */
export function outputs(
  doors: Doors,
  base: Unnamed,
  layers: readonly Layer[],
  key = "the unit",
): Partial<Record<Layer, string>> {
  const out: Partial<Record<Layer, string>> = {};
  if (layers.some((l) => DATA_LAYERS.includes(l))) {
    const data = doors.publicUnit(
      base.listing as unknown as Listing,
      base.pending ? undefined : (base.unit as unknown as Unit),
    );
    out.data = JSON.stringify(data);
    out.text = doors.publicUnitText(data, PUBLIC_UNIT_WORDS);
  }
  if (layers.some((l) => COPY_LAYERS.includes(l))) Object.assign(out, walk(doors, [base], key));
  if (layers.includes("zalo")) out.zalo = messageOf(doors, [base], key, GREETING);
  return Object.fromEntries(layers.map((l) => [l, out[l]]));
}

/** The same, for comparing: the copy layers for the unit alone, before another one and after it, and with no greeting. */
function outputsInLists(
  doors: Doors,
  base: Unnamed,
  layers: readonly Layer[],
  key: string,
  lists: Lists,
): Partial<Record<Layer, string>> {
  const out = layers.some((l) => DATA_LAYERS.includes(l))
    ? outputs(doors, base, DATA_LAYERS, key)
    : {};
  if (layers.some((l) => COPY_LAYERS.includes(l))) {
    const walks = lists(base).map((units) => walk(doors, units, key));
    out.copy = walks.map((w) => w.copy).join("\n--\n");
    out.page = walks.map((w) => w.page).join("\n--\n");
    out["copy-all"] = walks.flatMap((w) => [w["copy-all"], w["no greeting"]]).join("\n--\n");
  }
  if (layers.includes("zalo"))
    out.zalo = lists(base)
      .flatMap((units) => [GREETING, ""].map((words) => messageOf(doors, units, key, words)))
      .join("\n--\n");
  return out;
}

/** The same unit again under other ids and another code: its neighbour in the same building, at the same price. */
const twin = (one: Unnamed, n: number): Unnamed => ({
  ...one,
  listing: { ...one.listing, id: `can-1${n}`, unitNumber: `[Mã ${n}]` },
  unit: { ...one.unit, upi: `upi-1${n}` },
});
/** A unit in a deal: it may be among the listings a door gets, and gives no copy. */
const IN_A_DEAL: Unnamed = {
  listing: { ...OTHER_UNIT.listing, id: "can-3", standardStatus: "Pending" },
  unit: { ...OTHER_UNIT.unit, upi: "upi-3" },
};
/** The lists of `listsWith`, the unit last and first of three alike, and beside a unit that may not go. */
const longLists: Lists = (one) => [
  ...listsWith(one),
  [twin(one, 1), twin(one, 2), one],
  [one, twin(one, 1), twin(one, 2)],
  [IN_A_DEAL, one],
  [one, IN_A_DEAL],
];

/** Each layer that gives a copy of a unit that may not go: one with another status, or without what it must have. */
export function refusedCopies(
  doors: Doors,
  source: string,
  on: readonly Base[] = wideBases(source),
): string[] {
  const status = fieldsOf(source, "Listing").find((f) => f.field === "standardStatus")!;
  const bad = [
    ...valuesOf(source, "Listing", status)
      .filter((v) => v !== "Active")
      .map((v) => ["standardStatus", v] as const),
    ...READY_CONDITIONS.map((f) => [f, undefined] as const),
  ];
  const found = new Set<string>();
  for (const [field, value] of bad)
    for (const good of on) {
      const base = withField(good, "Listing", field, value);
      const say = (layer: Layer) =>
        found.add(`a unit that may not go has a copy: ${layer} ${field} ${String(value)}`);
      for (const units of listsWith(base)) {
        const inventory = inventoryOf(units);
        const catalog = doors.catalogAttributesOf(inventory);
        const copies = doors.customerCopies(inventory.current, PUBLIC_UNIT_WORDS, catalog);
        if (copies.some((c) => c.id === base.listing.id)) say("copy");
        const sent = doors.inventorySendInput(inventory.current, doors.rowsOf(inventory), catalog);
        if (sent.units[base.listing.id as string]?.copyText !== undefined) say("page");
      }
    }
  return [...found];
}

/**
 * What a customer may get of one unit, written by hand from the public inputs and nothing else: the public data, and
 * the four lines of row 16a. It calls none of the path's own code; only the number formats and the label words are shared.
 */
export function approved({ listing: l, unit, pending }: Unnamed): {
  data: Record<string, unknown>;
  text: string;
} {
  const u = pending ? {} : unit;
  const w = PUBLIC_UNIT_WORDS;
  const five = (field: string) => l[field] ?? u[field] ?? null;
  const supplied = l.propertySubTypeSource === "Supplemented" && u.propertySubType;
  const kind = (supplied || five("propertySubType")) as keyof typeof w.subType | null;
  const bedrooms = five("bedroomsTotal") as number | null;
  const area = five("livingArea") as number | null;
  const direction = five("directionFaces") as string | null;
  const furnished = (l.furnished ?? null) as keyof typeof w.furnished | null;
  const level = Number.parseInt(String(five("floor") ?? ""), 10);
  const floorBand = !(level > 0) ? null : level <= 10 ? "low" : level <= 20 ? "middle" : "high";
  const building = l.buildingName ?? null;
  const project = l.subdivisionName ?? null;
  const price = l.listPrice as number;
  const said = [
    [
      kind && w.subType[kind],
      bedrooms !== null && `${formatCount(bedrooms)} ${w.bedrooms}`,
      area !== null && formatArea(area),
    ],
    [building && `${w.building} ${String(building)}`, project && `${w.project} ${String(project)}`],
    [
      direction && `${w.direction} ${direction}`,
      furnished && w.furnished[furnished],
      floorBand && w.band[floorBand],
    ],
    [`${w.price} ${formatMoney(price)}`],
  ];
  return {
    data: {
      propertySubType: kind,
      bedrooms,
      building,
      project,
      livingArea: area,
      directionFaces: direction,
      furnished,
      floorBand,
      price,
    },
    text: said
      .map((parts) => parts.filter(Boolean).join(" · "))
      .filter(Boolean)
      .join("\n"),
  };
}

/**
 * The units the approved text is held against: the wide bases, and each base with no building, with every floor from 0
 * to 60 and those that are no plain number, and with own values that are the catalog's own.
 */
function textBases(source: string): Base[] {
  const floors = [...Array.from({ length: 61 }, (_, n) => String(n)), "12A", "99", "B1", "G"];
  return [
    ...wideBases(source),
    ...bases(source).flatMap((base) => [
      withField(base, "Listing", "buildingName", undefined),
      ...floors.flatMap((floor) => [
        withField(base, "Listing", "floor", floor),
        withField(withField(base, "Listing", "floor", undefined), "Unit", "floor", floor),
      ]),
      ...[PUBLIC_INPUTS.Unit, ...PUBLIC_INPUTS.Unit.map((f) => [f])].map((same) =>
        same.reduce((b, f) => withField(b, "Listing", f, base.unit[f]), base),
      ),
    ]),
  ];
}

/** Every value but the ids replaced by a word of its own: shown to the customer, it is not in the approved text. */
const marked = <T extends object>(of: T, keep: readonly string[]): T =>
  Object.fromEntries(
    Object.entries(of).map(([k, v]) => [k, keep.includes(k) ? v : `[Ô ${k}]`]),
  ) as T;

/**
 * Each layer whose customer text is not the approved one, letter for letter, with the first unit it was seen on. The
 * grid rows, for sale and for lease, and the panel's units go in as they are and with every value marked: a door may use them for the
 * staff's own list, so nothing put into them earlier may come out here.
 */
export function wrongTexts(
  doors: Doors,
  source: string,
  on: readonly Base[] = textBases(source),
): string[] {
  const found = new Map<Layer, string>();
  for (const base of on) {
    const hold = (layer: Layer, got: unknown, want: unknown) => {
      if (got !== want && !found.has(layer))
        found.set(layer, `not the approved text: ${layer}, first on the ${base.name} unit`);
    };
    const one = outputs(doors, base, DATA_LAYERS);
    const want = approved(base);
    hold("data", one.data, JSON.stringify(want.data));
    hold("text", one.text, want.text);
    for (const units of longLists(base)) {
      const inventory = inventoryOf(units);
      const go = units.filter((u) => u !== IN_A_DEAL);
      const texts = go.map((u) => approved(u).text);
      const catalog = doors.catalogAttributesOf(inventory);
      const copies = doors.customerCopies(inventory.current, PUBLIC_UNIT_WORDS, catalog);
      hold("copy", JSON.stringify(copies.map((c) => c.copyText)), JSON.stringify(texts));
      const rows = doors.rowsOf(inventory);
      const as = (transaction: "sale" | "lease") => rows.map((r) => ({ ...r, transaction }));
      for (const given of [as("sale"), as("lease"), rows.map((r) => marked(r, ["id"]))]) {
        const { units: sent } = doors.inventorySendInput(inventory.current, given, catalog);
        const panels = go.map((u) => sent[u.listing.id as string]!);
        hold("page", JSON.stringify(panels.map((p) => p.copyText)), JSON.stringify(texts));
        const list = texts.map((t, i) => `${i + 1}. ${t}`).join("\n\n");
        for (const p of [panels, panels.map((x) => marked(x, []))]) {
          hold("copy-all", doors.copyAllText(GREETING, texts, p), `${GREETING}\n\n${list}`);
          hold("copy-all", doors.copyAllText("", texts, p), list);
        }
      }
    }
  }
  return [...found.values()];
}

/** The units whose message is not the person's words and the approved text of each unit under its number, letter for letter. */
export function wrongMessages(
  doors: Doors,
  source: string,
  on: readonly Base[] = textBases(source),
): string[] {
  const found = new Set<string>();
  for (const base of on)
    for (const units of longLists(base).map((all) => all.filter((u) => u !== IN_A_DEAL)))
      for (const words of [GREETING, ""]) {
        const want = [words, ...units.map((u, i) => `${i + 1}. ${approved(u).text}`)];
        if (messageOf(doors, units, base.name, words) !== want.filter(Boolean).join("\n\n"))
          found.add(`not the approved text: zalo, on the ${base.name} unit`);
      }
  return [...found];
}

/** The base with one field of one entity set. */
export const withField = (base: Base, entity: Entity, field: string, value: unknown): Base =>
  entity === "Listing"
    ? { ...base, listing: { ...base.listing, [field]: value } }
    : { ...base, unit: { ...base.unit, [field]: value } };

/** The unit whose text a source of the kind may give at most: the kind it chooses, written by a person. */
function asChosen(base: Base): Base {
  const typed = withField(base, "Listing", "propertySubTypeSource", "Typed");
  const kind = approved(base).data.propertySubType;
  return kind === approved(typed).data.propertySubType
    ? typed
    : withField(typed, "Listing", "propertySubType", kind);
}

/** Two floors of each band, and two with no number so no band: the floor itself is internal, only its band is public. */
export const SAME_BAND = {
  low: ["7A", "9"],
  middle: ["15A", "16"],
  high: ["28", "45B"],
  none: ["G", "PH"],
} as const;
const FLOOR_PAIRS = Object.values(SAME_BAND);

/**
 * Changes every internal field, one at a time, on each base, and names each that moved a layer. `compared` lists the
 * fields changed. Measured with them and not in that list: the raw floor, by two floors of each band, and the catalog's
 * five on a unit whose listing has its own. `CHOOSES_THE_KIND` is held, value by value, against the same unit with the
 * kind it chooses. On the wide bases when none are given.
 */
export function leaks(
  doors: Doors,
  source: string,
  layers: readonly Layer[],
  on: readonly Base[] = wideBases(source),
  lists: Lists = listsWith,
): { found: string[]; compared: string[] } {
  const compared: string[] = [];
  const changes: {
    entity: Entity;
    field: string;
    key?: string;
    values: readonly unknown[];
    behindOwn?: true;
  }[] = [];
  const copies = layers.some((l) => !DATA_LAYERS.includes(l));
  for (const entity of ["Listing", "Unit"] as const) {
    for (const f of internalFields(source, entity)) {
      const key = `${entity}.${f.field}`;
      if (copies && key === NOT_IN_COPY_LAYERS) continue;
      // A listing without one of these has no copy to compare; the data layers measure it with no value.
      const needed = copies && NEEDED_FOR_A_COPY.includes(key);
      const values = valuesOf(source, entity, f).filter((v) => !needed || v !== undefined);
      changes.push({ entity, field: f.field, values });
      compared.push(key);
    }
    for (const pair of FLOOR_PAIRS) changes.push({ entity, field: "floor", values: pair });
  }
  for (const { field, values } of readFields(source)) {
    changes.push({ entity: "Unit", field, key: `UnitRead.${field}`, values });
    compared.push(`UnitRead.${field}`);
  }
  // The catalog's five are public only while they stand in; behind the listing's own value they are internal.
  for (const f of fieldsOf(source, "Unit"))
    if (PUBLIC_INPUTS.Unit.includes(f.field))
      changes.push({
        entity: "Unit",
        field: f.field,
        values: valuesOf(source, "Unit", f),
        behindOwn: true,
      });
  const found = new Set<string>();
  for (const { entity, field, key = `${entity}.${field}`, values, behindOwn } of changes)
    for (const base of on) {
      if (entity === "Unit" && base.pending) continue;
      if (behindOwn && base.listing[field] === undefined) continue;
      const give = (one: Base) => outputsInLists(doors, one, layers, key, lists);
      const units = values.map((v) => withField(base, entity, field, v));
      const given = units.map(give);
      const want = key === CHOOSES_THE_KIND ? units.map((u) => give(asChosen(u))) : [];
      for (const layer of layers)
        if (given.some((one, i) => one[layer] !== (want[i] ?? given[0]!)[layer]))
          found.add(`internal field reached the customer: ${layer} ${key}`);
    }
  return { found: [...found], compared };
}

// ---- What the path reads. A leak that needs a value nobody tried moves nothing above, but it has to read the field. ----

export type Door = "rule" | "catalog" | "copy" | "page" | "copy-all";
type Reads = Map<string, number>;

/**
 * `target` with every read of a field counted under `name(field)`, however it is read: by name, by a spread, or
 * only asked whether it is there. A list of the field names counts as reading `*`.
 */
function watched<T extends object>(target: T, reads: Reads, name: (field: string) => string): T {
  const saw = (field: string | symbol) => {
    if (typeof field === "string") reads.set(name(field), (reads.get(name(field)) ?? 0) + 1);
  };
  return new Proxy(target, {
    get: (t, field) => (saw(field), Reflect.get(t, field)),
    has: (t, field) => (saw(field), Reflect.has(t, field)),
    getOwnPropertyDescriptor: (t, field) => (
      saw(field),
      Reflect.getOwnPropertyDescriptor(t, field)
    ),
    ownKeys: (t) => (saw("*"), Reflect.ownKeys(t)),
  });
}

/** The five attributes a listing may have its own value of, and where it keeps the source of each. */
const FIVE = PUBLIC_INPUTS.Unit;

/** Read as often as a door likes: ids that only join rows, and the public inputs that come from one place only. */
const FREE = new Set([
  "Listing.id",
  "Unit.upi",
  "row id",
  ...PUBLIC_INPUTS.Listing.filter((f) => !FIVE.includes(f)).map((f) => `Listing.${f}`),
]);

/**
 * How often each door may read a field for one unit, written by hand. It is never counted by running the product's own
 * helpers: a read added inside a helper would then raise its own allowance. A door must read exactly this often. One
 * read less is named as well, because it would leave room for a new one.
 */
function allowed(door: Door, base: Unnamed): Record<string, number> {
  const five = (prefix: string, n = 1) =>
    Object.fromEntries(FIVE.map((f) => [`${prefix}.${f}`, n]));
  const catalog = base.pending ? {} : five("Unit");
  const rule = {
    ...five("Listing"),
    ...Object.fromEntries(
      FIVE.filter((f) => base.listing[f] !== undefined).map((f) => [`Listing.${f}Source`, 1]),
    ),
    ...catalog,
  };
  /** The send rule: the status, and what a ready listing must have (the price is a public input). */
  const send = (n: number) => ({
    "Listing.standardStatus": n,
    "Listing.unitNumber": n,
    "Listing.legalStatus": n,
    "Listing.occupantType": n,
  });
  switch (door) {
    case "rule":
      return rule;
    case "catalog":
      return { "data.units": 1, "data.listingUnits": 1, ...catalog };
    case "copy":
      return { ...rule, ...send(1) };
    // The page asks the send rule itself, to say why a unit cannot go, and the copy door asks it again.
    case "page":
      return {
        ...rule,
        ...send(2),
        "row Listing.unitNumber": 1,
        "row Listing.buildingName": 1,
        "row transaction": 1,
      };
    case "copy-all":
      return {};
  }
}

/** Each base, and each base with one public input at another value, so a read behind a public value is reached too. */
export function variants(source: string, on: readonly Base[]): Base[] {
  const values = (entity: Entity, f: Field): readonly unknown[] =>
    f.field === "floor"
      ? [...FLOOR_PAIRS.map(([floor]) => floor), undefined]
      : [
          ...valuesOf(source, entity, f),
          ...PUBLIC_TRIES.filter(([field]) => field === f.field).map(([, value]) => value),
        ];
  return on.flatMap((base) => [
    base,
    ...(["Listing", "Unit"] as const).flatMap((entity) =>
      fieldsOf(source, entity)
        .filter((f) => PUBLIC_INPUTS[entity].includes(f.field))
        .flatMap((f) => values(entity, f).map((v) => withField(base, entity, f.field, v)))
        // Without a price a unit may not go at all.
        .filter(({ listing }) => listing.listPrice !== undefined),
    ),
  ]);
}

/**
 * Names each field a door reads more or less often than its line in `allowed` says, whatever the field's value: on each
 * base and public value, with the unit alone and at each place of the longer lists. The parts of the inventory a door is
 * given and the keys of a grid row are watched like fields, and what the catalog step hands on is passed on as it is.
 */
export function overReads(
  doors: Doors,
  source: string,
  on: readonly Base[] = [...variants(source, bases(source)), ...wideBases(source)],
): string[] {
  const found = new Set<string>();
  for (const base of on)
    for (const units of longLists(base)) {
      const at = units.indexOf(base);
      const id = base.listing.id as string;
      const check = (door: Door, run: (w: typeof watched, reads: Reads) => void) => {
        const reads: Reads = new Map();
        run(watched, reads);
        const may = allowed(door, base);
        for (const key of new Set([...reads.keys(), ...Object.keys(may)])) {
          if (FREE.has(key)) continue;
          const [n, most] = [reads.get(key) ?? 0, may[key] ?? 0];
          if (n > most) found.add(`internal field read on the way to the customer: ${door} ${key}`);
          if (n < most) found.add(`a read the table allows is no longer made: ${door} ${key}`);
        }
      };
      const L = (f: string) => `Listing.${f}`;
      const U = (f: string) => `Unit.${f}`;
      /** The list with the entry of the unit watched. */
      const only = <T extends object>(all: readonly T[], i: number, see: (one: T) => T): T[] =>
        all.map((x, k) => (k === i ? see(x) : x));

      if (units.length === 1)
        check("rule", (w, reads) =>
          doors.publicUnitText(
            doors.publicUnit(
              w(base.listing, reads, L) as unknown as Listing,
              base.pending ? undefined : (w(base.unit, reads, U) as unknown as Unit),
            ),
            PUBLIC_UNIT_WORDS,
          ),
        );
      const inventory = inventoryOf(units);
      const unitAt = inventory.units.indexOf(base.unit as never);
      check("catalog", (w, reads) =>
        doors.catalogAttributesOf(
          w(
            {
              ...inventory,
              current: only(inventory.current, at, (l) => w(l, reads, L)),
              units: only(inventory.units, unitAt, (u) => w(u, reads, U)),
            },
            reads,
            (f) => `data.${f}`,
          ),
        ),
      );
      const catalog = doors.catalogAttributesOf(inventory);
      const ids = new Set(units.map((u) => u.listing.id as string));
      for (const [key, value] of Object.entries(catalog)) {
        if (!ids.has(key)) found.add(`the catalog step hands on more than its units: ${key}`);
        else
          for (const field of Object.keys(value))
            if (!FIVE.includes(field))
              found.add(`the catalog step hands on more than the five: ${field}`);
      }
      const seen = (w: typeof watched, reads: Reads) => ({
        listings: only(inventory.current, at, (l) => w(l, reads, L)),
        catalog: catalog[id] ? { ...catalog, [id]: w(catalog[id], reads, U) } : catalog,
      });
      check("copy", (w, reads) => {
        const given = seen(w, reads);
        doors.customerCopies(given.listings, PUBLIC_UNIT_WORDS, given.catalog);
      });
      const rows = doors.rowsOf(inventory);
      check("page", (w, reads) => {
        const given = seen(w, reads);
        doors.inventorySendInput(
          given.listings,
          only(rows, at, (r) => w(r, reads, (f) => `row ${f}`)),
          given.catalog,
        );
      });
      const sent = doors.inventorySendInput(inventory.current, rows, catalog);
      const panels = units.map((u) => sent.units[u.listing.id as string]!);
      if (panels.some((p) => !p.copyText)) continue;
      for (const greeting of [GREETING, ""])
        check("copy-all", (w, reads) =>
          doors.copyAllText(
            greeting,
            panels.map((p) => p.copyText!),
            only(panels, at, (p) => w(p, reads, (f) => `panel ${f}`)),
          ),
        );
    }
  return [...found];
}

/** One way one field can show in what a customer gets: what a broken path would say of it, and where it is measured. */
export interface LeakCell {
  key: string;
  form: string;
  shows: (listing: Values, unit: Values | undefined) => unknown;
  layers: readonly Layer[];
}

/**
 * The table of ways: every internal field, as its value, as being there or not, as each single choice, and for a number
 * as above the asking price; the raw floor; and the catalog's five while the listing's own value stands before them.
 * A cell the type or the send rule makes impossible is not made: no «being there» for a required field, and in the copy
 * layers none for the status and none for what a ready listing needs.
 */
export function leakCells(source: string): LeakCell[] {
  const cells: LeakCell[] = [];
  const all: readonly Layer[] = [...DATA_LAYERS, ...COPY_LAYERS];
  const add = (entity: Entity, f: Field, when: (listing: Values) => boolean = () => true) => {
    const key = `${entity}.${f.field}`;
    const layers = key === NOT_IN_COPY_LAYERS ? DATA_LAYERS : all;
    const cell = (form: string, says: (v: unknown, l: Values) => unknown, on = layers) =>
      cells.push({
        key,
        form,
        layers: on,
        shows: (l, u) => (when(l) ? says((entity === "Listing" ? l : (u ?? {}))[f.field], l) : ""),
      });
    const values = valuesOf(source, entity, f);
    cell("value", (v) => JSON.stringify(v));
    if (f.optional)
      cell(
        "present",
        (v) => v !== undefined,
        NEEDED_FOR_A_COPY.includes(key) ? DATA_LAYERS : layers,
      );
    if (f.type === "number") cell("above the price", (v, l) => Number(v) > Number(l.listPrice));
    if (!["string", "date", "number"].includes(f.type) && !f.type.startsWith("Record"))
      for (const choice of values.filter((v) => v !== undefined))
        cell(`choice: ${String(choice)}`, (v) => v === choice);
  };
  for (const entity of ["Listing", "Unit"] as const)
    for (const f of internalFields(source, entity)) add(entity, f);
  for (const { field } of readFields(source)) {
    const key = `UnitRead.${field}`;
    cells.push(
      { key, form: "value", layers: all, shows: (_, u) => JSON.stringify(u?.[field]) },
      { key, form: "present", layers: all, shows: (_, u) => u?.[field] !== undefined },
    );
  }
  for (const f of fieldsOf(source, "Unit").filter((x) => PUBLIC_INPUTS.Unit.includes(x.field)))
    add("Unit", f, (listing) => listing[f.field] !== undefined);
  for (const entity of ["Listing", "Unit"] as const)
    for (const [band, pair] of Object.entries(SAME_BAND))
      cells.push({
        key: `${entity}.floor`,
        form: `raw floor: ${band}`,
        layers: all,
        shows: (l, u) =>
          (pair as readonly unknown[]).find((x) => x === (entity === "Listing" ? l : u)?.floor),
      });
  return cells;
}

/** The keys of the public data that its own list does not name. */
export function assertOnlyListed(unit: object, list: readonly string[]): void {
  for (const key of Object.keys(unit))
    if (!list.includes(key)) throw new Error(`public data carries a key outside the list: ${key}`);
}

// ---- Broken copies of the source: the measure must go red on them. ----

/** The files of the path, and how a copy reads its neighbours: another copy when that file is copied too. */
const COPIED = {
  "unit-attributes.ts": {
    from: "src/modules/listings/unit-attributes.ts",
    imports: [
      ['from "../catalog"', 'from "@/modules/catalog"'],
      ['from "./edit-rules"', 'from "@/modules/listings/edit-rules"'],
    ],
  },
  "pick.ts": {
    from: "src/modules/sharing/pick.ts",
    imports: [['from "./send"', 'from "@/modules/sharing/send"']],
  },
  "public-unit.ts": {
    from: "src/modules/sharing/public-unit.ts",
    imports: [
      ['from "@/modules/listings"', 'from "./unit-attributes.ts"'],
      ['from "./contact-check"', 'from "@/modules/sharing/contact-check"'],
    ],
  },
  "customer-copy.ts": {
    from: "src/modules/sharing/customer-copy.ts",
    imports: [
      ['from "./pick"', 'from "./pick.ts"'],
      ['from "./public-unit"', 'from "./public-unit.ts"'],
    ],
  },
  "catalog-attributes.ts": {
    from: "src/modules/listings/catalog-attributes.ts",
    imports: [
      ['from "./inventory-data"', 'from "@/modules/listings/inventory-data"'],
      ['from "./unit-attributes"', 'from "./unit-attributes.ts"'],
    ],
  },
  "inventory-view.ts": {
    from: "src/app/(app)/inventory-view.ts",
    imports: [
      [
        'export { catalogAttributesOf } from "@/modules/listings"',
        'export { catalogAttributesOf } from "./catalog-attributes.ts"',
      ],
    ],
  },
  "inventory-send-input.ts": {
    from: "src/app/(app)/inventory-send-input.ts",
    imports: [
      ['from "@/modules/sharing"', 'from "./sharing.ts"'],
      ['from "./public-unit-words"', 'from "@/app/(app)/public-unit-words"'],
    ],
  },
  "copy-text.ts": {
    from: "src/modules/sharing/ui/copy-text.ts",
    imports: [['from "../../../generated/labels"', 'from "@/generated/labels"']],
  },
  "units-message.ts": {
    from: "src/modules/sharing/units-message.ts",
    imports: [['from "./ui/copy-text"', 'from "./copy-text.ts"']],
  },
} as const satisfies Record<
  string,
  { from: string; imports: readonly (readonly [string, string])[] }
>;
export type CopiedFile = keyof typeof COPIED;
export type Edit = readonly [file: CopiedFile, find: string, put: string];

function replaceOnce(text: string, find: string, put: string, file: string): string {
  if (text.split(find).length !== 2 || find === put)
    throw new Error(`the edit changed nothing: ${file}: ${find}`);
  return text.replace(find, () => put);
}

/** The whole path copied into a temporary folder with `edits` made, its files reading each other. */
export async function brokenDoors(
  edits: readonly Edit[],
): Promise<Doors & { PUBLIC_UNIT_FIELDS: readonly string[] }> {
  const dir = tempDir("dt10-");
  // What the page imports from the sharing module, taken from the copies.
  writeFileSync(
    join(dir, "sharing.ts"),
    'export { customerCopies } from "./customer-copy.ts";\nexport { notSendableWhy } from "./pick.ts";\n',
  );
  for (const [file, { from, imports }] of Object.entries(COPIED)) {
    let text = read(from);
    for (const [, find, put] of edits.filter((e) => e[0] === file))
      text = replaceOnce(text, find, put, file);
    for (const [find, put] of imports) text = replaceOnce(text, find, put, file);
    writeFileSync(join(dir, file), text);
  }
  const load = (file: CopiedFile) => import(/* @vite-ignore */ join(dir, file));
  const [rule, copy, view, page, all, message] = await Promise.all([
    load("public-unit.ts"),
    load("customer-copy.ts"),
    load("inventory-view.ts"),
    load("inventory-send-input.ts"),
    load("copy-text.ts"),
    load("units-message.ts"),
  ]);
  return { ...rule, ...copy, ...view, ...page, ...all, ...message };
}
