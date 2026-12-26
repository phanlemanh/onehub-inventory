// @vitest-environment jsdom
// Record don-mot-khoi-mot-kieu (row NQ-C), E8: the sentence of an import's question follows how it is answered, and three
// more sentences read as the contract says. The questions are markTable's own; the sentences are typed here by hand.
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it } from "vitest";

import { LOGIN_COPY } from "@/app/login/copy";
import { MEMBERS_COPY } from "@/app/(app)/settings/members/copy";
import { fold, label } from "@/modules/company-config";
import { markTable, NO_CHOICES, type Choices, type LayerView } from "@/modules/imports";
import { TARGET_CONCEPT, VALUE_CONCEPTS, type StandardTarget } from "@/modules/imports/targets";
import { IMPORT_COPY } from "@/modules/imports/ui/copy";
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
const OWN_NUMBER = "Số khoá";
/** A code that stands in two towers. */
const TWO_TOWERS = "0912";
const LAYER: LayerView = {
  labels: [],
  fields: [
    { code: "mau_cua", name: OWN, kind: "single_select", options: ["Đỏ", "Xanh"] },
    { code: "so_khoa", name: OWN_NUMBER, kind: "number", options: [] },
  ],
  aliases: [],
  templates: [],
};
const headerOf = (t: StandardTarget) => label(TARGET_CONCEPT[t]);
/** The step of values as the wizard draws it, on markTable's own table. */
function Step({
  headers,
  rows,
  price,
}: {
  headers: string[];
  rows: string[][];
  /** The person said the second column is the price: a header of a price per m² is not taken for one alone. */
  price?: boolean | undefined;
}) {
  const [choices, choose] = useState<Choices>({
    ...NO_CHOICES,
    ...(price ? { columns: { 1: { target: { standard: "Listing.listPrice" as const } } } } : {}),
  });
  const unit = (code: string) => ({
    kind: "catalog" as const,
    via: "catalog" as const,
    unitKeys: code === TWO_TOWERS ? ["k-1", "k-2"] : [`k-${code}`],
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

const TYPES = /(^|[^\p{L}])gõ([^\p{L}]|$)/iu;
/** Every box on screen, also those of a part that opens: what is read in it outside its buttons, and how it is answered. */
const boxesDrawn = () =>
  [...document.querySelectorAll<HTMLElement>("fieldset")].map((box) => {
    const words = box.cloneNode(true) as HTMLElement;
    for (const el of words.querySelectorAll("button, details")) el.remove();
    return {
      says: words.textContent ?? "",
      buttons: box.querySelectorAll("button").length,
      inputs: [...box.querySelectorAll("input")].filter((i) => i.closest("fieldset") === box)
        .length,
    };
  });
async function drawFile(headers: string[], rows: string[][], price?: boolean) {
  await act(async () => {
    render(<Step headers={headers} rows={rows} price={price} />);
  });
  return boxesDrawn();
}
const PRICE = headerOf("Listing.listPrice");
const AREA = headerOf("Unit.livingArea");
const NOTE = "Ghi chú";
const rowsOf = (n: number, row: (i: number) => string[]) =>
  Array.from({ length: n }, (_, i) => row(i));

describe("every kind of question of an import (AC-9)", () => {
  /** A file that makes the one question, how it is answered, and the words it is read by. */
  const KINDS: Record<
    string,
    { headers: string[]; rows: string[][]; price?: boolean; by: "press" | "type"; reads: string }
  > = {
    "one unit on two rows": {
      headers: [CODE, NOTE],
      rows: [
        ["A-1", "một"],
        ["A-1", "hai"],
      ],
      by: "press",
      reads: "Mã A-1 có ở dòng 1 và 2. Chọn dòng lấy vào.",
    },
    "a code in two towers": {
      headers: [CODE, NOTE],
      rows: [[TWO_TOWERS, "một"]],
      by: "press",
      reads: `«${TWO_TOWERS}» ở cột ${label("Unit")} · 1 ô. Chọn đúng căn.`,
    },
    "rows that say sold": {
      headers: [CODE, headerOf("Listing.legalStatus")],
      rows: [["A-1", "Sổ hồng, đã bán"]],
      by: "press",
      reads: "Máy không tự đổi. Chọn nhận hoặc bỏ. Chưa nhận thì các dòng giữ như tệp ghi.",
    },
    "a price far from its column": {
      headers: [CODE, PRICE],
      rows: rowsOf(62, (i) => [`A-${i + 1}`, i === 5 ? "46,5 tỷ" : "4,6 tỷ"]),
      by: "type",
      reads: "Xa các giá khác trong cột (ở giữa là 4,6 tỷ) — gõ lại giá đúng",
    },
    "a price per square metre": {
      headers: [CODE, "Giá/m2"],
      price: true,
      rows: [["A-1", "75 triệu"]],
      by: "type",
      reads: "gõ giá cả căn",
    },
    "a day Excel made": {
      headers: [CODE, AREA],
      rows: rowsOf(12, (i) => [`A-${i + 1}`, i === 5 ? "08/05/2026" : "75,2"]),
      by: "type",
      reads: "gõ lại đúng như lúc đầu",
    },
    "a number read two ways": {
      headers: [CODE, AREA],
      rows: [["A-1", "1.250"]],
      by: "type",
      reads: "gõ liền nếu là hàng nghìn",
    },
    "a floor": {
      headers: [CODE, headerOf("Unit.floor")],
      rows: [["A-1", "chữ lạ"]],
      by: "type",
      reads: "gõ lại bằng chữ số",
    },
    "a day": {
      headers: [CODE, headerOf("Listing.lastConfirmedAt")],
      rows: [["A-1", "chữ lạ"]],
      by: "type",
      reads: "gõ đủ ngày/tháng/năm",
    },
    "a column of the company, of another kind": {
      headers: [CODE, OWN_NUMBER],
      rows: [["A-1", "chữ lạ"]],
      by: "type",
      reads: "Không đúng kiểu của cột này — gõ lại cho đúng",
    },
  };
  it.each(Object.entries(KINDS))("%s", async (name, { headers, rows, price, by, reads }) => {
    const boxes = await drawFile(headers, rows, price);
    const box = boxes.find((b) => b.says.includes(reads));
    expect(box, `no question that reads «${reads}» in ${JSON.stringify(boxes)}`).toBeTruthy();
    if (by === "press") {
      expect(box!.inputs, name).toBe(0);
      expect(box!.buttons, name).toBeGreaterThan(1);
      expect(box!.says, `not told to choose: ${name}`).toContain("Chọn");
      if (TYPES.test(box!.says)) throw new Error(`told to type where only buttons answer: ${name}`);
    } else {
      expect([box!.inputs, box!.buttons], name).toEqual([1, 0]);
      expect(box!.says, `not told to type: ${name}`).toMatch(TYPES);
      expect(box!.says, `told to choose where only a box answers: ${name}`).not.toMatch(/chọn/i);
    }
  });
});

describe("the rows of a unit off the market, answered one by one (AC-9)", () => {
  const NEEDS = "Cần lý do ngừng. Chưa chọn thì căn ở «Chưa đủ để rao».";
  it("each row is told to type; the one answer for all of them keeps its sentence", async () => {
    const boxes = await drawFile(
      [CODE, headerOf(STATUS)],
      [
        ["A-1", "Ngừng hẳn"],
        ["A-2", "Ngừng hẳn"],
      ],
    );
    const typed = boxes.filter((b) => b.inputs > 0);
    expect(typed, JSON.stringify(boxes)).toHaveLength(2);
    for (const row of typed) {
      expect(row.buttons).toBe(0);
      expect(row.says, "a row with a box is not told to type").toMatch(TYPES);
      expect(
        row.says.endsWith(`${NEEDS} Dòng này khác cả nhóm thì gõ trạng thái đúng.`),
        row.says,
      ).toBe(true);
    }
    const [all] = boxes.filter((b) => b.buttons > 0);
    expect(all!.says.endsWith(NEEDS), all!.says).toBe(true);
    expect(all!.says).not.toMatch(TYPES);
  });
});

describe("a row whose status column says otherwise (AC-9)", () => {
  it("offers no answer, so it neither says to type nor to choose", async () => {
    await drawFile(
      [CODE, headerOf("Listing.legalStatus"), headerOf(STATUS)],
      [["A-1", "Sổ hồng, đã bán", "Đang bán"]],
    );
    await act(async () =>
      fireEvent.click(screen.getByRole("button", { name: IMPORT_COPY.acceptProposal })),
    );
    const box = boxesDrawn().find((b) => b.says.endsWith(IMPORT_COPY.againstCell));
    expect(box, JSON.stringify(boxesDrawn())).toMatchObject({ buttons: 0, inputs: 0 });
    expect(box!.says).not.toMatch(/gõ|Chọn/);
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
