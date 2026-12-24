// @vitest-environment jsdom
// Row nap-tep-giu-kin-chu-nha, eval E8 (AC-7): what a person sees of a column that names the owner in a glued header.
// The mapping step drops it by itself, or asks one thing when an old template remembers it as a field; the paste preview
// drops it, names it and adds the rows. The preview answers through markTable, the function the server marks by.
import { cleanup, render, waitFor } from "@testing-library/react";
import { createElement, type ComponentProps } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }));

import { fold, templateSignature } from "@/modules/company-config";
import {
  markTable,
  matchColumns,
  NO_CHOICES,
  type Choices,
  type LayerView,
} from "@/modules/imports";
import { PasteAddDialog, type PasteColumn } from "@/modules/imports/ui";
import { ColumnMapping } from "@/modules/imports/ui/column-mapping";
import { MAPPING_COPY as M, PASTE_ADD_COPY as P } from "@/modules/imports/ui/copy";
import { pasteTable, pasteVerdicts } from "@/modules/imports/ui/paste-add-plan";
import { SessionRoles } from "@/modules/identity/ui";

const GLUED = "SĐTchủnhà";
const BANK = "Ngân hàng";
const PHONES = ["0900 000 001", "0900 000 002"];
/** The company as the version before the row left it: the glued column is a field of its own. */
const FIELDS: LayerView["fields"] = [
  { code: "sdt_chu_nha", name: GLUED, kind: "text", options: [] },
  { code: "ngan_hang", name: BANK, kind: "text", options: [] },
];
const layerOf = (patch: Partial<LayerView> = {}): LayerView => ({
  labels: [],
  fields: [],
  aliases: [],
  templates: [],
  ...patch,
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("E8 · the mapping step", () => {
  const ROWS = PHONES.map((phone, i) => [`A01-1${i}-01`, phone, "[Ngân hàng]"]);
  function step(headers: string[], layer: LayerView) {
    const columns = matchColumns(headers, layer, NO_CHOICES, ROWS);
    render(<ColumnMapping columns={columns} rows={ROWS} choices={NO_CHOICES} choose={vi.fn()} />);
    return columns;
  }
  const waiting = () => [...document.querySelectorAll('[data-slot="cot-chua-ro"]')];

  it("E8 · a glued owner column is counted in the folded owner line and asks nothing", () => {
    const columns = step(["Mã căn", GLUED, BANK], layerOf());
    expect([columns[1]!.why, columns[1]!.mark]).toEqual(["owner-column", "keep"]);
    expect(document.body.textContent).toContain(M.ownerHead(1, 0));
    expect(waiting()).toEqual([]);
    // The control: a column of anything else is not in that line.
    expect(columns[2]!.why).not.toBe("owner-column");
  });

  it("E8 · one an old template sends into a field has one row, whose one answer is to drop it", () => {
    const template = {
      id: "t1",
      signature: templateSignature(["Mã căn", GLUED]),
      columns: [{ standard: "Unit.unitNumber" as const }, { custom: "sdt_chu_nha" }],
    };
    const columns = step(["Mã căn", GLUED], layerOf({ fields: FIELDS, templates: [template] }));
    expect([columns[1]!.why, columns[1]!.mark]).toEqual(["owner-column", "block"]);
    const rows = waiting();
    expect(rows.map((r) => r.firstElementChild?.textContent)).toEqual([GLUED]);
    expect(rows[0]!.textContent).toContain(M.ownerBlocked);
    expect([...rows[0]!.querySelectorAll("button")].map((b) => b.textContent)).toEqual([
      M.dropColumn,
    ]);
  });
});

describe("E8 · a block pasted over the old column", () => {
  const COLUMNS: PasteColumn[] = [
    { field: "Listing.unitNumber", header: "Mã căn" },
    { field: "custom.sdt_chu_nha", header: GLUED, custom: "sdt_chu_nha" },
    { field: "custom.ngan_hang", header: BANK, custom: "ngan_hang" },
  ];
  const BLOCK = PHONES.map((phone, i) => [`A01-1${i}-01`, phone, `[Ngân hàng ${i + 1}]`]);
  const answered = (headers: string[], rows: string[][], choices: Choices) =>
    markTable(
      { headers, rows },
      {
        layer: layerOf({ fields: FIELDS }),
        today: "2026-12-24",
        units: new Map(
          rows.map((r) => [
            fold(r[0]!),
            { kind: "catalog" as const, via: "catalog" as const, unitKeys: [`k-${r[0]}`] },
          ]),
        ),
        listed: new Set(),
      },
      choices,
    );

  it("E8 · the plan drops it and keeps every other column; no row is blocked", () => {
    const plan = pasteTable(COLUMNS, BLOCK);
    expect(Object.values(plan.choices.columns).map((c) => c.target)).toEqual([
      { standard: "unitCode" },
      { skip: true },
      { custom: "ngan_hang" },
    ]);
    const table = answered(plan.headers, plan.rows, plan.choices);
    expect(pasteVerdicts(table)).toEqual([{ kind: "add" }, { kind: "add" }]);
    expect(table.cells.map((row) => row[2]!.value)).toEqual(BLOCK.map((row) => row[2]));
  });

  it("E8 · the preview names the dropped column and marks both rows to be added", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (_url: string, init?: RequestInit) => {
        const body = JSON.parse(String(init?.body)) as {
          headers: string[];
          rows: string[][];
          choices: Choices;
        };
        return new Response(JSON.stringify(answered(body.headers, body.rows, body.choices)));
      }),
    );
    render(
      createElement(
        SessionRoles,
        { roles: ["ListAgent"] } as unknown as ComponentProps<typeof SessionRoles>,
        createElement(PasteAddDialog, {
          open: true,
          columns: COLUMNS,
          block: BLOCK,
          pickAgent: false,
          onApplied: vi.fn(),
          onClose: vi.fn(),
        }),
      ),
    );
    const dialog = () => document.querySelector('[data-slot="them-can-xem-truoc-dan"]')!;
    await waitFor(() => expect(dialog().querySelector('[data-mark="add"]')?.textContent).toBe("2"));
    expect(dialog().querySelector('[data-mark="blocked"]')?.textContent ?? "0").toBe("0");
    expect(dialog().textContent).toContain(P.skipped([{ header: GLUED, samples: PHONES }]));
  });

  it("E8 · red: the plan of before, which pins the old field, blocks every pasted row", () => {
    const plan = pasteTable(COLUMNS, BLOCK);
    const before: Choices = {
      ...plan.choices,
      columns: {
        ...plan.choices.columns,
        1: { target: { custom: "sdt_chu_nha" }, learnLabel: false },
      },
    };
    const verdicts = pasteVerdicts(answered(plan.headers, plan.rows, before));
    expect(verdicts.map((v) => v.kind)).toEqual(["blocked", "blocked"]);
  });
});
