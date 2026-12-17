// Row NT-G, eval E1 (AC-1, AC-2): the pure catalog file reader on files written beforehand, one pinned outcome per case.
// No database: the reader turns a file into the shape load-sql.ts writes, or refuses the whole file with line and reason.
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const FIXTURES = join(__dirname, "fixtures", "danh-muc");
const fixture = (name: string): unknown =>
  JSON.parse(readFileSync(join(FIXTURES, `${name}.json`), "utf8"));
const SOURCE = "db/danh-muc/mau-e1-thap-tang.json";
const PROJECT = "mau-e1-thap-tang";

type CatalogModule = typeof import("@/modules/catalog");
type Catalog = Omit<CatalogModule, "readCatalogFile"> & {
  readCatalogFile(json: unknown, source: string): ReturnType<CatalogModule["readCatalogFile"]>;
};

const FIRST_SEEN = "2026-12-14T00:00:00.000Z";

/**
 * The catalog module, or the pinned red message when it has no catalog file reader (the tree before the change). Its
 * reader is given a fresh counting key mint on every read, as the load command gives a minting one: keys are minted,
 * never derived from the file (rule prefixed-keys).
 */
async function catalog(): Promise<Catalog> {
  const m = (await import("@/modules/catalog")) as Partial<CatalogModule>;
  if (typeof m.readCatalogFile !== "function" || typeof m.lowRiseSubType !== "function")
    throw new Error("no catalog file reader");
  const mod = m as CatalogModule;
  const read = mod.readCatalogFile;
  return {
    ...mod,
    readCatalogFile: (json: unknown, source: string) =>
      read(json, source, { mint: countingMint(mod.mintKey), firstSeen: FIRST_SEEN }),
  };
}

/** Keys minted in order at one instant: the n-th key of a prefix has n in its random letters. */
function countingMint(mintKey: CatalogModule["mintKey"]) {
  const next = new Map<string, number>();
  return (prefix: "bld" | "stk" | "unt") => {
    const n = (next.get(prefix) ?? 0) + 1;
    next.set(prefix, n);
    const digits = String(n).padStart(16, "0").split("").map(Number);
    return mintKey(prefix, Date.parse(FIRST_SEEN), digits);
  };
}

async function readGood() {
  const { readCatalogFile } = await catalog();
  const read = readCatalogFile(fixture("dung-hai-phan-khu"), SOURCE);
  if (!read.ok) throw new Error(`good file refused: ${JSON.stringify(read.errors)}`);
  return read;
}

