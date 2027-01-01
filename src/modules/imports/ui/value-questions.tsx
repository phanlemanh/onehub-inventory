"use client";
// The questions of the import's third step (rows 11, NT-C and NT-C3): a value the machine could not place, with the
// reason it asks, the row to take where one unit stands on several rows, the sale proposal a person answers, and how each
// group of split cells is cut.
import { useId, type ReactNode } from "react";

import { ChoiceButton } from "@/components/candidate/choice-button";
import { Badge } from "@/components/reui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { label } from "@/modules/company-config";

import { isColumnAnswer } from "../cell-value";
import { willCreate } from "../held-columns";
import {
  answerSpelling,
  cellKey,
  ownFieldName,
  valueKey,
  type CellChoice,
  type Choices,
  type ColumnMatch,
} from "../mark";
import {
  countedAs,
  COUNTED_UNITS,
  pressAll,
  priceQuestionsOf,
  type PriceQuestion,
} from "../price-question";
import { saleTextsOf } from "../split-cell";
import {
  REASON_OPTIONS,
  STATUS_OPTIONS,
  statusGroupsOf,
  statusTextOf,
  type StatusGroup,
} from "../status-questions";
import {
  depositCount,
  isAskedReason,
  type MarkedTable,
  type ProposalQuestion,
  type Question,
  statusColumnOf,
  type ValueQuestion,
} from "../table";
import { TARGET_CONCEPT } from "../targets";
import { IMPORT_COPY as C } from "./copy";

const BOX = "flex min-w-0 flex-col gap-2 rounded-xl border px-4 py-3";
const LEGEND = "px-1 text-sm wrap-anywhere";
/**
 * On the parent of buttons that say the words of a file. A choice may be as long as a cell (CELL_LIMIT), and none has to hold
 * a space: the words take more lines, and the button never leaves the page.
 */
export const LONG_WORDS =
  "*:[button]:h-auto *:[button]:min-h-7 *:[button]:max-w-full *:[button]:py-0.5 *:[button]:text-left *:[button]:wrap-anywhere *:[button]:whitespace-normal";
/** A unit on more rows than this shows the first ones and the one taken; a word typed in the code column can have 200. */
const ROWS_SHOWN = 8;

/** One answer of a question, in the look every «choose one» group has. */
function AnswerButton({
  pressed,
  onClick,
  children,
}: {
  pressed: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <ChoiceButton size="sm" wraps chosen={pressed} aria-pressed={pressed} onClick={onClick}>
      {children}
    </ChoiceButton>
  );
}

interface ValueQuestionsProps {
  marked: MarkedTable;
  /** The file's rows as read: a split group and a contested row show the cells as written. */
  rows: readonly (readonly string[])[];
  choices: Choices;
  choose: (next: Choices) => void;
}

