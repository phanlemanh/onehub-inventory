// @vitest-environment jsdom
// Row NT-D (nap-tep-boi-canh-va-bo-sung), task 6: the two blocks a person answers once, each on its own, on lines and
// fills written by hand. The whole screen is measured in
// nap-tep-boi-canh-man.test.tsx.
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { label, searchProjectNames, type ProjectOption } from "@/modules/company-config";
import type { AboutAnswers, AboutLine, Fill, SupplementAnswers } from "@/modules/imports";
import { FileContextBlock } from "@/modules/imports/ui/file-context";
import { SupplementBlock } from "@/modules/imports/ui/supplement";

const SONG = "Khu đô thị Sông Mẫu";
const DOI = "Khu đô thị Đồi Mẫu";
const KNOWN: ProjectOption[] = [
  { source: "catalog", subdivisionKey: "song-mau", name: SONG },
  { source: "catalog", subdivisionKey: "doi-mau", name: DOI },
];
let writes = 0;

beforeEach(() => {
  vi.useFakeTimers();
  writes = 0;
  Object.assign(held, { answers: {}, notes: undefined, supplied: {} });
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
  Element.prototype.getAnimations ??= () => [];
  Element.prototype.scrollIntoView ??= () => {};
  vi.stubGlobal("fetch", (url: string, init?: RequestInit) => {
    if (init?.method && init.method !== "GET") writes += 1;
    const name = new URL(url, "http://x").searchParams.get("name") ?? "";
    return Promise.resolve({ ok: true, json: async () => searchProjectNames(name, KNOWN) });
  });
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});
const wait = (ms = 400) => act(async () => void (await vi.advanceTimersByTimeAsync(ms)));
const press = async (el: HTMLElement) => {
  await act(async () => fireEvent.click(el));
  await wait(50);
};

const LINES: AboutLine[] = [
  {
    id: "project",
    field: "project",
    contexts: [
      {
        scope: "file",
        project: { choice: { subdivisionKey: "song-mau" }, name: SONG },
        source: "file-name",
      },
    ],
    example: "Hàng SM T12.xlsx",
    mark: "ask",
    source: "file-name",
    why: "initials",
  },
  {
    id: "complex",
    field: "complex",
    at: "Khu",
    contexts: ["BT", "VC"].map((text) => ({
      scope: "column" as const,
      column: 1,
      text: text.toLowerCase(),
      complexName: text,
      source: "column" as const,
    })),
    example: "BT · VC",
    mark: "fixed",
    source: "column",
    why: "sure",
    options: ["Khu Bến Thuyền"],
  },
  {
    id: "kind",
    field: "kind",
    contexts: [{ scope: "file", propertySubType: "Townhouse", source: "file-name" }],
    example: "Hàng SM T12.xlsx",
    mark: "fixed",
    source: "file-name",
    why: "sure",
  },
  { id: "priceUnit", field: "priceUnit", contexts: [], example: "", mark: "keep", why: "none" },
];

/** What the screen holds after the last press: the block itself keeps no answer. */
const held: { answers: AboutAnswers; notes?: string | undefined; supplied: SupplementAnswers } = {
  answers: {},
  supplied: {},
};
function About({ lines = LINES, noteRows }: { lines?: AboutLine[]; noteRows?: number }) {
  const [said, setSaid] = useState<AboutAnswers>({});
  const [note, setNote] = useState<"not-units" | "rows" | undefined>();
  return (
    <FileContextBlock
      lines={lines}
      answers={said}
      onAnswers={(next) => {
        held.answers = next;
        setSaid(next);
      }}
      groupRows={{ count: 2, example: "DÃY MẪU 1 · NHÀ LIỀN KỀ" }}
      {...(noteRows ? { noteRows: { count: noteRows, example: "Giá đã gồm VAT" } } : {})}
      {...(note ? { notes: note } : {})}
      onNotes={(next) => {
        held.notes = next;
        setNote(next);
      }}
    />
  );
}
const block = () => document.querySelector<HTMLElement>("[data-slot=tep-noi-ve-dau]")!;
const rowsOf = (root = block()) => within(root).getAllByRole("row").slice(1);
const row = (id: string) => block().querySelector<HTMLElement>(`[data-line="${id}"]`)!;
const button = (el: HTMLElement, name: string) => within(el).getByRole("button", { name });
const count = (root = block()) => root.querySelector("[data-slot=con-cau]")!.textContent;
const input = (id = "project") => row(id).querySelector("input")!;

