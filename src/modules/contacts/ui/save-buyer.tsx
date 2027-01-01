"use client";

// Saving a new buyer without leaving what one is doing (row ZL-8, AC-5): the fields and the sentences of the Contacts screen, in a
// block another screen draws. It saves and hands the contact back; it looks nobody up and sends nothing.
import { useId, useRef, useState } from "react";

import { ChoiceButton } from "@/components/candidate/choice-button";
import { useRecordAsk, useRecordLeave } from "@/components/candidate/data-region";
import { useOpenings } from "@/components/candidate/late-answer";
import { RecordField } from "@/components/candidate/record-field";
import { TouchTarget } from "@/components/candidate/touch-target";
import { FRAME_COPY } from "@/components/templates/frame-copy";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LABELS } from "@/generated/labels";

import {
  contactInputProblems,
  type ContactInput,
  type ContactInputProblem,
  type ContactType,
} from "../contacts";

import type { ContactsDoor, ContactWrite } from "./contacts-door";
import { CONTACTS_COPY as C } from "./contacts-copy";
import { OWNER_COPY } from "./owner-copy";

const SAVE_BUYER_COPY = {
  title: "Lưu khách mới",
  save: "Lưu",
  choose: (name: string) => `Chọn ${name}`,
};

/** Whom units are sent to: an owner is never one of them. */
const KINDS = ["Buyer", "Tenant"] as const satisfies readonly ContactType[];
type Kind = (typeof KINDS)[number];
type Refused = Extract<ContactWrite, { kind: "refused" }>;

/** The sentence of what is wrong with one of the three fields. */
function problemText({ field, why }: ContactInputProblem): string {
  if (field === "fullName") return why === "missing" ? C.nameMissing : C.nameTooLong;
  if (field === "contactTypes") return C.typesMissing;
  return why === "missing" ? C.phonesMissing : C.phoneInvalid;
}

/** The sentence of a refusal no field explains; once the block is closed nothing typed is left to speak of. */
function refusedText({ why }: Refused, closed: boolean): string {
  if (why === "offline") return FRAME_COPY.saveFailedOffline.title;
  if (why === "forbidden") return FRAME_COPY.refusedAction;
  return closed ? OWNER_COPY.refused("fault", "") : C.editFailed;
}