describe("catalog file reader: a good low-rise file (control)", () => {
  it("is not refused and reads one project, two complexes, three rows, six units", async () => {
    const read = await readGood();
    expect(read.units).toBe(6);
    expect(read.catalog.subdivisions).toEqual([{ slug: PROJECT, name: "[MAU] Khu thấp tầng E1" }]);
    expect(read.catalog.complexes.map((x) => [x.slug, x.subdivisionSlug])).toEqual([
      ["mau-e1-phan-khu-a", PROJECT],
      ["mau-e1-phan-khu-b", PROJECT],
    ]);
    expect(read.catalog.buildings.map((b) => [b.buildingName, b.complexKey])).toEqual([
      ["LK05", "mau-e1-phan-khu-a"],
      ["SH01", "mau-e1-phan-khu-a"],
      ["BT02", "mau-e1-phan-khu-b"],
    ]);
    expect(read.catalog.stacks).toEqual([]);
    expect(read.catalog.units).toHaveLength(6);
  });

  it("makes each row a building with a minted catalog key and the UPI <project>-<row> in lower case", async () => {
    const { KEY_PATTERN } = await catalog();
    const read = await readGood();
    const keys = read.catalog.buildings.map((b) => b.buildingKey);
    expect(new Set(keys).size, "keys minted, one per row").toBe(keys.length);
    for (const b of read.catalog.buildings) {
      expect(b.buildingKey).toMatch(KEY_PATTERN);
      expect(b.buildingKey.startsWith("bld_")).toBe(true);
      const natural = `${PROJECT}-${b.buildingName}`.toLowerCase();
      expect(b.upi).toBe(`urn:onehub:upi:${natural}`);
      expect(b.subdivisionKey).toBe(PROJECT);
    }
  });

  it("leaves floor and stack empty and sets unit number, the four low-rise columns and the sub-type", async () => {
    const { lowRiseSubType } = await catalog();
    const read = await readGood();
    const byCode = new Map(
      read.catalog.units.map((u) => {
        const b = read.catalog.buildings.find((x) => x.buildingKey === u.buildingKey)!;
        return [`${b.buildingName}-${u.unitNumber}`, u];
      }),
    );
    for (const u of read.catalog.units) {
      expect(u).not.toHaveProperty("floor");
      expect(u).not.toHaveProperty("stack");
      expect(u).not.toHaveProperty("stackKey");
      expect(u.propertyType).toBe("Residential");
      expect(u.propertySubType).toBe(lowRiseSubType(u.lowRiseType!));
      expect(u.subdivisionKey).toBe(PROJECT);
    }
    expect(byCode.get("LK05-12")).toMatchObject({
      unitNumber: "12",
      lowRiseType: "Attached",
      propertySubType: "Townhouse",
      stories: 4,
      finishLevel: "Shell",
      lotPosition: "Corner",
      livingArea: 90.5,
      complexKey: "mau-e1-phan-khu-a",
      buildingName: "LK05",
    });
    expect(byCode.get("SH01-01")).toMatchObject({
      lowRiseType: "Shophouse",
      propertySubType: "Townhouse",
      lotPosition: "EndUnit",
    });
    expect(byCode.get("BT02-03")).toMatchObject({
      lowRiseType: "SemiDetached",
      propertySubType: "Single Family Residence",
      finishLevel: "BasicFinished",
    });
    expect(byCode.get("BT02-05")).toMatchObject({
      lowRiseType: "Quad",
      propertySubType: "Single Family Residence",
    });
    const detached = byCode.get("BT02-07")!;
    expect(detached).toMatchObject({
      lowRiseType: "Detached",
      propertySubType: "Single Family Residence",
    });
    expect(detached).not.toHaveProperty("stories");
    expect(detached).not.toHaveProperty("finishLevel");
    expect(detached).not.toHaveProperty("lotPosition");
    expect(detached).not.toHaveProperty("livingArea");
  });

  it("writes the original code <project>/<ROW>-<NUMBER> of every unit as a ma_goc alias with the given source", async () => {
    const read = await readGood();
    const unitAliases = read.catalog.aliases.filter((a) => a.objectKey.startsWith("unt_"));
    expect(unitAliases.map((a) => a.value).sort()).toEqual(
      ["BT02-03", "BT02-05", "BT02-07", "LK05-12", "LK05-14", "SH01-01"].map(
        (c) => `${PROJECT}/${c}`,
      ),
    );
    for (const a of unitAliases) {
      expect(a.kind).toBe("ma_goc");
      expect(a.source).toBe(SOURCE);
    }
    const lk0512 = read.catalog.units.find(
      (u) => u.buildingName === "LK05" && u.unitNumber === "12",
    )!;
    expect(unitAliases.find((a) => a.value === `${PROJECT}/LK05-12`)?.objectKey).toBe(
      lk0512.unitKey,
    );
  });

  it("is deterministic and keeps the catalog hierarchy rules", async () => {
    const { readCatalogFile, checkCatalogHierarchy, sampleCatalog } = await catalog();
    const a = await readGood();
    const b = readCatalogFile(fixture("dung-hai-phan-khu"), SOURCE);
    expect(b).toEqual(a);
    expect(checkCatalogHierarchy(a.catalog)).toEqual([]);
    const keys = [
      ...a.catalog.buildings.map((x) => x.buildingKey),
      ...a.catalog.units.map((x) => x.unitKey),
    ];
    expect(new Set(keys).size).toBe(keys.length);
    const sample = sampleCatalog();
    const sampleKeys = new Set([
      ...sample.buildings.map((x) => x.buildingKey),
      ...sample.units.map((x) => x.unitKey),
    ]);
    expect(keys.filter((k) => sampleKeys.has(k))).toEqual([]);
  });

  it("reads a row with no complex straight under its project", async () => {
    const { readCatalogFile } = await catalog();
    const read = readCatalogFile(
      {
        project: { slug: PROJECT, name: "[MAU] Khu thấp tầng E1" },
        rows: [{ code: "lk07", units: [{ number: "1a", type: "Detached", stories: 2 }] }],
      },
      SOURCE,
    );
    expect(read.ok).toBe(true);
    if (!read.ok) return;
    expect(read.catalog.complexes).toEqual([]);
    expect(read.catalog.buildings[0]).not.toHaveProperty("complexKey");
    expect(read.catalog.buildings[0]!.buildingName).toBe("LK07");
    expect(read.catalog.units[0]).not.toHaveProperty("complexKey");
    expect(read.catalog.units[0]!.unitNumber).toBe("1A");
    expect(read.catalog.aliases.map((a) => a.value)).toContain(`${PROJECT}/LK07-1A`);
  });
});

