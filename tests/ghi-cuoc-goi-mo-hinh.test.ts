// Row 14a (ghi-cuoc-goi), AC-8: the concept OwnerCall and its outcomes are in the model with their labels, and the
// one list of outcomes the code uses is the model's list. Row DT-2 took the six to fourteen, one list for every status;
// row ZL-6 added the fifteenth, which the ordinary door of a call refuses. Pinned red message: «khai-niem-cuoc-goi: …».
import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { LABELS, type ConceptCode } from "@/generated/labels";
import {
  OUTCOMES_BY_STATUS,
  OWNER_CALL_DOOR_OUTCOMES,
  OWNER_CALL_OUTCOMES,
  outcomeLabelCode,
} from "@/modules/listings";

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
  it("the code's outcomes are the model's fifteen, in order", () => {
    expect(
      modelOutcomes,
      "khai-niem-cuoc-goi: tập kết quả trong mô hình không phải mười lăm",
    ).toHaveLength(15);
    expect([...OWNER_CALL_OUTCOMES], "khai-niem-cuoc-goi: mã lệch tập kết quả của mô hình").toEqual(
      modelOutcomes,
    );
  });

  it("a phone call keeps its fourteen: a raised price comes from a message of the owner only", () => {
    const phone = modelOutcomes.filter((outcome) => outcome !== "PriceRaised");
    expect(
      phone,
      "khai-niem-cuoc-goi: kết quả của cuộc gọi thường không phải mười bốn",
    ).toHaveLength(14);
    expect(
      [...OWNER_CALL_DOOR_OUTCOMES],
      "khai-niem-cuoc-goi: cửa ghi cuộc gọi thường lệch mười bốn kết quả",
    ).toEqual(phone);
    expect(
      Object.values(OUTCOMES_BY_STATUS).flat(),
      "khai-niem-cuoc-goi: màn gọi thường có thêm lựa chọn «Tăng giá»",
    ).not.toContain("PriceRaised");
  });

  // Row ZL-6: taken out of the model and generated anew, code and model would still agree, and nobody would be told.
  it("where a call came from, what a reply leaves and the three things done with it are in the model", () => {
    const said = (path: string) => readFileSync(`ontology/${path}`, "utf8");
    expect(entity, "khai-niem-cuoc-goi: thiếu nguồn").toMatch(/values: \[Call, ZaloMessage\]/);
    const labels = LABELS as Record<string, { pref?: string }>;
    for (const name of [
      "OwnerReplySuggestion",
      "OwnerReplyRecord",
      "OwnerReplyDismissal",
      "OwnerReplyReading",
    ]) {
      expect(said(`entities/${name}.yaml`), `khai-niem-cuoc-goi: thiếu ${name}`).toContain(
        `name: ${name}\n`,
      );
      expect(labels[name]?.pref, `khai-niem-cuoc-goi: thiếu nhãn của ${name}`).toBeTruthy();
    }
    const actions = said("actions.yaml");
    for (const [name, of] of [
      ["readOwnerReply", "OwnerReplySuggestion"],
      ["recordOwnerReply", "OwnerReplyRecord"],
      ["setReplyReading", "OwnerReplyReading"],
    ] as const)
      expect(
        new RegExp(`^  - name: ${name}\\n(?:    .*\\n)*?    entity: ${of}$`, "m").test(actions),
        `khai-niem-cuoc-goi: thiếu thao tác ${name}`,
      ).toBe(true);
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
