// Row NT-G: the public catalog file of one low-rise project (db/danh-muc/<project>.json) read into the shape that
// load-sql.ts writes. Pure: no database, no clock, no randomness — the caller gives the key mint and the time the codes
// were first seen (rule prefixed-keys: a key is minted once, never derived from content; the load command keeps the key a
// unit already has by its UPI, so a second load adds nothing). A file with any fault is refused whole, every fault
// named by its path and reason, so the load command refuses it before it connects. Nothing about people is in the
// file shape, and any key outside it is refused.
//
// Shape: { project: { slug, name }, complexes?: [{ slug, name }],
//          rows: [{ code, complex?, units: [{ number, type, stories?, finish?, lot?, area? }] }],
//          units?: [{ code, number, complex?, type, stories?, finish?, lot?, area? }] }
// A row is a Building (Building.yaml, row NT-F) named by its code; a unit has no floor and no stack, its unit number is
// the file's number, and its original code is `<project>/<ROW>-<NUMBER>` (kind ma_goc).
// Row DT-9: the root list `units` holds the units that stand in no row (rule unit-without-row). Such a unit gives its
// whole code, kept letter for letter as its original code `<project>/<code>`, and its number, which is the end of that
// code and is never cut from it by the reader. Two codes that differ only in case are one code.
import type {
  Building,
  CatalogAlias,
  Complex,
  Unit,
  UnitFinishLevel,
  UnitLotPosition,
} from "../../generated/ontology";
import type { KeyPrefix } from "./keys";
import { isLowRiseType, lowRiseSubType, type LowRiseType } from "./low-rise";
import type { SampleCatalog } from "./sample";

export type CatalogFileReason =
  | "unknown low-rise type"
  | "duplicate unit"
  | "building without project"
  | "low-rise unit has a floor"
  | "bad unit code"
  | "number is not the end of the code"
  | "column not allowed"
  | "value not allowed";

export interface CatalogFileError {
  /** Path of the unit or key at fault, e.g. `rows[0].units[7]` or `rows[0].units[7].phone`. */
  at: string;
  reason: CatalogFileReason;
}

export type CatalogFileRead =
  { ok: true; catalog: SampleCatalog; units: number } | { ok: false; errors: CatalogFileError[] };

const SLUG = /^[a-z0-9][a-z0-9-]*$/;
const CODE = /^[A-Z0-9][A-Z0-9.]*$/;
/** Row DT-9: the whole code of a unit in no row, any case: letters and digits parted by a dash or a dot. */
const UNIT_CODE = /^[A-Za-z0-9]+(?:[.-][A-Za-z0-9]+)*$/;
const FINISH: Readonly<Record<UnitFinishLevel, true>> = {
  Shell: true,
  ExteriorFinished: true,
  BasicFinished: true,
  Finished: true,
};
const LOT: Readonly<Record<UnitLotPosition, true>> = {
  Corner: true,
  Interior: true,
  EndUnit: true,
};
const KEYS = {
  root: ["project", "complexes", "rows", "units"],
  project: ["slug", "name"],
  complex: ["slug", "name"],
  row: ["code", "complex", "units"],
  unit: ["number", "type", "stories", "finish", "lot", "area"],
  rowless: ["code", "number", "complex", "type", "stories", "finish", "lot", "area"],
} as const;

/** Mints one new catalog key of a prefix; the caller chooses how (the load command: the time and random letters). */
export type CatalogKeyMint = (prefix: KeyPrefix) => string;

/** What the reader needs from its caller: the key mint and the time the original codes were first seen (ISO). */
export interface CatalogFileOptions {
  mint: CatalogKeyMint;
  firstSeen: string;
}

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === "object" && v !== null && !Array.isArray(v);
const path = (at: string, key: string) => (at ? `${at}.${key}` : key);
const text = (v: unknown): v is string => typeof v === "string" && v.trim().length > 0;

/** Reads a catalog file (parsed JSON) into a catalog; `source` is the source of its original codes. */
export function readCatalogFile(
  json: unknown,
  source: string,
  opts: CatalogFileOptions,
): CatalogFileRead {
  if (!text(source)) throw new Error("catalog file source is empty");
  const r = new Reader(source, opts);
  r.file(json);
  return r.errors.length
    ? { ok: false, errors: r.errors }
    : { ok: true, catalog: r.out, units: r.out.units.length };
}

class Reader {
  readonly errors: CatalogFileError[] = [];
  readonly out: SampleCatalog = {
    subdivisions: [],
    complexes: [],
    buildings: [],
    stacks: [],
    units: [],
    aliases: [],
  };
  private project: string | undefined;
  private readonly complexes = new Set<string>();
  private readonly rows = new Set<string>();
  /** Every original code the file has given so far, rows and units, in upper case. */
  private readonly codes = new Set<string>();

  constructor(
    private readonly source: string,
    private readonly opts: CatalogFileOptions,
  ) {}

  private fail(at: string, reason: CatalogFileReason) {
    this.errors.push({ at, reason });
  }

