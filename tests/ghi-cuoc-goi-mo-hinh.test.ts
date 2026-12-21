// Row 14a (ghi-cuoc-goi), AC-8: the concept OwnerCall and its outcomes are in the model with their labels, and the
// one list of outcomes the code uses is the model's list. Row DT-2 took the six to fourteen, one list for every status. Pinned red message: «khai-niem-cuoc-goi: …».
import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { LABELS, type ConceptCode } from "@/generated/labels";
import { OWNER_CALL_OUTCOMES, outcomeLabelCode } from "@/modules/listings";

// The repository has no YAML reader: the outcome's value list is read as written in the entity file, on one line or
// several.
const entity = readFileSync("ontology/entities/OwnerCall.yaml", "utf8");
const modelOutcomes = (
  /^ {2}outcome:\n(?: {4}.*\n)*? {4}values:\s*\[([^\]]*)\]/m.exec(entity)?.[1] ?? ""
)
  .split(",")
  .map((v) => v.trim())
  .filter(Boolean);

describe("khai-niem-cuoc-goi", () => {
  it("the code's outcomes are the model's fourteen, in order", () => {
    expect(
      modelOutcomes,
      "khai-niem-cuoc-goi: tập kết quả trong mô hình không phải mười bốn",
    ).toHaveLength(14);
    expect([...OWNER_CALL_OUTCOMES], "khai-niem-cuoc-goi: mã lệch tập kết quả của mô hình").toEqual(
      modelOutcomes,
    );
  });

  it("the concept and every outcome have a label", () => {
    const labels = LABELS as Record<string, { pref?: string }>;
    expect(labels["OwnerCall"]?.pref, "khai-niem-cuoc-goi: thiếu nhãn của khái niệm").toBeTruthy();
    for (const outcome of modelOutcomes) {
      const code = outcomeLabelCode(outcome as (typeof OWNER_CALL_OUTCOMES)[number]);
      expect(
        labels[code as ConceptCode]?.pref,
        `khai-niem-cuoc-goi: thiếu nhãn của kết quả ${outcome}`,
      ).toBeTruthy();
    }
  });

  it("the glossary names the concept", () => {
    expect(
      readFileSync("ontology/glossary.md", "utf8"),
      "khai-niem-cuoc-goi: thiếu dòng từ điển",
    ).toMatch(/OwnerCall/);
  });
});
