// @vitest-environment jsdom
// E2 of ghep-cot-noi-ro-ly-do-chan (AC-1 … AC-6): the column step says which column the server keeps out of the
// custom fields, why, and what to do; «Áp» names it. The import screen is real; the server is a fake whose preview is
// the real markTable over a company layer the case sets (and may change between two previews). Cases 3 and 8 need a
// value tie no file of this test produces, so they render the column step alone on the marks of matchColumns.
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useState } from "react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { FIELD_LIMIT, label, templateSignature } from "@/modules/company-config";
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
import { HELD_COPY as H, IMPORT_COPY as C, MAPPING_COPY as M } from "@/modules/imports/ui/copy";

import { matchKept } from "./cot-cho";
import { heldRow, heldRows, keepEveryColumn, pressTogether } from "./cot-cho-man";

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

/** The person moves the price to «Giá gốc»: the old column waits for «Giữ» or «Bỏ cột». */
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
    // Row nap-tep-cot-la-cho-bam-giu: it joins the columns one press answers, under the name it will be kept by.
    await waitFor(() =>
      expect(heldRow(PRICE)?.textContent).toContain(H.into(`${PRICE} (tệp)`, false)),
    );
    expect(asksLeft()).toBe(before);
    await keepEveryColumn();
    await waitFor(() =>
      expect(customRows().find((r) => r.startsWith(PRICE))).toContain(M.savedAs(`${PRICE} (tệp)`)),
    );
    expect(stuckRow(PRICE), "a free name was refused").toBeUndefined();
    expect([before, asksLeft()]).toEqual([1, 0]);
  });

  it("(2) three columns «Lưu ý»: one «Giữ cả N cột» answers the last question", async () => {
    await open(BASE, EMPTY);
    expect(heldRows().filter((r) => r.firstElementChild?.textContent === "Lưu ý")).toHaveLength(3);
    expect(asksLeft()).toBe(1);
    await pressTogether("giu-ca");
    await waitFor(() => expect(step().textContent).toContain(M.open(0)));
    expect(stuckRows()).toHaveLength(0);
    expect(heldRows()).toHaveLength(0);
  });

  it("(3) «Không phải» on a suggested row whose name is taken keeps the column", () => {
    const tie = suggested(EMPTY);
    const choose = vi.fn<(next: Choices) => void>();
    render(
      <ColumnMapping columns={tie.columns} rows={tie.rows} choices={NO_CHOICES} choose={choose} />,
    );
    fireEvent.click(screen.getByRole("button", { name: M.notThis }));
    const sent = choose.mock.calls[0]![0];
    const layer = fields(["Diện tích"]);
    const waits = matchColumns(tie.headers, layer, sent, tie.rows)[1]!;
    expect(waits.proposed, "the column neither waits nor is kept").toEqual({ custom: "f0" });
    const after = matchKept(tie.headers, layer, sent, tie.rows);
    expect(after[1]!.mark, "a free name was refused").not.toBe("block");
    expect(after[1]!.target).toEqual({ custom: "f0" });
  });

  it("(4) a company at 20 custom fields: the old column waits with one way out", async () => {
    const s = await open(["Mã căn", PRICE, "Giá gốc"], full());
    const before = asksLeft();
    await movePrice(s);
    expect(
      customRows().some((r) => r.startsWith(PRICE)),
      "a refused column is shown as kept",
    ).toBe(false);
    await waitFor(() => expect(heldRow(PRICE)).toBeDefined());
    expect(step().textContent).toContain(H.full(false));
    // «Giữ» has no room: it says so out loud and sends nothing.
    const sent = s.previews.length;
    await pressTogether("giu-ca");
    expect(screen.getByRole("alert").textContent).toBe(H.full(false));
    expect(s.previews).toHaveLength(sent);
    expect(asksLeft()).toBe(1);
    await pressTogether("bo-ca");
    await waitFor(() => expect(heldRow(PRICE)).toBeUndefined());
    expect(asksLeft()).toBe(0);
    expect(before, "«Giá gốc» was the one column that waited").toBe(1);
  });

  it("(5) the company takes the free name between two previews: the row offers the next one", async () => {
    const s = await open(["Mã căn", PRICE, "Giá gốc"], EMPTY);
    s.layer = fields([`${PRICE} (tệp)`]);
    await movePrice(s);
    await waitFor(() =>
      expect(heldRow(PRICE)?.textContent).toContain(H.into(`${PRICE} (tệp 2)`, false)),
    );
    await pressTogether("giu-ca");
    await waitFor(() =>
      expect(customRows().find((r) => r.startsWith(PRICE))).toContain(
        M.savedAs(`${PRICE} (tệp 2)`),
      ),
    );
    expect(stuckRow(PRICE), "a refused column is shown as kept").toBeUndefined();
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

  it("(8) a company at 20: «Không phải» on a suggested row leads to one way out", async () => {
    const tie = suggested(full());
    const again = vi.fn<(next: Choices) => void>();
    const choose = vi.fn<(next: Choices) => void>();
    render(
      <ColumnMapping columns={tie.columns} rows={tie.rows} choices={NO_CHOICES} choose={choose} />,
    );
    fireEvent.click(screen.getByRole("button", { name: M.notThis }));
    const sent = choose.mock.calls[0]![0];
    cleanup();
    render(
      <ColumnMapping
        columns={matchColumns(tie.headers, full(), sent, tie.rows)}
        rows={tie.rows}
        choices={sent}
        choose={again}
        customFields={{ room: 0, names: {} }}
      />,
    );
    expect(heldRow("Diện tích"), "a refused column is shown as kept").toBeDefined();
    expect(step().textContent).toContain(H.full(false));
    await pressTogether("giu-ca");
    expect(again, "a press with no room was sent").not.toHaveBeenCalled();
    await pressTogether("bo-ca");
    expect(again.mock.calls[0]![0].columns[1]).toEqual({ target: { skip: true } });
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
    await pressTogether("giu-ca");
    await waitFor(() => expect(step().textContent).toContain(M.open(0)));
    await toPreviewAndApply(s);
    await waitFor(() => expect(s.opened).toHaveLength(1));
    expect(given).toHaveLength(3);
    for (const c of given)
      expect(s.opened[0]!.choices.columns[c.index]!.target).toEqual(c.proposed);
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

/**
 * The column step on its own, answered as a person answers it: each answer goes back through matchColumns, as the
 * screen's next preview would. `tie` holds a column at a value tie until the person answers it (no file makes one).
 */
function Live(props: { headers: string[]; rows: string[][]; layer: LayerView; tie?: number }) {
  const [choices, setChoices] = useState<Choices>(NO_CHOICES);
  const columns = matchColumns(props.headers, props.layer, choices, props.rows).map((c) =>
    props.tie === c.index && !choices.columns[c.index]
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
  return (
    <ColumnMapping columns={columns} rows={props.rows} choices={choices} choose={setChoices} />
  );
}

const rowsOf = (...cols: ((k: number) => string)[]) =>
  Array.from({ length: ROWS }, (_, k) => cols.map((f) => f(k)));
const tower = (k: number) => `A0${(k % 3) + 1}`;
const price = (k: number) => String(3000 + k * 10);
const LONG = "Lời dặn riêng dành cho người đi xem lần đầu tiên nhé";
const OWNER_LAYER: LayerView = {
  ...fields(["Người liên hệ"]),
  templates: [
    {
      id: "t1",
      signature: templateSignature(["Mã căn", "Tên chủ"]),
      columns: [{ standard: "Unit.unitNumber" }, { custom: "f0" }],
    },
  ],
};
/** Open a field's «Lấy từ cột» picker and take the column named. */
const pick = async (field: string, column: string) => {
  await act(async () => {
    fireEvent.click(screen.getByRole("combobox", { name: `${M.heads[1]}: ${field}` }));
  });
  // Two columns may share a name: the first is the one the file lists first.
  const option = await waitFor(() => {
    const o = screen.getAllByRole("option").find((x) => x.textContent === column);
    if (!o) throw new Error(`no option «${column}»`);
    return o;
  });
  await act(async () => {
    fireEvent.pointerDown(option, { pointerType: "mouse", button: 0 });
    fireEvent.mouseDown(option, { button: 0 });
    fireEvent.pointerUp(option, { pointerType: "mouse", button: 0 });
    fireEvent.mouseUp(option, { button: 0 });
    fireEvent.click(option);
  });
  await waitFor(() =>
    expect(screen.getByRole("combobox", { name: `${M.heads[1]}: ${field}` }).textContent).toContain(
      column,
    ),
  );
};
const pressIn = (name: string, word: string) =>
  act(async () => {
    const row = name
      ? stuckRow(name)!
      : (step().querySelector('[data-state="can-nguoi"]') as HTMLElement);
    fireEvent.click([...row.querySelectorAll("button")].find((b) => b.textContent === word)!);
  });

/**
 * One case per kind of row that waits on a person (Gate 2 of 13/12: «Trả và sửa»). Each case reads the count off the
 * badge and the tint off the rows before and after one answer: the two are equal at both moments, and the count is
 * the one the case names. Written before the fix of the missing unit code; the «thiếu cột mã căn» case is red on
 * 7825b5c8, which counted every field row that file blocks.
 */
const KINDS: {
  kind: string;
  headers: string[];
  rows: string[][];
  layer: LayerView;
  tie?: number;
  /** What the person did before the row came: the case's starting point, not its answer. */
  setup?: () => Promise<void>;
  before: number;
  answer: () => Promise<void>;
  after: number;
}[] = [
  {
    kind: "cột hoà giữa hai cách hiểu",
    headers: ["Mã căn", "Diện tích"],
    rows: rowsOf(code, (k) => String(50 + k)),
    layer: EMPTY,
    tie: 1,
    before: 1,
    answer: () => pressIn("", M.yes),
    after: 0,
  },
  {
    kind: "thiếu cột mã căn",
    headers: ["Toà", PRICE],
    rows: rowsOf(tower, price),
    layer: EMPTY,
    before: 1,
    answer: () => pick(label(TARGET_CONCEPT.unitCode), "Toà"),
    after: 0,
  },
  {
    kind: "cột chưa rõ",
    headers: ["Mã căn", PRICE, LONG],
    rows: rowsOf(code, price, (k) => `lời dặn số ${k}`),
    layer: EMPTY,
    before: 1,
    answer: () => keepEveryColumn(),
    after: 0,
  },
  {
    kind: "cột chủ nhà bị chặn",
    headers: ["Mã căn", "Tên chủ"],
    rows: rowsOf(code, () => "[Tên]"),
    layer: OWNER_LAYER,
    before: 1,
    answer: () => pressIn("Tên chủ", M.dropColumn),
    after: 0,
  },
  {
    kind: "cột bị từ chối vì sàn đủ trường",
    headers: ["Mã căn", PRICE, "Giá gốc"],
    rows: rowsOf(code, price, (k) => String(2500 + k * 7)),
    layer: full(),
    // The price moves to «Giá gốc»: the column it leaves would be a 21st custom field, so dropping it is the way out.
    setup: () => pick(PRICE, "Giá gốc"),
    before: 1,
    answer: () => pressTogether("bo-ca"),
    after: 0,
  },
  {
    // One answer settles both rows: with one column dropped, the other no longer shares its field.
    kind: "hai cột vào một trường riêng",
    headers: ["Mã căn", PRICE, "Ghi chú", "Ghi chú"],
    rows: rowsOf(
      code,
      price,
      (k) => `ghi ${k}`,
      (k) => `ghi chú ${k}`,
    ),
    layer: fields(["Ghi chú"]),
    before: 2,
    answer: async () => {
      await act(async () => {
        fireEvent.click(
          [...stuckRows()[0]!.querySelectorAll("button")].find(
            (b) => b.textContent === M.dropColumn,
          )!,
        );
      });
    },
    after: 0,
  },
  {
    kind: "hai cột vào một trường chuẩn",
    headers: ["Mã căn", PRICE, PRICE],
    rows: rowsOf(code, price, (k) => String(3100 + k)),
    layer: EMPTY,
    before: 1,
    // Naming the price column leaves the other one waiting: its answer is the person's too.
    answer: async () => {
      await pick(PRICE, PRICE);
      expect([waitingRows(), asksLeft()]).toEqual([1, 1]);
      await pressTogether("giu-ca");
    },
    after: 0,
  },
];

describe("ghep cot noi ro: every kind of waiting row, «Còn N câu» = tinted rows before and after one answer", () => {
  afterEach(() => cleanup());
  for (const c of KINDS)
    it(c.kind, async () => {
      render(<Live headers={c.headers} rows={c.rows} layer={c.layer} tie={c.tie} />);
      await c.setup?.();
      expect(waitingRows(), `${c.kind}: tinted rows before`).toBe(c.before);
      expect(asksLeft(), `${c.kind}: «Còn N câu» before`).toBe(c.before);
      await c.answer();
      await waitFor(() => expect(waitingRows(), `${c.kind}: tinted rows after`).toBe(c.after));
      expect(asksLeft(), `${c.kind}: «Còn N câu» after`).toBe(c.after);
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