describe("the block «what is this file about»", () => {
  it("four lines in their order, each with its value, an example, one mark and where it comes from", () => {
    render(<About />);
    expect(rowsOf().map((r) => r.dataset.line)).toEqual([
      "project",
      "complex",
      "kind",
      "priceUnit",
    ]);
    expect(input().value).toBe(SONG);
    expect(row("project").textContent).toContain("Hàng SM T12.xlsx");
    expect(row("project").textContent).toContain("nguồn: tên tệp");
    expect(row("complex").textContent).toContain("Theo cột Khu");
    expect(row("kind").textContent).toContain(label("SubTypeTownhouse"));
    for (const r of rowsOf()) expect(r.querySelectorAll("[data-slot=badge]")).toHaveLength(1);
    expect(count()).toBe("Còn 1 câu");
    expect(block().textContent).toContain("2 dòng tiêu đề nhóm");
  });

  it("«Đúng» takes one question away and keeps the keyboard on the line", async () => {
    render(<About />);
    await press(button(row("project"), "Đúng"));
    expect(held.answers).toEqual({ project: "yes" });
    expect(count()).toBe("Không còn câu nào");
    expect(row("project").contains(document.activeElement)).toBe(true);
    expect(input().value).toBe(SONG);
  });

  it("«Dự án khác» clears the field, puts the cursor in it, and leaves the question open", async () => {
    render(<About />);
    await press(button(row("project"), "Dự án khác"));
    expect(input().value).toBe("");
    expect(document.activeElement).toBe(input());
    expect(held.answers).toEqual({ project: "other" });
    expect(count()).toBe("Còn 1 câu");
    await press(button(row("project"), "Bỏ trống"));
    expect(held.answers).toEqual({ project: { project: null } });
    expect(count()).toBe("Không còn câu nào");
  });

  it("a project picked in the list is the answer; words that name none are no answer", async () => {
    render(<About />);
    await act(async () => {
      input().focus();
      fireEvent.input(input(), { target: { value: "Khu Lạ" }, inputType: "insertText" });
    });
    await wait();
    expect(held.answers, "typed words were sent as a project").toEqual({ project: "other" });
    await act(
      async () =>
        void fireEvent.input(input(), { target: { value: "Đồi" }, inputType: "insertText" }),
    );
    await wait();
    await press(screen.getAllByRole("option").find((o) => o.textContent!.startsWith(DOI))!);
    expect(held.answers).toEqual({
      project: { project: { choice: { subdivisionKey: "doi-mau" }, name: DOI } },
    });
    expect(count()).toBe("Không còn câu nào");
    expect(writes, "choosing in the block wrote something").toBe(0);
  });

  it("the other three are chosen from a list that can be left empty, and taken back", async () => {
    render(<About />);
    const choose = async (id: string, name: string) => {
      const field = within(row(id)).getByRole("combobox");
      await press(field);
      // jsdom keeps the lists closed before in the page: the open one is the field's own.
      const list = document.getElementById(field.getAttribute("aria-controls")!)!;
      const option = within(list).getByRole("option", { name });
      await act(async () => {
        fireEvent.pointerDown(option, { pointerType: "mouse", button: 0 });
        fireEvent.mouseDown(option, { button: 0 });
        fireEvent.pointerUp(option, { pointerType: "mouse", button: 0 });
        fireEvent.mouseUp(option, { button: 0 });
      });
      await press(option);
      await wait();
    };
    await choose("complex", "Khu Bến Thuyền");
    await choose("priceUnit", label("PriceUnitMillion"));
    await choose("kind", "Bỏ trống");
    expect(held.answers).toEqual({
      complex: { complexName: "Khu Bến Thuyền" },
      priceUnit: { priceUnit: "Million" },
      kind: { propertySubType: null },
    });
    await choose("complex", "Theo cột Khu");
    expect(held.answers).not.toHaveProperty("complex");
  });

  it("one line a sheet, each named by its sheet; an unknown name has no «Đúng»", () => {
    const at = (id: string, name: string, over: Partial<AboutLine>): AboutLine => ({
      ...LINES[0]!,
      id,
      at: name,
      ...over,
    });
    render(
      <About
        lines={[
          at("project:sheet:0", "Sông Mẫu", { mark: "fixed", why: "sure", source: "sheet-name" }),
          at("project:column:la", "Dự án", {
            why: "unknown-name",
            source: "column",
            example: "Khu Lạ",
            contexts: [
              { scope: "column", column: 1, text: "khu la", project: null, source: "column" },
            ],
          }),
          at("project:column:rest", "Dự án", {
            why: "unknown-name",
            source: "column",
            count: 7,
            contexts: [{ scope: "column", column: 1, text: "x", project: null, source: "column" }],
          }),
        ]}
      />,
    );
    expect(row("project:sheet:0").textContent).toContain("Trang Sông Mẫu");
    expect(
      screen.getByLabelText(`${label("Subdivision")} Trang Sông Mẫu`),
      "the field of a sheet has no name of its own",
    ).toBe(input("project:sheet:0"));
    const unknown = row("project:column:la");
    expect(within(unknown).queryByRole("button", { name: "Đúng" })).toBeNull();
    expect(button(unknown, "Bỏ trống")).toBeTruthy();
    // One answer cannot name seven projects.
    expect(row("project:column:rest").querySelector("input")).toBeNull();
    expect(row("project:column:rest").textContent).toContain("7");
  });

  it("the rows of words nobody knows are one question for the whole file", async () => {
    render(<About noteRows={3} />);
    expect(count()).toBe("Còn 2 câu");
    const line = row("notes");
    expect(line.textContent).toContain("3");
    await press(button(line, "Vẫn là dòng hàng"));
    expect(held.notes).toBe("rows");
    expect(count()).toBe("Còn 1 câu");
    await press(button(row("notes"), "Không phải căn"));
    expect(held.notes).toBe("not-units");
  });
});

