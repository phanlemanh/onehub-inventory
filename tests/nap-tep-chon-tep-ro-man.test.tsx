// @vitest-environment jsdom
// E2 of row NT-P (nap-tep-chon-tep-ro): the first step of the real import screen — the «Chọn tệp» button and the file
// row with «Đổi tệp» (CF1), the quick preview as a table with straight columns (CF2), and the notes on spreadsheet error
// cells and broken headers (CF3). The reader is real (a case may hold it); the server is a fake that records every call.
// The matrix (1)–(11) is written before the code; red on main 847db93a: (1) 'no choose button', (7) 'preview is not a
// table'.
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { SessionRoles } from "@/modules/identity/ui";
import { markTable, type Choices, type LayerView, type MarkedTable } from "@/modules/imports";
import { ImportWizard } from "@/modules/imports/ui";
import { IMPORT_COPY as C, PROBLEM_WORDS } from "@/modules/imports/ui/copy";
import { FILE_WORDS as W } from "@/modules/imports/ui/file-words";

import { CHO } from "./e2e/nut-cho-ban-do";
import { xlsxOf, type SheetSpec } from "./fixtures/nhap-excel/xlsx-sinh";

// The reader stays real; a case may hold it until the case lets go, to see the step while the file is read.
const hold = vi.hoisted(() => ({ gate: null as Promise<void> | null, reads: 0 }));
vi.mock("@/modules/imports/read-file", async (load) => {
  const real = await load<typeof import("@/modules/imports/read-file")>();
  return {
    ...real,
    readTable: async (...args: Parameters<typeof real.readTable>) => {
      hold.reads += 1;
      if (hold.gate) await hold.gate;
      return real.readTable(...args);
    },
  };
});

const DIR = join(import.meta.dirname, "fixtures", "nhap-excel");
const fixture = (name: string) => readFileSync(join(DIR, name));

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
  vi.restoreAllMocks();
  hold.gate = null;
  hold.reads = 0;
});

type Body = { headers: string[]; rows: string[][]; choices: Choices };

const LAYER: LayerView = { labels: [], fields: [], aliases: [], templates: [] };

/** The server: every call's body kept; the preview marked by the real rule, so step 2 names the columns it was sent. */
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
            { headers: body.headers, rows: body.rows },
            { layer: LAYER, today: "2026-12-21", units: new Map(), listed: new Set() },
            body.choices,
          ) satisfies MarkedTable,
        );
      return Response.json({}, { status: 404 });
    }),
  );
  return { previews: () => calls.filter((c) => c.url.endsWith("/preview")).map((c) => c.body) };
}

const mount = () =>
  render(
    <SessionRoles roles={["ListAgent"]}>
      <ImportWizard />
    </SessionRoles>,
  );

const input = () => screen.getByLabelText(C.drop) as HTMLInputElement;
async function choose(name: string, content: BlobPart) {
  await act(async () => {
    fireEvent.change(input(), { target: { files: [new File([content], name)] } });
  });
}
const pickPlace = () => document.querySelector<HTMLElement>('[data-slot="file-pick"]');
const block = () => document.querySelector<HTMLElement>('[data-slot="doc-tu-tep"]')!;
const preview = () => within(block()).getByRole("region", { name: C.previewLabel });
const notes = () => screen.queryByRole("note", { name: W.notesLabel });
const next = () => screen.getByRole("button", { name: new RegExp(`^${C.next}`) });
const xlsx = (sheets: SheetSpec[]) => xlsxOf(sheets) as Uint8Array<ArrayBuffer>;

const HEAD = ["Mã căn", "Toà", "Tầng", "Diện tích", "Giá bán"];
const unit = (n: number) => [
  `A${String(n).padStart(2, "0")}`,
  "A1",
  String(n),
  `${60 + n},5`,
  `${n} tỷ`,
];

