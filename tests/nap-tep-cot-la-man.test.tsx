// @vitest-environment jsdom
// Row nap-tep-cot-la-cho-bam-giu on the import screen (AC-2 … AC-4, AC-6, AC-8, AC-10): what waits, who is asked alone,
// what each press sends, and what «Áp» says while a column waits. The screen is real; the server is a fake whose preview is
// the real markTable over a company layer the case sets. What the server refuses is measured in
// tests/db/nap-tep-cot-la.db.test.ts.
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { FIELD_LIMIT, templateSignature } from "@/modules/company-config";
import { SessionRoles } from "@/modules/identity/ui";
import { markTable, type Choices, type LayerView, type MarkedTable } from "@/modules/imports";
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
const lastColumns = (s: Server) => s.previews.at(-1)!.choices.columns;

async function open(columns: Record<string, string[]>, layer: LayerView = EMPTY) {
  const s = server(layer);
  render(
    <SessionRoles roles={["ListAgent"]}>
      <ImportWizard />
    </SessionRoles>,
  );
  const headers = Object.keys(columns);
  const lines = ["S1.02-01", "S1.02-02", "S1.02-03"].map((code, i) =>
    [code, ...headers.map((h) => columns[h]![i]!)].join(","),
  );
  const csv = [["Mã căn", ...headers].join(","), ...lines].join("\n");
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

const NOTES = ["dặn một", "dặn hai", "dặn ba"];
const MORE = ["ý một", "ý hai", "ý ba"];
const PHONES = ["0900 000 001", "0900 000 002", "0900 000 003"];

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
    // «Ghi chú» is a field of the company: the column of that name goes there, the next two wait under free names.
    const s = await open({ "Lời dặn": NOTES, "Người bán": ["Mẫu", "Thử", "Lan"] }, EMPTY);
    expect(heldRow("Lời dặn")!.textContent).toContain(H.into("Lời dặn", false));
    await pressNamed(H.keepOf("Người bán"));
    await pressNamed(H.dropAll(1));
    await waitFor(() => expect(heldRows()).toHaveLength(0));
    const given = s.marks[0]!.columns;
    expect(lastColumns(s)).toEqual({
      1: { target: { skip: true } },
      2: { target: given[2]!.proposed },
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
  it("names the ones asked alone, counts the rest, writes nothing; answered, it opens the import", async () => {
    const s = await open({
      "Người bán": ["Mẫu", "Thử", "Lan"],
      "Lời dặn": NOTES,
      "Ý kiến": MORE,
    });
    await goTo(4);
    await act(async () => void fireEvent.click(screen.getByRole("button", { name: /^Áp/ })));
    expect(screen.getByRole("alert").textContent).toBe(H.first(["Người bán"], 2));
    expect(H.first(["Người bán"], 2)).toContain("«Người bán», 2 cột khác");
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

describe("a dropped column can be asked again (AC-8)", () => {
  const dropped = () => document.querySelector<HTMLElement>('[data-slot="cot-da-bo"]');

  it("dropped a moment ago: «hỏi lại» takes the answer back and the column waits", async () => {
    const s = await open({ "Lời dặn": NOTES });
    expect(dropped()).toBeNull();
    await pressTogether("bo-ca");
    await waitFor(() => expect(dropped()?.textContent).toContain(H.dropped(1)));
    await pressNamed(H.askAgainOf("Lời dặn"));
    await waitFor(() => expect(heldRow("Lời dặn")).toBeDefined());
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
    await pressNamed(H.askAgainOf("Lời dặn"));
    await waitFor(() => expect(heldRow("Lời dặn")).toBeDefined());
    await keepEveryColumn();
    await waitFor(() =>
      expect(s.marks.at(-1)!.columns[1]!.target).toMatchObject({ newField: { name: "Lời dặn" } }),
    );
    expect(dropped()).toBeNull();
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