describe("catalog file reader: a wrong file is refused whole, with line and reason", () => {
  const cases: [string, { at: string; reason: string }[]][] = [
    ["loai-la", [{ at: "rows[0].units[1]", reason: "unknown low-rise type" }]],
    ["trung-ma", [{ at: "rows[0].units[1]", reason: "duplicate unit" }]],
    ["day-khong-du-an", [{ at: "rows[0]", reason: "building without project" }]],
    ["co-tang", [{ at: "rows[0].units[1]", reason: "low-rise unit has a floor" }]],
    [
      "cot-la",
      [
        { at: "rows[0].units[0].phone", reason: "column not allowed" },
        { at: "rows[0].units[0].ownerName", reason: "column not allowed" },
      ],
    ],
  ];

  it.each(cases)("%s → refused with its pinned reason and no rows", async (name, errors) => {
    const { readCatalogFile } = await catalog();
    const read = readCatalogFile(fixture(name), SOURCE);
    expect(read.ok).toBe(false);
    expect(read).not.toHaveProperty("catalog");
    if (read.ok) return;
    expect(read.errors).toEqual(errors);
  });

  it("refuses a key outside the file shape at any level", async () => {
    const { readCatalogFile } = await catalog();
    const read = readCatalogFile(
      {
        project: { slug: PROJECT, name: "[MAU] Khu thấp tầng E1", seller: "[Tên]" },
        complexes: [{ slug: "mau-e1-phan-khu-a", name: "[MAU] Phân khu A", note: "x" }],
        rows: [{ code: "LK05", complex: "mau-e1-phan-khu-a", agent: "[Tên]", units: [] }],
        contact: "0900 000 002",
      },
      SOURCE,
    );
    expect(read.ok).toBe(false);
    if (read.ok) return;
    expect(read.errors).toEqual([
      { at: "contact", reason: "column not allowed" },
      { at: "project.seller", reason: "column not allowed" },
      { at: "complexes[0].note", reason: "column not allowed" },
      { at: "rows[0].agent", reason: "column not allowed" },
    ]);
  });

  it("refuses a row whose complex is not one of the project's", async () => {
    const { readCatalogFile } = await catalog();
    const read = readCatalogFile(
      {
        project: { slug: PROJECT, name: "[MAU] Khu thấp tầng E1" },
        rows: [{ code: "LK05", complex: "mau-e1-khac", units: [{ number: "1", type: "Quad" }] }],
      },
      SOURCE,
    );
    expect(read).toEqual({
      ok: false,
      errors: [{ at: "rows[0].complex", reason: "building without project" }],
    });
  });

  it("refuses values the catalog tables would refuse, before any database", async () => {
    const { readCatalogFile } = await catalog();
    const read = readCatalogFile(
      {
        project: { slug: "Không Hợp Lệ", name: "" },
        rows: [
          {
            code: "LK 05",
            units: [
              {
                number: "",
                type: "Attached",
                stories: 0,
                finish: "Luxury",
                lot: "Middle",
                area: -1,
              },
            ],
          },
        ],
      },
      SOURCE,
    );
    expect(read.ok).toBe(false);
    if (read.ok) return;
    expect(read.errors.map((e) => e.at)).toEqual([
      "project.slug",
      "project.name",
      "rows[0].code",
      "rows[0].units[0].number",
      "rows[0].units[0].stories",
      "rows[0].units[0].finish",
      "rows[0].units[0].lot",
      "rows[0].units[0].area",
    ]);
    expect(new Set(read.errors.map((e) => e.reason))).toEqual(new Set(["value not allowed"]));
  });

  it("refuses a file that is not an object", async () => {
    const { readCatalogFile } = await catalog();
    expect(readCatalogFile([], SOURCE)).toEqual({
      ok: false,
      errors: [{ at: "", reason: "value not allowed" }],
    });
  });
});

