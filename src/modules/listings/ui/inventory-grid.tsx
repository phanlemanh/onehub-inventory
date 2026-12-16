"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import {
  CONTENT_WIDTH_KINDS,
  alignFor,
  columnWidthCh,
  type FieldKey,
  type TypedColumn,
} from "@/components/candidate/column-kind";
import {
  DataRegion,
  type AddRowContext,
  type GridRow,
  type RegionStatus,
} from "@/components/candidate/data-region";
import type { RegionPhoneList } from "@/components/candidate/phone-list";
import { useRowPick } from "@/components/candidate/row-pick";
import {
  filterRows,
  STATUS_ORDER,
  type ColumnFilters,
  type GridView,
} from "@/components/candidate/grid-view";
import { usePlaceChange } from "@/components/templates/app-shell/place-change";
import { notifyResult } from "@/components/templates/notify";
import { Button } from "@/components/ui/button";
import type { Listing, ListingPropertySubType, ListingStandardStatus } from "@/generated/ontology";
import { allowedScope } from "@/modules/identity";
import { PermittedAction, usePermitted, useSessionRoles } from "@/modules/identity/ui";

import type { ListingSaveDoor } from "../save-door";
import { effectiveAttributes, type CatalogAttributes } from "../unit-attributes";
import {
  GRID_ATTRIBUTES,
  MORE_ATTRIBUTES,
  attributeCellFields,
  attributeCells,
  attributeOfColumn,
} from "./attribute-cells";
import { AttributeDiffersMark, MARK_ROOM_CH, MarkLookProvider } from "./attribute-differs-mark";
import { attributeText, type MarkLook, type UnitAttributeWords } from "./unit-attribute-copy";
import { httpSaveDoor } from "./http-save-door";
import { detailCells, type DetailColumnWords } from "./detail-cells";
import { DetailsEditProvider, type DetailsEditApi } from "./listing-details-edit";
import { samplePhotoSource } from "./photos/sample-source";
import { PhotoSourceProvider } from "./photos/source";
import type { SavedView } from "../saved-view";

import {
  FEE_INCLUSION_FIELD,
  INVENTORY_GROUP_BY,
  cardNetOf,
  inventoryColumns,
  type InventoryCustomColumn,
  type InventoryFeeHeaders,
  type InventoryField,
  type InventoryState,
} from "./inventory-rows";
import type { AskWords } from "./ask-copy";
import { ListingCard, listingRecord, listingView, type FullRecordInput } from "./listing-record";
import { recordInputFor } from "./sample-record";
import { listingDraftView, useDraftSaveFilled } from "./listing-record-draft";
import { SaveViewButtons } from "./save-view-buttons";
import { ViewsButton } from "./views-button";
import { gridView, sameAsStored, savedViewHref } from "./saved-view-api";
import { savedViewCopy, type SavedViewLabels } from "./saved-view-copy";
import type { CellEditLabels } from "./cell-edit-copy";
import { useListingCellEdit } from "./use-listing-cell-edit";
import { AddRow, newAddRowMemory } from "./add-row";
import { pasteColumnsOf, usePasteAdd } from "./add-row-paste";
import type { GeoNode } from "./geo-tree";
import { StatusStrip, filtersWithStatus, focusChip, litStatus } from "./status-strip";
import { trialCells, trialColumns } from "./trial-columns";
import { PhoneScope, StatusMenu, TrialViews, TypeTabs, firstTrialState } from "./trial-layout";
import { focusAgain, targetOf, useTrialScope, useTrialView } from "./use-trial-scope";
import { useGeoPlace } from "./use-geo-place";
import { openingFilters, readFilterAddress } from "./filter-address";
import { useFilterAddress } from "./use-filter-address";

/** Rows kept when part of the load fails: the first page and a half, so the partial state still spans two pages. */
const PARTIAL_ROWS = 40;
/** TRIAL: one empty tree for every render without places. */
const NO_PLACES: readonly GeoNode[] = [];
/** The fee inclusion column is in the Cột menu, off until the person turns it on (row 19, Hỏi-3). */
const HIDDEN_AT_FIRST = [FEE_INCLUSION_FIELD] as const;

/**
 * The unit attribute columns keep `roomCh` more for the catalog mark after their value (row 3h), so the mark never
 * covers the value nor pushes it out. The grid fits a text column to its longest value, leaving no room for a mark, so
 * floor and direction (variant B) show as choice-kind columns, whose width the screen sets; the grid frame is unchanged.
 */
