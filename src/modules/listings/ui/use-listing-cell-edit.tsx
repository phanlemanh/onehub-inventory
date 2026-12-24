"use client";

// In-cell edit of the inventory grid (row 4): which cells open, the editors, and every write through the one save door
// with «Hoàn tác». With a database the door is the real /api/v1 one (row 10); without one, the sample door in memory.
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";

import type { FieldKey } from "@/components/candidate/column-kind";
import type { GridRow, RegionCellEdit, RegionPaste } from "@/components/candidate/data-region";
import { GRID_COPY } from "@/components/candidate/grid-copy";
import { PASTE_COPY } from "@/components/candidate/paste-copy";
import { PastePreview } from "@/components/candidate/paste-preview";
import { notifyResult } from "@/components/templates/notify";
import { runDoorBatch, runDoorChange, type WriteOutcome } from "@/components/candidate/use-change";
import type { Listing, ListingStandardStatus } from "@/generated/ontology";
import { formatMoney, statusLabel } from "@/lib/format";

import {
  sampleSaveDoor,
  type Invalid,
  type ListingChange,
  type ListingSaveDoor,
  type SaveRequest,
} from "../save-door";

import { detailUndoable, priceUndoable } from "../edit-rules";
import {
  effectiveAttributes,
  type CatalogAttributes,
  type OwnAttributes,
} from "../unit-attributes";

import { CELL_EDIT_COPY as COPY, type CellEditLabels } from "./cell-edit-copy";
import {
  detailCellFields,
  detailCells,
  detailChange,
  isDetailColumn,
  type DetailColumnWords,
} from "./detail-cells";
import { FEE_INCLUSION_FIELD, NET_TO_SELLER_FIELD, type InventoryField } from "./inventory-rows";
import { planPaste, type PastePlan } from "./listing-paste";
import { pasteWords } from "./listing-paste-copy";
import { word } from "./cell-edit-copy";
import {
  attributeCells,
  attributeChange,
  attributeUndo,
  cellsAfter,
  floorFits,
} from "./attribute-cells";
import { UNIT_ATTRIBUTE_COPY, attributeText, type UnitAttributeWords } from "./unit-attribute-copy";
import {
  ListingCellEdit,
  StatusNeedsDialog,
  cellKeyOf,
  lockedReasons,
  type AttributeCellNote,
  type CustomCellField,
  type CustomEdit,
  type ListingEdit,
  type StatusAsk,
} from "./listing-cell-edit";

const PASTE_COMPUTED: readonly FieldKey[] = [NET_TO_SELLER_FIELD];

/** Phones do not edit in a cell (the quick phone edit is row 3d): cells open from 768 px. */
const WIDE = "(min-width: 768px)";
const subscribeWide = (onChange: () => void) => {
  const query = window.matchMedia(WIDE);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};

const NO_LINES: never[] = [];
const PRICE = "Listing.listPrice";
const STATUS = "Listing.standardStatus";
const CONFIRMED = "Listing.lastConfirmedAt";
const FEE = FEE_INCLUSION_FIELD;
const SUB_TYPE = "Unit.propertySubType";
const FLOOR = "Unit.floor";
type EditedField = typeof PRICE | typeof STATUS | typeof FEE;

const toChange = (edit: ListingEdit): ListingChange =>
  edit.field === PRICE
    ? { field: "listPrice", listPrice: edit.value }
    : edit.field === FEE
      ? { field: "feeInclusion", feeInclusion: edit.value }
      : {
          field: "standardStatus",
          standardStatus: edit.value,
          closePrice: edit.closePrice,
          closeDate: edit.closeDate,
          withdrawnReason: edit.withdrawnReason,
        };

/** The words of the two fee inclusions, as the fee column shows them. */
const feeWord = (
  labels: CellEditLabels | undefined,
  value: Listing["feeInclusion"],
  tx?: GridRow["transaction"],
) =>
  !labels || !value ? null : word(labels, value === "Included" ? "FeeIncluded" : "FeeExcluded", tx);

/** What a listing as the server keeps it shows in the row's edited cells (row 10: a conflict shows the latest). */
const cellsOf = (
  l: Listing,
  labels: CellEditLabels | undefined,
  tx?: GridRow["transaction"],
): Partial<GridRow> => ({
  [PRICE]: l.listPrice ?? null,
  [STATUS]: l.standardStatus,
  [CONFIRMED]: l.lastConfirmedAt ?? null,
  [FEE]: feeWord(labels, l.feeInclusion, tx),
});

/** The unit attribute cells of the grid (row 3h): which are edited, their words, and each row's catalog values. */
export interface AttributeCellEdit {
  fields: readonly CustomCellField[];
  words: UnitAttributeWords;
  catalogOf: (id: string) => CatalogAttributes | undefined;
}

