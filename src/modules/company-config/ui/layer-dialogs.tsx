"use client";

import { useRouter } from "next/navigation";
import { useId, useState, type ReactNode } from "react";

import { FormDialog, type HowABoxAnswers } from "@/components/candidate/form-dialog";
import { useOpenings, useSends, type Sends } from "@/components/candidate/late-answer";
import { canSendAgain, type WayBackProps } from "@/components/candidate/way-back";
import { FRAME_COPY } from "@/components/templates/frame-copy";
import { notifyResult } from "@/components/templates/notify";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { ConceptCode } from "@/generated/labels";

import { label } from "../index";
import { FIELD_KINDS, type FieldKind } from "../rules";
import type { CompanyLayer, LayerProblem } from "../layer-types";

import { ConflictNote } from "./conflict-note";
import { CONFLICT_COPY, LAYER_COPY as C, PROBLEM_COPY, optionsTaken } from "./copy";

/** The company layer's write path: the one API of the module (/api/v1 is the only write path). */
export const LAYER_API = "/api/v1/company-layer";

type Errors = Record<string, string>;

/** What a person edits of a custom field: its name and, for a single choice, its options in their order. */
interface FieldNow {
  name: string;
  options: readonly string[];
}

/**
 * What a send gave back: done, a refusal under a field or the form, the 403 «not allowed», the field as someone else
 * just saved it, or a failure. `over`: the same words sent again would be refused again (`canSendAgain`).
 */
export type Sent =
  | { ok: true; id: string }
  | { ok: false; errors: Errors; refused?: boolean; changed?: FieldNow; over?: boolean };

