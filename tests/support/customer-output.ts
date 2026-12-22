// Roadmap row DT-10 (_acceptance/do-dau-ra-trang-khach, PRODUCT-INVARIANTS SP-4): what a customer receives, measured by
// changing one internal field at a time. Everything the customer path builds is built again from the same unit for each
// value of that one field, no value among them; an output that moves carries the field. Comparing builds also catches a
// value that changed form on the way (a number written the Vietnamese way, a choice turned into its label) and one that
// only shows as being there, which a search for a canary string misses. A leak that waits for a value nobody tried moves
// nothing, so what the path reads is counted as well (`overReads`). The path is passed in as `doors`, so the real code and a broken copy of it go through one measure.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import type { InventorySendProps } from "@/modules/sharing/ui";
import { effectiveAttributes, READY_CONDITIONS, type InventoryData } from "@/modules/listings";
import { notSendableWhy } from "@/modules/sharing";
import type { Listing, Unit } from "@/generated/ontology";
import type * as SendInput from "@/app/(app)/inventory-send-input";
import type * as InventoryView from "@/app/(app)/inventory-view";
import type * as CustomerCopyDoor from "@/modules/sharing/customer-copy";
import type * as Rule from "@/modules/sharing/public-unit";
import { PUBLIC_UNIT_WORDS } from "@/app/(app)/public-unit-words";

import { tempDir } from "./temp-dir";

const ROOT = join(import.meta.dirname, "../..");
const read = (path: string) => readFileSync(join(ROOT, path), "utf8");

/** The generated types, as text: the list of fields comes from here when the test runs, so a new field is measured too. */
export const ONTOLOGY = read("src/generated/ontology.ts");

export type Entity = "Listing" | "Unit";
export type Layer = "data" | "text" | "copy" | "page" | "copy-all";
export const DATA_LAYERS: readonly Layer[] = ["data", "text"];
export const COPY_LAYERS: readonly Layer[] = ["copy", "page", "copy-all"];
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

/** What a listing must have before it may be sent: with no value here there is no copy. */
export const NEEDED_FOR_A_COPY: readonly string[] = READY_CONDITIONS.map((f) => `Listing.${f}`);

export interface Field {
  field: string;
  type: string;
  /** The entity may have no value here. */
  optional: boolean;
}

/** Every field of a generated interface with its type; a string the generator marks as a date reads as "date". */
export function fieldsOf(source: string, entity: Entity): Field[] {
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

/** The fields that must never reach a customer: all of them but the public inputs. */
export function internalFields(source: string, entity: Entity) {
  return fieldsOf(source, entity).filter((f) => !PUBLIC_INPUTS[entity].includes(f.field));
}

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
  if (type === "string") return [`3-CANH-${field}-A`, `57-CANH-${field}-B`, ...none];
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
  name: "full" | "empty" | "own";
  listing: Values;
  unit: Values;
}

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
 * Three units to change fields on. The full one has every public value, the five attributes from the catalog, and every
 * internal field filled. The empty one has no public value but the two a sendable unit must have, and no internal field
 * it can do without, so a fallback («no area, take the lot size») runs. The own one is the full one with the listing's
 * own values of the five, so where each came from is read (`effectiveAttributes` asks only when an own value is there).
 */
export function bases(source: string): [full: Base, empty: Base, own: Base] {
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
  ];
}

/** The company's inventory holding this one unit, its link following the two ids. */
function inventoryOf(listing: Values, unit: Values): InventoryData {
  return {
    current: [listing],
    earlier: [],
    listingUnits: [{ listingId: listing.id, upi: unit.upi }],
    units: [unit],
    keepers: {},
  } as unknown as InventoryData;
}

/** The grid row of the unit, for the case that shows the rows are rebuilt from the changed unit. */
export const rowOf = (doors: Doors, { listing, unit }: Pick<Base, "listing" | "unit">) =>
  doors.rowsOf(inventoryOf(listing, unit))[0]!;

const GREETING = "[Lời chào]";

/**
 * What each layer gives for one unit, built from nothing each time. The copy layers walk the inventory page's own path:
 * rows, the catalog's values, the copy door, the panel's units, «Chép tất cả».
 */