export function SaveBuyer({
  door,
  mine,
  tell,
  onSaved,
  onChoose,
  onCancel,
}: {
  door: Pick<ContactsDoor, "add">;
  /** The name of one of the viewer's own buyers; undefined for anybody else, of whom nothing more is said. */
  mine: (contactId: string) => string | undefined;
  /** Says what became of a contact whose block was closed; whether the page is still that person's is the screen's to know. */
  tell: (said: { message: string }) => void;
  onSaved: (contact: { id: string; name: string }) => void;
  onChoose: (contactId: string) => void;
  onCancel: () => void;
}) {
  const id = useId();
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [kind, setKind] = useState<Kind | null>(null);
  const [problems, setProblems] = useState<readonly ContactInputProblem[]>([]);
  const [refused, setRefused] = useState<Refused | null>(null);
  const [busy, setBusy] = useState(false);
  // A second press can come before the button is drawn as pressed.
  const sending = useRef(false);
  const { turn, sent } = useOpenings();

  const leave = {
    dirty: !busy && (fullName.trim() !== "" || phone.trim() !== "" || kind !== null),
    question: FRAME_COPY.discard.title,
    why: FRAME_COPY.discard.why,
    confirm: FRAME_COPY.discard.discard,
    stay: FRAME_COPY.discard.stay,
    settle: true,
    onLeave: turn,
  };
  useRecordLeave(leave);
  const { ask, dialog } = useRecordAsk();

  const taken = refused?.why === "number-taken" ? refused.taken : undefined;
  const errorOf = (field: ContactInputProblem["field"]) => {
    const problem = problems.find((p) => p.field === field);
    return problem ? problemText(problem) : null;
  };
  const nameError = errorOf("fullName");
  const phoneError = taken ? C.numberTaken(taken.fullName) : errorOf("phones");
  // Without a field to stand under, a refusal stands above the buttons.
  const failed = refused && !taken && problems.length === 0 ? refusedText(refused, false) : null;

  /** What was said of a field goes as soon as that field is changed. */
  const changed = (field: ContactInputProblem["field"]) => {
    setProblems((now) => now.filter((p) => p.field !== field));
    if (field === "phones") setRefused(null);
  };

  const save = async () => {
    if (sending.current) return;
    const input: ContactInput = {
      fullName: fullName.trim(),
      phones: [phone],
      contactTypes: kind ? [kind] : [],
    };
    const found = contactInputProblems(input);
    setProblems(found);
    setRefused(null);
    if (found.length > 0) return;
    sending.current = true;
    setBusy(true);
    const still = sent();
    const answer = await door.add(input);
    sending.current = false;
    if (!still()) return tell({ message: closedText(answer) });
    setBusy(false);
    if (answer.kind === "saved") return onSaved({ id: answer.row.id, name: answer.row.fullName });
    setProblems(answer.problems ?? []);
    setRefused(answer);
  };

  return (
    <section
      aria-labelledby={`${id}-title`}
      data-slot="save-buyer"
      className="flex flex-col gap-3 rounded-md border p-3"
    >
      <h3 id={`${id}-title`} className="text-sm font-semibold">
        {SAVE_BUYER_COPY.title}
      </h3>
      <RecordField
        label={LABELS.ContactFullName.pref}
        mode="draft"
        field="Contact.fullName"
        htmlFor={`${id}-name`}
        error={nameError}
      >
        <Input
          // Opened by a press on the button that gives it its place, as the greeting is.
          autoFocus
          id={`${id}-name`}
          value={fullName}
          maxLength={120}
          readOnly={busy}
          aria-invalid={nameError ? true : undefined}
          onChange={(e) => {
            setFullName(e.target.value);
            changed("fullName");
          }}
        />
      </RecordField>
      <RecordField
        label={LABELS.ContactPhones.pref}
        mode="draft"
        field="Contact.phones"
        htmlFor={`${id}-phone`}
        error={phoneError}
      >
        <Input
          id={`${id}-phone`}
          value={phone}
          inputMode="tel"
          autoComplete="off"
          placeholder={C.phonePlaceholder}
          readOnly={busy}
          aria-invalid={phoneError ? true : undefined}
          onChange={(e) => {
            setPhone(e.target.value);
            changed("phones");
          }}
        />
      </RecordField>
      {taken && mine(taken.id) !== undefined ? (
        <TouchTarget phoneOnly>
          <Button type="button" size="sm" variant="outline" onClick={() => onChoose(taken.id)}>
            {SAVE_BUYER_COPY.choose(taken.fullName)}
          </Button>
        </TouchTarget>
      ) : null}
      <RecordField
        label={LABELS.ContactTypes.pref}
        mode="draft"
        field="Contact.contactTypes"
        error={errorOf("contactTypes")}
      >
        <div
          role="radiogroup"
          aria-label={LABELS.ContactTypes.pref}
          className="flex flex-wrap gap-2"
        >
          {KINDS.map((of) => (
            <TouchTarget key={of} phoneOnly>
              <ChoiceButton
                size="sm"
                wraps
                chosen={kind === of}
                role="radio"
                aria-checked={kind === of}
                disabled={busy}
                onClick={() => {
                  setKind(of);
                  changed("contactTypes");
                }}
              >
                {LABELS[of].pref}
              </ChoiceButton>
            </TouchTarget>
          ))}
        </div>
      </RecordField>
      {failed ? (
        <p role="alert" className="text-sm text-destructive">
          {failed}
        </p>
      ) : null}
      <div className="flex items-center gap-2">
        <TouchTarget phoneOnly>
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={busy}
            onClick={() => void save()}
          >
            {busy ? C.saving : SAVE_BUYER_COPY.save}
          </Button>
        </TouchTarget>
        <TouchTarget phoneOnly>
          <Button type="button" size="sm" variant="ghost" onClick={() => ask(onCancel, leave)}>
            {FRAME_COPY.confirm.cancel}
          </Button>
        </TouchTarget>
      </div>
      {dialog}
    </section>
  );
}

/** The block was closed while the contact was on its way: what became of it is told, and nobody is chosen for the person. */
function closedText(answer: ContactWrite): string {
  if (answer.kind === "saved") return C.added(answer.row.fullName);
  if (answer.why === "number-taken" && answer.taken) return C.numberTaken(answer.taken.fullName);
  return refusedText(answer, true);
}
