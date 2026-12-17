"use client";
// The questions of the import's third step (rows 11 and NT-C): a value the machine could not place, with the reason it
// asks, one line for cells that hold personal data, two buttons for a cell that may hold a phone number, and the row to
// take where one unit stands on several rows.
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { label } from "@/modules/company-config";

import { PUT_IN_LISTING, type Choices } from "../mark";
import { isAskedReason, type MarkedTable, type Question, type ValueQuestion } from "../table";
import { IMPORT_COPY as C } from "./copy";

const BOX = "flex min-w-0 flex-col gap-2 rounded-xl border px-4 py-3";
const LEGEND = "px-1 text-sm wrap-break-word";
/** A unit on more rows than this shows the first ones and the one taken; a word typed in the code column can have 200. */
const ROWS_SHOWN = 8;

interface ValueQuestionsProps {
  marked: MarkedTable;
  choices: Choices;
  choose: (next: Choices) => void;
}

export function ValueQuestions({ marked, choices, choose }: ValueQuestionsProps) {
  const questions = marked.questions.filter((q) => q.kind !== "column");
  return (
    <div className="flex flex-col gap-3">
      {questions.length === 0 ? <p>{C.noQuestion}</p> : null}
      {questions.some((q) => q.kind === "unit-repeated") ? (
        <p className="text-muted-foreground text-sm">{C.rowsCounted}</p>
      ) : null}
      {questions.map((q) => (
        <QuestionBox
          key={keyOf(q)}
          question={q}
          marked={marked}
          choices={choices}
          choose={choose}
        />
      ))}
    </div>
  );
}

function keyOf(q: Question): string {
  switch (q.kind) {
    case "value":
      return `value|${q.key}`;
    case "personal":
      return `personal|${q.column}|${q.why}`;
    case "unit-many":
      return `many|${q.code}`;
    case "unit-repeated":
      return `repeated|${q.key}`;
    case "column":
      return `column|${q.column}`;
    case "unit-missing":
      return "missing";
  }
}

function QuestionBox({
  question: q,
  marked,
  choices,
  choose,
}: ValueQuestionsProps & { question: Question }) {
  const answer = (key: string, value: string | null, remember: boolean) =>
    choose({ ...choices, values: { ...choices.values, [key]: { value, remember } } });
  switch (q.kind) {
    case "value":
      return <ValueBox question={q} marked={marked} choices={choices} choose={choose} />;
    case "personal":
      return (
        <p
          className="rounded-xl border px-4 py-3 text-sm wrap-break-word"
          data-slot="du-lieu-nguoi"
        >
          {C.personalCells(marked.columns[q.column]!.header, q.why, q.cells)}
        </p>
      );
    case "unit-repeated": {
      const shown = q.rows.filter((row, i) => i < ROWS_SHOWN || row === q.picked);
      const hidden = q.rows.length - shown.length;
      return (
        <fieldset className={BOX} data-slot="ma-trung">
          <legend className={LEGEND}>{C.repeatedUnit(q.code, shown, hidden)}</legend>
          <div className="flex flex-wrap items-center gap-2">
            {shown.map((row) => (
              <Button
                key={row}
                size="sm"
                variant={row === q.picked ? "secondary" : "outline"}
                aria-pressed={row === q.picked}
                onClick={() => answer(q.key, String(row + 1), false)}
              >
                {C.rowNumber(row)}
              </Button>
            ))}
            {hidden > 0 ? (
              <span className="text-muted-foreground text-sm">{C.moreRows(hidden)}</span>
            ) : null}
          </div>
        </fieldset>
      );
    }
    case "unit-many":
      return (
        <fieldset className="flex min-w-0 flex-wrap gap-2 rounded-xl border px-4 py-3">
          <legend className={LEGEND}>{C.inColumn(q.code, label("Unit"), q.cells)}</legend>
          {q.unitKeys.map((k) => (
            <Button
              key={k}
              size="sm"
              variant="outline"
              onClick={() =>
                choose({
                  ...choices,
                  units: {
                    ...choices.units,
                    [q.code.toLowerCase()]: { unitKey: k, remember: true },
                  },
                })
              }
            >
              {k}
            </Button>
          ))}
        </fieldset>
      );
    case "unit-missing":
      return (
        <p className="rounded-xl border px-4 py-3 text-sm wrap-break-word">
          {`${C.pendingDefault}: ${q.codes.slice(0, 5).join(", ")}${q.codes.length > 5 ? "…" : ""} · ${C.cells(q.cells)}`}
        </p>
      );
    case "column":
      return null;
  }
}

/**
 * One spelling the machine asks about. A cell that may hold a phone number has two buttons, «left out» pressed until the
 * person takes it in; taken in, it may still have its column's own question, with a box to answer it like any other.
 */
function ValueBox({
  question: q,
  marked,
  choices,
  choose,
}: ValueQuestionsProps & { question: ValueQuestion }) {
  const column = marked.columns[q.column]!;
  // The answer to a doubt about one cell mends this file; it is no way of writing the company should learn.
  const doubt = isAskedReason(q.why) ? q.why : null;
  const { [q.key]: sent, ...others } = choices.values;
  const typed = sent?.value && sent.value !== PUT_IN_LISTING ? sent.value : "";
  const answer = (value: string | null, remember: boolean) =>
    choose({ ...choices, values: { ...others, [q.key]: { value, remember } } });
  const mayBePhone = q.putIn !== undefined;
  return (
    <fieldset className={BOX} data-slot={mayBePhone ? "khong-chac" : undefined}>
      <legend className={LEGEND}>{C.inColumn(q.raw, column.header, q.cells)}</legend>
      {mayBePhone ? (
        <>
          <p className="text-muted-foreground text-sm" data-slot="ly-do">
            {C.askedWhy("phone-maybe")}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              variant={q.putIn ? "outline" : "secondary"}
              aria-pressed={!q.putIn}
              onClick={() => choose({ ...choices, values: others })}
            >
              {C.leaveOut}
            </Button>
            <Button
              size="sm"
              variant={q.putIn ? "secondary" : "outline"}
              aria-pressed={q.putIn}
              onClick={() => answer(PUT_IN_LISTING, false)}
            >
              {C.putIn}
            </Button>
          </div>
        </>
      ) : null}
      {q.why === "phone-maybe" ? null : (
        <>
          <p className="text-muted-foreground text-sm" data-slot="ly-do">
            {doubt ? C.askedWhy(doubt, column.facts?.priceMedian) : C.unreadWhy(q.why)}
          </p>
          <Input
            aria-label={q.raw}
            defaultValue={typed}
            onBlur={(e) => {
              const value = e.target.value.trim();
              // Leaving the box empty says nothing: it must not take back «Đưa vào tin».
              if (value || !mayBePhone) answer(value || null, doubt === null && !mayBePhone);
            }}
          />
        </>
      )}
    </fieldset>
  );
}
