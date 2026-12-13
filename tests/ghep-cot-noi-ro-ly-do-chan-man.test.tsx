// @vitest-environment jsdom
// E2 of ghep-cot-noi-ro-ly-do-chan (AC-1 … AC-6): the column step says which column the server keeps out of the
// custom fields, why, and what to do; «Áp» names it. The import screen is real; the server is a fake whose preview is
// the real markTable over a company layer the case sets (and may change between two previews). Cases 3 and 8 need a
// value tie no file of this test produces, so they render the column step alone on the marks of matchColumns.
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { FIELD_LIMIT, label } from "@/modules/company-config";
import { SessionRoles } from "@/modules/identity/ui";
import {
  markTable,
  matchColumns,
  NO_CHOICES,
  TARGET_CONCEPT,
  type Choices,
  type ColumnMatch,
  type LayerView,
  type MarkedTable,
} from "@/modules/imports";
import { ImportWizard } from "@/modules/imports/ui";
import { ColumnMapping } from "@/modules/imports/ui/column-mapping";
import { IMPORT_COPY as C, MAPPING_COPY as M } from "@/modules/imports/ui/copy";

const PRICE = label("ListPrice");
const EMPTY: LayerView = { labels: [], fields: [], aliases: [], templates: [] };
const fields = (names: string[]): LayerView => ({
  ...EMPTY,
  fields: names.map((name, i) => ({ code: `f${i}`, name, kind: "text", options: [] })),
});
const full = (extra: string[] = []) =>
  fields([
    ...extra,
    ...Array.from({ length: FIELD_LIMIT - extra.length }, (_, i) => `Trường ${i + 1}`),
  ]);

const code = (k: number) => `A0${(k % 3) + 1}-1${k % 9}-0${(k % 8) + 1}`;
const ROWS = 12;
const COLUMN: Record<string, (k: number) => string> = {
  "Mã căn": code,
  [PRICE]: (k) => String(3000 + k * 10),
  "Giá gốc": (k) => String(2500 + k * 7),
  "Ghi chú": (k) => `ghi chú ${k}`,
};
const NOTES = [
  (k: number) => `ghi ${k}`,
  (k: number) => (k % 2 ? "có" : "không"),
  (k: number) => `xem lúc ${k} giờ`,
];
/** A .csv of the headers given; the n-th «Lưu ý» takes the n-th way of writing a note. */
function csv(headers: string[], unit: (k: number) => string = code): File {
  let note = 0;
  const cols = headers.map((h) =>
    h === "Lưu ý" ? NOTES[note++]! : h === "Mã căn" ? unit : COLUMN[h]!,
  );
  const lines = [headers, ...Array.from({ length: ROWS }, (_, k) => cols.map((f) => f(k)))];
  return new File([lines.map((l) => l.join(",")).join("\n")], "tep-thu.csv", { type: "text/csv" });
}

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
type Server = { layer: LayerView; previews: Body[]; marks: MarkedTable[]; opened: Body[] };

