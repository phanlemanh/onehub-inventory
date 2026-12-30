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
import { SentLog, type Logged } from "@/components/candidate/late-answer";
import { runDoorBatch, runDoorChange, type WriteOutcome } from "@/components/candidate/use-change";
import type { Listing, ListingStandardStatus } from "@/generated/ontology";
import { formatMoney, statusLabel } from "@/lib/format";

import {
  sampleSaveDoor,
  type Invalid,
  type ListingChange,
  type ListingSaveDoor,
  type SaveRequest,
  type UnitBefore,
} from "../save-door";

import { effectiveAttributes, type CatalogAttributes } from "../unit-attributes";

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
import { attributeCells, attributeChange } from "./attribute-cells";
import type { DetailsEditApi, ProjectHeld, ProjectSent, WriteTurn } from "./listing-details-edit";
import { stillStands, undoOf, withWaiting, type WaitingEdit } from "./row-edits";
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

/** What a listing shows in the price, status, confirmed time and fee cells. */
const cellsOf = (
  l: Listing,
  labels: CellEditLabels | undefined,
  tx?: GridRow["transaction"],
): Partial<GridRow> => ({
  [PRICE]: l.listPrice ?? null,
  [STATUS]: l.standardStatus,
  [CONFIRMED]: l.lastConfirmedAt ?? null,
  ...(labels ? { [FEE]: feeWord(labels, l.feeInclusion, tx) } : {}),
});

/** The unit attribute cells of the grid (row 3h): which are edited, their words, and each row's catalog values. */
export interface AttributeCellEdit {
  fields: readonly CustomCellField[];
  words: UnitAttributeWords;
  catalogOf: (id: string) => CatalogAttributes | undefined;
}

/** Gives its content the version of a listing as it was when the content opened: what the person saw when they began. */
function OpenedAt({
  version,
  children,
}: {
  version: () => number;
  children: (seen: number) => ReactNode;
}) {
  const [seen] = useState(version);
  return children(seen);
}

