"use client";
// Development-only «gọn» layout of the «So giá» tab (row 14b, S1-D), proposed for the owner to try beside the first one:
// the three numbers first, in the same label-over-value strip as the call panel's header; the floor field as a Field;
// each difference as a badge instead of a sentence; the scope words behind an info button. Same mock data, no write.
import { InfoIcon } from "lucide-react";
import type { ReactNode } from "react";

import { Badge } from "@/components/reui/badge";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "@/components/ui/input-group";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { formatMoney, formatMoneyPrecise } from "@/lib/format";
import { label } from "@/modules/company-config";

import {
  BandBar,
  STATUS_WORD,
  Skeleton,
  bandOf,
  compsFor,
  feeWord,
  floorsFor,
  netOfComp,
  pct,
  readFloor,
  type Band,
  type SoGiaProps,
  type SoGiaState,
} from "./so-gia-proto";

/** «thấp hơn căn này 7,5 %»: a floor against this unit's net, base the unit. */
function floorBadge(floor: number, now: number | null): string | null {
  if (now === null) return null;
  const p = pct(floor, now);
  if (!p) return "bằng căn này";
  return `${p.sign > 0 ? "cao" : "thấp"} hơn căn này ${p.text}`;
}

/** «căn này cao hơn 2,4 %»: this unit against the middle of the band, base the middle (AC-3). */
function midBadge(now: number | null, mid: number): string | null {
  if (now === null) return null;
  const p = pct(now, mid);
  if (!p) return "căn này bằng mức giữa";
  return `căn này ${p.sign > 0 ? "cao" : "thấp"} hơn ${p.text}`;
}

function Fact({ name, value, sub }: { name: string; value: ReactNode; sub?: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-0.5">
      <dt className="text-xs text-muted-foreground">{name}</dt>
      <dd className="text-base font-semibold tabular-nums">{value}</dd>
      {sub ? <dd className="flex flex-wrap items-center gap-1 text-xs">{sub}</dd> : null}
    </div>
  );
}

/** The call panel's own section head: title left, one muted line right. */
function Group({
  slot,
  title,
  hint,
  children,
}: {
  slot: string;
  title: string;
  hint?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section data-slot={slot} aria-label={title} className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-semibold">{title}</h3>
        {hint ? (
          <span className="flex items-center gap-1 text-xs text-muted-foreground">{hint}</span>
        ) : null}
      </div>
      {children}
    </section>
  );
}

function compareFor(state: SoGiaState) {
  const rows = compsFor(state)
    .map((c) => ({ c, net: netOfComp(c) }))
    .sort((a, b) => (a.net ?? Infinity) - (b.net ?? Infinity));
  const nets = rows.flatMap((r) => (r.net === null ? [] : [r.net]));
  const band: Band | null =
    state === "phong-ngu" || state === "loi" || state === "tai" ? null : bandOf(nets);
  return { rows, band };
}

/** Why there is no middle, in three words, under the «Mức giữa» fact. */
function noBandWord(state: SoGiaState, count: number): string {
  if (state === "loi") return "chưa tải được";
  if (state === "phong-ngu") return "chưa thành dải";
  if (count === 0) return "chưa có căn so";
  return "1 căn — chưa thành dải";
}

function Summary({ state, currentNet }: Pick<SoGiaProps, "state" | "currentNet">) {
  const floor = state === "tai" ? undefined : floorsFor(state)[0];
  const { rows, band } = compareFor(state);
  const loading = state === "tai";
  const fBadge = floor ? floorBadge(floor.net, currentNet) : null;
  const mBadge = band ? midBadge(currentNet, band.mid) : null;
  return (
    <dl
      data-slot="call-so-gia-summary"
      className="grid grid-cols-3 gap-x-4 rounded-md bg-muted/50 p-3"
    >
      <Fact
        name={`${label("NetToSeller")} căn này`}
        value={currentNet === null ? "chưa tính" : formatMoney(currentNet)}
      />
      <Fact
        name={label("OwnerFloorPrice")}
        value={
          loading ? <Skeleton rows={1} name="giá đáy" /> : floor ? formatMoney(floor.net) : "—"
        }
        sub={
          loading ? null : floor ? (
            <>
              <span className="text-muted-foreground tabular-nums">{floor.on}</span>
              {fBadge ? (
                <Badge variant="secondary" size="sm">
                  {fBadge}
                </Badge>
              ) : null}
            </>
          ) : (
            <span className="text-muted-foreground">chủ chưa nói</span>
          )
        }
      />
      <Fact
        name="Mức giữa cùng loại"
        value={loading ? <Skeleton rows={1} name="mức giữa" /> : band ? formatMoney(band.mid) : "—"}
        sub={
          loading ? null : band ? (
            mBadge ? (
              <Badge variant="secondary" size="sm">
                {mBadge}
              </Badge>
            ) : null
          ) : (
            <span className="text-muted-foreground">{noBandWord(state, rows.length)}</span>
          )
        }
      />
    </dl>
  );
}

