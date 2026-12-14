"use client";

// Giving ticked pending units a project (row NT-G, thap-tang-danh-muc-bang-hang AC-6), beside MatchButton. The grid
// draws the ticks through the shared pick (src/components/candidate/row-pick.tsx), as Inventory's send does; this file
// owns what they do: the strip with the count, the press that opens the project picker in the screen's own form
// dialog, and the send to /api/v1. A person whose roles may not assign gets the grid alone: no tick, no strip, no press
// (the permission table, assignPendingUnitProject).
import { useId, useMemo, useState, type ReactNode } from "react";

import type { RowPick } from "@/components/candidate/row-pick";
import { FRAME_COPY } from "@/components/templates/frame-copy";
import { Button } from "@/components/ui/button";
import { PermittedAction } from "@/modules/identity/ui";

import type { LayerProject } from "../store";

import { LAYER_COPY as C } from "./copy";
import { Choice, LAYER_API, LayerForm, Row } from "./layer-dialogs";

/** The one write of the picker. */
export const ASSIGN_API = `${LAYER_API}/pending-units/assign`;

/** What the server answered: the counts after the match it ran, or the sentence to show and whether it refused. */
export type Assigned =
  { ok: true; matched: number; waiting: number } | { ok: false; error: string; refused: boolean };

/** Sends the ticked ids and the chosen project; never throws. */
export async function sendAssign(
  ids: readonly string[],
  subdivisionKey: string,
): Promise<Assigned> {
  try {
    const res = await fetch(ASSIGN_API, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ids, subdivisionKey }),
    });
    if (res.status === 403) return { ok: false, error: FRAME_COPY.refusedAction, refused: true };
    if (!res.ok) return { ok: false, error: C.assignFailed, refused: false };
    const r = (await res.json()) as { matched: number; waiting: number };
    return { ok: true, matched: r.matched, waiting: r.waiting };
  } catch {
    return { ok: false, error: C.assignFailed, refused: false };
  }
}

/** Ticks or unticks one id. */
const toggleOne = (ticked: readonly string[], id: string): string[] =>
  ticked.includes(id) ? ticked.filter((x) => x !== id) : [...ticked, id];

/** The header box: unticks the shown rows when all are ticked, else ticks the shown rows not yet ticked. */
const toggleShownIds = (ticked: readonly string[], shown: readonly string[]): string[] =>
  shown.length > 0 && shown.every((id) => ticked.includes(id))
    ? ticked.filter((id) => !shown.includes(id))
    : [...ticked, ...shown.filter((id) => !ticked.includes(id))];

export interface AssignPickInput {
  /** Whether the grid gets ticks: the pending-units part, for a person who may assign. */
  on: boolean;
  /** The ids of the rows the grid holds now; a tick on a row that left (retired, reloaded away) no longer counts. */
  rowIds: readonly string[];
  projects: readonly LayerProject[];
  /** The label of a unit, lower case. */
  unitWord: string;
  /** The screen's result line: it notifies and reloads. */
  done: (message: string) => void;
}

/** The pick the pending-units grid is given, or undefined where it draws no tick. */
export function useAssignPick({
  on,
  rowIds,
  projects,
  unitWord: u,
  done,
}: AssignPickInput): RowPick | undefined {
  const [order, setOrder] = useState<readonly string[]>([]);
  const ticked = useMemo(() => {
    const present = new Set(rowIds);
    return order.filter((id) => present.has(id));
  }, [order, rowIds]);
  if (!on) return undefined;
  const clear = () => setOrder([]);
  return {
    ticked: (id) => ticked.includes(id),
    toggle: (id) => setOrder((o) => toggleOne(o, id)),
    toggleShown: (ids) => setOrder((o) => toggleShownIds(o, ids)),
    count: ticked.length,
    label: (code) => C.pickLabel(code, u),
    labelAll: C.pickAllLabel(u),
    strip: (
      <AssignStrip count={ticked.length} unitWord={u} onClear={clear}>
        <PermittedAction action="assignPendingUnitProject">
          <AssignDialog
            ids={ticked}
            projects={projects}
            unitWord={u}
            onAssigned={(matched, waiting) => {
              clear();
              done(C.assigned(matched, waiting));
            }}
          />
        </PermittedAction>
      </AssignStrip>
    ),
    draft: null,
  };
}

/** The strip under the grid's toolbar while any row is ticked: the count on the left, the presses on the right. */
function AssignStrip({
  count,
  unitWord: u,
  onClear,
  children,
}: {
  count: number;
  unitWord: string;
  onClear: () => void;
  children: ReactNode;
}) {
  if (count === 0) return null;
  return (
    <div
      data-slot="assign-strip"
      className="flex flex-wrap items-center justify-between gap-3 border-y border-border bg-muted/40 px-4 py-2.5"
    >
      <p role="status" className="text-sm">
        <span data-slot="assign-strip-picked" className="font-medium tabular-nums">
          {C.picked(count, u)}
        </span>
      </p>
      <div className="flex items-center gap-2">
        {children}
        <Button size="sm" variant="ghost" data-slot="assign-strip-clear" onClick={onClear}>
          {C.clear}
        </Button>
      </div>
    </div>
  );
}

/**
 * The press and its picker: the screen's form dialog with one choice, the catalog's projects and nothing else. A failed
 * send keeps the dialog, the choice and the ticks, says so above the buttons and lets the person press again; a 403
 * leaves only «Thôi» and refreshes the frame on close, as every form of the screen does (row 9e).
 */
function AssignDialog({
  ids,
  projects,
  unitWord: u,
  onAssigned,
}: {
  ids: readonly string[];
  projects: readonly LayerProject[];
  unitWord: string;
  onAssigned: (matched: number, waiting: number) => void;
}) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [project, setProject] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [refused, setRefused] = useState(false);
  const reset = () => {
    setErrors({});
    setRefused(false);
    setProject("");
  };

  async function submit() {
    if (!project) {
      setErrors({ project: C.projectMissing });
      return;
    }
    setBusy(true);
    const r = await sendAssign(ids, project);
    setBusy(false);
    if (r.ok) {
      setOpen(false);
      reset();
      onAssigned(r.matched, r.waiting);
      return;
    }
    setErrors({ form: r.error });
    setRefused(r.refused);
  }

  return (
    <LayerForm
      slot="assign-dialog"
      trigger={C.assign}
      open={open}
      setOpen={setOpen}
      title={C.assign}
      description={C.assignWhy(ids.length, u)}
      // The opener gives a project, the commit saves: their first words differ (ledger row button-verbs-by-task).
      submitLabel={C.save}
      busyLabel={C.saving}
      errors={errors}
      busy={busy}
      refused={refused}
      onClosed={reset}
      onSubmit={() => void submit()}
    >
      <Row id={`${id}-project`} text={C.col.project} error={errors["project"]}>
        <Choice
          id={`${id}-project`}
          value={project}
          onChange={(v) => {
            setProject(v);
            setErrors({});
          }}
          invalid={Boolean(errors["project"])}
          options={projects.map((p) => ({ value: p.slug, text: p.name }))}
        />
      </Row>
    </LayerForm>
  );
}
