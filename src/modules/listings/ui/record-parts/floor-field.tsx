"use client";
// «Giá đáy mới» (row 14b, can-cu-tra-gia, AC-6): the floor the owner just named, net to seller, saved with the call in
// the one request of «Lưu cuộc gọi». It lives in the call mode's draft, so a tab change keeps it; it never takes the
// focus by itself, and H G B K are letters while the cursor is in it (the call mode's «ô chữ» rule of row 14a). Locked
// with its reason under NoAnswer. Shown only to whom the floor door answers: a 403 shows no number and no field.
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "@/components/ui/input-group";
import type { ConceptCode } from "@/generated/labels";
import { formatDate, formatMoney, formatMoneyPrecise } from "@/lib/format";

import { floorUnread } from "./call-mode-copy";
import { readFloor } from "./call-mode-rules";
import { COMPARE_COPY as C } from "./compare-copy";
import type { FloorPricesBody, Load } from "./compare-load";
import { againstUnit, DiffBadge, Failed } from "./compare-parts";

/** Where the floor field's reading sits, for aria-describedby. */
const READ_ID = "call-floor-read";

export interface FloorFieldProps {
  floors: Load<FloorPricesBody>;
  draft: string;
  onDraft: (text: string) => void;
  /** NoAnswer is chosen: nothing to record. */
  locked: boolean;
  /** The call is on its way: a word typed now would go with its answer. */
  saving?: boolean | undefined;
  subjectNet: number | null;
  w: (code: ConceptCode) => string;
}

/** «05/12» of a stated day. */
const shortDay = (day: string) => formatDate(day).slice(0, 5);

export function FloorField({
  floors,
  draft,
  onDraft,
  locked,
  saving,
  subjectNet,
  w,
}: FloorFieldProps) {
  if (floors.state === "forbidden") return null;
  const read = locked ? null : readFloor(draft);
  const previous = floors.state === "ready" ? floors.data.items.slice(1, 3) : [];
  const wrong = read !== null && !read.ok;
  return (
    <section
      data-slot="call-floor"
      aria-label={w("OwnerFloorPrice")}
      className="flex flex-col gap-2"
    >
      {floors.state === "error" ? (
        <Failed slot="call-floor-failed" text={C.failed.floor} retry={floors.retry} />
      ) : null}
      <Field data-invalid={wrong || undefined} data-disabled={locked || undefined}>
        <div className="flex items-baseline justify-between gap-2">
          <FieldLabel htmlFor="call-floor-new">{C.field.label}</FieldLabel>
          {previous.length > 0 ? (
            <span
              data-slot="call-floor-previous"
              className="text-xs text-muted-foreground tabular-nums"
            >
              {C.field.previous(
                previous.map((f) => ({
                  money: formatMoney(f.netAmount),
                  day: shortDay(f.statedOn),
                })),
              )}
            </span>
          ) : null}
        </div>
        <div className="max-w-80">
          {/* Locked, the whole group is an inactive control, as the locked groups of «Còn thiếu» are. */}
          <InputGroup aria-disabled={locked || undefined}>
            <InputGroupInput
              id="call-floor-new"
              data-call-field="floor"
              inputMode="decimal"
              autoComplete="off"
              disabled={locked}
              placeholder={locked ? "" : C.field.placeholder}
              value={locked ? "" : draft}
              readOnly={saving}
              onChange={(e) => onDraft(e.target.value)}
              aria-invalid={wrong || undefined}
              aria-describedby={READ_ID}
            />
            <InputGroupAddon align="inline-end">
              <InputGroupText>{C.field.suffix(w)}</InputGroupText>
            </InputGroupAddon>
          </InputGroup>
        </div>
        {read !== null && !read.ok ? (
          <FieldError id={READ_ID}>
            {read.problem === "floor-range" ? C.field.range : floorUnread(draft)}
          </FieldError>
        ) : (
          <FieldDescription id={READ_ID} role="status" data-slot="call-floor-read">
            {locked ? (
              C.field.locked(w)
            ) : read?.ok ? (
              <span className="flex flex-wrap items-center gap-1">
                <span className="tabular-nums">{C.field.read(formatMoneyPrecise(read.value))}</span>
                <DiffBadge text={againstUnit(read.value, subjectNet)} />
              </span>
            ) : (
              C.field.hint
            )}
          </FieldDescription>
        )}
      </Field>
    </section>
  );
}
