"use client";
// The column step by what the product needs to know (row NT-B, GH1; option C of the owner's clickable mock-up, 09/12):
// one row per standard field the file answers, the column it comes from, three examples, and how the machine knows.
// Columns no standard field takes wait in a block of their own (held-columns-block.tsx) and are bundled below as the
// company's custom fields once a person kept them; owner and running-number columns are bundled apart and never
// imported. Every row reads the server's marks: the screen decides nothing itself, and never answers for the person.
import { useEffect, useRef, useState } from "react";

import { Badge } from "@/components/reui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { FIELD_LIMIT, label } from "@/modules/company-config";

import { examplesOf } from "../guess";
import { heldQuestions, isHeld } from "../held-columns";
import {
  isOwnerHeader,
  ownFieldName,
  stuckInField,
  type Choices,
  type ColumnMatch,
  type HeldTarget,
} from "../mark";
import { targetOf, type SuggestedMeaning, type Suggestion } from "../suggestion";
import type { MarkedTable } from "../table";
import { composedRows } from "../compose";
import {
  isUnitCode,
  STANDARD_TARGETS,
  TARGET_CONCEPT,
  type StandardTarget,
  type Target,
} from "../targets";
import { HELD_COPY as H, IMPORT_COPY as C, MAPPING_COPY as M } from "./copy";
import { HeldColumnsBlock } from "./held-columns-block";
import { LONG_WORDS } from "./value-questions";

/** The fields the step always shows, answered or not: no listing without a unit, and a price is what a listing is for. */
const ALWAYS: readonly StandardTarget[] = STANDARD_TARGETS.filter(
  (t) => t === "unitCode" || TARGET_CONCEPT[t] === "ListPrice",
);
const NONE = "__none__";

type Tag = "fixed" | "ask" | "keep" | "block";
const TAG_VARIANT: Record<
  Tag,
  "primary-light" | "warning-light" | "success-light" | "destructive-light"
> = {
  fixed: "primary-light",
  ask: "warning-light",
  keep: "success-light",
  block: "destructive-light",
};
const TAG_WORD: Record<Tag, string> = {
  fixed: M.fixedTag,
  ask: M.askTag,
  keep: M.keepTag,
  block: M.blockTag,
};

const isStandard = (c: ColumnMatch, t: StandardTarget) =>
  !!c.target && "standard" in c.target && c.target.standard === t;

function howOf(c: ColumnMatch): { tag: Tag; source: string; why: string } {
  if (c.mark === "block")
    return {
      tag: "block",
      source: "",
      why: c.why === "same-target" ? M.why["same-target"] : M.why["no-unit-column"],
    };
  if (c.why === "template") return { tag: "fixed", source: M.source.template, why: M.why.template };
  if (c.why === "value-guess")
    return { tag: "fixed", source: M.source.values, why: M.why["value-guess"] };
  if (c.why === "code-part")
    return { tag: "fixed", source: M.source.values, why: M.why["code-part"] };
  if (c.why === "chosen") return { tag: "fixed", source: M.source.chosen, why: M.why.chosen };
  return { tag: "fixed", source: M.source.dictionary, why: M.why.dictionary };
}

/** Why a column waits for the person in a row of its own: what happened and what is left to do (design/language.md §5). */
function whyStuck(c: ColumnMatch): string {
  if (c.why === "owner-column") return M.ownerBlocked;
  if (c.why === "same-target")
    return c.problems?.includes("field-limit") ? M.sharedFieldFull : M.sharedField;
  if (c.why !== "field-refused") return M.unsure;
  if (c.problems?.includes("field-limit")) return M.refused.full;
  const name = c.target && "newField" in c.target ? c.target.newField.name : ownFieldName(c);
  return c.problems?.includes("name-taken") ? M.refused.taken(name) : M.refused.other;
}

const sameTarget = (a: Target, b: Target) =>
  ("standard" in a && "standard" in b && a.standard === b.standard) ||
  ("newField" in a && "newField" in b && a.newField.name === b.newField.name);

