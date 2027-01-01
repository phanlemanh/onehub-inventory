"use client";
// The columns no standard field takes (row nap-tep-cot-la-cho-bam-giu): nothing of them enters the company until the
// person presses «Giữ». A column that looks like a person's is asked by itself; the others are answered with one press.
// Every row says the field the column goes into, for that field, not the header, is what a press sends.
import { useRef, useState, type ReactNode } from "react";

import { Badge } from "@/components/reui/badge";
import { Button } from "@/components/ui/button";

import { heldGroups } from "../held-columns";
import { ownFieldName, type ColumnMatch, type HeldTarget } from "../mark";
import { HELD_COPY as H, MAPPING_COPY as M } from "./copy";

/** The name of the field a waiting column goes into once kept. */
export const heldFieldName = (to: HeldTarget, names: Readonly<Record<string, string>>): string =>
  "newField" in to ? to.newField.name : (names[to.custom] ?? "");

const ROW =
  "grid grid-cols-6 items-center gap-3 border-t px-3 py-2.5 data-[nhom=nguoi]:bg-warning/10";

export function HeldColumnsBlock({
  held,
  room,
  kept,
  names,
  examples,
  guess,
  onKeep,
  onDrop,
}: {
  /** The columns still waiting. */
  held: readonly ColumnMatch[];
  /** How many more custom fields the company can hold, with the columns of this file kept so far. */
  room: number;
  /** How many columns of this file became new fields: dropping one of them makes room. */
  kept: number;
  /** The names of the company's own fields a column goes into, by code. */
  names: Readonly<Record<string, string>>;
  examples: (index: number) => ReactNode;
  /** Row NT-E: the machine's guess on the column, with its presses. */
  guess: (c: ColumnMatch) => ReactNode;
  onKeep: (columns: readonly ColumnMatch[]) => void;
  onDrop: (columns: readonly ColumnMatch[]) => void;
}) {
  const root = useRef<HTMLElement>(null);
  const [refused, setRefused] = useState(false);
  const { alone, together } = heldGroups(held);
  const makesField = (c: ColumnMatch) => !!c.proposed && "newField" in c.proposed;
  /** With no place left a column that would make a field has no press to keep it: the line beside it says why. */
  const hasPlace = (c: ColumnMatch) => room > 0 || !makesField(c);
  // Every column that waits takes a place, the ones asked alone too: what is over is counted over both groups.
  const over = held.filter(makesField).length - room;
  // No button is greyed (design/behaviors.md): what would refuse the press is said beside it, before it, once: with the
  // group, or under the columns asked alone when no column of the group makes a field.
  const isGroupOver = over > 0 && together.some(makesField);
  const isAloneOver = over > 0 && !isGroupOver;
  const nameOf = (c: ColumnMatch) => c.header.trim() || ownFieldName(c);
  // The answered row leaves the block: the keyboard goes on to the next question, or stays on the block.
  const answer = (
    act: (columns: readonly ColumnMatch[]) => void,
    columns: readonly ColumnMatch[],
  ) => {
    setRefused(false);
    act(columns);
    setTimeout(() => (root.current?.querySelector<HTMLElement>("button") ?? root.current)?.focus());
  };
  const keep = (columns: readonly ColumnMatch[]) => {
    const isRefused =
      columns.length > 1 ? over > 0 : columns.filter(makesField).length > Math.max(room, 0);
    if (isRefused) setRefused(true);
    else answer(onKeep, columns);
  };

  const row = (c: ColumnMatch, group: "nguoi" | "con-lai", actions: ReactNode) => (
    <div
      key={c.index}
      data-col={c.index}
      data-nhom={group}
      data-slot="cot-cho"
      data-state={group === "nguoi" ? "can-nguoi" : undefined}
      className={ROW}
    >
      <span className="min-w-0 font-medium wrap-break-word">{nameOf(c)}</span>
      <span className="col-span-2 min-w-0 text-muted-foreground wrap-break-word">
        {H.into(heldFieldName(c.proposed!, names), "custom" in c.proposed!)}
        {"newField" in c.proposed! ? ` · ${M.kinds[c.proposed.newField.kind]}` : null}
        {c.why === "code-part" ? <span className="block">{H.codePart}</span> : null}
        {c.why === "target-retired" ? <span className="block">{M.retired}</span> : null}
      </span>
      <span className="min-w-0 font-mono text-xs text-muted-foreground wrap-break-word">
        {examples(c.index)}
      </span>
      <span className="col-span-2 flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
        {c.sign ? (
          <>
            <Badge variant="warning-light">{M.askTag}</Badge>
            <span className="text-muted-foreground">{H.signs[c.sign]}</span>
          </>
        ) : null}
        {actions}
      </span>
      {guess(c)}
    </div>
  );
  const keepOne = (c: ColumnMatch) => (
    <Button size="sm" variant="outline" aria-label={H.keepOf(nameOf(c))} onClick={() => keep([c])}>
      {H.keep}
    </Button>
  );
  const dropOne = (c: ColumnMatch) => (
    <Button
      size="sm"
      variant="ghost"
      aria-label={H.dropOf(nameOf(c))}
      onClick={() => answer(onDrop, [c])}
    >
      {M.dropColumn}
    </Button>
  );

  // The one press for the columns not asked by themselves; a column left by itself carries it on its own row.
  const answerTogether = (
    <span className="flex flex-wrap gap-2">
      {together.length > 1 || together.every(hasPlace) ? (
        <Button size="sm" variant="outline" data-nut="giu-ca" onClick={() => keep(together)}>
          {H.keepAll(together.length)}
        </Button>
      ) : null}
      <Button size="sm" variant="ghost" data-nut="bo-ca" onClick={() => answer(onDrop, together)}>
        {H.dropAll(together.length)}
      </Button>
    </span>
  );

  return (
    <section
      ref={root}
      tabIndex={-1}
      aria-labelledby="cot-chua-vao"
      data-slot="cot-chua-vao"
      className="w-0 min-w-full overflow-x-auto rounded-xl border text-sm outline-none focus-visible:ring-(length:--focus-ring-width) focus-visible:ring-ring"
    >
      <div className="flex flex-col gap-0.5 px-3 py-3">
        <h3 id="cot-chua-vao" className="font-semibold">
          {H.head(held.length)}
        </h3>
        {held.length > 0 ? <p className="text-muted-foreground">{H.intro}</p> : null}
      </div>
      {alone.map((c) =>
        row(
          c,
          "nguoi",
          <span className="flex gap-2">
            {hasPlace(c) ? keepOne(c) : null}
            {dropOne(c)}
          </span>,
        ),
      )}
      {isAloneOver ? (
        <p
          role={refused ? "alert" : undefined}
          data-slot="vuot-tran"
          className={`border-t px-3 py-2.5 ${refused ? "text-destructive" : "bg-warning/10"}`}
        >
          {room > 0 ? H.over(room, over) : H.full(kept > 0)}
        </p>
      ) : null}
      {together.length > 0 ? (
        <>
          <div
            data-state="can-nguoi"
            className="flex flex-wrap items-center justify-between gap-2 border-t bg-warning/10 px-3 py-2.5"
          >
            <span className="flex flex-wrap items-center gap-2.5">
              <Badge variant="warning-light">{M.askTag}</Badge>
              <span className="font-medium">{H.group(together.length, alone.length > 0)}</span>
              <span className="text-muted-foreground">{H.groupHint}</span>
            </span>
            {together.length > 1 ? answerTogether : null}
          </div>
          {isGroupOver ? (
            <p
              role={refused ? "alert" : undefined}
              data-slot="vuot-tran"
              className={`border-t px-3 py-2.5 ${refused ? "text-destructive" : "bg-warning/10"}`}
            >
              {room > 0 ? H.over(room, over) : H.full(kept > 0)}
            </p>
          ) : null}
          {together.map((c) =>
            row(
              c,
              "con-lai",
              together.length > 1 ? (
                <span className="flex gap-2">
                  {over > 0 && hasPlace(c) ? keepOne(c) : null}
                  {dropOne(c)}
                </span>
              ) : (
                answerTogether
              ),
            ),
          )}
        </>
      ) : null}
    </section>
  );
}
