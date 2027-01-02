// @vitest-environment jsdom
// Row nap-tep-cot-la-cho-bam-giu on the import screen (AC-2 … AC-4, AC-6, AC-8, AC-10): what waits, who is asked alone,
// what each press sends, and what «Áp» says while a column waits. The screen is real; the server is a fake whose preview is
// the real markTable over a company layer the case sets. What the server refuses is measured in
// tests/db/nap-tep-cot-la.db.test.ts.
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { FIELD_LIMIT, label, templateSignature } from "@/modules/company-config";
import { SessionRoles } from "@/modules/identity/ui";
import { markTable, type Choices, type LayerView, type MarkedTable } from "@/modules/imports";
import { isHeld } from "@/modules/imports/held-columns";
import { TARGET_CONCEPT } from "@/modules/imports/targets";
import { ImportWizard } from "@/modules/imports/ui";
import { HELD_COPY as H, IMPORT_COPY as C, MAPPING_COPY as M } from "@/modules/imports/ui/copy";

import { heldRow, heldRows, keepEveryColumn, pressTogether } from "./cot-cho-man";

const EMPTY: LayerView = { labels: [], fields: [], aliases: [], templates: [] };
const field = (code: string, name: string) => ({ code, name, kind: "text" as const, options: [] });
const withFields = (names: string[]): LayerView => ({
  ...EMPTY,
  fields: names.map((name, i) => field(`f${i}`, name)),
});

beforeAll(() => {
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
  Element.prototype.getAnimations ??= () => [];
  Element.prototype.scrollIntoView ??= () => {};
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

function server(layer: LayerView) {
  const s = { previews: [] as Body[], marks: [] as MarkedTable[], opened: [] as Body[] };
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init?: RequestInit) => {
      if (!init?.method || init.method === "GET") return Response.json([]);
      const body = JSON.parse(String(init.body)) as Body;
      if (url.endsWith("/preview")) {
        const marked = markTable(
          { headers: body.headers, rows: body.rows },
          { layer, today: "2026-12-31", units: new Map(), listed: new Set() },
          body.choices,
        );
        s.previews.push(body);
        s.marks.push(marked);
        return Response.json(marked);
      }
      if (url.endsWith("/api/v1/imports")) {
        s.opened.push(body);
        return Response.json({ id: "i1" }, { status: 201 });
      }
      return Response.json({}, { status: 404 });
    }),
  );
  return s;
}
type Server = ReturnType<typeof server>;

const step = () => document.querySelector<HTMLElement>('[data-slot="ghep-cot-chuan"]')!;
const goTo = (n: number) =>
  act(async () => void fireEvent.click(screen.getAllByRole("tab")[n - 1]!));
const pressNamed = (name: string) =>
  act(async () => void fireEvent.click(screen.getByRole("button", { name })));
/** A press and release as a mouse makes them: here a bare click on an option picks nothing. */
const pick = (option: HTMLElement) =>
  act(async () => {
    fireEvent.pointerDown(option, { pointerType: "mouse", button: 0 });
    fireEvent.mouseDown(option, { button: 0 });
    fireEvent.pointerUp(option, { pointerType: "mouse", button: 0 });
    fireEvent.mouseUp(option, { button: 0 });
    fireEvent.click(option);
  });
const lastColumns = (s: Server) => s.previews.at(-1)!.choices.columns;

async function openFile(headers: string[], rows: string[][], layer: LayerView = EMPTY) {
  const s = server(layer);
  render(
    <SessionRoles roles={["ListAgent"]}>
      <ImportWizard />
    </SessionRoles>,
  );
  const csv = [headers, ...rows].map((r) => r.join(",")).join("\n");
  await act(async () => {
    fireEvent.change(screen.getByLabelText(C.drop), {
      target: { files: [new File([csv], "tep-thu.csv", { type: "text/csv" })] },
    });
  });
  await waitFor(() => expect(s.previews.length).toBeGreaterThan(0));
  await goTo(2);
  await waitFor(() => expect(step()).not.toBeNull());
  return s;
}
/** A file of three units with these columns after the unit code. */
const open = (columns: Record<string, string[]>, layer: LayerView = EMPTY) => {
  const headers = Object.keys(columns);
  const rows = ["S1.02-01", "S1.02-02", "S1.02-03"].map((code, i) => [
    code,
    ...headers.map((h) => columns[h]![i]!),
  ]);
  return openFile(["Mã căn", ...headers], rows, layer);
};

