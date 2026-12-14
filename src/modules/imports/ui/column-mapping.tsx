"use client";
// The column step by what the product needs to know (row NT-B, GH1; option C of the owner's clickable mock-up, 09/12):
// one row per standard field the file answers, the column it comes from, three examples, and how the machine knows.
// Columns no standard field takes are bundled below as the company's custom fields; owner and running-number columns
// are bundled apart and never imported. Every row reads the server's marks: the screen decides nothing itself.
import { useState } from "react";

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
import { label } from "@/modules/company-config";

import { examplesOf } from "../guess";
import { ownFieldName, stuckInField, type Choices, type ColumnMatch } from "../mark";
import { composedRows } from "../compose";
import { STANDARD_TARGETS, TARGET_CONCEPT, type StandardTarget, type Target } from "../targets";
import { IMPORT_COPY as C, MAPPING_COPY as M } from "./copy";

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
  if (c.why === "target-retired") return M.retired;
  if (c.why === "same-target")
    return c.problems?.includes("field-limit") ? M.sharedFieldFull : M.sharedField;
  if (c.why !== "field-refused") return M.unsure;
  if (c.problems?.includes("field-limit")) return M.refused.full;
  const name = c.target && "newField" in c.target ? c.target.newField.name : ownFieldName(c);
  return c.problems?.includes("name-taken") ? M.refused.taken(name) : M.refused.other;
}

export function ColumnMapping({
  columns,
  rows,
  choices,
  choose,
  borrowed = [],
}: {
  columns: readonly ColumnMatch[];
  rows: readonly (readonly string[])[];
  choices: Choices;
  choose: (next: Choices) => void;
  /** Row NT-B, GH3: columns whose broken header took a name from a sheet of the same shape. */
  borrowed?: readonly { index: number; sheet: string }[];
}) {
  const borrowedNote = (index: number | undefined) => {
    const b = index === undefined ? undefined : borrowed.find((x) => x.index === index);
    return b ? (
      <span data-slot="ten-muon" className="text-xs text-muted-foreground">
        {M.borrowed(b.sheet)}
      </span>
    ) : null;
  };
  const [open, setOpen] = useState<{ others: boolean; custom: boolean; owner: boolean }>({
    others: false,
    custom: false,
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
  const setColumns = (patch: Choices["columns"]) =>
    choose({ ...choices, columns: { ...choices.columns, ...patch } });
  const asCustom = (c: ColumnMatch): Target => ({
    newField: { name: c.freeName ?? ownFieldName(c), kind: "text", options: [] },
  });

  const bundled = columns.filter(
    (c) => c.why === "owner-column" || c.why === "sequence" || c.why === "empty-column",
  );
  const owners = bundled.filter((c) => c.why === "owner-column");
  const sequences = bundled.filter((c) => c.why !== "owner-column");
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
  const codeParts = columns.filter((c) => c.why === "code-part");
  // A column the server keeps out of the custom fields: refused as a new one, or sharing one with another column. It
  // is blocked, so it never stands among the columns «Giữ nguyên»; it has its own row above with the reason.
  const stuck = columns.filter(stuckInField);
  const custom = columns.filter(
    (c) =>
      c.why !== "code-part" &&
      !stuck.includes(c) &&
      ((c.target && ("newField" in c.target || "custom" in c.target)) ||
        c.why === "field-overflow"),
  );
  const overflow = custom.filter((c) => c.why === "field-overflow");

  /** Move a standard field to another column: the column it leaves goes back to the custom fields. */
  const moveTo = (t: StandardTarget, value: string) => {
    const patch: Choices["columns"] = {};
    for (const c of columns) if (isStandard(c, t)) patch[c.index] = { target: asCustom(c) };
    if (value !== NONE) patch[Number(value)] = { target: { standard: t } };
    setColumns(patch);
  };

  // Row NT-B, S4-r1 t5: columns no row above takes, which would otherwise wait with no control to answer them.
  const unsure = columns.filter(
    (c) => !c.target && c.mark !== "block" && (c.why === "unknown" || c.why === "target-retired"),
  );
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
  const asks = shown.filter(asksAt).length + waiting.length;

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

  return (
    <div data-slot="ghep-cot-chuan" className="flex flex-col gap-3">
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
          return (
            <div
              role="row"
              key={t}
              data-state={ask ? "can-nguoi" : undefined}
              className={`${grid} border-b px-3 py-2 last:border-0 ${ask ? "bg-warning/10" : ""}`}
            >
              <span role="cell" className="font-medium">
                {label(TARGET_CONCEPT[t])}
              </span>
              <span role="cell" className="col-span-2 min-w-0 *:max-w-full">
                {columnSelect(t, current ?? tie)}
              </span>
              <span
                role="cell"
                className="min-w-0 font-mono text-xs text-muted-foreground wrap-break-word"
              >
                {at ? exampleCell(at.index) : "—"}
              </span>
              <span
                role="cell"
                className="col-span-2 flex flex-wrap items-center gap-x-2.5 gap-y-1.5"
              >
                <Badge variant={TAG_VARIANT[how.tag]}>{TAG_WORD[how.tag]}</Badge>
                {how.source ? (
                  <span className="text-xs text-muted-foreground">{how.source}</span>
                ) : null}
                <span className="text-muted-foreground">{how.why}</span>
                {borrowedNote(at?.index)}
                {tie ? (
                  <span className="flex basis-full gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        setColumns({ [tie.index]: { target: { standard: tie.candidates![0]! } } })
                      }
                    >
                      {M.yes}
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        const other = tie.candidates![1];
                        setColumns({
                          [tie.index]: { target: other ? { standard: other } : asCustom(tie) },
                        });
                      }}
                    >
                      {tie.candidates![1] !== undefined
                        ? M.otherIs(label(TARGET_CONCEPT[tie.candidates![1]!]))
                        : M.notThis}
                    </Button>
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
              data-state="can-nguoi"
              data-slot="cot-chua-ro"
              // Every row that waits on a person is tinted, so «Còn N câu» matches the tinted rows. In dark mode a
              // blocked row's tint is halved: the red «Chặn» badge reads 4.3:1 on the full tint, 4.7:1 on half.
              className={`${grid} border-b px-3 py-2 last:border-0 ${blocked ? "bg-warning/10 dark:bg-warning/5" : "bg-warning/10"}`}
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
        open={open.custom}
        onToggle={() => setOpen({ ...open, custom: !open.custom })}
        head={M.customHead(custom.length - overflow.length)}
        // One hint at a time: both on one line made the page wider than a 1024 window.
        hint={overflow.length ? M.overflow(overflow.length) : M.customHint}
      >
        {custom.map((c) => {
          const draft = c.target && "newField" in c.target ? c.target.newField : null;
          const kind = draft?.kind ?? null;
          return (
            <div key={c.index} data-slot="truong-rieng" className={`${grid} py-1.5`}>
              <span className="font-medium">{c.header || `Cột ${c.index + 1}`}</span>
              <span className="col-span-2 text-muted-foreground">
                {c.why === "field-overflow"
                  ? M.overflowTag
                  : kind
                    ? M.kinds[kind]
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
              {c.why === "sequence" ? M.seqLine : M.emptyLine}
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
