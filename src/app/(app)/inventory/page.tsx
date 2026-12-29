import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { PageHeader } from "@/components/templates/page-header";
import { PageState, loginHref } from "@/components/templates/page-state";
import { LABELS, type ConceptCode } from "@/generated/labels";
import { TEXT_VALUE_LIMIT, customColumnsOf, label, labelOverrides } from "@/modules/company-config";
import { myCompanyLayer, myFeeSchedule } from "@/modules/company-config/server";
import { allowedScope } from "@/modules/identity";
import { currentSession } from "@/modules/identity/server";
import { SessionRoles } from "@/modules/identity/ui";
import { OwnerDoorProvider, type OwnerWords } from "@/modules/contacts/ui";
import { PasteAddProvider } from "@/modules/imports/ui";
import { ZaloPeople } from "@/modules/messaging/ui";
import { mySavedView, mySavedViews } from "@/modules/listings/server";
import { sentListingIds } from "@/modules/sharing/server";
import { InventorySend } from "@/modules/sharing/ui";

import { feeHeaders, withFees } from "../inventory-fees";
import { inventorySendInput } from "../inventory-send-input";
import { inventorySource, standInRole } from "../inventory-source";
import { catalogAttributesOf, placesOf, recordsOf, rowsOf } from "../inventory-view";
import { entryAction, entryRefused, NAV } from "../nav";
import { savedViewLabels } from "../saved-view-labels";
import { samplePeople } from "../zalo-people";
import {
  ENTRY_COPY,
  GridVisits,
  InventoryGrid,
  InventoryWaysBack,
  InventoryHeadAction,
  MissingViewNote,
  cellEditLabels,
  SAVED_VIEW_PARAM,
  GEO_PARAM,
  QUERY_WORD,
  englishQuery,
  geoFiltersFor,
  geoTree,
  inventoryAddress,
  inventoryFiltersFrom,
  inventoryOpeningFor,
  inventoryParams,
  inventoryStateFrom,
  inventoryEdgeRowsFrom,
  keeperLabels,
  markLookFrom,
  type InventoryHeaders,
  type RecordLabels,
} from "@/modules/listings/ui";

import { ATTRIBUTE_WORDS } from "../unit-attribute-words";

import { attributeHeaders } from "./attribute-headers";

export const metadata: Metadata = { title: label("Inventory") };

/** The import screen (row 11), reached from the page head and from the empty state. */
const IMPORT_HREF = "/nhap-tep";

/** The words of a new unit record's draft (VP10-4, design.md §1), from the label table. */
const DRAFT_WORDS = {
  title: label("NewListing"),
  badge: label("DraftBadge"),
  question: label("DiscardDraftQuestion"),
  discard: label("DiscardDraft"),
};

/** Words of the record's AskListAgent and ReportUnitError buttons (row 3e), from the label table. */
const ASK_WORDS = {
  ask: label("AskListAgent"),
  report: label("ReportUnitError"),
  unit: label("Unit"),
  listAgent: label("ListAgent"),
};

/**
 * Headers of the nine inventory columns, from the label table (approved at the scope gate, Hỏi-2; the complex of row
 * NT-G), with the company's own words where it chose some (row 7e).
 */
function headersFor(overrides: Parameters<typeof label>[1]): InventoryHeaders {
  return {
    "Listing.unitNumber": label("Unit", overrides),
    "Listing.buildingName": label("Building", overrides),
    "Listing.subdivisionName": label("Subdivision", overrides),
    "Listing.complexName": label("Complex", overrides),
    "Listing.standardStatus": label("StandardStatus", overrides),
    "Listing.listPrice": label("ListPrice", overrides),
    "Unit.livingArea": label("LivingArea", overrides),
    "Unit.bedroomsTotal": label("BedroomsTotal", overrides),
    "Listing.lastConfirmedAt": label("LastConfirmedAt", overrides),
  };
}

/** Words of the record's owner part (row 13), from the label table. */
const OWNER_WORDS: OwnerWords = {
  title: label("OwnersOfListing"),
  add: label("AddListingOwner"),
  reveal: label("RevealOwnerPhone"),
  remove: label("RemoveListingOwner"),
  name: label("OwnerName"),
  phone: label("OwnerPhone"),
  seller: label("Seller"),
  landlord: label("Landlord"),
  erased: label("ErasedOnRequest"),
  edit: label("Edit"),
  unit: label("Unit"),
};

/** Labels of the full unit record (row 3b), from the label table. */
/**
 * The words of the record's slots: every concept's label as this company shows it, and its lease variant under
 * `lease:<code>` when the label table has one (record-parts/types.ts, RecordWords). Plain data for the client record.
 */
