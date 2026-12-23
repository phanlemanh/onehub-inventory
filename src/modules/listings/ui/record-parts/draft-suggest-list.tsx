"use client";
// The open list of the search input (T5: the store's one suggestion block, ReUI Autocomplete), drawn once for the three
// places that search: the draft, «Gắn sang căn khác» and the inventory's add row. A row found by its place has a second
// line that says where it is (row DT-6, AC-1).
import {
  AutocompleteCollection,
  AutocompleteContent,
  AutocompleteGroup,
  AutocompleteGroupLabel,
  AutocompleteItem,
  AutocompleteList,
  AutocompleteStatus,
} from "@/components/reui/autocomplete";

import {
  suggestionDetail,
  suggestionText,
  type Suggestion,
  type SuggestionGroup,
} from "./draft-suggest";

/** One row's words: one line, or its name with what tells it apart under it. */
export function RowWords({ text, detail }: { text: string; detail: string | null }) {
  if (detail === null) return text;
  return (
    <span className="flex min-w-0 flex-col">
      <span>{text}</span> <span className="text-xs text-muted-foreground">{detail}</span>
    </span>
  );
}

export function SuggestionList({
  status,
  onPick,
}: {
  status: string | null;
  onPick: (s: Suggestion) => void;
}) {
  return (
    <AutocompleteContent data-slot="unit-code-suggestions">
      <AutocompleteStatus>{status}</AutocompleteStatus>
      <AutocompleteList>
        {(group: SuggestionGroup) => (
          <AutocompleteGroup key={group.key} items={[...group.items]}>
            {group.label ? <AutocompleteGroupLabel>{group.label}</AutocompleteGroupLabel> : null}
            <AutocompleteCollection>
              {(s: Suggestion) => (
                <AutocompleteItem
                  key={s.key}
                  value={s}
                  data-suggestion={s.kind}
                  onClick={() => onPick(s)}
                >
                  <RowWords text={suggestionText(s)} detail={suggestionDetail(s)} />
                </AutocompleteItem>
              )}
            </AutocompleteCollection>
          </AutocompleteGroup>
        )}
      </AutocompleteList>
    </AutocompleteContent>
  );
}
