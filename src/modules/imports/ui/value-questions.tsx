"use client";
// The questions of the import's third step (rows 11 and NT-C): a value the machine could not place, with the reason it
// asks, and the row to take where one unit stands on several rows.
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { label } from "@/modules/company-config";

import { answerSpelling, type Choices } from "../mark";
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
    case "status-proposal":
      return `proposal|${q.signal}`;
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
    // Row NT-C3: the sale proposal gets its own box with Task 7; until then the screen shows nothing for it.
    case "status-proposal":
      return null;
  }
}

/** How many other spellings of a group the question names; the rest are answered with it all the same. */
const SPELLINGS_SHOWN = 3;

/**
 * One value the machine asks about, with the reason it asks: a group of spellings of a closed column is answered with one
 * button for all its spellings (row NT-C2); a free column or a doubt about one cell keeps a box to type the answer.
 */
function ValueBox(props: ValueQuestionsProps & { question: ValueQuestion }) {
  const { question: q, marked } = props;
  const column = marked.columns[q.column]!;
  // The answer to a doubt about one cell mends this file; it is no way of writing the company should learn.
  const doubt = isAskedReason(q.why) ? q.why : null;
  const others = (q.spellings ?? []).slice(1, 1 + SPELLINGS_SHOWN).map((s) => s.raw);
  return (
    <fieldset className={BOX}>
      <legend className={LEGEND}>{C.inColumn(q.raw, column.header, q.cells)}</legend>
      {others.length > 0 ? (
        <p className="text-muted-foreground text-sm wrap-break-word">{C.alsoWritten(others)}</p>
      ) : null}
      <p className="text-muted-foreground text-sm" data-slot="ly-do">
        {doubt ? C.askedWhy(doubt, column.facts?.priceMedian) : C.unreadWhy(q.why)}
      </p>
      {!doubt && q.spellings && q.options && q.options.length > 0 ? (
        <GroupButtons {...props} spellings={q.spellings} options={q.options} />
      ) : (
        <TypedAnswer {...props} remember={doubt === null} />
      )}
    </fieldset>
  );
}

/** One button for each value of the column and one to keep the words: a click answers every spelling of the group. */
function GroupButtons({
  question: q,
  choices,
  choose,
  spellings,
  options,
}: ValueQuestionsProps & {
  question: ValueQuestion;
  spellings: NonNullable<ValueQuestion["spellings"]>;
  options: NonNullable<ValueQuestion["options"]>;
}) {
  const current = choices.values[q.key];
  const answer = (value: string | null) =>
    choose({
      ...choices,
      values: {
        ...choices.values,
        ...Object.fromEntries(
          spellings.map((s) => [
            s.key,
            { value, remember: value !== null, ...answerSpelling(s.raw) },
          ]),
        ),
      },
    });
  const pressed = (value: string | null) => current !== undefined && current.value === value;
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => (
        <Button
          key={o.value}
          type="button"
          size="sm"
          variant={pressed(o.value) ? "secondary" : "outline"}
          aria-pressed={pressed(o.value)}
          onClick={() => answer(o.value)}
        >
          {o.label}
        </Button>
      ))}
      <Button
        type="button"
        size="sm"
        variant={pressed(null) ? "secondary" : "outline"}
        aria-pressed={pressed(null)}
        onClick={() => answer(null)}
      >
        {C.keepAsWritten}
      </Button>
    </div>
  );
}

/**
 * The spelling as the file wrote it, sent with the answer so the last batch can remember a spelling met in an earlier
 * one (row NT-C2, S4-r1 t4). A spelling too long to keep is not sent: the dictionary would not keep it anyway.
 */

/** A box to type the answer to one spelling. */
function TypedAnswer({
  question: q,
  choices,
  choose,
  remember,
}: ValueQuestionsProps & { question: ValueQuestion; remember: boolean }) {
  return (
    <Input
      aria-label={q.raw}
      defaultValue={choices.values[q.key]?.value ?? ""}
      onBlur={(e) =>
        choose({
          ...choices,
          values: {
            ...choices.values,
            [q.key]: { value: e.target.value.trim() || null, remember, ...answerSpelling(q.raw) },
          },
        })
      }
    />
  );
}
