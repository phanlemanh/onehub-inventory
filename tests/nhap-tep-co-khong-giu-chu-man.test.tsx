// @vitest-environment jsdom
// nap-tep-co-khong-giu-chu, round 1 (AC-4, AC-8): the step of values shows where each part of a yes-or-no cell goes, and
// the sale words go to the proposal with a separator or without one. Written before the screen changed. The reader,
// markTable and ImportWizard are real; the server is a fake that answers each preview with markTable's own table.
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { fold } from "@/modules/company-config";
import { SessionRoles } from "@/modules/identity/ui";
import { markTable, type Choices, type LayerView } from "@/modules/imports";
import { NOTE_HEADER } from "@/modules/imports/known-words";
import { ImportWizard } from "@/modules/imports/ui";
import { IMPORT_COPY as C } from "@/modules/imports/ui/copy";

const FIELD = "Có sổ";
/** The company has the yes-or-no field and its note field, so the file's column is known by its name. */
const LAYER: LayerView = {
  labels: [],
  fields: [
    { code: "ghi_chu", name: NOTE_HEADER, kind: "text", options: [] },
    { code: "co_so", name: FIELD, kind: "boolean", options: [] },
  ],
  aliases: [],
  templates: [],
};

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
const unitsOf = (rows: readonly (readonly string[])[]) =>
  new Map(
    rows.map((r) => [
      fold(r[0]!),
      { kind: "catalog" as const, via: "catalog" as const, unitKeys: [`k-${fold(r[0]!)}`] },
    ]),
  );

/** Opens the screen on one row holding the cell and goes to the step of values. */
async function openCell(cell: string) {
  let previews = 0;
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init?: RequestInit) => {
      if (!init?.method || init.method === "GET") return Response.json([]);
      if (!url.endsWith("/preview")) return Response.json({}, { status: 404 });
      previews += 1;
      const body = JSON.parse(String(init.body)) as Body;
      const ctx = {
        layer: LAYER,
        today: "2026-12-22",
        units: unitsOf(body.rows),
        listed: new Set<string>(),
      };
      return Response.json(markTable(body, ctx, body.choices));
    }),
  );
  render(
    <SessionRoles roles={["ListAgent"]}>
      <ImportWizard />
    </SessionRoles>,
  );
  const file = new File([`"Mã căn","${FIELD}"\n"TO-1","${cell}"`], "tep.csv");
  await act(async () => {
    fireEvent.change(screen.getByLabelText(C.drop), { target: { files: [file] } });
  });
  await waitFor(() => expect(previews).toBe(1));
  await act(async () => {
    fireEvent.click(screen.getAllByRole("tab")[2]!);
  });
}

/** Every line of the one group of split cells: a part and the place it goes. */
function linesOf(): string[] {
  const groups = [...document.querySelectorAll<HTMLElement>('[data-slot="nhom-tach"]')];
  expect(groups).toHaveLength(1);
  return [...groups[0]!.querySelectorAll("li")].map((li) => li.textContent ?? "");
}

describe("the step of values shows the sale words of a yes-or-no cell going to the proposal", () => {
  it.each([
    { cell: "có, đã bán", read: "có", sale: "đã bán", note: [] },
    { cell: "có đã bán", read: "có", sale: "đã bán", note: [] },
    { cell: "Có. Đã bán", read: "Có.", sale: "Đã bán", note: [] },
    { cell: "có sổ đã bán T11", read: "có sổ", sale: "đã bán T11", note: [] },
    { cell: "có, đã bán rồi", read: "có", sale: "đã bán rồi", note: [] },
    { cell: "có đã bán, chủ đi vắng", read: "có", sale: "đã bán", note: ["chủ đi vắng"] },
  ])("«$cell»", async ({ cell, read, sale, note }) => {
    await openCell(cell);
    expect(linesOf()).toEqual([
      C.partTo(read, FIELD),
      ...note.map((n) => C.partTo(n, C.toNote)),
      C.partTo(sale, C.toProposal),
    ]);
    expect(document.querySelectorAll('[data-slot="de-xuat"]')).toHaveLength(1);
  });

  it("sale words a no word denies stay in the note and make no proposal: «chưa sold»", async () => {
    await openCell("chưa sold");
    expect(linesOf()).toEqual([C.partTo("chưa", FIELD), C.partTo("chưa sold", C.toNote)]);
    expect(document.querySelectorAll('[data-slot="de-xuat"]')).toHaveLength(0);
  });
});
