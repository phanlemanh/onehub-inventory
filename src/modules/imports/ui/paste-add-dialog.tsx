"use client";
// The preview of a block pasted into the inventory's add row (row 12b, them-can-tren-luoi; AC-5, AC-6, AC-8, AC-11d):
// the import's own preview set in the store's dialog (design §5: ImportWizard's preview step, composed). The block is
// read by the import's rules on the server (POST /api/v1/imports/preview), never here; each row says whether it will be
// added, will make a pending unit (Hỏi-6) or is blocked, and why. Nothing is written before the person presses apply:
// the apply is ImportWizard's own ApplyBatches (open, then batches of 200), the result is a toast with an undo.
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type RefObject } from "react";

import { FormDialog } from "@/components/candidate/form-dialog";
import { Badge } from "@/components/reui/badge";
import { notifyResult } from "@/components/templates/notify";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PermittedAction } from "@/modules/identity/ui";

import type { Choices } from "../mark";
import type { MarkedTable } from "../table";
import { IMPORT_COPY as C, PASTE_ADD_COPY as P, WHY_WORDS } from "./copy";
import {
  answer,
  ApplyBatches,
  leftOutSays,
  LeftOutRows,
  promisedRows,
  type Applied,
} from "./import-wizard";
import {
  applyChoices,
  pasteTable,
  pasteVerdicts,
  skippedColumns,
  withoutBlankEnd,
  type PasteColumn,
  type PasteVerdict,
} from "./paste-add-plan";

const JSON_HEADERS = { "content-type": "application/json" };
/** The rows listed in full; past them only the blocked rows are listed, the others counted (a block may hold 5000). */
const SHOWN_ROWS = 100;

type Banner = "offline" | "changed" | "failed" | null;
type Kind = PasteVerdict["kind"];

const KIND_VARIANT: Record<Kind, "success-light" | "primary-light" | "destructive-light"> = {
  add: "success-light",
  pending: "primary-light",
  blocked: "destructive-light",
};
const KIND_WORD: Record<Kind, string> = {
  add: P.willAdd,
  pending: P.willPend,
  blocked: P.blocked,
};

const whyText = (why: string): string => P.why[why] ?? WHY_WORDS[why] ?? P.whyOther;

/** What the preview read: each row's verdict, and the server's preview of the choices the apply sends. */
interface Read {
  verdicts: PasteVerdict[];
  choices: Choices;
  applied: MarkedTable;
}

export interface PasteAddDialogProps {
  open: boolean;
  /** The grid columns shown, from the unit code column on: each pasted column goes where it was pasted (Hỏi-5). */
  columns: readonly PasteColumn[];
  /** The pasted block, split as the grid splits a paste. */
  block: readonly (readonly string[])[];
  /** A team lead picks the list agent who keeps the units, as on ImportWizard (AC-8). */
  pickAgent: boolean;
  onApplied: (importId: string, count: number) => void;
  onClose: () => void;
}

export function PasteAddDialog(props: PasteAddDialogProps) {
  // Each opening reads the block afresh: nothing of a closed preview is kept. The preview and the opening of the import
  // are importListings' doors, so the whole dialog stands behind it.
  return props.open ? (
    <PermittedAction action="importListings">
      <PasteAddPreview {...props} />
    </PermittedAction>
  ) : null;
}

/** Takes back the import of a paste; `refresh` reads the page's rows again once it is taken back. */
type UndoPaste = (id: string, refresh: () => void) => Promise<void>;

/**
 * Hands the dialog the undo of an applied paste, for the toast that reports it. Drawn only inside
 * PermittedAction action="undoImport": a session that may not undo an import gets a toast without «Hoàn tác». A failed
 * undo says so, with the undo again (nothing was removed).
 */
function PasteUndo({ undoRef }: { undoRef: RefObject<UndoPaste | null> }) {
  useEffect(() => {
    const undo: UndoPaste = async (id, refresh) => {
      const r = await answer<{ keptCodes?: string[] }>(
        fetch(`/api/v1/imports/${id}/undo`, { method: "POST", headers: JSON_HEADERS, body: "{}" }),
      );
      if (r.status === 200) {
        const kept = r.body?.keptCodes ?? [];
        notifyResult({ message: kept.length > 0 ? C.undoneKept(kept) : C.undone });
        refresh();
        return;
      }
      notifyResult({
        message: r.status === 0 ? C.undoOffline : C.undoFailed,
        undo: () => void undo(id, refresh),
      });
    };
    undoRef.current = undo;
  }, [undoRef]);
  return null;
}

