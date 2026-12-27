"use client";
// The full unit record (roadmap row 3b, _acceptance/ho-so-du-thong-tin): the listing's status and price on top, then how
// long ago the listing was confirmed, how complete it is, the unit, the listing, and every listing of the unit. Blocks
// follow solution-crm-4 (Hỏi-4 at the scope gate), assembled from what the repo has. Touching an earlier listing turns
// the whole record to it, the address stays (Hỏi-3). Row 3h's four groups A–D (owner «Duyệt cả bốn nhóm», 27/11): each
// thing said once (the unit code in the record's head only, the unit attributes in the unit section only), a complete
// listing on one line and a missing part that takes the person to its input, a stale confirmation in the warning colour,
// a fixed label column and the unit's listings as links. VP10-4: one edit button at the head of the body turns the whole record
// into its edit state (listing-record-edit.tsx), in place of the two section dialogs.
import { CheckIcon, ChevronRightIcon } from "lucide-react";
import {
  Fragment,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentType,
  type ReactNode,
} from "react";

import { RecordField } from "@/components/candidate/record-field";
import { RECORD_SECTION_HEADER } from "@/components/candidate/record-section";
import { TypedCell } from "@/components/candidate/typed-cell";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { EMPTY, formatMoney, statusLabel } from "@/lib/format";
import { label } from "@/modules/company-config";
import type {
  Listing,
  ListingFurnished,
  ListingOccupantType,
  ListingStandardStatus,
} from "@/generated/ontology";

import { detailsLocked } from "../edit-rules";
import type { KindFieldsRead, Keeper, WaitingUnitRead } from "../inventory-data";
import {
  LAND_ROAD_FIELDS,
  effectiveLandRoad,
  type LandRoadField,
  type OwnLandRoad,
  type RowRoad,
} from "../land-road";
import {
  completeness,
  isListingPart,
  MISSING_PART_CONCEPT,
  unitKind,
  type CompletenessPart,
  type MissingPart,
} from "../record";
import { OPEN_STATUSES } from "../sample";
import {
  effectiveAttributes,
  effectiveStories,
  type EffectiveAttribute,
  type OwnAttributes,
  UNIT_ATTRIBUTE_FIELDS,
  type UnitAttributeField,
  type UnitAttributeValues,
  type ValueSource,
} from "../unit-attributes";

import { placeBesideCode } from "./inventory-rows";
import { useListingDetails, useListingPrice, useListingStatus } from "./listing-details-edit";

import type { ListingView } from "./listing-record";
import { isEditKey, useRecordEdit } from "./listing-record-edit";
import { RECORD_COPY, STALE_CONFIRMATION_DAYS, confirmationSentence } from "./record-copy";
import { AttributeDiffersMark } from "./attribute-differs-mark";
import { attributeText, type UnitAttributeWords } from "./unit-attribute-copy";
import {
  RECORD_BUTTON_SLOTS,
  RECORD_CALL_MODE,
  RECORD_MORE_IN_VIEW,
  RECORD_PARTS,
  RECORD_QUICK_EDIT,
  RECORD_READY_LABEL,
  RECORD_UNREAD,
  useCallModeOf,
} from "./record-parts/order";
import { useRecordStandIns } from "./record-parts/stand-ins";
import { CompanyMadeMark, ProjectText } from "./project-text";
import { fieldValueText, shownValue, unitFieldRows, type UnitFieldWords } from "./unit-fields";
import { PLACE_COPY } from "./place-copy";
import type { RecordPartProps } from "./record-parts/types";
import type { RecordWords } from "./record-parts/types";
import { RecordSlotAction } from "./record-slot-action";
import { shortDay } from "./short-day";
import { useAttributeRevert, useOwnAttributes, useOwnLand } from "./unit-attributes-edit";

/** One listing of the unit as the record reads it; `confirmedDays` is counted on the server for the request. */
export interface RecordListing {
  id: string;
  number: number;
  standardStatus: ListingStandardStatus;
  listPrice?: number | undefined;
  transaction?: "sale" | "lease" | undefined;
  /** Day of creation, already written as the record shows dates (dd/mm/yyyy). */
  createdOn: string;
  confirmedDays: number | null;
  furnished?: ListingFurnished | undefined;
  occupantType?: ListingOccupantType | undefined;
  legalStatus?: string | undefined;
  financing?: string | undefined;
  /** The listing's own values of the unit attributes and their sources (row 3h); absent when it follows the catalog. */
  own?: OwnAttributes | undefined;
  /** Row DT-8: the listing's own land and road values and their sources; absent when it holds none of the eight. */
  ownLand?: OwnLandRoad | undefined;
  /** The version a save is checked against (row 14, the call button `RecordOwnerCall`); internal screens only, never the customer page. */
  version?: number | undefined;
  /** Row 14a: what the call mode's head counts from (ISO moments, Vietnam days) and the fee condition it shows. */
  feeInclusion?: Listing["feeInclusion"] | undefined;
  originalEntryTimestamp?: string | undefined;
  priceSetAt?: string | undefined;
  lastConfirmedAt?: string | undefined;
}

