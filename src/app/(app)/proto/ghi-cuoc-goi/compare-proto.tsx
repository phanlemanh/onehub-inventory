"use client";
// Development-only preview of row 14b (can-cu-tra-gia) inside the call mode prototype of row 14a: a comparison of units
// of the same building and bedroom count, the way a comparative market analysis reads them. Mock data, no query; row 14b
// decides what the real block shows. The market line waits on a new decision over point 3 of decision 0065.
import { useState, type CSSProperties } from "react";

import { Badge } from "@/components/reui/badge";
import { Button } from "@/components/ui/button";
import type { ConceptCode } from "@/generated/labels";
import { formatMoney, formatMoneyPrecise } from "@/lib/format";
import { label } from "@/modules/company-config";

import { COMPARABLES, MARKET_SAMPLE, type Comparable } from "./call-proto-data";

const MILLION = 1_000_000;
/** Round a price per m² times an area to the nearest ten million, as a band is read aloud. */
const TEN_MILLION = 10_000_000;

const STATUS: Record<
  Comparable["status"],
  { code: ConceptCode; tone: "success-light" | "info-light" | "primary-light" }
> = {
  Closed: { code: "StatusClosed", tone: "success-light" },
  Pending: { code: "StatusPending", tone: "info-light" },
  Active: { code: "StatusActive", tone: "primary-light" },
};

const perM2Text = (v: number) =>
  `${(v / MILLION).toLocaleString("vi-VN", { maximumFractionDigits: 1 })} tr/m²`;
const percentText = (v: number) =>
  `${v.toLocaleString("vi-VN", { maximumFractionDigits: 1, signDisplay: "always" })} %`;
const roundBand = (v: number) => Math.round(v / TEN_MILLION) * TEN_MILLION;

interface CompareBlockProps {
  band: { low: number; mid: number; high: number };
  livingArea: number;
  listPrice: number;
  netOfPrice: (price: number) => number | null;
  onUse: (price: number) => void;
  /** Band, position and suggested range only; the five units open on request (layouts B and C). */
  compact?: boolean;
}

