"use client";
// Development-only blocks of the «So giá» tab (row 14b, can-cu-tra-gia, S1-D): the owner's floor price and the units of
// the same kind in the building, on the company's own board only, in net to seller. Mock data, no write. Nothing here
// suggests a price: the tab only puts numbers side by side.
import { useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties, ReactNode, RefObject } from "react";

import { Badge } from "@/components/reui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatMoney, formatMoneyPrecise } from "@/lib/format";
import { label } from "@/modules/company-config";
import { readPrice } from "@/modules/listings";

import { netOf, type Inclusion } from "../ghi-cuoc-goi/call-proto-data";

import type { SoGiaState } from "./so-gia-states";

export type { SoGiaState };

const BROKERAGE_BP = 100;
const FLOOR_MIN = 1_000_000;
const FLOOR_MAX = 1_000_000_000_000;

export interface CompUnit {
  unit: string;
  livingArea: number;
  bedrooms: number;
  status: "Active" | "Pending";
  price: number;
  /** null: a fees-included price the company has no schedule for — no net to seller. */
  inclusion: Inclusion | null;
}

/** Same building S1.05 of the catalog, two bedrooms; 2105 sits far above to keep the median apart from the mean. */
const COMPS: readonly CompUnit[] = [
  {
    unit: "0806",
    livingArea: 70,
    bedrooms: 2,
    status: "Active",
    price: 4_400_000_000,
    inclusion: "Included",
  },
  {
    unit: "1103",
    livingArea: 71,
    bedrooms: 2,
    status: "Pending",
    price: 4_300_000_000,
    inclusion: "Included",
  },
  {
    unit: "1810",
    livingArea: 73,
    bedrooms: 2,
    status: "Active",
    price: 4_380_000_000,
    inclusion: "Excluded",
  },
  {
    unit: "0702",
    livingArea: 72,
    bedrooms: 2,
    status: "Active",
    price: 4_750_000_000,
    inclusion: "Included",
  },
  {
    unit: "2105",
    livingArea: 78,
    bedrooms: 2,
    status: "Active",
    price: 5_900_000_000,
    inclusion: "Included",
  },
  {
    unit: "1612",
    livingArea: 72,
    bedrooms: 2,
    status: "Active",
    price: 4_550_000_000,
    inclusion: null,
  },
];
const WHOLE_BUILDING: readonly CompUnit[] = [
  ...COMPS,
  {
    unit: "0310",
    livingArea: 54,
    bedrooms: 1,
    status: "Active",
    price: 3_150_000_000,
    inclusion: "Included",
  },
  {
    unit: "2208",
    livingArea: 98,
    bedrooms: 3,
    status: "Pending",
    price: 6_800_000_000,
    inclusion: "Excluded",
  },
];

export interface FloorSaid {
  net: number;
  on: string;
}
const FLOORS: readonly FloorSaid[] = [
  { net: 4_150_000_000, on: "05/12/2026" },
  { net: 4_250_000_000, on: "21/11/2026" },
  { net: 4_300_000_000, on: "02/11/2026" },
];

export function compsFor(state: SoGiaState): readonly CompUnit[] {
  if (state === "trong") return [];
  if (state === "mot") return COMPS.slice(1, 2);
  if (state === "phong-ngu") return WHOLE_BUILDING;
  return COMPS;
}
export const floorsFor = (state: SoGiaState): readonly FloorSaid[] =>
  state === "trong" ? [] : FLOORS;

export const netOfComp = (c: CompUnit): number | null =>
  c.inclusion === null ? null : netOf(c.price, c.inclusion, BROKERAGE_BP);

export interface Band {
  low: number;
  mid: number;
  high: number;
  count: number;
}

