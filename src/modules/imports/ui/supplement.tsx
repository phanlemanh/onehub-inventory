"use client";
// Row NT-D (AC-7, AC-8, AC-9): the block «the file does not have it, the machine supplies it», under the column table. One
// line for each thing supplied or asked: the field, the value, how many cells, one mark and where it comes from. The
// answers belong to the screen; an answer is shown at once, and the next preview counts again.
import { useRef } from "react";

import { Button } from "@/components/ui/button";
import type { ConceptCode } from "@/generated/labels";
import { groupKey, label } from "@/modules/company-config";

import type { ContextSource } from "../file-context";
import type { Mark } from "../mark";
import { kindColumnOf, type Fill, type SuppliedField, type SupplementAnswers } from "../supplement";
import type { MarkedTable } from "../table";
import { VALUE_CONCEPTS } from "../targets";
import { SUPPLEMENT_COPY as S } from "./copy";
import { BlockRow, BlockTable, stayOn } from "./file-context";

const NAME: Record<SuppliedField, ConceptCode> = {
  project: "Subdivision",
  complex: "Complex",
  kind: "PropertySubType",
  stories: "Stories",
};

const shownValue = (f: Fill): string =>
  f.field === "kind"
    ? label(VALUE_CONCEPTS["Unit.propertySubType"]![String(f.value)]!)
    : String(f.value);

/** Where a filled value comes from, and why in one sentence. */
function sourceOf(f: Fill): { source: string; why: string } {
  if (f.source === "File") return { source: S.fromFile, why: "" };
  if (f.source === "group-row") return { source: S.fromFile, why: S.group };
  if (f.source === "column") return { source: S.fromFile, why: S.column };
  return { source: S.fromContext, why: S.settled };
}

interface Line {
  id: string;
  fill: Fill;
  value: string;
  cells: string;
  /** What the person said about it, in words; undefined while nothing was said. */
  said?: string;
  /** Whether what was said leaves the cells as they are. */
  left: boolean;
  why: string;
  presses: readonly { word: string; answer: SupplementAnswers }[];
  /** The answers with this line's taken back. */
  back: SupplementAnswers;
}

/** The numbers of stories are one question: one answer takes them all, so they are one line. */
function storiesAsOne(fills: readonly Fill[]): Fill[] {
  const stories = fills.filter((f) => f.field === "stories");
  const [first] = stories;
  if (!first) return [...fills];
  const values = stories.map((f) => Number(f.value)).toSorted((a, b) => a - b);
  return [
    ...fills.filter((f) => f.field !== "stories"),
    { ...first, value: values.join(" · "), cells: stories.reduce((n, f) => n + f.cells, 0) },
  ];
}

const without = <T,>(all: Readonly<Record<string, T>>, key: string): Record<string, T> =>
  Object.fromEntries(Object.entries(all).filter(([k]) => k !== key));

function lineOf(fill: Fill, a: SupplementAnswers): Line {
  const value = shownValue(fill);
  const raw = fill.raw ?? "";
  if (fill.ask === "change") {
    const key = groupKey(raw);
    const said = a.kinds?.[key];
    const answer = (x: "keep" | "change") => ({ ...a, kinds: { ...a.kinds, [key]: x } });
    return {
      id: `kind:${key}:${fill.value}`,
      fill,
      value,
      cells: S.written(fill.cells, raw),
      ...(said ? { said: said === "keep" ? S.keep : S.change(value) } : {}),
      left: said === "keep",
      why: S.differs,
      presses: [
        { word: S.keep, answer: answer("keep") },
        { word: S.change(value), answer: answer("change") },
      ],
      back: { ...a, kinds: without(a.kinds ?? {}, key) },
    };
  }
  if (fill.ask === "take") {
    const { stories, ...rest } = a;
    return {
      id: "stories",
      fill,
      value,
      cells: S.empty(fill.cells),
      ...(stories ? { said: stories === "take" ? S.take : S.blank } : {}),
      left: stories === "blank",
      why: S.stories(raw),
      presses: [
        { word: S.take, answer: { ...a, stories: "take" } },
        { word: S.blank, answer: { ...a, stories: "blank" } },
      ],
      back: rest,
    };
  }
  const blank = a.blank ?? [];
  const cleared = blank.includes(fill.field);
  return {
    id: `${fill.field}:${fill.value}:${fill.source}`,
    fill,
    value,
    cells: S.empty(fill.cells),
    ...(cleared ? { said: S.blank } : {}),
    left: cleared,
    why: sourceOf(fill).why,
    presses: [{ word: S.blank, answer: { ...a, blank: [...blank, fill.field] } }],
    back: { ...a, blank: blank.filter((f) => f !== fill.field) },
  };
}