function recordWords(overrides: Partial<Record<ConceptCode, string>>): Record<string, string> {
  const out: Record<string, string> = {};
  for (const code of Object.keys(LABELS) as ConceptCode[]) {
    out[code] = label(code, { overrides });
    if ((LABELS[code] as { lease?: string }).lease)
      out[`lease:${code}`] = label(code, { overrides, transaction: "lease" });
  }
  return out;
}

const RECORD_LABELS: RecordLabels = {
  unit: label("Unit"),
  unitKind: label("UnitKind"),
  livingArea: label("LivingArea"),
  bedrooms: label("BedroomsTotal"),
  floor: label("UnitFloorLocation"),
  direction: label("DirectionFaces"),
  building: label("Building"),
  subdivision: label("Subdivision"),
  propertyType: label("PropertySubType"),
  listPrice: label("ListPrice"),
  completeness: label("Completeness"),
  currentListing: label("CurrentListing"),
  viewedListing: label("ViewedListing"),
  listingsOfUnit: label("ListingsOfUnit"),
  edit: label("Edit"),
  parts: {
    listPrice: label("ListPrice"),
    furnished: label("Furnished"),
    legalStatus: label("LegalStatus"),
    financing: label("Financing"),
    occupantType: label("OccupantType"),
  },
  furnishedValues: {
    Furnished: label("FurnishedFull"),
    Partially: label("FurnishedPartial"),
    Unfurnished: label("FurnishedNone"),
  },
  occupantValues: {
    Owner: label("OccupantOwner"),
    Tenant: label("OccupantTenant"),
    Vacant: label("OccupantVacant"),
  },
  propertyTypeValues: {
    Condominium: label("SubTypeCondominium"),
    Townhouse: label("SubTypeTownhouse"),
    "Single Family Residence": label("SubTypeSingleFamily"),
    "Unimproved Land": label("SubTypeLand"),
  },
  attributes: ATTRIBUTE_WORDS,
};

const FEE_HEADERS = feeHeaders();

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

/** A query parameter's first value; a repeated parameter keeps its first value. */
const first = (value: string | string[] | undefined): string | undefined =>
  Array.isArray(value) ? value[0] : value;