/** The list agents a team lead may import for (row 11a); a failed read says so where the picker stands. */
function useListAgents(wanted: boolean) {
  const [agents, setAgents] = useState<readonly { userId: string; name: string }[]>([]);
  const [failed, setFailed] = useState<"offline" | "server" | null>(null);
  const [loading, setLoading] = useState(wanted);
  const [tries, setTries] = useState(0);
  useEffect(() => {
    if (!wanted) return;
    let live = true;
    void answer<unknown>(fetch("/api/v1/imports/list-agents")).then((r) => {
      if (!live) return;
      setLoading(false);
      if (r.status === 200 && Array.isArray(r.body)) {
        setAgents(r.body as { userId: string; name: string }[]);
        setFailed(null);
      } else setFailed(r.status === 0 ? "offline" : "server");
    });
    return () => {
      live = false;
    };
  }, [wanted, tries]);
  const retry = () => {
    setLoading(true);
    setTries((n) => n + 1);
  };
  return { agents, failed, loading, retry };
}

function PasteAddPreview({ columns, block, pickAgent, onApplied, onClose }: PasteAddDialogProps) {
  const router = useRouter();
  const plan = useMemo(() => pasteTable(columns, withoutBlankEnd(block)), [columns, block]);
  const [read, setRead] = useState<Read | null>(null);
  const [banner, setBanner] = useState<Banner>(null);
  const [tries, setTries] = useState(0);
  const [writing, setWriting] = useState(false);
  const [agent, setAgent] = useState<string | null>(null);
  const [applyPressed, setApplyPressed] = useState(false);
  const list = useListAgents(pickAgent);
  const undoRef = useRef<UndoPaste | null>(null);
  // What was applied, while the dialog stays to name the rows it could not add; the grid hears of it once it is closed.
  const [applied, setApplied] = useState<Applied | null>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // The apply button had the focus and is gone. The close button of the form, not the × that stands outside it.
    if (applied)
      resultRef.current
        ?.closest("form")
        ?.querySelector<HTMLElement>('[data-slot="dialog-close"]')
        ?.focus();
  }, [applied]);

  // Two reads, both on the server: the block as pasted (each row's verdict), then the choices the apply sends, with the
  // blocked rows left out — the counts the server checks again when the import opens.
  useEffect(() => {
    let live = true;
    const preview = (choices: Choices) =>
      answer<MarkedTable>(
        fetch("/api/v1/imports/preview", {
          method: "POST",
          headers: JSON_HEADERS,
          body: JSON.stringify({ headers: plan.headers, rows: plan.rows, choices }),
        }),
      );
    void (async () => {
      const first = await preview(plan.choices);
      if (!live) return;
      if (first.status !== 200 || !first.body)
        return setBanner(first.status === 0 ? "offline" : "failed");
      const verdicts = pasteVerdicts(first.body);
      const choices = applyChoices(plan.choices, verdicts);
      const second = choices.skipRows?.length ? await preview(choices) : first;
      if (!live) return;
      if (second.status !== 200 || !second.body)
        return setBanner(second.status === 0 ? "offline" : "failed");
      setRead({ verdicts, choices, applied: second.body });
    })();
    return () => {
      live = false;
    };
  }, [plan, tries]);

  const again = () => {
    setBanner(null);
    setRead(null);
    setTries((n) => n + 1);
  };

  const count = (kind: Kind) => read?.verdicts.filter((v) => v.kind === kind).length ?? 0;
  const agentMissing = pickAgent && !agent;
  const nothing = read !== null && !read.applied.canApply;

  /** Opens the import with the counts the person saw; a conflict reads the preview again (ImportWizard's openImport). */
  async function openImport(): Promise<string | null> {
    if (!read) return null;
    const open = await answer<{ id: string }>(
      fetch("/api/v1/imports", {
        method: "POST",
        headers: JSON_HEADERS,
        body: JSON.stringify({
          headers: plan.headers,
          rows: plan.rows,
          choices: read.choices,
          fileName: P.fileName,
          sheetName: null,
          expected: { ...read.applied.counts, createCount: read.applied.createCount },
          ...(pickAgent && agent ? { listAgentUserId: agent } : {}),
        }),
      }),
    );
    if (open.status === 0) return (setBanner("offline"), null);
    if (open.status === 409) return (again(), setBanner("changed"), null);
    if (open.status !== 201 || !open.body) return (setBanner("failed"), null);
    return open.body.id;
  }

  const rowsShown = plan.rows.flatMap((row, i) => {
    const verdict = read?.verdicts[i];
    return i < SHOWN_ROWS || verdict?.kind === "blocked" ? [{ row, i, verdict }] : [];
  });
  // The dropped columns come from the server's answer, the one the apply writes by (AC-6): nothing is named before it.
  const skipped = read ? skippedColumns(plan, read.applied.columns) : [];
  const skippedAt = new Set(skipped.map((column) => column.index));

  const report = (r: Applied) => {
    const taken = undoRef.current;
    notifyResult({
      message: P.applied(r.created),
      ...(taken ? { undo: () => void taken(r.id, router.refresh) } : {}),
    });
  };
  const undoOfPaste = (
    <PermittedAction action="undoImport">
      <PasteUndo undoRef={undoRef} />
    </PermittedAction>
  );

  // Empty from the preview on, and first in the form both times: a region put in together with its words is not read
  // out, and the focus on «Đóng» says that button alone.
  const heard = (
    <p role="status" className="sr-only">
      {applied ? `${P.applied(applied.created)}. ${leftOutSays(applied, "paste") ?? ""}` : ""}
    </p>
  );

  // The same dialog, never a second one: a dialog taken down gives the focus back to the grid.
  if (applied)
    return (
      <FormDialog
        box={{ exempt: "the result of a paste: nothing is typed and nothing is sent" }}
        open
        onOpenChange={(next) => {
          if (next) return;
          // The notice with «Hoàn tác» comes after the list was read: it goes by itself, and would run out behind it.
          onApplied(applied.id, applied.created);
          report(applied);
        }}
        title={P.applied(applied.created)}
        description={leftOutSays(applied, "paste") ?? ""}
        submitLabel=""
        busyLabel=""
        busy={false}
        refused
        onSubmit={() => undefined}
        askBeforeDiscard={false}
        closeLabel={P.close}
        slot="them-can-xem-truoc-dan"
      >
        <div ref={resultRef} className="flex min-w-0 flex-col gap-3">
          {heard}
          <LeftOutRows rows={applied.leftOut} unread={applied.leftOutUnread} of="paste" />
          {undoOfPaste}
        </div>
      </FormDialog>
    );

  return (
    <FormDialog
      box={{ exempt: "ticks of one paste, nothing typed: the paste can be made again" }}
      open
      onOpenChange={(next) => {
        // A write under way finishes before the dialog goes: closing it would drop the batches still to send.
        if (!next && !writing) onClose();
      }}
      title={P.title(plan.rows.length)}
      description={read ? P.counts(count("add"), count("pending"), count("blocked")) : P.reading}
      submitLabel={C.apply(read?.applied.createCount ?? 0, read?.applied.keptCount ?? 0)}
      busyLabel={P.reading}
      busy={writing}
      // The apply is ApplyBatches below (its own retry of a batch that stopped); the form's own submit button is not
      // drawn, so only «Thôi» stands in the footer.
      refused
      onSubmit={() => undefined}
      askBeforeDiscard={false}
      slot="them-can-xem-truoc-dan"
    >
      <div className="flex min-w-0 flex-col gap-3">
        {heard}
        {plan.over > 0 ? (
          <p className="text-sm" data-state="vuot-tran">
            {P.over(plan.over)}
          </p>
        ) : null}
        {skipped.length > 0 ? (
          <p className="text-muted-foreground text-sm wrap-break-word" data-state="cot-bo-qua">
            {P.skipped(skipped)}
          </p>
        ) : null}
        {banner ? (
          <div
            role="status"
            data-state={`banner-${banner}`}
            className="flex items-center justify-between gap-3 text-sm"
          >
            <span>{C[banner]}</span>
            <Button type="button" variant="outline" size="sm" onClick={again}>
              {C.retry}
            </Button>
          </div>
        ) : null}
        {pickAgent ? (
          <AgentPicker
            list={list}
            agent={agent}
            onAgent={setAgent}
            missing={applyPressed && agentMissing}
          />
        ) : null}
        {applyPressed && nothing ? (
          <p role="alert" data-slot="form-missing" className="text-sm text-destructive">
            {P.nothingToApply}
          </p>
        ) : null}
        {read ? (
          <div className="flex flex-wrap gap-3" data-state="dem-dau">
            {(["add", "pending", "blocked"] as const).map((kind) => (
              <span key={kind} className="flex items-center gap-1.5 text-sm">
                <Badge variant={KIND_VARIANT[kind]}>{KIND_WORD[kind]}</Badge>
                <span data-mark={kind}>{count(kind)}</span>
              </span>
            ))}
          </div>
        ) : null}
        {/* Width 0, at least the full row: the rows scroll inside one region instead of widening the dialog. The region
            takes focus so a keyboard can scroll it (WCAG 2.1.1). */}
        <div
          role="region"
          aria-label={P.rowsRegion}
          tabIndex={0}
          data-slot="them-can-dong-dan"
          className="focus-visible:ring-ring max-h-80 w-0 min-w-full overflow-auto rounded-xl border text-sm outline-none focus-visible:ring-2"
        >
          <div role="list">
            <div className="text-muted-foreground flex w-max min-w-full border-b">
              <span className="w-28 shrink-0 px-3 py-2" />
              {plan.headers.map((header, j) => (
                <span key={j} className="w-32 shrink-0 truncate px-3 py-2">
                  {header}
                </span>
              ))}
            </div>
            {rowsShown.map(({ row, i, verdict }) => (
              <div
                role="listitem"
                key={i}
                data-paste-mark={verdict?.kind}
                className="flex w-max min-w-full flex-col border-b last:border-0"
              >
                <span className="flex">
                  <span className="flex w-28 shrink-0 items-center px-3 py-2">
                    {verdict ? (
                      <Badge variant={KIND_VARIANT[verdict.kind]}>{KIND_WORD[verdict.kind]}</Badge>
                    ) : null}
                  </span>
                  {row.map((cell, j) => (
                    <span
                      key={j}
                      className={`w-32 shrink-0 truncate px-3 py-2 ${skippedAt.has(j) ? "text-muted-foreground" : ""}`}
                    >
                      {cell}
                    </span>
                  ))}
                </span>
                {verdict?.kind === "blocked" ? (
                  <span className="text-muted-foreground px-3 pb-2 ps-28">
                    {whyText(verdict.why)}
                  </span>
                ) : null}
              </div>
            ))}
          </div>
          {plan.rows.length > rowsShown.length ? (
            <p className="text-muted-foreground px-3 py-2 text-sm">
              {P.moreRows(plan.rows.length - rowsShown.length)}
            </p>
          ) : null}
        </div>
        {read ? (
          <div className="flex justify-end">
            <PermittedAction action="continueImport">
              <ApplyBatches
                busy={writing}
                blocked={agentMissing || nothing}
                onBlocked={() => {
                  setApplyPressed(true);
                  if (list.failed) document.getElementById("chon-dau-chu-thu-lai")?.focus();
                  else if (agentMissing) document.getElementById("chon-dau-chu")?.focus();
                }}
                words={C.apply(read.applied.createCount, read.applied.keptCount)}
                table={{
                  headers: plan.headers,
                  rows: plan.rows,
                  sheet: null,
                  otherSheets: [],
                  fileName: P.fileName,
                }}
                choices={read.choices}
                // As the rows are shown, from the first of the two reads: a unit taken before the second is no longer in its
                // counts, but the person still reads that its row will be added.
                promised={promisedRows(
                  read.applied,
                  plan.rows,
                  (row) => read.verdicts[row]?.kind !== "blocked",
                )}
                newFieldColumns={[]}
                open={openImport}
                onBusy={setWriting}
                onBanner={setBanner}
                onDone={(r) => {
                  if (leftOutSays(r, "paste")) return setApplied(r);
                  report(r);
                  onApplied(r.id, r.created);
                }}
              />
            </PermittedAction>
          </div>
        ) : null}
        {undoOfPaste}
      </div>
    </FormDialog>
  );
}

