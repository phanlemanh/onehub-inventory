// @vitest-environment jsdom
// VP11-2 chuan-hoa-he-design-2, AC-8 (E11): the company layer edits four text cells in place. Without a server: fetch
// is replaced, so these cases pin which field of each part edits in the cell, what a save sends, and where a refusal
// shows. The same cells against a real database and real sessions: tests/e2e-db/chuan-hoa-tuy-chinh.spec.ts.
import { act, cleanup, fireEvent, render, renderHook, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { FieldKey } from "@/components/candidate/column-kind";
import type { CellEditSession, GridRow } from "@/components/candidate/data-region";
import { LABELS } from "@/generated/labels";

import type { CompanyLayer } from "../store";

import { PROBLEM_COPY, type GridPart } from "./copy";
import { LAYER_CELL_FIELD, layerCellRequest, useLayerCellEdit } from "./layer-cell-edit";
import { valueText } from "./layer-screen";

/** The sample field name, read from the Note label (row gom-nhan-ghi-chu, AC-5). */
const NOTE = LABELS.Note.pref;

const LAYER: CompanyLayer = {
  labels: [{ id: "l1", concept: "Building", label: "Block" }],
  fields: [
    {
      code: "huong_view",
      name: "View",
      kind: "single_select",
      options: ["Hồ", "Phố"],
      position: 1,
    },
    { code: "ghi_chu", name: NOTE, kind: "text", options: [], position: 2 },
  ],
  aliases: [{ id: "a1", field: "Listing.standardStatus", raw: "dang ban", value: "Active" }],
  pendingUnits: [
    {
      id: "p1",
      rawCode: "S1.01-0501",
      unitKey: null,
      matchedAt: null,
      subdivisionKey: null,
      subdivisionName: null,
    },
  ],
  templates: [{ id: "t1", name: "Sheet tuần", signature: ["ma can", "gia"], columns: [] }],
  projects: [],
};

/** One row of each part, as the screen's grid shows it. */
const ROWS: Record<GridPart, GridRow> = {
  labels: { id: "l1", "CompanyLabel.label": "Block" },
  fields: { id: "huong_view", "CustomField.name": "View" },
  aliases: { id: "a1", "CompanyValueAlias.value": valueText("Listing.standardStatus", "Active") },
  "pending-units": { id: "p1", "PendingUnit.rawCode": "S1.01-0501" },
  templates: { id: "t1", "ImportTemplate.name": "Sheet tuần" },
};

const WANT: Record<GridPart, FieldKey | null> = {
  labels: "CompanyLabel.label",
  fields: "CustomField.name",
  aliases: "CompanyValueAlias.value",
  templates: "ImportTemplate.name",
  "pending-units": null,
};

type Call = { url: string; method: string; body: unknown };
let calls: Call[] = [];
let phone = false;

/** Replaces fetch: `answer` for every write. */
function serve(answer: { status: number; body: unknown } = { status: 200, body: { id: "x" } }) {
  calls = [];
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init?: RequestInit) => {
      calls.push({
        url,
        method: init?.method ?? "GET",
        body: init?.body ? JSON.parse(String(init.body)) : undefined,
      });
      return new Response(JSON.stringify(answer.body), { status: answer.status });
    }),
  );
}

beforeEach(() => {
  phone = false;
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: phone,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    onchange: null,
    dispatchEvent: () => false,
  }));
  serve();
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

/** The verdict on which field each part edits in the cell: one per part, none on pending units. */
function checkCellFields(fields: Record<GridPart, FieldKey | null>): void {
  if (fields["pending-units"] !== null) throw new Error("pending units are editable");
  for (const part of Object.keys(WANT) as GridPart[])
    if (fields[part] !== WANT[part])
      throw new Error(`${part} edits ${fields[part]}, want ${WANT[part]}`);
}

/** The verdict on a field's save: a single choice field keeps its options, so the save does not empty them. */
function checkFieldBody(
  body: Record<string, unknown>,
  field: { kind: string; options: readonly string[] },
): void {
  if (field.kind !== "single_select") return;
  const sent = body["options"];
  if (!Array.isArray(sent) || sent.join("\n") !== field.options.join("\n"))
    throw new Error("single select field lost its options");
}

/** Opens the editor of one part's cell and returns the session's close and the screen's `done`. */
function openEditor(part: GridPart, initialText?: string) {
  const done = vi.fn();
  const hook = renderHook(() => useLayerCellEdit(part, LAYER, done));
  const edit = hook.result.current!;
  const close = vi.fn();
  const session: CellEditSession = {
    row: ROWS[part],
    field: edit.fields[0]!,
    ...(initialText === undefined ? {} : { initialText }),
    close,
  };
  render(<>{edit.render(session)}</>);
  return { done, close, edit };
}

async function typeAndEnter(text: string) {
  const input = screen.getByRole("textbox");
  fireEvent.change(input, { target: { value: text } });
  await act(async () => {
    fireEvent.keyDown(input, { key: "Enter" });
  });
}