function FloorField({ state, currentNet, floorText, onFloorText, locked }: SoGiaProps) {
  const previous = floorsFor(state).slice(1, 3);
  const read = readFloor(floorText);
  const said = read?.ok ? floorBadge(read.value, currentNet) : null;
  return (
    <section data-slot="call-floor" aria-label={label("OwnerFloorPrice")}>
      <Field data-invalid={read?.ok === false || undefined}>
        <div className="flex items-baseline justify-between gap-2">
          <FieldLabel htmlFor="call-floor-new">Giá đáy mới</FieldLabel>
          {state !== "tai" && previous.length ? (
            <span className="text-xs text-muted-foreground tabular-nums">
              Trước:{" "}
              {previous.map((f) => `${formatMoney(f.net)} (${f.on.slice(0, 5)})`).join(" · ")}
            </span>
          ) : null}
        </div>
        <div className="max-w-80">
          <InputGroup>
            <InputGroupInput
              id="call-floor-new"
              data-slot="call-floor-new"
              inputMode="decimal"
              disabled={locked}
              placeholder={locked ? "" : "Chủ vừa nói, ví dụ «4,1 tỷ»"}
              value={locked ? "" : floorText}
              onChange={(e) => onFloorText(e.target.value)}
              aria-invalid={read?.ok === false || undefined}
              aria-describedby="call-floor-read"
            />
            <InputGroupAddon align="inline-end">
              <InputGroupText>{label("NetToSeller").toLowerCase()}</InputGroupText>
            </InputGroupAddon>
          </InputGroup>
        </div>
        {read?.ok === false ? (
          <FieldError id="call-floor-read">{read.why}</FieldError>
        ) : (
          <FieldDescription id="call-floor-read" role="status">
            {locked ? (
              `${label("OwnerCallNoAnswer")} — không ghi giá đáy.`
            ) : read?.ok ? (
              <span className="flex flex-wrap items-center gap-1">
                <span className="tabular-nums">
                  = {formatMoneyPrecise(read.value)} · nói hôm nay
                </span>
                {said ? (
                  <Badge variant="secondary" size="sm">
                    {said}
                  </Badge>
                ) : null}
              </span>
            ) : (
              "Lưu cùng cuộc gọi."
            )}
          </FieldDescription>
        )}
      </Field>
    </section>
  );
}

function ScopeInfo({ state }: { state: SoGiaState }) {
  const words =
    (state === "phong-ngu"
      ? `${label("Unit")} này chưa có số phòng ngủ nên liệt cả ${label("Building").toLowerCase()}. `
      : "") +
    `${label("StatusActive")} và ${label("StatusPending")} · chỉ ${label("Unit").toLowerCase()} của sàn · tính theo ${label("NetToSeller").toLowerCase()}`;
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            aria-label={`${label("Unit")} nào được so`}
          />
        }
      >
        <InfoIcon aria-hidden="true" />
      </TooltipTrigger>
      <TooltipContent>{words}</TooltipContent>
    </Tooltip>
  );
}

