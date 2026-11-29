"use client";

// Three ways a shared «Tạo mới» frame could add a unit, built for the owner to compare (owner, 29/11: «Dựng ảnh so»;
// supervisor's order G-2911-104). Same task in all three: the list agent adds S1.05-1206 at 4,65 tỷ, on the sample
// catalog. A · the record panel opens as a draft and becomes the record on save; B · a separate create sheet, closed on
// save, then the record opens; C · the centred form dialog of the current prototype. ?loi=a|b|c, ?luc=dien|luu|gan-dung.
// The ReUI Pro blocks named in the order (sheet-21, sheet-1, dialog-16) need the licence key this checkout does not
// hold; B is assembled to sheet-21's shape from the store's Sheet, and every part drawn here is the store's.
import { useMemo, useState, type ReactNode } from "react";

import { typedColumn } from "@/components/candidate/column-kind";
import { DataRegion, type GridRow } from "@/components/candidate/data-region";
import { FormDialog } from "@/components/candidate/form-dialog";
import { RecordPanel } from "@/components/candidate/record-panel";
import { PageHeader } from "@/components/templates/page-header";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { label } from "@/modules/company-config";

import { COPY, UNITS, UnitLine, nearby, search, type Found } from "./them-can-showcase";

const NEW_ID = "can-moi";
const DRAFT_ID = "ban-nhap";
const PRICE = "4,65 tỷ";
const lower = (s: string) => s.toLocaleLowerCase("vi");
const T = {
  draft: `${label("Unit")} mới — bản nháp`,
  add: `Thêm ${lower(label("Unit"))}`,
  addAnother: `Thêm ${lower(label("Unit"))} khác`,
  cancel: "Thôi",
  sheetWhy: `Gõ mã ${lower(label("Unit"))}; ${lower(label("Listing"))} mới ở «${label("StatusIncomplete")}».`,
  preview: "Xem trước",
};