describe("layer cell edit", () => {
  it("each part names exactly its one field, pending units none", () => {
    checkCellFields(LAYER_CELL_FIELD);
    for (const part of Object.keys(WANT) as GridPart[]) {
      const { result } = renderHook(() => useLayerCellEdit(part, LAYER, () => {}));
      if (WANT[part] === null) expect(result.current, part).toBeUndefined();
      else {
        expect(result.current?.fields, part).toEqual([WANT[part]]);
        expect(result.current?.action).toBe("editCompanyLayer");
      }
    }
  });

  it("a save sends the part's path and body through the layer's write door", () => {
    expect(layerCellRequest("labels", ROWS.labels, " Block A ", LAYER)).toEqual({
      path: "labels/l1",
      body: { label: "Block A" },
    });
    const field = layerCellRequest("fields", ROWS.fields, "View 2", LAYER)!;
    expect(field).toEqual({
      path: "fields/huong_view",
      body: { name: "View 2", options: ["Hồ", "Phố"] },
    });
    checkFieldBody(field.body, LAYER.fields[0]!);
    expect(layerCellRequest("fields", { id: "ghi_chu" }, `${NOTE} 2`, LAYER)).toEqual({
      path: "fields/ghi_chu",
      body: { name: `${NOTE} 2` },
    });
    expect(layerCellRequest("aliases", ROWS.aliases, "Hold", LAYER)).toEqual({
      path: "aliases/a1",
      body: { value: "Hold" },
    });
    expect(layerCellRequest("templates", ROWS.templates, "Sheet tháng", LAYER)).toEqual({
      path: "templates/t1",
      body: { name: "Sheet tháng" },
    });
  });

  it("an empty value and pending units send nothing", () => {
    expect(layerCellRequest("labels", ROWS.labels, "   ", LAYER)).toBeNull();
    expect(layerCellRequest("pending-units", ROWS["pending-units"], "x", LAYER)).toBeNull();
  });

  it("Enter in a text cell saves with PATCH, closes the editor and says so", async () => {
    for (const [part, text, url, body] of [
      ["labels", "Block A", "/api/v1/company-layer/labels/l1", { label: "Block A" }],
      [
        "fields",
        "View 2",
        "/api/v1/company-layer/fields/huong_view",
        { name: "View 2", options: ["Hồ", "Phố"] },
      ],
      ["templates", "Sheet tháng", "/api/v1/company-layer/templates/t1", { name: "Sheet tháng" }],
    ] as const) {
      serve();
      const { done, close } = openEditor(part);
      await typeAndEnter(text);
      expect(calls, part).toEqual([{ url, method: "PATCH", body }]);
      expect(close).toHaveBeenCalledOnce();
      expect(done).toHaveBeenCalledOnce();
      cleanup();
    }
  });

  it("a spelling's value is picked from its field's values and saved with PATCH", async () => {
    const { done, close } = openEditor("aliases");
    expect(screen.getByRole("listbox")).toBeTruthy();
    await act(async () => {
      fireEvent.click(
        screen.getByRole("option", { name: valueText("Listing.standardStatus", "Hold") }),
      );
    });
    expect(calls).toEqual([
      { url: "/api/v1/company-layer/aliases/a1", method: "PATCH", body: { value: "Hold" } },
    ]);
    expect(close).toHaveBeenCalledOnce();
    expect(done).toHaveBeenCalledOnce();
  });

  it("an unchanged or empty value writes nothing", async () => {
    const first = openEditor("labels");
    await typeAndEnter("Block");
    expect(first.close).toHaveBeenCalledOnce();
    cleanup();
    const second = openEditor("labels");
    await typeAndEnter("  ");
    expect(second.done).not.toHaveBeenCalled();
    expect(calls).toEqual([]);
  });

  it("a refused save keeps the editor with the server's sentence under the cell", async () => {
    serve({ status: 400, body: { error: "name-taken" } });
    const { done, close } = openEditor("fields");
    await typeAndEnter(NOTE);
    expect(calls).toHaveLength(1);
    expect(screen.getByRole("alert").textContent).toContain(PROBLEM_COPY["name-taken"]!.text);
    expect(close).not.toHaveBeenCalled();
    expect(done).not.toHaveBeenCalled();
    expect((screen.getByRole("textbox") as HTMLInputElement).value).toBe(NOTE);
  });

  it("a typed first character starts the text", () => {
    openEditor("templates", "S");
    expect((screen.getByRole("textbox") as HTMLInputElement).value).toBe("S");
  });

  it("below 768 px nothing edits in the cell (the edit dialog of the row menu does)", () => {
    phone = true;
    const { result } = renderHook(() => useLayerCellEdit("labels", LAYER, () => {}));
    expect(result.current).toBeUndefined();
  });

  it("without the layer nothing edits in the cell", () => {
    const { result } = renderHook(() => useLayerCellEdit("labels", null, () => {}));
    expect(result.current).toBeUndefined();
  });

  it("the checks fail on pending units that edit and on a single choice field that loses its options", () => {
    expect(() =>
      checkCellFields({ ...LAYER_CELL_FIELD, "pending-units": "PendingUnit.rawCode" }),
    ).toThrow("pending units are editable");
    expect(() => checkFieldBody({ name: "View" }, LAYER.fields[0]!)).toThrow(
      "single select field lost its options",
    );
    expect(() => checkFieldBody({ name: "View", options: [] }, LAYER.fields[0]!)).toThrow(
      "single select field lost its options",
    );
  });
});
