// Row 19b (lich-su-muc-thue-phi), E10 / AC-10: what is now true is written down — the data model, the rule, the screen
// ledger and the correction in row 10's record.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import { label } from "@/modules/company-config";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const read = (path: string) => readFileSync(join(ROOT, path), "utf8");

describe("E10, AC-10", () => {
  it("mo-hinh-co-muc: FeeScheduleVersion và Listing.priceSetAt có trong mã sinh, khai riêng của ta, có nhãn và mục glossary", () => {
    const generated = read("src/generated/ontology.ts");
    expect(generated, "mo-hinh-co-muc: FeeScheduleVersion").toMatch(
      /export interface FeeScheduleVersion\b/,
    );
    expect(generated, "mo-hinh-co-muc: priceSetAt").toMatch(/priceSetAt\?: string/);
    expect(read("ontology/entities/FeeScheduleVersion.yaml")).toMatch(/^reso: none \(our own\)$/m);
    const labels = read("ontology/labels.yaml");
    for (const concept of ["FeeScheduleVersion", "PriceSetAt"]) {
      expect(labels, `mo-hinh-co-muc: ${concept}`).toMatch(
        new RegExp(`^  ${concept}:\\n(    .*\\n)*?    own: true`, "m"),
      );
      expect(label(concept as never), `mo-hinh-co-muc: ${concept}`).not.toBe(concept);
    }
    const glossary = read("ontology/glossary.md");
    expect(glossary, "mo-hinh-co-muc: FeeScheduleVersion").toContain("`FeeScheduleVersion`");
    expect(glossary, "mo-hinh-co-muc: PriceSetAt").toContain("`PriceSetAt`");
  });

  it("luat-ve-tay-theo-luc-dat: luật fee-net-to-seller nói tính theo mức lúc đặt giá", () => {
    const rule = read("ontology/entities/FeeItem.yaml")
      .split("- id: fee-net-to-seller")[1]!
      .split("- id:")[0]!;
    expect(rule, "luat-ve-tay-theo-luc-dat").toMatch(
      /version in force when the listing's price was set/,
    );
    expect(rule).toMatch(/Listing\.priceSetAt/);
  });

  it("so-man-co-khung: the company-layer screen ledger names the versions frame and FeeScheduleVersion", () => {
    const ledger = read("design/screens/company-layer.yaml");
    expect(ledger, "so-man-co-khung: Các mức đã áp").toContain("«Các mức đã áp»");
    expect(ledger, "so-man-co-khung: FeeScheduleVersion").toContain("FeeScheduleVersion");
    const inventory = read("design/screens/inventory.yaml");
    expect(inventory, "so-man-co-khung: dòng Về tay").toContain("record-net");
    expect(inventory, "so-man-co-khung: dòng Về tay").toContain("«mức cũ»");
  });

  it("dinh-chinh-hang-10: sổ bang-hang-du-lieu-that có dòng đính chính trỏ lich-su-muc-thue-phi", () => {
    const lines = read("_acceptance/bang-hang-du-lieu-that/decisions.jsonl")
      .split("\n")
      .filter(Boolean)
      .map((l) => JSON.parse(l) as { supersedes?: string; decision?: string });
    const fix = lines.find((l) => l.supersedes === "d-20261115T030930Z-14");
    expect(fix?.decision, "dinh-chinh-hang-10").toContain("lich-su-muc-thue-phi");
  });
});