/** Sends one write and turns its answer into what the form shows; never throws. */
export async function send(path: string, method: "POST" | "PATCH", body?: unknown): Promise<Sent> {
  try {
    const res = await fetch(`${LAYER_API}/${path}`, {
      method,
      headers: { "content-type": "application/json" },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
    if (res.ok) return { ok: true, id: ((await res.json()) as { id: string }).id };
    if (res.status === 403)
      return { ok: false, errors: { form: FRAME_COPY.refusedAction }, refused: true };
    const { error: code, field } = (await res.json().catch(() => ({}))) as {
      error?: LayerProblem;
      field?: FieldNow;
    };
    if (code === "options-changed" && field) return { ok: false, errors: {}, changed: field };
    const known = code ? PROBLEM_COPY[code] : undefined;
    return {
      ok: false,
      errors: { [known?.at ?? "form"]: known?.text ?? C.failed },
      ...(canSendAgain(res.status) ? {} : { over: true }),
    };
  } catch {
    return { ok: false, errors: { form: C.failed } };
  }
}

/**
 * The edits of the layer's rows sent and not on the screen yet, by `layerKey`: what an edit sent stands for the row until
 * the layer is read again after it. One record for the dialogs of the row menu and for the cells: both write the same
 * rows. The rows have no version: the screen drops every read that began before its last save (its effect's `alive`).
 */
export type LayerSends = Sends<Record<string, unknown>, Sent>;
export const layerKey = (part: string, id: string) => `${part}:${id}`;
export function useLayerSends(layer: CompanyLayer | null, reread?: () => void): LayerSends {
  return useSends<Record<string, unknown>, Sent>(layer, {
    saved: (answer) => answer.ok,
    // A cell sends one field of what its dialog sends whole.
    merge: (under, over) => ({ ...under, ...over }),
    failed: (answer) => {
      // No plain answer came (the line was cut, or the server fell over): the write may have landed.
      if (!answer.ok && answer.errors["form"] === C.failed) reread?.();
    },
  });
}
/** What was refused after its box was left: said by the row's own name, never in the box open now. */
export const refusedLater = (name: string, errors: Errors): string => {
  const why = Object.values(errors)[0] ?? C.failed;
  return `${name}: ${why === C.failed ? C.failedLater : why}`;
};

/** Asks the server whether the layer still has a row; null when it does not answer. */
export const layerHas =
  (has: (layer: CompanyLayer) => boolean) => async (): Promise<boolean | null> => {
    const res = await fetch(LAYER_API, { cache: "no-store" });
    return res.ok ? has((await res.json()) as CompanyLayer) : null;
  };

/** The store's select in the form: the five kinds, the concepts, the fields and their values, the projects. */
export function Choice({
  id,
  value,
  onChange,
  options,
  disabled,
  readOnly,
  invalid,
}: {
  id: string;
  value: string;
  onChange: (v: string) => void;
  options: readonly { value: string; text: string }[];
  disabled?: boolean;
  /** While the form is sent: what is chosen after that was not sent. */
  readOnly?: boolean;
  invalid?: boolean;
}) {
  return (
    <Select
      items={options.map((o) => ({ value: o.value, label: o.text }))}
      value={value || null}
      disabled={disabled ?? false}
      readOnly={readOnly ?? false}
      onValueChange={(v) => onChange(typeof v === "string" ? v : "")}
    >
      <SelectTrigger id={id} aria-invalid={invalid || undefined}>
        <SelectValue placeholder={C.pick} />
      </SelectTrigger>
      <SelectContent>
        {options.map((o) => (
          <SelectItem key={o.value} value={o.value}>
            {o.text}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

/** One field of a layer form: label, control, and the refusal that belongs to it under it. */
export function Row({
  id,
  text,
  error,
  hint,
  children,
}: {
  id: string;
  text: string;
  error?: string | undefined;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <Field data-invalid={error ? true : undefined} data-field={id.split("-").at(-1)}>
      <FieldLabel htmlFor={id}>{text}</FieldLabel>
      {children}
      {hint ? <FieldDescription>{hint}</FieldDescription> : null}
      {error ? <FieldError>{error}</FieldError> : null}
    </Field>
  );
}

/**
 * The frame every layer form shares: FormDialog, its busy and refused states, and a reload of the frame after a 403
 * so the buttons follow the permission table again (row 9e).
 */
export function LayerForm({
  slot,
  trigger,
  open,
  setOpen,
  title,
  description,
  submitLabel,
  busyLabel,
  errors,
  busy,
  refused,
  onSubmit,
  onClosed,
  irreversible,
  resumed,
  box,
  children,
}: {
  box: HowABoxAnswers;
  slot: string;
  trigger?: string;
  open: boolean;
  setOpen: (open: boolean) => void;
  title: string;
  description: string;
  submitLabel: string;
  busyLabel: string;
  errors: Errors;
  busy: boolean;
  refused: boolean;
  onSubmit: () => void;
  onClosed: () => void;
  /** A form that only asks: what it is about (FormDialog, `irreversible`). */
  irreversible?: string;
  /** Opened again with words that were not saved (FormDialog, `resumed`). */
  resumed?: boolean;
  children: ReactNode;
}) {
  const router = useRouter();
  return (
    <FormDialog
      box={box}
      slot={slot}
      {...(trigger ? { trigger: { render: <Button size="sm" />, label: trigger } } : {})}
      title={title}
      description={description}
      submitLabel={submitLabel}
      busyLabel={busyLabel}
      busy={busy}
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) {
          onClosed();
          if (refused) router.refresh();
        }
      }}
      onSubmit={onSubmit}
      formError={errors["form"]}
      refused={refused}
      irreversible={irreversible}
      resumed={resumed ?? false}
    >
      {children}
    </FormDialog>
  );
}

/**
 * State and send of one form: errors, busy, refused; `submit` closes the dialog on success. A dialog left while it saves
 * and opened again is another opening: the answer is told by `name`, and closes and marks only the one that sent it. What
 * was not saved then goes to the screen (`onLeft`), with whether its row is still there to be saved again.
 */
function useForm<D>(
  setOpen: (open: boolean) => void,
  onDone: (id: string) => void,
  way: WayBackProps<D> & {
    /** The row it edits: its name before the edit, and whether the layer still has it. */
    row?: { name: string; there: () => Promise<boolean | null> } | undefined;
  },
  /** Someone else saved first; `here` when the form that sent is still the one open. */
  onChanged?: (now: FieldNow, here: boolean) => void,
) {
  const [errors, setErrors] = useState<Errors>(way.start?.errors ?? {});
  const [busy, setBusy] = useState(false);
  const [refused, setRefused] = useState(false);
  const openings = useOpenings();
  return {
    errors,
    busy,
    refused,
    setErrors,
    reset: () => {
      openings.turn();
      setBusy(false);
      setErrors({});
      setRefused(false);
    },
    /** `keep`: what the box holds as it is sent, with what the answer says someone else saved. */
    submit: async (name: string, keep: (changed?: FieldNow) => D, go: () => Promise<Sent>) => {
      setBusy(true);
      const still = openings.sent();
      const r = await go();
      if (still()) setBusy(false);
      if (r.ok) {
        if (still()) {
          setErrors({});
          setOpen(false);
        }
        onDone(r.id);
        return;
      }
      if (r.changed) onChanged?.(r.changed, still());
      if (!still()) {
        const message = r.changed ? optionsTaken(r.changed.name) : refusedLater(name, r.errors);
        if (!way.onLeft || r.refused || r.over) notifyResult({ message });
        else
          way.onLeft({
            name: way.row?.name ?? name,
            message,
            draft: keep(r.changed),
            errors: r.errors,
            ...(way.row ? { there: way.row.there } : {}),
          });
        return;
      }
      setErrors(r.errors);
      if (r.refused) setRefused(true);
    },
  };
}

/**
 * The edit of one row of the layer: what was last sent about it, part by part, and a send that waits its turn behind it.
 * A box starts from that and holds only what is typed in it, so one nobody typed in follows the row.
 */
function useEdit(part: string, id: string | undefined, given: LayerSends | undefined) {
  // Drawn outside the layer's screen (tests), a dialog keeps its own record.
  const own = useLayerSends(null);
  const sends = given ?? own;
  const key = layerKey(part, id ?? "");
  return {
    sent: <T,>(name: string) =>
      id === undefined ? undefined : (sends.of(key)?.[name] as T | undefined),
    /** The last save the layer was read again after, when typing begins: it no longer says what is kept. */
    past: () => {
      const last = sends.saved(key);
      return last?.read ? last.answer : undefined;
    },
    /** The same of the last save that went through, unless it is `past`. Read when asked. */
    saved: <T,>(name: string, past: Sent | undefined) => {
      const last = sends.saved(key);
      return last && last.answer !== past ? (last.value[name] as T | undefined) : undefined;
    },
    /** `value` is what the row holds after it; `body` what is sent for that, when it is not the whole of it. */
    send: (path: string, value: Record<string, unknown>, body = () => value) =>
      sends.send(key, value, () => send(path, "PATCH", body())),
  };
}

const kindOptions = FIELD_KINDS.map((k) => ({ value: k, text: C.kinds[k] }));
const optionLines = (text: string) =>
  text
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

interface LabelRow {
  id: string;
  concept: string;
  label: string;
}
/** What a box of the layer held when its save left it; `editing` is the row it was about. */
export interface LabelDraft {
  editing?: LabelRow | undefined;
  concept: string;
  words: string;
}

/** Adding a label, and editing one: the concept (fixed once made) and the company's words for it. */
export function LabelDialog({
  concepts,
  editing,
  sends,
  open,
  setOpen,
  onDone,
  start,
  onLeft,
}: WayBackProps<LabelDraft> & {
  concepts: readonly string[];
  editing?: LabelRow | undefined;
  sends?: LayerSends;
  open?: boolean;
  setOpen?: (open: boolean) => void;
  onDone: (message: string) => void;
}) {
  const id = useId();
  const [own, setOwn] = useState(false);
  const isOpen = open ?? own;
  const set = setOpen ?? setOwn;
  const [concept, setConcept] = useState(start?.draft.concept ?? editing?.concept ?? "");
  const edit = useEdit("labels", editing?.id, sends);
  const [typed, setWords] = useState<string | null>(start?.draft.words ?? null);
  const words = typed ?? edit.sent<string>("label") ?? editing?.label ?? "";
  const f = useForm<LabelDraft>(
    set,
    () => onDone(editing ? C.saved(words.trim()) : C.added(words.trim())),
    {
      start,
      onLeft,
      row: editing && {
        name: editing.label,
        there: layerHas((layer) => layer.labels.some((x) => x.id === editing.id)),
      },
    },
  );
  const title = editing
    ? `${label("Edit")} ${label("CompanyLabel").toLocaleLowerCase("vi")}`
    : label("AddCompanyLabel");
  return (
    <LayerForm
      box="typed"
      slot="label-dialog"
      {...(editing || start ? {} : { trigger: label("AddCompanyLabel") })}
      resumed={start !== undefined}
      open={isOpen}
      setOpen={set}
      title={title}
      description={C.labelWhy(label("Inventory"))}
      // The opener adds, the commit saves: their first words differ (Gate 1 Hỏi-3, ledger row button-verbs-by-task).
      submitLabel={label("SaveCompanyLabel")}
      busyLabel={C.saving}
      errors={f.errors}
      busy={f.busy}
      refused={f.refused}
      onClosed={() => {
        f.reset();
        if (!editing) {
          setConcept("");
          setWords("");
        }
      }}
      onSubmit={() =>
        void f.submit(
          words.trim(),
          () => ({ editing, concept, words }),
          () =>
            editing
              ? edit.send(`labels/${editing.id}`, { label: words })
              : send("labels", "POST", { concept, label: words }),
        )
      }
    >
      <Row id={`${id}-concept`} text={C.conceptLabel} error={f.errors["concept"]}>
        <Choice
          id={`${id}-concept`}
          value={concept}
          readOnly={f.busy}
          onChange={setConcept}
          disabled={editing !== undefined}
          invalid={Boolean(f.errors["concept"])}
          options={concepts.map((c) => ({ value: c, text: label(c as ConceptCode) }))}
        />
      </Row>
      <Row id={`${id}-words`} text={C.wordsLabel} error={f.errors["words"]}>
        <Input
          id={`${id}-words`}
          value={words}
          readOnly={f.busy}
          aria-invalid={f.errors["words"] ? true : undefined}
          onChange={(e) => setWords(e.target.value)}
        />
      </Row>
    </LayerForm>
  );
}

const sameLines = (a: readonly string[], b: readonly string[]) =>
  a.length === b.length && a.every((v, i) => v === b[i]);

/**
 * What is typed in a box, and what it started from: what the box showed then, what was kept then, and the save that was
 * over by then (`past` of the edit).
 */
interface Typed<T> {
  text: string;
  shown: T;
  kept: T;
  past?: Sent | undefined;
}

/**
 * What the edit of a field sends: only what the person changed. New options go with the list they were made from, which
 * the server compares; a name left alone never brings an old name back.
 */
export function fieldEditRequest(
  seen: FieldNow,
  draft: FieldNow,
): { name?: string; options?: string[]; seenOptions?: string[] } {
  return {
    ...(draft.name === seen.name ? {} : { name: draft.name }),
    ...(sameLines(draft.options, seen.options)
      ? {}
      : { options: [...draft.options], seenOptions: [...seen.options] }),
  };
}

interface FieldRow {
  code: string;
  name: string;
  kind: FieldKind;
  options: readonly string[];
}
/** `name` and `options` keep what each began from, so a save sent again still says which list it was made over. */
export interface FieldDraft {
  editing?: FieldRow | undefined;
  kind: string;
  name: Typed<string> | null;
  options: Typed<readonly string[]> | null;
  /** The field as someone else saved it first: the box asks whose stays. */
  changed?: FieldNow | undefined;
}

/**
 * Adding a custom field, and editing one: name, kind (locked when editing), options for «Chọn một». The edit remembers
 * the field as it was when the typing began; a reload of the list behind it does not change that.
 */
export function FieldDialog({
  editing,
  sends,
  open,
  setOpen,
  onDone,
  onStale,
  start,
  onLeft,
}: WayBackProps<FieldDraft> & {
  editing?: FieldRow | undefined;
  sends?: LayerSends;
  open?: boolean;
  setOpen?: (open: boolean) => void;
  onDone: (message: string) => void;
  /** Closed without a save after someone else changed the field: the list behind shows what is no longer so. */
  onStale?: () => void;
}) {
  const id = useId();
  const [own, setOwn] = useState(false);
  const isOpen = open ?? own;
  const set = setOpen ?? setOwn;
  const edit = useEdit("fields", editing?.code, sends);
  const [kind, setKind] = useState<string>(start?.draft.kind ?? editing?.kind ?? "");
  // What is typed, with what the box showed when the typing began and what was kept then: the two differ while an earlier
  // save of the field is on its way. A box nobody typed in follows the field.
  const kept: FieldNow = { name: editing?.name ?? "", options: editing?.options ?? [] };
  const shown: FieldNow = {
    name: edit.sent<string>("name") ?? kept.name,
    options: edit.sent<readonly string[]>("options") ?? kept.options,
  };
  const [typedName, setTypedName] = useState<Typed<string> | null>(start?.draft.name ?? null);
  const [typedOptions, setTypedOptions] = useState<Typed<readonly string[]> | null>(
    start?.draft.options ?? null,
  );
  const name = typedName?.text ?? shown.name;
  const options = typedOptions?.text ?? shown.options.join("\n");
  const setName = (text: string) => {
    const past = edit.past();
    setTypedName((was) => ({ shown: shown.name, kept: kept.name, past, ...was, text }));
  };
  const setOptions = (text: string) => {
    const past = edit.past();
    setTypedOptions((was) => ({ shown: shown.options, kept: kept.options, past, ...was, text }));
  };
  const [changed, setChanged] = useState<FieldNow | null>(start?.draft.changed ?? null);
  const [stale, setStale] = useState(changed !== null);
  /** The options as a conflict weighs them: also the ones nobody typed in. */
  const weighed = (was: Typed<readonly string[]> | null) =>
    was ?? { shown: shown.options, kept: kept.options, past: edit.past(), text: options };
  const f = useForm<FieldDraft>(
    set,
    () => onDone(editing ? C.saved(name.trim()) : C.added(name.trim())),
    {
      start,
      onLeft,
      row: editing && {
        name: editing.name,
        there: layerHas((layer) => layer.fields.some((x) => x.code === editing.code)),
      },
    },
    (now, here) => {
      if (!here) return onStale?.();
      // Only a box nobody typed in: the note's buttons may have changed the words since the send this answers.
      const mine = weighed(null);
      setTypedOptions((was) => was ?? mine);
      setChanged(now);
      setStale(true);
    },
  );
  const select = kind === "single_select";
  // It stands above the fields: at the foot it pushed «Lưu» away and put its own buttons under the finger that pressed it.
  const note = changed ? (
    <ConflictNote
      why={CONFLICT_COPY.options(changed.name)}
      saveAt='[data-slot="field-dialog"] button[type="submit"]'
      onKeepMine={() => {
        // Only the options are weighed against theirs: a name this person did not touch is still not sent.
        setTypedOptions({ text: options, shown: changed.options, kept: changed.options });
        setChanged(null);
      }}
      onUseTheirs={() => {
        setTypedName({ text: changed.name, shown: changed.name, kept: changed.name });
        setTypedOptions({
          text: changed.options.join("\n"),
          shown: changed.options,
          kept: changed.options,
        });
        setChanged(null);
      }}
    />
  ) : null;
  return (
    <LayerForm
      box="typed"
      slot="field-dialog"
      {...(editing || start ? {} : { trigger: label("AddCustomField") })}
      resumed={start !== undefined}
      open={isOpen}
      setOpen={set}
      title={editing ? `${label("Edit")} ${editing.name}` : label("AddCustomField")}
      description={editing ? C.fieldEditWhy : C.fieldWhy(label("Inventory"))}
      // The opener adds, the commit saves: their first words differ (Gate 1 Hỏi-3, ledger row button-verbs-by-task).
      submitLabel={label("SaveCustomField")}
      busyLabel={C.saving}
      errors={f.errors}
      busy={f.busy}
      refused={f.refused}
      onClosed={() => {
        f.reset();
        if (stale) onStale?.();
        if (!editing) {
          setName("");
          setKind("");
          setOptions("");
        }
      }}
      onSubmit={() => {
        if (!kind) {
          f.setErrors({ kind: PROBLEM_COPY["kind-unknown"]!.text });
          return;
        }
        const draft: FieldNow = { name, options: select ? optionLines(options) : [] };
        const past = edit.past();
        const nameFrom = typedName ?? { shown: shown.name, kept: kept.name, past };
        const optionsFrom = typedOptions ?? { shown: shown.options, kept: kept.options, past };
        void f.submit(
          name.trim(),
          (theirs) => ({
            editing,
            kind,
            name: typedName,
            options: theirs ? weighed(typedOptions) : typedOptions,
            changed: theirs,
          }),
          () =>
            editing
              ? edit.send(
                  `fields/${editing.code}`,
                  { name, ...(select ? { options: draft.options } : {}) },
                  // Read once the save before it is answered: what that one saved was seen here, what it failed to was not kept.
                  () => {
                    const went = edit.saved<string>("name", nameFrom.past);
                    const wentOptions = edit.saved<readonly string[]>("options", optionsFrom.past);
                    return fieldEditRequest(
                      {
                        name: went === nameFrom.shown ? nameFrom.shown : nameFrom.kept,
                        options:
                          wentOptions && sameLines(wentOptions, optionsFrom.shown)
                            ? optionsFrom.shown
                            : optionsFrom.kept,
                      },
                      draft,
                    );
                  },
                )
              : send("fields", "POST", { ...draft, kind }),
        );
      }}
    >
      {note}
      <Row id={`${id}-name`} text={C.nameLabel} error={f.errors["name"]}>
        <Input
          id={`${id}-name`}
          value={name}
          readOnly={f.busy}
          aria-invalid={f.errors["name"] ? true : undefined}
          onChange={(e) => setName(e.target.value)}
        />
      </Row>
      <Row
        id={`${id}-kind`}
        text={C.kindLabel}
        error={f.errors["kind"]}
        {...(editing ? { hint: C.kindLocked } : {})}
      >
        <Choice
          id={`${id}-kind`}
          value={kind}
          readOnly={f.busy}
          onChange={setKind}
          disabled={editing !== undefined}
          invalid={Boolean(f.errors["kind"])}
          options={kindOptions}
        />
      </Row>
      {select ? (
        <Row id={`${id}-options`} text={C.optionsLabel} error={f.errors["options"]}>
          {/* Thirty options are allowed and the dialog does not scroll: a long list scrolls in its own box, or it pushes
              the note and the save button off the screen. */}
          <div className="w-full [&>textarea]:max-h-32">
            <Textarea
              id={`${id}-options`}
              rows={4}
              value={options}
              readOnly={f.busy}
              aria-invalid={f.errors["options"] ? true : undefined}
              onChange={(e) => setOptions(e.target.value)}
            />
          </div>
        </Row>
      ) : null}
    </LayerForm>
  );
}

/** A field a spelling can stand for, with its closed set of values and how people read its name. */
export interface SpellingField {
  field: string;
  name: string;
  values: readonly { value: string; text: string }[];
}

interface AliasRow {
  id: string;
  field: string;
  raw: string;
  value: string;
}
export interface AliasDraft {
  editing?: AliasRow | undefined;
  field: string;
  raw: string;
  value: string;
}

/** Adding a spelling, and editing one: the field (fixed once made), the company's spelling, the standard value. */
export function AliasDialog({
  fields,
  editing,
  sends,
  open,
  setOpen,
  onDone,
  start,
  onLeft,
}: WayBackProps<AliasDraft> & {
  fields: readonly SpellingField[];
  editing?: AliasRow | undefined;
  sends?: LayerSends;
  open?: boolean;
  setOpen?: (open: boolean) => void;
  onDone: (message: string) => void;
}) {
  const id = useId();
  const [own, setOwn] = useState(false);
  const isOpen = open ?? own;
  const set = setOpen ?? setOwn;
  const [field, setField] = useState(start?.draft.field ?? editing?.field ?? "");
  const [raw, setRaw] = useState(start?.draft.raw ?? editing?.raw ?? "");
  const edit = useEdit("aliases", editing?.id, sends);
  const [picked, setValue] = useState<string | null>(start?.draft.value ?? null);
  const value = picked ?? edit.sent<string>("value") ?? editing?.value ?? "";
  const f = useForm<AliasDraft>(
    set,
    () => onDone(editing ? C.saved(raw.trim()) : C.added(raw.trim())),
    {
      start,
      onLeft,
      row: editing && {
        name: editing.raw,
        there: layerHas((layer) => layer.aliases.some((x) => x.id === editing.id)),
      },
    },
  );
  const values = fields.find((x) => x.field === field)?.values ?? [];
  return (
    <LayerForm
      box="typed"
      slot="alias-dialog"
      {...(editing || start ? {} : { trigger: label("AddValueAlias") })}
      resumed={start !== undefined}
      open={isOpen}
      setOpen={set}
      title={editing ? `${label("Edit")} ${editing.raw}` : label("AddValueAlias")}
      description={C.aliasWhy}
      // The opener adds, the commit saves: their first words differ (Gate 1 Hỏi-3, ledger row button-verbs-by-task).
      submitLabel={label("SaveValueAlias")}
      busyLabel={C.saving}
      errors={f.errors}
      busy={f.busy}
      refused={f.refused}
      onClosed={() => {
        f.reset();
        if (!editing) {
          setField("");
          setRaw("");
          setValue("");
        }
      }}
      onSubmit={() =>
        void f.submit(
          raw.trim(),
          () => ({ editing, field, raw, value }),
          () =>
            editing
              ? edit.send(`aliases/${editing.id}`, { value })
              : send("aliases", "POST", { field, raw, value }),
        )
      }
    >
      <Row id={`${id}-field`} text={C.fieldLabel} error={f.errors["field"]}>
        <Choice
          id={`${id}-field`}
          value={field}
          readOnly={f.busy}
          onChange={(v) => {
            setField(v);
            setValue("");
          }}
          disabled={editing !== undefined}
          invalid={Boolean(f.errors["field"])}
          options={fields.map((x) => ({ value: x.field, text: x.name }))}
        />
      </Row>
      <Row id={`${id}-raw`} text={C.rawLabel} error={f.errors["raw"]}>
        <Input
          id={`${id}-raw`}
          value={raw}
          readOnly={f.busy}
          disabled={editing !== undefined}
          aria-invalid={f.errors["raw"] ? true : undefined}
          onChange={(e) => setRaw(e.target.value)}
        />
      </Row>
      <Row id={`${id}-value`} text={C.valueLabel} error={f.errors["value"]}>
        <Choice
          id={`${id}-value`}
          value={value}
          readOnly={f.busy}
          onChange={setValue}
          invalid={Boolean(f.errors["value"])}
          options={values}
        />
      </Row>
    </LayerForm>
  );
}

export interface RenameDraft {
  editing: { id: string; name: string };
  name: string;
}

/** Renaming an import template: the template's name only; its columns change only by importing again. */
export function RenameDialog({
  editing,
  sends,
  open,
  setOpen,
  onDone,
  start,
  onLeft,
}: WayBackProps<RenameDraft> & {
  editing: { id: string; name: string };
  sends?: LayerSends;
  open: boolean;
  setOpen: (open: boolean) => void;
  onDone: (message: string) => void;
}) {
  const id = useId();
  const edit = useEdit("templates", editing.id, sends);
  const [typed, setName] = useState<string | null>(start?.draft.name ?? null);
  const name = typed ?? edit.sent<string>("name") ?? editing.name;
  const f = useForm<RenameDraft>(setOpen, () => onDone(C.saved(name.trim())), {
    start,
    onLeft,
    row: {
      name: editing.name,
      there: layerHas((layer) => layer.templates.some((x) => x.id === editing.id)),
    },
  });
  return (
    <LayerForm
      box="typed"
      slot="rename-dialog"
      resumed={start !== undefined}
      open={open}
      setOpen={setOpen}
      title={label("RenameTemplate")}
      description={C.renameWhy}
      submitLabel={C.save}
      busyLabel={C.saving}
      errors={f.errors}
      busy={f.busy}
      refused={f.refused}
      onClosed={f.reset}
      onSubmit={() =>
        void f.submit(
          name.trim(),
          () => ({ editing, name }),
          () => edit.send(`templates/${editing.id}`, { name }),
        )
      }
    >
      <Row id={`${id}-words`} text={C.templateNameLabel} error={f.errors["words"]}>
        <Input
          id={`${id}-words`}
          value={name}
          readOnly={f.busy}
          aria-invalid={f.errors["words"] ? true : undefined}
          onChange={(e) => setName(e.target.value)}
        />
      </Row>
    </LayerForm>
  );
}
