// @vitest-environment jsdom
// Record don-mot-khoi-mot-kieu (row NQ-C), E8: the sentence of an import's question follows how it is answered, and three
// more sentences read as the contract says. The questions are markTable's own; the sentences are typed here by hand.
import { act, cleanup, render } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it } from "vitest";

import { LOGIN_COPY } from "@/app/login/copy";
import { MEMBERS_COPY } from "@/app/(app)/settings/members/copy";
import { fold, label } from "@/modules/company-config";
import { markTable, NO_CHOICES, type Choices, type LayerView } from "@/modules/imports";
import { TARGET_CONCEPT, VALUE_CONCEPTS, type StandardTarget } from "@/modules/imports/targets";
import { ValueQuestions } from "@/modules/imports/ui/value-questions";
import { savedViewCopy } from "@/modules/listings/ui/saved-view-copy";

afterEach(cleanup);

const LABELS_OF_VIEWS = {
  view: label("SavedView"),
  add: label("AddSavedView"),
  save: label("SaveView"),
  saveChanges: label("SaveViewChanges"),
  saveAsNew: label("SaveAsNewView"),
  rename: label("RenameView"),
  remove: label("RemoveView"),
  unit: label("Unit"),
  inventory: label("Inventory"),
};
const CODE = "Mã căn";
const OWN = "Màu cửa";
const LAYER: LayerView = {
  labels: [],
  fields: [{ code: "mau_cua", name: OWN, kind: "single_select", options: ["Đỏ", "Xanh"] }],
  aliases: [],
  templates: [],
};
const headerOf = (t: StandardTarget) => label(TARGET_CONCEPT[t]);
/** The step of values as the wizard draws it, on markTable's own table. */
function Step({ headers, rows }: { headers: string[]; rows: string[][] }) {
  const [choices, choose] = useState<Choices>(NO_CHOICES);
  const unit = (code: string) => ({
    kind: "catalog" as const,
    via: "catalog" as const,
    unitKeys: [`k-${code}`],
  });
  const marked = markTable(
    { headers, rows },
    {
      layer: LAYER,
      today: "2026-12-22",
      units: new Map(rows.map((r) => [fold(r[0]!), unit(r[0]!)])),
      listed: new Set<string>(),
    },
    choices,
  );
  return <ValueQuestions marked={marked} rows={rows} choices={choices} choose={choose} />;
}
/** One file with one odd cell in one column; the boxes that ask about it. */
async function ask(header: string, value: string) {
  await act(async () => {
    render(<Step headers={[CODE, header]} rows={[["A-1", value]]} />);
  });
  return [...document.querySelectorAll<HTMLElement>("fieldset")].map((box) => ({
    says: box.querySelector('[data-slot="ly-do"]')?.textContent ?? "",
    buttons: box.querySelectorAll("button").length,
    // The rows one by one, closed under the one answer of their group, are typed and speak for themselves.
    inputs: [...box.querySelectorAll("input")].filter((i) => i.closest("fieldset") === box).length,
  }));
}

const UNKNOWN_CHOOSE = "Máy chưa hiểu chữ này. Chọn cách hiểu đúng.";
const UNKNOWN_TYPE = "Máy chưa hiểu chữ này — gõ cách viết đúng";
const CLOSED = Object.keys(VALUE_CONCEPTS) as StandardTarget[];
const STATUS: StandardTarget = "Listing.standardStatus";

describe("the questions of an import (AC-9)", () => {
  const columns = [
    ...CLOSED.filter((t) => t !== STATUS).map(headerOf),
    headerOf("Unit.directionFaces"),
    OWN,
  ];
  it.each(columns)("«%s»: an unknown word answered with buttons says to choose", async (header) => {
    const boxes = await ask(header, "chữ lạ");
    expect(boxes, header).toHaveLength(1);
    const [box] = boxes;
    expect(box!.buttons, `no buttons drawn: ${header}`).toBeGreaterThan(1);
    expect(box!.inputs).toBe(0);
    if (box!.says.includes("gõ"))
      throw new Error(`told to type where only buttons answer: ${header}`);
    expect(box!.says).toBe(UNKNOWN_CHOOSE);
  });

  it("the status column keeps its three sentences, each with «Chọn»", async () => {
    const said: string[] = [];
    for (const word of ["chữ lạ", "Đã bán", "Ngừng hẳn"]) {
      const boxes = await ask(headerOf(STATUS), word);
      const answered = boxes.filter((b) => b.buttons > 0);
      expect(answered.length, word).toBeGreaterThan(0);
      for (const b of answered) {
        if (b.says.includes("gõ"))
          throw new Error(`told to type where only buttons answer: ${headerOf(STATUS)}`);
        said.push(b.says);
      }
      cleanup();
    }
    expect(said).toEqual([
      "Máy chưa biết chữ này. Chọn một trạng thái; chưa chọn thì căn ở «Chưa đủ để rao».",
      "Căn mới nạp chưa đặt được trạng thái này. Chọn trạng thái khác; chưa chọn thì căn ở «Chưa đủ để rao».",
      "Cần lý do ngừng. Chưa chọn thì căn ở «Chưa đủ để rao».",
    ]);
  });

  it("a cell answered in a box to type still says to type", async () => {
    // A cell that may hold a phone number has no buttons, whatever its column.
    for (const [header, value, says] of [
      [headerOf("Listing.furnished"), "chữ lạ 0900 000 012", UNKNOWN_TYPE],
      [
        headerOf("Listing.listPrice"),
        "chữ lạ",
        "Chưa đọc ra số tiền — gõ kèm đơn vị, như «4,65 tỷ»",
      ],
      [headerOf("Unit.bedroomsTotal"), "chữ lạ", "Chưa đọc ra số — gõ lại bằng chữ số"],
    ] as const) {
      const [box] = await ask(header, value);
      expect([box!.inputs, box!.buttons], header).toEqual([1, 0]);
      expect(box!.says).toBe(says);
      cleanup();
    }
  });
});

describe("three more sentences (AC-9)", () => {
  it("removing a view names the list it leaves", () => {
    const copy = JSON.stringify(savedViewCopy(LABELS_OF_VIEWS).removeWhat("Góc A"));
    expect(copy).toContain("sẽ mất khỏi danh sách góc nhìn.");
    expect(copy).not.toContain("cột thứ hai");
  });
  it("the three waiting labels end with «…»", () => {
    expect([LOGIN_COPY.sending, LOGIN_COPY.signingIn, MEMBERS_COPY.sending]).toEqual([
      "Đang gửi…",
      "Đang vào…",
      "Đang gửi…",
    ]);
  });
});