function withMarkRoom(columns: TypedColumn[], roomCh: number): TypedColumn[] {
  if (roomCh === 0) return columns;
  return columns.map((c) => {
    if (!attributeOfColumn(c.field)) return c;
    const kind = CONTENT_WIDTH_KINDS.includes(c.kind) ? "select" : c.kind;
    return {
      ...c,
      kind,
      align: alignFor(kind),
      widthCh: columnWidthCh(c.header, kind) + roomCh,
    };
  });
}

/** The inventory grid: the screen declares columns, rows, its empty reason and what one listing's record shows. */
export function InventoryGrid({
  title,
  headers,
  customColumns,
  feeHeaders,
  rows,
  state,
  emptyWhy,
  reloadLabel,
  emptyLink,
  filters,
  addressFilters,
  staleLinkNote,
  savedViews,
  openView,
  viewLabels,
  askWords,
  fullRecord,
  listings,
  editLabels,
  door,
  live = false,
  readFailed = false,
  noActivate,
  geoTree,
  detailWords,
  unitAttributes,
  addRow = false,
  trial,
}: {
  title: string;
  headers: Readonly<Record<InventoryField, string>>;
  /** The company's own columns (row 7e), after the eight standard ones. */
  customColumns?: readonly InventoryCustomColumn[];
  /** Headers of the fee columns (row 19); without them the grid has no net-to-seller or fee inclusion column. */
  feeHeaders?: InventoryFeeHeaders;
  rows: readonly GridRow[];
  state: InventoryState;
  emptyWhy: string;
  /** The empty state's next step: load the list again (someone may have added units meanwhile). */
  reloadLabel: string;
  /**
   * A way to fill the list from elsewhere (row 11: the import screen): the empty state then says it in one sentence with one
   * link, shown only to a session the permission table gives importListings, and has no button (design-assembly empty-state).
   */
  emptyLink?: { lead: string; word: string; href: string };
  /** Column filters the grid opens with (a status shortcut, or the top-bar search of row 3f). */
  filters?: ColumnFilters;
  /**
   * The address's `filter=` values (row VP11-3, AC-7, AC-8), read once on this grid's own columns over `filters`; empty
   * while a saved view is open.
   */
  addressFilters?: readonly string[];
  /** Said once when the page opens: the address named a listing that is not among the rows (a stale link, row 3f). */
  staleLinkNote?: string;
  /** The person's saved views (row 2c); null when their roles cannot save one, "unreadable" when they could not be read. */
  savedViews?: readonly SavedView[] | "unreadable" | null;
  /** The saved view the address opens; the grid opens with its arrangement. */
  openView?: SavedView | null;
  /** Words of the saved views, from the label table (needed with `savedViews`). */
  viewLabels?: SavedViewLabels;
  /** Words of the AskListAgent and ReportUnitError buttons in the record (row 3e), from the label table. */
  askWords?: AskWords;
  /** Each row's unit and listings with the record's labels (row 3b); without it the record shows the eight fields. */
  fullRecord?: FullRecordInput;
  /** The listings the rows show: with them, price and status are edited in the cell under the permission table (row 4). */
  listings?: readonly Listing[];
  /** Words of the cell editors from the label table (needed with `listings`). */
  editLabels?: CellEditLabels;
  /** The save door of those edits (tests); otherwise the real /api/v1 door when `live`, the sample door when not. */
  door?: ListingSaveDoor;
  /** The rows are the company's real listings (row 10): edits go to /api/v1 and «Tải lại» reads them again. */
  live?: boolean;
  /** The company's listings could not be read (row 10): «Thử lại» reads them again from the server. */
  readFailed?: boolean;
  /** Rows whose status cell does not offer Active to this person (row 10, AC-5). */
  noActivate?: readonly string[];
  /** 2d: the places of the grid's rows; the second column's place entries then filter the grid in place. */
  geoTree?: readonly GeoNode[];
  /** Row 3g (Hỏi-3 «lối C»): the four details as columns, edited on their cells; their words from the label table. */
  detailWords?: DetailColumnWords;
  /**
   * Row 3h: the listing's own unit attributes — their words, what the catalog says for each listing, the mark's look
   * (`?mark=`) and whether floor, direction and sub type show as columns too (`?columns=five`, variant B).
   */
  unitAttributes?: {
    words: UnitAttributeWords;
    catalog: Readonly<Record<string, CatalogAttributes>>;
    look?: MarkLook;
    more?: boolean;
  };
  /**
   * Row 12b: the screen offers the add row under the grid (the company's real listings). It shows only to a session
   * with createListing; a block pasted into it opens the paste preview the screen's provider gives (`PasteAddOpener`).
   */
  addRow?: boolean;
  /**
   * TRIAL (2026-12-16): the proposed layout, on made-up units only. The complex and the street of each
   * listing, which the grid's own rows do not carry yet.
   */
  trial?: {
    complexOf: Readonly<Record<string, string>>;
    streetOf: Readonly<Record<string, string>>;
  };
}) {
  const router = useRouter();
  const permitted = usePermitted();
  // Row 12b (AC-1): the add row, and paste past the bottom into it, only for a session that may create a listing.
  const canAdd = addRow && permitted("createListing");
  const roles = useSessionRoles();
  const openPasteAdd = usePasteAdd();
  const [current, setCurrent] = useState<InventoryState>(state);
  // A new read of the page (Tải lại, or after a change the server works out) brings its own state.
  const [givenState, setGivenState] = useState(state);
  if (givenState !== state) {
    setGivenState(state);
    setCurrent(state);
  }
  const [realDoor] = useState(() => (live && !door ? httpSaveDoor() : undefined));
  // Row 15: the record's photos come from /api/v1 when live, from the sample photos on the sample company.
  const [photoSource] = useState(() => (live ? null : samplePhotoSource()));
  const place = usePlaceChange();
  const [view, setView] = useState<GridView | null>(null);
  const saved = useMemo(() => (openView ? gridView(openView.view) : undefined), [openView]);
  const copy = useMemo(() => (viewLabels ? savedViewCopy(viewLabels) : null), [viewLabels]);
  const changed =
    openView != null && saved !== undefined && view !== null && !sameAsStored(view, saved);
  // The second column marks the open view «đã đổi» while the grid differs from what was saved (Hỏi-5: never saved by itself).
  const { setChanged } = place;
  const openHref = openView ? savedViewHref(openView.id) : null;
  useEffect(() => {
    setChanged(changed && openHref ? { href: openHref, mark: copy?.changed ?? "" } : null);
  }, [changed, openHref, setChanged, copy]);
  useEffect(() => () => setChanged(null), [setChanged]);
  // A new record opens as a draft in the same panel only once its save slot is filled (VP10-4, Hỏi-2).
  const draftFilled = useDraftSaveFilled();
  // Row 16: the units ticked for «Gửi cho khách», when the page put the grid inside a pick; its panel takes the same
  // draft slot while its address is open.
  const pick = useRowPick();
  const pickDraft = pick?.draft ?? null;
  const record = useMemo(() => {
    const opened = listingRecord(headers, recordInputFor(fullRecord, live), askWords);
    const words = fullRecord?.draft;
    const listingDraft =
      draftFilled && fullRecord && words
        ? () => listingDraftView(fullRecord.labels, words)
        : undefined;
    if (pickDraft) return { ...opened, draft: () => pickDraft };
    return listingDraft ? { ...opened, draft: listingDraft } : opened;
  }, [headers, fullRecord, live, askWords, draftFilled, pickDraft]);
  // A shared link to a listing that left the inventory opens the grid as usual, and says why no record opened.
  const staleSaid = useRef(false);
  useEffect(() => {
    if (!staleLinkNote || staleSaid.current) return;
    staleSaid.current = true;
    notifyResult({ message: staleLinkNote });
  }, [staleLinkNote]);
  // The same columns on every render: this grid renders again on each change of arrangement (the «changed» mark), and
  // new columns would draw the header cells, with the filter box being typed in, again.
  const attrWords = unitAttributes?.words;
  const onTrial = trial !== undefined;
  const more = onTrial || unitAttributes?.more === true;
  const look = unitAttributes?.look ?? "dot";
  const scope = useTrialScope({ on: onTrial, tree: geoTree ?? NO_PLACES, rows });
  const baseColumns = useMemo(
    () =>
      // Row 3h: a column of a fixed kind (area, count, choice) keeps room for the mark after its value, so the mark
      // never covers the value; a text column (floor, direction) cuts a long value with an ellipsis instead.
      withMarkRoom(
        inventoryColumns(
          headers,
          customColumns,
          feeHeaders,
          detailWords,
          more && attrWords
            ? {
                floor: attrWords.names.floor,
                directionFaces: attrWords.names.directionFaces,
                propertySubType: attrWords.names.propertySubType,
              }
            : undefined,
        ),
        attrWords ? MARK_ROOM_CH[look] : 0,
      ),
    [headers, customColumns, feeHeaders, detailWords, more, attrWords, look],
  );
  const columns = useMemo(
    () => (onTrial ? trialColumns(baseColumns, scope.type) : baseColumns),
    [onTrial, baseColumns, scope.type],
  );
  const headerOf = useCallback(
    (field: FieldKey) => columns.find((c) => c.field === field)?.header ?? field,
    [columns],
  );
  // 2d: a place picked in the second column changes the project and building filters only; the address follows.
  const geo = useGeoPlace({
    tree: onTrial ? undefined : geoTree,
    rows,
    columns,
    view,
    active: !openView,
    openId: openView?.id ?? null,
  });
  // VP11-3: the address's filters, read once on the viewer's own columns; `filter=` wins over a ⌘K word for its column.
  // A filter the grid cannot apply is told in the strip until removed (AC-8). Reopening the lit entry drops them.
  const [fromAddress] = useState(() => readFilterAddress(addressFilters ?? [], columns));
  const [unapplied, setUnapplied] = useState(fromAddress.dropped);
  const [openedAt] = useState(place.reopened);
  const [fromAddressFilters] = useState(() =>
    openingFilters(filters, fromAddress, {
      tree: onTrial ? undefined : geoTree,
      rows,
      columns,
    }),
  );
  const initialFilters = openView || place.reopened !== openedAt ? filters : fromAddressFilters;
  const writeAddress = useFilterAddress({
    columns,
    view,
    opening: initialFilters ?? {},
    place: geo.place,
    active: !openView,
    held: geo.held,
  });
  const [trialViews, setTrialViews] = useState(firstTrialState);
  const trialView = useTrialView({ scope, columns, opening: initialFilters ?? {} });
  // Below 768 px the region shows each row as the listing card's row layout (row 2b): the record head's own card.
  // With the fee columns (row 19) a card whose price includes the fees also shows what the seller nets; a card without
  // fees included, without a price or without a fee condition stays as row 2b drew it.
  const inclusionOf = useMemo(
    () => new Map((listings ?? []).map((l) => [l.id, l.feeInclusion])),
    [listings],
  );
  // The company's own fields whose cells edit by kind (row 3g): those the page gave a field kind.
  const customFields = useMemo(
    () =>
      (customColumns ?? []).flatMap((c) =>
        c.fieldKind
          ? [
              {
                code: c.code,
                header: c.header,
                kind: c.fieldKind,
                options: c.options ?? [],
                ...(c.limit === undefined ? {} : { limit: c.limit }),
              },
            ]
          : [],
      ),
    [customColumns],
  );
  // The four detail cells of each row, from the listing the row shows (row 3g), and its unit attributes (row 3h).
  const shownRows = useMemo(() => {
    if ((!detailWords && !unitAttributes) || !listings) return rows;
    const byId = new Map(listings.map((l) => [l.id, l]));
    return rows.map((row) => {
      const l = byId.get(row.id);
      return l
        ? ({
            ...row,
            ...(detailWords ? detailCells(l, detailWords) : {}),
            ...(unitAttributes
              ? attributeCells(l, unitAttributes.catalog[l.id], unitAttributes.words)
              : {}),
            ...(trial ? trialCells(l, trial.complexOf[l.id], trial.streetOf[l.id]) : {}),
          } as GridRow)
        : row;
    });
  }, [rows, listings, detailWords, unitAttributes, trial]);
  // Row 3h: the attribute cells edited on the grid (area and bedrooms; with variant B the three more).
  const attributeEdit = useMemo(
    () =>
      unitAttributes && listings
        ? {
            fields: attributeCellFields(
              more ? [...GRID_ATTRIBUTES, ...MORE_ATTRIBUTES] : GRID_ATTRIBUTES,
              unitAttributes.words,
            ),
            words: unitAttributes.words,
            catalogOf: (id: string) => unitAttributes.catalog[id],
          }
        : undefined,
    [unitAttributes, listings, more],
  );
  const [detailsTick, setDetailsTick] = useState(0);
  const edit = useListingCellEdit({
    rows: shownRows,
    listings,
    headers,
    labels: editLabels,
    door: door ?? realDoor,
    headerOf,
    noActivate,
    feeEditable: feeHeaders !== undefined && live,
    onServerWork: live ? () => router.refresh() : undefined,
    customFields,
    detailWords,
    // Any saved write re-renders an open record, so a detail saved on a cell shows there too (row 3g).
    onSaved: () => setDetailsTick((n) => n + 1),
    attributes: attributeEdit,
    canAdd,
  });
  // Row 12b: the add row under the grid. A session that adds for the whole company (createListing at company scope, a
  // team lead) always goes through the draft, where the list agent is chosen (Hỏi-4); a pasted block is read against
  // the columns the grid shows, from the unit code column on (Hỏi-5). An added unit reads the page again.
  const draftOnly = allowedScope(roles, "createListing") === "company";
  const customCodes = useMemo(
    () => new Set((customColumns ?? []).filter((c) => c.fieldKind).map((c) => c.code)),
    [customColumns],
  );
  // The region draws the add row in another place once an empty grid gets its first row: what the row said, the units
  // it waits for and its focus are kept here across that move (AC-3).
  const [addRowMemory] = useState(newAddRowMemory);
  const addRowOf = canAdd
    ? (ctx: AddRowContext) => (
        <AddRow
          ctx={ctx}
          memory={addRowMemory}
          draftOnly={draftOnly}
          onAdded={() => router.refresh()}
          onPasteBlock={(block) =>
            openPasteAdd?.(block, pasteColumnsOf(ctx.visibleFields, headerOf, customCodes))
          }
        />
      )
    : undefined;
  // The record edits the open listing's details through the same door (row 3g); a save re-renders the record.
  const { writeListing, savedListing, refusalOf, revertAttribute } = edit;
  // Row 3h: the mark on a cell whose own value differs from the catalog's, with «Lấy lại» for a person who may edit.
  const listingOf = useMemo(() => new Map((listings ?? []).map((l) => [l.id, l])), [listings]);
  /** What a differing attribute cell's mark says (row 3h), or null when the row's value does not differ. */
  const differsOf = useCallback(
    (row: GridRow, field: FieldKey) => {
      const attribute = attributeOfColumn(field);
      if (!attribute || !unitAttributes) return null;
      const l = savedListing(row.id) ?? listingOf.get(row.id);
      if (!l) return null;
      const e = effectiveAttributes(l, unitAttributes.catalog[row.id])[attribute];
      if (!e.differs || (e.source !== "Typed" && e.source !== "File")) return null;
      return {
        catalogShown: attributeText(unitAttributes.words, attribute, e.catalogValue),
        sourceWord: unitAttributes.words.sources[e.source],
      };
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the tick moves on with every saved write, so the marks read the listing as last saved
    [unitAttributes, savedListing, listingOf, detailsTick],
  );
  const cellMark = useCallback(
    (row: GridRow, field: FieldKey) => {
      if (!unitAttributes || !attributeOfColumn(field)) return null;
      const d = differsOf(row, field);
      // Every cell of an attribute column keeps the mark's room, so the values of the column stay on one edge.
      if (!d) return <AttributeDiffersMark.Room words={unitAttributes.words} />;
      const may = listings !== undefined && permitted("updateListing", true);
      const locked = row.locked?.[field];
      return (
        <AttributeDiffersMark
          inGrid
          words={unitAttributes.words}
          catalogShown={d.catalogShown}
          sourceWord={d.sourceWord}
          onRevert={may && !locked ? () => revertAttribute(row.id, field) : undefined}
          lockedReason={may ? locked : undefined}
        />
      );
    },
    [differsOf, unitAttributes, listings, permitted, revertAttribute],
  );
  // Row 3h: the phone card marks a differing value too, with the dot as a sign only (the card is the record's link).
  const cardMark = useCallback(
    (row: GridRow, field: FieldKey) => {
      const d = differsOf(row, field);
      return d && unitAttributes ? (
        <AttributeDiffersMark still words={unitAttributes.words} catalogShown={d.catalogShown} />
      ) : null;
    },
    [differsOf, unitAttributes],
  );
  const phoneList = useMemo(
    (): RegionPhoneList<GridRow> => ({
      label: (row) => `${headers["Listing.unitNumber"]} ${String(row["Listing.unitNumber"] ?? "")}`,
      // Row 16 (lối P2) and Hỏi-1 (a): with a pick, a 44 px tick box at the card's top left, beside the card's link.
      ...(pick
        ? {
            select: {
              ticked: (row: GridRow) => pick.ticked(row.id),
              toggle: (row: GridRow) => pick.toggle(row.id),
              label: (row: GridRow) => pick.label(String(row["Listing.unitNumber"] ?? "")),
            },
          }
        : {}),
      card: (row) => {
        const net = feeHeaders
          ? cardNetOf(row, inclusionOf.get(row.id), feeHeaders.netToSeller)
          : null;
        return (
          <ListingCard
            layout="row"
            view={listingView(row, headers)}
            priceLabel={headers["Listing.listPrice"]}
            net={net}
            factMark={(field) => cardMark(row, field)}
          />
        );
      },
    }),
    [headers, feeHeaders, inclusionOf, cardMark, pick],
  );
  const detailsApi = useMemo<DetailsEditApi | null>(
    () =>
      listings && editLabels
        ? {
            write: writeListing,
            saved: savedListing,
            refusal: refusalOf,
            changed: () => setDetailsTick((n) => n + 1),
            tick: detailsTick,
            editLabels,
          }
        : null,
    [listings, editLabels, writeListing, savedListing, refusalOf, detailsTick],
  );
  const status: RegionStatus = current === "empty" ? "ready" : current;
  const placed = useMemo(
    () =>
      onTrial
        ? edit.rows.filter(
            (row) =>
              scope.inPlace.has(row.id) &&
              (scope.type === null || scope.typeOf.get(row.id) === scope.type),
          )
        : edit.rows,
    [onTrial, edit.rows, scope.inPlace, scope.type, scope.typeOf],
  );
  const shown =
    current === "empty" ? [] : current === "partial" ? placed.slice(0, PARTIAL_ROWS) : placed;
  // TRIAL: how many units each tab would show under the filters on now.
  const typeCounts = useMemo(() => {
    const counts = new Map<ListingPropertySubType | null, number>();
    if (!onTrial) return counts;
    const here = edit.rows.filter((row) => scope.inPlace.has(row.id));
    for (const type of [null, ...scope.types]) {
      const of = type === null ? here : here.filter((row) => scope.typeOf.get(row.id) === type);
      counts.set(
        type,
        filterRows(of, trialColumns(baseColumns, type), view?.filters ?? initialFilters ?? {})
          .length,
      );
    }
    return counts;
  }, [onTrial, edit.rows, scope, baseColumns, view, initialFilters]);
  // TRIAL: how many units each status holds here under the other filters.
  const statusCounts = useMemo(() => {
    if (!onTrial) return new Map<ListingStandardStatus | null, number>();
    const others = filtersWithStatus(view?.filters ?? initialFilters ?? {}, null);
    const rowsHere = filterRows(placed, columns, others);
    return new Map<ListingStandardStatus | null, number>([
      [null, rowsHere.length],
      ...STATUS_ORDER.map(
        (status) =>
          [status, rowsHere.filter((r) => r["Listing.standardStatus"] === status).length] as const,
      ),
    ]);
  }, [onTrial, placed, columns, view, initialFilters]);
  const pickStatus = (status: ListingStandardStatus | null) => {
    const now = view ?? trialView.view;
    trialView.ask({ ...now, filters: filtersWithStatus(now.filters, status) });
    focusAgain(`[data-slot="status-menu"][data-lit="${status ?? "all"}"]`);
  };
  const pickType = (type: ListingPropertySubType | null) => {
    scope.move({ type });
    focusAgain(`[data-type-tab="${type ?? "all"}"]`);
  };
  return (
    <MarkLookProvider value={look}>
      <PhotoSourceProvider source={photoSource}>
        <DetailsEditProvider api={detailsApi}>
          {edit.dialogs}
          <DataRegion
            // Pressing the open entry of the second column again opens it afresh, its unsaved changes dropped.
            key={
              onTrial ? trialView.openKey : `${openView?.id ?? ""}:${place.reopened}:${geo.picked}`
            }
            title={title}
            // Hỏi-8 of row VP10-3 (AC-6): the unit code column stays pinned; its header only sorts.
            lockFirstColumn
            columns={columns}
            rows={shown}
            status={status}
            onRetry={() => (readFailed ? router.refresh() : setCurrent("ready"))}
            record={record}
            emptyWhy={emptyWhy}
            initialFilters={initialFilters}
            initialView={onTrial ? trialView.view : (geo.view ?? saved)}
            arrangement={
              onTrial
                ? {
                    start: (
                      <TypeTabs
                        types={scope.types}
                        type={scope.type}
                        counts={typeCounts}
                        onPick={pickType}
                      />
                    ),
                    // Several statuses, ticked in the column itself, are named one by one in the line of running filters.
                    told:
                      litStatus(view?.filters ?? initialFilters ?? {}) === "several"
                        ? undefined
                        : "Listing.standardStatus",
                    filter: (
                      <StatusMenu
                        lit={litStatus(view?.filters ?? initialFilters ?? {})}
                        counts={statusCounts}
                        onPick={pickStatus}
                      />
                    ),
                    sheet: (
                      <PhoneScope
                        tree={geoTree ?? NO_PLACES}
                        place={scope.place}
                        types={scope.types}
                        type={scope.type}
                        counts={typeCounts}
                        onPlace={(next) => scope.move({ place: next })}
                        onType={(type) => scope.move({ type })}
                      />
                    ),
                  }
                : undefined
            }
            // Row IA-3: the status chips above the toolbar, read from and writing to the grid's one status filter.
            lead={
              onTrial ? undefined : (
                <StatusStrip
                  lit={litStatus(view?.filters ?? initialFilters ?? {})}
                  onPick={(status) => {
                    geo.pickStatus(status);
                    focusChip(status);
                  }}
                />
              )
            }
            hiddenAtFirst={feeHeaders ? HIDDEN_AT_FIRST : undefined}
            onViewChange={(next) => {
              setView(next);
              if (onTrial) trialView.report(next);
            }}
            unappliedFromAddress={
              unapplied > 0
                ? {
                    count: unapplied,
                    onRemove: () => {
                      setUnapplied(0);
                      writeAddress();
                    },
                  }
                : undefined
            }
            action={
              onTrial && viewLabels
                ? {
                    allowed: true,
                    node: (
                      <TrialViews
                        labels={viewLabels}
                        current={view}
                        target={targetOf(scope)}
                        state={trialViews}
                        onState={setTrialViews}
                        onOpen={(v) =>
                          trialView.ask(v?.view ?? null, v?.target ?? { place: null, type: null })
                        }
                      />
                    ),
                  }
                : savedViews && copy
                  ? {
                      allowed: true,
                      node: (
                        <>
                          {/* Row IA-3: the saved views left the second column for this button. */}
                          <ViewsButton
                            views={savedViews}
                            open={openView ?? null}
                            changed={changed}
                            labels={copy.labels}
                          />
                          <SaveViewButtons
                            current={view}
                            open={openView ?? null}
                            changed={changed}
                            taken={savedViews === "unreadable" ? [] : savedViews.map((v) => v.name)}
                            copy={copy}
                          />
                        </>
                      ),
                    }
                  : undefined
            }
            groupBy={INVENTORY_GROUP_BY}
            emptyAction={
              // A role that imports is sent to the import screen from the sentence; any other keeps the reload button.
              emptyLink && permitted("importListings") ? (
                <PermittedAction action="importListings">
                  <p data-slot="empty-link" className="text-sm text-muted-foreground">
                    {emptyLink.lead}{" "}
                    <Link
                      href={emptyLink.href}
                      className="font-medium text-foreground underline underline-offset-4"
                    >
                      {emptyLink.word}
                    </Link>
                    .
                  </p>
                </PermittedAction>
              ) : (
                <Button variant="outline" onClick={() => router.refresh()}>
                  {reloadLabel}
                </Button>
              )
            }
            cellEdit={edit.cellEdit}
            addRow={addRowOf}
            phoneList={phoneList}
            cellMark={unitAttributes ? cellMark : undefined}
            rowSelection={pick ?? undefined}
          />
        </DetailsEditProvider>
      </PhotoSourceProvider>
    </MarkLookProvider>
  );
}