/** What the record reads of one grid row: the unit from the shared catalog and its listings, newest first. */
export interface ListingRecordData {
  unit: {
    unitNumber: string;
    bedroomsTotal: number | null;
    livingArea: number | null;
    floor: string | null;
    directionFaces: string | null;
    buildingName: string;
    subdivisionName: string | null;
    propertySubType: string | null;
    /** Row DT-5: the unit waits for the catalog, with the project it has now; absent for a catalog unit. */
    waiting?: WaitingUnitRead;
    /** Row NT-D: the phân khu of a waiting unit as the grid shows it; the file's own stands beside it when it differs. */
    complexName?: string | undefined;
    /** Row DT-8: the road of the unit's row, shown where the unit has no road of its own. */
    rowRoad?: RowRoad;
  } & KindFieldsRead;
  listings: readonly RecordListing[];
  /** The page could not read this unit's record: above is what its list holds of it, enough to record a call on. */
  unread?: true;
}

/** Every label the record shows, from the label table (the page passes them; this module never hard-codes one). */
export interface RecordLabels {
  unit: string;
  unitKind: string;
  livingArea: string;
  bedrooms: string;
  floor: string;
  direction: string;
  building: string;
  subdivision: string;
  propertyType: string;
  listPrice: string;
  completeness: string;
  currentListing: string;
  viewedListing: string;
  listingsOfUnit: string;
  parts: Readonly<Record<CompletenessPart, string>>;
  /** The edit button's word (row 3g): with it and `attributes`, the record is edited in place by roles that may (VP10-4). */
  edit?: string;
  furnishedValues: Readonly<Record<ListingFurnished, string>>;
  occupantValues: Readonly<Record<ListingOccupantType, string>>;
  propertyTypeValues: Readonly<Record<string, string>>;
  /** Row 3h: the words of the own unit attributes; with them the unit section edits them and marks a difference. */
  attributes?: UnitAttributeWords;
}

const shown = (value: string | number | null | undefined): string =>
  value === null || value === undefined || value === "" ? EMPTY : String(value);

/** Who wrote a value, after it: the company, its file, or the machine for a field the file left out (row NT-D). */
const SourceText = ({ children }: { children: string }) => (
  <span data-slot="attribute-source" className="text-xs text-muted-foreground">
    {children}
  </span>
);

export function Section({
  slot,
  title,
  action,
  children,
}: {
  slot: string;
  title: string;
  /** A control on the section's head row, after the title (row 3e: ReportUnitError on the unit section). */
  action?: ReactNode;
  children: ReactNode;
}) {
  // Under 768 px a head with two buttons or more puts them on a row of their own under the title; one button stays
  // beside it (owner, scope gate of VP10 slice 2, 29/11, Hỏi-2, option X: the rule counts buttons, never widths).
  const actions = useRef<HTMLDivElement>(null);
  const [many, setMany] = useState(false);
  useLayoutEffect(() => {
    const node = actions.current;
    if (!node) return;
    const count = () => setMany(node.querySelectorAll("button").length >= 2);
    count();
    const watch = new MutationObserver(count);
    watch.observe(node, { childList: true, subtree: true });
    return () => watch.disconnect();
  }, []);
  return (
    <section data-slot={slot} aria-label={title} className="flex flex-col gap-2 border-t pt-4">
      {/* The section's head: the record frame gives its buttons the phone's 44 px hit area. */}
      <div
        data-slot={RECORD_SECTION_HEADER}
        data-buttons={many ? "many" : undefined}
        className="flex items-center justify-between gap-2 max-md:data-[buttons=many]:flex-col max-md:data-[buttons=many]:items-start"
      >
        <h3 className="truncate text-xs font-medium tracking-wide text-muted-foreground uppercase">
          {title}
        </h3>
        <div ref={actions} className="flex items-center gap-3">
          {action}
        </div>
      </div>
      {children}
    </section>
  );
}

/** One slot part: the row's own file, or the showcase's stand-in when one is provided (never in the product). */
function SlotPart({
  slot,
  Own,
  props,
}: {
  slot: string;
  Own: ComponentType<RecordPartProps>;
  props: RecordPartProps;
}) {
  const Part = useRecordStandIns().parts?.[slot] ?? Own;
  return <Part {...props} />;
}

type QuickEdit = ReturnType<typeof RECORD_QUICK_EDIT.use>;

/** Row 3d's quick edit of the summary's price and status: its hook runs here, as the frame returns early above it. */
function QuickEditSummary({
  props,
  children,
}: {
  props: RecordPartProps;
  children: (quick: QuickEdit) => ReactNode;
}) {
  return children(RECORD_QUICK_EDIT.use(props));
}

