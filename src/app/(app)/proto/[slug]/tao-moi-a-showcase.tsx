"use client";

// Way A of the shared «Tạo mới» frame, drawn by the proposed field rules T1–T10 (advisory session 29/11, supervisor's
// order G-2911-109), for the owner to approve. The draft is a state of the unit record: the region's record panel, the
// record's own summary and label column (96 px, 112 px from 768 px), one button at the foot. The read record beside it
// is the module's real ListingRecordFull for the same unit. ?luc=doc|nhap|goi-y|lan-truoc|loi|dong, ?role=lead,
// ?khoi=autocomplete|combobox. The panel has no draft state yet: this prototype hides the walking buttons of its head
// and adds the DraftBadge tag; the summary markup is copied from listing-record-full.tsx (it is not exported).
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

import { typedColumn } from "@/components/candidate/column-kind";
import { DataRegion, type GridRow } from "@/components/candidate/data-region";
import { TypedCell } from "@/components/candidate/typed-cell";
import { useChange } from "@/components/candidate/use-change";
import { Badge } from "@/components/reui/badge";
import { PageHeader } from "@/components/templates/page-header";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { FieldDescription, FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { sampleUnits, subdivisionNameOf } from "@/modules/catalog";
import { label } from "@/modules/company-config";
import { ListingRecordFull, type RecordLabels } from "@/modules/listings/ui";

import { AutocompleteCodeField, ComboboxCodeField } from "./them-can-candidates";
import { COPY, UNITS, nearby, search, type Found } from "./them-can-showcase";

const CODE = "S1.05-1206";
const PRICE = "4,65 tỷ";
const PRICE_VND = 4_650_000_000;
const RELISTED = UNITS[5]!;
const AGENTS = ["[Tên] 01", "[Tên] 02", "[Tên] 03"];
const lower = (s: string) => s.toLocaleLowerCase("vi");
const area = (n: number) => `${n.toLocaleString("vi-VN")} m²`;
const W = {
  newUnit: `${label("Unit")} mới`,
  draft: label("DraftBadge"),
  add: `Thêm ${lower(label("Unit"))}`,
  code: `Mã ${lower(label("Unit"))}`,
  self: "Bạn",
  selfWhy: `${label("ListAgent")} tạo ${lower(label("Unit"))} cho chính mình.`,
  priceOptional: `${label("OptionalField")}.`,
  priceError: (t: string) => `Chưa hiểu «${t}» — gõ như 4,65 tỷ hoặc 950 triệu`,
  reuse: "Lấy lại thông tin lần chào trước",
  earlier: `Lần 1 · ${label("StatusClosed")} · 03/2026 · 3,9 tỷ`,
  dropVerb: label("DiscardDraft"),
  dropWhat: `${CODE} và giá ${PRICE} đã gõ sẽ mất; chưa có gì được lưu.`,
  dropDone: "Đã bỏ bản nháp.",
};

const LABELS: RecordLabels = {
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
  propertyTypeValues: { Condominium: label("SubTypeCondominium") },
};

const NEW_ID = "can-moi";
const CATALOG = new Map(sampleUnits().map((u) => [u.upi, u]));
const EMPTY = "—";
const TYPE: Record<string, string> = { Condominium: label("SubTypeCondominium") };
/** «dự án · loại hình» of a unit: the line under the status, as the read record writes it (behaviors.md). */
function placeOf(key: string | undefined): string {
  const u = key ? CATALOG.get(key) : undefined;
  if (!u) return "";
  return [subdivisionNameOf(u), TYPE[u.propertySubType]].filter(Boolean).join(" · ");
}
/** The unit's read rows, the read record's unit section: kind, area, floor, direction, tower, project, property type. */
function unitRows(key: string): { label: string; value: string }[] {
  const u = CATALOG.get(key)!;
  return [
    { label: label("UnitKind"), value: EMPTY },
    { label: label("LivingArea"), value: u.livingArea ? area(u.livingArea) : EMPTY },
    { label: label("UnitFloorLocation"), value: u.floor ?? EMPTY },
    { label: label("DirectionFaces"), value: u.directionFaces ?? EMPTY },
    { label: label("Building"), value: u.buildingName },
    { label: label("Subdivision"), value: subdivisionNameOf(u) ?? EMPTY },
    { label: label("PropertySubType"), value: TYPE[u.propertySubType] ?? EMPTY },
  ];
}

function unitOf(code: string): Found | undefined {
  const hit = search(code);
  return hit.length === 1 ? hit[0] : undefined;
}

function rowsWith(added: boolean): GridRow[] {
  const base = UNITS.slice(0, 24)
    .filter((u) => u.code !== CODE)
    .map((u, i) => ({
      id: u.key,
      "Listing.unitNumber": u.code,
      "Listing.standardStatus": i % 3 === 0 ? "Active" : "Incomplete",
      "Listing.listPrice": 2_400_000_000 + ((i * 173_000_000) % 4_000_000_000),
      "Unit.livingArea": u.area,
      "Listing.buildingName": u.building,
    }));
  if (!added) return base;
  const u = unitOf(CODE)!;
  return [
    {
      id: NEW_ID,
      "Listing.unitNumber": u.code,
      "Listing.standardStatus": "Incomplete",
      "Listing.listPrice": PRICE_VND,
      "Unit.livingArea": u.area,
      "Listing.buildingName": u.building,
    },
    ...base,
  ];
}

const COLUMNS = [
  typedColumn({ field: "Listing.unitNumber", header: label("Unit") }),
  typedColumn({ field: "Listing.standardStatus", header: label("StandardStatus") }),
  typedColumn({ field: "Listing.listPrice", header: label("ListPrice") }),
  typedColumn({ field: "Unit.livingArea", header: label("LivingArea") }),
  typedColumn({ field: "Listing.buildingName", header: label("Building") }),
];

/** One label-and-field row, in the read record's own label column (T1, T9: 96 px, 112 px from 768 px). */
function Row({ id, name, children }: { id: string; name: string; children: ReactNode }) {
  return (
    <div className="flex gap-4 text-sm">
      <label htmlFor={id} className="w-24 shrink-0 pt-2 text-muted-foreground md:w-28">
        {name}
      </label>
      <div className="flex min-w-0 flex-1 flex-col gap-1">{children}</div>
    </div>
  );
}

/** A section of the record: its head as in listing-record-full.tsx (copied, not exported). */
function Part({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section aria-label={title} className="flex flex-col gap-2 border-t pt-4">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
          {title}
        </h3>
      </div>
      <div className="flex flex-col gap-3">{children}</div>
    </section>
  );
}

/** The record's summary, filled as the code is typed (markup of record-summary in listing-record-full.tsx). */
function Summary({ unit, price }: { unit: Found | undefined; price: number | null }) {
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center justify-between gap-3">
        <TypedCell kind="status" value="Incomplete" />
        <span className="shrink-0 text-lg font-semibold tabular-nums">
          <TypedCell kind="money" value={price} />
        </span>
      </div>
      {unit ? <p className="text-sm text-muted-foreground">{placeOf(unit.key)}</p> : null}
    </div>
  );
}

