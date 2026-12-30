"use client";

// The projects the company made, one row each (row DT-11, danh-muc-du-an-vnre AC-5, AC-7): how many units it has, the
// catalog project it is linked to, and the one press the row offers, link or take back. The machine links nothing by
// itself: a row whose name the catalog has too only says so, and the dialog opens with nothing chosen. A person whose
// roles may do neither reads the list without a button (the permission table).
import { useEffect, useId, useState } from "react";

import { customColumn, typedColumn } from "@/components/candidate/column-kind";
import { DataRegion, type GridRow, type RegionStatus } from "@/components/candidate/data-region";
import { useOpenings } from "@/components/candidate/late-answer";
import type { RecordAction } from "@/components/candidate/row-actions";
import type { RegionPhoneList } from "@/components/candidate/phone-list";
import { RecordField } from "@/components/candidate/record-field";
import { canSendAgain, useWayBack, type WayBackProps } from "@/components/candidate/way-back";
import { FRAME_COPY } from "@/components/templates/frame-copy";
import { notifyResult } from "@/components/templates/notify";
import { PageHeader } from "@/components/templates/page-header";
import { PermittedAction } from "@/modules/identity/ui";
import { EMPTY } from "@/lib/format";
import { cn } from "@/lib/utils";

import { label } from "../index";
import type { CompanyLayer, LayerPendingProject } from "../layer-types";

import { LAYER_COPY, LINK_COPY as C, type ForcedState } from "./copy";
import { LAYER_API, layerHas, LayerForm } from "./layer-dialogs";
import { ProjectField } from "./project-field";
import { NO_PROJECT, projectRefusal, projectToSend, type ProjectDraft } from "./project-suggest";

const unitWord = () => label("Unit").toLocaleLowerCase("vi");

/** A catalog project by its name and what tells it from another of the same name. */
const catalogName = (p: { name: string; hint?: string }): string =>
  [p.name, p.hint].filter(Boolean).join(" · ");

/**
 * The reading length of the catalog column: 32 characters hold a short name with its ward or its builder; the company's
 * own name takes the room that is left.
 */
const LINKED_READING_CH = 32;
/**
 * A longer text goes on over more lines instead of being cut: two projects of one name read apart only in its last words.
 * The grid measures each row it draws, so a row of two lines keeps its place; the value of the cell stays the whole text,
 * for its filter and its order.
 */
const CATALOG_WRAPS =
  "[&_td[data-col-id='custom.catalog']_[data-slot=truncated-text]]:break-words " +
  "[&_td[data-col-id='custom.catalog']_[data-slot=truncated-text]]:whitespace-normal";

/** What the server answered to a press: its numbers, or the sentence to show and where. */
type Answer<T> =
  | { ok: true; result: T }
  /** `refused` leaves only the way out: pressing again cannot help. `stale` says the list on screen is old. */
  | {
      ok: false;
      error: string;
      at?: "project";
      refused?: boolean;
      stale?: boolean;
      /** No plain answer: the sentence speaks of the choice still in the dialog. */
      lost?: true;
      /** The same press again would be refused again (`canSendAgain`). */
      over?: boolean;
    };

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
      : { ok: false, error: copy.failed, lost: true, over: !canSendAgain(res.status) };
  } catch {
    return { ok: false, error: copy.failed, lost: true };
  }
}

interface DialogProps {
  project: LayerPendingProject;
  onClose: () => void;
  /** What an answer changed, whether or not its dialog is still there: the result to tell, or a list to read again. */
  onAfter: (after: { message: string; read?: boolean } | { stale: true }) => void;
}

/** What the link's dialog held when it was left. */
interface LinkDraft {
  project: LayerPendingProject;
  choice: ProjectDraft;
}