export function ValueQuestions({ marked, rows, choices, choose }: ValueQuestionsProps) {
  // Row NT-S: the status column's questions a person answers once for a group of rows; what they cover is not asked again.
  const groups = statusGroupsOf(marked, rows, choices);
  // Row gia-chua-ro-don-vi: the small numbers of a price column, asked their unit once for all of them.
  const prices = priceQuestionsOf(marked, rows, choices);
  const covered = new Set([...groups, ...prices].flatMap((g) => g.keys));
  const questions = marked.questions.filter(
    (q) =>
      q.kind !== "column" &&
      !(q.kind === "value" && (q.why === "status-needs" || covered.has(q.key))),
  );
  return (
    <div className="flex flex-col gap-3">
      {questions.length + groups.length + prices.length === 0 ? <p>{C.noQuestion}</p> : null}
      {groups.map((g) => {
        const Box = g.kind === "reason" ? ReasonBox : UnreachableBox;
        return (
          <Box
            key={`${g.kind}|${g.keys[0]}`}
            group={g}
            marked={marked}
            rows={rows}
            choices={choices}
            choose={choose}
          />
        );
      })}
      {prices.map((q) => (
        <PriceColumnBox
          key={`prices|${q.column}`}
          question={q}
          marked={marked}
          rows={rows}
          choices={choices}
          choose={choose}
        />
      ))}
      {questions.some((q) => q.kind === "unit-repeated") ? (
        <p className="text-muted-foreground text-sm">{C.rowsCounted}</p>
      ) : null}
      {questions.map((q) => (
        <QuestionBox
          key={keyOf(q)}
          question={q}
          marked={marked}
          rows={rows}
          choices={choices}
          choose={choose}
        />
      ))}
      <SplitGroups marked={marked} rows={rows} />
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
  rows,
  choices,
  choose,
}: ValueQuestionsProps & { question: Question }) {
  const answer = (key: string, value: string | null, remember: boolean) =>
    choose({ ...choices, values: { ...choices.values, [key]: { value, remember } } });
  switch (q.kind) {
    case "value":
      return q.why === "proposal-against" ? (
        <ContestedBox question={q} marked={marked} />
      ) : (
        <ValueBox question={q} marked={marked} rows={rows} choices={choices} choose={choose} />
      );
    case "unit-repeated": {
      const shown = q.rows.filter((row, i) => i < ROWS_SHOWN || row === q.picked);
      const hidden = q.rows.length - shown.length;
      return (
        <fieldset className={BOX} data-slot="ma-trung">
          <legend className={LEGEND}>{C.repeatedUnit(q.code, shown, hidden)}</legend>
          <div className="flex flex-wrap items-center gap-2">
            {shown.map((row) => (
              <AnswerButton
                key={row}
                pressed={row === q.picked}
                onClick={() => answer(q.key, String(row + 1), false)}
              >
                {C.rowNumber(row)}
              </AnswerButton>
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
          <legend className={LEGEND}>{C.manyUnits(q.code, q.cells)}</legend>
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
    case "status-proposal":
      return (
        <ProposalBox question={q} marked={marked} rows={rows} choices={choices} choose={choose} />
      );
  }
}

/**
 * Row NT-C3 (AC-3, AC-4): the sale proposal, one question for every row that says the unit is sold, with its row count
 * and the mark that a person decides. Nothing changes until «Nhận»; a row whose status column says otherwise shows both.
 */
function ProposalBox({
  question: q,
  marked,
  rows,
  choices,
  choose,
}: ValueQuestionsProps & { question: ProposalQuestion }) {
  const statusAt = statusColumnOf(marked);
  const header = marked.columns[statusAt]?.header ?? "";
  const shown = q.against.slice(0, ROWS_SHOWN);
  const hidden = q.against.length - shown.length;
  const said = choices.proposals?.sold;
  const answer = (sold: boolean) => choose({ ...choices, proposals: { sold } });
  return (
    <fieldset className={BOX} data-slot="de-xuat">
      <legend className={LEGEND}>{C.proposalAsk(q.rows.length)}</legend>
      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
        <Badge variant="warning-light">{C.needsPerson}</Badge>
        <span className="text-muted-foreground text-sm wrap-break-word">{C.proposalWhy}</span>
      </div>
      {shown.length > 0 ? (
        <ul className="flex flex-col gap-1 text-sm">
          {shown.map((r) => (
            <li key={r} className="wrap-break-word">
              {C.againstRow(r, header, rows[r]?.[statusAt] ?? "")}
            </li>
          ))}
          {hidden > 0 ? <li className="text-muted-foreground">{C.moreRows(hidden)}</li> : null}
        </ul>
      ) : null}
      <div className="flex flex-wrap gap-2">
        <AnswerButton pressed={said === true} onClick={() => answer(true)}>
          {C.acceptProposal}
        </AnswerButton>
        <AnswerButton pressed={said === false} onClick={() => answer(false)}>
          {C.refuseProposal}
        </AnswerButton>
      </div>
    </fieldset>
  );
}

/**
 * The status cell of a row whose status column says otherwise, once the proposal is taken: both sides are shown and no
 * answer is offered. A typed answer would go to every cell of the column spelled the same and teach the dictionary.
 */
function ContestedBox({ question: q, marked }: { question: ValueQuestion; marked: MarkedTable }) {
  return (
    <fieldset className={BOX}>
      <legend className={LEGEND}>{legendOf(q, marked)}</legend>
      <p className="text-muted-foreground text-sm wrap-break-word">{C.againstCell}</p>
    </fieldset>
  );
}

/** One way a column cut its cells: the cell as first written, the part its field reads, the note parts and the sale parts. */
interface SplitGroup {
  column: number;
  raw: string;
  read: string;
  note: readonly string[];
  sale: readonly string[];
  cells: number;
}

/**
 * The split cells of the rows the import creates, or will once the waiting columns are answered, grouped by column and by
 * how they were cut, word for word, columns in file order. A row left out writes nothing, so it shows nothing.
 */
function splitGroupsOf(marked: MarkedTable, rows: readonly (readonly string[])[]): SplitGroup[] {
  const groups = new Map<string, SplitGroup>();
  marked.cells.forEach((row, r) => {
    if (!willCreate(marked.rows[r]!)) return;
    row.forEach((cell, j) => {
      if (!cell.split) return;
      const raw = rows[r]?.[j] ?? "";
      // The sale words as written join the key: «đã bán T11» is shown going to the proposal, not hidden behind «đã bán».
      const sale = saleTextsOf(raw, cell.split);
      // A cell that holds only «no data» gives nothing to any place: there is no line to show for it.
      if (cell.split.read === "" && cell.split.note.length === 0 && sale.length === 0) return;
      const key = JSON.stringify([j, cell.split.read, cell.split.note, sale]);
      const known = groups.get(key);
      groups.set(
        key,
        known
          ? { ...known, cells: known.cells + 1 }
          : { column: j, raw, read: cell.split.read, note: cell.split.note, sale, cells: 1 },
      );
    });
  });
  return [...groups.values()].sort((a, b) => a.column - b.column);
}

/** The field a column's read part goes to, in the product's words. */
function fieldNameOf(c: ColumnMatch): string {
  if (c.target && "standard" in c.target) return label(TARGET_CONCEPT[c.target.standard]);
  if (c.target && "newField" in c.target) return c.target.newField.name;
  return ownFieldName(c);
}

/** Row NT-C3 (AC-7): how each group of split cells is cut, and how many cells keep a deposit in the note. */
function SplitGroups({ marked, rows }: { marked: MarkedTable; rows: ValueQuestionsProps["rows"] }) {
  const id = useId();
  const groups = splitGroupsOf(marked, rows);
  const deposits = depositCount(marked);
  if (groups.length === 0 && deposits === 0) return null;
  return (
    <section aria-labelledby={id} className="flex flex-col gap-2" data-slot="cach-tach">
      <h2 id={id} className="px-1 text-sm font-medium">
        {C.splitTitle}
      </h2>
      <p className="text-muted-foreground px-1 text-sm wrap-break-word">{C.splitHow}</p>
      {deposits > 0 ? (
        <p className="px-1 text-sm wrap-break-word">{C.depositCells(deposits)}</p>
      ) : null}
      <ul className="flex flex-col gap-3">
        {groups.map((g) => (
          <SplitBox
            key={JSON.stringify([g.column, g.read, g.note, g.sale])}
            group={g}
            column={marked.columns[g.column]!}
          />
        ))}
      </ul>
    </section>
  );
}

/** One group: the cell, its column and count, then each part with the place it goes. */
function SplitBox({ group: g, column }: { group: SplitGroup; column: ColumnMatch }) {
  return (
    <li className={BOX} data-slot="nhom-tach">
      <p className="text-sm wrap-break-word" data-slot="o-goc">
        {C.inColumn(g.raw, column.header, g.cells)}
      </p>
      <ul className="flex flex-col gap-1 text-sm">
        {g.read ? (
          <li className="wrap-break-word">{C.partTo(g.read, fieldNameOf(column))}</li>
        ) : g.note.length > 0 ? (
          <li className="wrap-break-word">{C.fieldBlank(fieldNameOf(column))}</li>
        ) : null}
        {g.note.map((part, i) => (
          <li key={`note-${i}`} className="text-muted-foreground wrap-break-word">
            {C.partTo(part, C.toNote)}
          </li>
        ))}
        {g.sale.map((part, i) => (
          <li key={`sale-${i}`} className="wrap-break-word">
            {C.partTo(part, C.toProposal)}
          </li>
        ))}
      </ul>
    </li>
  );
}

/** The question of one group of the status column, shaped as markTable shapes a group of spellings. */
function questionOf(g: StatusGroup, rows: ValueQuestionsProps["rows"]): ValueQuestion {
  return {
    kind: "value",
    key: g.keys[0]!,
    column: g.column,
    raw: g.spelling,
    cells: g.rows.length,
    why: "status-not-reachable",
    spellings: g.spellings.map((raw) => ({
      raw,
      key: valueKey(g.column, raw),
      cells: g.rows.filter((r) => (rows[r]?.[g.column] ?? "").trim() === raw).length,
    })),
    options: [...STATUS_OPTIONS],
  };
}

/** Row NT-S (AC-2): a status the file names and an import cannot set, answered with one it can; the box stays. */
function UnreachableBox({ group: g, ...props }: ValueQuestionsProps & { group: StatusGroup }) {
  return <ValueBox {...props} question={questionOf(g, props.rows)} />;
}

/**
 * Row NT-S (AC-1): why the withdrawn rows of one spelling are withdrawn, asked once for all of them, or another status
 * for a file whose word means something else. The answer goes to each row (`choices.cells`), so no spelling is learned,
 * and the box stays to change it. Rows that differ are answered one by one under it.
 */
function ReasonBox({
  group: g,
  marked,
  rows,
  choices,
  choose,
}: ValueQuestionsProps & { group: StatusGroup }) {
  const header = marked.columns[g.column]!.header;
  const answer = (choice: CellChoice) =>
    choose({
      ...choices,
      cells: { ...choices.cells, ...Object.fromEntries(g.keys.map((k) => [k, choice])) },
    });
  const buttons: { name: string; choice: CellChoice }[] = [
    ...REASON_OPTIONS.map((o) => ({
      name: o.label,
      choice: { value: "Withdrawn", reason: o.value },
    })),
    ...STATUS_OPTIONS.filter((o) => o.value !== "Withdrawn").map((o) => ({
      name: o.label,
      choice: { value: o.value },
    })),
  ];
  return (
    <fieldset className={BOX} data-slot="ly-do-ngung">
      <legend className={LEGEND}>{C.inColumn(g.spelling, header, g.rows.length)}</legend>
      {g.spellings.length > 1 ? (
        <p className="text-muted-foreground text-sm wrap-break-word">
          {C.alsoWritten(g.spellings.slice(1, 1 + SPELLINGS_SHOWN))}
        </p>
      ) : null}
      <p className="text-muted-foreground text-sm" data-slot="ly-do">
        {C.unreadWhy("status-needs")}
      </p>
      <div className="flex flex-wrap gap-2">
        {buttons.map(({ name, choice }) => {
          const pressed = g.chosen?.value === choice.value && g.chosen.reason === choice.reason;
          return (
            <AnswerButton key={name} pressed={pressed} onClick={() => answer(choice)}>
              {name}
            </AnswerButton>
          );
        })}
      </div>
      <details className="text-sm">
        <summary className="cursor-pointer">{C.rowByRow}</summary>
        <div className="flex flex-col gap-3 pt-2">
          {g.rows.map((row) => (
            <ValueBox
              // The box to type is filled once; a new answer for the group draws it again.
              key={`${row}|${JSON.stringify(choices.cells?.[cellKey(row, g.column)] ?? null)}`}
              question={{
                kind: "value",
                key: cellKey(row, g.column),
                column: g.column,
                raw: statusTextOf(marked, rows, row, g.column),
                cells: 1,
                why: "status-needs",
                row,
              }}
              says={rowSays({ marked, rows, choices, choose }, row, g.column)}
              marked={marked}
              rows={rows}
              choices={choices}
              choose={choose}
            />
          ))}
        </div>
      </details>
    </fieldset>
  );
}

/**
 * Row gia-chua-ro-don-vi (AC-10): what the small numbers of a price column count, asked once with the column's own first
 * cell and answered with one of two buttons; the box stays to change it. A price of its own is answered under it, and
 * keeps that answer whichever button is pressed later.
 */
function PriceColumnBox({
  question: q,
  marked,
  rows,
  choices,
  choose,
}: ValueQuestionsProps & { question: PriceQuestion }) {
  const id = useId();
  const readAs = (key: string): string | undefined => {
    const [column, text] = [q.column, q.texts.find((t) => t.key === key)?.raw];
    const row = rows.findIndex((r) => (r[column] ?? "").trim() === text);
    const cell = marked.cells[row]?.[column];
    return cell?.why === "chosen" ? C.priceRead(Number(cell.value)) : undefined;
  };
  return (
    // A group and no fieldset: each price under it is a question of its own, in a fieldset of its own.
    <div role="group" aria-labelledby={id} className={BOX} data-slot="gia-ca-cot">
      <p id={id} className={LEGEND}>
        {C.priceColumnAsk(
          q.first,
          COUNTED_UNITS.map((unit) => countedAs(q.first, unit)),
        )}
      </p>
      <p className="text-muted-foreground text-sm wrap-break-word">
        {C.priceColumnFor(q.header, q.cells, q.low, q.high)}
      </p>
      {/* Every price has an answer of its own: a button for all of them would change none. */}
      {q.texts.every((t) => t.isOwn) ? null : (
        <div className="flex flex-wrap gap-2">
          {COUNTED_UNITS.map((unit) => (
            <AnswerButton
              key={unit}
              pressed={q.chosen === unit}
              onClick={() => choose({ ...choices, values: pressAll(choices.values, q, unit) })}
            >
              {countedAs(q.first, unit)}
            </AnswerButton>
          ))}
        </div>
      )}
      <details className="text-sm" open={q.texts.length <= PRICES_OPEN}>
        <summary className="cursor-pointer">{C.priceByPrice}</summary>
        <div className="flex flex-col gap-3 pt-2">
          {q.texts.map(({ raw, key, cells }) => (
            <ValueBox
              // The box to type is filled once; a new answer for the column draws it again.
              key={`${key}|${choices.values[key]?.value ?? ""}`}
              question={{ kind: "value", key, column: q.column, raw, cells, why: "price-unread" }}
              says={readAs(key)}
              marked={marked}
              rows={rows}
              choices={choices}
              choose={choose}
            />
          ))}
        </div>
      </details>
    </div>
  );
}

/** So few prices stand open under the column's question; more of them wait behind one line, or they would bury it. */
const PRICES_OPEN = 3;

/** How many other spellings of a group the question names; the rest are answered with it all the same. */
const SPELLINGS_SHOWN = 3;

/**
 * One value the machine asks about, with the reason it asks: a group of spellings of a closed column is answered with one
 * button for all its spellings (row NT-C2); a free column or a doubt about one cell keeps a box to type the answer.
 */
/** The heading of a value question; one a row asks names its row first (Q11), as two rows may write the same words. */
function legendOf(q: ValueQuestion, marked: MarkedTable): string {
  const said = C.inColumn(q.raw, marked.columns[q.column]!.header, q.cells);
  return q.row === undefined ? said : `${C.rowNumber(q.row)} · ${said}`;
}

/**
 * What a row under the reason box says (row NT-S): the box stays once answered, so a row that has its answer shows the
 * reason it took, or nothing, in place of the question. Undefined while the row still needs one.
 */
function rowSays(
  { marked, choices }: ValueQuestionsProps,
  row: number,
  column: number,
): string | null | undefined {
  const status = marked.cells[row]?.[column]?.value;
  if (!STATUS_OPTIONS.some((o) => o.value === status)) return undefined;
  if (status !== "Withdrawn") return null;
  const reason = choices.cells?.[cellKey(row, column)]?.reason;
  return REASON_OPTIONS.find((o) => o.value === reason)?.label;
}

/** `says` takes the place of the reason the question is asked: null draws nothing, undefined keeps the question. */
function ValueBox(
  props: ValueQuestionsProps & { question: ValueQuestion; says?: string | null | undefined },
) {
  const { question: q, marked, says } = props;
  const column = marked.columns[q.column]!;
  // The answer to a doubt about one cell mends this file; it is no way of writing the company should learn.
  const doubt = isAskedReason(q.why) ? q.why : null;
  const others = (q.spellings ?? []).slice(1, 1 + SPELLINGS_SHOWN).map((s) => s.raw);
  // A cell that may hold personal data has no buttons: it is typed, so it is told to type (row NT-S).
  const buttons =
    !doubt && q.spellings && q.options && q.options.length > 0
      ? { spellings: q.spellings, options: q.options }
      : null;
  const answered =
    buttons === null ? "typed" : q.column === statusColumnOf(marked) ? "status-buttons" : "buttons";
  return (
    <fieldset className={BOX}>
      <legend className={LEGEND}>{legendOf(q, marked)}</legend>
      {others.length > 0 ? (
        <p className="text-muted-foreground text-sm wrap-break-word">{C.alsoWritten(others)}</p>
      ) : null}
      {says === null ? null : (
        <p className="text-muted-foreground text-sm" data-slot="ly-do">
          {says ??
            (doubt
              ? C.askedWhy(doubt, column.facts?.priceMedian)
              : q.why === "status-needs"
                ? C.rowNeedsWhy
                : C.unreadWhy(q.why, answered))}
        </p>
      )}
      {buttons ? (
        <GroupButtons {...props} {...buttons} />
      ) : (
        <TypedAnswer {...props} remember={doubt === null} />
      )}
    </fieldset>
  );
}

/** One button for each value of the column and one to keep the words: a click answers every spelling of the group. */
function GroupButtons({
  question: q,
  marked,
  rows,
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
  // Row NT-S: an answer to a status word is a new start for its rows: a reason given under the old one goes with it.
  const keys = new Set(spellings.map((s) => s.key));
  const cells = Object.entries(choices.cells ?? {}).filter(([key]) => {
    const [row, column] = key.split(":").map(Number);
    return (
      column !== q.column || !keys.has(valueKey(q.column, statusTextOf(marked, rows, row!, column)))
    );
  });
  // A status an import cannot set asks in every file whatever the dictionary says: its answer is not one to remember.
  const isLearnable = q.why !== "status-not-reachable";
  const answer = (value: string | null) =>
    choose({
      ...choices,
      ...(choices.cells ? { cells: Object.fromEntries(cells) } : {}),
      values: {
        ...choices.values,
        ...Object.fromEntries(
          spellings.map((s) => [
            s.key,
            { value, remember: isLearnable && value !== null, ...answerSpelling(s.raw) },
          ]),
        ),
      },
    });
  const pressed = (value: string | null) => current !== undefined && current.value === value;
  return (
    <div className={`flex flex-wrap gap-2 ${LONG_WORDS}`}>
      {options.map((o) => (
        <AnswerButton key={o.value} pressed={pressed(o.value)} onClick={() => answer(o.value)}>
          {o.label}
        </AnswerButton>
      ))}
      <AnswerButton pressed={pressed(null)} onClick={() => answer(null)}>
        {C.keepAsWritten}
      </AnswerButton>
    </div>
  );
}

/**
 * The spelling as the file wrote it, sent with the answer so the last batch can remember a spelling met in an earlier
 * one (row NT-C2, S4-r1 t4). A spelling too long to keep is not sent: the dictionary would not keep it anyway.
 */

/** A box to type the answer to one spelling, or to one row's cell when the row asked (Q11). */
function TypedAnswer({
  question: q,
  choices,
  choose,
  remember,
}: ValueQuestionsProps & { question: ValueQuestion; remember: boolean }) {
  if (q.row !== undefined) return <RowAnswer question={q} choices={choices} choose={choose} />;
  const given = choices.values[q.key];
  // The answer for a whole column is not one to the other questions of its prices (row gia-chua-ro-don-vi, AC-10).
  const isOfColumn = q.why !== "price-unread" && isColumnAnswer(q.raw, given);
  return (
    <AnswerBox
      name={q.raw}
      shown={(isOfColumn ? null : given?.value) ?? ""}
      answer={(value) =>
        choose({
          ...choices,
          values: { ...choices.values, [q.key]: { value, remember, ...answerSpelling(q.raw) } },
        })
      }
    />
  );
}

/**
 * The one box answers are typed in. Going through it says nothing: only words that differ from those it was drawn with
 * are an answer. Written down, the words shown would take a price out of its column's answer, or drop the reason given
 * for a whole group (row NT-S).
 */
function AnswerBox({
  name,
  shown,
  answer,
}: {
  name: string;
  shown: string;
  answer: (value: string | null) => void;
}) {
  return (
    <Input
      aria-label={name}
      defaultValue={shown}
      onBlur={(e) => {
        const typed = e.target.value.trim();
        if (typed !== shown) answer(typed || null);
      }}
    />
  );
}

/**
 * The answer to a question one row asks: it goes in `choices.cells` under the row's key, for that row alone, and the
 * dictionary never learns from it, so it carries no spelling and nothing to remember (Q11).
 */
function RowAnswer({
  question: q,
  choices,
  choose,
}: Pick<ValueQuestionsProps, "choices" | "choose"> & { question: ValueQuestion }) {
  const value = choices.cells?.[q.key]?.value ?? "";
  const shown = STATUS_OPTIONS.find((o) => o.value === value)?.label ?? value;
  return (
    <AnswerBox
      name={q.raw}
      shown={shown}
      answer={(value) => choose({ ...choices, cells: { ...choices.cells, [q.key]: { value } } })}
    />
  );
}
