"use client";

// Clickable prototype of roadmap row 12 (them-can) for its scope gate: the «add a unit» dialog on the inventory, over
// the sample catalog, with no server. It shows the states of the design doc's state table; the real dialog lives in
// src/modules/listings/ui after row 3h is merged. ?state= opens a state directly for the screenshots.
import { useMemo, useState } from "react";

import { FormDialog } from "@/components/candidate/form-dialog";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Checkbox } from "@/components/ui/checkbox";

import { AutocompleteCodeField, ComboboxCodeField } from "./them-can-candidates";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { sampleUnits, unitCode } from "@/modules/catalog";
import { label } from "@/modules/company-config";

export type Found = { key: string; code: string; building: string; floor: string; area: number };

export const UNITS: Found[] = sampleUnits().map((u) => ({
  key: u.upi,
  code: unitCode(u),
  building: u.buildingName,
  floor: u.floor ?? "",
  area: u.livingArea ?? 0,
}));
/** One sample unit already has an open listing, to show the refusal. */
const LISTED = UNITS[3]!.code;
/** One sample unit has a closed earlier listing in the company, to show «lấy lại lần chào trước». */
const RELISTED = UNITS[5]!.code;
/** Team lead's list agents: placeholder names only (.claude/rules/personal-data.md). */
const AGENTS = ["[Tên] 01", "[Tên] 02", "[Tên] 03"];

const lower = (s: string) => s.toLocaleLowerCase("vi");
export const COPY = {
  open: `Thêm ${lower(label("Unit"))}`,
  title: `Thêm ${lower(label("Unit"))} vào ${lower(label("Inventory"))}`,
  why: `Gõ mã ${lower(label("Unit"))}. ${label("Listing")} mới ở «${label("StatusIncomplete")}»; điền tiếp trong hồ sơ.`,
  code: `Mã ${lower(label("Unit"))}`,
  hint: `Gõ mã ${lower(label("Unit"))}, ví dụ S1.05-1206`,
  searching: "Đang tìm…",
  many: (n: number) => `${n} ${lower(label("Unit"))} khớp — chọn một`,
  listed: (code: string) => `${code} đã có tin đang mở.`,
  openRecord: "Mở hồ sơ",
  none: (code: string) => `Không tìm thấy ${lower(label("Unit"))} ${code}.`,
  manual: `Tạo ${lower(label("Unit"))} tay`,
  manualWhy: `${label("Unit")} tạo tay là ${lower(label("PendingUnit"))} của sàn, tự khớp khi có ${lower(label("Unit"))} ấy trong danh sách chung.`,
  agent: label("ListAgent"),
  agentPick: `Chọn ${lower(label("ListAgent"))}`,
  self: "Bạn",
  add: "Thêm",
  adding: "Đang thêm…",
  error: "Chưa thêm được. Mọi ô vẫn giữ nguyên.",
  offline: "Cần mạng để thêm căn.",
  done: (code: string) => `Đã thêm ${code}. Hồ sơ đang mở.`,
  near: "Có phải căn này?",
  notNear: `Không phải — tạo ${lower(label("Unit"))} tay`,
  previous: `Lần chào trước: ${label("StatusClosed")} 03/2026`,
  reuse: "Lấy lại thông tin lần chào trước",
  reuseWhat: [
    label("ListPrice"),
    label("LegalStatus"),
    label("Furnished"),
    label("Financing"),
    label("OccupantType"),
    label("LivingArea"),
    label("BedroomsTotal"),
    label("DirectionFaces"),
  ].join(" · "),
};

export function search(code: string): Found[] {
  const want = code.trim().toUpperCase();
  if (!want) return [];
  return UNITS.filter(
    (u) => u.code.toUpperCase() === want || u.code.toUpperCase().endsWith(`-${want}`),
  );
}

/** Codes one keystroke away (insert, delete, replace, swap two neighbours), after dropping spaces, dots and dashes. */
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
  for (let i = 0; i < long.length; i++) {
    if (long.slice(0, i) + long.slice(i + 1) === short) return true;
  }
  return false;
}
export function nearby(code: string): Found[] {
  const want = norm(code.trim());
  if (!want) return [];
  return UNITS.filter((u) => oneEdit(norm(u.code), want)).slice(0, 5);
}