/** What both dialogs keep: the sentence of the last failure and whether a press is on its way. */
function usePress({
  project,
  onClose,
  onAfter,
  start,
  onLeft,
}: DialogProps & WayBackProps<LinkDraft>) {
  // Left while it is sent, with another project's dialog open since: the answer is told, and closes only its own.
  const openings = useOpenings();
  const [failure, setFailure] = useState<Extract<Answer<never>, { ok: false }> | null>(() => {
    const at = start?.errors["project"] ? "project" : "form";
    const error = start?.errors[at];
    return error ? { ok: false, error, ...(at === "project" ? { at } : {}) } : null;
  });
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
      onClosed: () => {
        openings.turn();
        onClose();
        if (failure?.stale) onAfter({ stale: true });
      },
    },
    /** `choice`: what goes back to the screen when the dialog was left and the press failed; none where nothing is chosen. */
    run: async <T,>(
      send: () => Promise<Answer<T>>,
      done: (result: T) => string,
      choice?: ProjectDraft,
    ) => {
      setBusy(true);
      const still = openings.sent();
      const answer = await send();
      if (still()) {
        setBusy(false);
        if (answer.ok) onClose();
        else setFailure(answer);
      }
      if (answer.ok) onAfter({ message: done(answer.result), read: true });
      else if (!still()) {
        const message = `${project.name}: ${answer.lost ? LAYER_COPY.failedLater : answer.error}`;
        if (choice && onLeft && !answer.refused && !answer.over)
          onLeft({
            name: project.name,
            message,
            draft: { project, choice },
            errors: { [answer.at ?? "form"]: answer.error },
            there: layerHas((layer) => layer.pendingProjects.some((p) => p.id === project.id)),
          });
        else onAfter({ message, read: answer.stale ?? false });
      }
    },
  };
}

/**
 * Links one project: the units that will move, said first, and the catalog's projects to choose from, those close to the
 * company's name on top. Nothing is chosen for the person; a failed save keeps the choice.
 */
function LinkDialog({ onLeft, ...props }: DialogProps & WayBackProps<LinkDraft>) {
  const { project } = props;
  const id = useId();
  const u = unitWord();
  const [draft, setDraft] = useState(props.start?.draft.choice ?? NO_PROJECT);
  const p = usePress({ ...props, onLeft });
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
      draft,
    );
  }

  return (
    <LayerForm
      box="typed"
      {...p.form}
      slot="link-dialog"
      resumed={props.start !== undefined}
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
          readOnly={p.form.busy}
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
function UnlinkDialog(props: DialogProps) {
  const { project } = props;
  const u = unitWord();
  const p = usePress(props);
  return (
    <LayerForm
      box="answer"
      {...p.form}
      slot="unlink-dialog"
      title={C.unlink.title(project.name)}
      description={C.unlink.what(project.units, u)}
      submitLabel={C.unlink.open}
      irreversible={project.id}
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
        {String(row["custom.catalog"] ?? EMPTY)}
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
  // The press asked for stays the one shown: a row linked by an earlier answer does not turn its dialog into the other.
  const [open, setOpen] = useState<{ id: string; linked: boolean } | null>(null);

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
  const rows: GridRow[] = projects.map((p) => ({
    id: p.id,
    "PendingSubdivision.name": p.name,
    "custom.units": p.units,
    "custom.catalog": p.linkedTo
      ? catalogName(p.linkedTo)
      : p.sameNameInCatalog
        ? C.sameName
        : null,
  }));
  const actions = (row: GridRow): RecordAction[] => {
    const linked = projects.find((p) => p.id === row.id)?.linkedTo !== undefined;
    return [
      {
        action: linked ? "unlinkPendingSubdivision" : "linkPendingSubdivision",
        label: linked ? C.unlink.open : C.link.open,
        onSelect: () => setOpen({ id: row.id, linked }),
      },
    ];
  };
  const opened = projects.find((p) => p.id === open?.id);
  const way = useWayBack<LinkDraft>();
  const onAfter: DialogProps["onAfter"] = (after) => {
    if ("message" in after) notifyResult({ message: after.message });
    if (!("message" in after) || after.read) setTick((t) => t + 1);
  };

  return (
    <div
      className={cn("flex flex-col gap-4", CATALOG_WRAPS)}
      data-part="pending-projects"
      data-state={load.kind}
    >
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
        phoneList={PHONE_LIST}
        resizeName="pending-projects"
      />
      {opened ? (
        open?.linked ? (
          <UnlinkDialog
            key={opened.id}
            project={opened}
            onClose={() => setOpen(null)}
            onAfter={onAfter}
          />
        ) : (
          <LinkDialog
            key={opened.id}
            project={opened}
            onClose={() => setOpen(null)}
            onAfter={onAfter}
            onLeft={way.offer}
          />
        )
      ) : null}
      {way.back ? (
        <PermittedAction action="linkPendingSubdivision">
          <LinkDialog
            key={`again-${way.back.n}`}
            project={
              projects.find((p) => p.id === way.back?.draft.project.id) ?? way.back.draft.project
            }
            onClose={way.close}
            onAfter={onAfter}
            start={way.back}
            onLeft={way.offer}
          />
        </PermittedAction>
      ) : null}
    </div>
  );
}
