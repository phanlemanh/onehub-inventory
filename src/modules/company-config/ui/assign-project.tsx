"use client";

// Giving ticked pending units a project (row NT-G, thap-tang-danh-muc-bang-hang AC-6), beside MatchButton. The grid
// draws the ticks through the shared pick (src/components/candidate/row-pick.tsx), as Inventory's send does; this file
// owns what they do: the strip with the count, the press that opens the project picker in the screen's own form
// dialog, and the send to /api/v1. A person whose roles may not assign gets the grid alone: no tick, no strip, no press
// (the permission table, assignPendingUnitProject). Row DT-5: the project is picked in the one project field, so it may be the
// catalog's, one the company made, or a new name.
import { useId, useMemo, useRef, useState, type ReactNode } from "react";

import { useOpenings } from "@/components/candidate/late-answer";
import { RecordField } from "@/components/candidate/record-field";
import type { RowPick } from "@/components/candidate/row-pick";
import {
  canSendAgain,
  type Left,
  type OnLeft,
  type WayBackProps,
} from "@/components/candidate/way-back";
import { FRAME_COPY } from "@/components/templates/frame-copy";
import { notifyResult } from "@/components/templates/notify";
import { Button } from "@/components/ui/button";
import { PermittedAction } from "@/modules/identity/ui";

import { ASSIGN_AT_ONCE } from "../rules";

import { LAYER_COPY as C } from "./copy";
import { layerHas, LayerForm } from "./layer-dialogs";
import { ProjectField } from "./project-field";
import { NO_PROJECT, projectRefusal, projectToSend, type ProjectDraft } from "./project-suggest";

/** What the server answered: the counts after the match it ran, or the sentence to show and whether it refused. */
export type Assigned =
  | { ok: true; matched: number; waiting: number }
  /** `at` says where the sentence goes: under the project, or above the buttons. */
  | {
      ok: false;
      error: string;
      refused: boolean;
      at?: "project";
      /** The same press again would be refused again (`canSendAgain`). */
      over?: boolean;
    };

/** What the picker still had to do when it was left: the units not sent yet, and the project for them. */
export interface AssignDraft {
  ids: readonly string[];
  project: ProjectDraft;
}

const FAILED: Extract<Assigned, { ok: false }> = {
  ok: false,
  error: C.assignFailed,
  refused: false,
};

/** Reads the server's answer to the assign press; never throws. */
async function assignedFrom(res: Response): Promise<Assigned> {
  const over = !canSendAgain(res.status);
  if (res.status === 403)
    return { ok: false, error: FRAME_COPY.refusedAction, refused: true, over };
  if (!res.ok) {
    const code = ((await res.json().catch(() => null)) as { error?: string } | null)?.error;
    const error = projectRefusal(code);
    return error ? { ok: false, error, refused: false, at: "project", over } : { ...FAILED, over };
  }
  try {
    const r = (await res.json()) as { matched: number; waiting: number };
    return { ok: true, matched: r.matched, waiting: r.waiting };
  } catch {
    return FAILED;
  }
}

/** What the turns of one press have done so far: how many ids went through for this project, and their counts. */
interface Progress {
  /** The choice sent, as it went. */
  project: string;
  sent: number;
  matched: number;
  waiting: number;
}
const NOTHING_SENT: Progress = { project: "", sent: 0, matched: 0, waiting: 0 };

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
  /** The label of a unit, lower case. */
  unitWord: string;
  /** The screen's result line: it notifies and reloads. */
  done: (message: string) => void;
  /** Where the screen keeps what a picker left while it was sent did not do; without it that is only told. */
  way?: {
    back: (Left<AssignDraft> & { n: number }) | null;
    close: () => void;
    offer: OnLeft<AssignDraft>;
  };
  /** Reads the grid again without a word: a picker left half way says itself what it did. */
  reread?: () => void;
}

/**
 * The pick the pending-units grid is given, or undefined where it draws no tick. `again` is the picker «Mở lại» brought
 * back, for the screen to draw: the strip it was opened from goes with the last tick.
 */
