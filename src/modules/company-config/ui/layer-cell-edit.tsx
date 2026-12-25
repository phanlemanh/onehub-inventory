"use client";

// The company layer's cells that edit in place (VP11-2, AC-8): a label's words, a custom field's name, a spelling's
// standard value and an import template's name, by the same rule as the inventory's cells (Enter, F2, typing or a
// double click opens; Enter and clicking away save; Esc closes without a write). Every save goes through the layer's
// write door (`send`), as the edit dialogs of the row menu do; a field's list of choices still edits there only.
import { useState, type KeyboardEvent, type ReactNode } from "react";

import { useSaveOnAway } from "@/components/candidate/cell-editor";
import { useOpenings, useSends, type Sends } from "@/components/candidate/late-answer";
import type { FieldKey } from "@/components/candidate/column-kind";
import type { CellEditSession, GridRow, RegionCellEdit } from "@/components/candidate/data-region";
import { usePhoneLayout } from "@/components/candidate/use-phone-layout";
import { notifyResult } from "@/components/templates/notify";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import { label } from "../index";
import { valueSetOf } from "../rules";
import type { CompanyLayer } from "../layer-types";

import { LAYER_COPY as C, type GridPart } from "./copy";
import { send, type Sent } from "./layer-dialogs";
import { valueText } from "./layer-screen";

/** The one field of each part that edits in its cell; pending units edit nowhere. */
export const LAYER_CELL_FIELD: Record<GridPart, FieldKey | null> = {
  labels: "CompanyLabel.label",
  fields: "CustomField.name",
  aliases: "CompanyValueAlias.value",
  templates: "ImportTemplate.name",
  "pending-units": null,
};

/** The header of each part's editable column, for the editor's name. */
const HEADER: Record<GridPart, string> = {
  labels: C.col.own,
  fields: C.col.name,
  aliases: C.col.value,
  templates: C.col.template,
  "pending-units": C.col.code,
};

/**
 * What one cell's save sends: the part's path for the row and the body the dialog of that part sends. A single choice
 * field keeps its options (the server reads a missing list as none). Null when there is nothing to send: an empty
 * value, or a part that does not edit in place.
 */
export function layerCellRequest(
  part: GridPart,
  row: GridRow,
  value: string,
  layer: CompanyLayer,
): { path: string; body: Record<string, unknown> } | null {
  const text = value.trim();
  if (text === "") return null;
  const id = encodeURIComponent(row.id);
  switch (part) {
    case "labels":
      return { path: `labels/${id}`, body: { label: text } };
    case "fields": {
      const field = layer.fields.find((f) => f.code === row.id);
      return {
        path: `fields/${id}`,
        body:
          field?.kind === "single_select"
            ? { name: text, options: [...field.options] }
            : { name: text },
      };
    }
    case "aliases":
      return { path: `aliases/${id}`, body: { value: text } };
    case "templates":
      return { path: `templates/${id}`, body: { name: text } };
    case "pending-units":
      return null;
  }
}

/** The value a cell holds now, as its save would send it: a spelling's standard value, not its words on screen. */
function currentOf(part: GridPart, row: GridRow, layer: CompanyLayer): string {
  if (part === "aliases") return layer.aliases.find((a) => a.id === row.id)?.value ?? "";
  const field = LAYER_CELL_FIELD[part];
  return field ? String(row[field] ?? "") : "";
}

/** What a saved cell is called in the notice: the spelling's own words for a spelling, else the new value. */
function savedName(part: GridPart, row: GridRow, value: string, layer: CompanyLayer): string {
  if (part === "aliases") return layer.aliases.find((a) => a.id === row.id)?.raw ?? value;
  return value.trim();
}

/** The line under the cell: the server's refusal, read out at once. */
function Refusal({ children }: { children: ReactNode }) {
  return (
    <div
      data-slot="cell-edit-line"
      role="alert"
      className="absolute top-full flex w-max max-w-80 min-w-(--anchor-width) rounded-b-md border bg-popover px-2 py-1.5 text-xs text-destructive shadow-md group-data-[edge=end]/cell-editor:right-0 group-data-[edge=start]/cell-editor:left-0"
    >
      {children}
    </div>
  );
}

