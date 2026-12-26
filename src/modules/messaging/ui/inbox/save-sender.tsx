"use client";

// Keeping somebody unknown as a contact (row ZL-3, AC-7), and correcting the number they gave of themselves. Neither proves who
// they are: the door says what the number turned out to be, and the conversation then says what to do about it.
import { useRef, useState } from "react";

import { FormDialog, useFieldMissing, type Missing } from "@/components/candidate/form-dialog";
import { useOpenings } from "@/components/candidate/late-answer";
import { RecordField } from "@/components/candidate/record-field";
import { TouchTarget } from "@/components/candidate/touch-target";
import { notifyResult } from "@/components/templates/notify";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { LABELS } from "@/generated/labels";
import { CONTACT_TYPES, contactInputProblems, type ContactInputProblem } from "@/modules/contacts";
import { CONTACTS_COPY } from "@/modules/contacts/ui";
import { PermittedAction, usePermitted } from "@/modules/identity/ui";

import { knownSentence, SENDER_COPY, type Known } from "./assign-copy";
import { INBOX_COPY } from "./copy";
import { useDraft } from "./drafts";
import type { Answer } from "./inbox-api";
import type { Ask } from "./press";

const FIELD = { fullName: "sender-name", phones: "sender-phone", contactTypes: "sender-kind" };
type Asked = keyof typeof FIELD;
const KINDS = CONTACT_TYPES.map((type) => ({ value: type, label: LABELS[type].pref }));

type Typed = { fullName: string; phone: string; kind: string | null };
type Saved = { saved: true } | Known;
type Props = {
  conversationId: string;
  /** Whoever presses has the conversation; for the right of a list agent, reading it is not enough. */
  mine: boolean;
  /** It can still be done. A dialog that is open when it no longer can stays, and says so. */
  offered: boolean;
  /** Whoever shows this keeps showing it until the dialog is closed. */
  onOpen: (open: boolean) => void;
  ask: Ask;
  /** Reads the conversation again: it was saved, or nobody is signed in any more. */
  onSaved: () => void;
};

const SAYS: Partial<Record<string, string>> = {
  "fullName missing": CONTACTS_COPY.nameMissing,
  "fullName too-long": CONTACTS_COPY.nameTooLong,
  "phones missing": CONTACTS_COPY.phonesMissing,
  "phones invalid": CONTACTS_COPY.phoneInvalid,
  "contactTypes missing": CONTACTS_COPY.typesMissing,
};
const isAsked = (field: ContactInputProblem["field"], of: readonly Asked[]): field is Asked =>
  (of as readonly string[]).includes(field);

/** Only the fields this dialog asks for, in the order they stand. */
function problems({ fullName, phone, kind }: Typed, of: readonly Asked[]): Missing[] {
  const found = contactInputProblems({
    fullName,
    phones: [phone],
    contactTypes: kind ? [kind] : [],
  });
  return of.flatMap((field) =>
    found
      .filter((problem) => isAsked(problem.field, of) && problem.field === field)
      .map(({ why }) => ({
        field: FIELD[field],
        message: SAYS[`${field} ${why}`] ?? INBOX_COPY.notStored,
      })),
  );
}

function notSaved(answer: Exclude<Answer<Saved>, { ok: true }>): {
  message: string;
  refused: boolean;
} {
  if (answer.why === "forbidden" || answer.why === "not-found")
    return { message: SENDER_COPY.gone, refused: true };
  if (answer.why === "signed-out") return { message: INBOX_COPY.copyFirst, refused: false };
  // Without a rule nobody knows whether it was stored.
  return { message: answer.rule ? INBOX_COPY.notStored : INBOX_COPY.unsure, refused: false };
}

/** The same of a dialog that was closed meanwhile: nothing typed is left in it, so no sentence says that it is. */
function notSavedLater(answer: Exclude<Answer<Saved>, { ok: true }>, notDone: string): string {
  if (answer.why === "forbidden" || answer.why === "not-found") return SENDER_COPY.gone;
  return answer.why === "signed-out" || answer.rule ? notDone : SENDER_COPY.unsureLater;
}