describe("low-rise sub-type rule (low-rise-type-sub-type)", () => {
  it("pairs attached and shophouse with Townhouse, the other three with Single Family Residence", async () => {
    const { lowRiseSubType, LOW_RISE_TYPES } = await catalog();
    expect(Object.fromEntries(LOW_RISE_TYPES.map((t) => [t, lowRiseSubType(t)]))).toEqual({
      Attached: "Townhouse",
      SemiDetached: "Single Family Residence",
      Quad: "Single Family Residence",
      Shophouse: "Townhouse",
      Detached: "Single Family Residence",
    });
  });
});

describe("catalog load statements write the four low-rise columns", () => {
  it("fills them for a low-rise unit and does not name them for a sample apartment, whose insert is the one of migration 007", async () => {
    const { sampleCatalog } = await catalog();
    const { catalogLoadStatements } = await import("@/modules/catalog/server");
    const read = await readGood();
    const unitInsert = (s: { text: string }) => s.text.startsWith("insert into catalog_units");
    const lowRise = catalogLoadStatements(read.catalog).filter(unitInsert);
    expect(lowRise).toHaveLength(6);
    expect(lowRise[0]!.text).toContain("stories, finish_level, lot_position, low_rise_type");
    const lk0512 = read.catalog.units[0]!;
    expect(lowRise[0]!.values).toEqual([
      lk0512.unitKey,
      lk0512.upi,
      PROJECT,
      "mau-e1-phan-khu-a",
      lk0512.buildingKey,
      "LK05",
      null,
      null,
      "12",
      null,
      90.5,
      null,
      null,
      "Residential",
      "Townhouse",
      4,
      "Shell",
      "Corner",
      "Attached",
    ]);
    const apartments = catalogLoadStatements(sampleCatalog()).filter(unitInsert);
    expect(apartments.length).toBeGreaterThan(0);
    for (const s of apartments) {
      // Word for word the statement of before this row: a database stopped before migration 033 still takes it.
      expect(s.text).toBe(
        "insert into catalog_units (unit_key, upi, subdivision_key, complex_key, building_key, building_name, " +
          "stack_key, stack, unit_number, floor, living_area, bedrooms_total, direction_faces, property_type, " +
          "property_sub_type) values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15) " +
          "on conflict (unit_key) do nothing",
      );
      expect(s.values).toHaveLength(15);
    }
  });
});

describe("danh muc thap tang: the load command writes where the shared rule of dich-ghi.ts says", () => {
  // Port 1 of this machine: a run that gets as far as a connection says it could not connect.
  const HOSTED = {
    MIGRATE_DATABASE_URL: "postgres://chu:mat-khau-gia@127.0.0.1:1/ban_that_gia",
    DATABASE_URL: "postgres://vao:mat-khau-gia@127.0.0.1:1/ban_that_gia",
  };
  const run = (env: Record<string, string>) => {
    const root = join(__dirname, "..");
    const r = spawnSync(
      join(root, "node_modules", ".bin", "tsx"),
      ["--conditions=react-server", join(root, "db", "scripts", "nap-danh-muc.ts")],
      {
        cwd: root,
        encoding: "utf8",
        env: {
          ...process.env,
          DB: "",
          DB_PORT: "1",
          MIGRATE_DATABASE_URL: "",
          DATABASE_URL: "",
          ...env,
        },
      },
    );
    return { code: r.status, out: `${r.stdout}${r.stderr}` };
  };

  it("refuses before any connection a run that names both a lane and a hosted database", () => {
    const r = run({ ...HOSTED, DB: "ban_thu" });
    expect(r.out).toContain("nap-danh-muc: từ chối: có cả DB lẫn MIGRATE_DATABASE_URL");
    expect(r.out).not.toContain("không nối được");
    expect(r.out).not.toContain("mat-khau-gia");
    expect(r.code).toBe(2);
  }, 30_000);

  it("refuses a hosted run with no app connection, and a run that names no database", () => {
    const ownerOnly = { MIGRATE_DATABASE_URL: HOSTED.MIGRATE_DATABASE_URL };
    for (const env of [ownerOnly, {} as Record<string, string>]) {
      const r = run(env);
      expect(r.out).toContain("nap-danh-muc: cách dùng:");
      expect(r.out).not.toContain("không nối được");
      expect(r.code).toBe(2);
    }
  }, 30_000);

  it("control: either target alone goes on to its connection", () => {
    for (const env of [HOSTED, { DB: "ban_thu" }]) {
      const r = run(env);
      expect(r.out).toContain("nap-danh-muc: không nối được cơ sở dữ liệu");
      expect(r.out).not.toContain("mat-khau-gia");
      expect(r.code).toBe(1);
    }
  }, 30_000);
});