function server(layer: LayerView): Server {
  const s: Server = { layer, previews: [], marks: [], opened: [] };
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init?: RequestInit) => {
      if (!init?.method || init.method === "GET") return Response.json([]);
      const body = JSON.parse(String(init.body)) as Body;
      if (url.endsWith("/preview")) {
        s.previews.push(body);
        const marked = markTable(
          { headers: body.headers, rows: body.rows },
          { layer: s.layer, today: "2026-12-13", units: new Map(), listed: new Set() },
          body.choices,
        );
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

const step = () => document.querySelector('[data-slot="ghep-cot-chuan"]') as HTMLElement;
const asksLeft = () =>
  Number(/\d+/.exec(step().querySelector('[data-slot="con-cau"]')!.textContent ?? "")?.[0] ?? 0);
const stuckRows = () =>
  [...document.querySelectorAll('[data-slot="cot-chua-ro"]')] as HTMLElement[];
const stuckRow = (name: string) =>
  stuckRows().find((r) => r.firstElementChild?.textContent === name);
const customRows = () =>
  [...document.querySelectorAll('[data-slot="truong-rieng"]')].map((r) => r.textContent ?? "");
const buttonsOf = (row: HTMLElement) =>
  [...row.querySelectorAll("button")].map((b) => b.textContent);
const press = (row: HTMLElement, word: string) =>
  act(async () => {
    fireEvent.click([...row.querySelectorAll("button")].find((b) => b.textContent === word)!);
  });

async function open(headers: string[], layer: LayerView, unit?: (k: number) => string) {
  const s = server(layer);
  render(
    <SessionRoles roles={["ListAgent"]}>
      <ImportWizard />
    </SessionRoles>,
  );
  await act(async () => {
    fireEvent.change(screen.getByLabelText(C.drop), { target: { files: [csv(headers, unit)] } });
  });
  await waitFor(() => expect(s.previews.length).toBeGreaterThan(0));
  fireEvent.click(screen.getByRole("button", { name: new RegExp(`^${C.next}`) }));
  await waitFor(() => expect(step()).not.toBeNull());
  fireEvent.click(document.querySelectorAll('[data-slot="goi-cot"]')[1]!);
  return s;
}

/** The person moves the price to «Giá gốc»: the old column goes to the custom fields. */
async function movePrice(s: Server) {
  const n = s.previews.length;
  const trigger = screen.getByRole("combobox", {
    name: `${M.heads[1]}: ${label(TARGET_CONCEPT["Listing.listPrice"])}`,
  });
  await act(async () => {
    fireEvent.click(trigger);
  });
  const option = await waitFor(() => {
    const o = screen.getAllByRole("option").find((x) => x.textContent === "Giá gốc");
    if (!o) throw new Error("no option «Giá gốc»");
    return o;
  });
  await act(async () => {
    fireEvent.pointerDown(option, { pointerType: "mouse", button: 0 });
    fireEvent.mouseDown(option, { button: 0 });
    fireEvent.pointerUp(option, { pointerType: "mouse", button: 0 });
    fireEvent.mouseUp(option, { button: 0 });
    fireEvent.click(option);
  });
  await waitFor(() => expect(s.previews.length).toBeGreaterThan(n));
}

/** Every button of every blocked row leads to no new block (AC-4). */
async function noButtonBlocksAgain(s: Server) {
  for (const row of stuckRows()) {
    const name = row.firstElementChild?.textContent ?? "";
    for (const word of buttonsOf(row)) {
      const choices = s.previews.at(-1)!.choices;
      const at = s.marks.at(-1)!.columns.find((c) => c.header === name)!.index;
      const c = s.marks.at(-1)!.columns[at] as ColumnMatch & { freeName?: string };
      const target =
        word === M.dropColumn
          ? { skip: true as const }
          : { newField: { name: c.freeName ?? name, kind: "text" as const, options: [] } };
      const next = matchColumns(s.previews.at(-1)!.headers, s.layer, {
        ...choices,
        columns: { ...choices.columns, [at]: { target } },
      });
      expect(next[at]!.mark, `«${word}» on «${name}» blocks again`).not.toBe("block");
    }
  }
}

async function toPreviewAndApply(s: Server) {
  for (let i = 0; i < 2; i += 1)
    fireEvent.click(screen.getByRole("button", { name: new RegExp(`^${C.next}`) }));
  const apply = await waitFor(() => screen.getByRole("button", { name: /^Áp / }));
  await act(async () => {
    fireEvent.click(apply);
  });
  return s;
}

const BASE = ["Mã căn", PRICE, "Giá gốc", "Lưu ý", "Lưu ý", "Lưu ý"];

describe("ghep-cot-noi-ro-ly-do-chan — the column step says what is blocked and why (E2)", () => {
  it("(1) the price moved to another column: the old column is kept under its free name, no new question", async () => {
    const s = await open(BASE, EMPTY);
    const before = asksLeft();
    await movePrice(s);
    await waitFor(() =>
      expect(customRows().find((r) => r.startsWith(PRICE))).toContain(M.savedAs(`${PRICE} (tệp)`)),
    );
    expect(stuckRow(PRICE), "a free name was refused").toBeUndefined();
    expect(asksLeft()).toBe(before);
  });

  it("(2) three columns «Lưu ý»: one «Giữ làm trường riêng» answers the last question", async () => {
    await open(BASE, EMPTY);
    const row = stuckRows().find((r) => r.firstElementChild?.textContent === "Lưu ý")!;
    expect(asksLeft()).toBe(1);
    await press(row, M.keepAsCustom);
    await waitFor(() => expect(step().textContent).toContain(M.open(0)));
    expect(stuckRows()).toHaveLength(0);
  });

  it("(3) «Không phải» on a suggested row whose name is taken keeps the column", () => {
    const tie = suggested(EMPTY);
    const choose = vi.fn<(next: Choices) => void>();
    render(
      <ColumnMapping columns={tie.columns} rows={tie.rows} choices={NO_CHOICES} choose={choose} />,
    );
    fireEvent.click(screen.getByRole("button", { name: M.notThis }));
    const sent = choose.mock.calls[0]![0];
    const after = matchColumns(tie.headers, fields(["Diện tích"]), sent);
    expect(after[1]!.mark, "a free name was refused").not.toBe("block");
  });

  it("(4) a company at 20 custom fields: the old column has a blocked row with one way out", async () => {
    const s = await open(["Mã căn", PRICE, "Giá gốc"], full());
    const before = asksLeft();
    await movePrice(s);
    expect(
      customRows().some((r) => r.startsWith(PRICE)),
      "a refused column is shown as kept",
    ).toBe(false);
    const row = await waitFor(() => stuckRow(PRICE)!);
    expect(row.textContent).toContain(M.refused.full);
    expect(buttonsOf(row)).toEqual([M.dropColumn]);
    expect(asksLeft()).toBe(before + 1);
    await noButtonBlocksAgain(s);
    await press(row, M.dropColumn);
    await waitFor(() => expect(stuckRow(PRICE)).toBeUndefined());
    expect(asksLeft()).toBe(before);
  });

  it("(5) the company takes the free name between two previews: the row offers the next one", async () => {
    const s = await open(["Mã căn", PRICE, "Giá gốc"], EMPTY);
    s.layer = fields([`${PRICE} (tệp)`]);
    await movePrice(s);
    const row = await waitFor(() => {
      const r = stuckRow(PRICE);
      if (!r) throw new Error("a refused column is shown as kept");
      return r;
    });
    expect(row.textContent).toContain(M.refused.taken(`${PRICE} (tệp)`));
    await noButtonBlocksAgain(s);
    await press(row, M.keepNamed(`${PRICE} (tệp 2)`));
    await waitFor(() => expect(stuckRow(PRICE)).toBeUndefined());
  });

  it("(6) two columns into one live field: keeping one under another name unblocks both", async () => {
    const s = await open(["Mã căn", PRICE, "Ghi chú", "Ghi chú"], fields(["Ghi chú"]));
    const rows = await waitFor(() => {
      const r = stuckRows();
      if (r.length !== 2) throw new Error("a refused column is shown as kept");
      return r;
    });
    for (const r of rows) expect(r.textContent).toContain(M.sharedField);
    await noButtonBlocksAgain(s);
    await press(rows[0]!, M.keepNamed("Ghi chú (tệp)"));
    await waitFor(() => expect(stuckRows()).toHaveLength(0));
  });

  it("(7) «Áp» with a blocked column names it and writes nothing; other blocks keep their sentence", async () => {
    const s = await open(["Mã căn", PRICE, "Giá gốc"], full());
    await movePrice(s);
    await toPreviewAndApply(s);
    const alert = await waitFor(() => screen.getByRole("alert"));
    expect(alert.textContent, "Áp is blocked without naming the column").toContain(`«${PRICE}»`);
    expect(s.opened).toHaveLength(0);
    cleanup();
    vi.unstubAllGlobals();
    // A unit code past 80 letters blocks cells, not a column: the sentence counts the blocks as before.
    const t = await open(["Mã căn", PRICE], EMPTY, (k) => `${code(k)}-${"X".repeat(80)}`);
    await toPreviewAndApply(t);
    const other = await waitFor(() => screen.getByRole("alert"));
    expect(other.textContent).toBe(C.fixBlocksFirst(t.marks.at(-1)!.counts.block));
    expect(t.opened).toHaveLength(0);
  });

  it("(8) a company at 20: «Không phải» on a suggested row leads to one way out", () => {
    const tie = suggested(full());
    const choose = vi.fn<(next: Choices) => void>();
    render(
      <ColumnMapping columns={tie.columns} rows={tie.rows} choices={NO_CHOICES} choose={choose} />,
    );
    fireEvent.click(screen.getByRole("button", { name: M.notThis }));
    const sent = choose.mock.calls[0]![0];
    cleanup();
    render(
      <ColumnMapping
        columns={matchColumns(tie.headers, full(), sent)}
        rows={tie.rows}
        choices={sent}
        choose={vi.fn()}
      />,
    );
    const row = stuckRow("Diện tích");
    expect(row, "a refused column is shown as kept").toBeDefined();
    expect(row!.textContent).toContain(M.refused.full);
    expect(buttonsOf(row!)).toEqual([M.dropColumn]);
  });

  it("(9) a company at 20 and two columns in one live field: drop one, both unblock", async () => {
    const s = await open(["Mã căn", PRICE, "Ghi chú", "Ghi chú"], full(["Ghi chú"]));
    const rows = await waitFor(() => {
      const r = stuckRows();
      if (r.length !== 2) throw new Error("a refused column is shown as kept");
      return r;
    });
    for (const r of rows) {
      expect(r.textContent).toContain(M.sharedFieldFull);
      expect(buttonsOf(r)).toEqual([M.dropColumn]);
    }
    await noButtonBlocksAgain(s);
    await press(rows[0]!, M.dropColumn);
    await waitFor(() => expect(stuckRows()).toHaveLength(0));
  });

  it("(10) three columns «Lưu ý»: «Áp» sends each column with the name the server gave it", async () => {
    const s = await open(BASE, EMPTY);
    const given = s.marks.at(-1)!.columns.filter((c) => c.header === "Lưu ý");
    const asked = given.find((c) => c.mark === "ask") as ColumnMatch & { freeName?: string };
    await press(stuckRows()[0]!, M.keepAsCustom);
    await waitFor(() => expect(step().textContent).toContain(M.open(0)));
    await toPreviewAndApply(s);
    await waitFor(() => expect(s.opened).toHaveLength(1));
    const sent = s.opened[0]!.choices.columns[asked.index]!.target;
    expect("newField" in sent && sent.newField.name).toBe(asked.freeName ?? "Lưu ý");
    const kept = matchColumns(
      s.opened[0]!.headers,
      s.layer,
      s.opened[0]!.choices,
      s.opened[0]!.rows,
    ).filter((c) => c.header === "Lưu ý");
    const names = kept.map((c) =>
      c.target && "newField" in c.target ? c.target.newField.name : "",
    );
    expect(new Set(names).size, "two columns got one name").toBe(3);
    expect(kept.every((c) => c.mark !== "block")).toBe(true);
  });
});

// «Còn N câu» counts the rows the step draws as waiting on a person, never a tally of its own: N is the rows marked
// data-state="can-nguoi" (the tinted rows). Round 2 of S4 found two columns into one live custom field drawn as two
// tinted rows under «Còn 1 câu».
const waitingRows = () => document.querySelectorAll('[data-state="can-nguoi"]').length;

describe("ghep cot noi ro: «Còn N câu» is the number of tinted rows", () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("(11) two columns into one live custom field: two tinted rows, «Còn 2 câu»; drop one, «Không còn câu nào»", async () => {
    const s = await open(["Mã căn", PRICE, "Ghi chú", "Ghi chú"], fields(["Ghi chú"]));
    const rows = await waitFor(() => {
      const r = stuckRows();
      if (r.length !== 2) throw new Error("a refused column is shown as kept");
      return r;
    });
    expect(waitingRows()).toBe(2);
    expect(asksLeft(), "the count left out a tinted row").toBe(waitingRows());
    await press(rows[0]!, M.dropColumn);
    await waitFor(() => expect(stuckRows()).toHaveLength(0));
    expect(asksLeft()).toBe(0);
    expect(waitingRows()).toBe(0);
    expect(s.opened).toHaveLength(0);
  });

  it("(12) two columns into one standard field: the field's own row is the one tinted row, counted once", () => {
    const headers = ["Mã căn", PRICE, PRICE];
    const rows = Array.from({ length: ROWS }, (_, k) => [code(k), "3000", "3100"]);
    const columns = matchColumns(headers, EMPTY, NO_CHOICES, rows);
    // The pair shares a standard field, so it is not a custom-field row below: it waits on the field's row above.
    expect(columns.filter((c) => c.why === "same-target")).toHaveLength(2);
    render(<ColumnMapping columns={columns} rows={rows} choices={NO_CHOICES} choose={vi.fn()} />);
    expect(stuckRows(), "a shared standard field drawn as custom-field rows").toHaveLength(0);
    expect(waitingRows()).toBe(1);
    expect(asksLeft(), "the count and the tinted rows differ").toBe(1);
  });
});

/** A column the values tie to one standard field, under a header a live field of the company also has. */
function suggested(layer: LayerView) {
  const headers = ["Mã căn", "Diện tích"];
  const rows = Array.from({ length: ROWS }, (_, k) => [code(k), String(50 + k)]);
  const columns = matchColumns(headers, layer, NO_CHOICES, rows).map((c, i) =>
    i === 1
      ? {
          ...c,
          target: null,
          mark: "ask" as const,
          why: "value-tie" as const,
          candidates: ["Unit.livingArea" as const],
          freeName: "Diện tích (tệp)",
        }
      : c,
  );
  return { headers, rows, columns };
}
