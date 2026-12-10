// Row NT-G: the catalog-source reader on the shared low-rise batch. Every refusal class breaks one item of a good batch
// and pins the message; the good batch passing the same checks is the positive control.
import { describe, expect, it } from "vitest";

import { firstOf, LO_PROJECT, thapTangBatch, type LoBatch } from "../../../tests/db/thap-tang-lo";
import {
  checkBatch,
  conflictsWithExisting,
  EMPTY_CATALOG,
  parseCatalogSource,
  toCatalogLoad,
  type CatalogSourceBatch,
  type ExistingRows,
} from "./catalog-source";

const parsed = (b: LoBatch): CatalogSourceBatch => {
  const r = parseCatalogSource(b);
  if (!r.ok) throw new Error(r.errors.join("\n"));
  return r.batch;
};
const errorsOf = (b: LoBatch): string[] => {
  const r = parseCatalogSource(b);
  return r.ok ? checkBatch(r.batch, EMPTY_CATALOG) : r.errors;
};
const item = (b: LoBatch, i: number) => b.items[i] as Record<string, unknown>;

describe("catalog-source: good batch", () => {
  it("passes every check (positive control)", () => {
    expect(errorsOf(thapTangBatch())).toEqual([]);
  });

  it("derives rows, types, upi and codes", () => {
    const load = toCatalogLoad(parsed(thapTangBatch()), EMPTY_CATALOG);
    expect(load.subdivisions).toEqual([{ slug: LO_PROJECT.slug, name: LO_PROJECT.name }]);
    expect(load.complexes.map((c) => c.subdivisionSlug)).toEqual([
      LO_PROJECT.slug,
      LO_PROJECT.slug,
    ]);
    expect(load.buildings).toHaveLength(3);
    expect(
      load.buildings.every(
        (b) =>
          b.subdivisionKey === LO_PROJECT.slug && b.complexKey?.startsWith(`${LO_PROJECT.slug}-p`),
      ),
    ).toBe(true);
    expect(load.units).toHaveLength(9);
    expect(
      load.units.filter((u) => u.propertyType === "Land").map((u) => u.propertySubType),
    ).toEqual(["Unimproved Land"]);
    expect(load.units.filter((u) => u.propertyType === "Residential")).toHaveLength(8);
    expect(load.units.every((u) => u.floor === undefined && u.stack === undefined)).toBe(true);
    const lk105 = load.units.find((u) => u.buildingName === "Dãy LK1" && u.unitNumber === "05")!;
    const lk1 = load.buildings.find((b) => b.buildingName === "Dãy LK1")!;
    expect(lk105.upi).toBe(`${lk1.upi}:05`);
    expect(load.aliases.map((a) => a.value)).toContain(`${LO_PROJECT.slug}/LK1-05`);
    expect(load.aliases.every((a) => a.source === "NAP" && a.kind === "ma_goc")).toBe(true);
  });

  it("puts a row under a project as a project-level building (toa-duoi-du-an)", () => {
    const b = thapTangBatch();
    item(b, firstOf(b, "building"))["nodeSlug"] = LO_PROJECT.slug;
    const load = toCatalogLoad(parsed(b), EMPTY_CATALOG);
    expect(load.buildings[0]).toMatchObject({ subdivisionKey: LO_PROJECT.slug });
    expect(load.buildings[0]!.complexKey).toBeUndefined();
  });
});

