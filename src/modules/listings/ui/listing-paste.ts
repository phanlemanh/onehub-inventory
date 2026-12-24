// The paste preview of the inventory grid (row 5): every pasted cell read by the listing's rules (../paste-rules, which
// calls ../edit-rules) into a line of the preview — will change, left out and why, words not of the column's kind.
// Pure: the grid hands the pasted cells, this file says what each one means; the write goes through the save door.
import type { PasteChangeLine, PasteOutLine } from "@/components/candidate/paste-preview";
import type { FieldKey } from "@/components/candidate/column-kind";
import type { GridRow, RegionPaste } from "@/components/candidate/data-region";
import { GRID_COPY } from "@/components/candidate/grid-copy";
import { PASTE_COPY } from "@/components/candidate/paste-copy";
import type { ListingPropertySubType, ListingStandardStatus } from "@/generated/ontology";
import { formatMoney, statusLabel } from "@/lib/format";

import { readCustomValue, sameCustomValue } from "../custom-rules";
import { detailUndoable } from "../edit-rules";
import { readPastePrice, readPasteStatus, readStatusText } from "../paste-rules";
import type { ListingChange, PriceOrStatusChange } from "../save-door";

import { CELL_EDIT_COPY, type CellEditLabels } from "./cell-edit-copy";
import { isDetailColumn } from "./detail-cells";
import { cellKeyOf, type CustomCellField } from "./listing-cell-edit";
import {
  ATTRIBUTE_COLUMN,
  attributeChange,
  floorFits,
  readAttribute,
  readSubType,
} from "./attribute-cells";
import { pasteWords } from "./listing-paste-copy";
import { UNIT_ATTRIBUTE_COPY, attributeText, type UnitAttributeWords } from "./unit-attribute-copy";

const PRICE = "Listing.listPrice";
const STATUS = "Listing.standardStatus";
const CONFIRMED = "Listing.lastConfirmedAt";
const SUB_TYPE = ATTRIBUTE_COLUMN.propertySubType;
const FLOOR = ATTRIBUTE_COLUMN.floor;
/**
 * The unit's own facts: a paste never writes them (row 4, a Never the owner signed), except the unit
 * attributes the grid opens for editing, which a paste takes as the company's own values (rows 3h and 3i).
 */
const UNIT_FACTS: readonly FieldKey[] = [
  "Listing.unitNumber",
  "Listing.buildingName",
  "Listing.subdivisionName",
  "Listing.complexName",
  "Unit.livingArea",
  "Unit.bedroomsTotal",
  "Unit.floor",
  "Unit.directionFaces",
  "Unit.propertySubType",
];

/** Row 3h: the grid's unit attribute cells, and the words their values are shown with. */
export interface PasteAttributes {
  fields: ReadonlyMap<string, CustomCellField>;
  words: UnitAttributeWords;
}

/** One write the preview may apply, keyed by its line's id. */
export interface PasteWrite {
  row: GridRow;
  field: FieldKey;
  change: PriceOrStatusChange | ListingChange;
  undoable: boolean;
  /** What a typed cell shows once the write goes (row 3g). */
  cell?: unknown;
  /** The write this one stands on, by its id (row 3i: a floor on the property type pasted beside it); without it, it is not written. */
  needs?: string;
}

export interface PastePlan {
  /** A new number for each paste, set by the screen: the preview starts afresh. */
  key: number;
  /** «Dán vào 3 căn». */
  title: string;
  changes: PasteChangeLine[];
  skipped: PasteOutLine[];
  wrong: PasteOutLine[];
  same: number;
  writes: ReadonlyMap<string, PasteWrite>;
}

const percent = new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 2 });
/** «+72%», «−25%»: the swing of a big price change, as the cell's ask-again of row 4 says it. */
const swingMark = (swing: number) =>
  `${swing > 0 ? "+" : "−"}${percent.format(Math.abs(swing) * 100)}%`;

/**
 * Reads a pasted region onto the inventory rows. `headerOf` names a column as the grid shows it; `computed` lists the
 * columns the machine works out from others (row 19's net-to-seller column), which a paste never writes.
 */