/** The team lead's choice of whose units these are (#chon-dau-chu, as on ImportWizard). */
function AgentPicker({
  list,
  agent,
  onAgent,
  missing,
}: {
  list: ReturnType<typeof useListAgents>;
  agent: string | null;
  onAgent: (agent: string | null) => void;
  missing: boolean;
}) {
  if (list.failed)
    return (
      <Field>
        <p className="text-sm font-medium" data-slot="field-label">
          {C.pickAgent}
        </p>
        <div role="alert" data-state="dau-chu-loi" className="flex items-center gap-3 text-sm">
          <p>{C.agentsFailed(list.failed === "offline")}</p>
          <Button
            id="chon-dau-chu-thu-lai"
            type="button"
            variant="outline"
            size="sm"
            disabled={list.loading}
            onClick={list.retry}
          >
            {C.retry}
          </Button>
        </div>
      </Field>
    );
  return (
    <Field data-invalid={missing ? true : undefined}>
      <FieldLabel htmlFor="chon-dau-chu">{C.pickAgent}</FieldLabel>
      <Select
        value={agent}
        onValueChange={(v) => onAgent(v ? String(v) : null)}
        items={list.agents.map((a) => ({ value: a.userId, label: a.name }))}
      >
        <SelectTrigger
          id="chon-dau-chu"
          data-slot="chon-dau-chu"
          aria-invalid={missing ? true : undefined}
        >
          <SelectValue placeholder={C.pickAgent} />
        </SelectTrigger>
        <SelectContent>
          {list.agents.map((a) => (
            <SelectItem key={a.userId} value={a.userId}>
              {a.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {missing ? (
        <p role="alert" data-slot="field-missing" className="text-sm text-destructive">
          {C.chooseAgentFirst}
        </p>
      ) : null}
    </Field>
  );
}