/** Low, median, high of the nets; an even count takes the mean of the two middle values, rounded down to the đồng. */
export function bandOf(nets: readonly number[]): Band | null {
  if (nets.length < 2) return null;
  const s = [...nets].sort((a, b) => a - b);
  const h = Math.floor(s.length / 2);
  const mid = s.length % 2 ? s[h]! : Math.floor((s[h - 1]! + s[h]!) / 2);
  return { low: s[0]!, mid, high: s[s.length - 1]!, count: s.length };
}

/** «7,6 %» and its direction against a base, one decimal, comma; null when equal at one decimal.
 * The words «cao hơn» / «thấp hơn» carry the direction, so the number has no sign (owner, 12/12). */
export function pct(value: number, base: number): { sign: 1 | -1; text: string } | null {
  const p = Math.round(((value - base) / base) * 1000) / 10;
  if (p === 0) return null;
  return {
    sign: p > 0 ? 1 : -1,
    text: `${Math.abs(p).toFixed(1).replace(".", ",")} %`,
  };
}

function againstMid(net: number, mid: number): string {
  const p = pct(net, mid);
  if (!p) return "bằng mức giữa";
  return p.sign > 0 ? `cao hơn mức giữa ${p.text}` : `thấp hơn mức giữa ${p.text}`;
}

function againstNow(net: number, now: number | null): string {
  if (now === null) return "";
  const p = pct(net, now);
  if (!p) return " · bằng về tay hiện tại";
  return p.sign > 0
    ? ` · cao hơn về tay hiện tại ${p.text}`
    : ` · thấp hơn về tay hiện tại ${p.text}`;
}

/** Inset, in rem, that keeps the middle label inside the bar at either end. */
const MID_INSET_REM = 2.5;
/** Space, in px, the middle label keeps from the low and high labels before it takes a row of its own. */
const MID_GAP_PX = 8;

function BandLabel({ name, value }: { name: string; value: number }) {
  return (
    <>
      <span className="block text-muted-foreground">{name}</span>
      {formatMoney(value)}
    </>
  );
}

/** Whether the middle label, under its own tick, would touch the low or high label. */
function useMidNeedsOwnRow(
  rowRef: RefObject<HTMLDivElement | null>,
  lowRef: RefObject<HTMLSpanElement | null>,
  highRef: RefObject<HTMLSpanElement | null>,
  midRef: RefObject<HTMLSpanElement | null>,
  midAt: number,
): boolean {
  const [ownRow, setOwnRow] = useState(false);
  useLayoutEffect(() => {
    const row = rowRef.current;
    if (!row) return;
    const check = () => {
      const [low, high, mid] = [lowRef.current, highRef.current, midRef.current];
      if (!low || !high || !mid) return;
      const width = row.clientWidth;
      const inset = MID_INSET_REM * parseFloat(getComputedStyle(document.documentElement).fontSize);
      const centre = Math.min(width - inset, Math.max(inset, (width * midAt) / 100));
      const half = mid.offsetWidth / 2;
      setOwnRow(
        centre - half < low.offsetWidth + MID_GAP_PX ||
          centre + half > width - high.offsetWidth - MID_GAP_PX,
      );
    };
    check();
    const observer = new ResizeObserver(check);
    observer.observe(row);
    return () => observer.disconnect();
  }, [rowRef, lowRef, highRef, midRef, midAt]);
  return ownRow;
}

