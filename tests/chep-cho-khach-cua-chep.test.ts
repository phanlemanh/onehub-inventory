// Roadmap row 16a (_acceptance/chep-cho-khach, AC-10, E10 rule layer) and row 12's watch (them-can E1, the customer
// page point): the one door of the sharing module that builds what a customer reads when a person copies or shares
// units. Given the ticked units, it drops every unit that may not go — «Chưa đủ để rao» (not ready to list), no longer
// offered (a deal under way, sold) — BEFORE the redaction rule runs, so no screen has to hide one (PRODUCT-INVARIANTS
// SP-4). Units come from the sample company, read through the same rule the write door uses. Written before the door.
import { describe, expect, it } from "vitest";

import { sampleInventoryData } from "@/app/(app)/inventory-sample-data";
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
