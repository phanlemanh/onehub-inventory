"use client";

// Clickable prototype of slice VP10-4 (khuon-tao-moi-va-luat-truong) for its scope gate: the draft of a new unit in the
// inventory's record panel, drawn by the field rules T1–T10 the owner accepted (29/11), with the unit-code field built
// on one of two ReUI candidates (?khoi=autocomplete|combobox), at the same moment (?luc=go: «S1.05-12» typed, several
// codes match; ?luc=gan-dung: «S1.05-1260» typed, no code matches, the near group). Sample catalog, no server. The
// panel has no draft state yet — that is this slice's work — so the prototype hides the head's walking buttons and tags
// the title «Bản nháp», as row 12's way-A prototype did.
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

import { typedColumn } from "@/components/candidate/column-kind";
import { DataRegion, type GridRow } from "@/components/candidate/data-region";
import { TypedCell } from "@/components/candidate/typed-cell";
import { Badge } from "@/components/reui/badge";
import { PageHeader } from "@/components/templates/page-header";
import { Button } from "@/components/ui/button";
import { FieldDescription } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { sampleUnits, subdivisionNameOf, unitCode } from "@/modules/catalog";
import { label } from "@/modules/company-config";

import {
  AutocompleteUnitField,
  ComboboxUnitField,
  type UnitOption,
} from "./tao-moi-khuon-candidates";

const lower = (s: string) => s.toLocaleLowerCase("vi");
const area = (n: number) => `${n.toLocaleString("vi-VN")} m²`;
const TYPE: Record<string, string> = { Condominium: label("SubTypeCondominium") };
const CATALOG = sampleUnits();
const UNITS: UnitOption[] = CATALOG.map((u) => ({
  key: u.upi,
  code: unitCode(u),
  building: u.buildingName,
  floor: u.floor ?? "",
  area: u.livingArea ?? 0,
}));
const BY_KEY = new Map(CATALOG.map((u) => [u.upi, u]));

const W = {
  newUnit: `${label("Unit")} mới`,
  draft: "Bản nháp",
  add: `Thêm ${lower(label("Unit"))}`,
  code: `Mã ${lower(label("Unit"))}`,
  hint: `Gõ mã ${lower(label("Unit"))}, ví dụ S1.05-1206`,
  self: "Bạn",
  selfWhy: `${label("ListAgent")} tạo ${lower(label("Unit"))} cho chính mình.`,
  optional: "Không bắt buộc.",
  near: `Có phải ${lower(label("Unit"))} này?`,
  none: (code: string) => `Không có ${lower(label("Unit"))} ${code} trong danh mục.`,
};

/** Codes that start with what was typed. */
function startingWith(typed: string): UnitOption[] {
  const want = typed.trim().toUpperCase();
  if (!want) return [];
  return UNITS.filter((u) => u.code.toUpperCase().startsWith(want)).slice(0, 6);
}
/** Codes one keystroke away from what was typed, dashes and dots aside. */
const norm = (s: string) => s.toUpperCase().replace(/[\s.\-_]/g, "");
function oneEdit(a: string, b: string): boolean {
  if (a === b || Math.abs(a.length - b.length) > 1) return false;
  if (a.length === b.length) {
    const diff = [...a].flatMap((ch, i) => (ch === b[i] ? [] : [i]));
    if (diff.length === 1) return true;
    const [i, j] = diff;
    return diff.length === 2 && j === i! + 1 && a[i!] === b[j] && a[j] === b[i!];
  }
  const [long, short] = a.length > b.length ? [a, b] : [b, a];
  for (let i = 0; i < long.length; i++)
    if (long.slice(0, i) + long.slice(i + 1) === short) return true;
  return false;
}
function nearby(typed: string): UnitOption[] {
  const want = norm(typed.trim());
  if (!want) return [];
  return UNITS.filter((u) => oneEdit(norm(u.code), want)).slice(0, 5);
}

const ROWS: GridRow[] = UNITS.slice(0, 24).map((u, i) => ({
  id: u.key,
  "Listing.unitNumber": u.code,
  "Listing.standardStatus": i % 3 === 0 ? "Active" : "Incomplete",
  "Listing.listPrice": 2_400_000_000 + ((i * 173_000_000) % 4_000_000_000),
  "Unit.livingArea": u.area,
  "Listing.buildingName": u.building,
}));
const COLUMNS = [
  typedColumn({ field: "Listing.unitNumber", header: label("Unit") }),
  typedColumn({ field: "Listing.standardStatus", header: label("StandardStatus") }),
  typedColumn({ field: "Listing.listPrice", header: label("ListPrice") }),
  typedColumn({ field: "Unit.livingArea", header: label("LivingArea") }),
  typedColumn({ field: "Listing.buildingName", header: label("Building") }),
];

