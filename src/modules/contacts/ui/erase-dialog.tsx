"use client";
// Row 18b (sua-go-xoa-du-lieu, AC-1): the dialog that erases a person's name and numbers at their request, opened from
// the last item of a contact's «…» on the Contacts screen. It says whom, the last three digits, that it cannot be
// undone and what it does not sweep (Hỏi-2: the call notes), asks the day the request came (today at most, Vietnam's
// day), and sends one POST of …/erase with the version the grid holds. No full number comes down to it: `phone` is the
// one the team lead typed in the grid's filter. While the request is not done (erase-steps.ts), it does not say so
// (S4-r7 t7): the grid hears `onMore` and opens the next. Row 18f: an answer that was lost (no connection, a server
// error) is not «not sent»: the dialog asks the server whether the erase went through, and however it closes it hands
// the grid one fate (erase-steps.ts, `closeOutcome`), never a guess. Row ZL-7: where the page lends the photos the person
// sent, nothing is erased before the list of them is read, nor on a list that is another one by the time of the press; and
// «Thôi» stands where it stood when the list comes, so that a press meant for it never erases.
import { useCallback, useEffect, useId, useRef, useState } from "react";

import { FieldMissing, FormDialog } from "@/components/candidate/form-dialog";
import { RecordField } from "@/components/candidate/record-field";
import { notifyResult } from "@/components/templates/notify";
import { FRAME_COPY } from "@/components/templates/frame-copy";
import { Input } from "@/components/ui/input";

import type { ContactRow, SentPhotos } from "../contacts";
import { maskedPhone } from "../phone";
import { vnToday } from "../vn-day";

import { CONTACTS_COPY as C } from "./contacts-copy";
import type { ContactErased, ContactsDoor, ErasedCheck } from "./contacts-door";
import {
  firstStep,
  restOf,
  unfinishedAfter,
  type EraseRest,
  type EraseStep,
  type Fate,
} from "./erase-steps";
import {
  ErasePhotos,
  NO_PHOTOS,
  saidOf,
  useReadSentPhotos,
  type ShownPhotos,
} from "./erase-photos";

/** One send and, when its answer was lost, what the server said when asked (row 18f). */
interface Sent {
  result: ContactErased;
  check?: ErasedCheck;
}

/** The refusals only a server that looked at the contact, and found it not erased, gives. */
const saysNotErased = (why: string) => why === "conflict" || why === "not-erased";

/**
 * The fate a send leaves, `before` being the fate of earlier sends. `shown`: the dialog is still open to say why the
 * server did nothing. Nothing sent (offline) changes nothing, and an answer that says nothing of an earlier send (an ended
 * session, no right to it) leaves that one as little known as it was.
 */
