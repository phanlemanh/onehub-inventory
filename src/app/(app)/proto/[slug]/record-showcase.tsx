"use client";
// Development showcase of the unit record template (VP10 slice 2, /proto/ho-so-can): the inventory screen as it is,
// with a stand-in in every slot of the record, so the browser checks and the evidence pictures see the record after
// rows 19b, 3c, 12, 13 and 3d before those rows are built (row 15 fills its own slots: photos and the ready line). Stand-ins live here only; the production build answers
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
  type RecordTrial,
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
    "record-net": ({ listing }: RecordPartProps) => (
      <p data-slot="record-net" className="text-sm">
        Đứng thay, hàng 19b · {listing.number}
      </p>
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
    "record-net": () => (
      <StandInSection slot="record-net" title="Khe rỗng vẽ tiêu đề">
        {null}
      </StandInSection>
    ),
  },
};

/**
 * The changes the reference questions of design/references/ho-so-can.json put to the owner, one per `thu`: the owner
 * clicks the record with the change before choosing (spec 0036 of design-assembly). Removed once the owner answers.
 */
const TRIALS: Readonly<Record<string, RecordTrial>> = {
  "so-chinh-canh-gia": { keyFacts: true },
  "phan-gap-duoc": { foldable: true },
};

/**
 * `khe`: absent, a stand-in in every slot; «rong», every slot empty (E3 of the template: the frame with every slot
 * empty matches its baseline, whatever rows have filled their slots); «rong-pha», E3's break case. `thu`: one trial of
 * `TRIALS`, on top of the stand-ins.
 */
export function RecordShowcase({
  children,
  khe,
  thu,
}: {
  children: ReactNode;
  khe?: string;
  thu?: string;
}) {
  const slots = khe === "rong" ? EMPTY : khe === "rong-pha" ? EMPTY_BROKEN : STAND_INS;
  const trial = thu === undefined ? undefined : TRIALS[thu];
  const value = trial === undefined ? slots : { ...slots, trial };
  return <RecordStandInProvider value={value}>{children}</RecordStandInProvider>;
}
