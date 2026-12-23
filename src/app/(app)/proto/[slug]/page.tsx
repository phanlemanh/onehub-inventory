import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { PageHeader } from "@/components/templates/page-header";
import { PageState } from "@/components/templates/page-state";

import { BangQuyenShowcase } from "./bang-quyen-va-nhat-ky";
import { BehaviorShowcase } from "./behavior-showcase";
import { ContactsShowcase } from "./contacts-showcase";
import { BrokenOnClient, FrameShowcase } from "./frame-showcase";
import InventoryPage from "../../inventory/page";

import { GridShowcase } from "./grid-showcase";
import { NapTepChonTepRoShowcase } from "./nap-tep-chon-tep-ro";
import { RecordShowcase } from "./record-showcase";
import { ThemCanTheoViTriShowcase } from "./them-can-theo-vi-tri";
import { wayOf } from "./them-can-theo-vi-tri-data";

const FRAME_SLUG = "khung-va-giao-dien";
const GRID_SLUG = "luoi-va-o-theo-kieu";
const BEHAVIOR_SLUG = "hanh-vi-trong-luoi-khung";
/** The unit record template with a stand-in in every slot (VP10 slice 2, design/patterns/ho-so-can.md). */
const RECORD_SLUG = "ho-so-can";
/** The Contacts screen of row 13a on the sample company, for its scope gate (_acceptance/lien-he-tren-luoi). */
const CONTACTS_SLUG = "lien-he-tren-luoi";
/** The permission table and admin log of row 19a, three options each, for its scope gate (_acceptance/bang-quyen-va-nhat-ky). */
const PERMISSIONS_SLUG = "bang-quyen-va-nhat-ky";
/** The import screen of row NT-P for its browser test and picture check (_acceptance/nap-tep-chon-tep-ro). */
const NAP_TEP_SLUG = "nap-tep-chon-tep-ro";
const SLOW_MS = 4000;

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: (await params).slug };
}

/** Development-only clickable prototype, opened by the kit's design pass as /proto/<slug>. */
export default async function ProtoPage({ params, searchParams }: Props) {
  if (process.env.NODE_ENV === "production") notFound();
  const { slug } = await params;
  const { state, columns, permission } = await searchParams;
  if (slug === CONTACTS_SLUG) return <ContactsShowcase searchParams={searchParams} />;
  if (slug === PERMISSIONS_SLUG) return <BangQuyenShowcase searchParams={searchParams} />;
  if (slug === NAP_TEP_SLUG) {
    return (
      <>
        <PageHeader title="Bản mẫu bước Chọn tệp" />
        <NapTepChonTepRoShowcase />
      </>
    );
  }
  if (slug === RECORD_SLUG) {
    const { khe } = (await searchParams) as { khe?: string };
    return (
      <RecordShowcase khe={khe}>
        <InventoryPage searchParams={searchParams} />
      </RecordShowcase>
    );
  }
  if (slug === "them-can-theo-vi-tri")
    return (
      <ThemCanTheoViTriShowcase way={wayOf((await searchParams)["loi"])}>
        <InventoryPage searchParams={searchParams} />
      </ThemCanTheoViTriShowcase>
    );
  if (slug === BEHAVIOR_SLUG) {
    return (
      <>
        <PageHeader title="Bản mẫu hành vi" />
        <BehaviorShowcase
          state={typeof state === "string" ? state : undefined}
          denied={permission === "denied"}
        />
      </>
    );
  }
  if (slug === GRID_SLUG) {
    return (
      <>
        <PageHeader title="Bản mẫu Lưới" />
        <GridShowcase
          state={typeof state === "string" ? state : undefined}
          few={columns === "few"}
        />
      </>
    );
  }
  if (slug === "them-can-tren-luoi")
    return (await import("./them-can-tren-luoi")).proto(searchParams);
  if (slug !== FRAME_SLUG) return <PageHeader title={slug} />;

  if (state === "slow") await new Promise((resolve) => setTimeout(resolve, SLOW_MS));
  if (state === "session-expired") {
    return <PageState kind="session-expired" returnTo={`/proto/${slug}?state=session-expired`} />;
  }
  return (
    <>
      {state === "error" ? <BrokenOnClient /> : null}
      <PageHeader title="Bản mẫu khung" />
      <FrameShowcase slug={slug} />
    </>
  );
}