function fateOf({ result, check }: Sent, before: Fate, shown: boolean): Fate {
  if (result.kind === "erased") return { kind: "erased" };
  if (result.why === "erased") return { kind: "already" };
  if (result.why === "offline") return before;
  if (result.why === "fault")
    return check === "erased"
      ? { kind: "erased" }
      : check === "not-erased"
        ? { kind: "refused", shown }
        : { kind: "unknown" };
  return before.kind === "unknown" && !saysNotErased(result.why)
    ? before
    : { kind: "refused", shown };
}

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
  step = firstStep(row),
  onClose,
  onErased,
  onMore,
  onAlready,
}: {
  words: EraseWords;
  row: ContactRow;
  door: ContactsDoor;
  /** The latest day a request may be dated, YYYY-MM-DD; tests pass a fixed one. */
  today?: string;
  /** Where this contact stands in its request: the day and number it goes with, and who waits after it. */
  step?: EraseStep;
  /**
   * The dialog closed, by «Thôi», Esc, the corner «Đóng» or a press outside: one way (row 18f, AC-8). `fate` is what
   * became of its sends; a promise when the box closed while a send, or the question after a lost answer, was still on
   * its way: the grid says the outcome once it settles, not before the server has done it (row 18e, S4-r3).
   */
  onClose: (fate: Fate | Promise<Fate>) => void;
  /** The contact was erased and nothing of the request is left: it leaves the grid (Hỏi-4). */
  onErased: (id: string) => void;
  /** The contact was erased and something is left to do, or its answer could not be read. */
  onMore?: (rest: EraseRest) => void;
  /** The contact had been erased before: by someone else, or by a send whose answer was lost. `requestedOn`: the day sent. */
  onAlready?: (requestedOn: string) => void;
}) {
  const dayId = useId();
  const [day, setDay] = useState(step.requestedOn ?? today);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | undefined>();
  const [refused, setRefused] = useState(false);
  // What this dialog shows and the version it sends, always together: an erase cannot be undone, so a newer version is
  // taken only with the name and number it holds (S4-r8; before it, S4-r1 t4 took the version alone).
  const [seen, setSeen] = useState(row);
  // Row 18f: what became of the sends so far, and the send (with its question after a lost answer) on its way. A closed
  // box hears nothing more; the grid hears the fate once it settles (S4-r3).
  const fate = useRef<Fate>({ kind: "none" });
  const sending = useRef<Promise<Sent> | null>(null);
  const closed = useRef(false);
  /**
   * The day of the first send whose answer was lost: if the contact turns out to be erased, that send may have done it, even
   * when the server, asked while it still ran, said not yet.
   */
  const lostOn = useRef<string | null>(null);
  /** A press is being carried out, from the first question to the last answer. */
  const pressed = useRef(false);

  const readSent = useReadSentPhotos();
  const [photos, setPhotos] = useState<ShownPhotos>(readSent ? "reading" : NO_PHOTOS);
  /** The list is on its way, for the first time or again: there is no button yet, only its room. */
  const [reading, setReading] = useState(readSent !== null);
  const [changed, setChanged] = useState<string | undefined>();
  const photosPart = useRef<HTMLDivElement>(null);
  const asked = useRef(0);
  const contactId = row.id;
  /** Reads the photos and shows them, unless they were asked for again meanwhile. */
  const readPhotos = useCallback(async (): Promise<SentPhotos | null> => {
    if (!readSent) return NO_PHOTOS;
    const turn = ++asked.current;
    const list = await readSent(contactId);
    if (turn === asked.current) {
      // «Chưa xoá được» is not said while an erase sent before may have gone through.
      setPhotos(list === "expired" && lostOn.current !== null ? null : list);
      setReading(false);
    }
    return list === "expired" ? null : list;
  }, [readSent, contactId]);
  /** Reads them again. Where no list is shown, the part takes the room of the longest one first, as when the box opened. */
  const readAgain = useCallback(() => {
    setReading(true);
    setPhotos((now) => (now === null || typeof now === "string" ? "reading" : now));
    void readPhotos();
  }, [readPhotos]);
  useEffect(() => {
    if (!readSent) return;
    void readPhotos();
    // Back from the unit where a photo may have been taken down.
    const onBack = () => {
      if (document.visibilityState === "visible" && !pressed.current) readAgain();
    };
    document.addEventListener("visibilitychange", onBack);
    return () => document.removeEventListener("visibilitychange", onBack);
  }, [readSent, readPhotos, readAgain]);
  const unread = photos === null || typeof photos === "string";

  /** Asks the server, read-only, whether the erase went through (row 18f, design D1). */
  const askErased = async (): Promise<ErasedCheck> =>
    door.checkErased ? await door.checkErased(row.id) : "unknown";
  const already = () => {
    const sentOn = lostOn.current ?? day;
    if (onAlready) onAlready(sentOn);
    else setError(C.erase.already(w.erase));
  };

  /**
   * Whether the photos are still those that were looked at; when not, what there is now is shown and has the focus. A person
   * who was erased, from here or by a colleague, reads as one who sent none, so the server is asked first: «nothing was
   * erased» is said only when it says so.
   */
  const samePhotos = async (): Promise<boolean> => {
    const list = await readPhotos();
    if (closed.current) return false;
    if (list && photos && typeof photos !== "string" && saidOf(list) === saidOf(photos))
      return true;
    const check = await askErased();
    if (closed.current) return false;
    if (check === "erased") {
      fate.current = { kind: "already" };
      already();
      return false;
    }
    if (check === "not-erased") {
      if (fate.current.kind === "unknown") fate.current = { kind: "refused", shown: true };
      if (list) setChanged(C.erase.photos.changed);
    } else if (lostOn.current !== null) {
      // An earlier send may have done it, also where the server, asked while it still ran, had said not yet.
      fate.current = { kind: "unknown" };
      setError(C.erase.unknown);
    } else if (list) setChanged(C.erase.photos.changedOnly);
    requestAnimationFrame(() => photosPart.current?.focus());
    return false;
  };

  const missing = () =>
    day === ""
      ? [{ field: dayId, message: C.erase.dateMissing }]
      : day > today
        ? [{ field: dayId, message: C.erase.dateAfterToday }]
        : [];

  const submit = async () => {
    // One send however fast the button is pressed: FormDialog sends nothing while `busy`.
    if (busy || pressed.current || !door.erase) return;
    const erase = door.erase;
    pressed.current = true;
    setBusy(true);
    setError(undefined);
    setChanged(undefined);
    // Without photos to read the send leaves at the press itself, as it always did.
    if (readSent && !(await samePhotos())) {
      pressed.current = false;
      setBusy(false);
      return;
    }
    const send = (async (): Promise<Sent> => {
      const result =
        step.typed === undefined
          ? await erase(row.id, seen.version, day)
          : await erase(row.id, seen.version, day, step.typed);
      if (result.kind !== "refused" || result.why !== "fault") return { result };
      return { result, check: await askErased() };
    })();
    sending.current = send;
    const sent = await send;
    sending.current = null;
    pressed.current = false;
    if (closed.current) return;
    fate.current = fateOf(sent, fate.current, true);
    const why = sent.result.kind === "refused" ? sent.result.why : null;
    if (why === "fault") lostOn.current ??= day;
    else if (why && saysNotErased(why)) lostOn.current = null;
    setBusy(false);
    // The server, asked, said the erase went through: as an erase whose answer could not be read (row 18e).
    const result: ContactErased =
      sent.check === "erased" ? { kind: "erased", unread: true } : sent.result;
    if (result.kind === "erased") {
      const rest = restOf(result, day);
      // Row 18e: an answer that could not be read leaves the grid to read who is due from the server.
      if (onMore && (rest.unread || rest.left.length > 0 || unfinishedAfter(step, rest))) {
        onMore(rest);
        return;
      }
      onErased(row.id);
      notifyResult({ message: C.erase.done(w.erase) });
      return;
    }
    if (result.why === "erased") {
      already();
      return;
    }
    if (result.why === "conflict" && "by" in result) {
      const { by, gone, latest, row: saved } = result;
      if (gone === "merged") setError(C.erase.gone.merged(by));
      else if (gone === "removed") {
        // One version on is the removal alone: the name and number shown are still the ones kept.
        const removalAlone = latest === seen.version + 1;
        if (removalAlone) setSeen({ ...seen, version: latest });
        setError(C.erase.gone[removalAlone ? "removed" : "editedThenRemoved"](by));
      } else if (saved) {
        setSeen(saved);
        setError(C.erase.changed(by));
      } else setError(C.erase.unread(by));
    } else if (result.why === "not-erased") setError(C.erase.notErased(w.erase));
    else if (result.why === "forbidden") {
      setRefused(true);
      setError(FRAME_COPY.refusedAction);
    }
    // Before the reasons that begin with «Chưa xoá được»: nobody knows that while an earlier send is not known.
    else if (fate.current.kind === "unknown") setError(C.erase.unknown);
    else if (result.why === "offline") setError(C.erase.offline);
    else if (result.why === "expired") setError(C.erase.expired);
    else setError(C.erase.failed);
  };

  // How many numbers, as the grid says it: a contact merged into this one meanwhile shows here and nowhere else.
  const numbers = [
    maskedPhone(seen.phoneTail),
    ...(seen.phoneCount > 1 ? [C.morePhones(seen.phoneCount - 1)] : []),
  ].join(" ");

  return (
    <FormDialog
      box="answer"
      title={C.erase.title(w.erase)}
      description={[
        ...(!step.follows
          ? []
          : row.inUse
            ? [C.erase.stillAt(seen.fullName)]
            : [C.erase.sameNumber(1 + step.waiting.filter((r) => !r.inUse).length, step.more)]),
        C.erase.what(seen.fullName, numbers),
      ].join(" ")}
      submitLabel={w.erase}
      busyLabel={C.erase.busy}
      busy={busy}
      open
      onOpenChange={(open) => {
        if (open) return;
        closed.current = true;
        const before = fate.current;
        const settled = sending.current;
        onClose(settled ? settled.then((sent) => fateOf(sent, before, false)) : before);
      }}
      onSubmit={() => void submit()}
      formError={error}
      refused={refused}
      slot="contact-erase"
      focusCancel
      // The list is part of what is asked: the pause begins again when it comes, and when another one does.
      irreversible={`${seen.id}:${seen.version}:${reading || unread ? "" : saidOf(photos)}`}
      missing={missing}
      hideSubmit={reading && !busy ? "room" : unread}
    >
      <ErasePhotos
        ref={photosPart}
        photos={photos}
        changed={changed}
        onRetry={() => {
          photosPart.current?.focus();
          readAgain();
        }}
      />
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
          // Locked, not disabled, while it is being sent: a disabled field would lose the focus.
          readOnly={busy}
          onChange={(e) => setDay(e.target.value)}
        />
        <FieldMissing field={dayId} />
      </RecordField>
    </FormDialog>
  );
}
