// Row 14 (hom-nay), E12c: the fresh-stock line at the head of Today, from the two counts of the list's rule. Four cells:
// nothing kept draws no line; all fresh; none fresh; some due.
import { describe, expect, it } from "vitest";

import { LABELS, type ConceptCode } from "@/generated/labels";
import { resultLine } from "@/modules/workspace/ui/today-copy";

const w = (code: ConceptCode) => (LABELS[code] as { pref: string }).pref;

describe("fresh-stock line (row 14)", () => {
  it("hang-tuoi-4-o", () => {
    const cells: [number, number, string | null][] = [
      [0, 0, null],
      [5, 0, "Hàng tươi 5/5 căn"],
      [5, 5, "Hàng tươi 0/5 căn · còn 5 căn nên gọi"],
      [5, 2, "Hàng tươi 3/5 căn · còn 2 căn nên gọi"],
    ];
    for (const [held, due, line] of cells) {
      expect(resultLine(held, due, w), `hang-tuoi-4-o: N=${held} M=${due}`).toBe(line);
    }
  });
});