export function BandBar({ band, here }: { band: Band; here: number | null }) {
  const span = band.high - band.low || 1;
  const at = (v: number) => Math.min(100, Math.max(0, ((v - band.low) / span) * 100));
  const midAt = at(band.mid);
  const rowRef = useRef<HTMLDivElement>(null);
  const lowRef = useRef<HTMLSpanElement>(null);
  const highRef = useRef<HTMLSpanElement>(null);
  const midRef = useRef<HTMLSpanElement>(null);
  const ownRow = useMidNeedsOwnRow(rowRef, lowRef, highRef, midRef, midAt);
  // The middle label sits under its own tick, kept inside the bar at either end.
  const mid = (
    <span
      ref={midRef}
      className="absolute top-0 left-(--x) -translate-x-1/2 text-center whitespace-nowrap"
      style={
        {
          "--x": `clamp(${MID_INSET_REM}rem, ${midAt}%, calc(100% - ${MID_INSET_REM}rem))`,
        } as CSSProperties
      }
    >
      <BandLabel name="Giữa" value={band.mid} />
    </span>
  );
  return (
    <div className="flex flex-col gap-1.5">
      <div className="relative h-2 rounded-full bg-muted" aria-hidden="true">
        <span
          className="absolute inset-y-0 left-(--x) w-px bg-muted-foreground/60"
          style={{ "--x": `${midAt}%` } as CSSProperties}
        />
        {here !== null ? (
          <span
            className="absolute top-1/2 left-(--x) size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-background bg-primary"
            style={{ "--x": `${at(here)}%` } as CSSProperties}
          />
        ) : null}
      </div>
      <div ref={rowRef} className="relative flex justify-between text-xs tabular-nums">
        <span ref={lowRef}>
          <BandLabel name="Thấp" value={band.low} />
        </span>
        {ownRow ? null : mid}
        <span ref={highRef} className="text-right">
          <BandLabel name="Cao" value={band.high} />
        </span>
      </div>
      {ownRow ? <div className="relative h-8 text-xs tabular-nums">{mid}</div> : null}
    </div>
  );
}

export function Skeleton({ rows, name }: { rows: number; name: string }) {
  return (
    <div className="flex flex-col gap-2" aria-busy="true" aria-label={`Đang tải ${name}`}>
      {Array.from({ length: rows }, (_, i) => (
        <span key={i} className="h-4 animate-pulse rounded bg-muted" />
      ))}
    </div>
  );
}

function Section({ slot, title, children }: { slot: string; title: string; children: ReactNode }) {
  return (
    <section data-slot={slot} aria-label={title} className="flex flex-col gap-3">
      <h3 className="text-sm font-semibold">{title}</h3>
      {children}
    </section>
  );
}

export interface SoGiaProps {
  state: SoGiaState;
  currentNet: number | null;
  floorText: string;
  onFloorText: (t: string) => void;
  locked: boolean;
}

/** What the floor field reads as, or why it does not. */
export function readFloor(
  text: string,
): { ok: true; value: number } | { ok: false; why: string } | null {
  if (!text.trim()) return null;
  const r = readPrice(text);
  if (!r.ok) return { ok: false, why: "Chưa đọc được giá — gõ như «2,6 tỷ» hay «950 triệu»." };
  if (r.value < FLOOR_MIN || r.value > FLOOR_MAX)
    return { ok: false, why: "Giá đáy phải từ 1 triệu tới 1.000 tỷ." };
  return { ok: true, value: r.value };
}

