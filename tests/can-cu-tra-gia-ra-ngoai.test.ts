// Row 14b (can-cu-tra-gia), E9 — SP-4 by the import graph, not by searching strings: nothing that sends a listing out of
// the company (the sharing module, the device's share door, every file that copies text for a person to send) reaches,
// by any chain of imports, a file whose SQL reads or writes owner_floor_prices, nor the read of the comparables. The
// targets and the sources are derived from the code. Two controls: the «So giá» tab does reach both reads (through its
// fetch to the two routes), and a file planted in sharing that imports the floor reader is caught. Xem's owner part and
// the history import nothing of the tab. Pinned red message: «ra-ngoai: thư mục ra ngoài tới được giá đáy».
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { importGraph, rel, ROOT, sourceTexts, SRC } from "./import-walk";

/** SQL that names the table, not a comment that mentions it. */
const FLOOR_SQL = /\b(?:from|into|join|update|table)\s+owner_floor_prices\b/i;
/** The one read of the comparables: the function that answers them. */
const COMPARABLES_READ = /export\s+async\s+function\s+readComparables\b/;
/** A file that puts text in a person's hands to send: the clipboard or the device's share sheet. */
const COPIES = /navigator\.clipboard|\.writeText\(|from\s+['"]@\/lib\/share['"]/;

const text = sourceTexts();
const graph = importGraph(text);
const ALL = [...text.keys()];
const TARGETS = new Set(
  ALL.filter((f) => FLOOR_SQL.test(text.get(f)!) || COMPARABLES_READ.test(text.get(f)!)),
);
const isOutward = (f: string) =>
  f.startsWith(join(SRC, "modules", "sharing") + "/") ||
  f.startsWith(join(SRC, "lib", "share") + "/") ||
  COPIES.test(text.get(f) ?? "");
const SOURCES = ALL.filter(isOutward);
const MESSAGE = "ra-ngoai: thư mục ra ngoài tới được giá đáy";

const RECORD_PARTS = join(SRC, "modules/listings/ui/record-parts");
const TAB_FILES = new Set(ALL.filter((f) => /\/record-parts\/(?:floor|compare)-[^/]+$/.test(f)));

describe("ra-ngoai", () => {
  it("finds the floor and comparables reads, and the files that send out", () => {
    const targets = [...TARGETS].map(rel);
    expect(targets).toContain("src/modules/contacts/floor-prices.ts");
    expect(targets).toContain("src/modules/listings/comparables-read.ts");
    expect(SOURCES.map(rel)).toContain("src/modules/sharing/ui/send-copy.ts");
    expect(SOURCES.map(rel)).toContain("src/lib/share/index.ts");
  });

  it("the tab reaches both reads: its fetch names the two routes, and each route reaches its read", () => {
    const load = readFileSync(join(RECORD_PARTS, "compare-load.ts"), "utf8");
    for (const door of ["comparables", "floor-prices"]) {
      expect(load).toContain(`/api/v1/listings/\${listingId}/${door}`);
      const route = join(SRC, "app/api/v1/listings/[id]", door, "route.ts");
      expect(existsSync(route)).toBe(true);
      expect(
        graph.chain(route, TARGETS),
        `${door}: the route does not reach its read`,
      ).not.toBeNull();
    }
  });

  it.each(SOURCES.map(rel))("%s reaches no floor price and no comparables read", (source) => {
    expect(graph.chain(join(ROOT, source), TARGETS), MESSAGE).toBeNull();
  });

  it("a file planted in sharing that imports the floor reader is caught", () => {
    const planted = join(SRC, "modules/sharing/ui/planted.ts");
    const withPlant = new Map(text);
    withPlant.set(
      planted,
      'import { readFloorPrices } from "@/modules/contacts/server";\nexport const x = readFloorPrices;\n',
    );
    expect(isOutward(planted)).toBe(true);
    expect(importGraph(withPlant).chain(planted, TARGETS)).not.toBeNull();
  });

  it("Xem's record, its owner part and the history import nothing of the So gia tab directly", () => {
    // Direct imports: the record holds the call mode, so a transitive walk from it reaches the tab by design; the
    // screen check of the same rule is the e2e case «khong-o-xem».
    const xem = [
      join(SRC, "modules/listings/ui/listing-record-full.tsx"),
      join(RECORD_PARTS, "owner.tsx"),
      join(RECORD_PARTS, "history.tsx"),
    ];
    for (const file of xem) {
      const specs = [...text.get(file)!.matchAll(/from\s+['"]([^'"]+)['"]/g)].map((m) => m[1]!);
      expect(
        specs.filter((spec) => /(?:^|\/)(?:floor|compare)-[^/]+$/.test(spec)),
        "khong-o-xem: giá đáy hiện ở Lịch sử hay Xem",
      ).toEqual([]);
    }
    expect(TAB_FILES.size).toBeGreaterThan(0);
  });
});