export function SaveSender({
  hasNumber = false,
  ...props
}: Props & {
  /** They gave a number already, and it is the one they are saved with. */
  hasNumber?: boolean;
}) {
  return (
    <SenderDialog
      {...props}
      title={SENDER_COPY.save}
      why={SENDER_COPY.saveWhy}
      asks={hasNumber ? ["fullName", "contactTypes"] : ["fullName", "phones", "contactTypes"]}
      send={(path, requestId, { fullName, phone, kind }, asked) =>
        props.ask<Saved>(path, "POST", {
          requestId,
          name: fullName.trim(),
          ...(asked.includes("phones") && { phone }),
          contactType: kind,
        })
      }
      done={({ fullName }) => SENDER_COPY.saved(fullName.trim())}
      notDone={SENDER_COPY.notSavedLater}
    />
  );
}

export function CorrectNumber(props: Props) {
  return (
    <SenderDialog
      {...props}
      title={SENDER_COPY.correct}
      why={SENDER_COPY.correctWhy}
      asks={["phones"]}
      send={(path, _, { phone }) => props.ask<Saved>(path, "PATCH", { phone })}
      done={() => SENDER_COPY.corrected}
      notDone={SENDER_COPY.notCorrectedLater}
    />
  );
}

function SenderDialog({
  conversationId,
  mine,
  offered,
  onOpen,
  onSaved,
  title,
  why,
  asks: asksNow,
  send,
  done,
  notDone,
}: Omit<Props, "ask"> & {
  title: string;
  why: string;
  asks: readonly Asked[];
  send: (
    path: string,
    requestId: string,
    typed: Typed,
    asked: readonly Asked[],
  ) => Promise<Answer<Saved>>;
  done: (typed: Typed) => string;
  /** Said once the dialog is closed: it was not stored, and has to be written again. */
  notDone: string;
}) {
  const [open, setOpen] = useState(false);
  const permitted = usePermitted()("saveSenderAsContact", mine);
  // What it asked for when it was opened: a number a colleague writes down meanwhile takes no typed one from the screen.
  const [asked, setAsked] = useState(asksNow);
  const asks = open ? asked : asksNow;
  // The words stay when the conversation goes from the screen under the dialog: they are there to copy.
  const [fullName, setFullName] = useDraft(conversationId, "sender-name");
  const [phone, setPhone] = useDraft(conversationId, "sender-phone");
  const [kind, setKind] = useState<Typed["kind"]>(null);
  const typed: Typed = { fullName, phone, kind };
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState<{ message: string; refused: boolean } | null>(null);
  // The same words pressed again after an answer got lost are the same save; other words are another one.
  const last = useRef<{ words: string; id: string } | null>(null);
  // Closed while it is being saved, and opened again perhaps: the answer is told, and touches that opening alone.
  const openings = useOpenings();

  const change = (next: Partial<Typed>) => {
    if (next.fullName !== undefined) setFullName(next.fullName);
    if (next.phone !== undefined) setPhone(next.phone);
    if (next.kind !== undefined) setKind(next.kind);
    setFailed(null);
  };
  const changeOpen = (next: boolean) => {
    openings.turn();
    setBusy(false);
    setOpen(next);
    onOpen(next);
    if (next) return setAsked(asksNow);
    setFullName("");
    setPhone("");
    setKind(null);
    setFailed(null);
    last.current = null;
  };
  const submit = async () => {
    const words = JSON.stringify(typed);
    if (last.current?.words !== words) last.current = { words, id: crypto.randomUUID() };
    setBusy(true);
    const still = openings.sent();
    const answer = await send(
      `/conversations/${conversationId}/contact`,
      last.current.id,
      typed,
      asks,
    );
    const here = still();
    if (here) setBusy(false);
    if (!answer.ok) {
      const later = here ? null : notSavedLater(answer, notDone);
      // The inbox itself says that the session ended, and shows what was typed. What nobody knows, it reads again.
      if (answer.why === "signed-out" || later === SENDER_COPY.unsureLater) onSaved();
      return later ? notifyResult({ message: later }) : setFailed(notSaved(answer));
    }
    notifyResult({
      message: "known" in answer.body ? knownSentence(answer.body) : done(typed),
    });
    if (here) changeOpen(false);
    onSaved();
  };

  if (!offered && !open) return null;
  const over = offered ? (permitted ? undefined : SENDER_COPY.gone) : SENDER_COPY.changed;
  // Of a save of one's own that is on its way, its answer says what became of it.
  const wrong = over && !busy ? { message: over, refused: true } : failed;
  const dialog = (
    <FormDialog
      trigger={{ render: <Button variant="outline" size="sm" />, label: title }}
      title={title}
      description={why}
      submitLabel={title}
      busyLabel={SENDER_COPY.saving}
      busy={busy}
      open={open}
      onOpenChange={changeOpen}
      onSubmit={() => void submit()}
      formError={wrong?.message}
      refused={wrong?.refused ?? false}
      missing={() => problems(typed, asks)}
      slot="save-sender"
    >
      <div className="flex flex-col gap-3">
        {asks.includes("fullName") ? (
          <Words
            of="fullName"
            label={LABELS.ContactFullName.pref}
            value={typed.fullName}
            maxLength={120}
            readOnly={busy}
            onChange={(fullName) => change({ fullName })}
          />
        ) : null}
        {asks.includes("phones") ? (
          <Words
            of="phones"
            label={LABELS.ContactPhones.pref}
            value={typed.phone}
            inputMode="tel"
            readOnly={busy}
            onChange={(phone) => change({ phone })}
          />
        ) : null}
        {asks.includes("contactTypes") ? (
          <Kind value={typed.kind} readOnly={busy} onChange={(kind) => change({ kind })} />
        ) : null}
      </div>
    </FormDialog>
  );
  return (
    <PermittedAction action="saveSenderAsContact" mine={mine || open}>
      <TouchTarget phoneOnly>{dialog}</TouchTarget>
    </PermittedAction>
  );
}

