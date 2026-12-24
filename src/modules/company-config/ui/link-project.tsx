"use client";

// The projects the company made, one row each (row DT-11, danh-muc-du-an-vnre AC-5, AC-7): how many units it has, the
// catalog project it is linked to, and the one press the row offers, link or take back. The machine links nothing by
// itself: a row whose name the catalog has too only says so, and the dialog opens with nothing chosen. A person whose
// roles may do neither reads the list without a button (the permission table).
import { useEffect, useId, useState } from "react";

import { customColumn, typedColumn } from "@/components/candidate/column-kind";
import { DataRegion, type GridRow, type RegionStatus } from "@/components/candidate/data-region";
import type { RecordAction } from "@/components/candidate/row-actions";
import type { RegionPhoneList } from "@/components/candidate/phone-list";
import { RecordField } from "@/components/candidate/record-field";
import { FRAME_COPY } from "@/components/templates/frame-copy";
import { notifyResult } from "@/components/templates/notify";
import { PageHeader } from "@/components/templates/page-header";
import { EMPTY } from "@/lib/format";

import { label } from "../index";
import type { CompanyLayer, LayerPendingProject } from "../layer-types";

import { LAYER_COPY, LINK_COPY as C, type ForcedState } from "./copy";
import { LAYER_API, LayerForm } from "./layer-dialogs";
import { ProjectField } from "./project-field";
import { NO_PROJECT, projectRefusal, projectToSend } from "./project-suggest";

const unitWord = () => label("Unit").toLocaleLowerCase("vi");

/** A catalog project by its name and what tells it from another of the same name. */
const catalogName = (p: { name: string; hint?: string }): string =>
  [p.name, p.hint].filter(Boolean).join(" · ");

/**
 * The reading length of the catalog column: at the text kind's 16 characters two catalog projects of one name are cut
 * before the words that tell them apart. 32 holds a short name with its ward or its builder; the company's own name takes
 * the room that is left.
 */
const LINKED_READING_CH = 32;
/** The least a cut name keeps beside its telling words. */
const NAME_KEPT_CH = 8;

/**
 * The cell of a linked project: one text while it fits the column. A longer one splits, so its name gives way and the
 * words that tell it from another of its name stay whole. The column is as wide as the names it holds, so a name shorter
 * than its telling words stays one text, which reads whole on hover.
 */
function linkedCell(p: { name: string; hint?: string }): { text: string; tell: string | null } {
  const whole = catalogName(p);
  const splits =
    p.hint !== undefined &&
    whole.length > LINKED_READING_CH &&
    p.name.length >= p.hint.length + NAME_KEPT_CH;
  return splits ? { text: p.name, tell: p.hint! } : { text: whole, tell: null };
}

/** What the server answered to a press: its numbers, or the sentence to show and where. */
type Answer<T> =
  | { ok: true; result: T }
  /** `refused` leaves only the way out: pressing again cannot help. `stale` says the list on screen is old. */
  | { ok: false; error: string; at?: "project"; refused?: boolean; stale?: boolean };

/** Sends one press for this project and turns the answer into what the dialog shows; never throws. */
async function press<T>(
  id: string,
  init: { method: "POST"; body: string } | { method: "DELETE" },
  copy: { failed: string; already: (to: string) => string },
): Promise<Answer<T>> {
  try {
    const res = await fetch(`${LAYER_API}/pending-projects/${encodeURIComponent(id)}/link`, {
      ...init,
      headers: { "content-type": "application/json" },
    });
    if (res.ok) return { ok: true, result: (await res.json()) as T };
    if (res.status === 403) return { ok: false, error: FRAME_COPY.refusedAction, refused: true };
    const body = (await res.json().catch(() => null)) as { error?: string; to?: string } | null;
    if (body?.error === "linked" || body?.error === "not-linked")
      return { ok: false, error: copy.already(body.to ?? ""), refused: true, stale: true };
    if (res.status === 404) return { ok: false, error: C.gone, refused: true, stale: true };
    const unknown = projectRefusal(body?.error);
    return unknown
      ? { ok: false, error: unknown, at: "project" }
      : { ok: false, error: copy.failed };
  } catch {
    return { ok: false, error: copy.failed };
  }
}

interface DialogProps {
  project: LayerPendingProject;
  /** The dialog closed; `message` is the result to tell, `stale` asks for the list again without one. */
  onClose: (after?: { message: string } | { stale: true }) => void;
}