  /** Every key of `o` outside `allowed` is a column the file shape does not have. */
  private shape(o: Obj, allowed: readonly string[], at: string, skip: readonly string[] = []) {
    for (const k of Object.keys(o))
      if (!allowed.includes(k) && !skip.includes(k)) this.fail(path(at, k), "column not allowed");
  }

  private alias(objectKey: string, value: string) {
    this.out.aliases.push({
      id: this.out.aliases.length + 1,
      objectKey,
      kind: "ma_goc",
      value,
      source: this.source,
      firstSeen: this.opts.firstSeen,
    } satisfies CatalogAlias);
  }

  file(json: unknown) {
    if (!isObj(json)) return this.fail("", "value not allowed");
    this.shape(json, KEYS.root, "");
    if (json.project !== undefined) this.readProject(json.project);
    if (json.complexes !== undefined) this.readComplexes(json.complexes);
    if (!Array.isArray(json.rows)) return this.fail("rows", "value not allowed");
    json.rows.forEach((row, i) => this.readRow(row, `rows[${i}]`, json.project === undefined));
    if (json.units !== undefined) this.readRowless(json.units, json.project === undefined);
  }

  private readProject(p: unknown) {
    if (!isObj(p)) return this.fail("project", "value not allowed");
    this.shape(p, KEYS.project, "project");
    const slugOk = typeof p.slug === "string" && SLUG.test(p.slug);
    if (!slugOk) this.fail("project.slug", "value not allowed");
    if (!text(p.name)) this.fail("project.name", "value not allowed");
    if (!slugOk || !text(p.name)) return;
    this.project = p.slug as string;
    this.out.subdivisions.push({ slug: this.project, name: p.name.trim() });
  }

  private readComplexes(list: unknown) {
    if (!Array.isArray(list)) return this.fail("complexes", "value not allowed");
    list.forEach((x, i) => {
      const at = `complexes[${i}]`;
      if (!isObj(x)) return this.fail(at, "value not allowed");
      this.shape(x, KEYS.complex, at);
      const slug = x.slug;
      const slugOk =
        typeof slug === "string" &&
        SLUG.test(slug) &&
        slug !== this.project &&
        !this.complexes.has(slug);
      if (!slugOk) this.fail(`${at}.slug`, "value not allowed");
      if (!text(x.name)) this.fail(`${at}.name`, "value not allowed");
      if (!slugOk || !text(x.name)) return;
      this.complexes.add(slug);
      if (this.project)
        this.out.complexes.push({
          slug,
          name: x.name.trim(),
          subdivisionSlug: this.project,
        } satisfies Complex);
    });
  }

  private readRow(row: unknown, at: string, noProject: boolean) {
    if (!isObj(row)) return this.fail(at, "value not allowed");
    this.shape(row, KEYS.row, at);
    if (noProject) this.fail(at, "building without project");
    const code = typeof row.code === "string" ? row.code.trim().toUpperCase() : "";
    const codeOk = CODE.test(code) && !this.rows.has(code);
    if (!codeOk) this.fail(`${at}.code`, "value not allowed");
    else {
      this.rows.add(code);
      this.codes.add(code);
    }
    const complex = this.rowComplex(row.complex, `${at}.complex`, noProject);
    if (!Array.isArray(row.units)) return this.fail(`${at}.units`, "value not allowed");
    const building =
      codeOk && this.project && complex !== null ? this.building(code, complex) : undefined;
    const seen = new Set<string>();
    row.units.forEach((u, i) => this.readUnit(u, `${at}.units[${i}]`, seen, code, building));
  }

  /** Row DT-9: the units of the project that stand in no row. */
  private readRowless(list: unknown, noProject: boolean) {
    if (!Array.isArray(list)) return this.fail("units", "value not allowed");
    if (noProject && list.length) this.fail("project", "value not allowed");
    list.forEach((u, i) => this.readRowlessUnit(u, `units[${i}]`));
  }

  private readRowlessUnit(u: unknown, at: string) {
    if (!isObj(u)) return this.fail(at, "value not allowed");
    const code = typeof u.code === "string" ? u.code.trim() : "";
    const whole = code.toUpperCase();
    const codeOk = UNIT_CODE.test(code);
    if (!codeOk) this.fail(`${at}.code`, "bad unit code");
    // A number may have parts of its own (`BT-12-05` is number 05 or 12-05), so the file says it and it is only checked.
    const number =
      typeof u.number === "string" && UNIT_CODE.test(u.number.trim())
        ? u.number.trim().toUpperCase()
        : unitNumber(u.number);
    this.attributes(u, at, KEYS.rowless, number);
    if (codeOk && number && !(whole === number || /[.-]$/.test(before(whole, number) ?? "")))
      this.fail(`${at}.number`, "number is not the end of the code");
    const complexOk =
      u.complex === undefined || (typeof u.complex === "string" && this.complexes.has(u.complex));
    if (!complexOk) this.fail(`${at}.complex`, "value not allowed");
    if (codeOk && this.codes.has(whole)) this.fail(at, "duplicate unit");
    if (codeOk) this.codes.add(whole);
    if (!this.project || !number || this.errors.length) return;
    this.unit(u, number, code, {
      subdivisionKey: this.project,
      ...(u.complex !== undefined ? { complexKey: u.complex as string } : {}),
    });
  }

