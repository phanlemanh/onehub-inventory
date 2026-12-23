"use client";
// The search input of a unit with its suggestions (roadmap row 12, T5; row DT-6, AC-1, AC-2): the store's one suggestion
// block, ReUI Autocomplete (VP10-4, Hỏi-1), composed as the showcase /proto/ho-so-can composes it. One input, two places:
// the new-unit draft and «Gắn sang căn khác». The server answers the search, so the list is never filtered here; Enter
// takes the highlighted row, ↑↓ move between rows.

import { RecordField } from "@/components/candidate/record-field";
import { Autocomplete, AutocompleteInput } from "@/components/reui/autocomplete";

import type { FoundUnit, UnitKeeper, UnitSearch } from "../../unit-search-types";

import { PLACE_COPY } from "../place-copy";
import type { PlaceAt } from "./draft-rules";
import { useListOpen } from "./draft-asked";
import { useUnitSearch } from "./draft-search";
import { keeperOf, soleUnit, statusLine, suggestionGroups, type Suggestion } from "./draft-suggest";
import { SuggestionList } from "./draft-suggest-list";

export interface UnitCodeFieldProps {
  /** The input's id; the label names it. */
  id: string;
  /** The label over the input, from the label table. */
  label: string;
  /** The text as typed (the caller keeps it). */
  code: string;
  onType: (code: string) => void;
  /**
   * A unit chosen in the list, or the sole unit of the code; `code` is what goes in the input, `keeper` who keeps its
   * open listing (null: nobody).
   */
  onChoose: (unit: FoundUnit, code: string, keeper: UnitKeeper | null) => void;
  /** Whether a unit is chosen now: a sole unit is chosen by itself only while none is. */
  chosen: boolean;
  /** The draft's way to the three fields of a place, from a project or a tower when one was picked; absent, the list offers catalog units only (the move). */
  onByHand?: (at: PlaceAt) => void;
  /** What is wrong with the code, right under the input (T8). */
  error?: string | null;
  disabled?: boolean;
  /** Row 12b: the list opens with the input, for a code the draft opened with (the add row's Enter). */
  openAtStart?: boolean;
}

/** The value a row puts in the input: a unit's code; any other row leaves the typed text. */
const rowText = (typed: string) => (s: Suggestion) => (s.kind === "unit" ? s.code : typed);

/** Where a picked row starts the place from. */
export const placeAt = (
  s: Extract<Suggestion, { kind: "project" | "building" | "place" }>,
): PlaceAt =>
  s.kind === "project"
    ? { project: s.project }
    : s.kind === "building"
      ? { project: s.building.project, building: s.building.name }
      : {};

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
  const byPlace = onByHand !== undefined;
  const { open, setOpen, again, onOpenChange, onLeave } = useListOpen(openAtStart);
  // A sole unit chosen by itself closes the list: what the state shows next stands right under the input (its read
  // rows, or «<mã> đã có tin đang mở» with «Mở hồ sơ»), and an open list would lie over it and take its clicks.
  const choosesSole = (result: UnitSearch) => {
    if (chosen) return;
    const sole = soleUnit(result, code, byPlace);
    if (!sole) return;
    onChoose(sole, code, keeperOf(sole, result.keepers));
    setOpen(false);
  };
  const { view, retry } = useUnitSearch(code, choosesSole, byPlace);
  const typed = code.trim();
  const groups = suggestionGroups(view, typed, byPlace);
  const status = statusLine(view, typed, byPlace);
  const shown = open && (groups.length > 0 || status !== null);
  const pick = (s: Suggestion) => {
    if (s.kind === "retry") {
      again();
      retry();
    } else if (s.kind === "unit") onChoose(s.unit, s.code, s.keeper);
    else onByHand?.(placeAt(s));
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
        open={shown}
        onOpenChange={onOpenChange}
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
          placeholder={PLACE_COPY.searchHint()}
          autoComplete="off"
          disabled={disabled}
          onBlur={() => onLeave(shown)}
          aria-invalid={error ? true : undefined}
        />
        <SuggestionList status={status} onPick={pick} />
      </Autocomplete>
    </RecordField>
  );
}