export function CompareBlock({
  band,
  livingArea,
  listPrice,
  netOfPrice,
  onUse,
  compact = false,
}: CompareBlockProps) {
  const [open, setOpen] = useState(!compact);
  const own = listPrice / livingArea;
  const active = COMPARABLES.filter((c) => c.status === "Active").map(
    (c) => c.price / c.livingArea,
  );
  const scaleLow = Math.min(band.low, own, ...active) * 0.98;
  const scaleHigh = Math.max(band.high, own, ...active) * 1.02;
  const at = (v: number) => `${((v - scaleLow) / (scaleHigh - scaleLow)) * 100}%`;
  const low = roundBand(band.low * livingArea);
  const mid = roundBand(band.mid * livingArea);
  const high = roundBand(band.high * livingArea);
  const above = ((own - band.mid) / band.mid) * 100;
  const midNet = netOfPrice(mid);
  const base = COMPARABLES.filter((c) => c.status !== "Active").length;

  return (
    <section data-slot="call-compare" aria-label="So giá trong toà" className="flex flex-col gap-3">
      <div className="flex items-baseline justify-between gap-2">
        <h3 className="text-sm font-semibold">So giá trong toà</h3>
        <Badge variant="warning-light" size="sm">
          Xem trước hàng 14b · dữ liệu mẫu
        </Badge>
      </div>

      <div className="flex flex-col gap-1.5">
        <div
          className="relative h-8"
          role="img"
          aria-label={`Dải giá chốt quy theo m²: ${perM2Text(band.low)} đến ${perM2Text(band.high)}; căn này ${perM2Text(own)}`}
        >
          <div className="absolute inset-x-0 top-3.5 h-1 rounded-full bg-muted" />
          <div
            className="absolute top-2.5 right-(--r) left-(--l) h-3 rounded-sm bg-success/25 ring-1 ring-success/40"
            style={{ "--l": at(band.low), "--r": `calc(100% - ${at(band.high)})` } as CSSProperties}
          />
          <div
            className="absolute top-1.5 left-(--x) h-5 w-px bg-success"
            style={{ "--x": at(band.mid) } as CSSProperties}
          />
          {active.map((v) => (
            <div
              key={v}
              className="absolute top-3 left-(--x) size-2 -translate-x-1/2 rounded-full border border-primary bg-background"
              style={{ "--x": at(v) } as CSSProperties}
            />
          ))}
          <div
            className="absolute top-0 left-(--x) flex -translate-x-1/2 flex-col items-center"
            style={{ "--x": at(own) } as CSSProperties}
          >
            <span className="size-3 rounded-full bg-foreground ring-2 ring-background" />
            <span className="mt-3.5 text-xs leading-none font-medium whitespace-nowrap">
              căn này
            </span>
          </div>
        </div>
        <div className="flex justify-between text-xs text-muted-foreground tabular-nums">
          <span>thấp {formatMoney(low)}</span>
          <span className="font-medium text-foreground">giữa {formatMoney(mid)}</span>
          <span>cao {formatMoney(high)}</span>
        </div>
      </div>

      <p className="text-sm">
        {label("Unit")} này{" "}
        <span className="font-medium tabular-nums">{formatMoney(listPrice)}</span>{" "}
        <span className="text-muted-foreground">({perM2Text(own)})</span>, cao hơn giữa{" "}
        <span className="font-medium text-warning-foreground dark:text-warning">
          {percentText(above)}
        </span>
        .
      </p>

      <div className="flex items-center justify-between gap-2 rounded-md border px-2.5 py-2">
        <div className="flex flex-col">
          <span className="text-xs text-muted-foreground">Dải đề xuất cho {livingArea} m²</span>
          <span className="text-sm font-medium tabular-nums">
            {formatMoney(low)} – {formatMoney(high)}
          </span>
          {midNet !== null ? (
            <span className="text-xs text-muted-foreground tabular-nums">
              giữa {formatMoney(mid)} · về tay {formatMoneyPrecise(midNet)}
            </span>
          ) : null}
        </div>
        <Button type="button" size="sm" variant="outline" onClick={() => onUse(mid)}>
          Tính với giá giữa
        </Button>
      </div>

      {compact ? (
        <Button type="button" size="xs" variant="ghost" onClick={() => setOpen((o) => !o)}>
          {open ? "Ẩn căn so" : `Xem ${COMPARABLES.length} căn so và giá thị trường`}
        </Button>
      ) : null}
      {open ? (
        <>
          <div
            role="table"
            aria-label={`${label("Unit")} cùng toà, cùng số phòng ngủ`}
            className="text-xs tabular-nums"
          >
            <div role="row" className="flex gap-x-2 py-1 text-muted-foreground">
              <span role="columnheader" className="w-10 shrink-0">
                {label("Unit")}
              </span>
              <span role="columnheader" className="w-16 shrink-0">
                {label("LivingArea")}
              </span>
              <span role="columnheader" className="min-w-0 flex-1">
                {label("StandardStatus")}
              </span>
              <span role="columnheader" className="w-16 shrink-0 text-right">
                Giá
              </span>
              <span role="columnheader" className="w-16 shrink-0 text-right">
                /m²
              </span>
              <span role="columnheader" className="w-24 shrink-0 text-right">
                Ngày
              </span>
            </div>
            {COMPARABLES.map((c) => (
              <div key={c.unit} role="row" className="flex items-center gap-x-2 border-t py-1">
                <span role="cell" className="w-10 shrink-0">
                  {c.unit}
                </span>
                <span role="cell" className="w-16 shrink-0">
                  {c.livingArea} m²
                </span>
                <span role="cell" className="min-w-0 flex-1">
                  <Badge variant={STATUS[c.status].tone} size="sm">
                    {label(STATUS[c.status].code)}
                  </Badge>
                </span>
                <span role="cell" className="w-16 shrink-0 text-right">
                  {formatMoney(c.price)}
                </span>
                <span role="cell" className="w-16 shrink-0 text-right">
                  {perM2Text(c.price / c.livingArea)}
                </span>
                <span role="cell" className="w-24 shrink-0 text-right text-muted-foreground">
                  {c.status === "Closed" ? `${c.days} ngày trước` : `${c.days} ngày`}
                  {c.cuts ? ` · hạ ${c.cuts}` : ""}
                </span>
              </div>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">
            Dựa trên {base} căn {label("StatusClosed").toLocaleLowerCase("vi")} hoặc{" "}
            {label("StatusPending").toLocaleLowerCase("vi")} trong 6 tháng, cùng toà, cùng số phòng
            ngủ. {label("Unit")} {label("StatusActive").toLocaleLowerCase("vi")} là căn chủ nhà phải
            cạnh tranh, không vào dải.
          </p>

          <div className="flex flex-col gap-0.5 rounded-md border border-dashed px-2.5 py-2 text-xs">
            <span className="font-medium">Thị trường · OneHub Invest</span>
            <span className="text-muted-foreground tabular-nums">
              {MARKET_SAMPLE.listings} tin chào cùng toà · {perM2Text(MARKET_SAMPLE.lowPerM2)} –{" "}
              {perM2Text(MARKET_SAMPLE.highPerM2)} · giữa {perM2Text(MARKET_SAMPLE.midPerM2)}
            </span>
            <span className="text-muted-foreground">
              Chỉ là giá chào, chưa có giá chốt. Chờ quyết định sửa điểm 3 của quyết định 0065.
            </span>
          </div>
        </>
      ) : null}
    </section>
  );
}