describe("nap-tep-chon-tep-ro (E2): choosing the file", () => {
  it("(1) before a file: a drop zone with a real «Chọn tệp» button that opens the chooser", async () => {
    server();
    mount();
    const zone = pickPlace();
    expect(zone?.getAttribute("data-state"), "no choose button").toBe("chua-chon");
    const button = within(zone!).queryByRole("button", { name: W.choose });
    expect(button, "no choose button").not.toBeNull();
    expect(zone!.textContent).toContain(W.dropTitle);
    expect(zone!.textContent).toContain(C.limits);
    const click = vi.spyOn(input(), "click").mockImplementation(() => {});
    fireEvent.click(button!);
    expect(click).toHaveBeenCalledTimes(1);
  });

  it("(2)–(4) a file read: one row with its name, kind and size, «Đổi tệp» opens the chooser and a new file reads", async () => {
    const s = server();
    mount();
    await choose("gon.xlsx", fixture("gon.xlsx"));
    await waitFor(() => expect(pickPlace()?.getAttribute("data-state")).toBe("da-chon"));
    const row = pickPlace()!;
    expect(screen.queryByText(W.dropTitle)).toBeNull();
    expect(row.textContent).toContain("gon.xlsx");
    expect(row.textContent).toContain(W.fileFacts("gon.xlsx", fixture("gon.xlsx").byteLength));
    expect(row.textContent).toMatch(/xlsx/i);
    const change = within(row).getByRole("button", { name: W.change });
    const click = vi.spyOn(input(), "click").mockImplementation(() => {});
    fireEvent.click(change);
    expect(click).toHaveBeenCalledTimes(1);

    // (3) Another file: the block is drawn again for it, the preview sends its headers.
    await choose("nhieu-trang.xlsx", fixture("hinh-dang/nhieu-trang.xlsx"));
    await waitFor(() => expect(s.previews()).toHaveLength(2));
    expect(pickPlace()!.textContent).toContain("nhieu-trang.xlsx");
    expect(
      within(within(block()).getByRole("group", { name: C.sheetsLabel })).getAllByRole("button"),
    ).toHaveLength(3);
    expect(s.previews()[1]!.headers).not.toEqual(s.previews()[0]!.headers);

    // (4) The same file once more (fixed in Excel meanwhile): it is read again.
    const before = hold.reads;
    await choose("nhieu-trang.xlsx", fixture("hinh-dang/nhieu-trang.xlsx"));
    await waitFor(() => expect(hold.reads).toBe(before + 1));
    await waitFor(() => expect(s.previews()).toHaveLength(3));
  });

  it("(5) a broken file dropped on the file row: the error with «Chọn tệp khác», the zone back, no old name", async () => {
    server();
    mount();
    await choose("gon.xlsx", fixture("gon.xlsx"));
    await waitFor(() => expect(pickPlace()?.getAttribute("data-state")).toBe("da-chon"));
    await act(async () => {
      fireEvent.drop(pickPlace()!, {
        dataTransfer: { files: [new File([fixture("hong.xlsx")], "hong.xlsx")] },
      });
    });
    await waitFor(() => expect(document.querySelector('[data-state="tep-loi"]')).not.toBeNull());
    const alert = document.querySelector('[data-state="tep-loi"]')!;
    expect(alert.textContent).toContain(PROBLEM_WORDS.broken);
    expect(within(alert as HTMLElement).getByRole("button", { name: C.chooseAgain })).toBeTruthy();
    expect(pickPlace()?.getAttribute("data-state")).toBe("chua-chon");
    expect(pickPlace()!.textContent).not.toContain("gon.xlsx");
    expect(pickPlace()!.textContent).not.toContain("hong.xlsx");
  });

  it("(6) while the file is read, the file row says so", async () => {
    server();
    mount();
    let release = () => {};
    hold.gate = new Promise<void>((r) => (release = r));
    await choose("gon.xlsx", fixture("gon.xlsx"));
    expect(pickPlace()?.getAttribute("data-state")).toBe("dang-doc");
    expect(pickPlace()!.textContent).toContain(C.reading);
    expect(pickPlace()!.textContent).toContain("gon.xlsx");
    await act(async () => release());
    await waitFor(() => expect(pickPlace()?.getAttribute("data-state")).toBe("da-chon"));
  });
});