const NOTES = ["dặn một", "dặn hai", "dặn ba"];
const MORE = ["ý một", "ý hai", "ý ba"];
const PHONES = ["0900 000 001", "0900 000 002", "0900 000 003"];

describe("a column remembered as the unit code whose three columns make none this time (AC-1, AC-4)", () => {
  const headers = ["Tòa", "Tầng", "Trục", "Giá bán"];
  const rows = Array.from({ length: 12 }, (_, k) => [`Block ${k}`, String(k + 2), "05", "3 tỷ"]);
  const layer: LayerView = {
    ...EMPTY,
    templates: [
      {
        id: "m",
        signature: templateSignature(headers),
        columns: ["Unit.buildingName", "Unit.floor", "Unit.unitNumber", "Listing.listPrice"].map(
          (standard) => ({ standard }),
        ),
      },
    ],
  };
  /** Why the file cannot go in, on the row of the unit code itself. */
  const codeRow = () =>
    within(step())
      .getAllByText(M.why["no-unit-column"])
      .find((e) =>
        e.closest('[role="row"]')?.textContent.startsWith(label(TARGET_CONCEPT.unitCode)),
      );

  it("dropped, the step says the file has no unit code and offers the answer back; kept, it goes to its field", async () => {
    const s = await openFile(headers, rows, layer);
    expect(heldRow("Trục"), "asked about").toBeTruthy();
    // One column waits, so the presses are the ones of the group.
    await pressTogether("bo-ca");
    await waitFor(() => expect(s.marks.at(-1)!.columns[2]!.target).toEqual({ skip: true }));
    expect(heldRows()).toEqual([]);
    expect(codeRow(), "why the file cannot go in").toBeTruthy();
    // Not a dead end: the one press takes the answer back, and the column is asked about again.
    await pressNamed(H.askAgain("Trục"));
    await waitFor(() => expect(heldRow("Trục")).toBeTruthy());
    await pressTogether("giu-ca");
    await waitFor(() =>
      expect(s.marks.at(-1)!.columns[2]!.target).toMatchObject({ newField: { name: "Trục" } }),
    );
    expect(heldRows(), "answered, and still asked").toEqual([]);
    expect(codeRow()).toBeTruthy();
  });
  it("chosen as the unit code again, it makes none, so it goes on waiting where it can be answered", async () => {
    const s = await openFile(headers, rows, layer);
    const before = s.previews.length;
    fireEvent.click(
      screen.getByRole("combobox", { name: `${M.heads[1]}: ${label(TARGET_CONCEPT.unitCode)}` }),
    );
    await pick(await screen.findByRole("option", { name: "Trục" }));
    await waitFor(() => expect(s.previews.length).toBeGreaterThan(before));
    expect(lastColumns(s)[2]!.target).toEqual({ standard: "unitCode" });
    expect(heldRow("Trục"), "the column that blocks is not on the step").toBeTruthy();
    expect(codeRow()).toBeTruthy();
    await pressTogether("giu-ca");
    await waitFor(() => expect(heldRows()).toEqual([]));
  });
});

