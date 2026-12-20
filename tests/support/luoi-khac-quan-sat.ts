// Row BH-6, AC-10 (E11): what the shared grid does with columns that declare no labels per value — the cell words, the
// value list and its order, the widths, the chip words and the address — so a change that teaches the grid labels per
// value can be compared with the grid as it stood when the row opened.
import {
  customColumn,
  fittedWidthCh,
  fullWidthCh,
  typedColumn,
  type TypedColumn,
} from "@/components/candidate/column-kind";
import { filterOptions, type GridRow } from "@/components/candidate/data-region";
import { filterWords } from "@/components/candidate/filter-words";
import { cellText, filterModeFor, type ColumnFilter } from "@/components/candidate/grid-view";
import { inventoryColumns, INVENTORY_FIELDS } from "@/modules/listings/ui";
import { writeFilterAddress } from "@/modules/listings/ui/filter-address";

/** The three grids that declare no labels per value: the inventory's old columns, the contacts grid, a company field. */
export function gridsWithoutLabels(): Record<string, TypedColumn[]> {
  const headers = Object.fromEntries(INVENTORY_FIELDS.map((f) => [f, `h:${f}`])) as never;
  return {
    inventory: inventoryColumns({
      ...(headers as object),
      "Listing.complexName": "h:complex",
    } as never),
    contacts: [
      typedColumn({ field: "Contact.fullName", header: "h:fullName" }),
      customColumn({ code: "contactTypes", header: "h:types", kind: "text" }),
      customColumn({ code: "ownerMember", header: "h:owner", kind: "person" }),
      customColumn({ code: "leadSource", header: "h:source", kind: "select" }),
      customColumn({ code: "createdAt", header: "h:created", kind: "date" }),
    ],
    companyField: [customColumn({ code: "huongBanCong", header: "h:huong", kind: "select" })],
  };
}

/** Values each kind gets in the rows: two values, a repeat and an empty cell. */
const VALUES: Record<string, readonly unknown[]> = {
  text: ["[MAU] Park 10", "A1-02", "[MAU] Park 10", null],
  person: ["[Tên] Một", "[Tên] Hai rất dài của một người", "[Tên] Một", ""],
  select: ["Đông Nam", "Tây", "Đông Nam", null],
  status: ["Active", "Closed", "Active", null],
  money: [5_200_000_000, 12_000_000_000, 5_200_000_000, null],
  area: [72.5, 110, 72.5, null],
  count: [2, 3, 2, null],
  date: ["2026-11-01T02:00:00.000Z", "2026-12-01T02:00:00.000Z", "2026-11-01T02:00:00.000Z", null],
  datetime: [
    "2026-11-01T02:00:00.000Z",
    "2026-12-01T02:00:00.000Z",
    "2026-11-01T02:00:00.000Z",
    null,
  ],
  boolean: [true, false, true, null],
};

const FILTER_BY_MODE = { values: null, text: "park", number: ">2" } as const;

/** One record per column of every grid above: what the grid shows and writes for it. */
export function observeGrids(): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [grid, columns] of Object.entries(gridsWithoutLabels())) {
    for (const column of columns) {
      const values = VALUES[column.kind] ?? VALUES.text!;
      const rows: GridRow[] = values.map((v, i) => ({ id: `r${i}`, [column.field]: v }) as GridRow);
      const options = filterOptions(column, rows);
      const mode = filterModeFor(column.kind);
      const filter: ColumnFilter =
        mode === "values" ? options.slice(0, 2).map((o) => o.value) : FILTER_BY_MODE[mode];
      out[`${grid}|${column.field}`] = {
        cells: values.map((v) => cellText(column.kind, v)),
        options,
        widthCh: column.widthCh,
        fitted: fittedWidthCh(column, values),
        full: fullWidthCh(column, values),
        chip: filterWords(column, filter, { options }),
        address: writeFilterAddress(new URLSearchParams(), { [column.field]: filter }, [
          column,
        ]).toString(),
      };
    }
  }
  return out;
}
