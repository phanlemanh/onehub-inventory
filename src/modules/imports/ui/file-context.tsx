"use client";
// Row NT-D (AC-1): the block «what is this file about» under the drop zone. Four lines the machine has filled in — the
// project, the phân khu, the kind of unit and the price unit — each with its value, an example of the file, one mark and
// where it comes from. The grid, the tint of a waiting row and the marks are those of the column step (column-mapping).
// It keeps nothing but the words being typed: the answers belong to the screen, and nothing here writes.
import { useRef, useState, type ReactNode } from "react";

import { Badge } from "@/components/reui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { ConceptCode } from "@/generated/labels";
import type { ListingPropertySubType } from "@/generated/ontology";
import { label } from "@/modules/company-config";
import { ProjectField, projectToSend, type ProjectDraft } from "@/modules/company-config/ui";

import {
  answered,
  settledOf,
  type AboutAnswer,
  type AboutAnswers,
  type AboutField,
  type AboutLine,
  type ContextProject,
  type FileOrigin,
  type ImportContext,
  type PriceUnit,
} from "../file-context";
import type { FileAbout, NotesAnswer, TextRowsRead } from "../group-rows";
import type { Choices, Mark } from "../mark";
import type { SupplementAnswers } from "../supplement";
import { VALUE_CONCEPTS } from "../targets";
import { ABOUT_COPY as A, MAPPING_COPY as M } from "./copy";

// ---- the parts both blocks of row NT-D are drawn with -----------------------------------------------------------------

const MARK: Record<
  Mark,
  { word: string; variant: `${"primary" | "warning" | "success" | "destructive"}-light` }
> = {
  fixed: { word: M.fixedTag, variant: "primary-light" },
  ask: { word: M.askTag, variant: "warning-light" },
  keep: { word: M.keepTag, variant: "success-light" },
  block: { word: M.blockTag, variant: "destructive-light" },
};

export function BlockTable({
  slot,
  title,
  intro,
  asks,
  heads,
  children,
}: {
  slot: string;
  title: string;
  intro: string;
  asks: number;
  heads: readonly string[];
  children: ReactNode;
}) {
  return (
    <>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div className="flex flex-col gap-0.5">
          <h2 id={`${slot}-ten`} className="text-base font-semibold">
            {title}
          </h2>
          <p className="text-sm text-muted-foreground">{intro}</p>
        </div>
        <Badge variant={asks === 0 ? "success-light" : "warning-light"} data-slot="con-cau">
          {M.open(asks)}
        </Badge>
      </div>
      {/* Width 0, at least the full row: the table scrolls inside itself instead of widening the page. */}
      <div
        role="table"
        aria-labelledby={`${slot}-ten`}
        className="w-0 min-w-full overflow-x-auto rounded-xl border text-sm"
      >
        <div
          role="row"
          className="grid grid-cols-6 gap-3 border-b px-3 py-2 text-xs text-muted-foreground"
        >
          {heads.map((h, i) => (
            <span role="columnheader" key={h} className={i % 2 ? "col-span-2" : undefined}>
              {h}
            </span>
          ))}
        </div>
        {children}
      </div>
    </>
  );
}

/** One row: what it is about, its value, the file's words, and how the machine knows with the presses that answer it. */
export function BlockRow({
  id,
  mark,
  name,
  value,
  example,
  source,
  why,
  presses,
}: {
  id: string;
  mark: Mark;
  name: ReactNode;
  value: ReactNode;
  example: ReactNode;
  source: string;
  why: string;
  presses?: readonly { word: string; onPress: () => void }[];
}) {
  const { word, variant } = MARK[mark];
  return (
    <div
      role="row"
      data-line={id}
      data-state={mark === "ask" ? "can-nguoi" : undefined}
      className={`grid grid-cols-6 items-start gap-3 border-b px-3 py-2 last:border-0 ${mark === "ask" ? "bg-warning/10" : ""}`}
    >
      <span role="cell" className="pt-1.5 font-medium">
        {name}
      </span>
      <span role="cell" className="col-span-2 min-w-0 *:max-w-full">
        {value}
      </span>
      <span
        role="cell"
        className="min-w-0 pt-2 font-mono text-xs text-muted-foreground wrap-break-word"
      >
        {example}
      </span>
      <span
        role="cell"
        className="col-span-2 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 pt-1.5"
      >
        <Badge variant={variant}>{word}</Badge>
        {source ? <span className="text-xs text-muted-foreground">{source}</span> : null}
        <span className="text-muted-foreground">{why}</span>
        {presses?.length ? (
          <span className="flex basis-full flex-wrap gap-2">
            {presses.map((p, i) => (
              <Button
                key={p.word}
                size="sm"
                variant={i === 0 ? "outline" : "ghost"}
                onClick={p.onPress}
              >
                {p.word}
              </Button>
            ))}
          </span>
        ) : null}
      </span>
    </div>
  );
}

