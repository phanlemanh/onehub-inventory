import type { ReactNode } from "react";

import { Field, FieldContent, FieldDescription, FieldError } from "@/components/ui/field";
import { LABELS } from "@/generated/labels";
import { cn } from "@/lib/utils";

export type RecordFieldMode = "read" | "draft" | "edit";

/**
 * T3 (design/behaviors.md, «Trường»): every input of a record line has one height — 44 px below 768 px, 36 px from
 * 768 px. The kit's inputs keep their own look; only their height is raised, by the element that holds them, the way
 * the record panel raises its buttons on a phone. Each class written out in full: Tailwind reads class names from the
 * source text (ruling G-2811-11).
 */
const INPUT_HEIGHT = [
  "[&_[data-slot=input]]:min-h-11",
  "md:[&_[data-slot=input]]:min-h-9",
  "[&_[data-slot=select-trigger]]:min-h-11",
  "md:[&_[data-slot=select-trigger]]:min-h-9",
  "[&_[data-slot=autocomplete-input]]:min-h-11",
  "md:[&_[data-slot=autocomplete-input]]:min-h-9",
].join(" ");

/**
 * The label column of the read record (`Rows` of the unit record): 96 px below 768 px, 112 px from 768 px, muted,
 * normal weight. The read record keeps 16 px between label and value; the kit's horizontal field keeps its own 8 px,
 * so the column adds the other 8 px after itself and the value column starts where the read record's does.
 */
const LABEL_COLUMN =
  "me-2 flex w-24 shrink-0 items-baseline gap-1.5 text-sm leading-5 text-muted-foreground md:w-28";

/**
 * T2: a choice is as wide as the value column, like a text input (the kit's trigger fits its value otherwise), and a
 * long item truncates instead of widening the column (seen at 360 px on the direction choice).
 */
const CONTROL_WIDTH = [
  // Its own content never sets its width: a long choice cannot push the value column wider than its neighbours.
  "contain-inline-size",
  "[&_[data-slot=select-trigger]]:w-full [&_[data-slot=select-trigger]]:min-w-0",
  "[&_[data-slot=select-value]]:block [&_[data-slot=select-value]]:min-w-0 [&_[data-slot=select-value]]:truncate",
].join(" ");

/** In draft and edit, the label and a read-only value sit in the middle of the input's height. */
const BESIDE_INPUT = "min-h-11 items-center md:min-h-9";

/**
 * One label–value line of a record, the same in its three modes: read, draft and edit (design/behaviors.md, «Trường»,
 * T1–T3, T8, T9). The label stays left in a fixed column at every width, 360 px included (T1, T9), so the read record,
 * the draft and the edit state line up; the value column fills the rest and an input in it is as wide as it (T2).
 * An error stands right under its input on the value column's left edge (T8); an optional field says so in a
 * description line, never with a star (T7). In draft and edit, a field the person cannot change passes `readOnly`:
 * its value reads as text, with no input (T4).
 *
 * Built on the kit's horizontal `Field` (its group, its invalid state, its content, error and description); the label
 * is the read record's own column rather than the kit's `FieldLabel`, whose weight would set the edit state apart.
 */
export function RecordField({
  label,
  mode,
  field,
  htmlFor,
  readOnly = false,
  optional = false,
  missing = false,
  error,
  children,
}: {
  /** The line's label, through `label()` of the screen. */
  label: string;
  mode: RecordFieldMode;
  /** The field's key, written as `data-field` like the read record's rows. */
  field?: string;
  /** In draft and edit: the id of the input the label names. */
  htmlFor?: string;
  /** In draft and edit: the value is read text, with no input (T4). */
  readOnly?: boolean;
  /** In draft and edit: the field may stay empty; says so under the input, in the words of the label `OptionalField` (T7). */
  optional?: boolean;
  /** In read: the value is missing; a warning dot before the label, the value muted. */
  missing?: boolean;
  /** In draft and edit: what is wrong with the value, right under the input (T8). */
  error?: string | null;
  /** The value: text in read mode and for a read-only field, else the input. */
  children: ReactNode;
}) {
  const asText = mode === "read" || readOnly;
  const invalid = !asText && Boolean(error);
  const beside = mode === "read" ? null : BESIDE_INPUT;
  const dot =
    missing && mode === "read" ? (
      <span
        data-slot="missing-dot"
        aria-hidden="true"
        className="size-1.5 shrink-0 -translate-y-0.5 self-center rounded-full bg-warning"
      />
    ) : null;
  return (
    <Field
      orientation="horizontal"
      data-slot="record-field"
      data-mode={mode}
      data-field={field}
      data-read-only={readOnly && mode !== "read" ? "" : undefined}
      data-invalid={invalid ? true : undefined}
    >
      {asText ? (
        <div data-slot="record-field-label" className={cn(LABEL_COLUMN, beside)}>
          {dot}
          {label}
        </div>
      ) : (
        <label
          data-slot="record-field-label"
          htmlFor={htmlFor}
          className={cn(LABEL_COLUMN, beside)}
        >
          {label}
        </label>
      )}
      <FieldContent>
        {asText ? (
          <div
            data-slot="record-field-text"
            data-empty={missing ? "" : undefined}
            className={cn(
              "text-sm leading-5 wrap-anywhere",
              missing ? "text-muted-foreground" : null,
              beside ? cn("flex", beside) : null,
            )}
          >
            {children}
          </div>
        ) : (
          <div data-slot="record-field-control" className={cn(INPUT_HEIGHT, CONTROL_WIDTH)}>
            {children}
          </div>
        )}
        {invalid ? <FieldError data-slot="record-field-error">{error}</FieldError> : null}
        {optional && !asText ? (
          <FieldDescription data-slot="record-field-optional">
            {LABELS.OptionalField.pref}
          </FieldDescription>
        ) : null}
      </FieldContent>
    </Field>
  );
}