/** A change a press of «Hoàn tác» sends back. */
const undoing = (change: ListingChange): WaitingEdit => ({
  change,
  at: new Date().toISOString(),
  unseen: true,
});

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
  projectReadOf,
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
  /** The project the page read of a listing's waiting unit; undefined for a unit it says nothing of (row NQ-B). */
  projectReadOf?: (id: string) => UnitBefore["project"] | undefined;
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
  writeListing: DetailsEditApi["write"];
  /** Takes the listing a save made beside this hook left at the server. */
  tookSaved: (listing: Listing) => void;
  /** The listing as the door last saved it, when it did (row 3g: the record shows it). */
  savedListing: (id: string) => Listing | undefined;
  /** The listing as its row shows it, the edits on their way included; undefined while the grid has not touched it. */
  shownListing: (id: string) => Listing | undefined;
  /**
   * The listing with every edit on its way over it, the record's and the calls' included; undefined when nothing is on its
   * way (row NQ-B). A box opened again meanwhile starts from this, not from the value that is being replaced.
   */
  listingOnWay: (id: string) => Listing | undefined;
  /** Moves with every edit sent or answered, so the record reads `listingOnWay` again. */
  sendsTick: number;
  /** What the record's last saved write of a listing went over: what undoing that write goes back to. */
  heldBefore: (id: string) => Listing | undefined;
  /** The project given to a waiting unit from its record, until the page has read it (row NQ-B). */
  projectOf: (id: string) => ProjectHeld | undefined;
  /** The project that write went over. */
  projectBefore: (id: string) => ProjectHeld | undefined;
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
  // What the page read last, for the writes: an edit made before the page is read again is answered after it.
  const readNow = useRef(read);
  useEffect(() => {
    readNow.current = read;
  }, [read]);
  /** What the listing holds: as the door last saved it, unless the page has read it newer since. */
  const heldOf = useCallback(
    (id: string): Listing | undefined => {
      const kept = saved.get(id);
      const page = readNow.current.get(id);
      return kept && kept.version >= (page?.version ?? 0) ? kept : page;
    },
    [saved],
  );
  /** What every edited cell of a listing shows. */
  const cellsFor = useCallback(
    (l: Listing, tx?: GridRow["transaction"]) =>
      ({
        ...cellsOf(l, labels, tx),
        ...(detailWords ? detailCells(l, detailWords) : {}),
        ...(attributes ? attributeCells(l, attributes.catalogOf(l.id)) : {}),
        ...Object.fromEntries(
          customKeys
            .filter((k) => k.startsWith("custom."))
            .map((k) => [
              k,
              (l.customFields as Record<string, unknown> | undefined)?.[k.slice(7)] ?? null,
            ]),
        ),
      }) as Partial<GridRow>,
    [labels, detailWords, attributes, customKeys],
  );
  /**
   * The edits of each listing not answered yet, oldest first (row 3i). `unseen`: sent from the record, from a call or by
   * «Hoàn tác». Every box opened meanwhile starts from those too, the rows wait for the answer (row NQ-B).
   */
  const waiting = useRef(new Map<string, WaitingEdit[]>());
  const drawnOver = useCallback(
    (id: string) => (waiting.current.get(id) ?? []).filter((e) => !e.unseen),
    [],
  );
  /** Moves with every edit that is sent or answered: the record reads again what is on its way. */
  const [sendsTick, setSendsTick] = useState(0);
  /**
   * What the last saved of them went over. Taken when its turn comes and told with its answer: the turn of the one
   * behind it comes before anyone has read this.
   */
  const before = useRef(new Map<string, { listing: Listing | undefined; project?: ProjectHeld }>());
  /** The projects given to a waiting unit from its record, each saved at a version of the listing (row NQ-B). */
  const [projects] = useState(() => new SentLog<ProjectHeld, number>());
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
  /** The listing as its row shows it, when the grid has touched it: what it holds with its waiting edits over it. */
  const shownOf = useCallback(
    (id: string): Listing | undefined => {
      const edits = drawnOver(id);
      const held = heldOf(id);
      return held && (edits.length > 0 || saved.get(id) === held)
        ? withWaiting(held, edits)
        : undefined;
    },
    [heldOf, saved, drawnOver],
  );
  /** The listing with everything on its way to it, shown in its row or not: what a box opened now starts from. */
  const listingOnWay = useCallback(
    (id: string) => {
      const edits = waiting.current.get(id) ?? [];
      const held = heldOf(id);
      return held && edits.length > 0 ? withWaiting(held, edits) : undefined;
    },
    [heldOf],
  );
  const drawn = useCallback(
    (row: GridRow, shown: Listing | undefined): GridRow => {
      const next = shown ? ({ ...row, ...cellsFor(shown, row.transaction) } as GridRow) : row;
      return { ...next, locked: lock(next) };
    },
    [cellsFor, lock],
  );
  // The latest way to draw a row, for the same answers: the page read again may bring another catalog value too.
  const drawnNow = useRef(drawn);
  useEffect(() => {
    drawnNow.current = drawn;
  }, [drawn]);
  // The page reads the rows again after a change the server works out (the net to seller of a fee change, row 10): the
  // new rows and versions replace the ones held here. Only for rows the server hands in (stable between renders).
  const seen = useRef({ rows, listings });
  useEffect(() => {
    if (!onServerWork || (seen.current.rows === rows && seen.current.listings === listings)) return;
    seen.current = { rows, listings };
    // An edit still on its way stays over what the page read (row 3i).
    setData(rows.map((row) => drawn(row, shownOf(row.id))));
    for (const l of listings ?? [])
      versions.set(l.id, Math.max(versions.get(l.id) ?? 0, l.version));
  }, [onServerWork, rows, listings, versions, drawn, shownOf]);
  const [ask, setAsk] = useState<(StatusAsk & { seen?: number }) | null>(null);
  const wide = useSyncExternalStore(
    subscribeWide,
    () => window.matchMedia(WIDE).matches,
    () => false,
  );

  /**
   * Draws a row again: the one way a cell of the grid changes, whoever changed it (row 3i, AC-10). Every edit is drawn when
   * it is made and when its answer comes, from what the listing holds then and the edits still waiting.
   */
  const draw = useCallback(
    (id: string) => {
      const held = heldOf(id);
      const shown = held && withWaiting(held, drawnOver(id));
      const paint = drawnNow.current;
      setData((all) => all.map((row) => (row.id === id ? paint(row, shown) : row)));
    },
    [heldOf, drawnOver],
  );

  /** The version of a listing this grid knows of: the door's last answer, or the page's when it has read it newer. */
  const knownVersion = useCallback(
    (id: string) => Math.max(versions.get(id) ?? 1, versionOf?.(id) ?? 1),
    [versions, versionOf],
  );
  /** The versions this grid's own saves moved each listing between, from the one sent to the one answered. */
  const ownSteps = useRef(new Map<string, Map<number, number>>());
  /**
   * Whether someone else changed a listing since the version the person had when they pressed: the versions between that
   * one and the one known now are not all this grid's own saves.
   */
  const changedByOthers = useCallback(
    (id: string, pressedAt: number): boolean => {
      const own = ownSteps.current.get(id);
      let reached = pressedAt;
      while (reached < knownVersion(id)) {
        const next = own?.get(reached);
        if (next === undefined) return true;
        reached = next;
      }
      return false;
    },
    [knownVersion],
  );
  /** The listing as the server keeps it after a save made from this page over the version `over`. */
  const keep = useCallback(
    (id: string, over: number, listing: Listing) => {
      // A call that is only noted leaves the version as it is: no step (it would lead nowhere but back to itself).
      if (listing.version > over) {
        const own = ownSteps.current.get(id) ?? new Map<number, number>();
        ownSteps.current.set(id, own.set(over, listing.version));
      }
      // The page may have read a newer version while this answer was on its way: the version never goes back.
      versions.set(id, Math.max(knownVersion(id), listing.version));
      saved.set(id, listing);
    },
    [versions, knownVersion, saved],
  );
  /**
   * Takes what the server answered to a save that did not go through here, a call recorded in the phone's sheet: the row, the
   * record and the next write start from it. An answer older than what is known here changes nothing.
   */
  const tookSaved = useCallback(
    (listing: Listing) => {
      const over = knownVersion(listing.id);
      if (listing.version < over) return;
      keep(listing.id, over, listing);
      draw(listing.id);
    },
    [knownVersion, keep, draw],
  );
  /** One write through the door; the row's version moves on when it saves. */
  const send = useCallback(
    async (
      id: string,
      change: ListingChange,
      at: string,
      via?: "record-ready",
    ): Promise<WriteOutcome> => {
      const version = knownVersion(id);
      const outcome = await door.save({
        id,
        version,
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
        keep(id, version, outcome.listing);
        onSaved?.();
        // The project is the unit's and the answer carries the listing: its name comes with the page (row DT-5).
        if (change.field === "record" && change.project !== undefined) onServerWork?.();
        return "saved";
      }
      // Changed through another listing of the unit: no listing says so, the page does once it reads the unit again.
      if (outcome.kind === "conflict" && change.field === "record" && change.project !== undefined)
        onServerWork?.();
      if (outcome.kind === "conflict" && outcome.current) {
        // Someone changed the listing since: the row shows it as the server keeps it now, never the edit over it.
        versions.set(id, outcome.current.version);
        saved.set(id, outcome.current);
        return "conflict";
      }
      // The cell never sends a change the rules refuse; if one slips through, the door refused it (row 4).
      return outcome.kind === "invalid" ? "refused" : outcome.kind;
    },
    [door, versions, knownVersion, saved, keep, onSaved, onServerWork],
  );
  /** An edit is made, and waits for its answer. */
  const waits = useCallback((id: string, edit: WaitingEdit) => {
    waiting.current.set(id, [...(waiting.current.get(id) ?? []), edit]);
    setSendsTick((n) => n + 1);
  }, []);
  /** An edit waits no more: the server answered it, or it is not sent. */
  const answered = useCallback((id: string, edit: WaitingEdit) => {
    setSendsTick((n) => n + 1);
    const left = (waiting.current.get(id) ?? []).filter((e) => e !== edit);
    if (left.length > 0) waiting.current.set(id, left);
    else waiting.current.delete(id);
  }, []);
  /** The last write of each listing still on its way. */
  const onWay = useRef(new Map<string, Promise<WriteOutcome>>());
  /**
   * The writes of one listing go one after the other (row 3i): an edit made before the one ahead is saved takes the
   * version that one leaves, instead of meeting it as someone else's change. This is also the one place that keeps a
   * person from writing over a change they had not seen (AC-10): `pressedAt` is the version they had when they pressed,
   * or when they opened the editor, the preview or the dialog the press is made in; by default now. And a write whose turn comes after someone else's change was seen is a conflict and is not sent.
   * `ready` runs when the write's turn comes and may stop it with an outcome; `edit` is the waiting edit this write
   * carries, which waits no more once it is answered; `also` is an answer from outside this grid it waits for too.
   */
  const write = useCallback(
    (
      id: string,
      change: ListingChange,
      at: string,
      {
        via,
        ready,
        edit,
        also,
        pressedAt = knownVersion(id),
      }: {
        via?: "record-ready";
        ready?: () => WriteOutcome | undefined;
        edit?: WaitingEdit;
        also?: Promise<void> | undefined;
        pressedAt?: number;
      } = {},
    ): Promise<WriteOutcome> => {
      const ahead = onWay.current.get(id);
      const turn = async (): Promise<WriteOutcome> => {
        try {
          // With nothing ahead the write goes at once, in the same step as the press.
          if (ahead) await ahead.catch(() => "fault" as const);
          if (also) await also;
          if (changedByOthers(id, pressedAt)) return "conflict";
          return ready?.() ?? (await send(id, change, at, via));
        } finally {
          if (edit) answered(id, edit);
          draw(id);
        }
      };
      const mine = turn();
      onWay.current.set(id, mine);
      const leave = () => {
        if (onWay.current.get(id) === mine) onWay.current.delete(id);
      };
      mine.then(leave, leave);
      return mine;
    },
    [send, knownVersion, changedByOthers, answered, draw],
  );
  /**
   * One edit of a listing from the moment it is made: its row shows it at once, `write` sends it in its turn, and `held` and
   * `back` say what the listing held when that turn came and the change that puts it back.
   */
  const begin = useCallback(
    (id: string, change: ListingChange, at: string, pressedAt = knownVersion(id)) => {
      const edit: WaitingEdit = { change, at };
      waits(id, edit);
      draw(id);
      let held = heldOf(id);
      const ready = (): WriteOutcome | undefined => {
        held = heldOf(id);
        return held && !stillStands(held, attributes?.catalogOf(id), change) ? "fault" : undefined;
      };
      return {
        held: () => held,
        back: () => held && undoOf(held, change),
        write: () => write(id, change, at, { ready, edit, pressedAt }),
        /** Takes the edit off the row unsent. */
        drop: () => {
          answered(id, edit);
          draw(id);
        },
      };
    },
    [attributes, heldOf, knownVersion, waits, answered, draw, write],
  );
  const undoWrite = useCallback(
    (id: string, back: ListingChange, pressed?: { at: number; edit: WaitingEdit }) => {
      const edit = pressed?.edit ?? undoing(back);
      if (!pressed) waits(id, edit);
      return write(id, back, edit.at, { edit, pressedAt: pressed?.at });
    },
    [waits, write],
  );

  const save = useCallback(
    async (row: GridRow, edit: ListingEdit, seen?: number) => {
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
      const one = begin(row.id, toChange(edit), new Date().toISOString(), seen);
      const was = () => {
        const held = one.held();
        if (!held) return null;
        return edit.field === FEE ? held.feeInclusion : cellsFor(held, tx)[edit.field];
      };
      const outcome = await runDoorChange({
        // Read once the write is answered: what the listing held then is what «Hoàn tác» goes back to.
        get done() {
          return COPY.done(what(edit.field, edit.value), one.back() !== undefined);
        },
        get undone() {
          return COPY.undone(what(edit.field, was()));
        },
        write: one.write,
        get undo() {
          const back = one.back();
          return back
            ? async () => {
                const result = await undoWrite(row.id, back);
                if (result === "saved" && edit.field === FEE) onServerWork?.();
                return result;
              }
            : undefined;
        },
        failed: (why) => COPY.saveFailed(what(edit.field, edit.value).toLocaleLowerCase("vi"), why),
        undoFailed: (why) => COPY.undoFailed(labels!, unit, shown(edit.field, edit.value), why),
      });
      if (outcome === "saved" && edit.field === FEE) onServerWork?.();
      return outcome;
    },
    [headers, labels, begin, cellsFor, undoWrite, onServerWork],
  );

  /** One value of a company's own field (row 3g): the cell shows it at once, the door saves it, «Hoàn tác» puts it back. */
  const saveCustom = useCallback(
    async (row: GridRow, edit: CustomEdit, seen?: number) => {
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
      const one = begin(row.id, changeFor(field, edit.value), new Date().toISOString(), seen);
      const was = () => {
        const held = one.held();
        return held ? cellsFor(held)[edit.field as FieldKey] : null;
      };
      await runDoorChange({
        get done() {
          return COPY.done(what(edit.value), one.back() !== undefined);
        },
        get undone() {
          return COPY.undone(what(was()));
        },
        write: one.write,
        get undo() {
          const back = one.back();
          return back ? () => undoWrite(row.id, back) : undefined;
        },
        failed: (why) => COPY.saveFailed(what(edit.value).toLocaleLowerCase("vi"), why),
        undoFailed: (why) => COPY.undoFailed(labels, unit, shown(edit.value), why),
      });
    },
    [customs, labels, headers, begin, cellsFor, undoWrite, changeFor],
  );

  /**
   * One unit attribute of a listing (row 3h): the cell shows it at once, the door saves it as typed by the company;
   * null takes the catalog's value again. «Hoàn tác» writes back the own value and source the listing held before.
   */
  const saveAttribute = useCallback(
    async (row: GridRow, edit: CustomEdit, seen?: number) => {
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
      const one = begin(
        row.id,
        attributeChange(attribute, edit.value),
        new Date().toISOString(),
        seen,
      );
      await runDoorChange({
        done: COPY.done(what, true),
        get undone() {
          const was = cellsFor(one.held()!)[key];
          return COPY.undone(UNIT_ATTRIBUTE_COPY.what(words, attribute, unit, text(was)));
        },
        write: one.write,
        get undo() {
          const back = one.back();
          return back ? () => undoWrite(row.id, back) : undefined;
        },
        failed: (why) => COPY.saveFailed(what.toLocaleLowerCase("vi"), why),
        undoFailed: (why) => COPY.undoFailed(labels, unit, now, why),
      });
    },
    [attrFields, attributes, labels, begin, cellsFor, undoWrite],
  );
  /** What an attribute cell's editor says of the catalog for this row (row 3h). */
  const noteOf = useCallback(
    (row: GridRow, field: CustomCellField): AttributeCellNote | undefined => {
      if (!field.attribute || !attributes) return undefined;
      const words = attributes.words;
      // With the edits on their way (row 3i): what the cell shows decides what a choice of the catalog's value undoes.
      const held = listingOnWay(row.id) ?? shownOf(row.id) ?? read.get(row.id) ?? {};
      const e = effectiveAttributes(held, attributes.catalogOf(row.id))[field.attribute];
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
    [attributes, listingOnWay, shownOf, read],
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
  const [plan, setPlan] = useState<(PastePlan & { seen: ReadonlyMap<string, number> }) | null>(
    null,
  );
  const [applying, setApplying] = useState(false);
  const onPaste = useCallback(
    (paste: RegionPaste) => {
      if (!labels) return;
      // Weighed against what is on its way to each row, as an open cell is: a value pasted over it is a change (row NQ-B).
      const cells = paste.cells.map((c) => {
        const onWay = c.group === undefined ? listingOnWay(c.row.id) : undefined;
        return onWay ? { ...c, row: drawn(c.row, onWay) } : c;
      });
      const plan = planPaste(
        { ...paste, cells },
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
      // The preview shows the values of now: what is applied from it counts from here.
      const seen = new Map(
        [...plan.writes.values()].map((w) => [w.row.id, knownVersion(w.row.id)]),
      );
      setPlan({ ...plan, key: Date.now(), seen });
    },
    [
      labels,
      headerOf,
      headers,
      customs,
      changeFor,
      attributes,
      attrFields,
      canAdd,
      knownVersion,
      drawn,
      listingOnWay,
    ],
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
      setApplying(true);
      const at = new Date().toISOString();
      const edits = picked.map((p) => ({
        ...p,
        one: begin(p.row.id, p.change, at, plan.seen.get(p.row.id)),
      }));
      const lines = new Map(plan.changes.map((c) => [c.id, c]));
      const wentAs = new Map<string, WriteOutcome>();
      // One press of «Hoàn tác» takes every cell back: all of them count from the versions of that press, and wait from it.
      let pressed = new Map<string, { at: number; edit: WaitingEdit }>();
      const takenBack = new Set<string>();
      await runDoorBatch({
        writes: edits.map(({ id, row, needs, one }) => ({
          what: `${lines.get(id)?.where ?? ""} · ${lines.get(id)?.field ?? ""}`,
          write: async () => {
            // The write this one stands on did not go through: it fails with it, for the same reason.
            const before = needs === undefined ? "saved" : (wentAs.get(needs) ?? "fault");
            if (before !== "saved") one.drop();
            const outcome = before === "saved" ? await one.write() : before;
            wentAs.set(id, outcome);
            return outcome;
          },
          get undo() {
            const back = one.back();
            return back
              ? async () => {
                  const outcome = await undoWrite(row.id, back, pressed.get(id));
                  if (outcome === "saved") takenBack.add(id);
                  return outcome;
                }
              : undefined;
          },
        })),
        undoing: () => {
          pressed = new Map();
          for (const { id, row, one } of [...edits].reverse()) {
            const back = one.back();
            if (!back || wentAs.get(id) !== "saved" || takenBack.has(id)) continue;
            const edit = undoing(back);
            pressed.set(id, { at: knownVersion(row.id), edit });
            waits(row.id, edit);
          }
        },
        done: (saved) =>
          PASTE_COPY.done(saved, say.records(new Set(picked.map((p) => p.row.id)).size)),
        partly: (saved, failed, why) => PASTE_COPY.partly(saved, failed, PASTE_COPY.why[why]),
        noneSaved: (why) => PASTE_COPY.noneSaved(PASTE_COPY.why[why]),
        undone: (count, kept) =>
          kept > 0 ? PASTE_COPY.undoneExcept(count, kept) : PASTE_COPY.undone(count),
        undoFailed: (still, why) => PASTE_COPY.undoFailed(still.join(", "), PASTE_COPY.why[why]),
      });
      setApplying(false);
      setPlan(null);
    },
    [plan, labels, begin, waits, undoWrite, knownVersion],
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
      render: (opened) => {
        // The editor starts from what was sent from the record or by «Hoàn tác» too, and compares with it (row NQ-B).
        const onWay = listingOnWay(opened.row.id);
        const session = onWay ? { ...opened, row: drawn(opened.row, onWay) } : opened;
        return (
          // Keyed: an editor may go straight to another cell, and starts afresh there.
          <OpenedAt
            key={`${session.row.id}:${session.field}`}
            version={() => knownVersion(session.row.id)}
          >
            {(seen) => (
              <ListingCellEdit
                session={session}
                labels={labels}
                onSave={(edit) => void save(session.row, edit, seen)}
                onAsk={(ask) => setAsk({ ...ask, seen })}
                canActivate={!blocked.has(session.row.id)}
                custom={(() => {
                  const own = attrFields.get(session.field);
                  if (own)
                    return {
                      field: own,
                      onSave: (edit: CustomEdit) => void saveAttribute(session.row, edit, seen),
                      attribute: noteOf(session.row, own),
                    };
                  const field = customs.get(session.field);
                  return field
                    ? {
                        field,
                        onSave: (edit: CustomEdit) => void saveCustom(session.row, edit, seen),
                      }
                    : undefined;
                })()}
              />
            )}
          </OpenedAt>
        );
      },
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
    knownVersion,
    listingOnWay,
    drawn,
  ]);

  const dialogs = labels ? (
    <>
      <StatusNeedsDialog
        labels={labels}
        ask={ask}
        // Only its own: a move answered late leaves the dialog asked for since, and the words typed in it (row NQ-B).
        onClose={() => setAsk((now) => (now === ask ? null : now))}
        onSave={(row, edit) => save(row, edit, ask?.seen)}
      />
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
  /** Whether the page read a listing again since a project was saved with it. */
  const projectRead = useCallback(
    (id: string, { saved: at }: Logged<ProjectHeld, number>) =>
      at !== undefined && at <= (read.get(id)?.version ?? versionOf?.(id) ?? 0),
    [read, versionOf],
  );
  // The record's details (row 3g) are no column of the grid; their save moves the row's confirmed time like any edit.
  const writeListing = useCallback(
    async (
      id: string,
      change: ListingChange,
      at: string,
      via?: "record-ready",
      project?: ProjectSent,
      remade?: (held: Listing) => ListingChange,
      turn?: WriteTurn,
    ) => {
      const sent = { ...change };
      const edit: WaitingEdit = { change, at, unseen: true };
      waits(id, edit);
      // A project saved before the page last read the unit: what it read stands, someone may have changed it since.
      const [oldest] = projects.of(id);
      const behind = oldest && projectRead(id, oldest) ? oldest : undefined;
      const changesProject = () => sent.field === "record" && sent.project !== undefined;
      let given = project && changesProject() ? projects.add(id, project.gives) : undefined;
      let over: { listing: Listing | undefined; project?: ProjectHeld } | undefined;
      const ready = () => {
        const [last] = projects.of(id);
        const kept = last?.saved !== undefined && last !== behind ? last.value : project?.read;
        const held = heldOf(id);
        over = { listing: held, ...(kept ? { project: kept } : {}) };
        if (remade && held) {
          edit.change = remade(held);
          Object.assign(sent, edit.change);
          setSendsTick((n) => n + 1);
          if (project && !given && changesProject()) given = projects.add(id, project.gives);
        }
        if (project && sent.field === "record" && sent.project !== undefined) {
          // What the person saw the unit had: a save of theirs that stands, or what the page read (row NQ-B).
          const { began } = project;
          const theirs = last?.saved !== undefined && (last !== behind || began?.own);
          const seen = theirs
            ? last.value.unit.project
            : began
              ? began.project
              : projectReadOf?.(id);
          // One made by its name has no id here until the page reads the unit again: nothing is said of it.
          if (seen !== undefined && !(seen && "newSubdivisionName" in seen))
            sent.projectRead = seen;
        }
        return turn?.leaves(knownVersion(id)) === false ? "fault" : undefined;
      };
      let written: WriteOutcome | undefined;
      try {
        written = await write(id, sent, at, {
          ready,
          edit,
          also: turn?.ahead,
          ...(turn?.seen === undefined ? {} : { pressedAt: turn.seen }),
          ...(via ? { via } : {}),
        });
      } finally {
        if (written === "saved") {
          given?.saved(saved.get(id)?.version ?? 0);
          if (over) before.current.set(id, over);
        } else given?.failed();
      }
      // The cell keeps row 4's reading of a 400; the record's dialog says the server would not take it, not «not allowed».
      return written === "refused" && lastKind.current === "invalid" ? "fault" : written;
    },
    [waits, write, heldOf, knownVersion, saved, projects, projectRead, projectReadOf],
  );
  const heldBefore = useCallback((id: string) => before.current.get(id)?.listing, []);
  const projectOf = useCallback(
    (id: string) => {
      const last = projects.of(id).at(-1);
      return last && !projectRead(id, last) ? last.value : undefined;
    },
    [projects, projectRead],
  );
  const projectBefore = useCallback((id: string) => before.current.get(id)?.project, []);
  const refusalOf = useCallback((id: string) => refusals.current.get(id) ?? null, []);
  const matchedBy = useCallback((id: string) => matches.current.has(id), []);
  return {
    rows: data,
    cellEdit,
    dialogs,
    writeListing,
    tookSaved,
    savedListing,
    shownListing: shownOf,
    listingOnWay,
    sendsTick,
    heldBefore,
    projectOf,
    projectBefore,
    refusalOf,
    matchedBy,
    revertAttribute,
  };
}