/**
 * A press that answers a row is gone after it: the keyboard stays on the row, on its field or its first control. A
 * person already on another control keeps it, or their next Enter would press the answered row again.
 */
export const stayOn = (root: HTMLElement | null, id: string) =>
  setTimeout(() => {
    const row = root?.querySelector(`[data-line="${CSS.escape(id)}"]`);
    const on = document.activeElement;
    if (on && on !== document.body && !row?.contains(on)) return;
    row?.querySelector<HTMLElement>("input, [role=combobox], button")?.focus();
  });

// ---- the block --------------------------------------------------------------------------------------------------------

const NAME: Record<AboutField, ConceptCode> = {
  project: "Subdivision",
  complex: "Complex",
  kind: "PropertySubType",
  priceUnit: "PriceUnit",
};
const PRICE_UNITS: Record<PriceUnit, ConceptCode> = {
  Billion: "PriceUnitBillion",
  Million: "PriceUnitMillion",
  Dong: "PriceUnitDong",
  MillionPerSqm: "PriceUnitMillionPerSqm",
};
const NONE = "__none__";
const COLUMN = "__column__";

/** The project field's draft of a guessed project. */
function draftOf(p: ContextProject | null | undefined): ProjectDraft {
  if (!p) return { typed: "", pick: null, exact: [] };
  const { choice, name } = p;
  const pick =
    "subdivisionKey" in choice
      ? { kind: "catalog" as const, name, subdivisionKey: choice.subdivisionKey }
      : "pendingSubdivisionId" in choice
        ? { kind: "company" as const, name, pendingSubdivisionId: choice.pendingSubdivisionId }
        : { kind: "new" as const, name };
  return { typed: name, pick, exact: [] };
}

/** What the words in the project field answer: the project they stand for, or that nobody has said which one. */
function answerOf(d: ProjectDraft): AboutAnswer {
  const sent = projectToSend(d);
  if (!sent.ok || !sent.choice) return "other";
  return { project: { choice: sent.choice, name: d.pick?.name ?? d.exact[0]!.name } };
}

/** The choices of one of the other three lines, what is chosen now, and the answer each choice stands for. */
function choicesOf(line: AboutLine, guess: AboutLine) {
  const now = line.contexts[0];
  if (line.field === "kind")
    return {
      value: now?.propertySubType,
      items: Object.entries(VALUE_CONCEPTS["Unit.propertySubType"]!).map(([value, concept]) => ({
        value,
        label: label(concept),
      })),
      answer: (v: string | null): AboutAnswer => ({
        propertySubType: v as ListingPropertySubType | null,
      }),
    };
  if (line.field === "priceUnit")
    return {
      value: now?.priceUnit,
      items: Object.entries(PRICE_UNITS).map(([value, concept]) => ({
        value,
        label: label(concept),
      })),
      answer: (v: string | null): AboutAnswer => ({ priceUnit: v as PriceUnit | null }),
    };
  const byColumn = guess.source === "column" && guess.at;
  const one = now && now.scope !== "column" ? now.complexName : undefined;
  const names = new Set([...(guess.options ?? []), ...(line.options ?? []), ...(one ? [one] : [])]);
  return {
    value: now?.scope === "column" ? COLUMN : one,
    items: [
      ...(byColumn ? [{ value: COLUMN, label: A.byColumn(guess.at!) }] : []),
      ...[...names].map((name) => ({ value: name, label: name })),
    ],
    answer: (v: string | null): AboutAnswer => ({ complexName: v }),
  };
}

