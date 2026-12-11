// Roadmap row 16a (_acceptance/chep-cho-khach, AC-10, E10 rule layer) and row 12's watch (them-can E1, the customer
// page point): the one door of the sharing module that builds what a customer reads when a person copies or shares
// units. Given the ticked units, it drops every unit that may not go — «Chưa đủ để rao» (not ready to list), no longer
// offered (a deal under way, sold) — BEFORE the redaction rule runs, so no screen has to hide one (PRODUCT-INVARIANTS
// SP-4). Units come from the sample company, read through the same rule the write door uses. Written before the door.
import { describe, expect, it } from "vitest";

import { sampleInventoryData } from "@/app/(app)/inventory-sample-data";
import { catalogAttributesOf } from "@/app/(app)/inventory-view";
import type { Listing } from "@/generated/ontology";
import {
  customerCopies,
  notSendableWhy,
  publicUnit,
  publicUnitText,
  type PublicWords,
} from "@/modules/sharing";

const WORDS: PublicWords = {
  subType: {
    Condominium: "Căn hộ",
    Townhouse: "Nhà phố",
    "Single Family Residence": "Biệt thự",
    "Unimproved Land": "Đất",
  },
  furnished: {
    Furnished: "Đầy đủ nội thất",
    Partially: "Một phần nội thất",
    Unfurnished: "Không nội thất",
  },
  bedrooms: "phòng ngủ",
  building: "Toà",
  project: "Dự án",
  direction: "Hướng",
  floor: "Tầng",
  band: { low: "thấp", middle: "trung", high: "cao" },
  price: "Giá chào",
};

const SAMPLE: readonly Listing[] = sampleInventoryData().current;
const first = (why: ReturnType<typeof notSendableWhy>) => {
  const found = SAMPLE.find((l) => notSendableWhy(l) === why);
  if (!found) throw new Error(`the sample company has no unit whose send check is ${String(why)}`);
  return found;
};

describe("cửa chép cho khách — căn không gửi được không tới phần khách đọc (E10, them-can E1)", () => {
  const go = SAMPLE.filter((l) => notSendableWhy(l) === null).slice(0, 2);
  const notReady = first("not-ready");
  const notActive = first("not-active");

  it("keeps only the units that may go, in the order given, each with the rule's own text", () => {
    expect(go).toHaveLength(2);
    const out = customerCopies([notReady, go[0]!, notActive, go[1]!], WORDS);
    for (const l of [notReady, notActive])
      expect(
        out.some((c) => c.id === l.id),
        `unsendable unit reached the copy: ${l.id} (${notSendableWhy(l)})`,
      ).toBe(false);
    expect(out.map((c) => c.id)).toEqual([go[0]!.id, go[1]!.id]);
    for (const [i, l] of go.entries())
      expect(out[i]!.copyText).toBe(publicUnitText(publicUnit(l), WORDS));
  });

  it("gives nothing when no ticked unit may go", () => {
    expect(customerCopies([notReady, notActive], WORDS)).toEqual([]);
    expect(customerCopies([], WORDS)).toEqual([]);
  });
});

// The grid shows a unit's effective attributes: the listing's own value, else its catalog unit's (row 3h, ontology
// rule own-value-beats-catalog). The copy reads the same five through the same rule, or a customer would receive less
// than the person sees on the grid (seen at the scope gate: the sample units copied with no sub type, bedrooms, area,
// direction or floor, because their listings hold no own value of the five).
describe("cửa chép cho khách — năm thuộc tính của căn đọc như Bảng hàng (AC-1)", () => {
  const catalog = catalogAttributesOf(sampleInventoryData());
  const go = SAMPLE.filter((l) => notSendableWhy(l) === null);
  const withCatalog = go.find((l) => {
    const c = catalog[l.id];
    return (
      l.bedroomsTotal == null && c?.bedroomsTotal != null && c.floor != null && c.livingArea != null
    );
  });

  it("fills the five from the catalog unit when the listing holds no own value", () => {
    if (!withCatalog)
      throw new Error("the sample company has no sendable unit whose five come from the catalog");
    const c = catalog[withCatalog.id]!;
    const [out] = customerCopies([withCatalog], WORDS, catalog);
    expect(out?.copyText, `copy of ${withCatalog.id} lacks the catalog's bedrooms`).toContain(
      `${c.bedroomsTotal} phòng ngủ`,
    );
    expect(out?.copyText, `copy of ${withCatalog.id} lacks the floor band`).toMatch(
      /Tầng (thấp|trung|cao)/,
    );
    expect(out?.copyText).not.toContain(String(c.floor));
  });

  it("keeps the listing's own value over the catalog's", () => {
    if (!withCatalog) throw new Error("no fixture");
    const own: Listing = { ...withCatalog, bedroomsTotal: 9, bedroomsTotalSource: "Typed" };
    const [out] = customerCopies([own], WORDS, catalog);
    expect(out?.copyText).toContain("9 phòng ngủ");
  });
});