function FloorBlock({ state, currentNet, floorText, onFloorText, locked }: SoGiaProps) {
  const floors = floorsFor(state);
  const read = readFloor(floorText);
  return (
    <Section slot="call-floor" title="Giá đáy chủ nói">
      {state === "tai" ? (
        <Skeleton rows={2} name="giá đáy" />
      ) : floors.length === 0 ? (
        <p className="text-sm text-muted-foreground">Chủ chưa nói giá đáy.</p>
      ) : (
        <div className="flex flex-col gap-1">
          <p className="flex flex-wrap items-baseline gap-x-2 text-sm">
            <span className="text-base font-semibold tabular-nums">
              {formatMoney(floors[0]!.net)}
            </span>
            <span className="text-muted-foreground">
              {label("NetToSeller").toLowerCase()} · chủ nói {floors[0]!.on}
              {againstNow(floors[0]!.net, currentNet)}
            </span>
          </p>
          {floors.length > 1 ? (
            <p className="text-xs text-muted-foreground tabular-nums">
              Lần trước:{" "}
              {floors
                .slice(1, 3)
                .map((f) => `${formatMoney(f.net)} · ${f.on}`)
                .join("; ")}
            </p>
          ) : null}
        </div>
      )}
      <div className="flex flex-col gap-1.5">
        <label htmlFor="call-floor-new" className="text-xs font-medium">
          Giá đáy mới ({label("NetToSeller").toLowerCase()})
        </label>
        <div className="max-w-64">
          <Input
            id="call-floor-new"
            data-slot="call-floor-new"
            inputMode="decimal"
            disabled={locked}
            placeholder={locked ? "" : "Chủ vừa nói, ví dụ «4,1 tỷ»"}
            value={locked ? "" : floorText}
            onChange={(e) => onFloorText(e.target.value)}
            aria-describedby="call-floor-read"
          />
        </div>
        <p id="call-floor-read" className="text-xs" role="status">
          {locked ? (
            <span className="text-muted-foreground">
              {label("OwnerCallNoAnswer")} — không có giá đáy để ghi.
            </span>
          ) : read === null ? (
            <span className="text-muted-foreground">
              Ghi cùng lúc bấm «Lưu cuộc gọi» · ngày nói: hôm nay
            </span>
          ) : read.ok ? (
            <span className="tabular-nums">
              Hiểu là {formatMoneyPrecise(read.value)} {label("NetToSeller").toLowerCase()} · ngày
              nói: hôm nay
              {againstNow(read.value, currentNet)}
            </span>
          ) : (
            <span className="text-destructive">{read.why}</span>
          )}
        </p>
      </div>
    </Section>
  );
}

export const STATUS_WORD = {
  Active: () => label("StatusActive"),
  Pending: () => label("StatusPending"),
};
export const feeWord = (i: Inclusion | null) => (i === "Excluded" ? "không bao phí" : "bao phí");

function CompareBlock({ state, currentNet }: Pick<SoGiaProps, "state" | "currentNet">) {
  const comps = compsFor(state);
  const rows = comps
    .map((c) => ({ c, net: netOfComp(c) }))
    .sort((a, b) => (a.net ?? Infinity) - (b.net ?? Infinity));
  const nets = rows.flatMap((r) => (r.net === null ? [] : [r.net]));
  // Hỏi-9 (recommendation): no bedrooms on the called unit → list the whole building, no band.
  const band = state === "phong-ngu" ? null : bandOf(nets);
  return (
    <Section slot="call-compare" title="Cùng loại trong toà">
      {state === "tai" ? (
        <Skeleton rows={4} name="căn cùng loại" />
      ) : state === "loi" ? (
        <div className="flex items-center gap-3 text-sm">
          <span className="text-destructive">
            Chưa tải được các căn cùng loại. Thử lại sau ít giây.
          </span>
          <Button type="button" size="sm" variant="outline">
            Thử lại
          </Button>
        </div>
      ) : comps.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          {label("Building")} này chưa có {label("Unit").toLowerCase()} cùng loại đang chào giá.
        </p>
      ) : (
        <>
          <p className="text-xs text-muted-foreground">
            {state === "phong-ngu"
              ? `${label("Unit")} này chưa có số phòng ngủ — chưa thành dải, liệt cả toà. `
              : `S1.05 · 2 ${label("BedroomsTotal").toLowerCase()} · `}
            {label("StatusActive")} và {label("StatusPending")} · chỉ căn của sàn · tính theo{" "}
            {label("NetToSeller").toLowerCase()}
          </p>
          {band ? (
            <>
              <BandBar band={band} here={currentNet} />
              {currentNet !== null ? (
                <p className="text-sm">
                  {label("Unit")} này {formatMoney(currentNet)} · {againstMid(currentNet, band.mid)}
                </p>
              ) : null}
            </>
          ) : state === "phong-ngu" ? null : (
            <p className="text-sm text-muted-foreground">
              Mới có 1 căn cùng loại — cần từ 2 căn để thành dải.
            </p>
          )}
          <div
            role="table"
            aria-label={`${label("Unit")} cùng loại trong toà`}
            className="text-xs tabular-nums"
          >
            <div role="row" className="flex gap-x-2 py-1 text-muted-foreground">
              <span role="columnheader" className="w-10 shrink-0">
                {label("Unit")}
              </span>
              <span role="columnheader" className="w-14 shrink-0">
                {label("LivingArea")}
              </span>
              <span role="columnheader" className="min-w-0 flex-1">
                {label("ListPrice")}
              </span>
              <span role="columnheader" className="w-28 shrink-0 text-right">
                {label("NetToSeller")}
              </span>
              <span role="columnheader" className="w-24 shrink-0 text-right">
                {label("StandardStatus")}
              </span>
            </div>
            {rows.map(({ c, net }) => (
              <div key={c.unit} role="row" className="flex items-center gap-x-2 border-t py-1.5">
                <span role="cell" className="w-10 shrink-0 font-medium">
                  {c.unit}
                </span>
                <span role="cell" className="w-14 shrink-0">
                  {c.livingArea} m²
                </span>
                <span role="cell" className="min-w-0 flex-1">
                  {formatMoney(c.price)}{" "}
                  <span className="text-muted-foreground">{feeWord(c.inclusion)}</span>
                </span>
                <span role="cell" className="w-28 shrink-0 text-right">
                  {net === null ? (
                    <span className="flex flex-col text-muted-foreground">
                      <span>chưa tính được</span>
                      <span>thiếu điều kiện phí</span>
                    </span>
                  ) : (
                    formatMoney(net)
                  )}
                </span>
                <span role="cell" className="w-24 shrink-0 text-right">
                  <Badge
                    variant={c.status === "Active" ? "primary-light" : "warning-light"}
                    size="sm"
                  >
                    {STATUS_WORD[c.status]()}
                  </Badge>
                </span>
              </div>
            ))}
          </div>
        </>
      )}
    </Section>
  );
}

