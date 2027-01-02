"use client";

import {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
  type CSSProperties,
  type FormEvent,
  type ReactElement,
  type ReactNode,
} from "react";

import { FRAME_COPY } from "@/components/templates/frame-copy";
import { Button } from "@/components/ui/button";

import { useAwayFromPress, type PressPlace } from "./away-from-press";
import { CornerClose } from "./corner-close";
import { useOwnPress } from "./own-press";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

// Whether a part of the screen sits inside an open dialog (row 3g). A FormDialog opened from there is nested, and a
// nested Base UI dialog draws no backdrop of its own, so what is behind stays bright and seems clickable (the
// full-screen record on a phone). The record panel marks its body; FormDialog then asks its backdrop to render anyway.
const InDialogContext = createContext(false);

/** What is still missing for a send: the id of the field it belongs to (none: the form as a whole) and the sentence. */
export type Missing = { field?: string; message: string };

// What the last press of submit found missing, for the fields to show under themselves (ledger row
// submit-not-disabled: the submit button stays pressable and the screen says what is missing, under the place).
const MissingContext = createContext<readonly Missing[]>([]);

/** The sentence of what is missing for this field after a press of submit, or undefined. */
export function useFieldMissing(field: string): string | undefined {
  return useContext(MissingContext).find((m) => m.field === field)?.message;
}

/** Shows, under a field, what the last press of submit found missing in it. */
export function FieldMissing({ field }: { field: string }) {
  const message = useFieldMissing(field);
  return message ? (
    <p
      role="alert"
      id={`${field}-missing`}
      data-slot="field-missing"
      className="text-sm text-destructive"
    >
      {message}
    </p>
  ) : null;
}

/** Marks its children as inside an open dialog (the record panel's body). */
export function InDialog({ value, children }: { value: boolean; children: ReactNode }) {
  return <InDialogContext.Provider value={value}>{children}</InDialogContext.Provider>;
}
export function useInDialog(): boolean {
  return useContext(InDialogContext);
}

/**
 * How a box answers, read from the source by tests/hop-hoi/canh.test.ts (row hop-hoi-mot-cach-tra-loi). `typed`: left while
 * it saves, its words go to the screen (`onLeft`, way-back.ts). `answer`: nothing is typed, and its button waits until it
 * can have been read (`irreversible`). `exempt`: neither, and why.
 */
export type HowABoxAnswers = "typed" | "answer" | { exempt: string };

/**
 * The two buttons of a dialog in one row on a phone too, each half of it; on a wide screen as in every dialog. Where half is too
 * narrow the first gives way, down to its words; only then do the words of the second break over lines.
 */
function SideBySide({ first, second }: { first: ReactNode; second: ReactNode }) {
  return (
    <div className="flex gap-2">
      <div className="flex shrink-99 grow basis-36 flex-col sm:grow-0 sm:basis-auto">{first}</div>
      <div className="flex min-w-0 grow basis-36 flex-col *:h-auto *:min-h-8 *:whitespace-normal empty:hidden sm:grow-0 sm:basis-auto">
        {second}
      </div>
    </div>
  );
}

/**
 * A short form in a dialog (row 9, the one way a screen asks for a few fields): title, one sentence of what happens,
 * the fields, «Thôi» and the submit button. Enter submits, Esc closes and focus returns to the button that opened
 * it. The submit button is disabled only while `busy` (it then says `busyLabel`): pressed while `missing` returns
 * something, it sends nothing, each sentence shows under its field (`FieldMissing`) or above the buttons, and focus
 * goes to the first missing field (ledger row submit-not-disabled). After a failed send (`formError`) it says
 * «Thử lại» and every field keeps what was typed. After a refusal (`refused`, the server said 403) there is nothing to
 * try again: the submit button goes and only «Thôi» stays (row 9e). Screens pass their fields and their own sentences.
 */