const FILLS: Fill[] = [
  { field: "project", value: SONG, cells: 48, mark: "fixed", source: "person" },
  { field: "kind", value: "Townhouse", cells: 42, mark: "fixed", source: "file-name" },
  {
    field: "kind",
    value: "Townhouse",
    cells: 6,
    mark: "ask",
    source: "file-name",
    ask: "change",
    raw: "Biệt thự",
  },
  {
    field: "stories",
    value: 4,
    cells: 11,
    mark: "ask",
    source: "File",
    ask: "take",
    raw: "Thô 4 tầng",
  },
  {
    field: "stories",
    value: 5,
    cells: 20,
    mark: "ask",
    source: "File",
    ask: "take",
    raw: "Thô 5 tầng",
  },
];
function Supply({ fills = FILLS }: { fills?: Fill[] }) {
  const [said, setSaid] = useState<SupplementAnswers>({});
  return (
    <SupplementBlock
      fills={fills}
      answers={said}
      onAnswers={(next) => {
        held.supplied = next;
        setSaid(next);
      }}
    />
  );
}
const supply = () => document.querySelector<HTMLElement>("[data-slot=may-bo-sung]")!;

describe("the block «the file does not have it»", () => {
  it("each line says the field, the value, how many cells, one mark and where it comes from", () => {
    render(<Supply />);
    const text = rowsOf(supply()).map((r) => r.textContent!);
    expect(text).toHaveLength(4);
    expect(text[0]).toContain(SONG);
    expect(text[0]).toContain("48 ô trống");
    expect(text[1]).toContain("42 ô trống");
    expect(text[2]).toContain("6 ô ghi «Biệt thự»");
    // The numbers of stories are one question: one answer takes them all.
    expect(text[3]).toContain("4 · 5");
    expect(text[3]).toContain("31 ô trống");
    expect(count(supply())).toBe("Còn 2 câu");
    for (const r of rowsOf(supply()))
      expect(r.querySelectorAll("[data-slot=badge]")).toHaveLength(1);
  });

  it("each press gives the answer of its own line, and every answer can be taken back", async () => {
    render(<Supply />);
    const at = (n: number) => rowsOf(supply())[n]!;
    const kind = label("SubTypeTownhouse");
    await press(button(at(2), "Giữ của sàn"));
    expect(held.supplied).toEqual({ kinds: { "Townhouse|biet thu": "keep" } });
    expect(count(supply())).toBe("Còn 1 câu");
    await press(button(at(2), "Chọn lại"));
    expect(held.supplied).toEqual({ kinds: {} });
    await press(button(at(2), `Đổi thành ${kind}`));
    await press(button(at(3), "Lấy"));
    await press(button(at(0), "Bỏ trống"));
    expect(held.supplied).toEqual({
      kinds: { "Townhouse|biet thu": "change" },
      stories: "take",
      blank: ["project"],
    });
    expect(count(supply())).toBe("Không còn câu nào");
    expect(at(0).textContent, "a cleared field still shows its value").not.toContain(SONG);
    await press(button(at(0), "Chọn lại"));
    await press(button(at(3), "Chọn lại"));
    await press(button(at(3), "Bỏ trống"));
    expect(held.supplied).toEqual({
      kinds: { "Townhouse|biet thu": "change" },
      stories: "blank",
      blank: [],
    });
  });

  it("a person who has moved to another line keeps the keyboard there", async () => {
    render(<Supply />);
    const at = (n: number) => rowsOf(supply())[n]!;
    act(() => button(at(3), "Lấy").focus());
    await act(async () => fireEvent.click(button(at(3), "Lấy")));
    const next = button(at(2), "Giữ của sàn");
    act(() => next.focus());
    await wait(50);
    expect(document.activeElement, "the keyboard was pulled back to the answered line").toBe(next);
    await press(next);
    expect(at(2).contains(document.activeElement)).toBe(true);
  });

  it("nothing to supply draws no block", () => {
    render(<Supply fills={[]} />);
    expect(supply()).toBeNull();
  });
});
