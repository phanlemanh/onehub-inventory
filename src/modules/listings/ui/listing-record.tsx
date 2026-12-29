// One listing seen two ways (roadmap row 3, _acceptance/ho-so-can): the listing card, and the record that opens beside
// the inventory grid. Both read the same view, built from the grid row, so the card and the record never disagree.
import type { GridRow, RegionRecord } from "@/components/candidate/data-region";
import { TypedCell } from "@/components/candidate/typed-cell";
import { EMPTY, formatByKind } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { FieldKey, TypedColumn } from "@/components/candidate/column-kind";
import type { ListingStandardStatus } from "@/generated/ontology";

import Image from "next/image";
import { Fragment, type ComponentProps, type ReactNode } from "react";

import type { Keeper } from "../inventory-data";
import { OPEN_STATUSES, sampleKeeperOf } from "../sample";
import { AskListAgent } from "./ask-list-agent";
import { useAsLastSaved } from "./listing-details-edit";
import { claimOffered } from "../edit-rules";
import { RECORD_CALL_FOOTER, RECORD_KEEPER } from "./record-parts/order";
import type { RecordWords } from "./record-parts/types";
import type { DraftWords } from "./listing-record-draft";
import type { AskWords } from "./ask-copy";
import { CopyLink } from "./copy-link";
import { RecordMoreMenu } from "./record-more-menu";
import {
  inventoryColumns,
  NET_BASIS_FIELD,
  type InventoryField,
  type InventoryHeaders,
  type NetBasis,
} from "./inventory-rows";
import { ReportUnitError } from "./report-unit-error";
import { COMPLEX_FIELD, placeBesideCode } from "./inventory-rows";

/** The catalog properties a person may report wrong (row 3e): the shared unit catalog's, not the company's own. */
const CATALOG_FIELDS: readonly InventoryField[] = [
  "Listing.unitNumber",
  "Listing.buildingName",
  "Listing.subdivisionName",
  "Unit.livingArea",
  "Unit.bedroomsTotal",
];
import {
  ListingRecordFull,
  type ListingRecordData,
  type RecordLabels,
  type RecordListing,
} from "./listing-record-full";

/** The facts the card shows in its three-up row, in order (after product-grid-4's specs row). */
const CARD_FACTS: readonly InventoryField[] = [
  "Unit.livingArea",
  "Unit.bedroomsTotal",
  "Listing.lastConfirmedAt",
];

/** What both views of one listing read: its name, where it sits, and every inventory field by column. */
export interface ListingView {
  id: string;
  unitNumber: string;
  place: string;
  status: unknown;
  price: unknown;
  transaction?: "sale" | "lease";
  fields: readonly { column: TypedColumn; value: unknown }[];
  facts: readonly { column: TypedColumn; value: unknown }[];
  /** Row 19b: the words of the net-to-seller line the page composed for this row (part 3 of the record); optional. */
  netBasis?: NetBasis | null;
}

/**
 * One value, shown the way a grid cell shows it (money «x,xx tỷ», m², a status badge), but laid out as text in a
 * line: the card and the record read left to right, they are not columns.
 */
function Value({
  column,
  value,
  transaction,
}: {
  column: TypedColumn;
  value: unknown;
  transaction?: "sale" | "lease";
}) {
  if (column.kind === "status")
    return <TypedCell kind="status" value={value} transaction={transaction} />;
  if (value === null || value === undefined || value === "") return <>{EMPTY}</>;
  return <span className="tabular-nums">{formatByKind(column.kind, value)}</span>;
}

const text = (value: unknown): string =>
  value === null || value === undefined ? "" : String(value);

/** Where a row's unit is: its building and project, or its complex and project when it stands in no building (row DT-9). */
function placeOf(row: GridRow): string {
  const building = text(row["Listing.buildingName"]);
  const project = text(row["Listing.subdivisionName"]);
  const complex = text(row[COMPLEX_FIELD]).trim();
  if (building.trim() === "" && complex !== "")
    return [complex, project].filter((part) => part !== "").join(" · ");
  // Row BH-2 (AC-6): the building only when the code does not already start with it.
  return placeBesideCode(text(row["Listing.unitNumber"]), building, project);
}

/** The view of one row: the unit number names it; building and subdivision say where it is. */
export function listingView(row: GridRow, headers: InventoryHeaders): ListingView {
  const columns = inventoryColumns(headers);
  const byField = new Map(columns.map((column) => [column.field, column]));
  const pick = (field: InventoryField) => ({
    column: byField.get(field) as TypedColumn,
    value: row[field],
  });
  return {
    id: row.id,
    unitNumber: text(row["Listing.unitNumber"]),
    place: placeOf(row),
    status: row["Listing.standardStatus"],
    price: row["Listing.listPrice"],
    transaction: row.transaction,
    fields: columns.map((column) => ({ column, value: row[column.field] })),
    facts: CARD_FACTS.map(pick),
    netBasis: (row[NET_BASIS_FIELD] as NetBasis | null | undefined) ?? null,
  };
}