/**
 * The panel has no draft state: in this prototype only, hide its walking buttons (all but «Đóng») and tag its title
 * DraftBadge. The real state belongs to the standardising slice of «Tạo mới».
 */
function DraftHead() {
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  useEffect(() => {
    // The phone's panel opens in a portal after mounting: look for its head until it is there.
    let undo: (() => void) | null = null;
    const find = setInterval(() => {
      const head = document.querySelector<HTMLElement>("[data-slot=record-panel-header]");
      const title = head?.firstElementChild as HTMLElement | null;
      if (!head || !title) return;
      clearInterval(find);
      const hidden = [...head.querySelectorAll<HTMLElement>("button")].filter(
        (el) => el.getAttribute("aria-label") !== "Đóng",
      );
      for (const el of hidden) el.hidden = true;
      const span = document.createElement("span");
      title.append(" ", span);
      setSlot(span);
      undo = () => {
        span.remove();
        for (const el of hidden) el.hidden = false;
      };
    }, 50);
    return () => {
      clearInterval(find);
      undo?.();
    };
  }, []);
  return slot ? createPortal(<Badge variant="secondary">{W.draft}</Badge>, slot) : null;
}

export function TaoMoiAShowcase({
  luc = "nhap",
  lead,
  khoi = "autocomplete",
}: {
  luc?: string;
  lead: boolean;
  khoi?: string;
}) {
  const saved = luc === "doc";
  const preset = luc === "goi-y" ? "S1.05-1260" : luc === "lan-truoc" ? RELISTED.code : CODE;
  const [code, setCode] = useState(preset);
  const [picked, setPicked] = useState<string | null>(null);
  const [price, setPrice] = useState(
    luc === "loi" ? "4ty65" : luc === "lan-truoc" ? "3,9 tỷ" : luc === "goi-y" ? "" : PRICE,
  );
  const [agent, setAgent] = useState<string | null>(lead ? AGENTS[0]! : null);
  const [reuse, setReuse] = useState(true);
  const [openId, setOpenId] = useState<string | null>(saved ? NEW_ID : null);
  const { run, dialog } = useChange();
  useEffect(() => {
    if (luc !== "dong") return;
    const t = setTimeout(
      () =>
        void run({
          verb: W.dropVerb,
          what: W.dropWhat,
          done: W.dropDone,
          reversible: false,
          apply: async () => {},
        }),
      400,
    );
    return () => clearTimeout(t);
  }, [luc, run]);
  const rows = useMemo(() => rowsWith(saved), [saved]);
  const exact = useMemo(() => search(code), [code]);
  const near = exact.length === 0 ? nearby(code) : [];
  const units = exact.length > 0 ? exact : near;
  const unit = units.find((u) => u.key === picked) ?? (exact.length === 1 ? exact[0] : undefined);
  const priceVnd = luc === "loi" || !price ? null : luc === "lan-truoc" ? 3_900_000_000 : PRICE_VND;
  const Field = khoi === "combobox" ? ComboboxCodeField : AutocompleteCodeField;

  const draft = (
    <div className="flex flex-col gap-4">
      <Summary unit={unit} price={priceVnd} />
      <Part title={label("Unit")}>
        <Row id="tao-moi-ma" name={W.code}>
          <Field
            id="tao-moi-ma"
            code={code}
            onCode={(v) => {
              setCode(v);
              setPicked(null);
            }}
            units={units}
            heading={near.length > 0 ? COPY.near : undefined}
            empty={COPY.none(code.trim())}
            placeholder={COPY.hint}
            chosen={unit?.key ?? null}
            onPick={setPicked}
            line={(u) => (
              <span className="flex w-full items-baseline justify-between gap-3">
                <span className="font-medium whitespace-nowrap">{u.code}</span>
                <span className="text-xs text-muted-foreground">
                  {`${label("Building")} ${u.building} · ${label("UnitFloorLocation")} ${u.floor} · ${area(u.area)}`}
                </span>
              </span>
            )}
            open={luc === "goi-y"}
          />
        </Row>
        {unit ? (
          <dl className="flex flex-col gap-2 text-sm">
            {unitRows(unit.key).map((row) => (
              <div key={row.label} className="flex gap-4">
                <dt className="w-24 shrink-0 text-muted-foreground md:w-28">{row.label}</dt>
                <dd className="min-w-0 flex-1">{row.value}</dd>
              </div>
            ))}
          </dl>
        ) : null}
      </Part>
      <Part title={label("CurrentListing")}>
        <Row id="tao-moi-nguoi" name={label("ListAgent")}>
          {lead ? (
            <Select
              value={agent}
              onValueChange={(v) => setAgent(v ? String(v) : null)}
              items={AGENTS.map((a) => ({ value: a, label: a }))}
            >
              <SelectTrigger id="tao-moi-nguoi">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {AGENTS.map((a) => (
                  <SelectItem key={a} value={a}>
                    {a}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          ) : (
            <>
              <p id="tao-moi-nguoi" className="pt-2">
                {W.self}
              </p>
              <FieldDescription>{W.selfWhy}</FieldDescription>
            </>
          )}
        </Row>
        <Row id="tao-moi-gia" name={label("ListPrice")}>
          <Input
            id="tao-moi-gia"
            value={price}
            inputMode="decimal"
            aria-invalid={luc === "loi" || undefined}
            onChange={(e) => setPrice(e.target.value)}
          />
          {luc === "loi" ? (
            <FieldError>{W.priceError(price)}</FieldError>
          ) : (
            <FieldDescription>{W.priceOptional}</FieldDescription>
          )}
        </Row>
      </Part>
      {luc === "lan-truoc" ? (
        <Part title={label("ListingsOfUnit")}>
          <p className="text-sm">{W.earlier}</p>
          <div className="flex items-start gap-2">
            <Checkbox
              id="tao-moi-lay-lai"
              checked={reuse}
              onCheckedChange={(v) => setReuse(v === true)}
            />
            <label htmlFor="tao-moi-lay-lai" className="text-sm">
              {W.reuse}
            </label>
          </div>
        </Part>
      ) : null}
    </div>
  );

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={label("Inventory")} action={<Button>{W.add}</Button>} />
      <DataRegion
        title={label("Inventory")}
        columns={COLUMNS}
        rows={rows}
        record={{
          // The draft goes through the region's own record slot (decision record-panel), opened on the first row
          // while nothing is saved: this prototype has no draft row to open.
          render: () =>
            saved
              ? {
                  title: `${CODE} · ${unitOf(CODE)!.building}`,
                  body: (
                    <ListingRecordFull
                      view={{
                        id: NEW_ID,
                        unitNumber: CODE,
                        place: "",
                        status: "Incomplete",
                        price: PRICE_VND,
                        fields: [],
                        facts: [],
                      }}
                      data={{
                        unit: {
                          unitNumber: CODE,
                          bedroomsTotal: CATALOG.get(unitOf(CODE)!.key)!.bedroomsTotal ?? null,
                          livingArea: unitOf(CODE)!.area,
                          floor: unitOf(CODE)!.floor,
                          directionFaces: CATALOG.get(unitOf(CODE)!.key)!.directionFaces ?? null,
                          buildingName: unitOf(CODE)!.building,
                          subdivisionName:
                            subdivisionNameOf(CATALOG.get(unitOf(CODE)!.key)!) ?? null,
                          propertySubType: "Condominium",
                        },
                        listings: [
                          {
                            id: NEW_ID,
                            number: 1,
                            standardStatus: "Incomplete",
                            listPrice: PRICE_VND,
                            createdOn: "29/11/2026",
                            confirmedDays: null,
                          },
                        ],
                      }}
                      labels={LABELS}
                    />
                  ),
                }
              : {
                  title: W.newUnit,
                  body: draft,
                  footer: (
                    <div className="border-t p-4">
                      <Button className="w-full" disabled={!unit}>
                        {W.add}
                      </Button>
                    </div>
                  ),
                },
          address: saved
            ? { openId, navigate: setOpenId }
            : { openId: rows[0]?.id ?? null, navigate: () => {} },
        }}
      />
      {saved ? null : <DraftHead />}
      {dialog}
    </div>
  );
}