describe("nap-tep-chon-tep-ro (E2): the file row stays while a file is open (grading round 1)", () => {
  it("(12) back to step 1 from the column step: the file row with its name and «Đổi tệp», not the empty zone", async () => {
    server();
    mount();
    await choose("gon.xlsx", fixture("gon.xlsx"));
    await waitFor(() => expect(pickPlace()?.getAttribute("data-state")).toBe("da-chon"));
    await act(async () => fireEvent.click(next()));
    await waitFor(() => expect(pickPlace()).toBeNull());
    await act(async () => fireEvent.click(screen.getByRole("button", { name: C.back })));
    const row = pickPlace();
    expect(row?.getAttribute("data-state"), "empty zone after going back").toBe("da-chon");
    expect(row!.textContent).toContain("gon.xlsx");
    expect(row!.textContent).toContain(W.fileFacts("gon.xlsx", fixture("gon.xlsx").byteLength));
    expect(within(row!).getByRole("button", { name: W.change })).toBeTruthy();
  });

  it("(13) a header row with no row under it: the file row stays while the sheet block is on screen", async () => {
    const s = server();
    mount();
    const rows = [["Bảng giá tháng 12"], HEAD, unit(1), unit(2)];
    await choose("tieu-de.xlsx", xlsx([{ name: "Quỹ hàng", rows }]));
    await waitFor(() => expect(s.previews()).toHaveLength(1));
    await act(async () =>
      fireEvent.click(within(block()).getByRole("button", { name: C.pickHeader(4) })),
    );
    await waitFor(() =>
      expect(document.querySelector('[data-state="tieu-de-loi"]')).not.toBeNull(),
    );
    expect(block()).toBeTruthy();
    expect(pickPlace()?.getAttribute("data-state"), "empty zone while the file is open").toBe(
      "da-chon",
    );
    expect(pickPlace()!.textContent).toContain("tieu-de.xlsx");
  });
});

// CI of PR #394 (the button keeper, tests/e2e-db/may-giu-nut.spec.ts:86 at 1024 and 1440): «Chọn tệp» was a second
// solid button beside the step's «Tiếp», and the file zone was no place of the button map. The owner chose at the
// evidence gate (CI-a, 2026-12-22): «Chọn tệp» outlined, the file zone a place of the map. Red before the fix:
// 'choose is solid', 'file zone is no place of the map'.
const outlined = (b: HTMLElement) =>
  b.className.split(/\s+/).includes("border-border") &&
  !b.className.split(/\s+/).includes("bg-primary");
const placeOf = (b: HTMLElement) =>
  CHO.find((c) => b.closest(c.chon) !== null && b.closest(c.chon)!.contains(b));

describe("nap-tep-chon-tep-ro (E2): the file zone's buttons are outlined, in a place of the button map (CI-a)", () => {
  it("(14) «Chọn tệp» before a file and «Đổi tệp» after: both outlined, in a place that allows only outlined buttons", async () => {
    server();
    mount();
    const choose1 = within(pickPlace()!).getByRole("button", { name: W.choose });
    expect(outlined(choose1), "choose is solid").toBe(true);
    const place = placeOf(choose1);
    expect(place?.chon, "file zone is no place of the map").toContain('[data-slot="file-pick"]');
    expect(place!.kieu).toEqual(["vien"]);
    await choose("gon.xlsx", fixture("gon.xlsx"));
    await waitFor(() => expect(pickPlace()?.getAttribute("data-state")).toBe("da-chon"));
    const change = within(pickPlace()!).getByRole("button", { name: W.change });
    expect(outlined(change), "change is solid").toBe(true);
    expect(placeOf(change)?.id, "file row is no place of the map").toBe(place!.id);
  });
});

