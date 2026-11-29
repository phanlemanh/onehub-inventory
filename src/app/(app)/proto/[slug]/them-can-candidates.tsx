"use client";

// ReUI candidates for the unit-code search of roadmap row 12 (them-can), shown side by side at its scope gate
// (owner, 29/11: «Bày ứng viên»). Each one takes the same results as the store's Command field and the same unit line,
// so the pictures differ only by the control. The real field is built from the one the owner picks.
import type { ReactNode } from "react";

import {
  Autocomplete,
  AutocompleteContent,
  AutocompleteEmpty,
  AutocompleteGroup,
  AutocompleteGroupLabel,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteList,
} from "@/components/reui/autocomplete";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxCollection,
  ComboboxGroup,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList,
} from "@/components/ui/combobox";

export type CandidateUnit = { key: string; code: string };

type Props<U extends CandidateUnit> = {
  id: string;
  code: string;
  onCode: (code: string) => void;
  units: U[];
  heading?: string;
  empty: ReactNode;
  placeholder: string;
  chosen: string | null;
  onPick: (key: string) => void;
  line: (unit: U) => ReactNode;
  open: boolean;
};

/** ReUI Autocomplete (@reui/autocomplete): free text that suggests matches; picking fills the code. */
export function AutocompleteCodeField<U extends CandidateUnit>(p: Props<U>) {
  return (
    <Autocomplete
      items={p.units}
      value={p.code}
      onValueChange={(v) => {
        p.onCode(v);
        const hit = p.units.find((u) => u.code === v);
        if (hit) p.onPick(hit.key);
      }}
      itemToStringValue={(u) => u.code}
      filter={null}
      open={p.open && p.code.trim() !== ""}
    >
      <AutocompleteInput id={p.id} placeholder={p.placeholder} autoFocus />
      <AutocompleteContent>
        <AutocompleteEmpty>{p.empty}</AutocompleteEmpty>
        <AutocompleteGroup items={p.units}>
          {p.heading ? <AutocompleteGroupLabel>{p.heading}</AutocompleteGroupLabel> : null}
          <AutocompleteList>
            {(u: U) => (
              <AutocompleteItem key={u.key} value={u}>
                {p.line(u)}
              </AutocompleteItem>
            )}
          </AutocompleteList>
        </AutocompleteGroup>
      </AutocompleteContent>
    </Autocomplete>
  );
}

/** shadcn Combobox, as ReUI's grouped example c-combobox-6 uses it: picks and keeps one unit. */
export function ComboboxCodeField<U extends CandidateUnit>(p: Props<U>) {
  const value = p.units.find((u) => u.key === p.chosen) ?? null;
  return (
    <Combobox
      items={p.units}
      value={value}
      onValueChange={(u) => {
        if (u) p.onPick(u.key);
      }}
      inputValue={p.code}
      onInputValueChange={(v) => p.onCode(v)}
      itemToStringLabel={(u) => u.code}
      filter={null}
      open={p.open && p.code.trim() !== "" && value === null}
    >
      <ComboboxInput id={p.id} placeholder={p.placeholder} autoFocus showClear />
      <ComboboxContent>
        <ComboboxEmpty>{p.empty}</ComboboxEmpty>
        <ComboboxList>
          <ComboboxGroup items={p.units}>
            {p.heading ? <ComboboxLabel>{p.heading}</ComboboxLabel> : null}
            <ComboboxCollection>
              {(u: U) => (
                <ComboboxItem key={u.key} value={u}>
                  {p.line(u)}
                </ComboboxItem>
              )}
            </ComboboxCollection>
          </ComboboxGroup>
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}
