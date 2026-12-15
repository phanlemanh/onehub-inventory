"use client";
// Row 18b (sua-go-xoa-du-lieu, AC-1): the dialog that erases a person's name and numbers at their request, opened from
// the last item of a contact's «…» on the Contacts screen. It says whom, the last three digits, that it cannot be
// undone and what it does not sweep (Hỏi-2: the call notes), asks the day the request came (today at most, Vietnam's
// day), and sends one POST of …/erase with the version the grid holds. Nothing here reads or keeps a full number.
import { useId, useState } from "react";

import { FieldMissing, FormDialog } from "@/components/candidate/form-dialog";
import { RecordField } from "@/components/candidate/record-field";
import { notifyResult } from "@/components/templates/notify";
import { FRAME_COPY } from "@/components/templates/frame-copy";
import { Input } from "@/components/ui/input";

import type { ContactRow } from "../contacts";
import { maskedPhone } from "../phone";
import { vnToday } from "../vn-day";

import { CONTACTS_COPY as C } from "./contacts-copy";
import type { ContactsDoor } from "./contacts-door";

/** The label words the dialog reads from the page: EraseContactPersonalData and EraseRequestedOn. */
export interface EraseWords {
  erase: string;
  requestedOn: string;
}

export function EraseDialog({
  words: w,
  row,
  door,
  today = vnToday(new Date()),
  onClose,
  onErased,
}: {
  words: EraseWords;
  row: ContactRow;
  door: ContactsDoor;
  /** The latest day a request may be dated, YYYY-MM-DD; tests pass a fixed one. */
  today?: string;
  onClose: () => void;
  /** The contact was erased: it leaves the grid (Hỏi-4). */
  onErased: (id: string) => void;
}) {
  const dayId = useId();
  const [day, setDay] = useState(today);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | undefined>();
  const [refused, setRefused] = useState(false);
  // The version this dialog sends: the grid's, then the one the server names on a conflict (S4-r1 of row 18b, t4).
  const [version, setVersion] = useState(row.version);

  const missing = () =>
    day === ""
      ? [{ field: dayId, message: C.erase.dateMissing }]
      : day > today
        ? [{ field: dayId, message: C.erase.dateAfterToday }]
        : [];

  const submit = async () => {
    // One send however fast the button is pressed: FormDialog sends nothing while `busy`.
    if (busy || !door.erase) return;
    setBusy(true);
    setError(undefined);
    const result = await door.erase(row.id, version, day);
    setBusy(false);
    if (result.kind === "erased") {
      onErased(row.id);
      notifyResult({ message: C.erase.done(w.erase) });
      return;
    }
    if (result.why === "conflict" && "by" in result) {
      if (typeof result.latest === "number") setVersion(result.latest);
      setError(C.conflict.why(result.by));
    } else if (result.why === "offline") setError(C.erase.offline);
    else if (result.why === "erased") setError(C.erase.already(w.erase));
    else if (result.why === "forbidden") {
      setRefused(true);
      setError(FRAME_COPY.refusedAction);
    } else setError(C.erase.failed);
  };

  return (
    <FormDialog
      title={C.erase.title(w.erase)}
      description={C.erase.what(row.fullName, maskedPhone(row.phoneTail))}
      submitLabel={w.erase}
      busyLabel={C.erase.busy}
      busy={busy}
      open
      onOpenChange={(open) => (open ? undefined : onClose())}
      onSubmit={() => void submit()}
      formError={error}
      refused={refused}
      slot="contact-erase"
      askBeforeDiscard={false}
      focusCancel
      missing={missing}
    >
      <p data-slot="contact-erase-notes" className="text-sm text-muted-foreground">
        {C.erase.notesReminder}
      </p>
      <RecordField
        label={w.requestedOn}
        mode="edit"
        field="Contact.eraseRequestedOn"
        htmlFor={dayId}
      >
        <Input
          id={dayId}
          type="date"
          value={day}
          max={today}
          onChange={(e) => setDay(e.target.value)}
        />
        <FieldMissing field={dayId} />
      </RecordField>
    </FormDialog>
  );
}
