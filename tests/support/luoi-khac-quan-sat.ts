// Row BH-6, AC-10 (E11): what the shared grid does with columns that declare no labels per value — the words of a cell,
// a group and a copy, the value list and its order, the order of a sort, the widths, the chip words and the address — so
// a change that teaches the grid labels per value can be compared with the grid as it stood when the row opened.
// The table in luoi-khac-goc.json was recorded by this file on that tree (tam/bh6-moc, 31dba6e0), where a cell's words
// were `cellText(column.kind, value, transaction)`.
import {
  customColumn,
  fittedWidthCh,
  fullWidthCh,
  type TypedColumn,
} from "@/components/candidate/column-kind";
import { filterOptions, type GridRow } from "@/components/candidate/data-region";
import { filterWords } from "@/components/candidate/filter-words";
import {
  columnCellText,
  filterModeFor,
  groupRows,
  sortRows,
  type ColumnFilter,
} from "@/components/candidate/grid-view";
import { columnsOf as contactsColumns } from "@/modules/contacts/ui/contacts-grid";
import { inventoryColumns, INVENTORY_FIELDS } from "@/modules/listings/ui";
import { writeFilterAddress } from "@/modules/listings/ui/filter-address";
import { SENT_FIELDS, sentColumns } from "@/modules/sharing/ui/sent-rows";

/** The headers the table was recorded with. */
const CONTACT_HEADERS = {
  fullName: "h:fullName",
  contactTypes: "h:types",
  phones: "h:phones",
  ownerOf: "h:ownerOf",
  ownerMember: "h:owner",
  leadSource: "h:source",
  createdAt: "h:created",
} as Parameters<typeof contactsColumns>[0];

/** Every column of the grids that declare no labels per value, each from the function its screen draws with: the
 * inventory's without the keeper, with its fee, detail and attribute columns; the contacts grid's; the Sent grid's; and a
 * company's own field of each kind it can have. */
export function gridsWithoutLabels(): Record<string, TypedColumn[]> {
  const headers = Object.fromEntries(INVENTORY_FIELDS.map((f) => [f, `h:${f}`])) as never;
  return {
    inventory: inventoryColumns(
      { ...(headers as object), "Listing.complexName": "h:complex" } as never,
      [],
      { netToSeller: "h:net", feeInclusion: "h:fee" },
      {
        furnished: "h:furnished",
        legalStatus: "h:legal",
        financing: "h:financing",
        occupantType: "h:occupant",
        furnishedValues: {},
        occupantValues: {},
      } as never,
      { floor: "h:floor", directionFaces: "h:direction", propertySubType: "h:type" },
    ),
    contacts: contactsColumns(CONTACT_HEADERS),
    sent: sentColumns(
      Object.fromEntries(SENT_FIELDS.map((f) => [f, `h:${f}`])) as Parameters<
        typeof sentColumns
      >[0],
    ),
    companyField: (["select", "text", "count", "date", "boolean"] as const).map((kind) =>
      customColumn({ code: `rieng_${kind}`, header: `h:${kind}`, kind }),
    ),
  };
}

/** Values each kind gets in the rows: two values out of order, a repeat and an empty cell. */
const VALUES: Record<string, readonly unknown[]> = {
  text: ["[MAU] Park 10", "A1-02", "[MAU] Park 10", null],
  person: ["[Tên] Một", "[Tên] Hai rất dài của một người", "[Tên] Một", ""],
  select: ["Tây", "Đông Nam", "Tây", null],
  status: ["Closed", "Active", "Closed", null],
  money: [12_000_000_000, 5_200_000_000, 12_000_000_000, null],
  area: [110, 72.5, 110, null],
  count: [3, 2, 3, null],
  date: ["2026-12-01T02:00:00.000Z", "2026-11-01T02:00:00.000Z", "2026-12-01T02:00:00.000Z", null],
  datetime: [
    "2026-12-01T02:00:00.000Z",
    "2026-11-01T02:00:00.000Z",
    "2026-12-01T02:00:00.000Z",
    null,
  ],
  boolean: [false, true, false, null],
};