describe("catalog-source: refusals name the item and the field", () => {
  it("thieu-truong", () => {
    const b = thapTangBatch();
    const i = firstOf(b, "unit");
    delete item(b, i)["unitNumber"];
    expect(errorsOf(b).join("\n")).toMatch(new RegExp(`^items\\[${i}\\]\\.unitNumber: `, "m"));
  });

  it("tang-sai-mau", () => {
    const b = thapTangBatch();
    const i = firstOf(b, "unit");
    item(b, i)["floor"] = "05";
    expect(errorsOf(b).join("\n")).toMatch(new RegExp(`^items\\[${i}\\]\\.floor: `, "m"));
  });

  it("khoa-sai-mau", () => {
    const b = thapTangBatch();
    const i = firstOf(b, "building");
    item(b, i)["buildingKey"] = "bld_khong-hop-le";
    expect(errorsOf(b).join("\n")).toMatch(new RegExp(`^items\\[${i}\\]\\.buildingKey: `, "m"));
  });

  it("toa-tro-nut-khong-co", () => {
    const b = thapTangBatch();
    const i = firstOf(b, "building");
    item(b, i)["nodeSlug"] = "khong-co-nut";
    expect(errorsOf(b)).toEqual([
      `items[${i}].nodeSlug: toà ${String(item(b, i)["buildingKey"])} trỏ tới nút không có (khong-co-nut)`,
    ]);
  });

  it("can-tro-toa-khong-co", () => {
    const b = thapTangBatch();
    const i = firstOf(b, "unit");
    const other = "bld_00000000000000000000000000";
    item(b, i)["buildingKey"] = other;
    expect(errorsOf(b)).toEqual([
      `items[${i}].buildingKey: căn ${String(item(b, i)["unitKey"])} trỏ tới toà không có (${other})`,
    ]);
  });

  it("trung-khoa-khac-gia-tri (twice in one file)", () => {
    const b = thapTangBatch();
    const i = firstOf(b, "unit");
    b.items.push({ ...item(b, i), unitNumber: "99" });
    expect(errorsOf(b)).toEqual([
      `items[${b.items.length - 1}]: khoá ${String(item(b, i)["unitKey"])} có hai giá trị khác nhau trong tệp`,
    ]);
  });

  it("trang-thai-khac-active", () => {
    const b = thapTangBatch();
    const i = firstOf(b, "unit");
    item(b, i)["status"] = "retired";
    expect(errorsOf(b)).toEqual([
      `items[${i}].status: lệnh nạp chỉ thêm mục active, ${String(item(b, i)["unitKey"])} mang «retired»`,
    ]);
  });

  it("a unit without a type", () => {
    const b = thapTangBatch();
    const i = firstOf(b, "unit");
    delete (item(b, i)["attributes"] as Record<string, unknown>)["propertySubType"];
    expect(errorsOf(b)).toEqual([
      `items[${i}].attributes.propertySubType: căn ${String(item(b, i)["unitKey"])} thiếu loại căn`,
    ]);
  });
});

describe("catalog-source: a key already stored", () => {
  const none: ExistingRows = {
    nodes: new Map(),
    buildings: new Map(),
    stacks: new Map(),
    units: new Map(),
    codes: new Map(),
  };

  it("adds nothing to refuse when the stored row is the same (positive control)", () => {
    const load = toCatalogLoad(parsed(thapTangBatch()), EMPTY_CATALOG);
    const u = load.units[0]!;
    const same = new Map([
      [
        u.unitKey,
        {
          upi: u.upi,
          building_key: u.buildingKey,
          stack_key: null,
          unit_number: u.unitNumber,
          floor: null,
          living_area: "90",
          bedrooms_total: null,
          direction_faces: null,
          property_type: u.propertyType,
          property_sub_type: u.propertySubType,
        },
      ],
    ]);
    expect(conflictsWithExisting(load, { ...none, units: same })).toEqual([]);
  });

  it("refuses a unit stored with another type, naming key and column", () => {
    const load = toCatalogLoad(parsed(thapTangBatch()), EMPTY_CATALOG);
    const u = load.units[0]!;
    const other = new Map([
      [
        u.unitKey,
        {
          upi: u.upi,
          building_key: u.buildingKey,
          stack_key: null,
          unit_number: u.unitNumber,
          floor: null,
          living_area: "90",
          bedrooms_total: null,
          direction_faces: null,
          property_type: "Residential",
          property_sub_type: "Single Family Residence",
        },
      ],
    ]);
    expect(conflictsWithExisting(load, { ...none, units: other })).toEqual([
      `căn ${u.unitKey} đã có trong danh mục với property_sub_type khác (Single Family Residence ≠ Townhouse)`,
    ]);
  });
});
