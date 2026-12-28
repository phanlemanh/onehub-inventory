"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import { columnWidthCh, type FieldKey, type TypedColumn } from "@/components/candidate/column-kind";
import {
  DataRegion,
  type AddRowContext,
  type GridRow,
  type RegionStatus,
  type RegionDoor,
} from "@/components/candidate/data-region";
import type { RegionPhoneList } from "@/components/candidate/phone-list";
import { useRowPick } from "@/components/candidate/row-pick";
import type { ColumnFilters, GridView } from "@/components/candidate/grid-view";
import { usePlaceChange } from "@/components/templates/app-shell/place-change";
import { notifyResult } from "@/components/templates/notify";
import { Button } from "@/components/ui/button";
import type { Listing, ListingPropertySubType } from "@/generated/ontology";
import { allowedScope } from "@/modules/identity";
import { PermittedAction, usePermitted, useSessionRoles } from "@/modules/identity/ui";

import { unitBefore, type ListingSaveDoor } from "../save-door";
import { effectiveAttributes, type CatalogAttributes } from "../unit-attributes";
import {
  GRID_ATTRIBUTES,
  attributeCellFields,
  attributeCells,
  attributeOfColumn,
  floorFits,
} from "./attribute-cells";
import { AttributeDiffersMark, MARK_ROOM_CH, MarkLookProvider } from "./attribute-differs-mark";
import { attributeText, type MarkLook, type UnitAttributeWords } from "./unit-attribute-copy";
import { httpSaveDoor } from "./http-save-door";
import { detailCells, type DetailColumnWords } from "./detail-cells";
import { useLastCalls } from "./record-parts/last-calls";
import { DetailsEditProvider, type DetailsEditApi } from "./listing-details-edit";
import { samplePhotoSource } from "./photos/sample-source";
import { PhotoSourceProvider } from "./photos/source";
import type { SavedView } from "../saved-view";

import {
  FEE_INCLUSION_FIELD,
  INVENTORY_GROUP_BY,
  placeGroupOf,
  cardNetOf,
  inventoryColumns,
  type AttributeHeaders,
  type InventoryCustomColumn,
  type InventoryFeeHeaders,
  type InventoryHeaders,
  type InventoryState,
  type KeeperColumnWords,
  KEEPER_FIELD,
  NOBODY_KEY,
} from "./inventory-rows";
import type { AskWords } from "./ask-copy";
import { ListingCard, listingRecord, listingView, type FullRecordInput } from "./listing-record";
import { recordInputFor } from "./sample-record";
import { listingDraftView, useDraftSaveFilled } from "./listing-record-draft";
import { SaveViewButtons } from "./save-view-buttons";
import { ViewsButton } from "./views-button";
import { useViewHere } from "./missing-view";
import { gridView, sameAsStored, savedViewHref } from "./saved-view-api";
import { savedViewCopy, type SavedViewLabels } from "./saved-view-copy";
import type { CellEditLabels } from "./cell-edit-copy";
import { useListingCellEdit } from "./use-listing-cell-edit";
import { AddRow, newAddRowMemory } from "./add-row";
import { pasteColumnsOf, usePasteAdd } from "./add-row-paste";
import { geoHref, type GeoNode } from "./geo-tree";
import { useOpenedInPlace } from "./grid-visit";
import { litStatus } from "./status-strip";
import { StatusMenu, countByStatus, focusStatusMenu } from "./status-menu";
import {
  TYPE_FIELD,
  choicesAfter,
  countByType,
  freshChoices,
  hiddenNow,
  litType,
  openingChoices,
  tabOf,
  tabOfType,
  type ColumnChoices,
} from "./type-scope";
import { TypeScope, focusTypeScope } from "./type-tabs";
import { useGeoPlace } from "./use-geo-place";
import { openingFilters, readFilterAddress } from "./filter-address";
import { useFilterAddress } from "./use-filter-address";