export function FormDialog({
  trigger,
  title,
  description,
  submitLabel,
  busyLabel,
  busy,
  open,
  onOpenChange,
  onSubmit,
  formError,
  refused = false,
  slot,
  badge,
  missing,
  focusSubmit = false,
  focusCancel = false,
  askBeforeDiscard = true,
  resumed = false,
  irreversible,
  closeLabel = FRAME_COPY.confirm.cancel,
  hideSubmit = false,
  sideBySide = false,
  awayFrom,
  children,
}: {
  /** How it keeps what is typed and how it takes an answer; every use in the product says it (`HowABoxAnswers`). */
  box?: HowABoxAnswers;
  /**
   * The button that opens the dialog (e.g. `<Button />`) and its label. Absent when something else opens it through
   * `open` (an item of a «…» menu, row 2c); focus then goes back to what had it before the dialog opened.
   */
  trigger?: { render: ReactElement; label: ReactNode };
  title: string;
  description: string;
  submitLabel: string;
  busyLabel: string;
  busy: boolean;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: () => void;
  formError?: string | undefined;
  /** The server refused the action (403): `formError` holds the refusal sentence and the form cannot be sent again. */
  refused?: boolean;
  /** data-slot of the dialog, for tests and the proof screenshots. */
  slot?: string;
  /** A short tag beside the title, as in the ReUI block dialog-2 (row 9c); absent by default. */
  badge?: ReactNode;
  /**
   * What is still missing for a send, read when submit is pressed and again on each render after that press (a paste
   * preview with every change unticked, a required field left empty). Empty or absent: the press sends.
   */
  missing?: () => readonly Missing[];
  /** Focus starts on the submit button instead of the first field (a paste preview: the fields are its tick boxes). */
  focusSubmit?: boolean;
  /**
   * Focus starts on «Thôi» instead of the first field: a dialog whose send cannot be undone (row 18b, erasing a
   * person's name and numbers), so Enter on opening sends nothing. Wins over `focusSubmit`.
   */
  focusCancel?: boolean;
  /**
   * Closing with input that differs from when the dialog opened asks whether to discard the changes first (ledger row
   * leave-unsaved-asks). False where nothing is typed (a paste preview: its fields are tick boxes of one paste). After a
   * refusal it does not ask: what was typed can no longer be sent, so there is nothing to keep (row 9e).
   */
  askBeforeDiscard?: boolean;
  /**
   * The box came back with words an earlier one could not save (way-back.ts): it opens on them, and they are unsaved all
   * the same, so leaving asks though nothing was typed since (row hop-hoi-mot-cach-tra-loi).
   */
  resumed?: boolean;
  /**
   * For a send that cannot be taken back and is ready as the dialog opens: what it is about, as a key. The submit button
   * takes no press that comes too soon for anyone to have read the dialog, such as the second one of a double click; the
   * pause begins again when the key changes (row NQ-B). Absent, the button takes every press.
   */
  irreversible?: string | undefined;
  /** The words of the button that closes it, where the work is done and «Thôi» would say it was not (a paste's result). */
  closeLabel?: string;
  /**
   * There is nothing to send now: the submit button goes and only the closing button stays. Enter in a field then sends
   * nothing and asks for nothing missing, though a browser still submits a form of one field without that button.
   * `"room"`: it comes by itself in a moment, so its room is kept, empty, and the closing button does not move when it does: a
   * press meant for that one never lands on this one (row ZL-7).
   */
  hideSubmit?: boolean | "room";
  /**
   * On a phone too the two buttons stand side by side, the one that sends on the right. For a send that cannot be taken back, in a
   * dialog whose opener stands on the left there: a second tap where the opener was, however late, meets the button that closes.
   * One above the other they reach across the screen, and the height of the window says which is under the finger (row ZL-3).
   */
  sideBySide?: boolean;
  /**
   * Where the press that opened it was, for a send that cannot be taken back and is ready as the dialog opens: the dialog moves up
   * or down just enough for its submit button not to be there, however late the same place is pressed again
   * (away-from-press.ts). Absent, as when a key opened it, the dialog stands in the middle.
   */
  awayFrom?: PressPlace | undefined;
  children: ReactNode;
}) {
  const submitRef = useRef<HTMLButtonElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  // Opened from inside another dialog (the full-screen record on a phone), this dialog is nested and would draw no
  // backdrop: draw it, so what is behind dims and takes no click, as everywhere else (row 3g).
  const nested = useContext(InDialogContext);
  // Missing input shows only after a press of submit (ledger row errors-after-input), until the dialog closes.
  const [pressed, setPressed] = useState(false);
  const shown = pressed && missing ? missing() : [];
  // What the fields held when the dialog opened, read from the form itself so every screen gets the rule at once.
  const opened = useRef<string | null>(null);
  const formRef = useRef<HTMLFormElement | null>(null);
  const [asking, setAsking] = useState(false);
  // The press that brought a question up is not its answer.
  const leaving = useOwnPress(asking);
  const sending = useOwnPress(open && irreversible);
  const unread = irreversible === undefined ? undefined : sending.guard;
  // Closed by its screen while the question was up: the next opening does not begin with that question.
  if (!open && asking) setAsking(false);
  // The dialog stands in the middle of the screen: an error sentence that goes when «Thử lại» is pressed would draw it
  // smaller and bring «Thôi» under the finger. Its room stays until the dialog closes (row NQ-B).
  const [errorRoom, setErrorRoom] = useState(0);
  if (!open && errorRoom > 0) setErrorRoom(0);
  const room = { "--error-room": `${errorRoom}px` } as CSSProperties;
  const measureError = useCallback((el: HTMLElement | null) => {
    if (el) setErrorRoom((kept) => Math.max(kept, el.offsetHeight));
  }, []);
  const lastField = useRef<HTMLElement | null>(null);
  const clear = useAwayFromPress(awayFrom, submitRef);
  const watchForm = useCallback((form: HTMLFormElement | null) => {
    formRef.current = form;
    opened.current = form ? formState(form) : null;
  }, []);
  const changed = () =>
    resumed ||
    (formRef.current !== null &&
      opened.current !== null &&
      formState(formRef.current) !== opened.current);
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy || refused || hideSubmit) return;
    const now = missing?.() ?? [];
    if (now.length === 0) {
      onSubmit();
      return;
    }
    setPressed(true);
    const first = now.find((m) => m.field)?.field;
    const target = first
      ? e.currentTarget.querySelector<HTMLElement>(`#${CSS.escape(first)}`)
      : null;
    (target ?? submitRef.current)?.focus();
  }
  function changeOpen(next: boolean) {
    if (!next && askBeforeDiscard && !busy && !refused && changed()) {
      const active = document.activeElement;
      lastField.current =
        active instanceof HTMLElement && formRef.current?.contains(active) ? active : null;
      setAsking(true);
      return;
    }
    if (!next) setPressed(false);
    onOpenChange(next);
  }
  function stay() {
    setAsking(false);
    const back =
      lastField.current ??
      formRef.current?.querySelector<HTMLElement>("input, textarea, [role=combobox]");
    requestAnimationFrame(() => back?.focus());
  }
  function discard() {
    setAsking(false);
    setPressed(false);
    onOpenChange(false);
  }
  const close = (
    <DialogClose ref={cancelRef} render={<Button type="button" variant="outline" />}>
      {closeLabel}
    </DialogClose>
  );
  const send = (
    <>
      {!refused && hideSubmit === "room" ? (
        <div aria-hidden className="invisible flex flex-col">
          <Button type="button">{submitLabel}</Button>
        </div>
      ) : null}
      {refused || hideSubmit ? null : (
        <Button {...unread} ref={submitRef} type="submit" disabled={busy}>
          {busy ? busyLabel : formError ? FRAME_COPY.retry : submitLabel}
        </Button>
      )}
    </>
  );
  return (
    <Dialog open={open} onOpenChange={changeOpen}>
      {trigger ? <DialogTrigger render={trigger.render}>{trigger.label}</DialogTrigger> : null}
      {nested ? (
        <DialogPortal>
          <DialogOverlay forceRender data-slot="form-dialog-backdrop" />
        </DialogPortal>
      ) : null}
      <DialogContent
        showCloseButton={false}
        data-slot={slot ?? "form-dialog"}
        {...(awayFrom
          ? { ref: clear.watch, className: "mt-(--clear-of-press)", style: clear.shift }
          : {})}
        {...(focusCancel
          ? { initialFocus: cancelRef }
          : focusSubmit
            ? { initialFocus: submitRef }
            : {})}
      >
        <form ref={watchForm} onSubmit={submit} noValidate className="flex flex-col gap-4">
          {/* The × (CornerClose) stands over this corner: the heading ends before it, however its words break. */}
          <div className="pe-6">
            <DialogHeader>
              {badge ? (
                <div className="flex flex-wrap items-center gap-2">
                  <DialogTitle>{title}</DialogTitle>
                  {badge}
                </div>
              ) : (
                <DialogTitle>{title}</DialogTitle>
              )}
              <DialogDescription>{description}</DialogDescription>
            </DialogHeader>
          </div>
          <MissingContext.Provider value={shown}>{children}</MissingContext.Provider>
          {shown
            .filter((m) => !m.field)
            .map((m) => (
              <p
                key={m.message}
                role="alert"
                data-slot="form-missing"
                className="text-sm text-destructive"
              >
                {m.message}
              </p>
            ))}
          {formError ? (
            <p
              key={formError}
              ref={measureError}
              role="alert"
              data-slot="form-error"
              className="min-h-(--error-room) text-sm text-destructive"
              style={room}
            >
              {formError}
            </p>
          ) : errorRoom > 0 ? (
            <div
              aria-hidden
              data-slot="form-error-room"
              className="min-h-(--error-room)"
              style={room}
            />
          ) : null}
          <DialogFooter>
            {sideBySide ? (
              <SideBySide first={close} second={send} />
            ) : (
              <>
                {close}
                {send}
              </>
            )}
          </DialogFooter>
        </form>
        <CornerClose of="dialog" />
        <Dialog open={asking} onOpenChange={(next) => (next ? undefined : stay())}>
          {/* Nested in the form's own dialog, so it draws its backdrop itself, as above: without one a press beside the
              question lands on the form under it, on a button that sends (row NQ-B). */}
          <DialogPortal>
            <DialogOverlay forceRender data-slot="form-leave-backdrop" />
          </DialogPortal>
          <DialogContent showCloseButton={false} role="alertdialog" data-slot="discard-changes">
            <DialogHeader>
              <DialogTitle>{FRAME_COPY.discard.title}</DialogTitle>
              <DialogDescription>{FRAME_COPY.discard.why}</DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button type="button" variant="destructive" onClick={discard} {...leaving.guard}>
                {FRAME_COPY.discard.discard}
              </Button>
              <Button type="button" autoFocus onClick={stay}>
                {FRAME_COPY.discard.stay}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </DialogContent>
    </Dialog>
  );
}

/** What a form's fields hold now: text and tick boxes, and the words a select shows (its trigger is a combobox). */
function formState(form: HTMLFormElement): string {
  const parts: string[] = [];
  form.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>("input, textarea").forEach((el) => {
    if (el instanceof HTMLInputElement && (el.type === "checkbox" || el.type === "radio"))
      parts.push(String(el.checked));
    else if (!(el instanceof HTMLInputElement && el.type === "file")) parts.push(el.value);
  });
  form.querySelectorAll("[role=combobox], [role=switch], [role=checkbox]").forEach((el) => {
    parts.push(el.getAttribute("aria-checked") ?? el.textContent ?? "");
  });
  return JSON.stringify(parts);
}