export function planPaste(
  paste: RegionPaste,
  labels: CellEditLabels,
  headerOf: (field: FieldKey) => string,
  computed: readonly FieldKey[] = [],
  /** The company's own fields the cells edit (row 3g): a paste takes them by their kind. */
  customs: ReadonlyMap<string, CustomCellField> = new Map(),
  /** The change a typed cell sends (a detail of the listing, or a custom value); a custom value when absent. */
  changeFor: (field: CustomCellField, value: string | number | boolean | null) => ListingChange = (
    f,
    value,
  ) => ({
    field: "customField",
    code: f.code,
    value,
  }),
  /** The unit attribute cells (rows 3h and 3i): a paste takes each of them as the company's own value. */
  attributes?: PasteAttributes,
  /** Row 12b: the session may add units, so the line about rows below the grid points to the add row. */
  canAdd = false,
): PastePlan {
  const say = pasteWords(labels);
  const changes: PasteChangeLine[] = [];
  const skipped: PasteOutLine[] = [];
  const wrong: PasteOutLine[] = [];
  const writes = new Map<string, PasteWrite>();
  let same = 0;
  const rows = new Set<string>();
  // The property type this paste gives each row, when it gives one: read before any floor, whatever the columns' order.
  const typeOf = new Map<string, ListingPropertySubType>();
  if (attributes?.fields.has(SUB_TYPE))
    for (const { row, field, raw, group, open } of paste.cells) {
      if (field !== SUB_TYPE || group !== undefined || !open) continue;
      const read = readSubType(raw, attributes.words);
      if (read.ok && read.value !== row[SUB_TYPE]) typeOf.set(row.id, read.value);
    }
  for (const cell of paste.cells) {
    const { row, field, raw } = cell;
    const id = `${row.id}|${field}`;
    const line = { id, where: say.where(row), field: headerOf(field), raw };
    // An empty word changes nothing, wherever it lands: it is only counted.
    if (raw.trim() === "" && (cell.group !== undefined || (field !== PRICE && field !== STATUS))) {
      same += 1;
      continue;
    }
    if (cell.group !== undefined) {
      skipped.push({ id, where: PASTE_COPY.groupRow(cell.group), raw, why: say.other });
      continue;
    }
    const own = attributes?.fields.get(field)?.attribute;
    if (attributes && own) {
      // A unit attribute (rows 3h, 3i) by the cell's reader; a sold or withdrawn row keeps its values, with the cell's
      // reason. A floor is judged by the property type the row has once this paste is in: `typeOf` was read first.
      const read = readAttribute(own, raw, attributes.words);
      if (!read.ok) {
        wrong.push({ ...line, why: UNIT_ATTRIBUTE_COPY.problem(own, read.problem, raw) });
        continue;
      }
      const newType = own === "floor" ? typeOf.get(row.id) : undefined;
      if (newType !== undefined && !floorFits(newType)) {
        skipped.push({
          ...line,
          why: CELL_EDIT_COPY.lockedNoFloor(
            attributeText(attributes.words, "propertySubType", newType),
            headerOf(FLOOR),
          ),
        });
        continue;
      }
      if (row[field] === read.value) {
        same += 1;
        continue;
      }
      if (newType === undefined && !cell.open) {
        skipped.push({ ...line, why: row.locked?.[field] ?? say.notAllowed });
        continue;
      }
      const shown = (v: unknown) =>
        attributeText(attributes.words, own, v as Parameters<typeof attributeText>[2]);
      const needs =
        newType !== undefined && !floorFits(row[SUB_TYPE] as string | null | undefined)
          ? { needs: `${row.id}|${SUB_TYPE}` }
          : {};
      changes.push({
        id,
        where: line.where,
        field: line.field,
        from: shown(row[field]),
        to: shown(read.value),
        ...needs,
      });
      writes.set(id, {
        row,
        field,
        change: attributeChange(own, read.value),
        undoable: true,
        cell: read.value,
        ...needs,
      });
      rows.add(row.id);
      continue;
    }
    const custom = customs.get(field);
    if (custom) {
      // A company's own field takes a pasted word by its kind (row 3g), with the cell's one rule.
      const read = readCustomValue(custom.kind, raw, custom.options, custom.limit);
      if (!read.ok) {
        wrong.push({ ...line, why: CELL_EDIT_COPY.customProblem(read.problem, custom.limit) });
        continue;
      }
      if (sameCustomValue(read.value, row[field])) {
        same += 1;
        continue;
      }
      if (!cell.open) {
        skipped.push({ ...line, why: row.locked?.[field] ?? say.notAllowed });
        continue;
      }
      const shown = (v: unknown) =>
        v === null || v === undefined
          ? "—"
          : typeof v === "boolean"
            ? v
              ? GRID_COPY.yes
              : GRID_COPY.no
            : CELL_EDIT_COPY.customShown(custom.kind, v);
      changes.push({
        id,
        where: line.where,
        field: line.field,
        from: shown(row[field]),
        to: shown(read.value),
      });
      writes.set(id, {
        row,
        field: cellKeyOf(custom) as FieldKey,
        change: changeFor(custom, read.value),
        // A detail's words longer than the limit, kept from an imported sheet, cannot be pasted back (row 3g).
        undoable: !isDetailColumn(field) || detailUndoable(row[field]),
        cell: read.value,
      });
      rows.add(row.id);
      continue;
    }
    if (field !== PRICE && field !== STATUS) {
      const why = UNIT_FACTS.includes(field)
        ? say.unitFact(row.transaction)
        : field === CONFIRMED
          ? say.confirmed(row.transaction)
          : computed.includes(field)
            ? say.computed
            : field.startsWith("custom.")
              ? say.custom
              : say.other;
      skipped.push({ ...line, why });
      continue;
    }
    const target = {
      standardStatus: row[STATUS] as ListingStandardStatus,
      listPrice: row[PRICE] as number | null | undefined,
      transaction: row.transaction,
    };
    const read = field === PRICE ? readPastePrice(target, raw) : readPasteStatus(target, raw);
    if (read.kind === "same") {
      same += 1;
      continue;
    }
    if (read.kind === "wrong") {
      wrong.push({ ...line, why: field === PRICE ? say.price : say.status(row.transaction) });
      continue;
    }
    if (!cell.open) {
      // The grid would not open this cell: locked for the row (row 4) or not the session's to edit.
      skipped.push({ ...line, why: row.locked?.[field] ?? say.notAllowed });
      continue;
    }
    if (read.kind === "skip") {
      const to =
        read.why === "move"
          ? statusLabel(
              readStatusText(raw, row.transaction) ?? target.standardStatus,
              row.transaction,
            )
          : "";
      skipped.push({
        ...line,
        why: say.skip(read.why, target.standardStatus, to, row.transaction),
      });
      continue;
    }
    const change = read.change;
    const shown =
      change.field === "listPrice"
        ? {
            from: target.listPrice ? formatMoney(target.listPrice) : "—",
            to: formatMoney(change.listPrice),
          }
        : {
            from: statusLabel(target.standardStatus, row.transaction),
            to: statusLabel(change.standardStatus, row.transaction),
          };
    changes.push({
      id,
      where: line.where,
      field: line.field,
      ...shown,
      // A price far from the old one is the ask-again of row 4: shown, and left unticked until the person ticks it.
      ...(read.swing !== undefined ? { mark: swingMark(read.swing), held: true } : {}),
      ...(read.undoable ? {} : { final: true }),
    });
    writes.set(id, { row, field, change, undoable: read.undoable });
    rows.add(row.id);
  }
  const beyond = paste.beyond;
  if (beyond.rows > 0)
    skipped.push({
      id: "beyond-rows",
      where: canAdd
        ? PASTE_COPY.beyondRowsToAddRow(beyond.rows)
        : PASTE_COPY.beyondRows(beyond.rows),
      why: "",
    });
  if (beyond.columns > 0)
    skipped.push({
      id: "beyond-columns",
      where: PASTE_COPY.beyondColumns(beyond.columns),
      why: "",
    });
  const touched = new Set(paste.cells.filter((c) => c.group === undefined).map((c) => c.row.id))
    .size;
  // A row's type is written before the floor that stands on it.
  const ordered = new Map(
    [...writes].toSorted(
      ([, a], [, b]) => Number(a.needs !== undefined) - Number(b.needs !== undefined),
    ),
  );
  return { key: 0, title: say.title(touched), changes, skipped, wrong, same, writes: ordered };
}