describe("nap-tep-chon-tep-ro (E2): the quick preview", () => {
  it("(7) a table: letters over the columns, the sheet row number on each row, an empty cell keeps its place", async () => {
    server();
    mount();
    const rows = [HEAD, ["A01", "", "6", "61,5", "3 tỷ"], ["A02", "A1", "7", "62,5", "4 tỷ"]];
    await choose("thang.xlsx", xlsx([{ name: "Quỹ hàng", rows }]));
    await waitFor(() => expect(document.querySelector('[data-slot="doc-tu-tep"]')).not.toBeNull());
    // The preview's place, found the same way before and after this row, so main reads red on the table itself.
    const place = block().querySelector<HTMLElement>('[data-slot="xem-nhanh"]')!;
    const table = within(place).queryByRole("table");
    expect(table, "preview is not a table").not.toBeNull();
    const heads = within(table!)
      .getAllByRole("columnheader")
      .map((h) => h.textContent?.trim());
    expect(heads).toEqual(expect.arrayContaining(["A", "B", "C", "D", "E"]));
    expect(heads.filter((h) => /^[A-Z]$/.test(h ?? ""))).toEqual(["A", "B", "C", "D", "E"]);
    const marks = [...table!.querySelectorAll("[data-dong]")].map((m) =>
      m.getAttribute("data-dong"),
    );
    expect(marks).toEqual(["1", "2", "3"]);
    // Row 2 has nothing in column B: «6» stays in column C, it does not slide left.
    const second = table!.querySelector('[data-dong="2"]')!.closest("tr")!;
    expect(second.querySelector('[data-cot="B"]')!.textContent).toBe("");
    expect(second.querySelector('[data-cot="C"]')!.textContent).toBe("6");
    expect(preview().textContent).not.toContain(" · ");
  });

  it("(8) the header row moves by «Lấy làm tiêu đề»: the badge follows, rows above are marked, the preview reads it", async () => {
    const s = server();
    mount();
    const rows = [["Bảng hàng tháng 12"], [], HEAD, ["A01", "A1", "6", "61,5", "3 tỷ"]];
    await choose(
      "tieu-de.xlsx",
      xlsx([{ name: "Quỹ hàng", rows: [...rows, ["A02", "A1", "7", "62", "4 tỷ"]] }]),
    );
    await waitFor(() => expect(s.previews()).toHaveLength(1));
    const mark = (n: number) => preview().querySelector<HTMLElement>(`[data-dong="${n}"]`)!;
    expect(mark(3).hasAttribute("data-tieu-de")).toBe(true);
    expect(within(mark(3).closest("tr")!).getByText(C.headerBadge)).toBeTruthy();
    expect(mark(1).hasAttribute("data-tren")).toBe(true);
    await act(async () =>
      fireEvent.click(within(block()).getByRole("button", { name: C.pickHeader(4) })),
    );
    await waitFor(() => expect(s.previews()).toHaveLength(2));
    expect(mark(4).hasAttribute("data-tieu-de")).toBe(true);
    expect(mark(3).hasAttribute("data-tren")).toBe(true);
    expect(s.previews()[1]!.headers).toEqual(["A01", "A1", "6", "61,5", "3 tỷ"]);
  });
});

