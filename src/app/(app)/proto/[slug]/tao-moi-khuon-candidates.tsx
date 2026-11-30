"use client";

// The two ReUI candidates for the unit-code field of slice VP10-4 (khuon-tao-moi-va-luat-truong), shown side by side at
// its scope gate. Both take the same options, the same unit line and the same group heading, so the pictures differ only
// by the control: ReUI Autocomplete (as in c-autocomplete-8, groups and labels) and the shadcn Combobox ReUI composes in
// c-combobox-7 (grouped options). The list opens with the page, as if the person had just typed, so both are seen at
// the same moment. The field the owner picks becomes the store's suggest field (src/components/candidate).
import { useState, type ReactNode } from "react";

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
  ComboboxCollection,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList,
} from "@/components/ui/combobox";

export type UnitOption = {
  key: string;
  code: string;
  building: string;
  floor: string;
  area: number;
};

type Props = {
  id: string;
  code: string;
  onCode: (code: string) => void;
  options: UnitOption[];
  heading?: string;
  empty: ReactNode;
  placeholder: string;
  chosen: string | null;
  onPick: (key: string) => void;
  line: (unit: UnitOption) => ReactNode;
};

/** ReUI Autocomplete: free text that suggests matches; picking fills the code, a code not in the list stays typed. */
export function AutocompleteUnitField(p: Props) {
  const [open, setOpen] = useState(p.code.trim() !== "");
  return (
    <Autocomplete
      items={p.options}
      value={p.code}
      onValueChange={(v) => {
        p.onCode(v);
        const hit = p.options.find((u) => u.code === v);
        if (hit) p.onPick(hit.key);
      }}
      itemToStringValue={(u) => u.code}
      filter={null}
      open={open && p.code.trim() !== ""}
      onOpenChange={setOpen}
    >
      <AutocompleteInput id={p.id} placeholder={p.placeholder} />
      <AutocompleteContent>
        <AutocompleteEmpty>{p.empty}</AutocompleteEmpty>
        <AutocompleteGroup items={p.options}>
          {p.heading ? <AutocompleteGroupLabel>{p.heading}</AutocompleteGroupLabel> : null}
          <AutocompleteList>
            {(u: UnitOption) => (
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

/** shadcn Combobox as ReUI's grouped example c-combobox-7 composes it: picks and keeps one unit of the list. */
export function ComboboxUnitField(p: Props) {
  const value = p.options.find((u) => u.key === p.chosen) ?? null;
  const [open, setOpen] = useState(p.code.trim() !== "");
  return (
    <Combobox
      items={p.options}
      value={value}
      onValueChange={(u) => {
        if (u) p.onPick(u.key);
      }}
      inputValue={p.code}
      onInputValueChange={(v) => p.onCode(v)}
      itemToStringLabel={(u) => u.code}
      filter={null}
      open={open}
      onOpenChange={setOpen}
    >
      <ComboboxInput id={p.id} placeholder={p.placeholder} />
      <ComboboxContent>
        <ComboboxEmpty>{p.empty}</ComboboxEmpty>
        <ComboboxList>
          <ComboboxGroup items={p.options}>
            {p.heading ? <ComboboxLabel>{p.heading}</ComboboxLabel> : null}
            <ComboboxCollection>
              {(u: UnitOption) => (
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