describe("the block «N cột chưa vào sàn» (AC-2, AC-3)", () => {
  it("asks the columns that look like a person's one by one, each with why, and the others with one press", async () => {
    const s = await open({
      "Người bán": ["Mẫu", "Thử", "Lan"],
      "Lời nhắn": PHONES,
      "Lời dặn": NOTES,
      "Ý kiến": MORE,
    });
    expect(screen.getByRole("heading", { name: H.head(4) })).toBeTruthy();
    expect(step().textContent).toContain(H.intro);
    const alone = heldRows().filter((r) => r.dataset.nhom === "nguoi");
    expect(alone.map((r) => r.firstElementChild!.textContent)).toEqual(["Người bán", "Lời nhắn"]);
    expect(alone[0]!.textContent).toContain(H.signs.name);
    expect(alone[1]!.textContent).toContain(H.signs.cells);
    for (const r of alone)
      expect(
        within(r)
          .getAllByRole("button")
          .map((b) => b.textContent),
      ).toEqual([H.keep, M.dropColumn]);
    // Three questions: two columns by themselves, one for the rest. «Tiếp» adds the one about the unit codes.
    expect(step().textContent).toContain(M.open(3));
    expect(s.marks[0]!.questions.filter((q) => q.kind === "unit-missing")).toHaveLength(1);
    expect(screen.getByRole("button", { name: `${C.next} (4)` })).toBeTruthy();
    // The press for the rest answers the two others and nothing else.
    await pressTogether("giu-ca");
    await waitFor(() => expect(Object.keys(lastColumns(s))).toEqual(["3", "4"]));
    expect(heldRows()).toHaveLength(2);
    expect(step().textContent).toContain(M.open(2));
  });

  it("a press sends the field the line names, not the header", async () => {
    // A header longer than a field name: the line names the field cut short, and that one is made.
    const header = "Lời dặn của người bán lúc bàn giao căn cho người mua";
    const cut = header.slice(0, 40).trim();
    const s = await open({ "Lời dặn": NOTES, [header]: ["Mẫu", "Thử", "Lan"] }, EMPTY);
    expect(heldRow(header)!.textContent).toContain(H.into(cut, false));
    await pressNamed(H.keepOf(header));
    await pressNamed(H.dropAll(1));
    await waitFor(() => expect(heldRows()).toHaveLength(0));
    expect(lastColumns(s), "the press made another field than its line names").toEqual({
      1: { target: { skip: true } },
      2: { target: { newField: { name: cut, kind: "text", options: [] } } },
    });
    expect(step().textContent).toContain(M.open(0));
  });

  it("the keyboard goes on to the next question, and stays on the block after the last", async () => {
    await open({ "Người bán": ["Mẫu", "Thử", "Lan"], "Đại diện": MORE, "Lời dặn": NOTES });
    const focusSoon = (what: () => Element | null) =>
      waitFor(() => expect(document.activeElement === what(), "the keyboard moved on").toBe(true));
    await pressNamed(H.keepOf("Người bán"));
    await focusSoon(() => screen.getByRole("button", { name: H.keepOf("Đại diện") }));
    await pressNamed(H.dropOf("Đại diện"));
    await focusSoon(() => screen.getByRole("button", { name: H.keepAll(1) }));
    await pressTogether("giu-ca");
    await focusSoon(() => document.querySelector('[data-slot="cot-chua-vao"]'));
    expect(screen.getByRole("heading", { name: H.head(0) })).toBeTruthy();
  });

  it("a file whose columns are all known shows no block", async () => {
    await open({ "Giá chào": ["4 tỷ", "5 tỷ", "6 tỷ"] });
    expect(document.querySelector('[data-slot="cot-chua-vao"]')).toBeNull();
    expect(step().textContent).toContain(M.open(0));
  });
});

describe("«Áp» while a column waits (AC-4)", () => {
  it("names every one of them, writes nothing; answered, it opens the import", async () => {
    const s = await open({
      "Người bán": ["Mẫu", "Thử", "Lan"],
      "Lời dặn": NOTES,
      "Ý kiến": MORE,
    });
    await goTo(4);
    await act(async () => void fireEvent.click(screen.getByRole("button", { name: /^Áp/ })));
    expect(screen.getByRole("alert").textContent, "every waiting column by name").toBe(
      H.first(["Người bán", "Lời dặn", "Ý kiến"]),
    );
    expect(H.first(["Người bán", "Lời dặn", "Ý kiến"])).toContain(
      "«Người bán», «Lời dặn», «Ý kiến»",
    );
    // Columns of one name are said once, with how many they are.
    expect(H.first(["Lưu ý", "Ý kiến", "Lưu ý"])).toContain("2 cột «Lưu ý», «Ý kiến»");
    // One thing to answer for each column that waits, not one for each of its cells.
    expect(document.body.textContent, "blocks counted").toContain(C.blocked(3));
    expect(s.opened).toHaveLength(0);
    await goTo(2);
    await keepEveryColumn();
    await waitFor(() => expect(s.marks.at(-1)!.canApply).toBe(true));
    await goTo(4);
    await act(async () => void fireEvent.click(screen.getByRole("button", { name: /^Áp/ })));
    await waitFor(() => expect(s.opened).toHaveLength(1));
  });
});