function Words({
  of,
  label,
  readOnly,
  onChange,
  ...input
}: {
  of: "fullName" | "phones";
  label: string;
  value: string;
  maxLength?: number;
  inputMode?: "tel";
  /** While it is being saved: what is said to be saved is what stands here. */
  readOnly: boolean;
  onChange: (value: string) => void;
}) {
  const id = FIELD[of];
  const missing = useFieldMissing(id);
  return (
    <RecordField
      label={label}
      mode="draft"
      field={`Contact.${of}`}
      htmlFor={id}
      error={missing ?? null}
    >
      <Input
        id={id}
        autoComplete="off"
        aria-invalid={missing ? true : undefined}
        readOnly={readOnly}
        onChange={(event) => onChange(event.target.value)}
        {...input}
      />
    </RecordField>
  );
}

/** Nothing chosen beforehand (the owner's answer of 24/12): a wrong kind is worse than one more press. */
function Kind({
  value,
  readOnly,
  onChange,
}: {
  value: string | null;
  readOnly: boolean;
  onChange: (kind: string) => void;
}) {
  const id = FIELD.contactTypes;
  const missing = useFieldMissing(id);
  return (
    <RecordField
      label={LABELS.ContactTypes.pref}
      mode="draft"
      field="Contact.contactTypes"
      htmlFor={id}
      error={missing ?? null}
    >
      <Select
        value={value}
        items={KINDS}
        readOnly={readOnly}
        onValueChange={(next) => next && onChange(next)}
      >
        <SelectTrigger
          id={id}
          aria-label={LABELS.ContactTypes.pref}
          aria-invalid={missing ? true : undefined}
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {KINDS.map((kind) => (
            <SelectItem key={kind.value} value={kind.value}>
              {kind.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </RecordField>
  );
}