/** The whole «So giá» tab: the floor block first, then the building block. */
export function SoGiaTab(p: SoGiaProps) {
  return (
    <div data-slot="call-so-gia" className="flex flex-col gap-6">
      <FloorBlock {...p} />
      <CompareBlock state={p.state} currentNet={p.currentNet} />
    </div>
  );
}

/** Beside «Tính giá» on a two-column panel: one line of band and place, one line of the latest floor. */
export function SoGiaCompact({ state, currentNet }: Pick<SoGiaProps, "state" | "currentNet">) {
  const nets = compsFor(state).flatMap((c) => {
    const n = netOfComp(c);
    return n === null ? [] : [n];
  });
  const band = state === "loi" || state === "tai" || state === "phong-ngu" ? null : bandOf(nets);
  const floor = state === "tai" ? undefined : floorsFor(state)[0];
  return (
    <div
      data-slot="call-so-gia-compact"
      className="flex flex-col gap-3 rounded-md bg-muted/50 p-3 text-xs"
    >
      <div className="flex flex-col gap-1">
        <span className="font-medium">Cùng loại trong toà</span>
        {band ? (
          <>
            <BandBar band={band} here={currentNet} />
            {currentNet !== null ? (
              <span className="text-muted-foreground">
                {label("Unit")} này · {againstMid(currentNet, band.mid)}
              </span>
            ) : null}
          </>
        ) : (
          <span className="text-muted-foreground">Chưa thành dải — xem tab So giá.</span>
        )}
      </div>
      <div className="flex flex-col gap-0.5">
        <span className="font-medium">Giá đáy chủ nói</span>
        <span className="tabular-nums text-muted-foreground">
          {floor
            ? `${formatMoney(floor.net)} · ${floor.on}${againstNow(floor.net, currentNet)}`
            : "Chủ chưa nói giá đáy."}
        </span>
      </div>
    </div>
  );
}
