"use client";
// Development showcase of the unit record template (VP10 slice 2, /proto/ho-so-can): the inventory screen as it is,
// with a stand-in in every slot of the record, so the browser checks and the evidence pictures see the record after
// rows 15, 19b, 3c, 12, 13 and 3d before those rows are built. Stand-ins live here only; the production build answers
// this route «not found», and no product file imports this one.
import type { ReactNode } from "react";

import {
  RecordStandInProvider,
  type RecordPartProps,
  type RecordStandIns,
} from "@/modules/listings/ui";

const noop = () => {};

function StandInSection({
  slot,
  title,
  children,
}: {
  slot: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section data-slot={slot} aria-label={title} className="flex flex-col gap-2 border-t pt-4">
      <h3 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">{title}</h3>
      <div className="text-sm text-muted-foreground">{children}</div>
    </section>
  );
}

const STAND_INS: RecordStandIns = {
  parts: {
    "record-photos": () => (
      <div data-stand-in="photos" className="flex flex-col gap-1.5">
        <div
          aria-label="Ảnh bìa (đứng thay)"
          role="img"
          className="aspect-video w-full bg-muted md:rounded-md"
        />
      </div>
    ),
    "record-net": ({ listing }: RecordPartProps) => (
      <p data-slot="record-net" className="text-sm">
        Về tay (đứng thay, hàng 19b) · {listing.number}
      </p>
    ),
    "record-photo-manager": () => (
      <StandInSection slot="record-photo-manager" title="Hình ảnh">
        Đứng thay — hàng 15
      </StandInSection>
    ),
    "record-owner": () => (
      <StandInSection slot="record-owner" title="Chủ nhà">
        Đứng thay — hàng 13
      </StandInSection>
    ),
    "listing-history": () => (
      <StandInSection slot="listing-history" title="Lịch sử">
        Đứng thay — hàng 3c
      </StandInSection>
    ),
    "record-quick-edit": () => <span data-slot="record-quick-edit" hidden />,
  },
  ready: () => ({
    key: "ready",
    label: "Sẵn sàng bán",
    permission: "activateListing",
    onSelect: noop,
  }),
  confirm: () => ({
    key: "confirm",
    label: "Đã xác nhận với chủ nhà",
    permission: "updateListing",
    onSelect: noop,
  }),
  more: () => [
    { key: "attach", label: "Gắn sang căn khác", permission: "updateListing", onSelect: noop },
  ],
};

export function RecordShowcase({ children }: { children: ReactNode }) {
  return <RecordStandInProvider value={STAND_INS}>{children}</RecordStandInProvider>;
}