/** What both dialogs keep: the sentence of the last failure and whether a press is on its way. */
function usePress(onClose: DialogProps["onClose"]) {
  const [failure, setFailure] = useState<Extract<Answer<never>, { ok: false }> | null>(null);
  const [busy, setBusy] = useState(false);
  return {
    failure,
    clear: () => setFailure(null),
    fail: (error: string) => setFailure({ ok: false, error, at: "project" }),
    form: {
      errors: failure ? { [failure.at ?? "form"]: failure.error } : {},
      busy,
      refused: failure?.refused ?? false,
      open: true,
      setOpen: () => {},
      onClosed: () => onClose(failure?.stale ? { stale: true } : undefined),
    },
    run: async <T,>(send: () => Promise<Answer<T>>, done: (result: T) => string) => {
      setBusy(true);
      const answer = await send();
      setBusy(false);
      if (answer.ok) onClose({ message: done(answer.result) });
      else setFailure(answer);
    },
  };
}

/**
 * Links one project: the units that will move, said first, and the catalog's projects to choose from, those close to the
 * company's name on top. Nothing is chosen for the person; a failed save keeps the choice.
 */
function LinkDialog({ project, onClose }: DialogProps) {
  const id = useId();
  const u = unitWord();
  const [draft, setDraft] = useState(NO_PROJECT);
  const p = usePress(onClose);
  const problem = p.form.errors["project"];

  function submit() {
    const picked = projectToSend(draft);
    const choice = picked.ok ? picked.choice : undefined;
    if (!choice || !("subdivisionKey" in choice)) {
      p.fail(LAYER_COPY.projectMissing);
      return;
    }
    const chosen =
      draft.pick?.kind === "catalog"
        ? draft.pick
        : draft.exact.find(
            (e) => e.source === "catalog" && e.subdivisionKey === choice.subdivisionKey,
          );
    void p.run<{ moved: number; heldBack: number }>(
      () =>
        press(
          project.id,
          { method: "POST", body: JSON.stringify(choice) },
          {
            failed: C.link.failed,
            already: C.link.already,
          },
        ),
      (r) => C.link.done(r, catalogName(chosen ?? { name: draft.typed.trim() }), u),
    );
  }

  return (
    <LayerForm
      {...p.form}
      slot="link-dialog"
      title={C.link.open}
      description={C.link.what(project.units, project.name, u)}
      submitLabel={LAYER_COPY.save}
      busyLabel={LAYER_COPY.saving}
      onSubmit={submit}
    >
      <RecordField
        label={label("Subdivision")}
        mode="edit"
        field="project"
        htmlFor={`${id}-project`}
        error={problem ?? null}
      >
        <ProjectField
          id={`${id}-project`}
          scope="catalog"
          suggestFor={project.name}
          draft={draft}
          onChange={(next) => {
            // An answer of the search changes the draft too; only the person's own change takes the sentence away.
            if (next.typed !== draft.typed || next.pick !== draft.pick) p.clear();
            setDraft(next);
          }}
          invalid={Boolean(problem)}
        />
      </RecordField>
    </LayerForm>
  );
}

/** Takes a link back, asked once more: how many units return, and what stays where it is. */
function UnlinkDialog({ project, onClose }: DialogProps) {
  const u = unitWord();
  const p = usePress(onClose);
  return (
    <LayerForm
      {...p.form}
      slot="unlink-dialog"
      title={C.unlink.title(project.name)}
      description={C.unlink.what(project.units, u)}
      submitLabel={C.unlink.open}
      busyLabel={C.unlink.busy}
      onSubmit={() =>
        void p.run<{ returned: number; stayed: number }>(
          () =>
            press(
              project.id,
              { method: "DELETE" },
              {
                failed: C.unlink.failed,
                already: () => C.unlink.already,
              },
            ),
          (r) => C.unlink.done(r, u),
        )
      }
    >
      {null}
    </LayerForm>
  );
}

/** The telling words of a split name, after it in its cell. One function for every draw: the grid builds its columns on it. */
const tellMark = (row: GridRow, field: string) =>
  field === "custom.catalog" && row["custom.tell"] ? (
    <span data-slot="linked-tell" className="shrink-0">{`· ${String(row["custom.tell"])}`}</span>
  ) : null;