/**
 * The listing card, arranged after product-grid-4's tile: unit number and price on one line, where it is and its
 * status under them, then three facts side by side. It carries no frame of its own; the caller places it (the head of
 * the record here, the card list on the phone in row 2b).
 */
export function ListingCard({
  view,
  priceLabel,
  layout = "stacked",
  photo,
  net,
  factMark,
  keeper,
}: {
  view: ListingView;
  priceLabel: string;
  /**
   * «stacked»: the head of the record (row 3). «row»: product-grid-4's horizontal tile for a list on a phone (row 2b) —
   * a square image on the left, unit code and price on one line, place and status under them, area and bedrooms last.
   */
  layout?: "stacked" | "row";
  /**
   * The unit's photo (row 15). A unit without one has no tile (D4, owner 2026-11-27: the muted tile with the building's
   * name only repeated line 2).
   */
  photo?: string;
  /**
   * Row layout only, off when absent (row 19): the amount the seller nets, at the right end of the facts line under the
   * price and status. A row without one keeps the card exactly as it is.
   */
  net?: { label: string; value: number } | null;
  /** Row layout only (row 3h): a sign drawn right after a fact's value, such as the catalog mark; null for none. */
  factMark?: (field: FieldKey) => ReactNode;
  /** Row layout only (row BH-6, Hỏi-3 a): who keeps the unit, on a line under the facts; absent, no line. */
  keeper?: { label: string; name: string } | null;
}) {
  if (layout === "row") {
    const shownFacts = view.facts
      .filter(({ column }) => column.field !== "Listing.lastConfirmedAt")
      .filter(({ value }) => value !== null && value !== undefined && value !== "");
    const factText = shownFacts.map(({ column, value }) =>
      column.kind === "count"
        ? `${formatByKind(column.kind, value)} ${column.header.toLocaleLowerCase("vi")}`
        : formatByKind(column.kind, value),
    );
    const marks = shownFacts.map(({ column }) => factMark?.(column.field) ?? null);
    const facts = marks.some((m) => m !== null)
      ? factText.map((text, i) => (
          <Fragment key={shownFacts[i]!.column.field}>
            {i > 0 ? " · " : null}
            {text}
            {marks[i]}
          </Fragment>
        ))
      : factText.join(" · ");
    const tile = photo ? (
      <Image
        src={photo}
        alt=""
        width={64}
        height={64}
        unoptimized
        className="size-16 shrink-0 rounded-md object-cover"
      />
    ) : null;
    return (
      <div
        data-slot="listing-card"
        data-layout="row"
        data-listing-id={view.id}
        className="flex w-full items-center gap-3"
      >
        {tile}
        {/* Row BH-6: the keeper's line takes the room between the lines, so the first screen of a phone still holds the
            units row 2b promised (6 at 360, 7 at 414); no letter and no press area is smaller. */}
        <div className={cn("flex min-w-0 flex-1 flex-col", keeper ? "gap-0" : "gap-0.5")}>
          {/* D4 and Hỏi-4 (a), owner 2026-11-27: the code and its status chip open line 1 and the price ends it, so a
              glance down the list reads code, state, price; «building · project» is line 2 alone. */}
          <div className={cn("flex items-center gap-2", keeper && "leading-5")}>
            <span data-slot="listing-card-unit" className="font-semibold break-all">
              {view.unitNumber}
            </span>
            <span data-slot="listing-card-status" className="shrink-0">
              <TypedCell kind="status" value={view.status} transaction={view.transaction} />
            </span>
            {/* No label over the value: inside the phone list's link it would replace the price in the card's name. */}
            <span
              data-slot="listing-card-price"
              className="ml-auto shrink-0 text-right font-semibold tabular-nums"
            >
              <TypedCell kind="money" value={view.price} transaction={view.transaction} />
            </span>
          </div>
          <span data-slot="listing-card-place" className="truncate text-sm text-muted-foreground">
            {view.place}
          </span>
          {net ? (
            // The facts give way to the amount: they cut with an ellipsis, the amount stays whole.
            <div className="flex items-baseline justify-between gap-2 text-xs text-muted-foreground tabular-nums">
              <span data-slot="listing-card-facts" className="min-w-0 truncate">
                {facts}
              </span>
              <span data-slot="listing-card-net" className="shrink-0 whitespace-nowrap">
                {net.label} {formatByKind("money", net.value)}
              </span>
            </div>
          ) : shownFacts.length > 0 ? (
            <span
              data-slot="listing-card-facts"
              className="text-xs text-muted-foreground tabular-nums"
            >
              {facts}
            </span>
          ) : null}
          {keeper ? (
            <span
              data-slot="listing-card-keeper"
              className="truncate text-xs text-muted-foreground"
            >
              {keeper.label} · {keeper.name}
            </span>
          ) : null}
        </div>
      </div>
    );
  }
  return (
    <div data-slot="listing-card" data-listing-id={view.id} className="flex flex-col gap-3">
      <div className="flex items-start justify-between gap-3">
        <span data-slot="listing-card-unit" className="min-w-0 text-lg font-semibold break-all">
          {view.unitNumber}
        </span>
        <span
          data-slot="listing-card-price"
          aria-label={priceLabel}
          className="shrink-0 text-lg font-semibold tabular-nums"
        >
          <TypedCell kind="money" value={view.price} transaction={view.transaction} />
        </span>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span data-slot="listing-card-place" className="min-w-0 text-sm text-muted-foreground">
          {view.place}
        </span>
        <span data-slot="listing-card-status">
          <TypedCell kind="status" value={view.status} transaction={view.transaction} />
        </span>
      </div>
      <dl data-slot="listing-card-facts" className="flex flex-wrap gap-x-6 gap-y-2 border-t pt-3">
        {view.facts.map(({ column, value }) => (
          <div
            key={column.field}
            data-field={column.field}
            className="flex min-w-0 flex-col gap-0.5"
          >
            <dt className="text-xs text-muted-foreground">{column.header}</dt>
            <dd className="text-sm font-medium">
              <Value column={column} value={value} transaction={view.transaction} />
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/**
 * The record of one listing: the card on top, then every inventory field as label and value. `report` is the
 * properties' own action (row 3e, ReportUnitError), at the right above the fields.
 */
export function ListingRecordBody({
  view,
  priceLabel,
  report,
}: {
  view: ListingView;
  priceLabel: string;
  report?: ReactNode;
}) {
  return (
    <div data-slot="listing-record" data-listing-id={view.id} className="flex flex-col gap-4">
      <ListingCard view={view} priceLabel={priceLabel} />
      {report ? (
        <div
          data-slot="listing-record-fields-head"
          className="-mb-2 flex justify-end border-t pt-2"
        >
          {report}
        </div>
      ) : null}
      <dl
        data-slot="listing-record-fields"
        className={`grid grid-cols-5 gap-x-4 gap-y-2 ${report ? "" : "border-t pt-4"}`}
      >
        {view.fields.map(({ column, value }) => (
          <div key={column.field} data-field={column.field} className="contents">
            <dt className="col-span-2 text-muted-foreground">{column.header}</dt>
            <dd className="col-span-3 min-w-0 break-words">
              <Value column={column} value={value} transaction={view.transaction} />
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/** What the record shows for a catalog property, as the record shows it (money, m², «—»). */
const shownText = (column: TypedColumn, value: unknown): string =>
  value === null || value === undefined || value === "" ? EMPTY : formatByKind(column.kind, value);

/** The catalog properties of one listing a person may report wrong, in order, with what the record shows. */
export function reportFieldsOf(view: ListingView): { name: string; shown: string }[] {
  return view.fields
    .filter(({ column }) => CATALOG_FIELDS.includes(column.field as InventoryField))
    .map(({ column, value }) => ({ name: column.header, shown: shownText(column, value) }));
}

/** What the full record of row 3b reads: each row's unit and listings, and the labels the record shows. */
export interface FullRecordInput {
  records: Readonly<Record<string, ListingRecordData>>;
  labels: RecordLabels;
  /** The slots' words, by concept code (record-parts/types.ts, RecordWords); absent on a sample screen. */
  words?: RecordWords;
  /** Who keeps each listing, as the viewer sees it (row 10); absent, the sample keepers of row 3e. */
  keepers?: Readonly<Record<string, Keeper>>;
  /** Row 18b: the listings the viewer can see were sent in a link (the sharing module's answer, joined by the page). */
  sent?: readonly string[];
  /** The words of a new record's draft (VP10-4); with them, and the save slot filled, `?them=1` opens a draft. */
  draft?: DraftWords;
}

/** The record's listing as the call result panel saves it (row 14): only one read with its version can be saved. */
function callable(
  l: RecordListing | undefined,
): (Pick<RecordListing, "id" | "listPrice" | "standardStatus"> & { version: number }) | null {
  return l?.version === undefined ? null : { ...l, version: l.version };
}

/** The call button at the record's foot, saving against the listing as the grid last saved it (row 18b, S4-r6 t7). */
/** The foot of the record when the viewer does not keep the unit: the claim button on an open unit nobody keeps (row 18d). */
export function unkeptFoot(
  view: { id: string; unitNumber: string; status: unknown },
  keeper: Keeper | null,
  ask: ReactNode,
) {
  if (!claimOffered(keeper !== null, String(view.status))) return ask;
  return (
    <RECORD_KEEPER.Foot
      key={`claim:${view.id}`}
      listingId={view.id}
      unit={view.unitNumber}
      fallback={ask}
    />
  );
}

function CallFooter(props: ComponentProps<typeof RECORD_CALL_FOOTER.Component>) {
  return <RECORD_CALL_FOOTER.Component {...props} listing={useAsLastSaved(props.listing)} />;
}

/**
 * How the inventory grid opens a row: the record names the unit and shows the listing's record body — the full record
 * of row 3b when the page passes the row's unit and listings, otherwise the inventory fields of row 3. With
 * `words` (row 3e) the record also carries ReportUnitError on its unit properties and AskListAgent at its foot.
 */
export function listingRecord(
  headers: InventoryHeaders,
  full?: FullRecordInput,
  words?: AskWords,
): RegionRecord {
  return {
    render: (row) => {
      const view = listingView(row, headers);
      const building = text(row["Listing.buildingName"]);
      const report = words ? (
        <ReportUnitError
          key={view.id}
          unit={{
            unitNumber: view.unitNumber,
            building,
            subdivision: text(row["Listing.subdivisionName"]),
            buildingLabel: headers["Listing.buildingName"],
            subdivisionLabel: headers["Listing.subdivisionName"],
          }}
          fields={reportFieldsOf(view)}
          words={words}
        />
      ) : undefined;
      const data = full?.records[row.id];
      return {
        title: [view.unitNumber, placeBesideCode(view.unitNumber, building, "")]
          .filter((part) => part !== "")
          .join(" · "),
        body:
          data && full ? (
            <ListingRecordFull
              key={view.id}
              view={view}
              {...(full.keepers ? { keepers: full.keepers } : {})}
              data={data}
              labels={full.labels}
              {...(full.words ? { words: full.words } : {})}
              report={report}
              keeper={full.keepers ? (full.keepers[view.id] ?? null) : sampleKeeperOf(view.id)}
            />
          ) : (
            <ListingRecordBody
              view={view}
              priceLabel={headers["Listing.listPrice"]}
              report={report}
            />
          ),
        footer: words ? (
          // Row 14 (AC-8): the list agent keeping the unit gets the call button (`RecordOwnerCall`); everyone else keeps AskListAgent.
          (full?.keepers ? full.keepers[view.id] : sampleKeeperOf(view.id))?.kind === "viewer" &&
          callable(data?.listings.find((l) => l.id === view.id)) ? (
            <CallFooter
              key={`call:${view.id}`}
              listing={callable(data?.listings.find((l) => l.id === view.id))!}
              keeper={{ kind: "viewer" }}
              unitName={[placeBesideCode(view.unitNumber, building, ""), view.unitNumber]
                .filter((part) => part !== "")
                .join(" · ")}
            />
          ) : (
            // Row 18d: an open unit nobody keeps offers the claim button to a person who may claim it; everyone else
            // keeps the ask foot and its quiet line.
            unkeptFoot(
              view,
              full?.keepers ? (full.keepers[view.id] ?? null) : sampleKeeperOf(view.id),
              <AskListAgent
                key={view.id}
                listing={{
                  id: view.id,
                  unitNumber: view.unitNumber,
                  buildingName: building,
                  status: view.status as ListingStandardStatus,
                  ...(view.transaction ? { transaction: view.transaction } : {}),
                }}
                keeper={full?.keepers ? (full.keepers[view.id] ?? null) : sampleKeeperOf(view.id)}
                words={words}
              />,
            )
          )
        ) : undefined,
        // Row 3f: the record's link, so a colleague opens the same listing on the inventory.
        // The template's head slot (VP10 slice 2): row 12's «…» before the link, only when the viewer has an action.
        actions:
          data && !data.unread && full ? (
            <>
              <RecordMoreMenu
                key={`more:${view.id}`}
                unitWord={full.labels.unit}
                props={{
                  view,
                  data,
                  listing: data.listings[0]!,
                  isNewest: true,
                  open:
                    data.listings[0] !== undefined &&
                    OPEN_STATUSES.includes(data.listings[0].standardStatus),
                  // The menu acts on the listing the record opens on, the unit's newest, which is not always the row's
                  // (an older listing may be the open one): its own holder, and the map for the one turned to.
                  ...(full.keepers
                    ? { keeper: full.keepers[data.listings[0]!.id] ?? null, keepers: full.keepers }
                    : {}),
                  ...(full.sent ? { sent: full.sent } : {}),
                }}
              />
              {/* Row 18d: the change-keeper box the «…» item opens. */}
              <RECORD_KEEPER.ChangeBox />
              <CopyLink id={view.id} />
            </>
          ) : (
            <CopyLink id={view.id} />
          ),
      };
    },
  };
}