function rowsWith(added: boolean): GridRow[] {
  const base = UNITS.slice(0, 24)
    .filter((u) => u.code !== "S1.05-1206")
    .map((u, i) => ({
      id: u.key,
      "Listing.unitNumber": u.code,
      "Listing.standardStatus": i % 3 === 0 ? "Active" : "Incomplete",
      "Listing.listPrice": 2_400_000_000 + ((i * 173_000_000) % 4_000_000_000),
      "Unit.livingArea": u.area,
      "Listing.buildingName": u.building,
    }));
  if (!added) return base;
  const u = UNITS.find((x) => x.code === "S1.05-1206")!;
  return [
    {
      id: NEW_ID,
      "Listing.unitNumber": u.code,
      "Listing.standardStatus": "Incomplete",
      "Listing.listPrice": 4_650_000_000,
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

/** The unit-code field: the store's Command, as in the row 12 prototype; «Có phải căn này?» when nothing matches. */
function CodeField({ code, onCode }: { code: string; onCode: (c: string) => void }) {
  const exact = useMemo(() => search(code), [code]);
  const near = exact.length === 0 ? nearby(code) : [];
  const shown = exact.length > 0 ? exact : near;
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor="tao-moi-ma">{COPY.code}</Label>
      <div className="rounded-md border">
        <Command shouldFilter={false}>
          <CommandInput
            id="tao-moi-ma"
            value={code}
            onValueChange={onCode}
            placeholder={COPY.hint}
          />
          {code.trim() ? (
            <CommandList>
              <CommandGroup heading={near.length > 0 ? COPY.near : undefined}>
                {shown.map((u) => (
                  <CommandItem
                    key={u.key}
                    value={u.key}
                    data-checked={exact.length === 1 ? "true" : undefined}
                  >
                    <UnitLine u={u} />
                  </CommandItem>
                ))}
              </CommandGroup>
              {near.length > 0 ? (
                <CommandGroup>
                  <CommandItem value="tao-can-tay">{COPY.notNear}</CommandItem>
                </CommandGroup>
              ) : null}
            </CommandList>
          ) : null}
        </Command>
      </div>
    </div>
  );
}

function OtherFields({ price, onPrice }: { price: string; onPrice: (p: string) => void }) {
  return (
    <>
      <div className="flex flex-col gap-1">
        <Label htmlFor="tao-moi-nguoi">{COPY.agent}</Label>
        <p id="tao-moi-nguoi" className="text-sm">
          {COPY.self}
        </p>
      </div>
      <div className="flex flex-col gap-1">
        <Label htmlFor="tao-moi-gia">{label("ListPrice")}</Label>
        <Input
          id="tao-moi-gia"
          value={price}
          inputMode="decimal"
          onChange={(e) => onPrice(e.target.value)}
        />
      </div>
    </>
  );
}

/** The summary that fills as the code is typed: the head of the record in A, the preview card in B. */
function Summary({ unit, price }: { unit: Found | undefined; price: string }) {
  if (!unit) return <p className="text-sm text-muted-foreground">{COPY.hint}</p>;
  return (
    <div className="flex flex-col gap-1">
      <UnitLine u={unit} />
      {price ? (
        <p className="text-sm">
          {label("ListPrice")}: {price}
        </p>
      ) : null}
    </div>
  );
}

function recordOf(row: GridRow, another: boolean) {
  const u = UNITS.find((x) => x.code === row["Listing.unitNumber"]);
  return {
    title: String(row["Listing.unitNumber"]),
    body: (
      <div className="flex flex-col gap-3 text-sm">
        {u ? <UnitLine u={u} /> : null}
        <p>
          {label("StandardStatus")}: {label("StatusIncomplete")}
        </p>
        <p>
          {label("ListPrice")}: {PRICE}
        </p>
      </div>
    ),
    footer: another ? (
      <div className="border-t p-4">
        <Button variant="outline" className="w-full">
          {T.addAnother}
        </Button>
      </div>
    ) : undefined,
  };
}

export function TaoMoiShowcase({ loi = "c", luc = "dien" }: { loi?: string; luc?: string }) {
  const saved = luc === "luu";
  const [code, setCode] = useState(luc === "gan-dung" ? "S1.05-1260" : "S1.05-1206");
  const [price, setPrice] = useState(luc === "gan-dung" ? "" : PRICE);
  const [openId, setOpenId] = useState<string | null>(saved ? NEW_ID : null);
  const rows = useMemo(() => rowsWith(saved), [saved]);
  const exact = search(code);
  const unit = exact.length === 1 ? exact[0] : undefined;
  const fields = (
    <>
      <CodeField code={code} onCode={setCode} />
      <OtherFields price={price} onPrice={setPrice} />
    </>
  );
  let creating: ReactNode = null;
  if (!saved && loi === "a") {
    creating = (
      <RecordPanel
        ids={[DRAFT_ID]}
        openId={DRAFT_ID}
        onNavigate={() => {}}
        render={() => ({
          title: T.draft,
          body: (
            <div className="flex flex-col gap-4">
              <div className="rounded-md bg-muted p-3">
                <Summary unit={unit} price={price} />
              </div>
              {fields}
            </div>
          ),
          footer: (
            <div className="flex justify-end gap-2 border-t p-4">
              <Button variant="outline">{T.cancel}</Button>
              <Button disabled={!unit}>{COPY.add}</Button>
            </div>
          ),
        })}
      />
    );
  } else if (!saved && loi === "b") {
    creating = (
      <Sheet open>
        <SheetContent side="right">
          <SheetHeader>
            <SheetTitle>{T.add}</SheetTitle>
            <SheetDescription>{T.sheetWhy}</SheetDescription>
          </SheetHeader>
          <div className="flex flex-col gap-4 overflow-y-auto px-4">
            <div className="flex flex-col gap-2 rounded-md border p-3">
              <p className="text-xs text-muted-foreground">{T.preview}</p>
              <Summary unit={unit} price={price} />
            </div>
            {fields}
          </div>
          <SheetFooter>
            <div className="flex justify-end gap-2">
              <Button variant="outline">{T.cancel}</Button>
              <Button disabled={!unit}>{COPY.add}</Button>
            </div>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    );
  } else if (!saved && loi === "c") {
    creating = (
      <FormDialog
        title={COPY.title}
        description={COPY.why}
        submitLabel={COPY.add}
        busyLabel={COPY.adding}
        busy={false}
        open
        onOpenChange={() => {}}
        onSubmit={() => {}}
        canSubmit={Boolean(unit)}
      >
        {fields}
      </FormDialog>
    );
  }
  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={label("Inventory")} action={<Button>{T.add}</Button>} />
      <DataRegion
        title={label("Inventory")}
        columns={COLUMNS}
        rows={rows}
        record={{
          render: (row) => recordOf(row, loi === "a"),
          address: { openId, navigate: setOpenId },
        }}
      />
      {creating}
    </div>
  );
}