export function outputs(
  doors: Doors,
  { listing, unit }: Pick<Base, "listing" | "unit">,
  layers: readonly Layer[],
  key = "the unit",
): Partial<Record<Layer, string>> {
  const out: Partial<Record<Layer, string>> = {};
  if (layers.some((l) => DATA_LAYERS.includes(l))) {
    const data = doors.publicUnit(listing as unknown as Listing, unit as unknown as Unit);
    out.data = JSON.stringify(data);
    out.text = doors.publicUnitText(data, PUBLIC_UNIT_WORDS);
  }
  if (layers.some((l) => COPY_LAYERS.includes(l))) {
    const inventory = inventoryOf(listing, unit);
    const catalog = doors.catalogAttributesOf(inventory);
    const copy = doors.customerCopies(inventory.current, PUBLIC_UNIT_WORDS, catalog)[0]?.copyText;
    const sent = doors.inventorySendInput(inventory.current, doors.rowsOf(inventory), catalog);
    const panel = sent.units[listing.id as string];
    if (!copy || !panel?.copyText) throw new Error(`no copy was built for ${key}`);
    out.copy = copy;
    out.page = panel.copyText;
    out["copy-all"] = doors.copyAllText(GREETING, [panel.copyText], [panel]);
  }
  return Object.fromEntries(layers.map((l) => [l, out[l]]));
}

/** The base with one field of one entity set. */
export const withField = (base: Base, entity: Entity, field: string, value: unknown): Base =>
  entity === "Listing"
    ? { ...base, listing: { ...base.listing, [field]: value } }
    : { ...base, unit: { ...base.unit, [field]: value } };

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
 * five on a unit whose listing has its own.
 */
