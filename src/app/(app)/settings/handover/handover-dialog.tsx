"use client";

import { useRouter } from "next/navigation";
import { useId, useState } from "react";

import { FieldMissing, FormDialog, type Missing } from "@/components/candidate/form-dialog";
import { useOpenings } from "@/components/candidate/late-answer";
import { canSendAgain, type WayBackProps } from "@/components/candidate/way-back";
import { FRAME_COPY } from "@/components/templates/frame-copy";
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
import { formatDateTime } from "@/lib/format";
import { HANDOVERS_BASE_PATH } from "@/modules/identity";
import { waitsForHandover, type ListedHandover } from "@/modules/identity/ui";

import { handoverRefusal, HANDOVER_COPY as COPY } from "./copy";
import type { HandoverLabels, Recipient } from "./handover-screen";

async function errorCode(res: Response): Promise<string | undefined> {
  try {
    return ((await res.json()) as { error?: string }).error;
  } catch {
    return undefined;
  }
}

function PersonSelect({
  id,
  label,
  hint,
  people,
  value,
  readOnly,
  onChange,
}: {
  id: string;
  label: string;
  hint?: string;
  people: readonly Recipient[];
  value: string | null;
  /** While the handover is sent: whom the screen names is who receives. */
  readOnly: boolean;
  onChange: (id: string) => void;
}) {
  return (
    <Field>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Select
        value={value}
        readOnly={readOnly}
        onValueChange={(v) => v && onChange(String(v))}
        items={people.map((p) => ({ value: p.userId, label: p.name }))}
      >
        <SelectTrigger id={id} aria-describedby={`${id}-missing`}>
          <SelectValue placeholder={COPY.pick} />
        </SelectTrigger>
        <SelectContent>
          {people.map((p) => (
            <SelectItem key={p.userId} value={p.userId}>
              {p.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
      <FieldMissing field={id} />
    </Field>
  );
}

/** What a handover sends: a receiver per kind the member keeps; a kind they keep none of sends null. */
export function handoverBody(
  row: Pick<ListedHandover, "userId" | "listings" | "contacts">,
  listingsTo: string | null,
  contactsTo: string | null,
): { from: string; listingsTo: string | null; contactsTo: string | null } {
  return {
    from: row.userId,
    listingsTo: row.listings ? listingsTo : null,
    contactsTo: row.contacts ? contactsTo : null,
  };
}

/** What the handover's dialog held when it was left. */
export interface HandoverDraft {
  row: ListedHandover;
  listingsTo: string | null;
  contactsTo: string | null;
}

/** The refusals about the member, not about whom was chosen: there is nothing left to hand over. */
const OVER = new Set<string | undefined>(["not-locked", "not-member", "nothing-to-hand-over"]);

/** Asks the server whether the member still waits for a handover; null when it does not answer. */
const stillWaits = (userId: string) => async (): Promise<boolean | null> => {
  const res = await fetch(HANDOVERS_BASE_PATH, { cache: "no-store" });
  if (!res.ok) return null;
  const { rows } = (await res.json()) as { rows: ListedHandover[] };
  return rows.some((r) => r.userId === userId && waitsForHandover(r));
};

/**
 * Row 18a: the HandOverMember dialog of one locked member (the approved prototype's dialog). One receiver for the units, only a
 * working list agent; one for the contacts, any working member; a field whose kind is 0 is not shown. The preview says
 * what moves to whom; a refusal of the server shows its sentence, never the code. Opened again on receivers that were
 * not sent (`start`) it has no button of its own, and says when it is closed.
 */
export function HandoverDialog({
  row,
  recipients,
  labels,
  onDone,
  start,
  onLeft,
  onClose,
}: WayBackProps<HandoverDraft> & {
  row: ListedHandover;
  recipients: readonly Recipient[];
  labels: HandoverLabels;
  onDone: () => void;
  onClose?: () => void;
}) {
  const router = useRouter();
  const id = useId();
  const [open, setOpen] = useState(start !== undefined);
  const [listingsTo, setListingsTo] = useState<string | null>(start?.draft.listingsTo ?? null);
  const [contactsTo, setContactsTo] = useState<string | null>(start?.draft.contactsTo ?? null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | undefined>(start?.errors["form"]);
  const [refused, setRefused] = useState(false);
  // Left while the rows are handed over: a box opened meanwhile takes nothing until the answer, which is about the very
  // same rows; what was not done is told, not written in that box (row NQ-B).
  const openings = useOpenings();
  const agents = recipients.filter((r) => r.listAgent);
  const name = (pid: string | null) => recipients.find((r) => r.userId === pid)?.name ?? "…";
  const listingsField = `${id}-listings`;
  const contactsField = `${id}-contacts`;
  const noAgent = COPY.noListAgent(labels.company, labels.listAgent);

  function missing(): Missing[] {
    return [
      ...(row.listings && !agents.length ? [{ message: noAgent }] : []),
      ...(row.listings && agents.length && !listingsTo
        ? [{ field: listingsField, message: COPY.missingListings }]
        : []),
      ...(row.contacts && !contactsTo
        ? [{ field: contactsField, message: COPY.missingContacts }]
        : []),
    ];
  }

  async function submit() {
    setBusy(true);
    const still = openings.sent();
    const fail = (why: string, again = true) => {
      if (still()) {
        setError(why);
        return;
      }
      const message = `${row.name}: ${why === COPY.failed ? COPY.failedLater : why}`;
      if (!onLeft || !again) notifyResult({ message });
      else
        onLeft({
          name: row.name,
          message,
          draft: { row, listingsTo, contactsTo },
          errors: { form: why },
          there: stillWaits(row.userId),
        });
    };
    try {
      const res = await fetch(HANDOVERS_BASE_PATH, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(handoverBody(row, listingsTo, contactsTo)),
      });
      if (res.ok) {
        if (still()) {
          setOpen(false);
          onClose?.();
        }
        notifyResult({ message: COPY.done(row.name) });
        onDone();
      } else if (res.status === 403) {
        if (still()) setRefused(true);
        fail(FRAME_COPY.refusedAction, false);
      } else {
        const code = await errorCode(res);
        fail(handoverRefusal(code, labels), canSendAgain(res.status) && !OVER.has(code));
      }
    } catch {
      fail(COPY.failed);
    } finally {
      setBusy(false);
    }
  }

  const chosen = (!row.listings || listingsTo) && (!row.contacts || contactsTo);
  return (
    <FormDialog
      box="typed"
      slot="handover-dialog"
      {...(start
        ? {}
        : {
            trigger: {
              render: (
                <Button
                  variant="outline"
                  size="sm"
                  aria-label={`${labels.handOver} · ${row.name}`}
                />
              ),
              label: labels.handOver,
            },
          })}
      resumed={start !== undefined}
      title={`${labels.handOver} · ${row.name}`}
      description={COPY.dialogDescription(row.name)}
      submitLabel={labels.confirmHandOver}
      busyLabel={COPY.busy}
      busy={busy}
      open={open}
      onOpenChange={(next) => {
        openings.turn();
        setOpen(next);
        setError(undefined);
        if (!next) {
          setListingsTo(null);
          setContactsTo(null);
          if (refused) {
            setRefused(false);
            router.refresh();
          }
          onClose?.();
        }
      }}
      missing={missing}
      onSubmit={() => void submit()}
      formError={error}
      refused={refused}
    >
      {row.listings ? (
        agents.length ? (
          <PersonSelect
            id={listingsField}
            label={labels.listingsTo}
            hint={COPY.listingsToHint(labels.listAgent)}
            people={agents}
            value={listingsTo}
            readOnly={busy}
            onChange={setListingsTo}
          />
        ) : (
          <p className="text-sm text-destructive">{noAgent}</p>
        )
      ) : null}
      {row.contacts ? (
        <PersonSelect
          id={contactsField}
          label={labels.contactsTo}
          people={recipients}
          value={contactsTo}
          readOnly={busy}
          onChange={setContactsTo}
        />
      ) : null}
      <p className="text-sm" data-slot="handover-preview">
        {chosen
          ? COPY.preview(row.listings, name(listingsTo), row.contacts, name(contactsTo))
          : COPY.previewWaiting(row.listings, row.contacts)}
      </p>
    </FormDialog>
  );
}

/**
 * Row 18a: UndoHandover of a member's last handover, confirmed in a dialog (Hỏi-C, kept by the owner). The rows the
 * receivers changed since stay with them, and the toast says how many; a refusal shows its sentence in the dialog.
 */
export function UndoHandoverDialog({
  row,
  labels,
  onUndone,
}: {
  row: ListedHandover;
  labels: HandoverLabels;
  onUndone: () => void;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | undefined>();
  const [refused, setRefused] = useState(false);
  // As the handover's own box: left while it is sent, what was not done is told, not written in a box nobody sees.
  const openings = useOpenings();
  const last = row.last;
  if (!last || last.undone) return null;

  async function undo(handoverId: string) {
    setBusy(true);
    const still = openings.sent();
    const fail = (why: string) => {
      if (still()) setError(why);
      else
        notifyResult({ message: `${row.name}: ${why === COPY.failed ? COPY.failedLater : why}` });
    };
    try {
      const res = await fetch(`${HANDOVERS_BASE_PATH}/${handoverId}/undo`, { method: "POST" });
      if (res.ok) {
        const body = (await res.json()) as { kept: number };
        setOpen(false);
        notifyResult({ message: body.kept > 0 ? COPY.kept(body.kept) : COPY.undone(row.name) });
        onUndone();
      } else if (res.status === 403) {
        if (still()) setRefused(true);
        fail(FRAME_COPY.refusedAction);
      } else fail(handoverRefusal(await errorCode(res), labels));
    } catch {
      fail(COPY.failed);
    } finally {
      setBusy(false);
    }
  }

  return (
    <FormDialog
      box="answer"
      slot="undo-handover-dialog"
      trigger={{
        render: (
          <Button
            variant="outline"
            size="sm"
            aria-label={`${labels.undo} · ${row.name}`}
            data-slot="undo-handover"
          />
        ),
        label: labels.undo,
      }}
      title={`${labels.undo} · ${row.name}`}
      description={COPY.undoLead(row.name)}
      submitLabel={labels.confirmUndo}
      irreversible={last.id}
      busyLabel={COPY.undoing}
      busy={busy}
      open={open}
      onOpenChange={(next) => {
        openings.turn();
        setOpen(next);
        setError(undefined);
        if (!next && refused) {
          setRefused(false);
          router.refresh();
        }
      }}
      onSubmit={() => void undo(last.id)}
      formError={error}
      refused={refused}
    >
      <p className="text-sm" data-slot="undo-what">
        {COPY.handedOver(
          [...new Set([last.listingsTo, last.contactsTo].filter((n): n is string => !!n))].join(
            ", ",
          ),
          formatDateTime(last.at),
        )}
      </p>
    </FormDialog>
  );
}