export function useAssignPick({
  on,
  rowIds,
  unitWord: u,
  done,
  way,
  reread,
}: AssignPickInput): (RowPick & { again: ReactNode }) | undefined {
  const [order, setOrder] = useState<readonly string[]>([]);
  const ticked = useMemo(() => {
    const present = new Set(rowIds);
    return order.filter((id) => present.has(id));
  }, [order, rowIds]);
  if (!on) return undefined;
  const clear = () => setOrder([]);
  // A tick put on after the picker was left was not sent.
  const untick = (sent: readonly string[]) => setOrder((o) => o.filter((id) => !sent.includes(id)));
  const shared = {
    unitWord: u,
    onLeft: way?.offer,
    onSome: (sent: readonly string[]) => {
      untick(sent);
      reread?.();
    },
    onAssigned: (matched: number, waiting: number, sent: readonly string[]) => {
      untick(sent);
      done(C.assigned(matched, waiting));
    },
    onPartly: (matched: number, waiting: number) => done(C.assigned(matched, waiting)),
  };
  const back = way?.back;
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
          <AssignDialog ids={ticked} {...shared} />
        </PermittedAction>
      </AssignStrip>
    ),
    draft: null,
    again: back ? (
      <PermittedAction action="assignPendingUnitProject">
        <AssignDialog
          key={back.n}
          {...shared}
          ids={stillThere(back.draft.ids, rowIds)}
          start={back}
          onClose={way.close}
        />
      </PermittedAction>
    ) : null,
  };
}

