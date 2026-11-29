// Row 19b (lich-su-muc-thue-phi), E9 / AC-9 at the customer page (SP-4): the price-set time, Về tay, fee item codes, rates
// and the «theo mức» line are internal. The customer page itself is built by row 16; until then this test reads every
// file in the scope SP-4 declares (PRODUCT-INVARIANTS.md: src/app/s/**, src/modules/sharing/ui/**) plus the sharing
// module's door, and fails naming the first internal word found. The positive control runs the same scan on an internal
// file that must carry those words, so a scan that reads nothing cannot pass.
import {
  existsSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

const ROOT = fileURLToPath(new URL("..", import.meta.url));

/** The customer-page scope of SP-4, and the sharing module's public door. */
const SCOPE = ["src/app/s", "src/modules/sharing/ui", "src/modules/sharing/index.ts"];

/** Each forbidden word, by the name the failure gives. */
const FORBIDDEN: [string, RegExp][] = [
  ["price_set_at", /price_set_at|priceSetAt|PriceSetAt/],
  ["ve-tay", /netToSeller|NET_TO_SELLER|NetToSeller|withFees/],
  ["ma-khoan-ti-le", /rateBasisPoints|FeeItemValue|FeeScheduleVersion|feeVersionAt|company_fee_/],
  ["theo-muc", /theo mức|FEE_VERSIONS_COPY/],
];

function files(path: string): string[] {
  if (!existsSync(path)) return [];
  if (!statSync(path).isDirectory()) return /\.tsx?$/.test(path) ? [path] : [];
  return readdirSync(path).flatMap((name) => files(join(path, name)));
}

/** The first internal word found under `paths`, as «<word>: <file>», or null. */
export function firstInternal(paths: readonly string[]): string[] {
  const found: string[] = [];
  for (const [word, re] of FORBIDDEN) {
    for (const file of paths.flatMap(files)) {
      if (/\.test\.tsx?$/.test(file)) continue;
      if (re.test(readFileSync(file, "utf8"))) {
        found.push(`${word}: ${file.slice(ROOT.length)}`);
        break;
      }
    }
  }
  return found;
}

describe("ranh-gioi-khach (E9, AC-9)", () => {
  it("the customer-page scope carries no price-set time, Về tay, item code, rate or «theo mức»", () => {
    const scanned = SCOPE.map((p) => join(ROOT, p)).flatMap(files);
    expect(scanned.length, "ranh-gioi-khach: no file read").toBeGreaterThan(0);
    const found = firstInternal(SCOPE.map((p) => join(ROOT, p)));
    for (const [word] of FORBIDDEN) {
      expect(
        found.filter((f) => f.startsWith(`${word}:`)),
        `ranh-gioi-khach: ${word}`,
      ).toEqual([]);
    }
  });

  it("positive control: the same scan finds every word in the inventory's internal fee join and frame", () => {
    const found = firstInternal([
      join(ROOT, "src/app/(app)/inventory-fees.ts"),
      join(ROOT, "src/modules/listings/inventory-read.ts"),
      join(ROOT, "src/modules/company-config/ui/fee-copy.ts"),
      join(ROOT, "src/modules/company-config/ui/fee-versions-part.tsx"),
    ]).map((f) => f.split(":")[0]);
    expect(found).toEqual(FORBIDDEN.map(([w]) => w));
  });

  it("pha-thu-khach-thay-ve-tay: a customer-page file that carries the price-set time is caught", () => {
    const dir = mkdtempSync(join(tmpdir(), "ranh-gioi-khach-"));
    try {
      writeFileSync(
        join(dir, "page.tsx"),
        "export const row = { listPrice: 1, priceSetAt: null };\n",
      );
      const found = firstInternal([dir, ...SCOPE.map((p) => join(ROOT, p))]);
      expect(found.some((f) => f.startsWith("price_set_at:"))).toBe(true);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