// ---- what the screen holds of it --------------------------------------------------------------------------------------

/** What the import screen holds of the file: the guess, what the person said, and the contexts once «Tiếp» settled them. */
export interface About {
  origin: FileOrigin;
  lines?: readonly AboutLine[];
  /** The choices the guess was read under. */
  guessedFrom?: Choices;
  answers: AboutAnswers;
  notes?: NotesAnswer;
  supplement?: SupplementAnswers;
  contexts?: ImportContext[];
}

/** The file's project a person named, or null for none; undefined while the machine's guess stands. */
function projectNamed(answers: AboutAnswers): ContextProject | null | undefined {
  const said = answers["project"];
  return typeof said === "object" && "project" in said ? said.project : undefined;
}

/** What one request says: the settled contexts, or the project named so far for the machine to guess under. */
export function bodyOf(a: About | null): FileAbout | undefined {
  if (!a) return undefined;
  const { origin, contexts, notes, supplement } = a;
  const project = projectNamed(a.answers);
  return {
    origin,
    ...(contexts ? { contexts } : project === undefined ? {} : { project }),
    ...(notes ? { notes } : {}),
    ...(supplement ? { supplement } : {}),
  };
}

/** The answers as they stand, and whether the machine must guess again: another project says other things. */
export function sayAbout(a: About, answers: AboutAnswers): { next: About; ask: boolean } {
  const [before, after] = [projectNamed(a.answers), projectNamed(answers)];
  const ask = JSON.stringify(before?.choice ?? before) !== JSON.stringify(after?.choice ?? after);
  // A phân khu chosen under one project is not one of the next.
  const complexes = new Set(a.lines?.filter((l) => l.field === "complex").map((l) => l.id));
  const kept = Object.fromEntries(Object.entries(answers).filter(([id]) => !complexes.has(id)));
  return { next: { ...a, answers: ask ? kept : answers }, ask };
}

/** «Tiếp»: what nobody has to answer any more is what the import writes. */
export const settle = (a: About, lines: readonly AboutLine[]): About => ({
  ...a,
  contexts: settledOf(answered(lines, a.answers)),
});

/** Back on the first step: the guess and the answers stand, and nothing is settled. */
export function openAgain(a: About): About {
  const { contexts: _settled, ...open } = a;
  return open;
}

// ---- the block --------------------------------------------------------------------------------------------------------

