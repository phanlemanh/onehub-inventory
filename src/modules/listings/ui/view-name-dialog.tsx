"use client";

import { useRouter } from "next/navigation";
import { useId, useState, type ReactElement, type ReactNode } from "react";

import { FormDialog } from "@/components/candidate/form-dialog";
import { useOpenings, useSends } from "@/components/candidate/late-answer";
import type { WayBackProps } from "@/components/candidate/way-back";
import { FRAME_COPY } from "@/components/templates/frame-copy";
import { notifyResult } from "@/components/templates/notify";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

import { SAVED_VIEW_NAME_MAX, checkViewName, normalizeViewName } from "../saved-view";
import type { SaveOutcome } from "./saved-view-api";
import type { SavedViewCopy } from "./saved-view-copy";

/** What the box writes: the one name of its view. */
const NAME = "name";

/**
 * The dialog that names a saved view (save, save as new, rename): one field checked by the same rule as the server,
 * the error under the field; a failed send keeps the typed name and offers «Thử lại»; a 403 shows the «not allowed»
 * sentence of row 9e and refreshes the page when it closes.
 */
export function ViewNameDialog({
  open,
  onOpenChange,
  trigger,
  title,
  description,
  initialName = "",
  submitLabel,
  taken,
  send,
  onDone,
  copy: COPY,
  start,
  onLeft,
}: WayBackProps<{ name: string }> & {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  trigger?: { render: ReactElement; label: ReactNode };
  title: string;
  description: string;
  initialName?: string;
  /** The commit's words; «Lưu» when the dialog does not name what it saves. */
  submitLabel?: string;
  /** Names of the person's other views of this screen. */
  taken: readonly string[];
  send: (name: string) => Promise<SaveOutcome>;
  /** `still`: whether the box that sent is the one open; left meanwhile, the person is doing something else by now. */
  onDone: (outcome: Extract<SaveOutcome, { ok: true }>, still: boolean) => void;
  copy: SavedViewCopy;
}) {
  const id = useId();
  const router = useRouter();
  // A rename opened again before the last one is saved starts from that name and is sent after it (row NQ-B); a new view
  // starts empty, and one new view does not wait for another.
  const openings = useOpenings();
  const sends = useSends<string, SaveOutcome>(initialName, { saved: (outcome) => outcome.ok });
  // Null while nothing is typed: the box follows the name the view has, or the one on its way to it.
  const [typed, setName] = useState<string | null>(start?.draft.name ?? null);
  const name = typed ?? (initialName === "" ? "" : (sends.of(NAME) ?? initialName));
  const [nameError, setNameError] = useState<string | undefined>(start?.errors[NAME]);
  const [formError, setFormError] = useState<string | undefined>(start?.errors["form"]);
  const [busy, setBusy] = useState(false);
  const [refused, setRefused] = useState(false);

  function reset() {
    openings.turn();
    setName(null);
    setNameError(undefined);
    setFormError(undefined);
    setBusy(false);
  }

  async function submit() {
    const problem = checkViewName(name, taken);
    if (problem) {
      setNameError(COPY.nameErrors[problem]);
      return;
    }
    setNameError(undefined);
    setFormError(undefined);
    setBusy(true);
    const still = openings.sent();
    const next = normalizeViewName(name);
    const outcome = await (initialName === ""
      ? send(next)
      : sends.send(NAME, next, () => send(next)));
    if (still()) setBusy(false);
    if (outcome.ok) {
      const here = still();
      if (here) {
        onOpenChange(false);
        reset();
      }
      onDone(outcome, here);
      return;
    }
    if (!still()) {
      // The box was left: said by its name, never in the box open now.
      const { error } = outcome;
      const ofName =
        error === "refused" || error === "gone" || error === "failed"
          ? null
          : COPY.nameErrors[error];
      const why = error === "refused" ? FRAME_COPY.refusedAction : (ofName ?? COPY.failedLater);
      const message = `${next}: ${why}`;
      if (!onLeft || error === "refused" || error === "gone" || outcome.over)
        notifyResult({ message });
      else
        onLeft({
          name: next,
          message,
          draft: { name },
          errors: ofName ? { [NAME]: ofName } : { form: COPY.failed },
        });
      return;
    }
    if (outcome.error === "refused") {
      setRefused(true);
      setFormError(FRAME_COPY.refusedAction);
    } else if (outcome.error === "gone" || outcome.error === "failed") setFormError(COPY.failed);
    else setNameError(COPY.nameErrors[outcome.error]);
  }

  return (
    <FormDialog
      box="typed"
      slot="view-name-dialog"
      resumed={start !== undefined}
      trigger={trigger}
      title={title}
      description={description}
      submitLabel={submitLabel ?? COPY.submit}
      busyLabel={COPY.busy}
      busy={busy}
      open={open}
      onOpenChange={(next) => {
        onOpenChange(next);
        if (next) return;
        reset();
        if (refused) {
          setRefused(false);
          router.refresh();
        }
      }}
      onSubmit={() => void submit()}
      formError={formError}
      refused={refused}
    >
      <Field data-invalid={nameError ? true : undefined}>
        <FieldLabel htmlFor={`${id}-name`}>{COPY.nameLabel}</FieldLabel>
        <Input
          id={`${id}-name`}
          autoComplete="off"
          value={name}
          readOnly={busy}
          maxLength={SAVED_VIEW_NAME_MAX + 10}
          aria-invalid={nameError ? true : undefined}
          aria-describedby={nameError ? `${id}-error` : undefined}
          onChange={(e) => {
            setName(e.target.value);
            if (nameError) setNameError(undefined);
          }}
        />
        {nameError ? <FieldError id={`${id}-error`}>{nameError}</FieldError> : null}
      </Field>
    </FormDialog>
  );
}
