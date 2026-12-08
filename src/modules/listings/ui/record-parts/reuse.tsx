"use client";
// Draft slot of the unit record template (design/patterns/ho-so-can.md, draft state): in the unit's listings part of a
// new record, taking back what the unit's last listing said.
// Filled by row 12 `them-can` (hàng 12). Only that row edits this file; the record frame reads it through ./order.ts.
//
// Only when the chosen unit has a closed listing in the company (AC-12): one line «<status> · <day> · <price>» of the
// latest one, and the box «Lấy lại thông tin lần chào trước» — ticked to start for a withdrawn listing, not for a sold
// one (reuseByDefault, owner at Gate 1.5). Ticked with the price empty, the price takes the previous one, editable.
import { useId, type ReactNode } from "react";

import { Checkbox } from "@/components/ui/checkbox";

import { DRAFT_COPY } from "./draft-copy";
import { previousLine, reuseOn, withReuse } from "./draft-rules";
import { updateDraft, useDraft } from "./draft-state";

/** The unit's listings part of the draft: nothing until the chosen unit has a closed listing. */
export function RecordReuse(): ReactNode {
  const draft = useDraft();
  const id = useId();
  const previous = draft.chosen?.previous;
  if (!previous) return null;
  return (
    <div data-slot="draft-previous" className="flex flex-col gap-2">
      <p className="text-sm">{previousLine(previous)}</p>
      <label htmlFor={id} className="flex min-h-11 items-center gap-2 text-sm md:min-h-9">
        <Checkbox
          id={id}
          checked={reuseOn(draft)}
          disabled={draft.saving}
          onCheckedChange={(on) => updateDraft((s) => withReuse(s, on === true))}
        />
        {DRAFT_COPY.reuse}
      </label>
    </div>
  );
}