describe("the values step while a column waits (AC-3 and AC-7 of nap-tep-tach-o-nhieu-nghia)", () => {
  it("shows how the cells are cut and asks about the sale words, the same as after the press", async () => {
    await open(
      {
        "Pháp lý": ["Sổ hồng - đã bán", "Sổ hồng - chủ k nghe máy", "Sổ hồng"],
        "Lời dặn": NOTES,
      },
      withFields(["Ghi chú"]),
    );
    expect(heldRows()).toHaveLength(1);
    const shown = () =>
      ["de-xuat", "nhom-tach"].map((slot) =>
        [...document.querySelectorAll(`[data-slot="${slot}"]`)].map((e) => e.textContent),
      );
    await goTo(3);
    const waiting = shown();
    expect(
      waiting.map((x) => x.length),
      "the sale words and the cut cells while a column waits",
    ).toEqual([1, 2]);
    await goTo(2);
    await keepEveryColumn();
    await waitFor(() => expect(heldRows()).toHaveLength(0));
    await goTo(3);
    expect(shown()).toEqual(waiting);
  });
});

describe("a dropped column can be asked again (AC-8)", () => {
  const dropped = () => document.querySelector<HTMLElement>('[data-slot="cot-da-bo"]');

  it("dropped a moment ago: «hỏi lại» takes the answer back and the column waits", async () => {
    const s = await open({ "Lời dặn": NOTES });
    expect(dropped()).toBeNull();
    await pressTogether("bo-ca");
    await waitFor(() => expect(dropped()?.textContent).toContain(H.dropped(1)));
    // A press puts the keyboard on the button, as a browser does.
    screen.getByRole("button", { name: H.askAgain("Lời dặn") }).focus();
    await pressNamed(H.askAgain("Lời dặn"));
    await waitFor(() => expect(heldRow("Lời dặn")).toBeDefined());
    // The button is gone with the answer: the keyboard goes to the column it asked about, once the server sent it back.
    await waitFor(() =>
      expect(
        heldRow("Lời dặn")!.contains(document.activeElement),
        "the keyboard is on the column asked again",
      ).toBe(true),
    );
    expect(lastColumns(s)).toEqual({});
    expect(dropped()).toBeNull();
  });

  it("dropped in an earlier import of the same file: it can be asked again and kept", async () => {
    const layer: LayerView = {
      ...EMPTY,
      templates: [
        {
          id: "t1",
          signature: templateSignature(["Mã căn", "Lời dặn"]),
          columns: [{ standard: "Unit.unitNumber" }, { skip: true }],
        },
      ],
    };
    const s = await open({ "Lời dặn": NOTES }, layer);
    expect(heldRows()).toHaveLength(0);
    expect(dropped()!.textContent).toContain(H.dropped(1));
    await pressNamed(H.askAgain("Lời dặn"));
    await waitFor(() => expect(heldRow("Lời dặn")).toBeDefined());
    await keepEveryColumn();
    await waitFor(() =>
      expect(s.marks.at(-1)!.columns[1]!.target).toMatchObject({ newField: { name: "Lời dặn" } }),
    );
    expect(dropped()).toBeNull();
  });
});

