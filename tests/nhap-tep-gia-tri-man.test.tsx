// @vitest-environment jsdom
// E3 of row NT-C (nap-tep-doc-dung-gia-tri; AC-2, AC-3, AC-5, AC-6): the import screen says why a cell asks, lets a
// person pick the row of a repeated unit, and sums the new reasons up at the preview. The reader and markTable are
// real; the server is a fake that answers each preview with markTable's own table and records every call.
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { SessionRoles } from "@/modules/identity/ui";
import {
  markTable,
  PUT_IN_LISTING,
  valueKey,
  type Choices,
  type LayerView,
} from "@/modules/imports";
import { ImportWizard } from "@/modules/imports/ui";
import { IMPORT_COPY as C, PASTE_ADD_COPY } from "@/modules/imports/ui/copy";

const LAYER: LayerView = { labels: [], fields: [], aliases: [], templates: [] };
const MISSING = "no reason shown for an asked cell";

beforeAll(() => {
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
  Element.prototype.getAnimations ??= () => [];
  window.matchMedia ??= ((query: string) => ({
    matches: false,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    onchange: null,
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

type Body = { headers: string[]; rows: string[][]; choices: Choices };
function server() {
  const calls: { url: string; body: Body }[] = [];
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init?: RequestInit) => {
      if (!init?.method || init.method === "GET") return Response.json([]);
      const body = JSON.parse(String(init.body)) as Body;
      calls.push({ url, body });
      if (url.endsWith("/preview"))
        return Response.json(
          markTable(
            body,
            { layer: LAYER, today: "2026-12-17", units: new Map(), listed: new Set() },
            body.choices,
          ),
        );
      if (url === "/api/v1/imports") return Response.json({ id: "run-1" }, { status: 201 });
      if (url.endsWith("/batches")) return Response.json({ created: 1, done: true, learned: [] });
      return Response.json({}, { status: 404 });
    }),
  );
  return {
    calls,
    previews: () => calls.filter((c) => c.url.endsWith("/preview")).map((c) => c.body),
  };
}

const csv = (rows: readonly (readonly string[])[]) =>
  rows.map((r) => r.map((c) => `"${c.replaceAll('"', '""')}"`).join(",")).join("\n");

/** Opens the screen on a file and goes to one of its steps, counted from 1. */
async function open(rows: readonly (readonly string[])[], step: number) {
  const s = server();
  render(
    <SessionRoles roles={["ListAgent"]}>
      <ImportWizard />
    </SessionRoles>,
  );
  await act(async () => {
    fireEvent.change(screen.getByLabelText(C.drop), {
      target: { files: [new File([csv(rows)], "tep.csv")] },
    });
  });
  await waitFor(() => expect(s.previews()).toHaveLength(1));
  await goTo(step);
  return s;
}
async function goTo(step: number) {
  await act(async () => {
    fireEvent.click(screen.getAllByRole("tab")[step - 1]!);
  });
}

const HEAD = ["Mã căn", "Giá chào", "Diện tích", "Ghi chú"];
/** Sixty-two rows: a price far from the rest, an area Excel made a day, phones, an address and a repeated code. */
const NOTES: Record<number, string> = {
  3: "gọi 0900 000 001",
  8: "gọi 0900 000 002",
  20: "Số 12 ngõ 34 phố [Tên]",
  60: "gọi 0900 000 003",
};
const FILE = [
  HEAD,
  ...Array.from({ length: 62 }, (_, i) => {
    const row = i + 1;
    return [
      row === 40 ? "S1.01-0912" : `S1.01-09${String(row).padStart(2, "0")}`,
      row === 5 ? "46,5 tỷ" : "4,6 tỷ",
      row === 7 ? "08/05/2026" : "75,2",
      NOTES[row] ?? `ghi chú ${row}`,
    ];
  }),
];

const fieldsetOf = (text: string) => {
  const found = [...document.querySelectorAll("fieldset")].find((f) =>
    f.querySelector("legend")?.textContent?.includes(text),
  );
  if (!found) throw new Error(`no question about ${text}`);
  return found;
};
const reasonIn = (box: Element) => box.querySelector("[data-slot=ly-do]")?.textContent ?? "";
const rowButton = (box: HTMLElement, n: number) =>
  within(box).getByRole("button", { name: `Dòng ${n}` });
const repeated = () => document.querySelector("[data-slot=ma-trung]") as HTMLElement;
const pressed = () =>
  within(repeated())
    .getAllByRole("button")
    .map((b) => `${b.textContent}:${b.getAttribute("aria-pressed")}`);

describe("the questions say why", () => {
  it("a price far from its column names the middle price", async () => {
    await open(FILE, 3);
    expect(reasonIn(fieldsetOf("46,5 tỷ")), MISSING).toBe(
      "Xa các giá khác trong cột (ở giữa là 4,6 tỷ)",
    );
  });

  it("a number Excel turned into a day says so", async () => {
    await open(FILE, 3);
    expect(reasonIn(fieldsetOf("08/05/2026")), MISSING).toContain("Excel đã đổi");
  });

  it("a number read two ways says so; a text the machine cannot read says what to type", async () => {
    await open([HEAD, ["A-1", "4 tỷ", "1.250", ""], ["A-2", "chưa rõ", "75", ""]], 3);
    expect(reasonIn(fieldsetOf("1.250")), MISSING).toContain("hai cách");
    expect(reasonIn(fieldsetOf("chưa rõ")), MISSING).toContain("gõ kèm đơn vị");
  });

  it("personal data is one line a column and kind, with its count and no field to answer in", async () => {
    await open(FILE, 3);
    const lines = [...document.querySelectorAll("[data-slot=du-lieu-nguoi]")];
    expect(
      lines.map((l) => l.textContent),
      MISSING,
    ).toEqual([
      "Cột Ghi chú: 3 ô có số điện thoại — không vào tin, bản ghi che phần này",
      "Cột Ghi chú: 1 ô có địa chỉ — không vào tin, bản ghi che phần này",
    ]);
    for (const l of lines) expect(l.querySelector("input, button")).toBeNull();
    expect(document.body.textContent).not.toContain("0900");
  });

  it("a price typed for the far cell goes as an answer for this file, and the question leaves", async () => {
    const s = await open(FILE, 3);
    const input = within(fieldsetOf("46,5 tỷ")).getByRole("textbox");
    await act(async () => {
      fireEvent.change(input, { target: { value: "4,65 tỷ" } });
      fireEvent.blur(input);
    });
    await waitFor(() => expect(s.previews()).toHaveLength(2));
    expect(Object.values(s.previews()[1]!.choices.values)).toEqual([
      { value: "4,65 tỷ", remember: false },
    ]);
    await waitFor(() => expect(() => fieldsetOf("46,5 tỷ")).toThrow());
  });

  it("an answer to an old reason is still remembered for the company", async () => {
    const s = await open([HEAD, ["A-1", "chưa rõ", "75", ""]], 3);
    const input = within(fieldsetOf("chưa rõ")).getByRole("textbox");
    await act(async () => {
      fireEvent.change(input, { target: { value: "4 tỷ" } });
      fireEvent.blur(input);
    });
    await waitFor(() => expect(s.previews()).toHaveLength(2));
    expect(Object.values(s.previews()[1]!.choices.values)).toEqual([
      { value: "4 tỷ", remember: true },
    ]);
  });
});

describe("a cell that may hold a phone number", () => {
  const DOUBT = "Cọc 750.500.500";
  const doubtFile = [HEAD, ["A-1", "4 tỷ", "75", DOUBT], ["A-2", "4 tỷ", "75", "căn góc"]];
  const doubtBox = () => fieldsetOf(DOUBT);
  const buttons = () =>
    within(doubtBox())
      .getAllByRole("button")
      .map((b) => `${b.textContent}:${b.getAttribute("aria-pressed")}`);
  const press = async (name: string) => {
    const b = within(doubtBox()).getByRole("button", { name });
    b.focus();
    await act(async () => {
      fireEvent.click(b);
    });
  };

  it("shows the cell's own text, why it asks, and «left out» pressed", async () => {
    await open(doubtFile, 3);
    expect(reasonIn(doubtBox()), MISSING).toBe(
      "Có thể là số điện thoại, máy không chắc. Không chọn gì thì ô không vào tin.",
    );
    expect(buttons()).toEqual(["Không đưa vào tin:true", "Đưa vào tin:false"]);
    expect(within(doubtBox()).queryByRole("textbox")).toBeNull();
  });

  it("«Đưa vào tin» sends the machine's word for this file only; the question stays, and can be taken back", async () => {
    const s = await open(doubtFile, 3);
    await press(C.putIn);
    await waitFor(() => expect(s.previews()).toHaveLength(2));
    expect(s.previews()[1]!.choices.values).toEqual({
      [valueKey(3, DOUBT)]: { value: PUT_IN_LISTING, remember: false },
    });
    await waitFor(() => expect(buttons()).toEqual(["Không đưa vào tin:false", "Đưa vào tin:true"]));
    expect(document.activeElement?.textContent).toBe(C.putIn);
    await press(C.leaveOut);
    await waitFor(() => expect(s.previews()).toHaveLength(3));
    expect(s.previews()[2]!.choices.values).toEqual({});
    await waitFor(() => expect(buttons()).toEqual(["Không đưa vào tin:true", "Đưa vào tin:false"]));
  });

  it("taken in, a price keeps its own question; an empty box does not undo the press", async () => {
    const s = await open([HEAD, ["A-1", "LH 900000001", "75", ""]], 3);
    const box = () => fieldsetOf("LH 900000001");
    await act(async () => {
      fireEvent.click(within(box()).getByRole("button", { name: C.putIn }));
    });
    await waitFor(() => expect(within(box()).queryByRole("textbox")).not.toBeNull());
    expect(box().textContent).toContain("gõ kèm đơn vị");
    await act(async () => {
      fireEvent.blur(within(box()).getByRole("textbox"));
    });
    expect(s.previews()).toHaveLength(2);
    await act(async () => {
      const input = within(box()).getByRole("textbox");
      fireEvent.change(input, { target: { value: "4,6 tỷ" } });
      fireEvent.blur(input);
    });
    await waitFor(() => expect(s.previews()).toHaveLength(3));
    expect(Object.values(s.previews()[2]!.choices.values)).toEqual([
      { value: "4,6 tỷ", remember: false },
    ]);
  });

  it("the preview counts it apart from the sure phones", async () => {
    await open(doubtFile, 4);
    const items = [...document.querySelectorAll("[data-slot=o-can-nguoi] [data-why]")];
    expect(items.map((e) => e.textContent)).toEqual(["1 ô có thể là số điện thoại (dòng 1)"]);
  });
});

describe("the row of a repeated unit", () => {
  it("names both rows, the first one taken, and says once how rows are counted", async () => {
    await open(FILE, 3);
    expect(repeated(), MISSING).not.toBeNull();
    expect(repeated().querySelector("legend")!.textContent).toBe(
      "Mã S1.01-0912 có ở dòng 12 và 40 — lấy dòng nào?",
    );
    expect(pressed()).toEqual(["Dòng 12:true", "Dòng 40:false"]);
    expect(screen.getAllByText(/đếm từ dòng ngay dưới tiêu đề/)).toHaveLength(1);
  });

  it("a press sends that row for this file only, moves the mark and keeps the focus", async () => {
    const s = await open(FILE, 3);
    const button = rowButton(repeated(), 40);
    button.focus();
    await act(async () => {
      fireEvent.click(button);
    });
    await waitFor(() => expect(pressed()).toEqual(["Dòng 12:false", "Dòng 40:true"]));
    expect(s.previews()[1]!.choices.values).toEqual({
      "0|s1.01-0912": { value: "40", remember: false },
    });
    expect(document.activeElement).toBe(rowButton(repeated(), 40));
  });

  it("the rows are real buttons, so Enter and Space press them", async () => {
    await open(FILE, 3);
    for (const b of within(repeated()).getAllByRole("button")) {
      expect(b.tagName).toBe("BUTTON");
      expect(b.hasAttribute("disabled")).toBe(false);
      expect(b.tabIndex).toBe(0);
    }
  });

  it("two hundred repeated rows show eight buttons and the count of the others", async () => {
    await open([HEAD, ...Array.from({ length: 200 }, () => ["đã bán", "4 tỷ", "75", ""])], 3);
    expect(within(repeated()).getAllByRole("button")).toHaveLength(8);
    expect(repeated().textContent).toContain("và 192 dòng nữa");
  });
});

describe("the preview sums the reasons up", () => {
  const items = () =>
    [...document.querySelectorAll("[data-slot=o-can-nguoi] [data-why]")].map((e) => e.textContent);

  it("says how many cells each reason holds and the first rows, past the rows the list shows too", async () => {
    await open(FILE, 4);
    expect(items(), MISSING).toEqual([
      "1 ô giá lệch xa (dòng 5)",
      "1 ô Excel đổi thành ngày (dòng 7)",
      "3 ô có số điện thoại (dòng 3, 8, 60)",
      "1 ô có địa chỉ (dòng 20)",
      "1 dòng trùng mã (dòng 40)",
    ]);
  });

  it("names five rows at most", async () => {
    await open(
      [HEAD, ...Array.from({ length: 9 }, (_, i) => [`A-${i}`, "4 tỷ", "75", "gọi 0900 000 001"])],
      4,
    );
    expect(items(), MISSING).toEqual(["9 ô có số điện thoại (dòng 1, 2, 3, 4, 5…)"]);
  });

  it("an asked cell says its reason on hover and to a screen reader", async () => {
    await open(FILE, 4);
    const cell = document
      .querySelectorAll("div[role=listitem]")[4]!
      .querySelector('[data-why="price-far"]') as HTMLElement;
    expect(cell, MISSING).not.toBeNull();
    expect(cell.title).toBe("Cần người — Xa các giá khác trong cột (ở giữa là 4,6 tỷ)");
    expect(cell.querySelector(".sr-only")!.textContent).toContain("Xa các giá khác trong cột");
  });

  it("Áp is open while questions are left", async () => {
    const s = await open(FILE, 4);
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: /^Áp 61 dòng/ }));
    });
    await waitFor(() => expect(s.calls.some((c) => c.url === "/api/v1/imports")).toBe(true));
  });

  it("a file with none of the new reasons has no summary, no line of personal data and no row to pick", async () => {
    await open([HEAD, ["A-1", "4 tỷ", "75", "căn góc"], ["A-2", "chưa rõ", "75", ""]], 4);
    expect(document.querySelector("[data-slot=o-can-nguoi]")).toBeNull();
    expect(document.querySelector("[role=listitem] .sr-only")).toBeNull();
    await goTo(3);
    expect(document.querySelector("[data-slot=du-lieu-nguoi], [data-slot=ma-trung]")).toBeNull();
    expect(screen.queryByText(/đếm từ dòng ngay dưới tiêu đề/)).toBeNull();
  });
});

describe("the paste dialog has no question step", () => {
  it("has its own words for every new reason", () => {
    for (const why of [
      "price-far",
      "excel-date",
      "number-two-ways",
      "phone-in-cell",
      "phone-maybe",
      "address-in-cell",
      "duplicate-unit",
    ])
      expect(PASTE_ADD_COPY.why[why], why).toBeTruthy();
  });
});