export function leaks(
  doors: Doors,
  source: string,
  layers: readonly Layer[],
  on: readonly Base[] = bases(source),
): { found: string[]; compared: string[] } {
  const compared: string[] = [];
  const changes: {
    entity: Entity;
    field: string;
    values: readonly unknown[];
    behindOwn?: true;
  }[] = [];
  const copies = layers.some((l) => COPY_LAYERS.includes(l));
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
  for (const { entity, field, values, behindOwn } of changes)
    for (const base of on) {
      if (behindOwn && base.listing[field] === undefined) continue;
      const key = `${entity}.${field}`;
      const [first, ...rest] = values.map((v) =>
        outputs(doors, withField(base, entity, field, v), layers, key),
      );
      for (const layer of layers)
        if (rest.some((other) => other[layer] !== first![layer]))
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

/** Read freely: ids that only join rows, and the public inputs but the floor, of which only the band is public. */
const FREE = new Set([
  "Listing.id",
  "Unit.upi",
  "id",
  ...(["Listing", "Unit"] as const).flatMap((e) =>
    PUBLIC_INPUTS[e].filter((f) => f !== "floor").map((f) => `${e}.${f}`),
  ),
]);

/** Each base, and each base with one public input at another value, so a read behind a public value is reached too. */
function variants(source: string, on: readonly Base[]): Base[] {
  const values = (entity: Entity, f: Field): readonly unknown[] =>
    f.field === "floor"
      ? [...FLOOR_PAIRS.map(([floor]) => floor), undefined]
      : valuesOf(source, entity, f);
  return on.flatMap((base) => [
    base,
    ...(["Listing", "Unit"] as const).flatMap((entity) =>
      fieldsOf(source, entity)
        .filter((f) => PUBLIC_INPUTS[entity].includes(f.field))
        .flatMap((f) => values(entity, f).map((v) => withField(base, entity, f.field, v))),
    ),
  ]);
}

/**
 * Names each internal field a door reads more often than its work needs. What it needs is counted by running that work
 * alone on the same unit: the rule needs the listing's effective attributes; the copy door needs the send rule once and
 * the redaction rule once; the page needs the send rule and the copy door, and the unit's code and transaction from the
 * grid row; «Chép tất cả» needs the texts only. So a field read behind any condition is named, whatever its value.
 */
export function overReads(
  doors: Doors,
  source: string,
  on: readonly Base[] = bases(source),
): string[] {
  const found = new Set<string>();
  const count = (
    run: (w: <T extends object>(o: T, name: (f: string) => string) => T) => void,
  ): Reads => {
    const reads: Reads = new Map();
    run((o, name) => watched(o, reads, name));
    return reads;
  };
  const check = (door: Door, reads: Reads, need: Reads) => {
    for (const [key, n] of reads)
      if (!FREE.has(key) && n > (need.get(key) ?? 0))
        found.add(`internal field read on the way to the customer: ${door} ${key}`);
  };
  const L = (f: string) => `Listing.${f}`;
  const U = (f: string) => `Unit.${f}`;
  for (const base of variants(source, on)) {
    const listing = base.listing as unknown as Listing;
    const unit = base.unit as unknown as Unit;
    const id = listing.id;
    check(
      "rule",
      count((w) =>
        doors.publicUnitText(doors.publicUnit(w(listing, L), w(unit, U)), PUBLIC_UNIT_WORDS),
      ),
      count((w) => effectiveAttributes(w(listing, L), w(unit, U))),
    );
    const inventory = inventoryOf(base.listing, base.unit);
    check(
      "catalog",
      count((w) =>
        doors.catalogAttributesOf({
          ...inventory,
          current: [w(listing, L)],
          units: [w(unit, U)],
        } as unknown as InventoryData),
      ),
      new Map([["Unit.floor", 1]]),
    );
    if (notSendableWhy(listing) !== null) continue;
    const catalog = doors.catalogAttributesOf(inventory)[id]!;
    check(
      "copy",
      count((w) =>
        doors.customerCopies([w(listing, L)], PUBLIC_UNIT_WORDS, { [id]: w(catalog, U) }),
      ),
      count((w) => {
        const l = w(listing, L);
        notSendableWhy(l);
        doors.publicUnit(l, w(catalog, U));
      }),
    );
    const row = doors.rowsOf(inventory)[0]!;
    const needed = count((w) => {
      const l = w(listing, L);
      notSendableWhy(l);
      doors.customerCopies([l], PUBLIC_UNIT_WORDS, { [id]: w(catalog, U) });
      const r = w(row, (f) => f);
      void [r["Listing.unitNumber"], r.transaction];
    });
    check(
      "page",
      count((w) =>
        doors.inventorySendInput([w(listing, L)], [w(row, (f) => f)], { [id]: w(catalog, U) }),
      ),
      needed,
    );
    const panel = doors.inventorySendInput([listing], [row], { [id]: catalog }).units[id]!;
    const shown: Record<string, string> = {
      code: "Listing.unitNumber",
      building: "Listing.buildingName",
    };
    check(
      "copy-all",
      count((w) =>
        doors.copyAllText(GREETING, [panel.copyText!], [w(panel, (f) => shown[f] ?? f)]),
      ),
      new Map(),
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
  "public-unit.ts": { from: "src/modules/sharing/public-unit.ts", imports: [] },
  "customer-copy.ts": {
    from: "src/modules/sharing/customer-copy.ts",
    imports: [
      ['from "./pick"', 'from "@/modules/sharing/pick"'],
      ['from "./public-unit"', 'from "./public-unit.ts"'],
    ],
  },
  "inventory-view.ts": { from: "src/app/(app)/inventory-view.ts", imports: [] },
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
    'export { customerCopies } from "./customer-copy.ts";\nexport { notSendableWhy } from "@/modules/sharing/pick";\n',
  );
  for (const [file, { from, imports }] of Object.entries(COPIED)) {
    let text = read(from);
    for (const [, find, put] of edits.filter((e) => e[0] === file))
      text = replaceOnce(text, find, put, file);
    for (const [find, put] of imports) text = replaceOnce(text, find, put, file);
    writeFileSync(join(dir, file), text);
  }
  const load = (file: CopiedFile) => import(/* @vite-ignore */ join(dir, file));
  const [rule, copy, view, page, all] = await Promise.all([
    load("public-unit.ts"),
    load("customer-copy.ts"),
    load("inventory-view.ts"),
    load("inventory-send-input.ts"),
    load("copy-text.ts"),
  ]);
  return { ...rule, ...copy, ...view, ...page, ...all };
}