/** One project on a phone, in two lines: its name and its units, then where it is linked. */
const PHONE_LIST: RegionPhoneList<GridRow> = {
  label: (row) => String(row["PendingSubdivision.name"]),
  card: (row) => (
    <span className="flex min-w-0 flex-1 flex-col gap-1 text-sm">
      <span className="flex items-baseline justify-between gap-3">
        <span className="min-w-0 break-words">{String(row["PendingSubdivision.name"])}</span>
        <span className="shrink-0 tabular-nums">{`${String(row["custom.units"])} ${unitWord()}`}</span>
      </span>
      <span className="min-w-0 break-words text-muted-foreground">
        {row["custom.tell"]
          ? catalogName({ name: String(row["custom.catalog"]), hint: String(row["custom.tell"]) })
          : String(row["custom.catalog"] ?? EMPTY)}
      </span>
    </span>
  ),
};

type Load =
  { kind: "loading" } | { kind: "error" } | { kind: "ready"; projects: LayerPendingProject[] };

/** The part of Settings: the grid of the screen's other parts, with the row's press shown as a button. */
export function PendingProjectsPart({
  forced: forcedAtOpen,
}: {
  forced?: ForcedState | undefined;
}) {
  const u = unitWord();
  const [load, setLoad] = useState<Load>({ kind: "loading" });
  const [forced, setForced] = useState(forcedAtOpen);
  const [tick, setTick] = useState(0);
  const [open, setOpen] = useState<string | null>(null);

  useEffect(() => {
    if (forced === "loading") return;
    let alive = true;
    fetch(LAYER_API, { cache: "no-store" })
      .then(async (res) => {
        if (!res.ok) throw new Error(String(res.status));
        return ((await res.json()) as CompanyLayer).pendingProjects;
      })
      .then(
        (projects) => alive && setLoad({ kind: "ready", projects }),
        () => alive && setLoad({ kind: "error" }),
      );
    return () => {
      alive = false;
    };
  }, [tick, forced]);

  const all = load.kind === "ready" && forced !== "empty" ? load.projects : [];
  const projects = forced === "partial" ? all.slice(0, Math.ceil(all.length / 2)) : all;
  const status: RegionStatus = forced && forced !== "empty" ? forced : load.kind;
  const rows: GridRow[] = projects.map((p) => {
    const linked = p.linkedTo && linkedCell(p.linkedTo);
    return {
      id: p.id,
      "PendingSubdivision.name": p.name,
      "custom.units": p.units,
      "custom.catalog": linked ? linked.text : p.sameNameInCatalog ? C.sameName : null,
      "custom.tell": linked?.tell ?? null,
    };
  });
  const actions = (row: GridRow): RecordAction[] => {
    const linked = projects.find((p) => p.id === row.id)?.linkedTo !== undefined;
    return [
      {
        action: linked ? "unlinkPendingSubdivision" : "linkPendingSubdivision",
        label: linked ? C.unlink.open : C.link.open,
        onSelect: () => setOpen(row.id),
      },
    ];
  };
  const opened = projects.find((p) => p.id === open);
  const Dialog = opened?.linkedTo ? UnlinkDialog : LinkDialog;

  return (
    <div className="flex flex-col gap-4" data-part="pending-projects" data-state={load.kind}>
      <PageHeader title={label("Settings")} />
      <p className="text-sm text-muted-foreground">{C.why(u)}</p>
      <DataRegion
        title={label("PendingSubdivision")}
        columns={[
          typedColumn({ field: "PendingSubdivision.name", header: C.col.name }),
          customColumn({ code: "units", header: C.col.units(u), kind: "count" }),
          {
            ...customColumn({ code: "catalog", header: C.col.catalog, kind: "text" }),
            readingCh: LINKED_READING_CH,
          },
        ]}
        rows={rows}
        status={status}
        onRetry={() => {
          setForced(undefined);
          setLoad({ kind: "loading" });
          setTick((t) => t + 1);
        }}
        emptyWhy={C.empty}
        rowActions={(row) => ({ actions: actions(row), mine: true })}
        directActions={[C.link.open, C.unlink.open]}
        cellMark={tellMark}
        phoneList={PHONE_LIST}
        resizeName="pending-projects"
      />
      {opened ? (
        <Dialog
          key={opened.id}
          project={opened}
          onClose={(after) => {
            setOpen(null);
            if (!after) return;
            if ("message" in after) notifyResult(after);
            setTick((t) => t + 1);
          }}
        />
      ) : null}
    </div>
  );
}