/** Rows kept when part of the load fails: the first page and a half, so the partial state still spans two pages. */
const PARTIAL_ROWS = 40;
/** The fee inclusion column is in the columns ticks («Hiển thị» since row BH-4), off until turned on (row 19, Hỏi-3). */
const HIDDEN_AT_FIRST = [FEE_INCLUSION_FIELD] as const;
const NONE_HIDDEN: readonly FieldKey[] = [];

/** The pencil's place in a column that edits in place (`pe-5` of TypedCell, 20 px), in ch: it stands before the mark. */
const PENCIL_ROOM_CH = 2.5;

/**
 * The unit attribute columns keep `roomCh` more for the catalog mark after their value (row 3h), so the mark never
 * covers the value nor pushes it out. Area and bedrooms have a width of their kind and just grow; type, floor and
 * direction (row 3i) fit their content and tell the grid what room to add to it, the pencil's place included: a column
 * as wide as its words has none to spare.
 */
function withMarkRoom(columns: TypedColumn[], roomCh: number): TypedColumn[] {
  if (roomCh === 0) return columns;
  return columns.map((c) => {
    if (!attributeOfColumn(c.field)) return c;
    const widthCh = columnWidthCh(c.header, c.kind) + roomCh;
    return c.filterBy ? { ...c, widthCh, markRoomCh: roomCh + PENCIL_ROOM_CH } : { ...c, widthCh };
  });
}

