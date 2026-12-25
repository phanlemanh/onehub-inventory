import type { Metadata } from "next";

import Link from "next/link";
import { redirect } from "next/navigation";

import { PageHeader } from "@/components/templates/page-header";
import { PageState, loginHref } from "@/components/templates/page-state";
import { Button } from "@/components/ui/button";
import type { Role, ShareLink } from "@/generated/ontology";
import { sampleUnits, subdivisionNameOf } from "@/modules/catalog";
import { label } from "@/modules/company-config";
import { actionVisibility } from "@/modules/identity";
import { currentSession, databaseConfigured } from "@/modules/identity/server";
import { SAMPLE_COMPANY, buildSampleListings, type InventoryData } from "@/modules/listings";
import { QUERY_WORD } from "@/modules/listings/ui";
import { mySentLinks } from "@/modules/sharing/server";
import {
  SEND_COPY,
  SentGrid,
  buildSampleShareLinks,
  sentRows,
  sentStateFrom,
  type SentField,
} from "@/modules/sharing/ui";

import { inventorySource, sourceKind, standInRole } from "../inventory-source";

export const metadata: Metadata = { title: label("Sent") };

/** Headers of the six Sent columns, from the label table. */
const HEADERS: Record<SentField, string> = {
  "ShareLink.recipientName": label("RecipientName"),
  "ShareLink.listingCount": label("ListingCount"),
  "ShareLink.sentAt": label("SentAt"),
  "ShareLink.openCount": label("OpenCount"),
  "ShareLink.interestCount": label("InterestCount"),
  "ShareLink.lastOpenedAt": label("LastOpenedAt"),
};

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

const first = (value: string | string[] | undefined): string | undefined =>
  Array.isArray(value) ? value[0] : value;

/** The units each link carries, as «unit · building», looked up by listing id in the inventory the person reads. */
function unitsOf(
  includes: Readonly<Record<string, readonly string[]>>,
  data: InventoryData | null,
): Record<string, string[]> {
  const upiOf = new Map((data?.listingUnits ?? []).map((u) => [u.listingId, u.upi]));
  const unitOf = new Map((data?.units ?? []).map((u) => [u.upi, u]));
  return Object.fromEntries(
    Object.entries(includes).map(([linkId, ids]) => [
      linkId,
      ids.map((id) => {
        const u = unitOf.get(upiOf.get(id) ?? "");
        return [u?.unitNumber, u?.buildingName].filter(Boolean).join(" · ");
      }),
    ]),
  );
}

/**
 * Sent: the links a person sent to customers, on the same shared grid as Inventory. A real company reads the links the
 * row rules let the person read (row 16, AC-4, AC-8): a team lead every link of the company, the others their own; a
 * role without listShareLinks sees «not allowed». Where no database is configured, off production only, the sample
 * company's made-up links (row 6). «Gửi căn» leads to Inventory, where units are picked, and shows only to a role that
 * may send. Modules meet here by ids: listings give the listing ids, sharing gives the links.
 */
export default async function Page({ searchParams }: Props) {
  const query = await searchParams;
  const unitWord = label("Unit").toLocaleLowerCase("vi");
  const sendLabel = SEND_COPY.title(unitWord);
  const asked = sentStateFrom(first(query.state), process.env.NODE_ENV);
  const kind = sourceKind({
    database: databaseConfigured(),
    production: process.env.NODE_ENV === "production",
  });
  if (kind === "none") return <PageState kind="error" homeHref="/" />;

  let links: ShareLink[];
  let unitsByLink: Record<string, string[]>;
  let roles: readonly Role[] | null;
  let state = asked;
  const live = kind === "database";
  if (live) {
    const session = await currentSession();
    if (!session) redirect(loginHref("/sent"));
    const read = await mySentLinks();
    if (read.status === "denied") return <PageState kind="forbidden" homeHref="/" />;
    roles = session.roles;
    if (read.status === "error") {
      links = [];
      unitsByLink = {};
      state = "error";
    } else {
      const source = await inventorySource();
      links = read.links;
      unitsByLink = unitsOf(read.includes, source.kind === "ready" ? source.data : null);
    }
  } else {
    const units = sampleUnits().map((u) => ({ ...u, subdivisionName: subdivisionNameOf(u) }));
    const { listings } = buildSampleListings({ companyId: SAMPLE_COMPANY.id, units });
    const sample = buildSampleShareLinks({
      companyId: SAMPLE_COMPANY.id,
      listingIds: listings.map((l) => l.id),
    });
    links = sample.links;
    const listingById = new Map(listings.map((l) => [l.id, l]));
    unitsByLink = Object.fromEntries(
      [...sample.includes].map(([linkId, ids]) => [
        linkId,
        ids.map((id) => {
          const l = listingById.get(id);
          return [l?.unitNumber, l?.buildingName].filter(Boolean).join(" · ");
        }),
      ]),
    );
    // The sample company's stand-in role (?role=, as on Inventory); without one, nobody is kept from sending.
    const source = await inventorySource();
    const role = standInRole(source, first(query[QUERY_WORD.role]), process.env.NODE_ENV);
    roles = role ? [role] : null;
  }
  // Only a role that may send sees «Gửi căn» (AC-5): the company admin reads «not allowed» before this, others send.
  const canSend = roles === null || actionVisibility(roles, "createShareLink") !== "hide";
  // Where a send starts (row 16, lối C2, AC-8): units are picked on Inventory, where the person filters them. One button,
  // in the page head and, in full screen, on the grid's toolbar (row BH-7).
  const sendAction = canSend ? (
    <Button size="sm" nativeButton={false} render={<Link href="/inventory" />}>
      {sendLabel}
    </Button>
  ) : undefined;
  // The list fills from Inventory, not from here: the empty state says so with one link in its words (row NQ-C, AC-4).
  const emptyHint = canSend ? (
    <>
      {SEND_COPY.startsAt(unitWord)}{" "}
      <Link href="/inventory" className="font-medium text-foreground underline underline-offset-4">
        {label("Inventory")}
      </Link>
      .
    </>
  ) : undefined;
  return (
    <>
      <PageHeader title={label("Sent")} action={sendAction} />
      <SentGrid
        title={label("ShareLink")}
        headers={HEADERS}
        rows={sentRows(links)}
        state={state}
        emptyWhy="Bạn chưa gửi link nào cho khách."
        emptyHint={emptyHint}
        headAction={sendAction}
        unitsByLink={unitsByLink}
        unitsHeading={`${label("Unit")} trong link`}
        sampleSends={!live}
      />
    </>
  );
}
