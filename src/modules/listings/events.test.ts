// Row 3c (lich-su-cua-can), evals E3u and E5: the one rule that decides which events a change writes. The matrix is
// written before the code — the 17 write paths named in evals.yaml × changed / unchanged = 34 rows — and every property
// of the generated Listing type is classified (value · name only · not an event), so a field a later row adds is caught.
import { mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { tempDir } from "../../../tests/support/temp-dir";
import type { Listing } from "../../generated/ontology";

import { FIELD_CLASS, createdEvent, eventsOf, type ListingEventDraft } from "./events";
import { applyChange, type ListingChange } from "./save-door";

const AT = "2026-11-29T08:00:00.000Z";

const BASE: Listing = {
  id: "00000000-0000-4000-8000-0000000a0001",
  companyId: "00000000-0000-4000-8000-00000000000a",
  buildingName: "[MAU] B1",
  unitNumber: "A-01",
  standardStatus: "Active",
  listPrice: 3_000_000_000,
  feeInclusion: "Excluded",
  furnished: "Furnished",
  occupantType: "Owner",
  legalStatus: "Sổ hồng [Tên] 0900 000 001",
  financing: "Vay [Tên]",
  customFields: { huong_ban_cong: "Đông", so_cho_xe: 1, phap_ly_rieng: "[Tên]" },
  livingArea: 70.5,
  livingAreaSource: "Typed",
  floor: "12",
  floorSource: "File",
  bedroomsTotal: 2,
  bedroomsTotalSource: "Typed",
  directionFaces: "Đông",
  directionFacesSource: "Typed",
  propertySubType: "Condominium",
  propertySubTypeSource: "Typed",
  version: 3,
};

/** The kinds of the company's own fields in BASE: a choice, a number and a free text. */
const KINDS = {
  huong_ban_cong: "single_select",
  so_cho_xe: "number",
  phap_ly_rieng: "text",
} as const;

type Path = {
  path: string;
  changed: ListingChange;
  same: ListingChange;
  ctx?: { unit: { from: string; to: string } };
  sameCtx?: { unit: { from: string; to: string } };
  want: ListingEventDraft;
};

const PATHS: Path[] = [
  {
    path: "listPrice",
    changed: { field: "listPrice", listPrice: 2_800_000_000 },
    same: { field: "listPrice", listPrice: 3_000_000_000 },
    want: {
      kind: "PriceChanged",
      change: { listPrice: { from: 3_000_000_000, to: 2_800_000_000 } },
    },
  },
  {
    path: "feeInclusion",
    changed: { field: "feeInclusion", feeInclusion: "Included" },
    same: { field: "feeInclusion", feeInclusion: "Excluded" },
    want: { kind: "PriceChanged", change: { feeInclusion: { from: "Excluded", to: "Included" } } },
  },
  {
    path: "standardStatus",
    changed: { field: "standardStatus", standardStatus: "Hold" },
    same: { field: "standardStatus", standardStatus: "Active" },
    want: { kind: "StatusChanged", change: { standardStatus: { from: "Active", to: "Hold" } } },
  },
  {
    path: "Closed",
    changed: {
      field: "standardStatus",
      standardStatus: "Closed",
      closePrice: 2_900_000_000,
      closeDate: "2026-11-28",
    },
    same: { field: "standardStatus", standardStatus: "Active" },
    want: {
      kind: "StatusChanged",
      change: {
        standardStatus: { from: "Active", to: "Closed" },
        closePrice: { from: null, to: 2_900_000_000 },
        closeDate: { from: null, to: "2026-11-28" },
      },
    },
  },
  {
    path: "Withdrawn",
    changed: {
      field: "standardStatus",
      standardStatus: "Withdrawn",
      withdrawnReason: "unreachable",
    },
    same: { field: "standardStatus", standardStatus: "Active" },
    want: {
      kind: "StatusChanged",
      change: {
        standardStatus: { from: "Active", to: "Withdrawn" },
        withdrawnReason: { from: null, to: "unreachable" },
      },
    },
  },
  {
    path: "legalStatus",
    changed: { field: "details", legalStatus: "Sổ đỏ [Tên] 0900 000 002" },
    same: { field: "details", legalStatus: "Sổ hồng [Tên] 0900 000 001" },
    want: { kind: "DetailsChanged", change: { legalStatus: { changed: true } } },
  },
  {
    path: "furnished",
    changed: { field: "details", furnished: "Unfurnished" },
    same: { field: "details", furnished: "Furnished" },
    want: {
      kind: "DetailsChanged",
      change: { furnished: { from: "Furnished", to: "Unfurnished" } },
    },
  },
  {
    path: "financing",
    changed: { field: "details", financing: null },
    same: { field: "details", financing: "Vay [Tên]" },
    want: { kind: "DetailsChanged", change: { financing: { changed: true } } },
  },
  {
    path: "occupantType",
    changed: { field: "details", occupantType: "Vacant" },
    same: { field: "details", occupantType: "Owner" },
    want: { kind: "DetailsChanged", change: { occupantType: { from: "Owner", to: "Vacant" } } },
  },
  {
    path: "customField",
    changed: { field: "customField", code: "huong_ban_cong", value: "Tây" },
    same: { field: "customField", code: "huong_ban_cong", value: "Đông" },
    want: {
      kind: "DetailsChanged",
      change: { "customFields.huong_ban_cong": { from: "Đông", to: "Tây" } },
    },
  },
  {
    path: "livingArea",
    changed: { field: "unitAttributes", livingArea: 72 },
    same: { field: "unitAttributes", livingArea: 70.5 },
    want: {
      kind: "DetailsChanged",
      change: { livingArea: { from: 70.5, to: 72, sourceFrom: "Typed", sourceTo: "Typed" } },
    },
  },
  {
    path: "floor",
    changed: { field: "unitAttributes", floor: "14" },
    same: { field: "unitAttributes", floor: "12", sources: { floor: "File" } },
    want: {
      kind: "DetailsChanged",
      change: { floor: { from: "12", to: "14", sourceFrom: "File", sourceTo: "Typed" } },
    },
  },
  {
    path: "bedroomsTotal",
    changed: { field: "unitAttributes", bedroomsTotal: 3 },
    same: { field: "unitAttributes", bedroomsTotal: 2 },
    want: {
      kind: "DetailsChanged",
      change: { bedroomsTotal: { from: 2, to: 3, sourceFrom: "Typed", sourceTo: "Typed" } },
    },
  },
  {
    path: "directionFaces",
    changed: { field: "unitAttributes", directionFaces: "Bắc" },
    same: { field: "unitAttributes", directionFaces: "Đông" },
    want: {
      kind: "DetailsChanged",
      change: {
        directionFaces: { from: "Đông", to: "Bắc", sourceFrom: "Typed", sourceTo: "Typed" },
      },
    },
  },
  {
    path: "propertySubType",
    changed: { field: "unitAttributes", propertySubType: "Townhouse" },
    same: { field: "unitAttributes", propertySubType: "Condominium" },
    want: {
      kind: "DetailsChanged",
      change: {
        propertySubType: {
          from: "Condominium",
          to: "Townhouse",
          sourceFrom: "Typed",
          sourceTo: "Typed",
        },
      },
    },
  },
  {
    path: "lấy lại theo Danh bạ",
    changed: { field: "unitAttributes", livingArea: null },
    same: { field: "unitAttributes", livingArea: 70.5 },
    want: {
      kind: "DetailsChanged",
      change: { livingArea: { from: 70.5, to: null, sourceFrom: "Typed", sourceTo: null } },
    },
  },
  {
    path: "unit",
    changed: { field: "unit", upi: "upi-mau-2" },
    ctx: { unit: { from: "upi-mau-1", to: "upi-mau-2" } },
    same: { field: "unit", upi: "upi-mau-1" },
    sameCtx: { unit: { from: "upi-mau-1", to: "upi-mau-1" } },
    want: { kind: "DetailsChanged", change: { unit: { from: "upi-mau-1", to: "upi-mau-2" } } },
  },
];

function run(change: ListingChange, ctx?: { unit: { from: string; to: string } }) {
  const next = applyChange(BASE, change, AT, () => ({ ok: true }));
  if (!next.ok) throw new Error(`applyChange refused ${JSON.stringify(change)}`);
  return eventsOf(BASE, next.listing, change, { customKinds: KINDS, ...ctx });
}

/**
 * The same value again. A status cannot move to itself (applyChange refuses, and a refused save writes nothing — the DB
 * matrix measures that), so the unchanged side of every path is the listing as a save leaves it when no value changed.
 */
function noop(change: ListingChange, ctx?: { unit: { from: string; to: string } }) {
  const next = applyChange(BASE, change, AT, () => ({ ok: true }));
  const after = next.ok
    ? next.listing
    : { ...BASE, version: BASE.version + 1, lastConfirmedAt: AT };
  return eventsOf(BASE, after, change, { customKinds: KINDS, ...ctx });
}

describe("eventsOf-ma-tran", () => {
  const rows = PATHS.flatMap((p) => [
    { path: p.path, side: "đổi", got: run(p.changed, p.ctx), want: [p.want] },
    { path: p.path, side: "không đổi", got: noop(p.same, p.sameCtx), want: [] },
  ]);

  it("covers the 17 write paths × changed / unchanged, pinned", () => {
    expect(PATHS).toHaveLength(17);
    expect(rows).toHaveLength(34);
  });

  it.each(rows)("$path · $side", ({ path, got, want }) => {
    expect(got, `eventsOf-ma-tran: thiếu ${path}`).toEqual(want);
  });

  it("keeps the free text of a custom field out, and a number in", () => {
    expect(
      run({ field: "customField", code: "phap_ly_rieng", value: "[Tên] 0900 000 003" }),
    ).toEqual([
      { kind: "DetailsChanged", change: { "customFields.phap_ly_rieng": { changed: true } } },
    ]);
    expect(run({ field: "customField", code: "so_cho_xe", value: 2 })).toEqual([
      { kind: "DetailsChanged", change: { "customFields.so_cho_xe": { from: 1, to: 2 } } },
    ]);
  });

  it("stores a custom field of an unknown kind by name only (allow-list, not deny-list)", () => {
    const next = applyChange(BASE, { field: "customField", code: "moi", value: "x" }, AT, () => ({
      ok: true,
    }));
    if (!next.ok) throw new Error("refused");
    expect(eventsOf(BASE, next.listing, { field: "customField", code: "moi", value: "x" })).toEqual(
      [{ kind: "DetailsChanged", change: { "customFields.moi": { changed: true } } }],
    );
  });

  it("writes one OwnerConfirmed and nothing else for the confirmation", () => {
    expect(run({ field: "ownerConfirmed" })).toEqual([{ kind: "OwnerConfirmed", change: {} }]);
  });

  it("never carries a name or a phone number, even when the free text has them", () => {
    const all = PATHS.flatMap((p) => run(p.changed, p.ctx));
    const text = JSON.stringify(all);
    expect(text).not.toContain("[Tên]");
    expect(text).not.toContain("0900 000");
  });

  it("gives a Created event its source", () => {
    expect(createdEvent({ kind: "File", importRunId: "run-1" })).toEqual({
      kind: "Created",
      change: { source: "File", importRunId: "run-1" },
    });
    expect(createdEvent({ kind: "Typed" })).toEqual({
      kind: "Created",
      change: { source: "Typed" },
    });
  });

  it("row NT-S: a Created event of a file keeps the status as the file wrote it, only when it is given (0100)", () => {
    const file = { kind: "File", importRunId: "run-1" } as const;
    expect(createdEvent({ ...file, statusWritten: "chữ của tệp" }).change).toEqual({
      source: "File",
      importRunId: "run-1",
      statusWritten: "chữ của tệp",
    });
    expect("statusWritten" in createdEvent(file).change).toBe(false);
  });
});

describe("xep-loai-du-truong", () => {
  it("classifies every property of the generated Listing type", () => {
    const generated = readFileSync(join(__dirname, "../../generated/ontology.ts"), "utf8");
    const block = generated.slice(generated.indexOf("export interface Listing {"));
    const body = block.slice(0, block.indexOf("\n}"));
    const props = [...body.matchAll(/^ {2}([a-zA-Z]+)\??:/gm)].map((m) => m[1]!);
    expect(props.length).toBeGreaterThan(20);
    const missing = props.filter((p) => !(p in FIELD_CLASS));
    expect(missing.map((p) => `xep-loai-du-truong: chưa xếp ${p}`)).toEqual([]);
  });
});

describe("mot-cho-ten-viec", () => {
  const KINDS_TEXT = ["PriceChanged", "StatusChanged", "DetailsChanged", "OwnerConfirmed"];
  const files = (dir: string): string[] =>
    readdirSync(dir).flatMap((f) => {
      const p = join(dir, f);
      return statSync(p).isDirectory() ? files(p) : /\.tsx?$/.test(f) ? [p] : [];
    });
  const src = join(__dirname, "../..");
  it("builds the event kinds and inserts events in one place each", () => {
    const outside: string[] = [];
    for (const f of files(src)) {
      if (/\.test\.tsx?$/.test(f) || f.includes("/generated/")) continue;
      const text = readFileSync(f, "utf8");
      const rel = f.slice(src.length + 1);
      if (!rel.endsWith("listings/events.ts") && KINDS_TEXT.some((k) => text.includes(`"${k}"`)))
        outside.push(`mot-cho-ten-viec: ${rel} dựng tên việc`);
      if (!rel.endsWith("listings/record-events.ts") && /insert into listing_events/i.test(text))
        outside.push(`mot-cho-ten-viec: ${rel} ghi thẳng vào sổ việc`);
    }
    expect(outside).toEqual([]);
  });
});

/**
 * The guard that ties E10 «trang-khach-khong-viec» to row 16 (G-3011-26): today no customer page exists, so the measure
 * is that only the API role reads the history and the sharing module never touches it. The day the sharing module
 * starts building the customer page's data (its server door, or a route outside the signed-in app), a test named
 * «trang-that-khong-mang-viec» must measure the real page; until then this guard goes red.
 */
function customerPageGuard(root: string): string[] {
  const exists = (p: string) => {
    try {
      statSync(join(root, p));
      return true;
    } catch {
      return false;
    }
  };
  const routes = exists("src/app")
    ? readdirSync(join(root, "src/app")).filter(
        (d) =>
          statSync(join(root, "src/app", d)).isDirectory() &&
          !["(app)", "api", "login"].includes(d),
      )
    : [];
  const building = exists("src/modules/sharing/server.ts") || routes.length > 0;
  if (!building) return [];
  const tests = (dir: string): string[] =>
    !exists(dir)
      ? []
      : readdirSync(join(root, dir)).flatMap((f) => {
          const p = join(dir, f);
          return statSync(join(root, p)).isDirectory()
            ? tests(p)
            : /\.(test|spec)\.tsx?$/.test(f)
              ? [readFileSync(join(root, p), "utf8")]
              : [];
        });
  const measured = [...tests("tests"), ...tests("src")].some((t) =>
    /(?:it|test)\(\s*["'`][^"'`]*trang-that-khong-mang-viec/.test(t),
  );
  return measured
    ? []
    : [
        `trang-khach-canh-hang-16: the customer page is being built (${routes.length ? `route ${routes.join(", ")}` : "src/modules/sharing/server.ts"}) without a test «trang-that-khong-mang-viec»`,
      ];
}

describe("trang-khach-canh-hang-16", () => {
  it("today no customer page is built, so the guard is quiet", () => {
    expect(customerPageGuard(join(__dirname, "../../.."))).toEqual([]);
  });
  it("break: a sharing server door with no real-page test turns it red; the test named after it makes it quiet", () => {
    const root = tempDir("trang-khach-");
    {
      mkdirSync(join(root, "src/modules/sharing"), { recursive: true });
      mkdirSync(join(root, "src/app/(app)"), { recursive: true });
      writeFileSync(join(root, "src/modules/sharing/server.ts"), "export {};\n");
      expect(customerPageGuard(root)).toEqual([
        "trang-khach-canh-hang-16: the customer page is being built (src/modules/sharing/server.ts) without a test «trang-that-khong-mang-viec»",
      ]);
      mkdirSync(join(root, "tests"), { recursive: true });
      writeFileSync(
        join(root, "tests/trang.test.ts"),
        'it("trang-that-khong-mang-viec: the real page carries no event", () => {});\n',
      );
      expect(customerPageGuard(root)).toEqual([]);
    }
  });
});