export function SupplementBlock({
  fills,
  answers,
  onAnswers,
}: {
  fills: readonly Fill[];
  answers: SupplementAnswers;
  onAnswers: (next: SupplementAnswers) => void;
}) {
  const root = useRef<HTMLElement>(null);
  if (fills.length === 0) return null;
  const lines = storiesAsOne(fills).map((f) => lineOf(f, answers));
  const markOf = (l: Line): Mark =>
    l.said ? (l.left ? "keep" : "fixed") : l.fill.ask ? "ask" : "fixed";
  const press = (l: Line, next: SupplementAnswers) => () => {
    onAnswers(next);
    stayOn(root.current, l.id);
  };
  return (
    <section ref={root} data-slot="may-bo-sung" className="flex flex-col gap-3">
      <BlockTable
        slot="may-bo-sung"
        title={S.title}
        intro={S.intro}
        asks={lines.filter((l) => markOf(l) === "ask").length}
        heads={S.heads}
      >
        {lines.map((l) => (
          <BlockRow
            key={l.id}
            id={l.id}
            mark={markOf(l)}
            name={label(NAME[l.fill.field])}
            value={
              <span className="flex flex-wrap items-center gap-x-2 gap-y-1 pt-1">
                {l.left ? "—" : l.value}
                {/* The press that clears a filled value stands beside the value it clears. */}
                {!l.fill.ask && !l.said ? (
                  <Button size="sm" variant="ghost" onClick={press(l, l.presses[0]!.answer)}>
                    {S.blank}
                  </Button>
                ) : null}
              </span>
            }
            example={<span className="font-sans text-sm">{l.cells}</span>}
            source={sourceOf(l.fill).source}
            why={l.said ? S.chose(l.said) : l.why}
            presses={
              l.said
                ? [{ word: S.again, onPress: press(l, l.back) }]
                : l.fill.ask
                  ? l.presses.map((p) => ({ word: p.word, onPress: press(l, p.answer) }))
                  : []
            }
          />
        ))}
      </BlockTable>
    </section>
  );
}

// ---- the preview step -------------------------------------------------------------------------------------------------

/**
 * What the machine writes at one place of the preview — a supplied field, or a column of the file — with its source. A
 * name in a column of the file is the file's own word: the row shows it there already.
 */
export function suppliedShown(
  marked: MarkedTable,
  row: number,
  at: SuppliedField | number,
): { text: string; source: string } | null {
  const { settled: s, context } = marked.rows[row] ?? {};
  const field = typeof at === "number" ? (kindColumnOf(marked.columns) === at ? "kind" : null) : at;
  if (!s || !field) return null;
  const from = (text: string | undefined, source: ContextSource | undefined) =>
    text && source !== "column"
      ? { text, source: source === "group-row" ? S.group : S.fromContext }
      : null;
  switch (field) {
    case "project":
      return from(s.project?.name, context?.projectSource);
    case "complex":
      return from(s.complex, context?.complexSource);
    case "kind":
      return from(
        s.kind && label(VALUE_CONCEPTS["Unit.propertySubType"]![s.kind.value]!),
        context?.kindSource,
      );
    case "stories":
      return s.stories ? { text: String(s.stories.value), source: S.fromFile } : null;
  }
}

/** The fields the import supplies and the file has no column for: each one more column of the preview. */
export function suppliedColumns(marked: MarkedTable): { field: SuppliedField; name: string }[] {
  const inFile = kindColumnOf(marked.columns) >= 0;
  return (Object.keys(NAME) as SuppliedField[])
    .filter(
      (f) => !(f === "kind" && inFile) && marked.rows.some((_, i) => suppliedShown(marked, i, f)),
    )
    .map((field) => ({ field, name: label(NAME[field]) }));
}