/** The units left to do that the grid still holds; all of them while the grid holds none, its list not read. */
function stillThere(ids: readonly string[], rowIds: readonly string[]): readonly string[] {
  const kept = ids.filter((id) => rowIds.includes(id));
  return kept.length > 0 ? kept : ids;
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
 * The press and its picker: the screen's form dialog with the project field and nothing else. A failed
 * send keeps the dialog, the choice and the ticks, says so above the buttons and lets the person press again; a 403
 * leaves only «Thôi» and refreshes the frame on close, as every form of the screen does (row 9e). The grid is one long
 * page, so a whole file's units can be ticked at once: they go in turns of ASSIGN_AT_ONCE, and one sentence counts all
 * of them. A turn that fails stops there; the next press goes on from it, and closing says what went through. Left while
 * it is sent, it stops after the turn on its way, and the units not sent yet go to the screen (`onLeft`).
 */
function AssignDialog({
  ids,
  unitWord: u,
  onAssigned,
  onPartly,
  onSome,
  start,
  onLeft,
  onClose,
}: WayBackProps<AssignDraft> & {
  ids: readonly string[];
  unitWord: string;
  /** Every ticked unit went through. */
  onAssigned: (matched: number, waiting: number, sent: readonly string[]) => void;
  /** The person closed the picker after only some turns went through; the ticks stay. */
  onPartly: (matched: number, waiting: number) => void;
  /** The picker was left after these went through: the notice of the rest says so, the grid only follows. */
  onSome: (sent: readonly string[]) => void;
  /** The picker opened again (`start`) was closed. */
  onClose?: () => void;
}) {
  const id = useId();
  const [open, setOpen] = useState(start !== undefined);
  const [draft, setDraft] = useState(start?.draft.project ?? NO_PROJECT);
  const [errors, setErrors] = useState<Record<string, string>>(start?.errors ?? {});
  const [busy, setBusy] = useState(false);
  const [refused, setRefused] = useState(false);
  const [progress, setProgress] = useState(NOTHING_SENT);
  // Closing while a turn is on its way stops after that turn, and the picker opened since is another one: what the turn
  // did is told, and touches neither its words nor the ticks it stands on (row NQ-B).
  const openings = useOpenings();
  const shown = useRef(start !== undefined);
  const show = (next: boolean) => {
    shown.current = next;
    setOpen(next);
    if (!next) onClose?.();
  };
  const reset = () => {
    openings.turn();
    setBusy(false);
    setErrors({});
    setRefused(false);
    setDraft(NO_PROJECT);
    setProgress(NOTHING_SENT);
  };

  async function submit() {
    const picked = projectToSend(draft);
    if (!picked.ok || !picked.choice) {
      setErrors({ project: C.projectMissing });
      return;
    }
    const { choice } = picked;
    const project = JSON.stringify(choice);
    setBusy(true);
    // The one write of the picker, inside the dialog that only <PermittedAction> renders (row 9e). Another project
    // starts again from the first unit: a unit still waiting moves to it, a matched one stays.
    const still = openings.sent();
    let at: Progress = progress.project === project ? progress : { ...NOTHING_SENT, project };
    while (at.sent < ids.length) {
      const turn = ids.slice(at.sent, at.sent + ASSIGN_AT_ONCE);
      const r = await fetch("/api/v1/company-layer/pending-units/assign", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ids: turn, ...choice }),
      }).then(assignedFrom, () => FAILED);
      if (r.ok)
        at = {
          project,
          sent: at.sent + turn.length,
          matched: at.matched + r.matched,
          waiting: at.waiting + r.waiting,
        };
      if (!still() && at.sent < ids.length) {
        left(at, r);
        return;
      }
      if (!r.ok) {
        setBusy(false);
        setProgress(at);
        setErrors({ [r.at ?? "form"]: r.error });
        setRefused(r.refused);
        return;
      }
    }
    if (still()) {
      show(false);
      reset();
    }
    if (shown.current) said(at);
    else onAssigned(at.matched, at.waiting, ids);
  }

  /** Left with units not sent: the screen keeps them, unless sending them again could not work. */
  function left(at: Progress, r: Assigned) {
    if (!onLeft || (!r.ok && r.over)) {
      said(at);
      if (!r.ok) notifyResult({ message: r.error });
      return;
    }
    const rest = ids.slice(at.sent);
    const units = C.units(rest.length, u);
    if (at.sent > 0) onSome(ids.slice(0, at.sent));
    onLeft({
      name: units,
      message:
        at.sent > 0 || r.ok
          ? C.assignLeft(at.sent, rest.length, u)
          : `${units}: ${r.error === C.assignFailed ? C.failedLater : r.error}`,
      draft: { ids: rest, project: draft },
      errors: r.ok ? {} : { [r.at ?? "form"]: r.error },
      there: layerHas((layer) => layer.pendingUnits.some((p) => rest.includes(p.id))),
    });
  }

  /** Says what the turns that went through did, when not every ticked unit was sent. */
  function said(p: Progress) {
    if (p.sent > 0) onPartly(p.matched, p.waiting);
  }

  function closed() {
    reset();
    if (!busy) said(progress);
  }

  const now = projectToSend(draft);
  const inCatalog = now.ok && now.choice !== undefined && "subdivisionKey" in now.choice;
  return (
    <LayerForm
      box="typed"
      slot="assign-dialog"
      {...(start ? {} : { trigger: C.assign })}
      resumed={start !== undefined}
      open={open}
      setOpen={show}
      title={C.assign}
      description={C.assignWhy(ids.length, u, inCatalog)}
      // The opener gives a project, the commit saves: their first words differ (ledger row button-verbs-by-task).
      submitLabel={C.save}
      busyLabel={C.saving}
      errors={errors}
      busy={busy}
      refused={refused}
      onClosed={closed}
      onSubmit={() => void submit()}
    >
      <RecordField
        label={C.col.project}
        mode="edit"
        field="project"
        htmlFor={`${id}-project`}
        error={errors["project"] ?? null}
      >
        <ProjectField
          id={`${id}-project`}
          draft={draft}
          readOnly={busy}
          onChange={(next) => {
            // An answer of the search changes the draft too; only the person's own change takes the sentence away.
            if (next.typed !== draft.typed || next.pick !== draft.pick) setErrors({});
            setDraft(next);
          }}
          invalid={Boolean(errors["project"])}
        />
      </RecordField>
    </LayerForm>
  );
}
