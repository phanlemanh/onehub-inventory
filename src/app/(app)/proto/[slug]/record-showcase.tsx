"use client";
// Development showcase of the unit record template (VP10 slice 2, /proto/ho-so-can): the inventory screen as it is,
// with a stand-in in every slot of the record, so the browser checks and the evidence pictures see the record after
// rows 15, 19b, 3c, 12, 13 and 3d before those rows are built. Stand-ins live here only; the production build answers
// this route «not found», and no product file imports this one.
import type { ReactNode } from "react";

import { RecordField } from "@/components/candidate/record-field";
import {
  Autocomplete,
  AutocompleteCollection,
  AutocompleteContent,
  AutocompleteEmpty,
  AutocompleteGroup,
  AutocompleteGroupLabel,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteList,
} from "@/components/reui/autocomplete";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { label } from "@/modules/company-config";
import {
  RECORD_COPY,
  RecordStandInProvider,
  type DraftPartProps,
  type RecordPartProps,
  type RecordStandIns,
} from "@/modules/listings/ui";

const noop = () => {};

/** Sample unit codes the stand-in suggests (row 12 reads the shared catalog instead). */
const SAMPLE_UNITS = [
  "S1.05-1260",
  "S1.05-1206",
  "S1.05-1602",
  "S1.02-0905",
  "S1.03-1101",
  "S2.01-0712",
];
const SUGGESTIONS = [{ value: label("IsThisTheUnit"), items: SAMPLE_UNITS }];

/** The unit code input of the draft, on the store's one suggestion block (T5, Hỏi-1: ReUI Autocomplete). */
function DraftUnitStandIn({ labels }: DraftPartProps) {
  const code = RECORD_COPY.unitCode(labels.unit);
  return (
    <div data-stand-in="draft-unit" className="flex flex-col gap-2">
      <RecordField label={code} mode="draft" field="Listing.unitNumber" htmlFor="draft-unit-code">
        <Autocomplete items={SUGGESTIONS}>
          <AutocompleteInput id="draft-unit-code" placeholder="S1.05-1260" />
          <AutocompleteContent>
            <AutocompleteEmpty>Đứng thay — hàng 12</AutocompleteEmpty>
            <AutocompleteList>
              {(group: (typeof SUGGESTIONS)[number]) => (
                <AutocompleteGroup key={group.value} items={group.items}>
                  <AutocompleteGroupLabel>{group.value}</AutocompleteGroupLabel>
                  <AutocompleteCollection>
                    {(unit: string) => (
                      <AutocompleteItem key={unit} value={unit}>
                        {unit}
                      </AutocompleteItem>
                    )}
                  </AutocompleteCollection>
                </AutocompleteGroup>
              )}
            </AutocompleteList>
          </AutocompleteContent>
        </Autocomplete>
      </RecordField>
      <RecordField label={labels.building} mode="draft" field="Listing.buildingName" readOnly>
        —
      </RecordField>
    </div>
  );
}

/** The open listing's rows of the draft: its list agent (the person adding it) and the asking price. */
function DraftOfferStandIn({ labels }: DraftPartProps) {
  return (
    <div data-stand-in="draft-offer" className="flex flex-col gap-2">
      <RecordField label={label("ListAgent")} mode="draft" field="Listing.listAgent" readOnly>
        [Tên] 01
      </RecordField>
      <RecordField
        label={labels.listPrice}
        mode="draft"
        field="Listing.listPrice"
        htmlFor="draft-list-price"
      >
        <Input id="draft-list-price" inputMode="decimal" placeholder="4,65 tỷ" />
      </RecordField>
      <RecordField
        label={labels.parts.legalStatus}
        mode="draft"
        field="Listing.legalStatus"
        htmlFor="draft-legal-status"
        optional
      >
        <Input id="draft-legal-status" />
      </RecordField>
    </div>
  );
}

/** Taking back the unit's last listing (row 12), as one link in the listings part. */
function RecordReuseStandIn() {
  return (
    <div data-stand-in="record-reuse">
      <Button variant="link" size="sm" onClick={noop}>
        Lấy lại thông tin lần chào trước
      </Button>
    </div>
  );
}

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
  // VP10-4: the four draft slots of a new record, so the add-unit button opens a full draft here before row 12 is built.
  draftParts: {
    "draft-unit": DraftUnitStandIn,
    "draft-offer": DraftOfferStandIn,
    "record-reuse": RecordReuseStandIn,
  },
  draftSave: () => ({
    key: "save",
    label: label("SaveListing"),
    permission: "createListing",
    onSelect: noop,
  }),
};

export function RecordShowcase({ children }: { children: ReactNode }) {
  return <RecordStandInProvider value={STAND_INS}>{children}</RecordStandInProvider>;
}