/**
 * The photos at the top: edge to edge on a phone, inside the body's padding from 768 px. The frame draws that edge only
 * around what the slot gives, so an empty slot leaves nothing in the page (AC-3). Slot parts are plain function
 * components (record-parts/types.ts), so the frame calls the slot's part to see whether it gives anything.
 */
function PhotosPart({
  slot,
  Own,
  props,
}: {
  slot: string;
  Own: ComponentType<RecordPartProps>;
  props: RecordPartProps;
}) {
  const Part = (useRecordStandIns().parts?.[slot] ?? Own) as (p: RecordPartProps) => ReactNode;
  const content = Part(props);
  if (content === null || content === undefined || content === false) return null;
  return (
    <div data-slot={slot} className="max-md:-mx-4 max-md:-mt-4">
      {content}
    </div>
  );
}

/** A head row for a part without a title (the completeness part): only there when a slot asks for a button. */
function RecordSlotHead({ children }: { children: ReactNode }) {
  return (
    <div data-slot={RECORD_SECTION_HEADER} className="flex justify-end empty:hidden">
      {children}
    </div>
  );
}

/**
 * Label and value rows, the label in a fixed column (row 3h, D: the owner's «about 104 px» on a phone and «about 120 px»
 * from 768 px, on the default spacing steps: 96 px and 112 px). A missing
 * value reads «Chưa có» in a quieter colour (`data-empty`), with the warning's dot before its label (B).
 */
function Rows({
  rows,
}: {
  rows: readonly {
    key: string;
    label: string;
    value: string | null;
    /** Row 3h: where an own value came from and its mark, after the value. */
    after?: ReactNode;
  }[];
}) {
  return (
    <dl className="flex flex-col gap-2 text-sm">
      {rows.map((row) => (
        <div key={row.key} data-field={row.key} className="flex gap-4">
          <dt
            data-slot="record-row-label"
            tabIndex={-1}
            className="flex w-24 shrink-0 items-baseline gap-1.5 text-muted-foreground outline-none md:w-28"
          >
            {row.value === null ? (
              <span
                data-slot="missing-dot"
                aria-hidden="true"
                className="size-1.5 shrink-0 -translate-y-0.5 self-center rounded-full bg-warning"
              />
            ) : null}
            {row.label}
          </dt>
          {row.value === null ? (
            <dd data-empty="" className="min-w-0 flex-1 text-muted-foreground">
              {RECORD_COPY.missing}
            </dd>
          ) : row.after ? (
            <dd className="flex min-w-0 flex-1 flex-wrap items-center gap-x-1.5 break-words">
              <span className="min-w-0">{row.value}</span>
              {row.after}
            </dd>
          ) : (
            <dd className="min-w-0 flex-1 break-words">{row.value}</dd>
          )}
        </div>
      ))}
    </dl>
  );
}

