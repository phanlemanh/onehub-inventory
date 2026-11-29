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
          aria-label="Đứng thay, hàng 15"
          role="img"
          className="aspect-video w-full bg-muted md:rounded-md"
        />
      </div>
    ),
    "record-net": ({ listing }: RecordPartProps) => (
      <p data-slot="record-net" className="text-sm">
        Đứng thay, hàng 19b · {listing.number}
      </p>
    ),
    "record-photo-manager": () => (
      <StandInSection slot="record-photo-manager" title="Đứng thay 15">
        Đứng thay — hàng 15
      </StandInSection>
    ),
    "record-owner": () => (
      <StandInSection slot="record-owner" title="Đứng thay 13">
        Đứng thay — hàng 13
      </StandInSection>
    ),
    "listing-history": () => (
      <StandInSection slot="listing-history" title="Đứng thay 3c">
        Đứng thay — hàng 3c
      </StandInSection>
    ),
    "record-quick-edit": () => <span data-slot="record-quick-edit" hidden />,
  },
  ready: () => ({
    key: "ready",
    label: "Đứng thay 15",
    permission: "activateListing",
    onSelect: noop,
  }),
  confirm: () => ({
    key: "confirm",
    label: "Đứng thay 3c",
    permission: "updateListing",
    onSelect: noop,
  }),
  more: () => [
    { key: "attach", label: "Đứng thay 12", permission: "updateListing", onSelect: noop },
  ],
};

/** Every slot empty: each part draws nothing and no slot asks for a button (E3 measures the frame with these). */
const EMPTY: RecordStandIns = {
  parts: {
    "record-photos": () => null,
    "record-net": () => null,
    "record-photo-manager": () => null,
    "record-owner": () => null,
    "listing-history": () => null,
    "record-quick-edit": () => null,
  },
  ready: () => null,
  confirm: () => null,
  more: () => [],
};

/** The break case of E3: every slot empty, but one empty slot draws a titled section; E3 must name it. */
const EMPTY_BROKEN: RecordStandIns = {
  ...EMPTY,
  parts: {
    ...EMPTY.parts,
    "record-photo-manager": () => (
      <StandInSection slot="record-photo-manager" title="Khe rỗng vẽ tiêu đề">
        {null}
      </StandInSection>
    ),
  },
};

/**
 * `khe`: absent, a stand-in in every slot; «rong», every slot empty (E3 of the template: the frame with every slot
 * empty matches its baseline, whatever rows have filled their slots); «rong-pha», E3's break case.
 */
export function RecordShowcase({ children, khe }: { children: ReactNode; khe?: string }) {
  const value = khe === "rong" ? EMPTY : khe === "rong-pha" ? EMPTY_BROKEN : STAND_INS;
  return <RecordStandInProvider value={value}>{children}</RecordStandInProvider>;
}
