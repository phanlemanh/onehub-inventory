"use client";
// The unit-code input with its suggestions (roadmap row 12, T5): the store's one suggestion block, ReUI Autocomplete
// (VP10-4, Hỏi-1), composed as the showcase /proto/ho-so-can composes it — the near group carries its title in the list
// itself. One input, two places: the new-unit draft and «Gắn sang căn khác». The server answers the search, so the list
// is never filtered here; Enter takes the highlighted row, ↑↓ move between rows.
import { useState } from "react";

import { RecordField } from "@/components/candidate/record-field";
import {
  Autocomplete,
  AutocompleteCollection,
  AutocompleteContent,
  AutocompleteGroup,
  AutocompleteGroupLabel,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteList,
  AutocompleteStatus,
} from "@/components/reui/autocomplete";

import type { FoundUnit, UnitSearch } from "../../unit-search-types";

import { useUnitSearch } from "./draft-search";
import {
  soleUnit,
  statusLine,
  suggestionGroups,
  suggestionText,
  type Suggestion,
  type SuggestionGroup,
} from "./draft-suggest";

/** The code input's sample, the shape of a catalog code. */
const SAMPLE_CODE = "S1.05-1260";

export interface UnitCodeFieldProps {
  /** The input's id; the label names it. */
  id: string;
  /** «Mã căn», from the label table. */
  label: string;
  /** The code as typed (the caller keeps it). */
  code: string;
  onType: (code: string) => void;
  /** A unit chosen in the list, or the sole unit of the code; `code` is what goes in the input. */
  onChoose: (unit: FoundUnit, code: string) => void;
  /** Whether a unit is chosen now: a sole unit is chosen by itself only while none is. */
  chosen: boolean;
  /** The draft's way to a unit made by hand; absent, the list offers catalog units only (the move). */
  onByHand?: (code: string) => void;
  /** What is wrong with the code, right under the input (T8). */
  error?: string | null;
  disabled?: boolean;
  /** Row 12b: the list opens with the input, for a code the draft opened with (the add row's Enter). */
  openAtStart?: boolean;
}

/** The value a row puts in the input: a unit's code; any other row leaves the typed text. */
const rowText = (typed: string) => (s: Suggestion) => (s.kind === "unit" ? s.code : typed);

export function UnitCodeField({
  id,
  label,
  code,
  onType,
  onChoose,
  chosen,
  onByHand,
  error,
  disabled = false,
  openAtStart = false,
}: UnitCodeFieldProps) {
  const byHand = onByHand !== undefined;
  const [open, setOpen] = useState(openAtStart);
  // A sole unit chosen by itself closes the list: what the state shows next stands right under the input (its read
  // rows, or «<mã> đã có tin đang mở» with «Mở hồ sơ»), and an open list would lie over it and take its clicks.
  const choosesSole = (result: UnitSearch) => {
    if (chosen) return;
    const sole = soleUnit(result, code, byHand);
    if (!sole) return;
    onChoose(sole, code);
    setOpen(false);
  };
  const { view, retry } = useUnitSearch(code, choosesSole);
  const typed = code.trim();
  const groups = suggestionGroups(view, typed, byHand);
  const status = statusLine(view, typed, byHand);
  const pick = (s: Suggestion) => {
    if (s.kind === "retry") retry();
    else if (s.kind === "manual") onByHand?.(s.code);
    else onChoose(s.unit, s.code);
  };
  return (
    <RecordField
      label={label}
      mode="draft"
      field="Listing.unitNumber"
      htmlFor={id}
      error={error ?? null}
    >
      <Autocomplete
        items={groups}
        mode="none"
        value={code}
        open={open && (groups.length > 0 || status !== null)}
        onOpenChange={setOpen}
        onValueChange={(value, details) => {
          // A row pressed says what it does through its own click; the input keeps the typed text until then. Esc with
          // the list closed would empty the input and drop the chosen unit; the draft keeps them and the Esc goes on to
          // the panel, which asks before dropping what was typed (X1).
          if (details.reason === "escape-key") {
            details.allowPropagation();
            return;
          }
          if (details.reason === "item-press") return;
          onType(value);
        }}
        itemToStringValue={rowText(code)}
      >
        <AutocompleteInput
          id={id}
          placeholder={SAMPLE_CODE}
          autoComplete="off"
          disabled={disabled}
          aria-invalid={error ? true : undefined}
        />
        <AutocompleteContent data-slot="unit-code-suggestions">
          <AutocompleteStatus>{status}</AutocompleteStatus>
          <AutocompleteList>
            {(group: SuggestionGroup) => (
              <AutocompleteGroup key={group.key} items={[...group.items]}>
                {group.label ? (
                  <AutocompleteGroupLabel>{group.label}</AutocompleteGroupLabel>
                ) : null}
                <AutocompleteCollection>
                  {(s: Suggestion) => (
                    <AutocompleteItem
                      key={s.key}
                      value={s}
                      data-suggestion={s.kind}
                      onClick={() => pick(s)}
                    >
                      {suggestionText(s)}
                    </AutocompleteItem>
                  )}
                </AutocompleteCollection>
              </AutocompleteGroup>
            )}
          </AutocompleteList>
        </AutocompleteContent>
      </Autocomplete>
    </RecordField>
  );
}