/** Inventory: the signed-in company's listings (row 10), or the sample company where no database is configured. */
export default async function Page({ searchParams }: Props) {
  const query = await searchParams;
  // An older link carries the Vietnamese words (row 1v, Hỏi-1): one redirect to the same address in English, before
  // the sign-in step, so the sign-in page brings the person back to the English address.
  const english = englishQuery(query);
  if (english) redirect(`/inventory?${english}`);
  const state = first(query.state);
  const source = await inventorySource();
  // With a database there is no stand-in: no session goes to sign-in, whatever ?role= says (row 10, AC-9).
  // The sign-in page brings the person back here with every value of every word (row dang-nhap-giu-du-bo-loc).
  if (source.kind === "signed-out") redirect(loginHref(inventoryAddress(query)));
  const live = source.kind !== "ready" || source.live;
  const role = standInRole(source, first(query[QUERY_WORD.role]), process.env.NODE_ENV);
  // The screen's entry rule, before any listing is shown (row 2b, AC-9): a role the register keeps out sees «not
  // allowed» at every width, the same block as the members page (row 9b); so does a role without viewListings.
  if (source.kind === "forbidden") return <PageState kind="forbidden" homeHref="/" />;
  if (entryAction(NAV, "/inventory") !== undefined) {
    const session = await currentSession();
    const roles = session ? session.roles : role ? [role] : [];
    if (entryRefused(NAV, "/inventory", roles)) return <PageState kind="forbidden" homeHref="/" />;
  }
  const data = source.kind === "ready" ? source.data : null;
  // A status shortcut opens the grid filtered (row 2a).
  const status = first(query.status);
  // A saved view opens by its own address (row 2c): gone, or someone else's, opens every unit with a sentence.
  const viewId = first(query[SAVED_VIEW_PARAM]);
  const looksUp = role && allowedScope([role], "findOwnerOnZalo");
  const [listed, openView, layer, fees, people] = await Promise.all([
    mySavedViews("inventory"),
    viewId ? mySavedView(viewId) : Promise.resolve(null),
    myCompanyLayer(),
    myFeeSchedule(),
    // Rows ZL-4 and ZL-3: the owners this person may look up, on the network. The sample company has no server to load for it.
    live
      ? import("@/modules/messaging/server").then((m) => m.myZaloPeople())
      : looksUp && data
        ? samplePeople(data, first(query.zalo), looksUp)
        : null,
  ]);
  // The company's own words and columns (row 7e); without a readable layer, the standard ones.
  const overrides = labelOverrides(layer?.labels ?? []);
  const headers = headersFor({ overrides });
  // Each own column carries its field's kind and choices, so its cell edits and takes a paste by kind (row 3g).
  const fieldOf = new Map((layer?.fields ?? []).map((f) => [f.code, f]));
  const customColumns = customColumnsOf(layer?.fields ?? []).map((c) => ({
    ...c,
    fieldKind: fieldOf.get(c.code)?.kind,
    options: fieldOf.get(c.code)?.options ?? [],
    ...(fieldOf.get(c.code)?.kind === "text" ? { limit: TEXT_VALUE_LIMIT } : {}),
  }));
  const missing = viewId !== undefined && openView === null;
  // Views that could not be read still leave saving open (the server checks names again), and the views button
  // says they could not be read (row IA-3).
  const savedViews = listed;
  const viewLabels = savedViewLabels();
  const listings = data?.current ?? [];
  // Development only, on the sample company: `?sample=edge` adds edge rows (row 2b) so the phone cards can be measured with
  // long codes and prices. Net to seller under the company's fee schedule (row 19); no readable schedule leaves it empty.
  const rows = withFees(
    [
      ...(data ? rowsOf(data) : []),
      ...(live ? [] : inventoryEdgeRowsFrom(first(query[QUERY_WORD.sample]), process.env.NODE_ENV)),
    ],
    listings,
    fees?.items ?? null,
    fees?.versions,
  );
  // The top-bar search (row 3f) opens the grid with its text in a column filter; one unit found opens its record
  // through the record's own address (row 3), so the back button and «Chép đường dẫn» work as usual.
  const opening = inventoryOpeningFor(rows, {
    code: first(query[QUERY_WORD.unit]),
    building: first(query[QUERY_WORD.building]),
    subdivision: first(query[QUERY_WORD.subdivision]),
  });
  if (opening.recordId !== null && first(query[QUERY_WORD.record]) === undefined) {
    // Every value of every word stays: a repeated filter or place is not cut to its first value (row dang-nhap-giu-du-bo-loc).
    const next = inventoryParams(query);
    next.set(QUERY_WORD.record, opening.recordId);
    redirect(`/inventory?${next}`);
  }
  // One way to open the grid arranged (row 2c's initial view): a saved view's own arrangement wins; otherwise the
  // status shortcut and the search's column filter fill the column filters the grid opens with.
  // A place of the geography tree (row 2d) fills the project and building filters with whole names.
  const places = ([] as string[]).concat(query[GEO_PARAM] ?? []);
  const tree = geoTree(rows, data ? placesOf(data) : []);
  const geo = geoFiltersFor(tree, places);
  const filters =
    openView || missing
      ? undefined
      : { ...inventoryFiltersFrom(status), ...opening.filters, ...geo };
  // A shared link (row 3f) to a listing no longer on the inventory: the grid opens as usual and says why.
  const asked = first(query[QUERY_WORD.record]);
  const stale = asked !== undefined && !rows.some((row) => row.id === asked);
  // On the sample company only (no database, outside production), ?role=<role> stands in for the session's role, so the
  // browser tests and the screenshots of row 4 can open the cells the permission table gives that role.
  const standIn = role ? [role] : null;
  // Moving a status cell to Active needs activateListing: own scope offers it on one's own unit or one nobody keeps.
  const activate = live
    ? allowedScope((await currentSession())?.roles ?? [], "activateListing")
    : "company";
  // A draft at its own address too is only for a role that may add a unit (row DT-6, AC-9).
  const adds =
    allowedScope(
      live ? ((await currentSession())?.roles ?? []) : (standIn ?? []),
      "createListing",
    ) !== null;
  const noActivate =
    activate === "company"
      ? []
      : listings
          .filter((l) => activate === null || data?.keepers[l.id]?.kind === "other")
          .map((l) => l.id);
  // One button, chosen by one condition (VP10-4, Hỏi-2): import (ImportScreen) until the draft record's save slot is filled
  // (row 12, `record-parts/draft-save.tsx`; the showcase's stand-in on /proto/ho-so-can), then add a unit (CreateListing),
  // which opens the record panel as a draft on this same page. It stands in the page head and, in full screen, on the
  // grid's toolbar (row BH-7).
  const headAction = (
    <InventoryHeadAction
      importHref={IMPORT_HREF}
      importWord={label("ImportScreen")}
      createWord={label("CreateListing")}
    />
  );
  const page = (
    <>
      <PageHeader title={openView ? openView.name : label("Inventory")} action={headAction} />
      <MissingViewNote openId={openView?.id ?? null} askedId={viewId ?? null} labels={viewLabels} />
      <InventoryWaysBack
        savedViews={savedViews}
        viewLabels={viewLabels}
        rows={source.kind === "unreadable" ? null : rows}
      >
        <GridVisits filters={filters} readFailed={source.kind === "unreadable"}>
          <InventoryGrid
            headAction={headAction}
            savedViews={savedViews}
            openView={openView}
            askedView={viewId ?? null}
            viewLabels={viewLabels}
            askWords={ASK_WORDS}
            title={label("Listing")}
            headers={headers}
            customColumns={customColumns}
            detailWords={{
              furnished: RECORD_LABELS.parts.furnished,
              legalStatus: RECORD_LABELS.parts.legalStatus,
              financing: RECORD_LABELS.parts.financing,
              occupantType: RECORD_LABELS.parts.occupantType,
              furnishedValues: RECORD_LABELS.furnishedValues,
              occupantValues: RECORD_LABELS.occupantValues,
            }}
            feeHeaders={FEE_HEADERS}
            keeperColumn={{
              header: label("ListAgent", { overrides }),
              valueLabels: keeperLabels(listings, label("NoListAgent", { overrides })),
            }}
            rows={rows}
            listings={listings}
            editLabels={cellEditLabels((concept, transaction) => label(concept, { transaction }))}
            state={
              source.kind === "unreadable"
                ? "error"
                : inventoryStateFrom(state, process.env.NODE_ENV)
            }
            live={live}
            // Row 12b: the add row under the grid adds the company's real listings only, never the sample's.
            addRow={live}
            readFailed={source.kind === "unreadable"}
            noActivate={noActivate}
            emptyWhy={`${label("Company")} chưa có ${label("Unit").toLocaleLowerCase("vi")} nào đang chào trên ${label("Inventory")}.`}
            reloadLabel="Tải lại"
            emptyLink={{
              lead: "Có sẵn bảng trong Excel hay Google Sheet?",
              word: label("ImportScreen"),
              href: IMPORT_HREF,
            }}
            filters={filters}
            addressFilters={
              openView || missing ? [] : ([] as string[]).concat(query[QUERY_WORD.filter] ?? [])
            }
            geoTree={tree}
            staleLinkNote={
              stale ? ENTRY_COPY.staleLink(label("Unit"), label("Inventory")) : undefined
            }
            unitAttributes={{
              words: ATTRIBUTE_WORDS,
              headers: attributeHeaders(overrides),
              catalog: data ? catalogAttributesOf(data) : {},
              look: markLookFrom(first(query[QUERY_WORD.mark]), process.env.NODE_ENV),
            }}
            fullRecord={{
              records: data ? recordsOf(data, new Date()) : {},
              labels: RECORD_LABELS,
              // The slots' words, the company's own kept (G-3011-27); none on the sample screen.
              ...(data ? { words: recordWords(overrides) } : {}),
              keepers: data?.keepers,
              // Row 18b: removing a unit is not offered once it was sent in a link; the page joins sharing and listings. The
              // earlier listings are asked about too: a record turns to them (AC-9).
              ...(data
                ? { sent: await sentListingIds([...listings, ...data.earlier].map((l) => l.id)) }
                : {}),
              ...(adds ? { draft: DRAFT_WORDS } : {}),
            }}
          />
        </GridVisits>
      </InventoryWaysBack>
    </>
  );
  // The record's owner part (row 13): the real door over /api/v1 when the page reads the database; on the sample company
  // a door over the sample contacts, the stand-in viewer keeping the listings the sample gives them.
  const owners = (
    <OwnerDoorProvider
      live={live}
      sample={
        live
          ? undefined
          : {
              companyId: listings[0]?.companyId ?? "",
              listingIds: listings.map((l) => l.id),
              mine: listings.filter((l) => data?.keepers[l.id]?.kind === "viewer").map((l) => l.id),
            }
      }
      words={OWNER_WORDS}
    >
      {/* Rows 16 and 16a: units ticked on the grid go to a customer as their public text, copied or shared, no link;
          the page alone for a role that may not send.
          Row 12b: a block pasted into the grid's add row opens the imports module's paste preview. */}
      <InventorySend
        {...inventorySendInput(listings, rows, data ? catalogAttributesOf(data) : {})}
        live={live}
      >
        <PasteAddProvider>
          <ZaloPeople people={people}>{page}</ZaloPeople>
        </PasteAddProvider>
      </InventorySend>
    </OwnerDoorProvider>
  );
  return standIn ? <SessionRoles roles={standIn}>{owners}</SessionRoles> : owners;
}