/** The record body of one listing with its unit and all the unit's listings. */
export function ListingRecordFull({
  view,
  data,
  labels,
  report,
  keeper: rowKeeper,
  keepers,
  words: slotWords,
}: {
  view: ListingView;
  data: ListingRecordData;
  labels: RecordLabels;
  /** The slots' words (record-parts/types.ts, RecordWords); absent on a sample screen. */
  words?: RecordWords;
  /** ReportUnitError on the unit's properties (row 3e); absent without the button words. */
  report?: ReactNode;
  /**
   * Who keeps the listing, as the viewer sees it (the server's keepers): null when no one keeps it; row 15 reads it as the
   * own scope of the photo and ready buttons. Absent on a sample screen.
   */
  keeper?: Keeper | null;
  /** Row 18b (S4-r6 t6): who keeps each listing, by listing id, so a part on an earlier listing reads that one's holder. */
  keepers?: Readonly<Record<string, Keeper>>;
}) {
  const newestId = data.listings[0]?.id ?? view.id;
  const [pickedId, setPickedId] = useState(newestId);
  // The head's «…» acts on the listing in view (row 12): it reads the pick, forgotten when the record closes.
  useLayoutEffect(() => () => RECORD_MORE_IN_VIEW.forget(view.id), [view.id]);
  const top = useRef<HTMLDivElement>(null);
  const price = useRef<HTMLSpanElement>(null);
  // A call is about the row's own listing, the unit's open one, which need not be the one entered last.
  const inView = useCallModeOf(view.id) ? view.id : pickedId;
  const read = data.listings.find((l) => l.id === inView) ?? data.listings[0];
  // The details as the grid last saved them (row 3g), else as the page read them.
  const details = useListingDetails(read?.id ?? "", {
    legalStatus: read?.legalStatus,
    furnished: read?.furnished,
    financing: read?.financing,
    occupantType: read?.occupantType,
  });
  // The asking price as the record's one «Lưu» last saved it (VP10-4), else as the page read it.
  const listPrice = useListingPrice(read?.id ?? "", read?.listPrice);
  // The status as the record's move-to-Active button last saved it (row 15), else as the page read it.
  const savedStatus = useListingStatus(read?.id ?? "", read?.standardStatus ?? "Active");
  // The unit attributes as the grid last saved them (row 3h), over the catalog's.
  const own = useOwnAttributes(read?.id ?? "", read?.own);
  // Row DT-8: the own land and road values, the same way.
  const ownLand = useOwnLand(read?.id ?? "", read?.ownLand);
  const words = labels.attributes;
  const revert = useAttributeRevert(
    read?.id ?? "",
    data.unit.unitNumber,
    { ...own, ...ownLand },
    words!,
  );
  const isNewest = (read?.id ?? newestId) === newestId;
  const status = savedStatus;
  // Only the open, newest listing is edited (row 3g's lock); a sold or withdrawn one says why in the button's place.
  const editable = isNewest && !data.unread && !detailsLocked(status);
  const lockedWhy =
    isNewest && !data.unread && detailsLocked(status)
      ? RECORD_COPY.blocked(
          labels.unit,
          statusLabel(status, read?.transaction),
          labels.edit ?? words?.edit ?? "",
        )
      : undefined;
  // Row 14a: the record of the listing in view in its call mode (the foot's call button `RecordOwnerCall` turns it on).
  const calling = useCallModeOf(read?.id ?? "");
  const edit = useRecordEdit({
    target: {
      id: read?.id ?? "",
      unitNumber: data.unit.unitNumber,
      listPrice,
      own,
      catalog: data.unit,
      details,
      subdivisionName: data.unit.subdivisionName,
      ...(data.unit.waiting ? { waiting: data.unit.waiting } : {}),
      ownLand,
      catalogLand: data.unit,
      rowRoad: data.unit.rowRoad,
    },
    labels,
    editable,
    lockedWhy,
    root: top,
  });
  // Turning to another listing changes the card at the head: bring the head back into view so it reads top down. While
  // editing, a changed field is asked about first.
  const pick = (id: string) =>
    edit.leave(() => {
      setPickedId(id);
      RECORD_MORE_IN_VIEW.pick(view.id, id);
      const body = top.current?.closest<HTMLElement>('[data-slot="record-panel-body"]');
      if (body) body.scrollTop = 0;
    });
  if (!read) return null;
  const { confirmedDays, ...parts } = details;
  const picked: RecordListing = {
    ...read,
    ...parts,
    standardStatus: savedStatus,
    listPrice,
    ...(confirmedDays === undefined ? {} : { confirmedDays }),
  };
  const keeper = keepers ? (keepers[picked.id] ?? null) : rowKeeper;
  const catalogUnit = data.unit;
  const attrs = effectiveAttributes(own, catalogUnit);
  // Row DT-8 (AC-1): the eight land and road values that win — own › the catalog unit's › the road of its row.
  const land = effectiveLandRoad(ownLand, catalogUnit, catalogUnit.rowRoad);
  // Row NT-D (AC-7): the stories a person took from an imported file stand over the catalog's.
  const stories = effectiveStories(own, catalogUnit.stories);
  // What the record shows of the unit: its effective attributes (row 3h) and land values (DT-8), the rest from the
  // catalog.
  const unit = {
    ...catalogUnit,
    ...Object.fromEntries(LAND_ROAD_FIELDS.map((f) => [f, land[f].value])),
    livingArea: attrs.livingArea.value,
    floor: attrs.floor.value,
    bedroomsTotal: attrs.bedroomsTotal.value,
    directionFaces: attrs.directionFaces.value,
    propertySubType: attrs.propertySubType.value,
    stories: stories.value,
  };
  // The mark's «Lấy lại» says the lock in row 3g's words to a person who may edit (row 3h).
  const markLock = words && revert ? lockedWhy : undefined;
  // The words of the unit section's rows (unit-fields.ts), also what a land value's mark says the catalog holds.
  const fieldWords: UnitFieldWords = {
    word: (code, options) => (options?.alt ? undefined : slotWords?.[code]) || label(code, options),
    known: {
      buildingName: labels.building,
      livingArea: labels.livingArea,
      floor: labels.floor,
      directionFaces: labels.direction,
      bedroomsTotal: labels.bedrooms,
      propertySubType: labels.propertyType,
    },
    subTypeValues: labels.propertyTypeValues,
  };
  const sourceWord = (source: ValueSource): string =>
    source === "Supplemented"
      ? label("SourceSupplemented")
      : (words?.sources[source] ?? label(source === "File" ? "SourceFile" : "SourceTyped"));
  /** The source and the mark after an attribute's value. */
  const after = <K extends UnitAttributeField>(
    field: K,
    e: EffectiveAttribute<UnitAttributeValues[K]>,
  ): ReactNode =>
    words ? sourceAndMark(field, e, attributeText(words, field, e.catalogValue)) : undefined;
  /** Row DT-8: the same after a land or road value; a «Lấy lại» names the field by its record line's word. */
  const afterLand = (field: LandRoadField, name: string): ReactNode =>
    sourceAndMark(
      field,
      land[field],
      fieldValueText(field, land[field].catalogValue, fieldWords) ?? "",
      name,
    );
  function sourceAndMark(
    field: UnitAttributeField | LandRoadField | "stories",
    e: { source: EffectiveAttribute<unknown>["source"]; differs: boolean },
    catalogShown: string,
    name?: string,
  ): ReactNode {
    if (!words || e.source === null || e.source === "Catalog") return undefined;
    // The record has no input for the stories, so its mark offers no way back.
    const back = field === "stories" ? undefined : revert;
    // The mark sits right after the value, as on the grid; the source word follows it.
    return (
      <>
        {e.differs ? (
          <AttributeDiffersMark
            words={words}
            catalogShown={catalogShown}
            sourceWord={sourceWord(e.source)}
            onRevert={
              editable && back && field !== "stories"
                ? () => back(field, catalogShown, name)
                : undefined
            }
            lockedReason={back ? markLock : undefined}
          />
        ) : null}
        <SourceText>{sourceWord(e.source)}</SourceText>
      </>
    );
  }
  // DT-7 (AC-7): counted by the unit's kind, with the one rule the call mode reads too; recounted at once when the edit
  // state chooses another kind.
  const shownUnit = edit.subType !== undefined ? { ...unit, propertySubType: edit.subType } : unit;
  const done = completeness(picked, shownUnit);
  const partWord = (part: MissingPart): string =>
    isListingPart(part)
      ? labels.parts[part]
      : slotWords?.[MISSING_PART_CONCEPT[part]] || label(MISSING_PART_CONCEPT[part]);
  const open = OPEN_STATUSES.includes(picked.standardStatus);
  // (A) Under the status and the price: the project and the kind of property; the record's head names unit and building.
  const place = [
    unit.subdivisionName,
    unit.propertySubType && labels.propertyTypeValues[unit.propertySubType],
  ]
    .filter((part): part is string => Boolean(part))
    .join(" · ");
  // (B) A missing part pressed in «Còn thiếu»: the record turns to its edit state with the focus on that part's input
  // when the person may edit it (VP10-4); otherwise, and for a field of the kind that has no input (DT-7: stories, lot
  // size, read from the catalog), its line comes into view and takes the focus.
  const jump = (part: MissingPart) => {
    const editable = isEditKey(part);
    if (edit.editing && editable) {
      document.getElementById(`record-edit-${part}`)?.focus();
      return;
    }
    if (!edit.editing && editable && edit.start(part)) return;
    if (part === "listPrice") {
      price.current?.scrollIntoView({ block: "nearest" });
      price.current?.focus();
      return;
    }
    // A part of the listing is in the offer section; a field of the unit, or its kind, in the unit section (DT-7).
    const line = top.current?.querySelector<HTMLElement>(
      isListingPart(part)
        ? `[data-slot="listing-offer"] [data-field="Listing.${part}"] dt`
        : `[data-field="Unit.${part}"] dt`,
    );
    line?.scrollIntoView({ block: "nearest" });
    line?.focus();
  };
  const days = picked.confirmedDays;
  // What every slot of the template receives (design/patterns/ho-so-can.md); the slots render nothing until filled.
  const partProps: RecordPartProps = {
    view,
    data,
    listing: picked,
    isNewest,
    open,
    ...(keeper !== undefined ? { keeper } : {}),
    ...(slotWords !== undefined ? { words: slotWords } : {}),
  };
  const frame: Record<string, ReactNode> = {};
  // Row 3d wraps the status and the price in its quick edit on a phone, and adds its sheet (QuickEditSummary).
  const summary = (quick: QuickEdit) => (
    <div data-slot="record-summary" className="flex flex-col gap-1">
      <div className="flex items-center justify-between gap-3">
        <span data-slot="record-status">
          {quick.status(
            <TypedCell
              kind="status"
              value={picked.standardStatus}
              transaction={picked.transaction}
            />,
          )}
        </span>
        {edit.editing ? null : (
          <span
            ref={price}
            tabIndex={-1}
            data-slot="record-price"
            aria-label={labels.listPrice}
            className="shrink-0 text-lg font-semibold tabular-nums outline-none"
          >
            {quick.price(
              <TypedCell
                kind="money"
                value={picked.listPrice ?? null}
                transaction={picked.transaction}
              />,
            )}
          </span>
        )}
      </div>
      {/* In edit the asking price is the first input of the record (T6), under the status. */}
      {edit.editing ? edit.field("listPrice") : null}
      {place ? (
        <p data-slot="record-place" className="text-sm text-muted-foreground">
          {place}
        </p>
      ) : null}
      <SlotPart slot={RECORD_QUICK_EDIT.slot} Own={RECORD_QUICK_EDIT.Component} props={partProps} />
      {quick.layer}
    </div>
  );
  frame["record-summary"] = <QuickEditSummary props={partProps}>{summary}</QuickEditSummary>;
  // Freshness and completeness, with row 15's ready-to-list line at the part's end.
  frame["listing-confirmation"] = (
    <>
      <div className="flex flex-col gap-0.5">
        <p data-slot="listing-confirmation" className="text-xs text-muted-foreground">
          {confirmationSentence(days)}
        </p>
        {days !== null && days > STALE_CONFIRMATION_DAYS ? (
          <p data-slot="confirmation-stale" className="text-xs text-warning-foreground">
            {RECORD_COPY.staleConfirmation(STALE_CONFIRMATION_DAYS)}
          </p>
        ) : null}
      </div>
      {isNewest ? null : (
        <div
          data-slot="listing-earlier-note"
          role="status"
          className="flex flex-wrap items-center justify-between gap-2 rounded-md bg-muted px-3 py-2 text-sm"
        >
          <span>{RECORD_COPY.viewingEarlier(picked.number)}</span>
          <Button variant="link" size="sm" onClick={() => pick(newestId)}>
            {RECORD_COPY.backToNewest}
          </Button>
        </div>
      )}
      {done.missing.length === 0 ? (
        <p
          data-slot="listing-completeness"
          data-complete=""
          className="flex items-center gap-1.5 text-sm text-muted-foreground"
        >
          <CheckIcon aria-hidden="true" className="size-4" />
          <span data-slot="listing-completeness-count" className="tabular-nums">
            {RECORD_COPY.completeLine(done.have, done.need)}
          </span>
        </p>
      ) : (
        <div data-slot="listing-completeness" className="flex flex-col gap-1.5">
          <Progress value={done.have} max={done.need} aria-label={labels.completeness}>
            <div className="flex w-full items-center justify-between gap-2 text-sm">
              <span className="font-medium">{labels.completeness}</span>
              <span
                data-slot="listing-completeness-count"
                className="text-muted-foreground tabular-nums"
              >
                {done.have}/{done.need}
              </span>
            </div>
          </Progress>
          <p
            data-slot="listing-completeness-missing"
            className="flex flex-wrap items-center gap-x-1 text-xs text-muted-foreground"
          >
            {/* Read as one sentence («Còn thiếu: …, …»), each part its own button. */}
            <span>{`${RECORD_COPY.lackingLead} `}</span>
            {done.missing.map((part, i) => (
              <span key={part} className="inline-flex items-center">
                <Button
                  variant="link"
                  size="xs"
                  data-slot="missing-part"
                  data-part={part}
                  onClick={() => jump(part)}
                >
                  {partWord(part)}
                </Button>
                {i < done.missing.length - 1 ? ", " : null}
              </span>
            ))}
          </p>
        </div>
      )}
      {/* Row 15 (Hỏi-9, figure 7 B): at the part's end, the ready-to-list label of a listing not yet on sale, and beside
          it the move-to-Active button (template, «Đầu phần 4» slot). Without the label the line adds nothing. */}
      <div
        data-slot="record-ready-line"
        className="hidden flex-wrap items-center justify-between gap-2 has-[[data-slot=record-ready-label]]:flex"
      >
        <SlotPart
          slot={RECORD_READY_LABEL.slot}
          Own={RECORD_READY_LABEL.Component}
          props={partProps}
        />
        <RecordSlotHead>
          <RecordSlotAction
            slot={RECORD_BUTTON_SLOTS.ready.slot}
            use={RECORD_BUTTON_SLOTS.ready.use}
            props={partProps}
          />
        </RecordSlotHead>
      </div>
    </>
  );
  // Row DT-5 (AC-4): the unit's project is one the company made.
  const waiting = data.unit.waiting;
  const companyMade = "pendingSubdivisionId" in (waiting?.project ?? {});
  // Row NT-D: one phân khu on the grid and here. Who said it follows; a name an import gave and the catalog does not
  // share is kept beside it, whole.
  const complex = data.unit.complexName ?? waiting?.complexName;
  const saidBy = waiting?.complexSource;
  const said = waiting?.complexName;
  const other = said !== undefined && said !== complex;
  const complexSaid = other
    ? `${saidBy && saidBy !== "File" ? sourceWord(saidBy) : "tệp ghi"}: ${said}`
    : said && saidBy && sourceWord(saidBy);
  /** A line the edit state keeps as read text (T4): the building, a catalog unit's project, the kind of unit. */
  const readText = (key: string, label: string, value: ReactNode) => (
    <RecordField key={key} label={label} mode="edit" field={key} readOnly>
      {value}
    </RecordField>
  );
  // DT-7 (AC-1, AC-2): the fields of the unit's kind, in the model's order (unit-fields.ts); a kind chosen in the edit
  // state changes them at once.
  const fieldRows = unitFieldRows(shownUnit, {
    ...fieldWords,
    ...(edit.editing ? { keep: [...UNIT_ATTRIBUTE_FIELDS, ...LAND_ROAD_FIELDS] } : {}),
  }).filter((row) => row.field !== "bedroomsTotal" || words);
  const isAttribute = (field: string): field is UnitAttributeField =>
    (UNIT_ATTRIBUTE_FIELDS as readonly string[]).includes(field);
  const isLand = (field: string): field is LandRoadField =>
    (LAND_ROAD_FIELDS as readonly string[]).includes(field);
  frame["listing-unit"] = (
    <Section slot="listing-unit" title={labels.unit} action={report}>
      {edit.editing ? (
        <div data-slot="record-edit-unit" className="flex flex-col gap-2">
          {readText("Unit.unitKind", labels.unitKind, shown(unitKind(unit.bedroomsTotal)))}
          {fieldRows.map((row) =>
            row.field === "bedroomsTotal"
              ? edit.field("bedroomsTotal")
              : ((isAttribute(row.field)
                  ? edit.field(row.field)
                  : isLand(row.field)
                    ? edit.field(row.field, row.label)
                    : null) ?? readText(row.key, row.label, shownValue(row))),
          )}
          {edit.project ??
            readText(
              "Listing.subdivisionName",
              labels.subdivision,
              <ProjectText name={shown(unit.subdivisionName)} companyMade={companyMade} />,
            )}
          {complex ? readText("Unit.complexName", label("Complex"), complex) : null}
          {data.unit.waiting ? null : (
            // Row DT-6 (AC-6): why the place of a unit the catalog has is read text here.
            <RecordField label="" mode="edit" readOnly>
              <span data-slot="place-locked" className="text-xs text-muted-foreground">
                {PLACE_COPY.locked()}
              </span>
            </RecordField>
          )}
        </div>
      ) : (
        <Rows
          rows={[
            {
              key: "Unit.unitKind",
              label: labels.unitKind,
              value: shown(unitKind(unit.bedroomsTotal)),
            },
            ...fieldRows.map((row) => ({
              key: row.key,
              label: row.label,
              value: shownValue(row),
              ...(isAttribute(row.field)
                ? { after: after(row.field, attrs[row.field]) }
                : isLand(row.field)
                  ? { after: afterLand(row.field, row.label) }
                  : row.field === "stories"
                    ? { after: sourceAndMark("stories", stories, shown(stories.catalogValue)) }
                    : {}),
            })),
            {
              key: "Listing.subdivisionName",
              label: labels.subdivision,
              value: shown(unit.subdivisionName),
              ...(companyMade || waiting?.projectSource
                ? {
                    after: (
                      <>
                        {waiting?.projectSource ? (
                          <SourceText>{sourceWord(waiting.projectSource)}</SourceText>
                        ) : null}
                        {companyMade ? <CompanyMadeMark /> : null}
                      </>
                    ),
                  }
                : {}),
            },
            ...(complex
              ? [
                  {
                    key: "Unit.complexName",
                    label: label("Complex"),
                    value: complex,
                    ...(complexSaid ? { after: <SourceText>{complexSaid}</SourceText> } : {}),
                  },
                ]
              : []),
          ]}
        />
      )}
    </Section>
  );
  frame["listing-offer"] = (
    <Section
      slot="listing-offer"
      title={open ? labels.currentListing : labels.viewedListing}
      action={
        <RecordSlotAction
          slot={RECORD_BUTTON_SLOTS.confirm.slot}
          use={RECORD_BUTTON_SLOTS.confirm.use}
          standIn="confirm"
          props={partProps}
        />
      }
    >
      {edit.editing ? (
        <div data-slot="record-edit-offer" className="flex flex-col gap-2">
          {edit.field("legalStatus")}
          {edit.field("furnished")}
          {edit.field("financing")}
          {edit.field("occupantType")}
        </div>
      ) : (
        <Rows
          rows={[
            {
              key: "Listing.legalStatus",
              label: labels.parts.legalStatus,
              value: picked.legalStatus?.trim() || null,
            },
            {
              key: "Listing.furnished",
              label: labels.parts.furnished,
              value: picked.furnished ? labels.furnishedValues[picked.furnished] : null,
            },
            {
              key: "Listing.financing",
              label: labels.parts.financing,
              value: picked.financing?.trim() || null,
            },
            {
              key: "Listing.occupantType",
              label: labels.parts.occupantType,
              value: picked.occupantType ? labels.occupantValues[picked.occupantType] : null,
            },
          ]}
        />
      )}
    </Section>
  );
  frame["listings-of-unit"] = (
    <Section
      slot="listings-of-unit"
      title={RECORD_COPY.listingsOfUnit(labels.listingsOfUnit, labels.unit, data.listings.length)}
    >
      <ul className="@container/listings flex flex-col gap-1">
        {data.listings.map((l) => (
          // (D) The listing in view says so, with no ground; the others read as links. The line count follows the list's
          // own width, never the screen's: the record is narrower floating at 1024 than whole on a 414 px phone. From
          // 376 px each listing is one line; under it two even lines, its number and status, then its price and day.
          // Letters wider than planned move the price and day, in one piece, to the line below: they are never cut.
          <li
            key={l.id}
            data-listing-id={l.id}
            className="flex flex-wrap items-center gap-x-2 gap-y-0.5"
          >
            <span className="flex shrink-0 items-center gap-2 @max-[376px]/listings:w-full @max-[376px]/listings:justify-between">
              {l.id === picked.id ? (
                <span
                  aria-current="true"
                  data-slot="listing-in-view"
                  className="inline-flex h-7 items-center pl-2.5 text-sm font-medium"
                >
                  {RECORD_COPY.listingInView(l.number)}
                </span>
              ) : (
                <Button
                  variant="link"
                  size="sm"
                  data-slot="listing-other"
                  onClick={() => pick(l.id)}
                >
                  {RECORD_COPY.listingNumber(l.number)}
                  <ChevronRightIcon aria-hidden="true" data-icon="inline-end" />
                </Button>
              )}
              <TypedCell kind="status" value={l.standardStatus} transaction={l.transaction} />
            </span>
            {/* The day reads dd/mm/yy; its hint keeps the whole day. */}
            <span
              data-slot="listing-price-day"
              title={`${formatMoney(l.id === picked.id ? picked.listPrice : l.listPrice)} · ${l.createdOn}`}
              className="ml-auto text-sm whitespace-nowrap text-muted-foreground tabular-nums @max-[376px]/listings:ml-0 @max-[376px]/listings:px-2.5"
            >
              {formatMoney(l.id === picked.id ? picked.listPrice : l.listPrice)} ·{" "}
              {shortDay(l.createdOn)}
            </span>
          </li>
        ))}
      </ul>
    </Section>
  );
  return (
    // Ctrl or Cmd+Enter in any field saves the edit state (design.md §4); the record's own keys stay the panel's.
    <div
      ref={top}
      data-slot="listing-record"
      data-listing-id={view.id}
      data-listing-in-view={picked.id}
      data-record-mode={calling ? "call" : edit.editing ? "edit" : undefined}
      className="flex flex-col gap-4"
      onKeyDown={calling ? undefined : edit.onKeyDown}
    >
      {calling ? (
        <RECORD_CALL_MODE.Component
          listing={{
            id: picked.id,
            version: picked.version ?? 1,
            listPrice: picked.listPrice,
            feeInclusion: picked.feeInclusion,
            originalEntryTimestamp: picked.originalEntryTimestamp,
            priceSetAt: picked.priceSetAt,
            lastConfirmedAt: picked.lastConfirmedAt,
            furnished: picked.furnished,
            legalStatus: picked.legalStatus,
            financing: picked.financing,
            occupantType: picked.occupantType,
            standardStatus: picked.standardStatus,
            ...(picked.transaction ? { transaction: picked.transaction } : {}),
          }}
          unitName={[
            placeBesideCode(data.unit.unitNumber, data.unit.buildingName, ""),
            data.unit.unitNumber,
          ]
            .filter(Boolean)
            .join(" · ")}
          w={(code) => slotWords?.[code] || label(code)}
          many={data.listings.length > 1}
          unit={unit}
          readsHistory={keeper !== undefined && slotWords !== undefined && !data.unread}
          unread={data.unread === true}
        />
      ) : data.unread ? (
        <>
          {frame["record-summary"]}
          <RECORD_UNREAD.Component />
        </>
      ) : (
        <>
          {/* The record's one edit button (VP10-4), or the reason it is not there: at the head of the body. */}
          {edit.head ? (
            <div data-slot="record-edit-bar" className="flex justify-end">
              {edit.head}
            </div>
          ) : null}
          {RECORD_PARTS.map((part) =>
            part.owner === "frame" ? (
              <Fragment key={part.slot}>{frame[part.slot]}</Fragment>
            ) : part.slot === "record-photos" ? (
              <PhotosPart key={part.slot} slot={part.slot} Own={part.Component} props={partProps} />
            ) : (
              <SlotPart key={part.slot} slot={part.slot} Own={part.Component} props={partProps} />
            ),
          )}
          {edit.foot}
        </>
      )}
    </div>
  );
}