export function valuesOf(column: TypedColumn): readonly unknown[] {
  const values = VALUES[column.kind];
  if (!values) throw new Error(`luoi-khac: kiểu ${column.kind} chưa có giá trị mẫu`);
  return values;
}

const FILTER_BY_MODE = { values: null, text: "park", number: ">2" } as const;

/** What the grid shows and writes for one column. */
function observe(column: TypedColumn): Record<string, unknown> {
  const values = valuesOf(column);
  const rows = values.map(
    (v, i) =>
      ({
        id: `r${i}`,
        [column.field]: v,
        transaction: i % 2 === 0 ? "sale" : "lease",
      }) as unknown as GridRow,
  );
  const options = filterOptions(column, rows);
  const mode = filterModeFor(column.kind);
  const filter: ColumnFilter =
    mode === "values" ? options.slice(0, 2).map((o) => o.value) : FILTER_BY_MODE[mode];
  const sorted = (direction: "asc" | "desc") =>
    sortRows(rows, [column], { field: column.field, direction }).map((r) => r.id);
  return {
    cells: rows.map((r) => columnCellText(column, r[column.field], r.transaction)),
    options,
    sorted: [sorted("asc"), sorted("desc")],
    groups: groupRows(rows, column).map((g) => [g.id, g.label, g.rows.map((r) => r.id)]),
    widthCh: column.widthCh,
    fitted: fittedWidthCh(column, values),
    full: fullWidthCh(column, values),
    chip: filterWords(column, filter, { options }),
    address: writeFilterAddress(new URLSearchParams(), { [column.field]: filter }, [
      column,
    ]).toString(),
  };
}

/**
 * Row 3i (bang-hang-du-cot, AC-4) gives these three columns a filter of their own, on purpose. The table is of columns
 * that declare nothing, so that one declaration is taken off these three, by name, before they are observed; what it
 * changes is held by tests/bang-hang-du-cot.test.ts.
 */
const OWN_FILTER: readonly string[] = ["Unit.propertySubType", "Unit.floor", "Unit.directionFaces"];
function withoutOwnFilter(column: TypedColumn): TypedColumn {
  if (!OWN_FILTER.includes(column.field)) return column;
  const { filterBy: _own, ...plain } = column;
  return plain;
}

/** One record per column of every grid above; `as` stands for a grid that went wrong, for the red twins. */
export function observeGrids(
  as: (column: TypedColumn) => TypedColumn = (column) => column,
): Record<string, Record<string, unknown>> {
  return Object.fromEntries(
    Object.entries(gridsWithoutLabels()).flatMap(([grid, columns]) =>
      columns.map((column) => [`${grid}|${column.field}`, observe(as(withoutOwnFilter(column)))]),
    ),
  );
}

/** What differs from the table, one line each: «luoi-khac-giu-nguyen: <grid> › <column> đổi <property>». */
export function changedSince(
  base: Readonly<Record<string, Readonly<Record<string, unknown>>>>,
  now: Readonly<Record<string, Readonly<Record<string, unknown>>>>,
): string[] {
  const line = (key: string, what: string) =>
    `luoi-khac-giu-nguyen: ${key.replaceAll("|", " › ")} ${what}`;
  return [...new Set([...Object.keys(base), ...Object.keys(now)])].flatMap((key) => {
    const [a, b] = [base[key], now[key]];
    if (!a || !b) return [line(key, a ? "không còn được quan sát" : "chưa có trong bảng chụp")];
    return [...new Set([...Object.keys(a), ...Object.keys(b)])]
      .filter((p) => JSON.stringify(a[p]) !== JSON.stringify(b[p]))
      .map((p) => line(key, `đổi ${p}`));
  });
}