export function FileContextBlock({
  lines,
  answers,
  onAnswers,
  groupRows,
  noteRows,
  notes,
  onNotes,
}: {
  /** The machine's guess, as the last preview gave it. */
  lines: readonly AboutLine[];
  answers: AboutAnswers;
  onAnswers: (next: AboutAnswers) => void;
  /** The rows between the units that say what the rows under them are about. */
  groupRows?: TextRowsRead;
  /** The rows of words that name nothing known: one question for all of them. */
  noteRows?: TextRowsRead;
  notes?: NotesAnswer;
  onNotes: (answer: NotesAnswer) => void;
}) {
  const root = useRef<HTMLElement>(null);
  // The words a person is typing, which name no project yet; the answer says what they stand for.
  const [drafts, setDrafts] = useState<Readonly<Record<string, ProjectDraft>>>({});
  const shown = answered(lines, answers);
  const askNotes = !!noteRows?.count && notes === undefined;
  const asks = shown.filter((l) => l.mark === "ask").length + Number(askNotes);

  const say = (id: string, answer: AboutAnswer | null) =>
    onAnswers(
      answer === null
        ? Object.fromEntries(Object.entries(answers).filter(([key]) => key !== id))
        : { ...answers, [id]: answer },
    );
  const type = (id: string, draft: ProjectDraft) => {
    setDrafts({ ...drafts, [id]: draft });
    say(id, answerOf(draft));
  };
  const clear = (id: string, answer: AboutAnswer) => {
    setDrafts({ ...drafts, [id]: draftOf(null) });
    say(id, answer);
    stayOn(root.current, id);
  };

  const pressesOf = (line: AboutLine) => {
    if (line.mark !== "ask") return [];
    const blank = { word: A.blank, onPress: () => clear(line.id, { project: null }) };
    if (!line.contexts[0]?.project) return [blank];
    return [
      {
        word: A.yes,
        onPress: () => {
          say(line.id, "yes");
          stayOn(root.current, line.id);
        },
      },
      { word: A.otherProject, onPress: () => clear(line.id, "other") },
    ];
  };

  return (
    <section ref={root} data-slot="tep-noi-ve-dau" className="flex flex-col gap-3">
      <BlockTable slot="tep-noi-ve-dau" title={A.title} intro={A.intro} asks={asks} heads={A.heads}>
        {shown.map((line, n) => {
          const guess = lines[n]!;
          const name = label(NAME[line.field]);
          const at =
            line.field === "project" && line.at
              ? line.id.startsWith("project:sheet:")
                ? A.sheet(line.at)
                : A.column(line.at)
              : "";
          const field = `boi-canh-${line.id}`;
          const words = (
            <>
              {name}
              {at ? (
                <span className="block text-xs font-normal text-muted-foreground"> {at}</span>
              ) : null}
            </>
          );
          const example = line.source === "unit-codes" || guess.source === "unit-codes";
          return (
            <BlockRow
              key={line.id}
              id={line.id}
              mark={line.mark}
              name={
                line.field === "project" && !line.count ? (
                  <label htmlFor={field}>{words}</label>
                ) : (
                  words
                )
              }
              value={
                line.field !== "project" ? (
                  <LineSelect
                    name={name}
                    line={line}
                    guess={guess}
                    onAnswer={(a) => say(line.id, a)}
                  />
                ) : line.count ? (
                  // One field cannot name the projects of several names.
                  <span className="block pt-1.5 text-muted-foreground">
                    {A.moreNames(line.count)}
                  </span>
                ) : (
                  <ProjectField
                    id={field}
                    draft={drafts[line.id] ?? draftOf(line.contexts[0]?.project)}
                    onChange={(d) => type(line.id, d)}
                  />
                )
              }
              example={line.example ? (example ? A.codes(line.example) : line.example) : "—"}
              source={line.source ? A.source[line.source] : ""}
              why={A.why(line)}
              presses={pressesOf(line)}
            />
          );
        })}
        {noteRows?.count ? (
          <BlockRow
            id="notes"
            mark={askNotes ? "ask" : "keep"}
            name={A.notes}
            value={<span className="block pt-1.5">{A.notesValue(noteRows.count)}</span>}
            example={noteRows.example}
            source={A.source.values}
            why={askNotes ? A.notesWhy : notes === "rows" ? A.stillRows : A.notUnits}
            // Both stay after an answer: the other one is one press away.
            presses={[
              { word: A.notUnits, onPress: () => onNotes("not-units") },
              { word: A.stillRows, onPress: () => onNotes("rows") },
            ]}
          />
        ) : null}
      </BlockTable>
      {groupRows?.count ? (
        <p data-slot="dong-nhom" className="text-sm text-muted-foreground">
          {A.groups(groupRows.count, groupRows.example)}
        </p>
      ) : null}
    </section>
  );
}

function LineSelect({
  name,
  line,
  guess,
  onAnswer,
}: {
  name: string;
  line: AboutLine;
  guess: AboutLine;
  onAnswer: (a: AboutAnswer | null) => void;
}) {
  const { value, items, answer } = choicesOf(line, guess);
  const all = [...items, { value: NONE, label: A.blank }];
  return (
    <Select
      value={value ?? NONE}
      items={all}
      onValueChange={(v) => {
        if (v === null) return;
        // The file's own column is the machine's guess: taking it again takes the answer back.
        onAnswer(v === COLUMN ? null : answer(v === NONE ? null : String(v)));
      }}
    >
      <SelectTrigger aria-label={`${A.heads[1]}: ${name}`}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {all.map((i) => (
          <SelectItem key={i.value} value={i.value}>
            {i.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
