"use client";
// The questions of the import's third step (rows 11 and NT-C): a value the machine could not place, with the reason it
// asks, and the row to take where one unit stands on several rows.
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { label } from "@/modules/company-config";

import type { Choices } from "../mark";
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

/** One spelling the machine asks about, with the reason it asks and a box to answer it. */
function ValueBox({
  question: q,
  marked,
  choices,
  choose,
}: ValueQuestionsProps & { question: ValueQuestion }) {
  const column = marked.columns[q.column]!;
  // The answer to a doubt about one cell mends this file; it is no way of writing the company should learn.
  const doubt = isAskedReason(q.why) ? q.why : null;
  return (
    <fieldset className={BOX}>
      <legend className={LEGEND}>{C.inColumn(q.raw, column.header, q.cells)}</legend>
      <p className="text-muted-foreground text-sm" data-slot="ly-do">
        {doubt ? C.askedWhy(doubt, column.facts?.priceMedian) : C.unreadWhy(q.why)}
      </p>
      <Input
        aria-label={q.raw}
        defaultValue={choices.values[q.key]?.value ?? ""}
        onBlur={(e) =>
          choose({
            ...choices,
            values: {
              ...choices.values,
              [q.key]: { value: e.target.value.trim() || null, remember: doubt === null },
            },
          })
        }
      />
    </fieldset>
  );
}