function CompareList({ state, currentNet }: Pick<SoGiaProps, "state" | "currentNet">) {
  const { rows, band } = compareFor(state);
  const hint =
    state === "tai" || state === "loi" ? null : (
      <>
        {state === "phong-ngu"
          ? `Cả ${label("Building").toLowerCase()} · ${rows.length} ${label("Unit").toLowerCase()}`
          : `S1.05 · 2 ${label("BedroomsTotal").toLowerCase()} · ${rows.length} ${label("Unit").toLowerCase()}`}
        <ScopeInfo state={state} />
      </>
    );
  return (
    <Group slot="call-compare" title="Cùng loại trong toà" hint={hint}>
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
      ) : rows.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          {label("Building")} này chưa có {label("Unit").toLowerCase()} cùng loại đang chào giá.
        </p>
      ) : (
        <>
          {band ? <BandBar band={band} here={currentNet} /> : null}
          <div
            role="table"
            aria-label={`${label("Unit")} cùng loại trong toà`}
            className="text-xs tabular-nums"
          >
            <div role="row" className="flex gap-x-2 py-1 text-muted-foreground">
              <span role="columnheader" className="w-10 shrink-0">
                {label("Unit")}
              </span>
              <span role="columnheader" className="w-12 shrink-0">
                m²
              </span>
              <span role="columnheader" className="min-w-0 flex-1">
                {label("ListPrice")}
              </span>
              <span role="columnheader" className="w-20 shrink-0 text-right">
                {label("NetToSeller")}
              </span>
              <span
                role="columnheader"
                aria-label={label("StandardStatus")}
                className="w-24 shrink-0 text-right"
              />
            </div>
            {rows.map(({ c, net }) => (
              <div key={c.unit} role="row" className="flex items-center gap-x-2 border-t py-1.5">
                <span role="cell" className="w-10 shrink-0 font-medium">
                  {c.unit}
                </span>
                <span role="cell" className="w-12 shrink-0">
                  {c.livingArea}
                </span>
                <span role="cell" className="min-w-0 flex-1">
                  {formatMoney(c.price)}{" "}
                  <span className="text-muted-foreground">{feeWord(c.inclusion)}</span>
                </span>
                <span role="cell" className="w-20 shrink-0 text-right font-medium">
                  {net === null ? (
                    <span className="-my-1 inline-flex">
                      <Tooltip>
                        <TooltipTrigger
                          render={
                            <Button
                              type="button"
                              variant="ghost"
                              size="xs"
                              aria-label="Chưa tính được — thiếu điều kiện phí"
                            />
                          }
                        >
                          chưa tính
                        </TooltipTrigger>
                        <TooltipContent>Chưa tính được — thiếu điều kiện phí</TooltipContent>
                      </Tooltip>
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
    </Group>
  );
}

/** The whole «So giá» tab, «gọn» layout: three numbers, the floor field, then the list. */
export function SoGiaTabGon(p: SoGiaProps) {
  return (
    <div data-slot="call-so-gia" data-layout="gon" className="flex flex-col gap-5">
      <Summary state={p.state} currentNet={p.currentNet} />
      <FloorField {...p} />
      <CompareList state={p.state} currentNet={p.currentNet} />
    </div>
  );
}

/** Beside «Tính giá»: the same two facts as the tab's strip, and the band. */
export function SoGiaCompactGon({ state, currentNet }: Pick<SoGiaProps, "state" | "currentNet">) {
  const floor = state === "tai" ? undefined : floorsFor(state)[0];
  const { rows, band } = compareFor(state);
  const fBadge = floor ? floorBadge(floor.net, currentNet) : null;
  const mBadge = band ? midBadge(currentNet, band.mid) : null;
  return (
    <div
      data-slot="call-so-gia-compact"
      data-layout="gon"
      className="flex flex-col gap-3 rounded-md bg-muted/50 p-3"
    >
      <dl className="grid grid-cols-2 gap-x-4">
        <Fact
          name={label("OwnerFloorPrice")}
          value={floor ? formatMoney(floor.net) : "—"}
          sub={
            floor ? (
              fBadge ? (
                <Badge variant="secondary" size="sm">
                  {fBadge}
                </Badge>
              ) : null
            ) : (
              <span className="text-muted-foreground">chủ chưa nói</span>
            )
          }
        />
        <Fact
          name="Mức giữa cùng loại"
          value={band ? formatMoney(band.mid) : "—"}
          sub={
            band ? (
              mBadge ? (
                <Badge variant="secondary" size="sm">
                  {mBadge}
                </Badge>
              ) : null
            ) : (
              <span className="text-muted-foreground">{noBandWord(state, rows.length)}</span>
            )
          }
        />
      </dl>
      {band ? <BandBar band={band} here={currentNet} /> : null}
    </div>
  );
}