/** The inventory grid: the screen declares columns, rows, its empty reason and what one listing's record shows. */
export function InventoryGrid({
  title,
  headAction,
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
  askedView = null,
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
  keeperColumn: keeperGiven,
}: {
  title: string;
  /** The page head's main button, shown on the toolbar in full screen. */
  headAction?: ReactNode;
  /** Headers of the standard columns; with the complex's (row NT-G) the grid has the complex column. */
  headers: InventoryHeaders;
  /** The company's own columns (row 7e), after the standard ones. */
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
  /** The id of the view the address asks for, also when no view of the person has it any more. */
  askedView?: string | null;
  /** Words of the saved views, from the label table (needed with `savedViews`). */
  viewLabels?: SavedViewLabels;
  /** Words of the AskListAgent and ReportUnitError buttons in the record (row 3e), from the label table. */
  askWords?: AskWords;
  /** Each row's unit and listings with the record's labels (row 3b); without it the record shows the grid's fields. */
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
   * Row 3h: the listing's own unit attributes — their words, the titles of the type, floor and direction columns (row
   * 3i), what the catalog says for each listing, and the mark's look (`?mark=`).
   */
  unitAttributes?: {
    words: UnitAttributeWords;
    headers: AttributeHeaders;
    catalog: Readonly<Record<string, CatalogAttributes>>;
    look?: MarkLook;
  };
  /**
   * Row 12b: the screen offers the add row under the grid (the company's real listings). It shows only to a session
   * with createListing; a block pasted into it opens the paste preview the screen's provider gives (`PasteAddOpener`).
   */
  addRow?: boolean;
  /** Row BH-6: the keeper column after the net-to-seller column, by the keeper's name; absent, the grid has no keeper column. */
  keeperColumn?: KeeperColumnWords;
}) {
  // Row BH-6, AC-4: the names of the keepers seen since the page opened. A read that fails, or one after the keeper
  // filtered on gave up their last unit, no longer names them; the filter stays on, so the strip and the address still
  // need who it is. The page opened afresh starts from the names it reads then.
  const [seen, setSeen] = useState({ given: keeperGiven, column: keeperGiven });
  const named =
    seen.given === keeperGiven
      ? seen
      : {
          given: keeperGiven,
          column: keeperGiven && {
            ...keeperGiven,
            valueLabels: { ...seen.column?.valueLabels, ...keeperGiven.valueLabels },
          },
        };
  if (named !== seen) setSeen(named);
  const keeperColumn = named.column;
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
  const viewHere = useViewHere(openView?.id ?? null, askedView);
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
  // Once for each address the grid opens, itself or with a new page (row BL-1).
  const inPlace = useOpenedInPlace();
  const staleSaid = useRef(-1);
  useEffect(() => {
    if (!staleLinkNote || staleSaid.current === inPlace) return;
    staleSaid.current = inPlace;
    notifyResult({ message: staleLinkNote });
  }, [staleLinkNote, inPlace]);
  // The same columns on every render: this grid renders again on each change of arrangement (the «changed» mark), and
  // new columns would draw the header cells, with the filter box being typed in, again.
  const attrWords = unitAttributes?.words;
  const attrHeaders = unitAttributes?.headers;
  const look = unitAttributes?.look ?? "dot";
  const columns = useMemo(
    () =>
      withMarkRoom(
        inventoryColumns(
          headers,
          customColumns,
          feeHeaders,
          detailWords,
          attrHeaders && attrWords ? { ...attrHeaders, subTypes: attrWords.subTypes } : undefined,
          keeperColumn,
        ),
        attrWords ? MARK_ROOM_CH[look] : 0,
      ),
    [headers, customColumns, feeHeaders, detailWords, attrHeaders, attrWords, look, keeperColumn],
  );
  const headerOf = useCallback(
    (field: FieldKey) => columns.find((c) => c.field === field)?.header ?? field,
    [columns],
  );
  // 2d: a place picked in the second column changes the project and building filters only; the address follows.
  const geo = useGeoPlace({
    tree: geoTree,
    rows,
    columns,
    view,
    active: viewHere === null,
    openId: viewHere,
  });
  // BH-4 AC-9: a status pick reopens the region (its key holds `geo.picked`), and the button the keyboard was on goes
  // with the old one. The new button takes the keyboard once the new region stands, however late that is.
  const statusPicked = useRef(false);
  useEffect(() => {
    if (!statusPicked.current) return;
    statusPicked.current = false;
    focusStatusMenu();
  }, [geo.picked]);
  // BH-1 AC-5: a saved view's address carries the view only; the second column opens the branch of the place it shows.
  const { setShown } = place;
  const shownHref = openView && geo.place ? geoHref(geo.place) : null;
  useEffect(() => {
    setShown(shownHref);
  }, [shownHref, setShown]);
  useEffect(() => () => setShown(null), [setShown]);
  // VP11-3: the address's filters, read once on the viewer's own columns; `filter=` wins over a ⌘K word for its column.
  // A filter the grid cannot apply is told in the strip until removed (AC-8). Reopening the lit entry drops them.
  const [asked, setAsked] = useState(() => addressFilters ?? []);
  const [fromAddress, setFromAddress] = useState(() => readFilterAddress(asked, columns));
  const [unapplied, setUnapplied] = useState(fromAddress.dropped);
  const [openedAt, setOpenedAt] = useState(place.reopened);
  const [fromAddressFilters, setFromAddressFilters] = useState(() =>
    openingFilters(filters, fromAddress, { tree: geoTree, rows, columns }),
  );
  // Row BHH2: whose choice hides a column, the person's or the type tab's. Kept here, outside the region, so it outlives
  // a status pick, which draws the region anew; it starts again with what the region opens with.
  const firstHidden: readonly FieldKey[] = feeHeaders ? HIDDEN_AT_FIRST : NONE_HIDDEN;
  // Named as the region's own key is: a view removed while it was open leaves both as they are (row NQ-B).
  const opensAs = `${viewHere ?? ""}:${place.reopened}`;
  const opensWith = openView || place.reopened !== openedAt ? filters : fromAddressFilters;
  const openingWith = (now: ColumnFilters | undefined): ColumnChoices =>
    saved
      ? openingChoices(saved.hidden, tabOf(saved.filters), columns)
      : freshChoices(firstHidden, tabOf(now ?? {}));
  const [choices, setChoices] = useState(() => openingWith(fromAddressFilters));
  const [openedAs, setOpenedAs] = useState(opensAs);
  // Row BL-1: another address opened by this same grid. Its filters are read as those of the first one were.
  const [tookPlace, setTookPlace] = useState(inPlace);
  if (tookPlace !== inPlace) {
    setTookPlace(inPlace);
    setOpenedAt(place.reopened);
    const words = addressFilters ?? [];
    const again = readFilterAddress(words, columns);
    setAsked(words);
    setFromAddress(again);
    setUnapplied(again.dropped);
    setFromAddressFilters(openingFilters(filters, again, { tree: geoTree, rows, columns }));
  } else if (openedAs !== opensAs) {
    setOpenedAs(opensAs);
    setChoices(openingWith(opensWith));
  }
  // «Tất cả hàng» pressed from a place (use-geo-place.ts) reopens the region with no filter but the arrangement it had:
  // the columns start again too, as they do when the entry was lit already. The status button may leave no filter as
  // well, and keeps them.
  const [statusAsked, setStatusAsked] = useState(false);
  const [pickSeen, setPickSeen] = useState({ picked: geo.picked, left: false });
  if (pickSeen.picked !== geo.picked) {
    const left = !statusAsked && Object.keys(geo.view?.filters ?? { none: "" }).length === 0;
    setPickSeen({ picked: geo.picked, left });
    setStatusAsked(false);
    if (left) setChoices(freshChoices(firstHidden, null));
  }
  // Row BH-6, AC-4: a page whose read failed knows no keeper, so a keeper filter cannot be judged yet. The first read
  // that works judges what the address asked for again, over the filters now on; until then the strip tells nothing.
  const [unread, setUnread] = useState(readFailed);
  const [judged, setJudged] = useState(0);
  if (unread && !readFailed) {
    setUnread(false);
    if (fromAddress.dropped > 0) {
      const again = readFilterAddress(asked, columns);
      setFromAddress(again);
      setUnapplied(again.dropped);
      const judgedFilters = openingFilters(view?.filters ?? filters, again, {
        tree: geoTree,
        rows,
        columns,
      });
      setFromAddressFilters(judgedFilters);
      if (!geo.view) setChoices(openingWith(judgedFilters));
      setJudged((n) => n + 1);
    }
  }
  // Read again: the block above may have judged the address anew.
  const initialFilters = openView || place.reopened !== openedAt ? filters : fromAddressFilters;
  const writeAddress = useFilterAddress({
    columns,
    view,
    opening: initialFilters ?? {},
    place: geo.place,
    // Row BH-6, AC-4: a read that failed gives no keepers, no places and maybe no columns of the company, so the
    // address keeps what it has until a read works, the first or a later one.
    active: viewHere === null && !readFailed,
    held: geo.held,
  });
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
            ...(unitAttributes ? attributeCells(l, unitAttributes.catalog[l.id]) : {}),
          } as GridRow)
        : row;
    });
  }, [rows, listings, detailWords, unitAttributes]);
  // Rows 3h and 3i: the attribute cells edited on the grid.
  const attributeEdit = useMemo(
    () =>
      unitAttributes && listings
        ? {
            fields: attributeCellFields(GRID_ATTRIBUTES, unitAttributes.words),
            words: unitAttributes.words,
            catalogOf: (id: string) => unitAttributes.catalog[id],
          }
        : undefined,
    [unitAttributes, listings],
  );
  // The record also writes the unit's other listings, which the grid shows no row for (row 18b, S4-r6 t7).
  const versionOf = useCallback(
    (id: string) =>
      Object.values(fullRecord?.records ?? {})
        .flatMap((r) => r.listings)
        .find((l) => l.id === id)?.version,
    [fullRecord],
  );
  const projectReadOf = useCallback(
    (id: string) => {
      const waiting = Object.values(fullRecord?.records ?? {}).find((r) =>
        r.listings.some((l) => l.id === id),
      )?.unit.waiting;
      return waiting && unitBefore(waiting).project;
    },
    [fullRecord],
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
    versionOf,
    projectReadOf,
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
  const {
    writeListing,
    savedListing,
    shownListing,
    listingOnWay,
    heldBefore,
    refusalOf,
    revertAttribute,
  } = edit;
  // Row 3h: the mark on a cell whose own value differs from the catalog's, with «Lấy lại» for a person who may edit.
  const listingOf = useMemo(() => new Map((listings ?? []).map((l) => [l.id, l])), [listings]);
  /** What a differing attribute cell's mark says (row 3h), or null when the row's value does not differ. */
  const differsOf = useCallback(
    (row: GridRow, field: FieldKey) => {
      const attribute = attributeOfColumn(field);
      if (!attribute || !unitAttributes) return null;
      // As the row shows it, its edits on their way included, so the mark and the value never disagree (row 3i).
      const l = shownListing(row.id) ?? listingOf.get(row.id);
      if (!l) return null;
      const all = effectiveAttributes(l, unitAttributes.catalog[row.id]);
      // A unit that has no floor shows none, so there is nothing to compare (row 3i).
      if (attribute === "floor" && !floorFits(all.propertySubType.value)) return null;
      const e = all[attribute];
      if (!e.differs || (e.source !== "Typed" && e.source !== "File")) return null;
      return {
        catalogShown: attributeText(unitAttributes.words, attribute, e.catalogValue),
        sourceWord: unitAttributes.words.sources[e.source],
      };
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the tick moves on with every saved write, so the marks are drawn again when a save changes no value the row shows
    [unitAttributes, shownListing, listingOf, detailsTick],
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
      // Row BH-6: the keeper's line is the card's fourth.
      compact: keeperColumn !== undefined,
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
            keeper={
              keeperColumn
                ? {
                    label: keeperColumn.header,
                    name: keeperColumn.valueLabels[String(row[KEEPER_FIELD] ?? NOBODY_KEY)] ?? "",
                  }
                : null
            }
          />
        );
      },
    }),
    [headers, feeHeaders, inclusionOf, cardMark, pick, keeperColumn],
  );
  const calls = useLastCalls();
  const detailsApi = useMemo<DetailsEditApi | null>(
    () =>
      listings && editLabels
        ? {
            write: writeListing,
            saved: savedListing,
            onWay: listingOnWay,
            before: heldBefore,
            project: edit.projectOf,
            projectBefore: edit.projectBefore,
            calls,
            refusal: refusalOf,
            matched: edit.matchedBy,
            changed: () => setDetailsTick((n) => n + 1),
            tick: detailsTick,
            editLabels,
          }
        : null,
    // eslint-disable-next-line react-hooks/exhaustive-deps -- sendsTick: `onWay` and `before` read a ref, so a save or an undo sent or answered must hand the open record a new value to start from
    [
      listings,
      editLabels,
      writeListing,
      savedListing,
      listingOnWay,
      heldBefore,
      edit.projectOf,
      edit.projectBefore,
      calls,
      refusalOf,
      edit.matchedBy,
      detailsTick,
      edit.sendsTick,
    ],
  );
  const status: RegionStatus = current === "empty" ? "ready" : current;
  const shown = useMemo(
    () =>
      current === "empty"
        ? []
        : current === "partial"
          ? edit.rows.slice(0, PARTIAL_ROWS)
          : edit.rows,
    [current, edit.rows],
  );
  // Row BH-4, AC-2: how many units each status holds in the rows the grid draws, under every filter but the status one;
  // «Mọi trạng thái» is their whole. The footer then counts the same rows the picked entry promised.
  const nowFilters = view?.filters ?? initialFilters ?? {};
  const lit = litStatus(nowFilters);
  const viewFilters = view?.filters;
  // Row DT-9: read over every row the grid holds, so a group keeps its name while the person filters.
  const emptyGroup = useMemo(() => placeGroupOf(edit.rows), [edit.rows]);
  const statusCounts = useMemo(
    () => countByStatus(shown, columns, viewFilters ?? initialFilters ?? {}),
    [shown, columns, viewFilters, initialFilters],
  );
  // Row BHH2: the type tabs before the status button, on a grid that has the type column.
  const typeColumn = columns.find((column) => column.field === TYPE_FIELD);
  const typeLit = litType(nowFilters);
  const typeCounts = useMemo(
    () => countByType(shown, columns, viewFilters ?? initialFilters ?? {}),
    [shown, columns, viewFilters, initialFilters],
  );
  const [typeFits, setTypeFits] = useState(true);
  const gridDoor = useRef<RegionDoor>(null);
  const pickType = (type: ListingPropertySubType | null) => {
    const next = { ...choices, applied: tabOfType(type) };
    gridDoor.current?.narrow({
      field: TYPE_FIELD,
      value: type === null ? undefined : [type],
      hidden: hiddenNow(next, columns),
      onDone: () => {
        setChoices(next);
        // A cell editor that closed to let this through gives the keyboard to the grid a frame later: take it back.
        requestAnimationFrame(focusTypeScope);
      },
    });
  };
  // The region says how it is arranged after every change, whoever made it. A hidden set other than the expected one is
  // the person's doing in «Hiển thị»; a type filter gone to none (a chip, «Xoá tất cả», the column's list) gives back the
  // columns its tab had hidden.
  const hearView = (next: GridView) => {
    setView(next);
    const heard = choicesAfter(choices, next.hidden, columns);
    const back = heard.applied !== null && litType(next.filters) === null;
    const settled = back ? { ...heard, applied: null } : heard;
    if (settled !== choices) setChoices(settled);
    if (back) gridDoor.current?.hide(hiddenNow(settled, columns));
  };
  const statusMenu = (
    <StatusMenu
      lit={lit}
      counts={statusCounts}
      onPick={(picked) => {
        statusPicked.current = true;
        setStatusAsked(true);
        geo.pickStatus(picked);
      }}
    />
  );
  return (
    <MarkLookProvider value={look}>
      <PhotoSourceProvider source={photoSource}>
        <DetailsEditProvider api={detailsApi}>
          {edit.dialogs}
          <DataRegion
            // Pressing the open entry of the second column again opens it afresh, its unsaved changes dropped.
            key={`${viewHere ?? ""}:${place.reopened}:${geo.picked}:${judged}`}
            title={title}
            // Hỏi-8 of row VP10-3 (AC-6): the unit code column stays pinned; its header only sorts.
            lockFirstColumn
            // Row BH-5: the columns are dragged wider or narrower; the widths are kept under this name.
            resizeName="inventory"
            columns={columns}
            rows={shown}
            status={status}
            onRetry={() => (readFailed ? router.refresh() : setCurrent("ready"))}
            record={record}
            emptyWhy={emptyWhy}
            headAction={headAction}
            initialFilters={initialFilters}
            initialView={
              geo.view && pickSeen.left ? { ...geo.view, hidden: firstHidden } : (geo.view ?? saved)
            }
            // Row IA-3: the status chips above the toolbar, read from and writing to the grid's one status filter.
            // Row BH-4: the status button heads the toolbar line, where row IA-3's chips stood above it. One status
            // lit is said by the button, so its chip leaves the «Đang lọc» strip; several keep their chip (AC-5).
            toolbarFilter={{
              // Row BHH2: so does the type a tab says, unless the tabs gave way for want of room.
              told: [
                ...(lit === "several" ? [] : (["Listing.standardStatus"] as const)),
                ...(typeFits && tabOfType(typeLit) !== null ? [TYPE_FIELD] : []),
              ],
              door: gridDoor,
              node: typeColumn ? (
                <div className="flex min-w-0 items-center gap-2">
                  <TypeScope
                    column={typeColumn}
                    lit={typeLit}
                    counts={typeCounts}
                    fits={typeFits}
                    onPick={pickType}
                    onFits={setTypeFits}
                  />
                  {statusMenu}
                </div>
              ) : (
                statusMenu
              ),
            }}
            hiddenAtFirst={hiddenNow(choices, columns)}
            onViewChange={hearView}
            unappliedFromAddress={
              unapplied > 0 && !unread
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
              savedViews && copy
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
            emptyGroup={emptyGroup}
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