describe("nap-tep-chon-tep-ro (E2): notes under the preview", () => {
  it("(9) error cells: marked in the table with their own word, one note line per error with the count", async () => {
    server();
    mount();
    const rows = [
      HEAD,
      ["A01", "A1", "#VALUE!", "61,5", "3 tỷ"],
      ["A02", "A1", "#VALUE!", "#REF!", "4 tỷ"],
      ...Array.from({ length: 14 }, (_, i) => [`B${i}`, "B1", "5", "60", "2 tỷ"]),
      ["C01", "C1", "#VALUE!", "70", "5 tỷ"],
    ];
    await choose("loi.xlsx", xlsx([{ name: "Quỹ hàng", rows }]));
    await waitFor(() => expect(notes()).not.toBeNull());
    const marked = [...preview().querySelectorAll("[data-o-loi]")].map((c) => c.textContent);
    expect(marked.sort()).toEqual(["#REF!", "#VALUE!", "#VALUE!"]);
    const lines = [...notes()!.querySelectorAll('[data-ghi-chu="o-loi"]')].map(
      (l) => l.textContent,
    );
    expect(lines).toEqual([W.errorLine("#REF!", 1), W.errorLine("#VALUE!", 3)]);
    expect(notes()!.textContent).toContain(W.errorsWhy());
  });

  it("(9b) a file with no error cell and no broken header has no note", async () => {
    server();
    mount();
    await choose("gon.xlsx", fixture("gon.xlsx"));
    await waitFor(() => expect(document.querySelector('[data-slot="doc-tu-tep"]')).not.toBeNull());
    expect(notes()).toBeNull();
  });

  /** The name a broken-header note says the column step shows, read from the note: «…» after «hiện là». */
  const toldName = () => {
    const line = notes()!.querySelector('[data-ghi-chu="tieu-de-hong"]')!.textContent ?? "";
    return /(?:hiện là|lấy tên) «([^»]+)»/.exec(line)?.[1];
  };
  /** Every column name step 2 shows, read from the screen after «Tiếp». */
  const stepTwoText = async () => {
    await act(async () => fireEvent.click(next()));
    await waitFor(() =>
      expect(document.querySelector('[data-slot="ghep-cot-chuan"]')).not.toBeNull(),
    );
    const step = document.querySelector<HTMLElement>('[data-slot="ghep-cot-chuan"]')!;
    // The columns kept as the company's own fields are folded: open every fold so their names are on the screen.
    for (const fold of within(step).getAllByRole("button"))
      if (fold.getAttribute("aria-expanded") === "false")
        await act(async () => fireEvent.click(fold));
    return step.textContent ?? "";
  };

  it("(10) an empty header cell over a column with values: marked, and the note names it as step 2 does", async () => {
    server();
    mount();
    // Rows that read as units (numbers in them), so the machine keeps row 1 as the header row.
    const rows = [
      ["Mã căn", "Toà", "", "Diện tích", "Giá bán"],
      ["A01", "A1", "6", "61,5", "3 tỷ"],
      ["A02", "A1", "7", "62,5", "4 tỷ"],
    ];
    await choose("trong.xlsx", xlsx([{ name: "Quỹ hàng", rows }]));
    await waitFor(() => expect(notes()).not.toBeNull());
    expect(preview().querySelector('[data-cot="C"][data-tieu-de-hong]')).not.toBeNull();
    const name = toldName();
    expect(name).toBe("Cột 3");
    expect(await stepTwoText(), "note name differs from column step").toContain(name);
  });

  it.each([false, true])(
    "(11) a name borrowed from a sheet of the same shape (merged: %s): the note names it and its sheet",
    async (merge) => {
      server();
      mount();
      const sheets: SheetSpec[] = [
        {
          name: "Toà A",
          rows: [
            ["Mã căn", "Toà", "", "Diện tích", "Giá bán"],
            ["A01", "A1", "6", "61,5", "3 tỷ"],
            ["A02", "A1", "7", "62,5", "4 tỷ"],
          ],
        },
        {
          name: "Toà B",
          rows: [HEAD, ["B01", "B1", "2", "70", "4 tỷ"]],
        },
        // A sheet of the same header as «Toà A»: the one the step offers to merge with it.
        {
          name: "Toà C",
          rows: [
            ["Mã căn", "Toà", "", "Diện tích", "Giá bán"],
            ["C01", "C1", "8", "63", "5 tỷ"],
          ],
        },
      ];
      await choose("hai-toa.xlsx", xlsx(sheets));
      await waitFor(() => expect(notes()).not.toBeNull());
      if (merge) {
        await act(async () =>
          fireEvent.click(within(block()).getByRole("button", { name: C.merge(2, 3) })),
        );
        await waitFor(() =>
          expect(within(block()).getByRole("button", { name: C.unmerge })).toBeTruthy(),
        );
      }
      const line = notes()!.querySelector('[data-ghi-chu="tieu-de-hong"]')!.textContent ?? "";
      expect(line).toContain("Toà B");
      const name = toldName();
      expect(name).toBe("Tầng");
      expect(await stepTwoText(), "note name differs from column step").toContain(name);
    },
  );
});
