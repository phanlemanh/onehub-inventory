"use client";
// The missing details of the call mode (row 14a, AC-6, spec §3.7): one line per detail the listing does not have yet,
// its name on the left, numbered answers on the right; the two free-text details add «Gõ khác…». Tab and Shift+Tab walk
// the lines, a number picks the answer of the line holding the focus (only there), Delete takes it away. With «Không
// nghe máy» the block locks: the answers stay on screen and are not sent (call-mode-rules.ts buildCall).
import { useState, type KeyboardEvent, type ReactNode } from "react";

import { ChoiceButton } from "@/components/candidate/choice-button";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { ConceptCode } from "@/generated/labels";

import { DETAILS_TEXT_LIMIT, FURNISHED_VALUES, OCCUPANT_VALUES } from "../../edit-rules";

import { CALL_MODE_COPY as M } from "./call-mode-copy";
import type { CallDetail, CallDraft } from "./call-mode-rules";

type Word = (code: ConceptCode) => string;

const NAME: Record<CallDetail, ConceptCode> = {
  furnished: "Furnished",
  legalStatus: "LegalStatus",
  financing: "Financing",
  occupantType: "OccupantType",
};

const VALUE_WORD: Record<string, ConceptCode> = {
  Furnished: "FurnishedFull",
  Partially: "FurnishedPartial",
  Unfurnished: "FurnishedNone",
  Owner: "OccupantOwner",
  Tenant: "OccupantTenant",
  Vacant: "OccupantVacant",
};

/** The numbered answers of a detail: the stored value and the words the person reads. */
export function answersOf(detail: CallDetail, w: Word): { value: string; text: string }[] {
  if (detail === "furnished")
    return FURNISHED_VALUES.map((v) => ({ value: v, text: w(VALUE_WORD[v]!) }));
  if (detail === "occupantType")
    return OCCUPANT_VALUES.map((v) => ({ value: v, text: w(VALUE_WORD[v]!) }));
  return M.suggestions[detail].map((s) => ({ value: s, text: s }));
}

const FREE_TEXT: readonly CallDetail[] = ["legalStatus", "financing"];

export function CallMissing({
  missing,
  answers,
  locked,
  saving = false,
  onAnswer,
  w,
}: {
  missing: readonly CallDetail[];
  answers: CallDraft["answers"];
  /** The no-answer outcome is chosen: nothing here is sent. */
  locked: boolean;
  /** The call is on its way: a word typed now would go with its answer. */
  saving?: boolean;
  onAnswer: (detail: CallDetail, value: string | undefined) => void;
  w: Word;
}): ReactNode {
  const [typing, setTyping] = useState<Partial<Record<CallDetail, boolean>>>({});
  if (missing.length === 0)
    return (
      <p
        data-slot="call-missing"
        data-call-missing="done"
        className="text-sm text-muted-foreground"
      >
        {M.missing.done}
      </p>
    );
  const onKey = (detail: CallDetail) => (e: KeyboardEvent<HTMLDivElement>) => {
    // Inside «Gõ khác…» a number is a character, Delete takes a character away.
    if (locked || e.target instanceof HTMLInputElement || e.altKey || e.ctrlKey || e.metaKey)
      return;
    if (/^[1-9]$/.test(e.key)) {
      const pick = answersOf(detail, w)[Number(e.key) - 1];
      if (!pick) return;
      e.preventDefault();
      e.stopPropagation();
      onAnswer(detail, pick.value);
      return;
    }
    if (e.key === "Delete" || e.key === "Backspace") {
      e.preventDefault();
      e.stopPropagation();
      onAnswer(detail, undefined);
    }
  };
  return (
    <div data-slot="call-missing" data-locked={locked || undefined} className="flex flex-col gap-2">
      {locked ? (
        <p data-call-missing="locked" className="text-sm text-muted-foreground">
          {M.missing.locked(w)}
        </p>
      ) : (
        <p className="text-xs text-muted-foreground">{M.missing.hint}</p>
      )}
      {missing.map((detail) => {
        const options = answersOf(detail, w);
        const chosen = answers[detail];
        const typed = chosen !== undefined && !options.some((o) => o.value === chosen);
        return (
          <div
            key={detail}
            data-call-detail={detail}
            tabIndex={locked ? -1 : 0}
            role="group"
            aria-label={w(NAME[detail])}
            aria-disabled={locked || undefined}
            onKeyDown={onKey(detail)}
            className={`flex flex-col gap-1.5 rounded-md p-1 outline-none focus-visible:ring-(length:--focus-ring-width) focus-visible:ring-ring ${locked ? "opacity-60" : ""}`}
          >
            <span className="text-xs text-muted-foreground">{w(NAME[detail])}</span>
            <div className="flex flex-wrap gap-1.5">
              {options.map((o, i) => (
                <ChoiceButton
                  key={o.value}
                  size="sm"
                  tabIndex={-1}
                  disabled={locked}
                  wraps
                  chosen={chosen === o.value}
                  aria-pressed={chosen === o.value}
                  onClick={() => onAnswer(detail, chosen === o.value ? undefined : o.value)}
                >
                  {i + 1}. {o.text}
                </ChoiceButton>
              ))}
              {FREE_TEXT.includes(detail) && !typing[detail] && !typed ? (
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  tabIndex={-1}
                  disabled={locked}
                  onClick={() => setTyping((t) => ({ ...t, [detail]: true }))}
                >
                  {M.missing.typeOther}
                </Button>
              ) : null}
            </div>
            {FREE_TEXT.includes(detail) && (typing[detail] || typed) ? (
              <Input
                data-call-field={detail}
                maxLength={DETAILS_TEXT_LIMIT}
                disabled={locked}
                aria-label={w(NAME[detail])}
                value={chosen ?? ""}
                readOnly={saving}
                onChange={(e) =>
                  onAnswer(detail, e.target.value === "" ? undefined : e.target.value)
                }
              />
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