/** What a suggestion means, in the product's words: a standard field, or a custom field with its name and kind. */
function meaningWords(m: SuggestedMeaning): string {
  return "standard" in m
    ? label(TARGET_CONCEPT[m.standard])
    : M.guessCustom(m.custom.name, M.kinds[m.custom.kind]);
}

/**
 * Row NT-E: the machine's guess on the row of its column — the «Máy đoán» mark, the field it names and one reason, and
 * the two presses that answer it. Without `onYes` the row's own buttons answer it (a tie row).
 */
function GuessMark({
  guess,
  onYes,
  onNo,
  className = "flex basis-full flex-wrap items-center gap-x-2.5 gap-y-1.5",
}: {
  guess: Suggestion;
  onYes?: () => void;
  onNo?: () => void;
  className?: string;
}) {
  return (
    <span data-source="may-doan" className={className}>
      <Badge variant="outline">{M.guessTag}</Badge>
      <span className="text-muted-foreground">
        {M.guessLine(meaningWords(guess.meaning), guess.reason)}
      </span>
      {onYes && onNo ? (
        <span className="flex gap-2">
          <Button size="sm" variant="outline" onClick={onYes}>
            {M.guessYes}
          </Button>
          <Button size="sm" variant="ghost" onClick={onNo}>
            {M.guessNo}
          </Button>
        </span>
      ) : null}
    </span>
  );
}

