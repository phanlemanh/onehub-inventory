import type { Metadata } from "next";

import Link from "next/link";

import { PageHeader } from "@/components/templates/page-header";
import { Button } from "@/components/ui/button";
import { sampleUnits, subdivisionNameOf } from "@/modules/catalog";
import { label } from "@/modules/company-config";
import { SAMPLE_COMPANY, buildSampleListings } from "@/modules/listings";
import {
  SEND_COPY,
  SentGrid,
  buildSampleShareLinks,
  sentRows,
  sentStateFrom,
  type SentField,
} from "@/modules/sharing/ui";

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

/**
 * Sent, read-only: the sample company's sent links (made up — sending is roadmap row 16, real opens row 18) on the
 * same shared grid as Inventory. Modules meet here by ids: listings give the listing ids, sharing builds the links.
 */
export default async function Page({ searchParams }: Props) {
  const { state, copied } = await searchParams;
  const unitWord = label("Unit").toLocaleLowerCase("vi");
  const sendLabel = SEND_COPY.title(unitWord);
  const units = sampleUnits().map((u) => ({ ...u, subdivisionName: subdivisionNameOf(u) }));
  const { listings } = buildSampleListings({ companyId: SAMPLE_COMPANY.id, units });
  const { links, includes } = buildSampleShareLinks({
    companyId: SAMPLE_COMPANY.id,
    listingIds: listings.map((l) => l.id),
  });
  const listingById = new Map(listings.map((l) => [l.id, l]));
  const unitsByLink = Object.fromEntries(
    [...includes].map(([linkId, ids]) => [
      linkId,
      ids.map((id) => {
        const l = listingById.get(id);
        return [l?.unitNumber, l?.buildingName].filter(Boolean).join(" · ");
      }),
    ]),
  );
  return (
    <>
      <PageHeader
        title={label("Sent")}
        action={
          // Where a send starts (row 16, lối C2, AC-8): units are picked on Inventory, where the person filters them.
          <Button nativeButton={false} render={<Link href="/inventory" />}>
            {sendLabel}
          </Button>
        }
      />
      <SentGrid
        title={label("ShareLink")}
        headers={HEADERS}
        rows={sentRows(links)}
        state={sentStateFrom(typeof state === "string" ? state : undefined, process.env.NODE_ENV)}
        emptyWhy="Bạn chưa gửi link nào cho khách."
        emptyActionLabel={sendLabel}
        emptyActionHref="/inventory"
        unitsByLink={unitsByLink}
        unitsHeading={`${label("Unit")} trong link`}
        sampleSends
        notice={copied === "1" ? SEND_COPY.copied : undefined}
      />
    </>
  );
}