  /** The row's complex slug, undefined when it has none, null when it names no complex of the project. */
  private rowComplex(v: unknown, at: string, noProject: boolean): string | undefined | null {
    if (v === undefined) return undefined;
    if (typeof v !== "string") {
      this.fail(at, "value not allowed");
      return null;
    }
    if (this.complexes.has(v)) return v;
    if (!noProject) this.fail(at, "building without project");
    return null;
  }

  private building(code: string, complex: string | undefined): Building {
    const natural = `${this.project}-${code}`.toLowerCase();
    const b: Building = {
      buildingKey: this.opts.mint("bld"),
      subdivisionKey: this.project!,
      ...(complex ? { complexKey: complex } : {}),
      buildingName: code,
      upi: `urn:onehub:upi:${natural}`,
    };
    this.out.buildings.push(b);
    this.alias(b.buildingKey, `${this.project}/${code}`);
    return b;
  }

  private readUnit(
    u: unknown,
    at: string,
    seen: Set<string>,
    row: string,
    building: Building | undefined,
  ) {
    if (!isObj(u)) return this.fail(at, "value not allowed");
    const number = unitNumber(u.number);
    this.attributes(u, at, KEYS.unit, number);
    if (number && seen.has(number)) this.fail(at, "duplicate unit");
    if (number) {
      seen.add(number);
      this.codes.add(`${row}-${number}`);
    }
    if (!building || !number || this.errors.length) return;
    this.unit(u, number, `${building.buildingName}-${number}`, building);
  }

  /** What a unit says of itself, in a row or in none: the columns the shape has, each with a value it may take. */
  private attributes(u: Obj, at: string, allowed: readonly string[], number: string | null) {
    if (u.floor !== undefined) this.fail(at, "low-rise unit has a floor");
    this.shape(u, allowed, at, ["floor"]);
    if (!number) this.fail(`${at}.number`, "value not allowed");
    if (!isLowRiseType(u.type)) this.fail(at, "unknown low-rise type");
    if (u.stories !== undefined && !(Number.isInteger(u.stories) && (u.stories as number) >= 1))
      this.fail(`${at}.stories`, "value not allowed");
    if (
      u.finish !== undefined &&
      !(typeof u.finish === "string" && Object.hasOwn(FINISH, u.finish))
    )
      this.fail(`${at}.finish`, "value not allowed");
    if (u.lot !== undefined && !(typeof u.lot === "string" && Object.hasOwn(LOT, u.lot)))
      this.fail(`${at}.lot`, "value not allowed");
    if (u.area !== undefined && !(Number.isFinite(u.area) && (u.area as number) >= 0))
      this.fail(`${at}.area`, "value not allowed");
  }

  /** Adds a unit with its original code; `place` is its building, or the project and complex of a unit in no row. */
  private unit(
    u: Obj,
    number: string,
    code: string,
    place: Pick<Unit, "subdivisionKey" | "complexKey" | "buildingKey" | "buildingName">,
  ) {
    const type = u.type as LowRiseType;
    const natural = `${place.subdivisionKey}-${code}`.toLowerCase();
    const unit: Unit = {
      unitKey: this.opts.mint("unt"),
      upi: `urn:onehub:upi:${natural}`,
      subdivisionKey: place.subdivisionKey,
      ...(place.complexKey ? { complexKey: place.complexKey } : {}),
      ...(place.buildingKey ? { buildingKey: place.buildingKey } : {}),
      ...(place.buildingName ? { buildingName: place.buildingName } : {}),
      unitNumber: number,
      ...(u.area !== undefined ? { livingArea: u.area as number } : {}),
      propertyType: "Residential",
      propertySubType: lowRiseSubType(type),
      ...(u.stories !== undefined ? { stories: u.stories as number } : {}),
      ...(u.finish !== undefined ? { finishLevel: u.finish as UnitFinishLevel } : {}),
      ...(u.lot !== undefined ? { lotPosition: u.lot as UnitLotPosition } : {}),
      lowRiseType: type,
    };
    this.out.units.push(unit);
    this.alias(unit.unitKey, `${place.subdivisionKey}/${code}`);
  }
}

/** What stands before `end` in `text`, null when `text` does not end with it. */
const before = (text: string, end: string): string | null =>
  text.endsWith(end) ? text.slice(0, text.length - end.length) : null;

/** A unit number as written in a code: a string (or a whole number) of letters and digits, upper case. */
function unitNumber(v: unknown): string | null {
  const s =
    typeof v === "string"
      ? v.trim().toUpperCase()
      : Number.isInteger(v) && (v as number) >= 0
        ? String(v)
        : "";
  return /^[A-Z0-9]+$/.test(s) ? s : null;
}