export function ColumnMapping({
  columns,
  rows,
  choices,
  choose,
  borrowed = [],
  suggestions = [],
  dismissed = new Set<number>(),
  onDismiss = () => {},
  customFields = { room: FIELD_LIMIT, names: {} },
}: {
  columns: readonly ColumnMatch[];
  rows: readonly (readonly string[])[];
  choices: Choices;
  choose: (next: Choices) => void;
  /** Row NT-B, GH3: columns whose broken header took a name from a sheet of the same shape. */
  borrowed?: readonly { index: number; sheet: string }[];
  /** Row NT-E: the machine's guesses for this file, answered or not. */
  suggestions?: readonly Suggestion[];
  /** Row NT-E: the columns whose guess the person turned down with «Không phải». */
  dismissed?: ReadonlySet<number>;
  onDismiss?: (index: number) => void;
  /** The places the company has left for new fields, and the names of its own fields the columns go into. */
  customFields?: MarkedTable["customFields"];
}) {
  const root = useRef<HTMLDivElement>(null);
  // A guess shows until the person answers its column: by a press here, or by any choice of their own. A guess whose
  // field another column took since it came is dropped too, so «Đúng» never sends two columns to one field.
  const takenElsewhere = (g: Suggestion) =>
    columns.some(
      (c) => c.index !== g.index && c.target && sameTarget(c.target, targetOf(g.meaning)),
    );
  const guessAt = (index: number | undefined) => {
    if (index === undefined || choices.columns[index] || dismissed.has(index)) return undefined;
    const g = suggestions.find((s) => s.index === index);
    return g && !takenElsewhere(g) ? g : undefined;
  };
  // The press removes the guess; the keyboard stays on the column's row (design, UX spec §4).
  const refocus = (index: number) =>
    setTimeout(() =>
      root.current
        ?.querySelector(`[data-col="${index}"]`)
        ?.querySelector<HTMLElement>("button, [role=combobox]")
        ?.focus(),
    );
  const guessYes = (g: Suggestion) => () => {
    setColumns({ [g.index]: { target: targetOf(g.meaning) } });
    refocus(g.index);
  };
  const guessNo = (g: Suggestion) => () => {
    onDismiss(g.index);
    refocus(g.index);
  };
  const borrowedNote = (index: number | undefined) => {
    const b = index === undefined ? undefined : borrowed.find((x) => x.index === index);
    return b ? (
      <span data-slot="ten-muon" className="text-xs text-muted-foreground">
        {M.borrowed(b.sheet)}
      </span>
    ) : null;
  };
  // `custom` stays null until the person presses it: the fold then opens by itself when it holds a guess (AC-3).
  const [open, setOpen] = useState<{ others: boolean; custom: boolean | null; owner: boolean }>({
    others: false,
    custom: null,
    owner: false,
  });
  // Row NT-B, GH5: the stack column of a composed code shows the composed codes.
  const codeRows = composedRows(columns, rows);
  const cellsOf = (index: number) => codeRows.map((r) => r[index] ?? "");
  const examples = (index: number) => examplesOf(cellsOf(index)).join(" · ") || "—";
  // In a cell, each example is one unit: a narrow column moves a whole example to the next line instead of breaking
  // a code at its hyphen (E8 at 1024, S4-r1).
  const exampleCell = (index: number) => {
    const list = examplesOf(cellsOf(index));
    if (!list.length) return "—";
    return list.flatMap((x, i) => [
      ...(i > 0 ? [" · "] : []),
      <span key={i} className="inline-block max-w-full">
        {x}
      </span>,
    ]);
  };
  const setColumns = (patch: Choices["columns"], returned: readonly number[] = []) => {
    // A column taken out of a standard field loses its answer and waits: only a press of «Giữ» keeps it.
    const left = Object.entries({ ...choices.columns, ...patch }).filter(
      ([index]) => !returned.includes(Number(index)),
    );
    // One answered with something else is taken out too, or the company's memory would put it back.
    const moved = columns.filter((c) => {
      const next = patch[c.index]?.target;
      return !!next && !!c.target && "standard" in c.target && !sameTarget(next, c.target);
    });
    const out = [...returned, ...moved.map((c) => c.index)];
    choose({
      ...choices,
      columns: Object.fromEntries(left),
      ...(out.length > 0 ? { returned: [...new Set([...(choices.returned ?? []), ...out])] } : {}),
    });
  };
  const asCustom = (c: ColumnMatch): Target => ({
    newField: { name: c.freeName ?? ownFieldName(c), kind: "text", options: [] },
  });

  const leftOutAs = (c: ColumnMatch) => c.nothingToAsk ?? c.why;
  const bundled = columns.filter((c) =>
    ["owner-column", "sequence", "empty-column"].includes(leftOutAs(c)),
  );
  const owners = bundled.filter((c) => c.why === "owner-column");
  const sequences = bundled.filter((c) => c.why !== "owner-column");
  // An answer leaves the block at once; the preview it starts confirms it. Not the unit code: its cells may make none, and
  // then the column goes on waiting here, or the file would be blocked by a column no line asks about.
  const held = columns.filter((c) => {
    const answer = choices.columns[c.index]?.target;
    return isHeld(c) && (!answer || isUnitCode(answer));
  });
  // «hỏi lại» goes with its answer, and the column comes back with the next preview: the keyboard goes to it then.
  const askedAgain = useRef<number | null>(null);
  useEffect(() => {
    const index = askedAgain.current;
    if (index === null || !held.some((c) => c.index === index)) return;
    askedAgain.current = null;
    if (document.activeElement === document.body) refocus(index);
  });
  const isNew = (t: Target | null | undefined) => !!t && "newField" in t;
  const keptNew = columns.filter((c) => isNew(c.target) && !stuckInField(c));
  const answering = columns.filter((c) => isHeld(c) && isNew(choices.columns[c.index]?.target));
  const dropped = columns.filter((c) => {
    const answer = choices.columns[c.index]?.target;
    const isSkipped = answer
      ? "skip" in answer
      : c.why === "template" && !c.nothingToAsk && !!c.target && "skip" in c.target;
    return isSkipped && !isOwnerHeader(c.header);
  });
  // Once a person answered here the block stays, so the keyboard keeps its place after the last answer.
  const [answered, setAnswered] = useState(false);
  const answerHeld = (list: readonly ColumnMatch[], targetFor: (c: ColumnMatch) => Target) => {
    setAnswered(true);
    setColumns(Object.fromEntries(list.map((c) => [c.index, { target: targetFor(c) }])));
  };
  const pickable = columns.filter((c) => c.why !== "owner-column");

  const standardAnswered = STANDARD_TARGETS.filter((t) => columns.some((c) => isStandard(c, t)));
  const ties = columns.filter(
    (c) => (c.why === "value-tie" || c.why === "header-hint") && c.candidates?.length,
  );
  const tieTargets = new Set(ties.map((c) => c.candidates![0]!));
  const shown = STANDARD_TARGETS.filter(
    (t) => ALWAYS.includes(t) || standardAnswered.includes(t) || tieTargets.has(t),
  );
  const missing = STANDARD_TARGETS.filter((t) => !shown.includes(t));
  const codeParts = columns.filter((c) => c.why === "code-part" && !isHeld(c));
  // A column the server keeps out of the custom fields: refused as a new one, or sharing one with another column. It
  // is blocked, so it never stands among the columns «Giữ nguyên»; it has its own row above with the reason.
  const stuck = columns.filter(stuckInField);
  const custom = columns.filter(
    (c) =>
      c.why !== "code-part" &&
      !stuck.includes(c) &&
      c.target &&
      ("newField" in c.target || "custom" in c.target),
  );
  const customOpen =
    open.custom ?? custom.some((c) => suggestions.some((s) => s.index === c.index));

  /**
   * Move a standard field to another column: the column it leaves waits for «Giữ» or «Bỏ cột». So does one that was
   * picked for the field and still waits: its answer would stand beside the new one, and both columns would block.
   */
  const moveTo = (t: StandardTarget, value: string) => {
    const isPicked = (c: ColumnMatch) => {
      const answer = choices.columns[c.index]?.target;
      return !!answer && sameTarget(answer, { standard: t });
    };
    const left = columns.filter(
      (c) => (isStandard(c, t) || isPicked(c)) && String(c.index) !== value,
    );
    setColumns(
      value === NONE ? {} : { [Number(value)]: { target: { standard: t } } },
      left.map((c) => c.index),
    );
  };

  // Row NT-B, S4-r1 t5: columns no row above takes, which would otherwise wait with no control to answer them.
  const unsure = columns.filter((c) => !c.target && c.mark !== "block" && c.why === "unknown");
  const ownerBlocked = columns.filter((c) => c.why === "owner-column" && c.mark === "block");

  const unitBlocked = !columns.some((c) => isStandard(c, "unitCode"));
  // A field row waits on a person when a column ties for it, the unit code has no column, or two columns share it. A
  // field whose column is blocked only because the file has no unit code asks nothing of its own: the unit code row is
  // that one question, and answering it frees them all (Gate 2 of 13/12, «Trả và sửa»).
  const asksAt = (t: StandardTarget) => {
    const current = columns.find((c) => isStandard(c, t));
    return (
      ties.some((c) => c.candidates![0] === t) ||
      (t === "unitCode" && unitBlocked) ||
      (current?.mark === "block" && current.why !== "no-unit-column")
    );
  };
  // The rows below the fields that wait on a person: one per column, blocked or not.
  const waiting = [...unsure, ...ownerBlocked, ...stuck];
  // «Còn N câu» counts the rows drawn as waiting, from the same two lists that draw them, so N is the tinted rows.
  const asks = shown.filter(asksAt).length + waiting.length + heldQuestions(held);

  /**
   * The presses of a tie row: the value tier's answer first, its other answer second. With a guess (Hỏi-3) the press of
   * the guessed field stands first, added when the tier did not offer it, and then every press names its field.
   */
  const tieAnswers = (tie: ColumnMatch, guess: Suggestion | undefined) => {
    const [first, second] = tie.candidates!;
    const named = (x: StandardTarget) => M.otherIs(label(TARGET_CONCEPT[x]));
    // Without a target the column is no standard field, and waits.
    const tier: { word: string; target: Target | null }[] = [
      { word: M.yes, target: { standard: first! } },
      second !== undefined
        ? { word: named(second), target: { standard: second } }
        : { word: M.notThis, target: null },
    ];
    if (!guess) return tier;
    const wanted = targetOf(guess.meaning);
    if (sameTarget(wanted, { standard: first! })) return tier;
    const rest = tier.filter((a) => !a.target || !sameTarget(a.target, wanted));
    const words = (a: { word: string; target: Target | null }) =>
      a.word === M.yes ? { ...a, word: named(first!) } : a;
    return [
      {
        word:
          "standard" in guess.meaning
            ? named(guess.meaning.standard)
            : M.keepNamed(guess.meaning.custom.name),
        target: wanted,
      },
      ...rest.map(words),
    ];
  };

  const columnSelect = (t: StandardTarget, current: ColumnMatch | undefined) => (
    <Select
      value={current ? String(current.index) : NONE}
      onValueChange={(v) => v !== null && moveTo(t, String(v))}
      items={[
        { value: NONE, label: M.noColumn },
        ...pickable.map((c) => ({
          value: String(c.index),
          label: c.header || `Cột ${c.index + 1}`,
        })),
      ]}
    >
      <SelectTrigger aria-label={`${M.heads[1]}: ${label(TARGET_CONCEPT[t])}`}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={NONE}>{M.noColumn}</SelectItem>
        {pickable.map((c) => (
          <SelectItem key={c.index} value={String(c.index)}>
            {c.header || `Cột ${c.index + 1}`}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );

  // Six columns, the «Lấy từ cột» picker in two of them: at 1024 a column name like «Tình trạng căn» fits whole in its
  // picker (E8, S4-r1). The picker never restyles itself (the component owns its look), so the room comes from here.
  const grid = "grid grid-cols-6 items-center gap-3";
  // Row NT-E: a row that waits on a person grows when the machine's guess comes in, so its cells sit at the top: a
  // guess that comes late adds to the row and never moves what the person already reads (design §4, E7).
  const askGrid = "grid grid-cols-6 items-start gap-3";
  /** The guess of a column on a row of its own, with its two presses. */
  const guessOf = (c: ColumnMatch, className?: string) => {
    const g = guessAt(c.index);
    return g ? (
      <GuessMark
        guess={g}
        onYes={guessYes(g)}
        onNo={guessNo(g)}
        {...(className ? { className } : {})}
      />
    ) : null;
  };

  return (
    <div ref={root} data-slot="ghep-cot-chuan" className="flex flex-col gap-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div className="flex flex-col gap-0.5">
          <h2 className="text-base font-semibold">{M.title}</h2>
          <p className="text-sm text-muted-foreground">{M.intro}</p>
        </div>
        <Badge variant={asks === 0 ? "success-light" : "warning-light"} data-slot="con-cau">
          {M.open(asks)}
        </Badge>
      </div>
      {/* Width 0, at least the full row: the table scrolls inside itself instead of widening the page. */}
      <div role="table" className="w-0 min-w-full overflow-x-auto rounded-xl border text-sm">
        <div role="row" className={`${grid} border-b px-3 py-2 text-xs text-muted-foreground`}>
          {M.heads.map((h, i) => (
            <span
              role="columnheader"
              key={h}
              className={i === 1 || i === 3 ? "col-span-2" : undefined}
            >
              {h}
            </span>
          ))}
        </div>
        {shown.map((t) => {
          const current = columns.find((c) => isStandard(c, t));
          const tie = ties.find((c) => c.candidates![0] === t);
          const ask = asksAt(t);
          const how = tie
            ? {
                tag: "ask" as Tag,
                source: tie.why === "header-hint" ? M.source.dictionary : M.source.values,
                why:
                  tie.candidates![1] !== undefined
                    ? M.why["value-tie"](
                        label(TARGET_CONCEPT[tie.candidates![0]!]),
                        label(TARGET_CONCEPT[tie.candidates![1]!]),
                      )
                    : M.why["header-hint"](label(TARGET_CONCEPT[tie.candidates![0]!])),
              }
            : current?.composed
              ? {
                  tag: "fixed" as Tag,
                  source: M.source.composed,
                  why: M.composed(
                    ...([current.composed.tower, current.composed.floor, current.index].map(
                      (i) => columns.find((c) => c.index === i)?.header || `Cột ${i + 1}`,
                    ) as [string, string, string]),
                  ),
                }
              : current
                ? howOf(current)
                : t === "unitCode"
                  ? { tag: "ask" as Tag, source: "", why: M.why["no-unit-column"] }
                  : { tag: "keep" as Tag, source: "", why: M.why.missing };
          const at = current ?? tie;
          const guess = guessAt(tie?.index);
          return (
            <div
              role="row"
              key={t}
              data-col={at?.index}
              data-state={ask ? "can-nguoi" : undefined}
              className={`${ask ? askGrid : grid} border-b px-3 py-2 last:border-0 ${ask ? "bg-warning/10" : ""}`}
            >
              {/* At the top of an asking row the text cells drop by half the picker's extra height to read on its line. */}
              <span role="cell" className={`font-medium ${ask ? "pt-1.5" : ""}`}>
                {label(TARGET_CONCEPT[t])}
              </span>
              <span role="cell" className="col-span-2 min-w-0 *:max-w-full">
                {columnSelect(t, current ?? tie)}
              </span>
              <span
                role="cell"
                className={`min-w-0 font-mono text-xs text-muted-foreground wrap-break-word ${ask ? "pt-2" : ""}`}
              >
                {at ? exampleCell(at.index) : "—"}
              </span>
              <span
                role="cell"
                className={`col-span-2 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 ${ask ? "pt-1.5" : ""}`}
              >
                <Badge variant={TAG_VARIANT[how.tag]}>{TAG_WORD[how.tag]}</Badge>
                {how.source ? (
                  <span className="text-xs text-muted-foreground">{how.source}</span>
                ) : null}
                <span className="text-muted-foreground">{how.why}</span>
                {borrowedNote(at?.index)}
                {tie && guess ? <GuessMark guess={guess} /> : null}
                {tie ? (
                  <span className="flex basis-full gap-2">
                    {tieAnswers(tie, guess).map((a, i) => (
                      <Button
                        key={a.word}
                        size="sm"
                        variant={i === 0 ? "outline" : "ghost"}
                        onClick={() =>
                          a.target
                            ? setColumns({ [tie.index]: { target: a.target } })
                            : setColumns({}, [tie.index])
                        }
                      >
                        {a.word}
                      </Button>
                    ))}
                  </span>
                ) : null}
                {/* Row 11 (nhap-excel): a header the company does not call this yet is learned as its own word for
                    it, unless the person unticks it here. */}
                {current && current.learnLabel !== null && current.target ? (
                  <label className="flex basis-full items-center gap-2">
                    <Checkbox
                      // The person's own choice shows at once; the preview it starts confirms it.
                      checked={choices.columns[current.index]?.learnLabel ?? current.learnLabel}
                      onCheckedChange={(v) =>
                        setColumns({
                          [current.index]: { target: current.target!, learnLabel: v === true },
                        })
                      }
                    />
                    {C.learnLabel(current.header)}
                  </label>
                ) : null}
              </span>
            </div>
          );
        })}
        {codeParts.map((c) => (
          <div
            role="row"
            key={`part-${c.index}`}
            data-col={c.index}
            className={`${grid} border-b px-3 py-2 last:border-0`}
          >
            <span role="cell" className="font-medium">
              {c.header || `Cột ${c.index + 1}`}
            </span>
            <span role="cell" className="col-span-2 text-muted-foreground">
              {c.header || `Cột ${c.index + 1}`}
            </span>
            <span
              role="cell"
              className="min-w-0 font-mono text-xs text-muted-foreground wrap-break-word"
            >
              {exampleCell(c.index)}
            </span>
            <span
              role="cell"
              className="col-span-2 flex flex-wrap items-center gap-x-2.5 gap-y-1.5"
            >
              <Badge variant={TAG_VARIANT.fixed}>{TAG_WORD.fixed}</Badge>
              <span className="text-xs text-muted-foreground">{M.source.values}</span>
              <span className="text-muted-foreground">{M.why["code-part"]}</span>
              {borrowedNote(c.index)}
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setColumns({ [c.index]: { target: { skip: true } } })}
              >
                {M.dropColumn}
              </Button>
              {guessOf(c)}
            </span>
          </div>
        ))}
        {waiting.map((c) => {
          const blocked = c.mark === "block";
          // A column that can still be kept: every row but an owner column and a company already at its limit.
          const full = c.problems?.includes("field-limit") ?? false;
          const keepable = c.why !== "owner-column" && !full;
          return (
            <div
              role="row"
              key={`hoi-${c.index}`}
              data-col={c.index}
              data-state="can-nguoi"
              data-slot="cot-chua-ro"
              // Every row that waits on a person is tinted, so «Còn N câu» matches the tinted rows. In dark mode a
              // blocked row's tint is halved: the red «Chặn» badge reads 4.3:1 on the full tint, 4.7:1 on half.
              className={`${askGrid} border-b px-3 py-2 last:border-0 ${blocked ? "bg-warning/10 dark:bg-warning/5" : "bg-warning/10"}`}
            >
              <span role="cell" className="font-medium">
                {c.header || `Cột ${c.index + 1}`}
              </span>
              <span role="cell" className="col-span-2 text-muted-foreground">
                {c.header || `Cột ${c.index + 1}`}
              </span>
              <span
                role="cell"
                className="min-w-0 font-mono text-xs text-muted-foreground wrap-break-word"
              >
                {exampleCell(c.index)}
              </span>
              <span
                role="cell"
                className="col-span-2 flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1.5"
              >
                <Badge variant={TAG_VARIANT[blocked ? "block" : "ask"]}>
                  {TAG_WORD[blocked ? "block" : "ask"]}
                </Badge>
                <span className="text-muted-foreground">{whyStuck(c)}</span>
                {guessOf(c)}
              </span>
              <span role="cell" className="col-span-5 col-start-2 flex flex-wrap gap-2">
                {keepable ? (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setColumns({ [c.index]: { target: asCustom(c) } })}
                  >
                    {blocked ? M.keepNamed(c.freeName ?? ownFieldName(c)) : M.keepAsCustom}
                  </Button>
                ) : null}
                <Button
                  size="sm"
                  variant={keepable ? "ghost" : "outline"}
                  onClick={() => setColumns({ [c.index]: { target: { skip: true } } })}
                >
                  {M.dropColumn}
                </Button>
              </span>
            </div>
          );
        })}
      </div>

      {held.length > 0 || answered ? (
        <HeldColumnsBlock
          held={held}
          room={customFields.room - answering.length}
          kept={keptNew.length + answering.length}
          names={customFields.names}
          examples={exampleCell}
          guess={(c) =>
            guessOf(c, "col-span-5 col-start-2 flex flex-wrap items-center gap-x-2.5 gap-y-1.5")
          }
          onKeep={(list) => answerHeld(list, (c) => c.proposed as HeldTarget)}
          onDrop={(list) => answerHeld(list, () => ({ skip: true }))}
        />
      ) : null}
      {dropped.length > 0 ? (
        <div
          data-slot="cot-da-bo"
          className={`flex flex-wrap items-center gap-2 text-sm ${LONG_WORDS}`}
        >
          <span className="text-muted-foreground">{H.dropped(dropped.length)}</span>
          {dropped.map((c) => (
            <Button
              key={c.index}
              size="sm"
              variant="outline"
              onClick={() => {
                askedAgain.current = c.index;
                setColumns({}, [c.index]);
              }}
            >
              {H.askAgain(c.header.trim() || ownFieldName(c))}
            </Button>
          ))}
        </div>
      ) : null}

      <Folded
        open={open.others}
        onToggle={() => setOpen({ ...open, others: !open.others })}
        head={M.othersHead(missing.length)}
        hint={M.othersHint}
      >
        {missing.map((t) => (
          <div key={t} className={`${grid} py-1.5`}>
            <span className="font-medium">{label(TARGET_CONCEPT[t])}</span>
            <span className="col-span-2 min-w-0 *:max-w-full">{columnSelect(t, undefined)}</span>
            <span className="text-muted-foreground">—</span>
            <span className="col-span-2 text-muted-foreground">{M.why.missing}</span>
          </div>
        ))}
      </Folded>

      <Folded
        open={customOpen}
        onToggle={() => setOpen({ ...open, custom: !customOpen })}
        head={M.customHead(custom.length)}
        hint={M.customHint}
      >
        {custom.map((c) => {
          const draft = c.target && "newField" in c.target ? c.target.newField : null;
          const kind = draft?.kind ?? null;
          return (
            <div
              key={c.index}
              data-slot="truong-rieng"
              data-col={c.index}
              className={`${grid} py-1.5`}
            >
              <span className="font-medium">{c.header || `Cột ${c.index + 1}`}</span>
              <span className="col-span-2 text-muted-foreground">
                {kind
                  ? M.kinds[kind]
                  : c.target && "custom" in c.target && customFields.names[c.target.custom]
                    ? H.into(customFields.names[c.target.custom]!, true)
                    : label("CustomField")}
                {draft && draft.name !== c.header.trim() ? ` · ${M.savedAs(draft.name)}` : null}
              </span>
              <span className="min-w-0 font-mono text-xs text-muted-foreground wrap-break-word">
                {exampleCell(c.index)}
              </span>
              <span className="col-span-2 flex flex-wrap items-center gap-2">
                <Badge variant={TAG_VARIANT.keep}>{TAG_WORD.keep}</Badge>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setColumns({ [c.index]: { target: { skip: true } } })}
                >
                  {M.dropColumn}
                </Button>
              </span>
              {guessOf(
                c,
                "col-span-5 col-start-2 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 pb-1.5",
              )}
            </div>
          );
        })}
      </Folded>

      {bundled.length > 0 ? (
        <Folded
          open={open.owner}
          onToggle={() => setOpen({ ...open, owner: !open.owner })}
          head={M.ownerHead(owners.length, sequences.length)}
          hint={M.ownerHint}
        >
          {owners.length > 0 ? (
            <p>
              {owners.map((c) => c.header).join(" · ")} — {M.ownerLine}
            </p>
          ) : null}
          {sequences.map((c) => (
            <p key={c.index}>
              {c.header || `Cột ${c.index + 1}`} ({examples(c.index)}) —{" "}
              {leftOutAs(c) === "sequence" ? M.seqLine : M.emptyLine}
            </p>
          ))}
        </Folded>
      ) : null}
    </div>
  );
}

function Folded({
  open,
  onToggle,
  head,
  hint,
  children,
}: {
  open: boolean;
  onToggle: () => void;
  head: string;
  hint: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1">
      <Button variant="outline" aria-expanded={open} data-slot="goi-cot" onClick={onToggle}>
        <span>
          <span className="font-semibold">{head}</span>{" "}
          <span className="text-muted-foreground">
            — {hint}; {open ? M.hide : M.show}
          </span>
        </span>
      </Button>
      {open ? (
        <div className="w-0 min-w-full overflow-x-auto pl-3 text-sm text-muted-foreground">
          {children}
        </div>
      ) : null}
    </div>
  );
}