describe("no room left for a field: the block says so before a press (AC-2)", () => {
  const notice = () => document.querySelector<HTMLElement>('[data-slot="vuot-tran"]');
  const FULL = Array.from({ length: FIELD_LIMIT }, (_, i) => `Trường cũ ${i}`);

  it.each(["Người bán", "Lời dặn"])(
    "«%s» by itself: no press keeps it, the reason stands there, and it can be dropped",
    async (name) => {
      await open({ [name]: NOTES }, withFields(FULL));
      expect(notice()?.textContent, "nothing says there is no room").toBe(H.full(false));
      const labels = within(heldRow(name)!)
        .getAllByRole("button")
        .map((b) => b.getAttribute("aria-label") ?? b.textContent);
      expect(labels, "a press that cannot keep the column").toEqual([
        name === "Người bán" ? H.dropOf(name) : H.dropAll(1),
      ]);
    },
  );

  it("with one place left, a column asked by itself is kept by its press", async () => {
    await open({ "Người bán": NOTES }, withFields(FULL.slice(1)));
    await pressNamed(H.keepOf("Người bán"));
    expect(heldRows(), "the last place is taken").toHaveLength(0);
  });

  it("beside a column that goes into a field the company has, the reason still stands", async () => {
    // «Ghi nhanh» holds phones, so it is asked, and takes no new place; «Người bán» would take one.
    const fields = [...FULL.slice(1), "Ghi nhanh"];
    await open({ "Ghi nhanh": PHONES, "Người bán": NOTES }, withFields(fields));
    expect(notice()?.textContent, "nothing says there is no room").toBe(H.full(false));
  });

  it("two asked alone and two together with two places left: what is over is counted over both", async () => {
    await open(
      {
        "Người bán": NOTES,
        "Phụ trách": ["Nguyễn Văn Mẫu", "Trần Thị Thử", "Lê Văn Mẫu"],
        "Lời dặn": NOTES,
        "Ghi chép": NOTES,
      },
      withFields(FULL.slice(2)),
    );
    expect(notice()?.textContent, "nothing says the four do not fit").toBe(H.over(2, 2));
    await pressTogether("giu-ca");
    expect(notice()!.getAttribute("role"), "the press took the last two places").toBe("alert");
    expect(heldRows()).toHaveLength(4);
  });

  it("with no place left, a column of the group that takes none keeps a button of its own", async () => {
    // The company stopped the field this file went into and has another of the name: it takes no new place.
    const layer: LayerView = {
      ...withFields([...FULL.slice(1), "Lời dặn"]),
      templates: [
        {
          id: "t1",
          signature: templateSignature(["Mã căn", "Lời dặn", "Ghi chép"]),
          columns: [
            { standard: "Unit.unitNumber" },
            { custom: "da_ngung" },
            { skip: true, auto: true },
          ],
        },
      ],
    };
    await open({ "Lời dặn": NOTES, "Ghi chép": MORE }, layer);
    expect(notice()?.textContent).toBe(H.full(false));
    await pressNamed(H.keepOf("Lời dặn"));
    await waitFor(() => expect(heldRow("Lời dặn"), "kept without a place").toBeUndefined());
    expect(heldRow("Ghi chép")).toBeDefined();
  });

  it("control: a column that takes no new place is told nothing", async () => {
    await open({ "Ghi nhanh": PHONES }, withFields([...FULL.slice(1), "Ghi nhanh"]));
    expect(heldRow("Ghi nhanh")).toBeDefined();
    expect(notice()).toBeNull();
  });
});