/** Attribute values an edit brings, before the listing holds them. */
type AttributeChanges = Parameters<typeof cellsAfter>[2];

/**
 * The cell edit of the inventory grid over `rows`. `listings` are the listings the rows show (the sample door holds
 * them); `door` replaces the sample door (tests, and row 10's real write path).
 */
export function useListingCellEdit({
  rows,
  listings,
  headers,
  labels,
  door: given,
  headerOf,
  noActivate,
  feeEditable = false,
  onServerWork,
  versionOf,
  customFields,
  detailWords,
  onSaved,
  attributes,
  canAdd = false,
}: {
  rows: readonly GridRow[];
  /** Absent: the grid is read-only. */
  listings: readonly Listing[] | undefined;
  headers: Readonly<Record<InventoryField, string>>;
  /** Words of the editors from the label table; absent with `listings` absent. */
  labels: CellEditLabels | undefined;
  door?: ListingSaveDoor;
  /** A column's header as the grid shows it (custom columns included), for the paste preview (row 5). */
  headerOf?: (field: FieldKey) => string;
  /** Rows whose status cell does not offer Active to this person (row 10, AC-5: someone else keeps the unit). */
  noActivate?: readonly string[];
  /** Whether the fee inclusion column is shown and edited on its cell (row 10, AC-7). */
  feeEditable?: boolean;
  /** Called after a saved change whose other cells the server works out (the net to seller): the page reads again. */
  onServerWork?: () => void;
  /**
   * The version the page read a listing at when the grid shows no row for it: the record also writes the unit's other
   * listings (row 18b, S4-r6 t7). Without it such a write starts from version 1 and is refused as someone else's edit.
   */
  versionOf?: (id: string) => number | undefined;
  /** The company's own fields whose cells edit by their kind (row 3g). */
  customFields?: readonly CustomCellField[];
  /** Words of the four detail columns (row 3g, «lối C»): with them those cells edit one part at a time. */
  detailWords?: DetailColumnWords;
  /** Told after every write that saved (the open record shows what the grid saved). */
  onSaved?: () => void;
  /** Row 3h: the unit attribute cells, edited by their own readers; their saves send one unitAttributes change. */
  attributes?: AttributeCellEdit;
  /** Row 12b: the session may add units on the add row; a paste's overflow line then points to it. */
  canAdd?: boolean;
}): {
  rows: readonly GridRow[];
  cellEdit: RegionCellEdit | undefined;
  dialogs: ReactNode;
  /** One write of a listing through the same door and versions (row 3g: the record's details). */
  writeListing: (
    id: string,
    change: ListingChange,
    at: string,
    via?: "record-ready",
  ) => Promise<WriteOutcome>;
  /** The listing as the door last saved it, when it did (row 3g: the record shows it). */
  savedListing: (id: string) => Listing | undefined;
  /** Why the door refused the last write of a listing as breaking a rule; null after any other answer (VP10-4). */
  refusalOf: (id: string) => Invalid | null;
  /** Whether the last write of a listing saved and matched its unit to the catalog (row DT-5). */
  matchedBy: (id: string) => boolean;
  /** Row 3h: takes the catalog's value again for one attribute cell of a row, with «Hoàn tác» (the mark's command). */
  revertAttribute: (id: string, key: FieldKey) => void;
} {
  // Typed cells (row 3g): the company's own fields, then the four details when their words are given.
  const typedFields = useMemo(
    () => [...(customFields ?? []), ...(detailWords ? detailCellFields(detailWords) : [])],
    [customFields, detailWords],
  );
  const customKeys = useMemo(() => typedFields.map(cellKeyOf), [typedFields]);
  // Row 3h: the unit attribute cells, kept apart from the typed cells: their own readers, and a paste takes only two.
  const attrFields = useMemo(
    () =>
      new Map<FieldKey, CustomCellField>(
        (attributes?.fields ?? []).map((f) => [cellKeyOf(f) as FieldKey, f]),
      ),
    [attributes],
  );
  const lockKeys = useMemo(() => [...customKeys, ...attrFields.keys()], [customKeys, attrFields]);
  // Row 3i: on a grid with the floor column, a unit whose type has no floor locks that cell and says why.
  const subTypes = attributes?.words.subTypes;
  const floorWords = useMemo(
    () =>
      subTypes && attrFields.has(FLOOR)
        ? {
            subTypes,
            typeHeader: headerOf?.(SUB_TYPE) ?? SUB_TYPE,
            floorHeader: headerOf?.(FLOOR) ?? FLOOR,
          }
        : undefined,
    [subTypes, attrFields, headerOf],
  );
  const lock = useCallback(
    (row: GridRow) => lockedReasons(row, lockKeys, floorWords),
    [lockKeys, floorWords],
  );
  const [door] = useState<ListingSaveDoor & { current?: (id: string) => Listing | undefined }>(
    () =>
      given ??
      sampleSaveDoor(listings ?? [], {
        online: () => navigator.onLine,
        // Outside production the browser tests read every request the sample door got (row 4, E2, E3, E5).
        seen:
          process.env.NODE_ENV === "production"
            ? undefined
            : (request) => {
                const log = window as unknown as { __sampleSaves?: SaveRequest[] };
                (log.__sampleSaves ??= []).push(request);
              },
      }),
  );
  const [versions] = useState(() => new Map((listings ?? []).map((l) => [l.id, l.version])));
  const [saved] = useState(() => new Map<string, Listing>());
  const read = useMemo(() => new Map((listings ?? []).map((l) => [l.id, l])), [listings]);
  // The listing as this door last saved it, until the page is read again with a newer version: that one stands before
  // what the grid saved earlier (row 18b, S4-r6 t7).
  const savedListing = useCallback(
    (id: string) => {
      const kept = saved.get(id);
      return kept && kept.version >= (read.get(id)?.version ?? versionOf?.(id) ?? 0)
        ? kept
        : undefined;
    },
    [saved, read, versionOf],
  );
  /** The listing as the door last saved it, else as the page read it: its own attribute values (row 3h). */
  const currentOf = useCallback(
    (id: string): OwnAttributes => savedListing(id) ?? read.get(id) ?? {},
    [savedListing, read],
  );
  /** What the attribute cells of a listing show (row 3h). */
  const attributeCellsOf = useCallback(
    (l: Listing): Partial<GridRow> =>
      attributes ? attributeCells(l, attributes.catalogOf(l.id)) : {},
    [attributes],
  );
  /** The door's last answer: the record's dialog tells «the server would not take it» from «not allowed» (row 3g). */
  const lastKind = useRef<string>("");
  /** The rule each listing's last write broke, by listing (VP10-4: the record's edit names the part it was in). */
  const refusals = useRef(new Map<string, Invalid>());
  /** The listings whose last write matched their unit to the catalog (row DT-5). */
  const matches = useRef(new Set<string>());
  const customs = useMemo(
    () => new Map<FieldKey, CustomCellField>(typedFields.map((f) => [cellKeyOf(f) as FieldKey, f])),
    [typedFields],
  );
  /** The change a typed cell sends: one detail of the listing, or one value of the company's own field. */
  const changeFor = useCallback(
    (field: CustomCellField, value: CustomEdit["value"]): ListingChange =>
      field.key && isDetailColumn(field.key) && detailWords
        ? detailChange(field.key, value === null ? null : String(value), detailWords)
        : { field: "customField", code: field.code, value },
    [detailWords],
  );
  const [data, setData] = useState<readonly GridRow[]>(() =>
    rows.map((row) => ({ ...row, locked: lock(row) })),
  );
  // The page reads the rows again after a change the server works out (the net to seller of a fee change, row 10): the
  // new rows and versions replace the ones held here. Only for rows the server hands in (stable between renders).
  const seen = useRef({ rows, listings });
  useEffect(() => {
    if (!onServerWork || (seen.current.rows === rows && seen.current.listings === listings)) return;
    seen.current = { rows, listings };
    setData(rows.map((row) => ({ ...row, locked: lock(row) })));
    for (const l of listings ?? [])
      versions.set(l.id, Math.max(versions.get(l.id) ?? 0, l.version));
  }, [onServerWork, rows, listings, versions, lock]);
  const [ask, setAsk] = useState<StatusAsk | null>(null);
  const wide = useSyncExternalStore(
    subscribeWide,
    () => window.matchMedia(WIDE).matches,
    () => false,
  );

  const patch = useCallback(
    (id: string, fields: Partial<GridRow>) => {
      setData((all) =>
        all.map((row) => {
          if (row.id !== id) return row;
          const next = { ...row, ...fields } as GridRow;
          return { ...next, locked: lock(next) };
        }),
      );
    },
    [lock],
  );

  /** One write through the door; the row's version moves on when it saves. */
  const send = useCallback(
    async (
      id: string,
      change: ListingChange,
      at: string,
      via?: "record-ready",
    ): Promise<WriteOutcome> => {
      const outcome = await door.save({
        id,
        version: Math.max(versions.get(id) ?? 1, versionOf?.(id) ?? 1),
        change,
        at,
        ...(via ? { via } : {}),
      });
      lastKind.current = outcome.kind;
      if (outcome.kind === "invalid") refusals.current.set(id, outcome.why);
      else refusals.current.delete(id);
      if (outcome.kind === "saved" && outcome.matched) matches.current.add(id);
      else matches.current.delete(id);
      if (outcome.kind === "saved") {
        versions.set(id, outcome.listing.version);
        saved.set(id, outcome.listing);
        onSaved?.();
        // The project is the unit's and the answer carries the listing: its name comes with the page (row DT-5).
        if (change.field === "record" && change.project !== undefined) onServerWork?.();
        return "saved";
      }
      if (outcome.kind === "conflict" && outcome.current) {
        // Someone changed the listing since: the row shows it as the server keeps it now, never the edit over it.
        const current = outcome.current;
        versions.set(id, current.version);
        saved.set(id, current);
        setData((all) =>
          all.map((row) => {
            if (row.id !== id) return row;
            const next = {
              ...row,
              ...cellsOf(current, labels, row.transaction),
              ...(detailWords ? detailCells(current, detailWords) : {}),
              ...attributeCellsOf(current),
              // The company's own values as the server keeps them now (row 3g, finding of round 1).
              ...Object.fromEntries(
                customKeys
                  .filter((k) => k.startsWith("custom."))
                  .map((k) => [
                    k,
                    (current.customFields as Record<string, unknown> | undefined)?.[k.slice(7)] ??
                      null,
                  ]),
              ),
            } as GridRow;
            return { ...next, locked: lock(next) };
          }),
        );
        return "conflict";
      }
      // The cell never sends a change the rules refuse; if one slips through, the door refused it (row 4).
      return outcome.kind === "invalid" ? "refused" : outcome.kind;
    },
    [
      door,
      versions,
      versionOf,
      labels,
      saved,
      lock,
      onSaved,
      onServerWork,
      detailWords,
      customKeys,
      attributeCellsOf,
    ],
  );
  /** The last write of each listing still on its way. */
  const onWay = useRef(new Map<string, Promise<WriteOutcome>>());
  /**
   * The writes of one listing go one after the other (row 3i): an edit made before the one ahead is saved takes the
   * version that one leaves, instead of meeting it as someone else's change. One made before a real conflict was seen
   * is not sent: the row has just been drawn again as the server keeps it. `ready` runs when the write's turn comes and
   * may stop it with an outcome.
   */
  const write = useCallback(
    (
      id: string,
      change: ListingChange,
      at: string,
      via?: "record-ready",
      ready?: () => WriteOutcome | undefined,
    ): Promise<WriteOutcome> => {
      const ahead = onWay.current.get(id);
      const turn = async (): Promise<WriteOutcome> => {
        if (ahead && (await ahead.catch(() => "fault" as const)) === "conflict") return "conflict";
        return ready?.() ?? (await send(id, change, at, via));
      };
      const mine = turn();
      onWay.current.set(id, mine);
      const leave = () => {
        if (onWay.current.get(id) === mine) onWay.current.delete(id);
      };
      mine.then(leave, leave);
      return mine;
    },
    [send],
  );

  const save = useCallback(
    async (row: GridRow, edit: ListingEdit) => {
      const unit = String(row["Listing.unitNumber"] ?? "");
      const tx = row.transaction;
      const shown = (field: EditedField, value: unknown) =>
        field === PRICE
          ? formatMoney(value as number)
          : field === FEE
            ? String(feeWord(labels, value as Listing["feeInclusion"], tx) ?? value ?? "")
            : statusLabel(value as ListingStandardStatus, tx);
      const what = (field: EditedField, value: unknown) =>
        `${field === FEE ? (labels ? word(labels, "FeeInclusion", tx) : "") : headers[field]} ${headers["Listing.unitNumber"].toLocaleLowerCase("vi")} ${unit}: ${shown(field, value)}`;
      // Only the edited cell and the confirmed time: undoing it never puts another cell back (row 10, AC-6).
      const before: Partial<GridRow> = {
        [edit.field]: row[edit.field],
        [CONFIRMED]: row[CONFIRMED],
      };
      const at = new Date().toISOString();
      const change = toChange(edit);
      const wasFee = listings?.find((l) => l.id === row.id)?.feeInclusion;
      const undoable =
        edit.field === PRICE
          ? priceUndoable(row[PRICE] as number | null)
          : edit.field === FEE
            ? wasFee !== undefined
            : edit.undoable;
      const back: ListingChange =
        edit.field === PRICE
          ? { field: "listPrice", listPrice: row[PRICE] as number }
          : edit.field === FEE
            ? { field: "feeInclusion", feeInclusion: wasFee ?? "Included" }
            : { field: "standardStatus", standardStatus: row[STATUS] as ListingStandardStatus };
      const shownNow =
        edit.field === FEE ? feeWord(labels, edit.value, row.transaction) : edit.value;
      // The cell shows the new value at once; a save that does not go through puts the old one back.
      patch(row.id, { [edit.field]: shownNow, [CONFIRMED]: at });
      const outcome = await runDoorChange({
        done: COPY.done(what(edit.field, edit.value), undoable),
        undone: COPY.undone(
          edit.field === FEE ? what(FEE, wasFee) : what(edit.field, before[edit.field]),
        ),
        write: () => write(row.id, change, at),
        undo: undoable
          ? async () => {
              const result = await write(row.id, back, new Date().toISOString());
              if (result === "saved") {
                patch(row.id, before);
                if (edit.field === FEE) onServerWork?.();
              }
              return result;
            }
          : undefined,
        failed: (why) => COPY.saveFailed(what(edit.field, edit.value).toLocaleLowerCase("vi"), why),
        undoFailed: (why) => COPY.undoFailed(labels!, unit, shown(edit.field, edit.value), why),
      });
      if (outcome === "saved" && edit.field === FEE) onServerWork?.();
      // A conflict already shows the listing as the server keeps it.
      if (outcome !== "saved" && outcome !== "conflict") patch(row.id, before);
      return outcome;
    },
    [headers, labels, listings, patch, write, onServerWork],
  );

  /** One value of a company's own field (row 3g): the cell shows it at once, the door saves it, «Hoàn tác» puts it back. */
  const saveCustom = useCallback(
    async (row: GridRow, edit: CustomEdit) => {
      const field = customs.get(edit.field as FieldKey);
      if (!field || !labels) return;
      const unit = String(row["Listing.unitNumber"] ?? "");
      const shown = (v: unknown) =>
        v === null || v === undefined
          ? COPY.customNone
          : typeof v === "boolean"
            ? v
              ? GRID_COPY.yes
              : GRID_COPY.no
            : COPY.customShown(field.kind, v);
      const what = (v: unknown) =>
        `${field.header} ${headers["Listing.unitNumber"].toLocaleLowerCase("vi")} ${unit}: ${shown(v)}`;
      const key = edit.field as FieldKey;
      const was = (row[key] ?? null) as CustomEdit["value"];
      const before: Partial<GridRow> = {
        [key]: row[key],
        [CONFIRMED]: row[CONFIRMED],
      };
      const at = new Date().toISOString();
      // Words longer than the limit, kept from an imported sheet, cannot be written back: no undo then.
      const undoable = !isDetailColumn(key) || detailUndoable(was);
      patch(row.id, { [key]: edit.value, [CONFIRMED]: at });
      const outcome = await runDoorChange({
        done: COPY.done(what(edit.value), undoable),
        undone: COPY.undone(what(was)),
        write: () => write(row.id, changeFor(field, edit.value), at),
        undo: undoable
          ? async () => {
              const result = await write(row.id, changeFor(field, was), new Date().toISOString());
              if (result === "saved") patch(row.id, before);
              return result;
            }
          : undefined,
        failed: (why) => COPY.saveFailed(what(edit.value).toLocaleLowerCase("vi"), why),
        undoFailed: (why) => COPY.undoFailed(labels, unit, shown(edit.value), why),
      });
      if (outcome !== "saved" && outcome !== "conflict") patch(row.id, before);
    },
    [customs, labels, headers, patch, write, changeFor],
  );

  /** The attribute edits of each row not answered yet, oldest first (row 3i). */
  const comingOf = useRef(new Map<string, AttributeChanges[]>());
  /**
   * One unit attribute of a listing (row 3h): the cell shows it at once, the door saves it as typed by the company;
   * null takes the catalog's value again. «Hoàn tác» writes back the own value and source the listing held before.
   */
  const saveAttribute = useCallback(
    async (row: GridRow, edit: CustomEdit) => {
      const key = edit.field as FieldKey;
      const attribute = attrFields.get(key)?.attribute;
      if (!attribute || !attributes || !labels) return;
      const words = attributes.words;
      const catalogValue = effectiveAttributes({}, attributes.catalogOf(row.id))[attribute].value;
      const text = (value: unknown) => attributeText(words, attribute, value as never);
      const unit = String(row["Listing.unitNumber"] ?? "");
      const now =
        edit.value === null
          ? UNIT_ATTRIBUTE_COPY.backToCatalog(words, attributeText(words, attribute, catalogValue))
          : text(edit.value);
      const what = UNIT_ATTRIBUTE_COPY.what(words, attribute, unit, now);
      const change = attributeChange(attribute, edit.value);
      // The cells the edit moves, from what the listing holds: a new type takes the floor with it, both ways (row 3i).
      const moved: readonly FieldKey[] = attribute === "propertySubType" ? [key, FLOOR] : [key];
      // The edits of this row still on their way count as made: a floor typed right after a new type stands on it.
      const mine = { [attribute]: edit.value } as AttributeChanges;
      const coming = comingOf.current;
      const cellsNow = (): Partial<GridRow> => {
        const changes = Object.assign({}, ...(coming.get(row.id) ?? [])) as AttributeChanges;
        const cells = cellsAfter(currentOf(row.id), attributes.catalogOf(row.id), changes);
        return Object.fromEntries(moved.map((k) => [k, cells[k]])) as Partial<GridRow>;
      };
      const arrived = () => {
        const left = (coming.get(row.id) ?? []).filter((c) => c !== mine);
        if (left.length > 0) coming.set(row.id, left);
        else coming.delete(row.id);
      };
      const putBack = () => patch(row.id, { ...cellsNow(), [CONFIRMED]: row[CONFIRMED] });
      // What undo writes back: what the listing holds when this write's turn comes, after the edits ahead of it.
      let back = attributeUndo(currentOf(row.id), [attribute]);
      const ready = (): WriteOutcome | undefined => {
        const held = currentOf(row.id);
        back = attributeUndo(held, [attribute]);
        const type = effectiveAttributes(held, attributes.catalogOf(row.id)).propertySubType.value;
        // The type this floor was typed for did not go through: the floor fails with it.
        return attribute === "floor" && edit.value !== null && !floorFits(type as string | null)
          ? "fault"
          : undefined;
      };
      const at = new Date().toISOString();
      coming.set(row.id, [...(coming.get(row.id) ?? []), mine]);
      patch(row.id, { ...cellsNow(), [CONFIRMED]: at });
      const outcome = await runDoorChange({
        done: COPY.done(what, true),
        undone: COPY.undone(UNIT_ATTRIBUTE_COPY.what(words, attribute, unit, text(row[key]))),
        write: async () => {
          const result = await write(row.id, change, at, undefined, ready);
          arrived();
          return result;
        },
        undo: async () => {
          const result = await write(row.id, back, new Date().toISOString());
          if (result === "saved") putBack();
          return result;
        },
        failed: (why) => COPY.saveFailed(what.toLocaleLowerCase("vi"), why),
        undoFailed: (why) => COPY.undoFailed(labels, unit, now, why),
      });
      if (outcome !== "saved" && outcome !== "conflict") putBack();
    },
    [attrFields, attributes, labels, currentOf, patch, write],
  );
  /** What an attribute cell's editor says of the catalog for this row (row 3h). */
  const noteOf = useCallback(
    (row: GridRow, field: CustomCellField): AttributeCellNote | undefined => {
      if (!field.attribute || !attributes) return undefined;
      const words = attributes.words;
      const e = effectiveAttributes(currentOf(row.id), attributes.catalogOf(row.id))[
        field.attribute
      ];
      const hasOwn = e.source === "Typed" || e.source === "File";
      return {
        hasOwn,
        // Only an own value has a way back to the catalog; a cell that follows it says nothing more.
        note:
          !hasOwn || e.catalogValue === null
            ? null
            : UNIT_ATTRIBUTE_COPY.cellNote(
                words,
                attributeText(words, field.attribute, e.catalogValue),
              ),
        revert: e.differs ? words.revert : undefined,
        noneText: words.sources.Catalog,
      };
    },
    [attributes, currentOf],
  );
  const dataRef = useRef(data);
  // The latest save, for a command that keeps one identity: the grid's marks call it, and a new function on every render
  // would draw every cell of the grid again after the region said it was ready (VP11, «nothing will draw again»).
  const saveAttributeRef = useRef(saveAttribute);
  useEffect(() => {
    dataRef.current = data;
    saveAttributeRef.current = saveAttribute;
  }, [data, saveAttribute]);
  const revertAttribute = useCallback((id: string, key: FieldKey) => {
    const row = dataRef.current.find((r) => r.id === id);
    if (row) void saveAttributeRef.current(row, { field: key, custom: key, value: null });
  }, []);

  // Pasting a region (row 5): the preview first, then every ticked cell through the same door, undone at once.
  const [plan, setPlan] = useState<PastePlan | null>(null);
  const [applying, setApplying] = useState(false);
  const onPaste = useCallback(
    (paste: RegionPaste) => {
      if (!labels) return;
      const plan = planPaste(
        paste,
        labels,
        (field) => headerOf?.(field) ?? headers[field as InventoryField] ?? field,
        // Row 19's net-to-seller column is worked out from the price and the fees: a paste never writes it.
        PASTE_COMPUTED,
        customs,
        changeFor,
        // Row 3h: living area and bedrooms take a paste as the company's own values, by the cells' readers.
        attributes ? { fields: attrFields, words: attributes.words } : undefined,
        canAdd,
      );
      setPlan({ ...plan, key: Date.now() });
    },
    [labels, headerOf, headers, customs, changeFor, attributes, attrFields, canAdd],
  );
  const applyPaste = useCallback(
    async (ids: readonly string[]) => {
      if (!plan || !labels) return;
      const say = pasteWords(labels);
      // In the plan's order, a row's type before its floor; a line whose needed line is unticked is not written.
      const ticked = new Set(ids);
      const picked = [...plan.writes].flatMap(([id, w]) =>
        ticked.has(id) && (w.needs === undefined || ticked.has(w.needs)) ? [{ id, ...w }] : [],
      );
      // The five attribute cells of a row, from what the listing holds and the changes still on their way (row 3i): a new
      // type moves the floor too, on the way in, on a failed write and on undo.
      const attributesOf = (rowId: string, changes: AttributeChanges = {}) =>
        attributes ? cellsAfter(currentOf(rowId), attributes.catalogOf(rowId), changes) : {};
      const at = new Date().toISOString();
      // Each row's values before the paste, to put back on a failed write and on undo.
      const before = new Map<string, Partial<GridRow>>();
      for (const { row } of picked)
        before.set(row.id, {
          ...before.get(row.id),
          [PRICE]: row[PRICE],
          [STATUS]: row[STATUS],
          [CONFIRMED]: row[CONFIRMED],
        });
      for (const { row, field } of picked)
        // Every typed cell (a custom value or one of the four details, row 3g) keeps its value for undo and failure; a
        // unit attribute is drawn again from the listing.
        if (customs.has(field)) before.set(row.id, { ...before.get(row.id), [field]: row[field] });
      // Row 3h: what each listing held of its own attributes before the paste, so undo puts back value and source.
      const ownBefore = new Map(picked.map(({ row }) => [row.id, { ...currentOf(row.id) }]));
      // How many pasted cells of each row hold a saved value, to know when the row's confirmed time goes back.
      const holding = new Map<string, number>();
      setApplying(true);
      const coming = new Map<string, AttributeChanges>();
      for (const { row, field, cell } of picked) {
        const attribute = attrFields.get(field)?.attribute;
        if (attribute)
          coming.set(row.id, { ...coming.get(row.id), [attribute]: cell as string | number });
      }
      for (const [rowId, changes] of coming)
        patch(rowId, { ...attributesOf(rowId, changes), [CONFIRMED]: at });
      for (const { row, field, change, cell } of picked)
        if (!attrFields.has(field))
          patch(row.id, {
            ...(change.field === "listPrice"
              ? { [PRICE]: change.listPrice }
              : change.field === "standardStatus"
                ? { [STATUS]: change.standardStatus }
                : { [field]: cell ?? null }),
            [CONFIRMED]: at,
          });
      const lines = new Map(plan.changes.map((c) => [c.id, c]));
      const wentAs = new Map<string, WriteOutcome>();
      const outcomes = await runDoorBatch({
        writes: picked.map(({ id, row, field, change, undoable, needs }) => ({
          what: `${lines.get(id)?.where ?? ""} · ${lines.get(id)?.field ?? ""}`,
          write: async () => {
            // The write this one stands on did not go through: it fails with it, for the same reason.
            const before = needs === undefined ? "saved" : (wentAs.get(needs) ?? "fault");
            const outcome = before === "saved" ? await write(row.id, change, at) : before;
            wentAs.set(id, outcome);
            return outcome;
          },
          undo: undoable
            ? async () => {
                const was = before.get(row.id) ?? {};
                const back: ListingChange =
                  field === PRICE
                    ? { field: "listPrice", listPrice: was[PRICE] as number }
                    : field === STATUS
                      ? {
                          field: "standardStatus",
                          standardStatus: was[STATUS] as ListingStandardStatus,
                        }
                      : attrFields.has(field as FieldKey)
                        ? attributeUndo(ownBefore.get(row.id) ?? {}, [
                            attrFields.get(field as FieldKey)!.attribute!,
                          ])
                        : changeFor(
                            customs.get(field as FieldKey)!,
                            (was[field as FieldKey] ?? null) as CustomEdit["value"],
                          );
                const result = await write(row.id, back, new Date().toISOString());
                if (result === "saved") {
                  // The confirmed time goes back only with the row's last cell that still held a pasted value.
                  const left = (holding.get(row.id) ?? 1) - 1;
                  holding.set(row.id, left);
                  patch(row.id, {
                    ...(attrFields.has(field) ? attributesOf(row.id) : { [field]: was[field] }),
                    ...(left === 0 ? { [CONFIRMED]: was[CONFIRMED] } : {}),
                  });
                }
                return result;
              }
            : undefined,
        })),
        done: (saved) =>
          PASTE_COPY.done(saved, say.records(new Set(picked.map((p) => p.row.id)).size)),
        partly: (saved, failed, why) => PASTE_COPY.partly(saved, failed, PASTE_COPY.why[why]),
        noneSaved: (why) => PASTE_COPY.noneSaved(PASTE_COPY.why[why]),
        undone: (count, kept) =>
          kept > 0 ? PASTE_COPY.undoneExcept(count, kept) : PASTE_COPY.undone(count),
        undoFailed: (still, why) => PASTE_COPY.undoFailed(still.join(", "), PASTE_COPY.why[why]),
      });
      // A write that did not go through puts its cell back; the confirmed time too, unless another cell of the row saved.
      picked.forEach(({ row }, i) => {
        if (outcomes[i] === "saved") holding.set(row.id, (holding.get(row.id) ?? 0) + 1);
      });
      picked.forEach(({ row, field }, i) => {
        if (outcomes[i] !== "saved") {
          const was = before.get(row.id) ?? {};
          const kept = (holding.get(row.id) ?? 0) > 0;
          patch(row.id, {
            ...(attrFields.has(field) ? attributesOf(row.id) : { [field]: was[field] }),
            ...(kept ? {} : { [CONFIRMED]: was[CONFIRMED] }),
          });
        }
      });
      setApplying(false);
      setPlan(null);
    },
    [plan, labels, patch, write, changeFor, customs, attrFields, attributes, currentOf],
  );

  const blocked = useMemo(() => new Set(noActivate ?? []), [noActivate]);
  const cellEdit = useMemo<RegionCellEdit | undefined>(() => {
    if (!wide || !listings || !labels) return undefined;
    return {
      action: "updateListing",
      fields: [
        ...((feeEditable ? [PRICE, STATUS, FEE] : [PRICE, STATUS]) as FieldKey[]),
        ...customs.keys(),
        ...attrFields.keys(),
      ],
      label: (row, field) =>
        COPY.editLabel(
          labels,
          headers[field as InventoryField] ?? headerOf?.(field) ?? field,
          String(row["Listing.unitNumber"] ?? ""),
        ),
      render: (session) => (
        <ListingCellEdit
          session={session}
          labels={labels}
          onSave={(edit) => void save(session.row, edit)}
          onAsk={setAsk}
          canActivate={!blocked.has(session.row.id)}
          custom={(() => {
            const own = attrFields.get(session.field);
            if (own)
              return {
                field: own,
                onSave: (edit: CustomEdit) => void saveAttribute(session.row, edit),
                attribute: noteOf(session.row, own),
              };
            const field = customs.get(session.field);
            return field
              ? { field, onSave: (edit: CustomEdit) => void saveCustom(session.row, edit) }
              : undefined;
          })()}
        />
      ),
      paste: onPaste,
      pasteRefused: () => notifyResult({ message: pasteWords(labels).refused }),
    };
  }, [
    wide,
    listings,
    labels,
    headers,
    headerOf,
    save,
    saveCustom,
    customs,
    onPaste,
    feeEditable,
    blocked,
    attrFields,
    saveAttribute,
    noteOf,
  ]);

  const dialogs = labels ? (
    <>
      <StatusNeedsDialog labels={labels} ask={ask} onClose={() => setAsk(null)} onSave={save} />
      <PastePreview
        key={plan?.key ?? 0}
        open={plan !== null}
        title={plan?.title ?? ""}
        changes={plan?.changes ?? NO_LINES}
        skipped={plan?.skipped ?? NO_LINES}
        wrong={plan?.wrong ?? NO_LINES}
        same={plan?.same ?? 0}
        busy={applying}
        onApply={(ids) => void applyPaste(ids)}
        onClose={() => setPlan(null)}
      />
    </>
  ) : null;
  // The record's details (row 3g) are no column of the grid; their save moves the row's confirmed time like any edit.
  const writeListing = useCallback(
    async (id: string, change: ListingChange, at: string, via?: "record-ready") => {
      const written = await write(id, change, at, via);
      // The cell keeps row 4's reading of a 400; the record's dialog says the server would not take it, not «not allowed».
      const outcome = written === "refused" && lastKind.current === "invalid" ? "fault" : written;
      const now = saved.get(id);
      if (outcome === "saved")
        patch(id, {
          [CONFIRMED]: now?.lastConfirmedAt ?? at,
          // The record's dialog saved details: their columns show them too (row 3g).
          ...(now && detailWords ? detailCells(now, detailWords) : {}),
          // And its unit attributes (row 3h).
          ...(now ? attributeCellsOf(now) : {}),
          // And the asking price the record's one «Lưu» (VP10-4) or its quick edit on a phone (row 3d) changed.
          ...(now &&
          (change.field === "listPrice" ||
            (change.field === "record" && change.listPrice !== undefined))
            ? { [PRICE]: now.listPrice ?? null }
            : {}),
          // And the status the record's move-to-Active button (row 15) or its quick edit (row 3d) changed.
          ...(now && change.field === "standardStatus" ? { [STATUS]: now.standardStatus } : {}),
        });
      return outcome;
    },
    [write, patch, saved, detailWords, attributeCellsOf],
  );
  const refusalOf = useCallback((id: string) => refusals.current.get(id) ?? null, []);
  const matchedBy = useCallback((id: string) => matches.current.has(id), []);
  return {
    rows: data,
    cellEdit,
    dialogs,
    writeListing,
    savedListing,
    refusalOf,
    matchedBy,
    revertAttribute,
  };
}
