"use client";
// The project of a unit the catalog does not have (row DT-5): pick one that is there, and only when none fits make a new
// one. The store's one suggestion block (ReUI Autocomplete, T5), composed as the unit-code field composes it. One field,
// three places: the add-unit draft, the record's edit and the assign dialog; the caller draws its label and its error. Choosing a
// row writes nothing, and Enter takes only the row the person has marked.
import { useState } from "react";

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

import { PROJECT_COPY } from "./copy";
import { useProjectSearch } from "./project-search";
import {
  exactIn,
  projectRows,
  projectStatus,
  type ProjectDraft,
  type ProjectRow,
  type ProjectRowGroup,
  type ProjectScope,
} from "./project-suggest";

export interface ProjectFieldProps {
  /** The input's id; the caller's label names it. */
  id: string;
  draft: ProjectDraft;
  onChange: (draft: ProjectDraft) => void;
  invalid?: boolean;
  disabled?: boolean;
  /** What is chosen is being saved: nothing can be typed or chosen, and the cursor stays in the box. */
  readOnly?: boolean;
  /** `catalog`: only projects of the shared catalog, and no way to make one (row DT-11). */
  scope?: ProjectScope;
  /** While nothing is typed, the list opens on what this name finds; it fills nothing in and chooses nothing. */
  suggestFor?: string;
}

export function ProjectField({
  id,
  draft,
  onChange,
  invalid = false,
  disabled = false,
  readOnly = false,
  scope = "all",
  suggestFor = "",
}: ProjectFieldProps) {
  const { typed, pick } = draft;
  const [open, setOpen] = useState(false);
  // Text that is not a choice yet is asked about even once the list is closed: the save needs to know whether it is the
  // name of a project that is there.
  const asked = !disabled && !readOnly && (open || (typed.trim() !== "" && pick === null));
  const { view, retry } = useProjectSearch(typed.trim() || suggestFor, asked, (result) => {
    if (pick === null) onChange({ ...draft, exact: typed.trim() ? exactIn(result, scope) : [] });
  });
  const groups = projectRows(view, typed, scope);
  const status = projectStatus(view, typed, scope);
  const choose = (row: ProjectRow) => {
    if (row.kind === "retry") retry();
    else onChange({ typed: row.pick.name, pick: row.pick, exact: [] });
  };
  return (
    <Autocomplete
      items={groups}
      mode="none"
      openOnInputClick
      readOnly={readOnly}
      value={typed}
      open={open && !readOnly && (groups.length > 0 || status !== null)}
      onOpenChange={setOpen}
      onValueChange={(value, details) => {
        // As the unit-code field: Esc keeps the text and goes on to the panel or the dialog; a row pressed speaks
        // through its own click.
        if (details.reason === "escape-key") {
          details.allowPropagation();
          return;
        }
        if (details.reason === "item-press") return;
        // A space at either end is the same name: the search does not ask again, so what it found, or the row chosen, stays.
        if (value.trim() === typed.trim()) onChange({ ...draft, typed: value });
        else onChange({ typed: value, pick: null, exact: [] });
      }}
      itemToStringValue={(row: ProjectRow) => (row.kind === "pick" ? row.pick.name : typed)}
    >
      <AutocompleteInput
        id={id}
        placeholder={PROJECT_COPY.hint}
        autoComplete="off"
        disabled={disabled}
        aria-invalid={invalid ? true : undefined}
      />
      <AutocompleteContent data-slot="project-suggestions">
        <AutocompleteStatus>{status}</AutocompleteStatus>
        <AutocompleteList>
          {(group: ProjectRowGroup) => (
            <AutocompleteGroup key={group.key} items={[...group.items]}>
              {group.label ? <AutocompleteGroupLabel>{group.label}</AutocompleteGroupLabel> : null}
              <AutocompleteCollection>
                {(row: ProjectRow) => (
                  <AutocompleteItem
                    key={row.key}
                    value={row}
                    data-suggestion={row.kind === "pick" ? row.pick.kind : row.kind}
                    onClick={() => choose(row)}
                  >
                    {row.kind === "retry" ? PROJECT_COPY.retry : row.text}
                  </AutocompleteItem>
                )}
              </AutocompleteCollection>
            </AutocompleteGroup>
          )}
        </AutocompleteList>
      </AutocompleteContent>
    </Autocomplete>
  );
}