describe("a press stands over what the company remembers (AC-1, AC-2)", () => {
  const remembering = (
    header: string,
    column: { standard: string } | { custom: string } | { skip: true },
  ) => ({
    ...EMPTY,
    templates: [
      {
        id: "t1",
        signature: templateSignature(["Mã căn", header]),
        columns: [{ standard: "Unit.unitNumber" }, column],
      },
    ],
  });

  it("a remembered price column taken out and dropped stays out, all the way to the import opened", async () => {
    const s = await open(
      { Giá: ["3 tỷ", "4 tỷ", "5 tỷ"] },
      remembering("Giá", { standard: "Listing.listPrice" }),
    );
    expect(heldRows()).toHaveLength(0);
    const price = [...step().querySelectorAll<HTMLElement>("[data-col='1']")][0]!;
    await act(async () => void fireEvent.click(within(price).getByRole("combobox")));
    const none = await screen.findByRole("option", { name: M.noColumn });
    await pick(none);
    await waitFor(() => expect(heldRow("Giá")).toBeDefined());
    await pressTogether("bo-ca");
    await waitFor(() => expect(lastColumns(s)).toEqual({ "1": { target: { skip: true } } }));
    await waitFor(() =>
      expect(s.marks.at(-1)!.columns[1]!.target, "the column went back to the price").toEqual({
        skip: true,
      }),
    );
  });

  it("a remembered price column chosen for another field is said to be taken out, and waits as another unit code", async () => {
    const s = await open(
      { Giá: ["70", "71", "72"] },
      remembering("Giá", { standard: "Listing.listPrice" }),
    );
    // The unit code is a field the step always shows: the person says the code stands in this column.
    const code = `${M.heads[1]}: ${label(TARGET_CONCEPT.unitCode)}`;
    await act(async () => void fireEvent.click(screen.getByRole("combobox", { name: code })));
    await pick(await screen.findByRole("option", { name: "Giá" }));
    await waitFor(() =>
      expect(
        s.previews.at(-1)!.choices.returned,
        "a column moved to another field is not said to be taken out",
      ).toContain(1),
    );
    await waitFor(() =>
      expect(isHeld(s.marks.at(-1)!.columns[1]!), "another unit code column went in").toBe(true),
    );
  });

  it("another unit code column picked, then the remembered one again: the file goes on", async () => {
    const s = await open(
      { "Ký hiệu": ["S1.02-01", "S1.02-02", "S1.02-03"] },
      remembering("Ký hiệu", { skip: true }),
    );
    const name = `${M.heads[1]}: ${label(TARGET_CONCEPT.unitCode)}`;
    const pickCode = async (header: string) => {
      await act(async () => void fireEvent.click(screen.getByRole("combobox", { name })));
      await pick(await screen.findByRole("option", { name: header }));
    };
    await pickCode("Ký hiệu");
    await waitFor(() => expect(isHeld(s.marks.at(-1)!.columns[1]!)).toBe(true));
    await pickCode("Mã căn");
    await waitFor(() =>
      expect(
        s.marks.at(-1)!.columns[0]!.why,
        "the answer taken back still stands, and both columns block",
      ).toBe("template"),
    );
    expect(heldRow("Ký hiệu"), "the column left is not asked about").toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: H.dropAll(1) }));
    await waitFor(() => expect(s.marks.at(-1)!.canApply, "the file still blocks").toBe(true));
  });

  it("a column of a field no longer in use waits in the block, and says why", async () => {
    await open({ "Lời dặn": NOTES }, remembering("Lời dặn", { custom: "da-ngung" }));
    expect(heldRow("Lời dặn")!.textContent).toContain(M.retired);
    expect(step().textContent).toContain(M.open(1));
  });
});

describe("a column named as a field the company has (AC-10)", () => {
  const LAYER = withFields(["Lời dặn", "Hoa hồng"]);

  it("goes there without a question, takes no place, and both steps say where", async () => {
    const s = await open({ "Lời dặn": NOTES }, LAYER);
    expect(heldRows()).toHaveLength(0);
    expect(s.marks[0]!.customFields).toEqual({
      room: FIELD_LIMIT - 2,
      names: { f0: "Lời dặn" },
    });
    const fold = [...document.querySelectorAll('[data-slot="goi-cot"]')].find((b) =>
      b.textContent!.includes(M.customHint),
    )!;
    fireEvent.click(fold);
    expect(document.querySelector('[data-slot="truong-rieng"]')!.textContent).toContain(
      H.into("Lời dặn", true),
    );
    await goTo(4);
    expect(document.body.textContent).toContain(H.into("Lời dặn", true));
  });

  it("with phones in it, it is asked alone, and says it goes into that very field", async () => {
    const s = await open({ "Lời dặn": PHONES }, LAYER);
    expect(heldRow("Lời dặn")!.textContent).toContain(H.signs.stray);
    expect(heldRow("Lời dặn")!.textContent).toContain(H.into("Lời dặn", true));
    await pressNamed(H.keepOf("Lời dặn"));
    await waitFor(() => expect(lastColumns(s)).toEqual({ 1: { target: { custom: "f0" } } }));
  });
});