export function UnitLine({ u }: { u: Found }) {
  return (
    <span className="flex w-full items-center justify-between gap-3">
      <span className="font-medium whitespace-nowrap">{u.code}</span>
      <span className="text-right text-xs text-muted-foreground">
        {label("Building")} {u.building} · {label("UnitFloorLocation")} {u.floor} ·{" "}
        {label("LivingArea")} {u.area} m² · {label("SubTypeCondominium")}
      </span>
    </span>
  );
}

export function ThemCanShowcase({
  state,
  lead,
  khoi = "kho",
}: {
  state?: string;
  lead: boolean;
  /** Which unit-code field to draw: the store's Command field, or one of the ReUI candidates. */
  khoi?: string;
}) {
  const preset: Record<string, string> = {
    "mot-can": "S1.05-1206",
    "nhieu-can": "1206",
    "da-co-tin": LISTED,
    "khong-thay": "ZZ-12.08",
    "gan-dung": "S1.05-1260",
    "lan-truoc": RELISTED,
    "can-tay": "ZZ-12.08",
    loi: "S1.05-1206",
    "can-mang": "S1.05-1206",
  };
  const [open, setOpen] = useState(Boolean(state));
  const [code, setCode] = useState(state ? (preset[state] ?? "") : "");
  const [picked, setPicked] = useState<string | null>(null);
  const [manual, setManual] = useState(state === "can-tay");
  const [building, setBuilding] = useState(
    state === "can-tay" ? `${label("Building")} của sàn` : "",
  );
  const [unit, setUnit] = useState(state === "can-tay" ? "12.08" : "");
  const [price, setPrice] = useState(
    state === "mot-can" ? "4,65 tỷ" : state === "lan-truoc" ? "3,9 tỷ" : "",
  );
  const [reuse, setReuse] = useState(true);
  const [agent, setAgent] = useState<string | null>(null);
  const [busy, setBusy] = useState(state === "dang-luu");
  const [failed, setFailed] = useState(state === "loi");
  const offline = state === "can-mang";
  const [done, setDone] = useState<string | null>(null);

  const exact = useMemo(() => search(code), [code]);
  const near = useMemo(() => (exact.length === 0 ? nearby(code) : []), [code, exact.length]);
  const found = exact.length > 0 ? exact : near;
  const chosen = picked ?? (exact.length === 1 ? exact[0]!.key : null);
  const chosenUnit = found.find((u) => u.key === chosen);
  const listed = chosenUnit?.code === LISTED;
  const relisted = chosenUnit?.code === RELISTED;
  const canSubmit =
    !offline &&
    !busy &&
    (lead ? agent !== null : true) &&
    (manual ? code.trim() !== "" : Boolean(chosenUnit) && !listed);

  const submit = () => {
    setBusy(true);
    setFailed(false);
    setTimeout(() => {
      setBusy(false);
      setOpen(false);
      setDone(manual ? code.trim() : (chosenUnit?.code ?? ""));
    }, 600);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-2">
        <FormDialog
          trigger={{ render: <Button />, label: COPY.open }}
          title={COPY.title}
          description={COPY.why}
          submitLabel={COPY.add}
          busyLabel={COPY.adding}
          busy={busy}
          open={open}
          onOpenChange={(o) => {
            setOpen(o);
            if (!o) setPicked(null);
          }}
          onSubmit={submit}
          formError={failed ? COPY.error : offline ? COPY.offline : undefined}
          canSubmit={canSubmit}
        >
          <div className="flex flex-col gap-2">
            <Label htmlFor="them-can-ma">{COPY.code}</Label>
            {khoi === "autocomplete" || khoi === "combobox" ? (
              (() => {
                const Field = khoi === "autocomplete" ? AutocompleteCodeField : ComboboxCodeField;
                return (
                  <Field
                    id="them-can-ma"
                    code={code}
                    onCode={(v) => {
                      setCode(v);
                      setPicked(null);
                      setManual(false);
                    }}
                    units={found}
                    heading={
                      near.length > 0
                        ? COPY.near
                        : found.length > 1
                          ? COPY.many(found.length)
                          : undefined
                    }
                    empty={
                      <span className="flex flex-col items-center gap-2">
                        {COPY.none(code.trim())}
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setManual(true)}
                        >
                          {COPY.manual}
                        </Button>
                      </span>
                    }
                    placeholder={COPY.hint}
                    chosen={chosen}
                    onPick={setPicked}
                    line={(u) => <UnitLine u={u} />}
                    open={open && !manual && !chosenUnit}
                  />
                );
              })()
            ) : (
              <div className="rounded-md border">
                <Command shouldFilter={false}>
                  <CommandInput
                    id="them-can-ma"
                    value={code}
                    onValueChange={(v) => {
                      setCode(v);
                      setPicked(null);
                      setManual(false);
                    }}
                    placeholder={COPY.hint}
                    autoFocus
                  />
                  {code.trim() && !manual ? (
                    <CommandList>
                      <CommandEmpty>
                        <span className="flex flex-col items-center gap-2">
                          {COPY.none(code.trim())}
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setManual(true)}
                          >
                            {COPY.manual}
                          </Button>
                        </span>
                      </CommandEmpty>
                      {found.length > 0 ? (
                        <CommandGroup
                          heading={
                            near.length > 0
                              ? COPY.near
                              : found.length > 1
                                ? COPY.many(found.length)
                                : undefined
                          }
                        >
                          {found.map((u) => (
                            <CommandItem
                              key={u.key}
                              value={u.key}
                              onSelect={() => setPicked(u.key)}
                              data-checked={u.key === chosen ? "true" : undefined}
                            >
                              <UnitLine u={u} />
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      ) : null}
                      {near.length > 0 ? (
                        <CommandGroup>
                          <CommandItem value="tao-can-tay" onSelect={() => setManual(true)}>
                            {COPY.notNear}
                          </CommandItem>
                        </CommandGroup>
                      ) : null}
                    </CommandList>
                  ) : null}
                </Command>
              </div>
            )}
            {(khoi === "autocomplete" || khoi === "combobox") && chosenUnit && !manual ? (
              // Added to the ReUI candidates (not part of either): the chosen unit's details under the field.
              <div className="rounded-md bg-muted px-3 py-2 text-sm">
                <UnitLine u={chosenUnit} />
              </div>
            ) : null}
            {listed ? (
              <p role="alert" className="flex items-center gap-2 text-sm text-destructive">
                {COPY.listed(chosenUnit!.code)}
                <Button type="button" variant="link" size="sm">
                  {COPY.openRecord}
                </Button>
              </p>
            ) : null}
          </div>
          {relisted ? (
            <div className="flex flex-col gap-2 rounded-md border p-3">
              <p className="text-sm font-medium">{COPY.previous}</p>
              <div className="flex items-start gap-2">
                <Checkbox
                  id="them-can-lay-lai"
                  checked={reuse}
                  onCheckedChange={(v) => {
                    setReuse(v === true);
                    setPrice(v === true ? "3,9 tỷ" : "");
                  }}
                />
                <div className="flex flex-col gap-1">
                  <Label htmlFor="them-can-lay-lai">{COPY.reuse}</Label>
                  <p className="text-sm text-muted-foreground">{COPY.reuseWhat}</p>
                </div>
              </div>
            </div>
          ) : null}
          {manual ? (
            <div className="flex flex-col gap-3 rounded-md border p-3">
              <p className="text-sm text-muted-foreground">{COPY.manualWhy}</p>
              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1">
                  <Label htmlFor="them-can-toa">{label("Building")}</Label>
                  <Input
                    id="them-can-toa"
                    value={building}
                    maxLength={80}
                    onChange={(e) => setBuilding(e.target.value)}
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <Label htmlFor="them-can-can">{label("Unit")}</Label>
                  <Input
                    id="them-can-can"
                    value={unit}
                    maxLength={80}
                    onChange={(e) => setUnit(e.target.value)}
                  />
                </div>
              </div>
            </div>
          ) : null}
          <div className="flex flex-col gap-1">
            <Label htmlFor="them-can-nguoi">{COPY.agent}</Label>
            {lead ? (
              <Select
                value={agent}
                onValueChange={(v) => setAgent(v ? String(v) : null)}
                items={AGENTS.map((a) => ({ value: a, label: a }))}
              >
                <SelectTrigger id="them-can-nguoi" aria-label={COPY.agentPick}>
                  <SelectValue placeholder={COPY.agentPick} />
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
              <p id="them-can-nguoi" className="text-sm">
                {COPY.self}
              </p>
            )}
          </div>
          <div className="flex flex-col gap-1">
            <Label htmlFor="them-can-gia">{label("ListPrice")}</Label>
            <Input
              id="them-can-gia"
              value={price}
              inputMode="decimal"
              onChange={(e) => setPrice(e.target.value)}
            />
          </div>
        </FormDialog>
      </div>
      {done ? <p className="text-sm">{COPY.done(done)}</p> : null}
    </div>
  );
}