/** One label-and-field row in the read record's label column (T1, T9: 96 px, 112 px from 768 px). */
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

function Part({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section aria-label={title} className="flex flex-col gap-2 border-t pt-4">
      <h3 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">{title}</h3>
      <div className="flex flex-col gap-3">{children}</div>
    </section>
  );
}

/** The panel has no draft state yet: hide its walking buttons (all but «Đóng») and tag its title «Bản nháp». */
function DraftHead() {
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  useEffect(() => {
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

export function TaoMoiKhuonShowcase({ khoi, luc }: { khoi?: string; luc?: string }) {
  const [code, setCode] = useState(luc === "gan-dung" ? "S1.05-1260" : "S1.05-12");
  const [picked, setPicked] = useState<string | null>(null);
  const [price, setPrice] = useState("");
  const starting = useMemo(() => startingWith(code), [code]);
  const near = starting.length === 0 ? nearby(code) : [];
  const options = starting.length > 0 ? starting : near;
  const unit = picked ? UNITS.find((u) => u.key === picked) : undefined;
  const catalogUnit = unit ? BY_KEY.get(unit.key) : undefined;
  const Field = khoi === "combobox" ? ComboboxUnitField : AutocompleteUnitField;

  const draft = (
    <div className="flex flex-col gap-4">
      <div data-slot="record-summary" className="flex flex-col gap-1">
        <div className="flex items-center justify-between gap-3">
          <TypedCell kind="status" value="Incomplete" />
          <span className="shrink-0 text-lg font-semibold tabular-nums">
            <TypedCell kind="money" value={null} />
          </span>
        </div>
        {catalogUnit ? (
          <p className="text-sm text-muted-foreground">
            {[subdivisionNameOf(catalogUnit), TYPE[catalogUnit.propertySubType]]
              .filter(Boolean)
              .join(" · ")}
          </p>
        ) : null}
      </div>
      <Part title={label("Unit")}>
        <Row id="tao-moi-ma" name={W.code}>
          <Field
            id="tao-moi-ma"
            code={code}
            onCode={(v) => {
              setCode(v);
              setPicked(null);
            }}
            options={options}
            heading={near.length > 0 ? W.near : undefined}
            empty={W.none(code.trim())}
            placeholder={W.hint}
            chosen={picked}
            onPick={setPicked}
            line={(u) => (
              <span className="flex w-full items-baseline justify-between gap-3">
                <span className="font-medium whitespace-nowrap">{u.code}</span>
                <span className="text-xs text-muted-foreground">
                  {`${label("Building")} ${u.building} · ${label("UnitFloorLocation")} ${u.floor} · ${area(u.area)}`}
                </span>
              </span>
            )}
          />
        </Row>
      </Part>
      <Part title={label("CurrentListing")}>
        <Row id="tao-moi-nguoi" name={label("ListAgent")}>
          <p id="tao-moi-nguoi" className="pt-2">
            {W.self}
          </p>
          <FieldDescription>{W.selfWhy}</FieldDescription>
        </Row>
        <Row id="tao-moi-gia" name={label("ListPrice")}>
          <Input
            id="tao-moi-gia"
            value={price}
            inputMode="decimal"
            onChange={(e) => setPrice(e.target.value)}
          />
          <FieldDescription>{W.optional}</FieldDescription>
        </Row>
      </Part>
    </div>
  );

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={label("Inventory")} action={<Button>{W.add}</Button>} />
      <DataRegion
        title={label("Inventory")}
        columns={COLUMNS}
        rows={ROWS}
        record={{
          render: () => ({
            title: W.newUnit,
            body: draft,
            footer: (
              <div className="border-t p-4">
                <Button className="w-full" disabled={!unit}>
                  {W.add}
                </Button>
              </div>
            ),
          }),
          address: { openId: ROWS[0]?.id ?? null, navigate: () => {} },
        }}
      />
      <DraftHead />
    </div>
  );
}