function LayerCellEditor({
  part,
  session,
  layer,
  name,
  done,
  sends,
}: {
  part: GridPart;
  session: CellEditSession;
  layer: CompanyLayer;
  name: string;
  done: (message: string) => void;
  /** The values sent and not on the screen yet. */
  sends: Sends<string, Sent>;
}) {
  const kept = currentOf(part, session.row, layer);
  const key = `${part}:${session.row.id}`;
  const previous = sends.of(key) ?? kept;
  // Null while nothing is typed: the cell then shows the value it has now, or the one on its way to it, and leaving it
  // writes nothing. Should that one not be saved, the cell shows the value that is kept again.
  const [typed, setTyped] = useState<string | null>(session.initialText ?? null);
  const text = typed ?? previous;
  const [refusal, setRefusal] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const { sent } = useOpenings();

  const save = async (value: string) => {
    const request = layerCellRequest(part, session.row, value, layer);
    // Nothing to write: an empty value, or the value the cell already holds.
    if (!request || value.trim() === previous) return session.close();
    setBusy(true);
    const still = sent();
    const r = await sends.send(key, part === "aliases" ? value : value.trim(), () =>
      send(request.path, "PATCH", request.body),
    );
    setBusy(false);
    if (!r.ok) {
      const why = Object.values(r.errors)[0] ?? C.failed;
      if (still()) setRefusal(why);
      // The cell was left meanwhile: said by its own name, never in the cell open now.
      else
        notifyResult({
          message: `${savedName(part, session.row, kept, layer)}: ${why === C.failed ? C.failedLater : why}`,
        });
      return;
    }
    session.close();
    done(C.saved(savedName(part, session.row, value, layer)));
  };
  const submit = () => {
    if (busy) return;
    if (typed === null) session.close();
    else void save(typed);
  };
  // Clicking away saves like Enter (VP11). A list of values has nothing typed: clicking away closes it, as on the grid.
  useSaveOnAway(() => {
    if (part !== "aliases") submit();
  });

  if (part === "aliases") {
    const alias = layer.aliases.find((a) => a.id === session.row.id);
    const values = alias ? (valueSetOf(alias.field, layer.fields) ?? []) : [];
    return (
      <>
        <div
          role="listbox"
          aria-label={name}
          className="absolute top-0 flex w-max min-w-(--anchor-width) flex-col items-start gap-0.5 rounded-md border bg-popover p-1 shadow-md ring-2 ring-primary group-data-[edge=end]/cell-editor:right-0 group-data-[edge=start]/cell-editor:left-0"
        >
          {values.map((value, index) => (
            <Button
              key={value}
              type="button"
              variant="ghost"
              size="sm"
              role="option"
              aria-selected={value === previous}
              autoFocus={index === 0}
              disabled={busy}
              data-alias-option={value}
              onClick={() => void save(value)}
            >
              {alias ? valueText(alias.field, value) : value}
            </Button>
          ))}
        </div>
        {refusal ? <Refusal>{refusal}</Refusal> : null}
      </>
    );
  }

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      submit();
    }
  };
  return (
    <>
      <div className="w-(--anchor-width) rounded-md bg-background ring-2 ring-primary">
        <Input
          autoFocus
          value={text}
          readOnly={busy}
          aria-label={name}
          aria-invalid={refusal ? true : undefined}
          onChange={(event) => {
            setTyped(event.target.value);
            setRefusal(null);
          }}
          onKeyDown={onKeyDown}
        />
      </div>
      {refusal ? <Refusal>{refusal}</Refusal> : null}
    </>
  );
}

/**
 * The in-cell editing of one part of the company layer, for `DataRegion`'s `cellEdit`: one field per part, run under
 * `editCompanyLayer` (a role without it sees no pencil and no editor). Undefined below 768 px, where the row menu's edit dialog edits,
 * for pending units, and until the layer is read. `done` gets the saved notice and reads the layer again; `reread` reads it
 * again after a write with no plain answer, and changes nothing when that fails too.
 */
export function useLayerCellEdit(
  part: GridPart,
  layer: CompanyLayer | null,
  done: (message: string) => void,
  reread?: () => void,
): RegionCellEdit | undefined {
  const wide = usePhoneLayout() === false;
  // Held here: a cell opened again while its save is on its way starts from what was sent.
  // The layer's rows have no version: the screen drops every read that began before its last save (its effect's `alive`).
  const sends = useSends<string, Sent>(layer, {
    saved: (answer) => answer.ok,
    failed: (answer) => {
      // No plain answer came (the line was cut, or the server fell over): the write may have landed.
      if (!answer.ok && answer.errors["form"] === C.failed) reread?.();
    },
  });
  const field = LAYER_CELL_FIELD[part];
  if (!wide || !layer || !field) return undefined;
  return {
    action: "editCompanyLayer",
    fields: [field],
    label: (row) => `${label("Edit")} ${HEADER[part]}: ${String(row[field] ?? "")}`,
    render: (session) => (
      <LayerCellEditor
        part={part}
        session={session}
        layer={layer}
        name={`${label("Edit")} ${HEADER[part]}: ${String(session.row[field] ?? "")}`}
        done={done}
        sends={sends}
      />
    ),
  };
}
