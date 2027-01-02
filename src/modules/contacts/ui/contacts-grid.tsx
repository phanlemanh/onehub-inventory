"use client";

// The Contacts screen's grid (row 13a, design.md §5): the shared data region of the grid family, one row per contact of
// the company, the record beside it (read, one edit button, «Thôi / Lưu» at the foot), a draft at `?them=1`, the «…» of a row
// and of the record (edit, merge, remove), the merge dialog, and the refusal when a contact still owns units (Hỏi-4).
// Every write goes through a ContactsDoor; a row never carries a full number.
import { PencilIcon, PlusIcon, XIcon } from "lucide-react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from "react";

import { RECORD_SECTION_HEADER } from "@/components/candidate/record-section";
import { customColumn, typedColumn, type TypedColumn } from "@/components/candidate/column-kind";
import {
  DataRegion,
  RecordFoot,
  draftHref,
  isPlainClick,
  openDraftAddress,
  openRecordAddress,
  openSavedRecordAddress,
  useRecordAsk,
  useRecordLeave,
  type CellEditSession,
  type GridRow,
  type RecordView,
  type RegionCellEdit,
  type RegionRecord,
  type RegionStatus,
} from "@/components/candidate/data-region";
import { useSaveOnAway } from "@/components/candidate/cell-editor";
import { ChangeRefused } from "@/components/candidate/use-change";
import { FormDialog } from "@/components/candidate/form-dialog";
import { untouchedTo, useOpenings, useSends, type Sends } from "@/components/candidate/late-answer";
import { useOwnPress } from "@/components/candidate/own-press";
import { useWayBack, type WayBackProps } from "@/components/candidate/way-back";
import { RecordField } from "@/components/candidate/record-field";
import { useActionPermission } from "@/components/candidate/action-permission";
import { RowActions, type RecordAction } from "@/components/candidate/row-actions";
import { TouchTarget } from "@/components/candidate/touch-target";
import { FRAME_COPY } from "@/components/templates/frame-copy";
import { notifyResult } from "@/components/templates/notify";
import { PageHeader } from "@/components/templates/page-header";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { formatDate } from "@/lib/format";
import { PermittedAction, SessionRoles } from "@/modules/identity/ui";
import type { Role } from "@/generated/ontology";

import type { ColumnFilters, GridView } from "@/components/candidate/grid-view";

import {
  CONTACT_TYPES,
  EMAIL_MAX,
  LEAD_SOURCES,
  NOTES_MAX,
  PHONES_MAX,
  contactInputProblems,
  type ContactInput,
  type ContactDue,
  type ContactInputProblem,
  type ContactListItem,
  type ContactMember,
  type ContactRefusal,
  type ContactRow,
  type ContactType,
  type LeadSource,
} from "../contacts";
import { sampleContactRows, type SampleContactRows } from "../contact-rows";
import { maskedPhone, readPhone, showPhone } from "../phone";
import { SAMPLE_ID_PREFIX, buildSampleContacts } from "../sample";

import { CONTACTS_COPY as C } from "./contacts-copy";
import { EraseDialog } from "./erase-dialog";
import {
  apartAfter,
  apartFound,
  closeOutcome,
  firstStep,
  leftAt,
  heardAlready,
  nextStep,
  unfinishedAfter,
  unfinishedOf,
  withDue,
  type EraseRest,
  type EraseStep,
  type Fate,
  type RemovedRows,
  type Unfinished,
} from "./erase-steps";
import {
  hearingErased,
  httpContactsDoor,
  nameProblems,
  sampleContactsDoor,
  type ContactDueRows,
  type ContactWrite,
  type ContactsDoor,
} from "./contacts-door";
import { OWNER_COPY } from "./owner-copy";
import { LENT_PLACE, saveKey } from "./owner-keys";
import { usePersonSlots, useTellDrawn, type PersonSlots, type SlotPerson } from "./person-slots";

/** The screen's words from the label table, given by the page (the module does not read company-config). */
export interface ContactsWords {
  contact: string;
  newContact: string;
  draftBadge: string;
  discardDraftQuestion: string;
  discardDraft: string;
  create: string;
  save: string;
  edit: string;
  remove: string;
  merge: string;
  mergeWith: string;
  reveal: string;
  fullName: string;
  contactTypes: string;
  phones: string;
  ownerOf: string;
  createdBy: string;
  createdAt: string;
  ownerMember: string;
  email: string;
  leadSource: string;
  notes: string;
  types: Record<ContactType, string>;
  leadSources: Record<LeadSource, string>;
  /**
   * Row 18b: EraseContactPersonalData and EraseRequestedOn, the last item of a contact's «…» and the field of its
   * dialog. A page that lends neither draws no such item.
   */
  erase?: string;
  requestedOn?: string;
}

/** The screen's states a development address may open (`?state=`), as the other grids do. */
export type ContactsState = "ready" | "loading" | "error" | "partial" | "forbidden" | "empty";

const PARTIAL_ROWS = 12;

const personOf = (c: ContactRow): SlotPerson => ({
  contactId: c.id,
  name: c.fullName,
  hasPhone: c.phoneCount > 0,
});

/** The columns of the contacts grid, in order. Exported for the check that a change of the shared grid leaves them as they are. */
export function columnsOf(w: ContactsWords): TypedColumn[] {
  return [
    typedColumn({ field: "Contact.fullName", header: w.fullName }),
    customColumn({ code: "contactTypes", header: w.contactTypes, kind: "text" }),
    customColumn({ code: "phone", header: w.phones, kind: "text" }),
    customColumn({ code: "ownerOf", header: w.ownerOf, kind: "text" }),
    customColumn({ code: "ownerMember", header: w.ownerMember, kind: "person" }),
    customColumn({ code: "leadSource", header: w.leadSource, kind: "select" }),
    customColumn({ code: "createdAt", header: w.createdAt, kind: "date" }),
  ];
}

/** The same columns with the one a page lends, right after the number (row ZL-4). */
function withLent(columns: TypedColumn[], lent: PersonSlots["column"]): TypedColumn[] {
  if (!lent) return columns;
  const at = columns.findIndex((c) => c.field === PHONE_FIELD) + 1;
  return [...columns.slice(0, at), lent.column, ...columns.slice(at)];
}

const typesText = (w: ContactsWords, types: readonly ContactType[]) =>
  types.map((t) => w.types[t]).join(", ");

/** The field of the number column, whose filter also finds a contact by a whole number. */
const PHONE_FIELD = "custom.phone" as const;
/** As much of a contact's numbers as the list holds. */
const drawnOf = (c: ContactRow) => ({
  id: c.id,
  version: c.version,
  number: `${c.phoneTail} ${c.phoneCount}`,
});
const TYPES_FIELD = "custom.contactTypes" as const;

/**
 * A row of the grid. `matched` is the whole number the viewer typed in the number column's filter, when the door found
 * that it belongs to this contact: the cell shows what was typed, so the filter keeps the row. Nothing the viewer did not
 * type reaches the cell.
 */
function gridRowOf(w: ContactsWords, c: ContactRow, matched?: string): GridRow {
  return {
    id: c.id,
    "Contact.fullName": c.fullName,
    "custom.contactTypes": typesText(w, c.contactTypes),
    [PHONE_FIELD]:
      matched ??
      (c.phoneCount > 1
        ? `${maskedPhone(c.phoneTail)} ${C.morePhones(c.phoneCount - 1)}`
        : maskedPhone(c.phoneTail)),
    "custom.ownerOf":
      c.ownerOf.length === 0 ? C.ownsNone : C.ownsMore(c.ownerOf[0]!, c.ownerOf.length - 1),
    "custom.ownerMember": c.ownerMember,
    "custom.leadSource": c.leadSource ? w.leadSources[c.leadSource] : "",
    "custom.createdAt": c.createdAt,
  };
}

/** What a draft or an edit holds while typed: the phones as typed, one input each. */
interface ContactDraft {
  fullName: string;
  contactTypes: ContactType[];
  phones: string[];
  email: string;
  leadSource: LeadSource | "";
  notes: string;
  ownerMember: string;
}

const emptyDraft = (): ContactDraft => ({
  fullName: "",
  contactTypes: [],
  phones: [""],
  email: "",
  leadSource: "",
  notes: "",
  ownerMember: "",
});

function problemText(p: ContactInputProblem): string {
  if (p.field === "fullName") return p.why === "missing" ? C.nameMissing : C.nameTooLong;
  if (p.field === "contactTypes") return C.typesMissing;
  if (p.field === "email") return p.why === "invalid" ? C.emailInvalid : C.emailTooLong;
  if (p.field === "leadSource") return C.leadSourceInvalid;
  if (p.field === "notes") return C.notesTooLong;
  if (p.why === "missing") return C.phonesMissing;
  if (p.why === "too-many") return C.phonesTooMany;
  return p.why === "invalid" ? C.phoneInvalid : C.phoneRepeated;
}

/** The three fields of a draft or an edit, with the errors the last «Lưu» found. */
function ContactFields({
  w,
  mode,
  draft,
  set,
  problems,
  taken,
  team,
  underPhones,
  saving,
}: {
  w: ContactsWords;
  mode: "draft" | "edit";
  draft: ContactDraft;
  set: (next: ContactDraft) => void;
  problems: readonly ContactInputProblem[];
  taken: { id: string; fullName: string; index: number } | null;
  /** The members a team lead may put in charge; absent for anyone else, who keeps the member in charge as it is. */
  team?: readonly ContactMember[];
  /** What the page lends under the numbers. */
  underPhones?: ReactNode;
  /** The answer is on its way: it closes the form, so a word typed now would go with it. */
  saving: boolean;
}) {
  const id = useId();
  const of = (field: ContactInputProblem["field"], index?: number) =>
    problems.find(
      (p) => p.field === field && ("index" in p ? p.index === index : index === undefined),
    );
  const nameError = of("fullName");
  const typesError = of("contactTypes");
  const phonesError = of("phones");
  const emailError = of("email");
  const sourceError = of("leadSource");
  const notesError = of("notes");
  const sources = LEAD_SOURCES.map((value) => ({ value, label: w.leadSources[value] }));
  return (
    <div className="flex flex-col gap-3">
      <RecordField
        label={w.fullName}
        mode={mode}
        field="Contact.fullName"
        htmlFor={`${id}-name`}
        error={nameError ? problemText(nameError) : null}
      >
        <Input
          id={`${id}-name`}
          data-edit-field="fullName"
          value={draft.fullName}
          readOnly={saving}
          maxLength={120}
          aria-invalid={nameError ? true : undefined}
          onChange={(e) => set({ ...draft, fullName: e.target.value })}
        />
      </RecordField>
      <RecordField
        label={w.contactTypes}
        mode={mode}
        field="Contact.contactTypes"
        error={typesError ? problemText(typesError) : null}
      >
        <div role="group" aria-label={w.contactTypes} className="grid grid-cols-2 gap-2">
          {CONTACT_TYPES.map((t) => (
            <label key={t} className="flex min-h-11 items-center gap-2 text-sm md:min-h-9">
              <Checkbox
                aria-label={w.types[t]}
                checked={draft.contactTypes.includes(t)}
                readOnly={saving}
                onCheckedChange={(on) =>
                  set({
                    ...draft,
                    contactTypes: on
                      ? [...draft.contactTypes, t]
                      : draft.contactTypes.filter((x) => x !== t),
                  })
                }
              />
              {w.types[t]}
            </label>
          ))}
        </div>
      </RecordField>
      {draft.phones.map((phone, index) => {
        const own = of("phones", index);
        const takenHere = taken?.index === index ? taken : null;
        const error = own
          ? problemText(own)
          : takenHere
            ? C.numberTaken(takenHere.fullName)
            : index === 0 && phonesError
              ? problemText(phonesError)
              : null;
        return (
          <RecordField
            key={index}
            label={index === 0 ? w.phones : ""}
            mode={mode}
            field="Contact.phones"
            htmlFor={`${id}-phone-${index}`}
            error={error}
          >
            <div className="flex items-center gap-1">
              <Input
                id={`${id}-phone-${index}`}
                data-edit-field={`phone-${index}`}
                inputMode="tel"
                value={phone}
                readOnly={saving}
                placeholder={C.phonePlaceholder}
                aria-invalid={error ? true : undefined}
                onChange={(e) =>
                  set({
                    ...draft,
                    phones: draft.phones.map((p, i) => (i === index ? e.target.value : p)),
                  })
                }
              />
              {draft.phones.length > 1 ? (
                // 44 px to a finger below 768 px (E9); the supplier's own size above.
                <TouchTarget phoneOnly>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={C.removePhone(index + 1)}
                    onClick={() =>
                      set({ ...draft, phones: draft.phones.filter((_, i) => i !== index) })
                    }
                  >
                    <XIcon aria-hidden />
                  </Button>
                </TouchTarget>
              ) : null}
            </div>
            {takenHere ? (
              <Button
                variant="link"
                size="sm"
                className="self-start"
                nativeButton={false}
                render={
                  <Link
                    href={`?record=${takenHere.id}`}
                    // In place of this record: what is typed here is asked about first.
                    onClick={(event) => {
                      if (!isPlainClick(event)) return;
                      event.preventDefault();
                      openRecordAddress(takenHere.id);
                    }}
                  />
                }
              >
                {C.openTaken(takenHere.fullName)}
              </Button>
            ) : null}
          </RecordField>
        );
      })}
      {draft.phones.length < PHONES_MAX ? (
        <div className="flex md:ps-32">
          <TouchTarget phoneOnly>
            <Button
              type="button"
              variant="outline"
              size="sm"
              data-slot="contact-add-phone"
              onClick={() => set({ ...draft, phones: [...draft.phones, ""] })}
            >
              <PlusIcon aria-hidden />
              {C.addPhone}
            </Button>
          </TouchTarget>
        </div>
      ) : null}
      <div data-slot={LENT_PLACE} className="contents">
        {underPhones}
      </div>
      <RecordField
        label={w.email}
        mode={mode}
        field="Contact.email"
        htmlFor={`${id}-email`}
        optional
        error={emailError ? problemText(emailError) : null}
      >
        <Input
          id={`${id}-email`}
          data-edit-field="email"
          type="email"
          inputMode="email"
          autoComplete="off"
          value={draft.email}
          readOnly={saving}
          maxLength={EMAIL_MAX}
          aria-invalid={emailError ? true : undefined}
          onChange={(e) => set({ ...draft, email: e.target.value })}
        />
      </RecordField>
      <RecordField
        label={w.leadSource}
        mode={mode}
        field="Contact.leadSource"
        htmlFor={`${id}-source`}
        optional
        error={sourceError ? problemText(sourceError) : null}
      >
        <Select
          value={draft.leadSource === "" ? null : draft.leadSource}
          readOnly={saving}
          onValueChange={(value) => set({ ...draft, leadSource: (value ?? "") as LeadSource | "" })}
          items={sources}
        >
          <SelectTrigger id={`${id}-source`} data-edit-field="leadSource">
            <SelectValue placeholder={C.leadSourceNone} />
          </SelectTrigger>
          <SelectContent>
            {sources.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </RecordField>
      {team ? (
        <RecordField
          label={w.ownerMember}
          mode={mode}
          field="Contact.ownerMember"
          htmlFor={`${id}-owner`}
        >
          <Select
            value={draft.ownerMember}
            readOnly={saving}
            onValueChange={(value) => set({ ...draft, ownerMember: String(value ?? "") })}
            items={team.map((m) => ({ value: m.id, label: m.name }))}
          >
            <SelectTrigger id={`${id}-owner`} data-edit-field="ownerMember">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {team.map((m) => (
                <SelectItem key={m.id} value={m.id}>
                  {m.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </RecordField>
      ) : null}
      <RecordField
        label={w.notes}
        mode={mode}
        field="Contact.notes"
        htmlFor={`${id}-notes`}
        optional
        error={notesError ? problemText(notesError) : null}
      >
        <Textarea
          id={`${id}-notes`}
          data-edit-field="notes"
          value={draft.notes}
          readOnly={saving}
          maxLength={NOTES_MAX}
          rows={3}
          aria-invalid={notesError ? true : undefined}
          onChange={(e) => set({ ...draft, notes: e.target.value })}
        />
      </RecordField>
    </div>
  );
}

const inputOf = (d: ContactDraft, team?: readonly ContactMember[]): ContactInput => ({
  fullName: d.fullName,
  contactTypes: d.contactTypes,
  phones: d.phones,
  email: d.email,
  leadSource: d.leadSource === "" ? null : d.leadSource,
  notes: d.notes,
  // Only a team lead sends the member in charge; anyone else's save leaves it as it is.
  ...(team && d.ownerMember !== "" ? { ownerMember: d.ownerMember } : {}),
});

/** Why a save did not go through, once its form was left: the form's own words speak of what is still typed there. */
function toldLater(refusal: Extract<ContactWrite, { kind: "refused" }>): string {
  const { why, problems, taken, by } = refusal;
  if (why === "number-taken" && taken) return C.numberTaken(taken.fullName);
  if (why === "conflict") return C.conflict.why(by ?? "");
  if (why === "offline") return FRAME_COPY.saveFailedOffline.title;
  if (why === "forbidden") return FRAME_COPY.refusedAction;
  if (why === "expired") return FRAME_COPY.sessionExpired.title;
  if (why === "invalid" && problems?.[0]) return problemText(problems[0]);
  return OWNER_COPY.refused("fault", "");
}
/** A conflict once what was typed is gone from the screen: whose it was, who saved, and that the words were not kept. */
const conflictLost = (name: string, by: string): string =>
  `${name}: ${C.conflict.why(by)} ${C.conflict.unsaved}`;

/**
 * Saving a draft or an edit: the browser's check first, then the door; a refusal tied to a field shows under it, any
 * other on one line above the foot's buttons. Every field keeps what was typed. An answer that comes once the form was
 * left writes nothing in the form open now: `begin` starts a form afresh, and `onSaved` hears whether it is still open.
 */
function useContactSave(
  /** `still`: whether the form that sent is the one open; a later one holds words of its own. */
  send: (input: ContactInput, still: () => boolean) => Promise<ContactWrite>,
  onSaved: (row: ContactRow, still: boolean) => void,
  team?: readonly ContactMember[],
) {
  const [problems, setProblems] = useState<ContactInputProblem[]>([]);
  const [taken, setTaken] = useState<{ id: string; fullName: string; index: number } | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  const [conflict, setConflict] = useState<{ latest: ContactRow; by: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const { turn, sent } = useOpenings();
  const begin = () => {
    turn();
    setProblems([]);
    setTaken(null);
    setFailed(null);
    setConflict(null);
    setBusy(false);
  };
  const save = async (draft: ContactDraft) => {
    const input = inputOf(draft, team);
    const found = contactInputProblems(input);
    setProblems(found);
    setTaken(null);
    setFailed(null);
    if (found.length > 0) return;
    setBusy(true);
    const still = sent();
    const result = await send(input, still);
    if (still()) setBusy(false);
    if (result.kind === "saved") return onSaved(result.row, still());
    if (!still()) {
      // Erased meanwhile: the screen said so (hearingErased).
      if (result.why !== "erased")
        notifyResult({
          message:
            result.why === "conflict"
              ? conflictLost(result.latest?.fullName ?? draft.fullName, result.by ?? "")
              : toldLater(result),
        });
      return;
    }
    if (result.why === "invalid") setProblems(result.problems ?? []);
    else if (result.why === "number-taken" && result.taken) setTaken(result.taken);
    else if (result.why === "conflict" && result.latest)
      setConflict({ latest: result.latest, by: result.by ?? "" });
    else if (result.why === "offline") setFailed(FRAME_COPY.saveFailedOffline.title);
    else if (result.why === "forbidden") setFailed(FRAME_COPY.refusedAction);
    else setFailed(C.editFailed);
  };
  return { problems, taken, failed, conflict, setConflict, busy, save, begin, sent };
}

/** The foot of an edit has «Thôi» and «Lưu»; that of a new contact, without `onCancel`, one button as a new unit has. */
function SaveFoot({
  failed,
  busy,
  saveLabel,
  onCancel,
  onSave,
}: {
  failed: string | null;
  busy: boolean;
  saveLabel: string;
  onCancel?: () => void;
  onSave: () => void;
}) {
  return (
    <RecordFoot>
      <div data-slot="record-edit-foot" className="flex flex-col gap-2 border-t bg-background p-4">
        {failed === FRAME_COPY.saveFailedOffline.title ? (
          // Offline: what was typed stays, and «Thử lại» sends it again (state table, ST-contacts-offline).
          <div
            role="alert"
            data-slot="record-edit-offline"
            className="flex flex-wrap items-center justify-between gap-2 text-sm"
          >
            <div className="flex min-w-0 flex-col">
              <p className="text-destructive">{failed}</p>
              <p className="text-muted-foreground">{FRAME_COPY.saveFailedOffline.detail}</p>
            </div>
            <TouchTarget phoneOnly>
              <Button type="button" size="sm" variant="outline" disabled={busy} onClick={onSave}>
                {FRAME_COPY.retry}
              </Button>
            </TouchTarget>
          </div>
        ) : failed ? (
          <p role="alert" data-slot="record-edit-error" className="text-sm text-destructive">
            {failed}
          </p>
        ) : null}
        <div className="flex items-center gap-2 md:justify-end">
          {onCancel ? (
            <Button
              type="button"
              variant="outline"
              data-slot="record-edit-cancel"
              onClick={onCancel}
            >
              {FRAME_COPY.confirm.cancel}
            </Button>
          ) : null}
          <div className={onCancel ? "max-md:flex-1" : "flex-1"}>
            <Button
              type="button"
              size={onCancel ? "default" : "lg"}
              data-slot="record-edit-save"
              disabled={busy}
              className="w-full"
              onClick={onSave}
            >
              {busy ? C.saving : saveLabel}
            </Button>
          </div>
        </div>
      </div>
    </RecordFoot>
  );
}

/** What is sent about a contact: what its record changed, or the name alone from its cell. */
type ContactSends = Sends<Partial<ContactDraft>, ContactWrite> & {
  /** Whether every version after `from` up to `to` was saved from this screen: nobody else's save is among them. */
  allOwn: (id: string, from: number, to: number) => boolean;
};
const wasSaved = (answer: ContactWrite) => answer.kind === "saved";

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
/**
 * A form that meets a save made since it began: an untouched field takes what was saved. A field changed on both sides,
 * to two different things, stays as typed, and the form still knows what it began with, so it is never chosen unasked.
 */
function metBy(draft: ContactDraft, start: ContactDraft, saved: ContactDraft) {
  const clash = (Object.keys(draft) as (keyof ContactDraft)[]).filter(
    (k) => !same(draft[k], start[k]) && !same(saved[k], start[k]) && !same(draft[k], saved[k]),
  );
  return {
    clash: clash.length > 0,
    draft: untouchedTo(draft, start, saved),
    start: { ...saved, ...Object.fromEntries(clash.map((k) => [k, start[k]])) } as ContactDraft,
  };
}

function sameDraft(a: ContactDraft, b: ContactDraft): boolean {
  return same(a, b);
}

/** The draft of a new contact in the record panel (`?them=1`). */
function ContactDraftBody({
  w,
  door,
  onAdded,
}: {
  w: ContactsWords;
  door: ContactsDoor;
  onAdded: (row: ContactRow, still: boolean) => void;
}) {
  // A new contact is in the charge of the one who adds it; a team lead hands it over afterwards, in its edit.
  const [draft, setDraft] = useState<ContactDraft>(emptyDraft);
  const s = useContactSave((input) => door.add(input), onAdded);
  useRecordLeave({
    dirty: !sameDraft(draft, emptyDraft()),
    question: w.discardDraftQuestion,
    why: FRAME_COPY.discard.why,
    confirm: w.discardDraft,
    stay: FRAME_COPY.discard.stay,
    settle: true,
    // The draft ends as it is left, not once its fade is over: opened again at once, it starts empty.
    onLeave: () => {
      s.begin();
      setDraft(emptyDraft());
    },
  });
  const save = () => void s.save(draft);
  return (
    <div
      data-slot="contact-record"
      data-record-mode="draft"
      className="flex flex-col gap-4"
      onKeyDown={(event) => saveKey(event, s.busy ? null : save)}
    >
      <ContactFields
        w={w}
        mode="draft"
        draft={draft}
        set={(next) => (s.busy ? undefined : setDraft(next))}
        problems={s.problems}
        taken={s.taken}
        saving={s.busy}
      />
      <SaveFoot failed={s.failed} busy={s.busy} saveLabel={w.save} onSave={save} />
    </div>
  );
}

/** One contact in the record panel: read, or edited in place after the one edit button (lối A of the unit record). */
function ContactRecordBody({
  w,
  row,
  door,
  editAtOpen,
  onSaved,
  edits,
  team,
}: {
  w: ContactsWords;
  row: ContactRow;
  door: ContactsDoor;
  editAtOpen: boolean;
  onSaved: (row: ContactRow) => void;
  /** The edits sent and not on the screen yet, a name sent from its cell too. */
  edits: ContactSends;
  team?: readonly ContactMember[];
}) {
  const slots = usePersonSlots();
  // The numbers as they were at one version of the contact. By another version they may be others: they are masked again, and
  // the next edit asks the server for them, or it would send the old ones over what was saved since.
  const [revealed, setRevealed] = useState<{ version: number; phones: string[] } | null>(null);
  const shown = revealed?.version === row.version ? revealed.phones : null;
  const [revealing, setRevealing] = useState(false);
  const startOf = (r: ContactRow, numbers: readonly string[] | null): ContactDraft => ({
    fullName: r.fullName,
    contactTypes: [...r.contactTypes],
    // The numbers are not in the row: an edit starts from the revealed numbers.
    phones: numbers && numbers.length > 0 ? numbers.map(showPhone) : [""],
    email: r.email,
    leadSource: r.leadSource ?? "",
    notes: r.notes,
    ownerMember: r.ownerMemberId,
  });
  const [editing, setEditing] = useState(false);
  const [base, setBase] = useState(row);
  /** The numbers the open form began with, whatever the record shows by now. */
  const [beganWith, setBeganWith] = useState<readonly string[] | null>(null);
  const [start, setStart] = useState<ContactDraft>(() => startOf(row, null));
  const [draft, setDraft] = useState<ContactDraft>(start);
  const sentAgain = useRef(false);
  const s = useContactSave(
    (_input, still) => {
      sentAgain.current = true;
      // Only what this form changed: a name changed in its cell meanwhile is not taken for the one the form began with.
      const began = startOf(base, beganWith);
      const changed = Object.fromEntries(
        Object.entries(draft).filter(([k, v]) => !same(v, began[k as keyof ContactDraft])),
      ) as Partial<ContactDraft>;
      return edits.send(row.id, changed, async (ahead) => {
        const over =
          ahead?.kind === "saved" &&
          ahead.row.version > base.version &&
          edits.allOwn(row.id, base.version, ahead.row.version)
            ? ahead.row
            : undefined;
        if (!over) return door.update(row.id, base.version, inputOf(draft, team));
        // It goes over an earlier save of this person: a field not touched here takes what that one saved, in the form
        // too, whose next «Lưu» goes over that save as well when this one is refused.
        const phones = edits.saved(row.id)?.value.phones ?? start.phones;
        const met = metBy(draft, start, { ...startOf(over, null), phones });
        if (still()) {
          setDraft(met.draft);
          setStart(met.start);
        }
        if (met.clash)
          return { kind: "refused", why: "conflict", latest: over, by: C.conflict.me } as const;
        if (still()) setBase((now) => (over.version > now.version ? over : now));
        return door.update(row.id, over.version, inputOf(met.draft, team));
      });
    },
    (saved, still) => {
      if (still) setEditing(false);
      setRevealed(null);
      onSaved(saved);
      notifyResult({ message: C.saved(saved.fullName) });
    },
    team,
  );
  const leave = editing
    ? {
        dirty: !sameDraft(draft, start),
        question: FRAME_COPY.discard.title,
        why: FRAME_COPY.discard.why,
        confirm: FRAME_COPY.discard.discard,
        stay: FRAME_COPY.discard.stay,
        settle: true,
        onLeave: () => {
          s.begin();
          setEditing(false);
        },
      }
    : null;
  useRecordLeave(leave);
  const { ask, dialog } = useRecordAsk();
  // The press that saved is not the answer to what it brought up: the other version would take the typed words away.
  const own = useOwnPress(s.conflict && `${s.conflict.latest.id}:${s.conflict.latest.version}`);
  const begin = async () => {
    // Pressed again, or left, while the numbers are on their way: only the last press opens the edit.
    s.begin();
    const still = s.sent();
    // The numbers are edited as they are: entering the edit state reveals them, with its mark, as the reveal does.
    let numbers: readonly string[] | null = shown;
    if (!numbers && row.phoneCount > 0) {
      const result = await door.reveal(row.id);
      if (result.kind !== "shown") {
        // Erased meanwhile: the screen said so and closed this record (hearingErased).
        if (result.why === "erased") return;
        notifyResult({
          message:
            result.why === "offline"
              ? FRAME_COPY.saveFailedOffline.title
              : FRAME_COPY.refusedAction,
        });
        return;
      }
      if (!still()) return;
      numbers = result.phones;
      setRevealed({ version: row.version, phones: result.phones });
    }
    setBeganWith(numbers);
    const kept = startOf(row, numbers);
    const sentBefore = edits.of(row.id);
    const next = { ...kept, ...sentBefore };
    sentAgain.current = false;
    setBase(row);
    setStart(next);
    setDraft(next);
    setEditing(true);
    // Begun again while its save is on its way: the version it leaves is this edit's, and what it did not save is undone.
    const answer = sentBefore && (await edits.ahead(row.id));
    // Sent once more meanwhile: that save went with what this form shows, and says itself how it ended.
    if (!answer || !still() || sentAgain.current) return;
    // The last one that was saved, this one or the one before it, is what the contact is kept as.
    const saved = edits.saved(row.id);
    const newer =
      saved?.answer.kind === "saved" && saved.answer.row.version > row.version
        ? saved.answer.row
        : undefined;
    const stands = newer
      ? { ...startOf(newer, numbers), ...(saved?.value.phones && { phones: saved.value.phones }) }
      : kept;
    setBase(newer ?? row);
    setStart(stands);
    setDraft((now) => untouchedTo(now, next, stands));
  };
  // The edit item in a row's «…» opens the record straight into its edit state.
  const opened = useRef(false);
  useEffect(() => {
    if (!editAtOpen || opened.current) return;
    opened.current = true;
    void begin();
  });
  const reveal = async () => {
    setRevealing(true);
    const result = await door.reveal(row.id);
    setRevealing(false);
    if (result.kind === "shown") setRevealed({ version: row.version, phones: result.phones });
    else if (result.why !== "erased")
      notifyResult({
        message:
          result.why === "offline" ? FRAME_COPY.saveFailedOffline.title : FRAME_COPY.refusedAction,
      });
  };
  const revealButton = shown ? null : row.canReveal ? (
    <Button
      size="sm"
      variant="outline"
      data-slot="contact-reveal"
      disabled={revealing}
      onClick={() => void reveal()}
    >
      {w.reveal}
    </Button>
  ) : (
    <span className="text-xs text-muted-foreground">{C.phoneHidden}</span>
  );
  if (editing)
    return (
      <div
        data-slot="contact-record"
        data-record-mode="edit"
        className="flex flex-col gap-4"
        onKeyDown={(event) => saveKey(event, s.busy ? null : () => void s.save(draft))}
      >
        {s.conflict ? (
          <div
            data-slot="contact-conflict"
            role="alert"
            className="flex flex-col gap-2 rounded-md border p-3 text-sm"
          >
            <p>{C.conflict.why(s.conflict.by)}</p>
            {/* 44 px to a finger below 768 px (E9). */}
            <div className="flex flex-wrap gap-2">
              <TouchTarget phoneOnly>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setBase(s.conflict!.latest);
                    s.setConflict(null);
                  }}
                >
                  {C.conflict.keepMine}
                </Button>
              </TouchTarget>
              {/* Around the touch target, not in it: a press on its edge is handed to the button as a new one. */}
              <span className="contents" {...own.guard}>
                <TouchTarget phoneOnly>
                  <Button
                    size="sm"
                    onClick={() => {
                      const latest = s.conflict!.latest;
                      s.setConflict(null);
                      setEditing(false);
                      onSaved(latest);
                    }}
                  >
                    {C.conflict.useTheirs}
                  </Button>
                </TouchTarget>
              </span>
            </div>
          </div>
        ) : null}
        <ContactFields
          w={w}
          mode="edit"
          draft={draft}
          set={(next) => (s.busy ? undefined : setDraft(next))}
          problems={s.problems}
          taken={s.taken}
          team={team}
          underPhones={slots?.underEdit?.(personOf(row))}
          saving={s.busy}
        />
        <SaveFoot
          failed={s.failed}
          busy={s.busy}
          saveLabel={w.save}
          onCancel={() => ask(() => setEditing(false), leave)}
          onSave={() => void s.save(draft)}
        />
        {dialog}
      </div>
    );
  return (
    <div data-slot="contact-record" data-record-mode="read" className="flex flex-col gap-4">
      <PermittedAction action="updateContact" mine={row.mine && row.canReveal}>
        {/* The record's one edit button, at the head of its body (design/patterns/ho-so-can.md, VP10-4). */}
        <div data-slot="record-edit-bar" className="flex justify-end">
          <Button
            variant="outline"
            size="sm"
            data-action="updateContact"
            data-slot="record-edit"
            onClick={() => void begin()}
          >
            <PencilIcon aria-hidden />
            {w.edit}
          </Button>
        </div>
      </PermittedAction>
      <div className="flex flex-col gap-2">
        <RecordField label={w.fullName} mode="read" field="Contact.fullName">
          {row.fullName}
        </RecordField>
        <RecordField label={w.contactTypes} mode="read" field="Contact.contactTypes">
          {typesText(w, row.contactTypes)}
        </RecordField>
        <RecordField label={w.phones} mode="read" field="Contact.phones">
          {/* The reveal button is a deed on one item of the record: at the head of that item, on the right (design/behaviors.md). */}
          <div
            data-slot={RECORD_SECTION_HEADER}
            className="flex flex-wrap items-center justify-between gap-2"
          >
            {shown ? (
              <span className="flex flex-col items-start gap-1">
                {shown.map((p) => (
                  // A shown number is a call (AC-2): the phone dials it, as the owner part of the unit record does.
                  <a
                    key={p}
                    href={`tel:${p}`}
                    data-slot="contact-phone"
                    className="text-primary tabular-nums underline underline-offset-4"
                  >
                    {showPhone(p)}
                  </a>
                ))}
              </span>
            ) : (
              <span data-slot="contact-phone-masked" className="tabular-nums">
                {maskedPhone(row.phoneTail)}
                {row.phoneCount > 1 ? ` ${C.morePhones(row.phoneCount - 1)}` : ""}
              </span>
            )}
            {slots ? (
              <div className="flex flex-wrap items-center gap-2 empty:hidden">
                {revealButton}
                {slots.beside(personOf(row))}
              </div>
            ) : (
              revealButton
            )}
          </div>
        </RecordField>
        {/* On a phone as wide as the record; from 768 px in line with the value: the label's 112 px and the gap of 16. */}
        {slots ? (
          <div className="empty:hidden has-[>.hidden]:hidden md:pl-32">
            {slots.under(personOf(row))}
          </div>
        ) : null}
        <RecordField label={w.email} mode="read" field="Contact.email">
          {row.email === "" ? C.none : row.email}
        </RecordField>
        <RecordField label={w.ownerOf} mode="read" field="Contact.ownerOf">
          {row.ownerOf.length === 0 ? C.ownsNone : row.ownerOf.join(", ")}
        </RecordField>
        <RecordField label={w.ownerMember} mode="read" field="Contact.ownerMember">
          {row.ownerMember}
        </RecordField>
        <RecordField label={w.leadSource} mode="read" field="Contact.leadSource">
          {row.leadSource ? w.leadSources[row.leadSource] : C.none}
        </RecordField>
        <RecordField label={w.notes} mode="read" field="Contact.notes">
          <span className="whitespace-pre-line">{row.notes === "" ? C.none : row.notes}</span>
        </RecordField>
        <RecordField label={w.createdBy} mode="read" field="Contact.createdBy">
          {row.createdBy}
        </RecordField>
        <RecordField label={w.createdAt} mode="read" field="Contact.createdAt">
          {formatDate(row.createdAt)}
        </RecordField>
      </div>
    </div>
  );
}

/** What the merge's box held when it was left. */
interface MergeDraft {
  keep: ContactRow;
  picked: ContactRow;
}
/** The refusals after which the same merge can never go through. */
const MERGE_OVER = new Set<ContactRefusal>(["forbidden", "expired", "not-found", "erased"]);

/** Merge with another: pick the duplicate, see what stays, then merge (not undone, so it asks first by its own words). */
function MergeDialog({
  w,
  keep,
  others,
  door,
  onClose,
  onMerged,
  start,
  onLeft,
}: WayBackProps<MergeDraft> & {
  w: ContactsWords;
  keep: ContactRow;
  others: readonly ContactRow[];
  door: ContactsDoor;
  onClose: () => void;
  /** `still`: whether this box is the one open; another may have been opened since. */
  onMerged: (still: boolean) => void;
}) {
  // The row as the list holds it now: the preview says what the merge would really keep.
  const [picked, setPicked] = useState<ContactRow | null>(
    () => others.find((o) => o.id === start?.draft.picked.id) ?? start?.draft.picked ?? null,
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | undefined>(start?.errors["form"]);
  const openings = useOpenings();
  const submit = async () => {
    if (!picked) return;
    setBusy(true);
    const still = openings.sent();
    const result = await door.merge(keep.id, picked.id);
    setBusy(false);
    if (result.kind === "saved") {
      onMerged(still());
      notifyResult({ message: C.merge.done(result.row.fullName) });
      return;
    }
    const why =
      result.why === "offline"
        ? FRAME_COPY.saveFailedOffline.title
        : result.why === "conflict"
          ? C.conflict.why(result.by ?? "")
          : C.editFailed;
    if (still()) {
      setError(why);
      return;
    }
    // Erased meanwhile: the screen said so (hearingErased).
    if (result.why === "erased") return;
    const message = `${keep.fullName}: ${toldLater(result)}`;
    if (!onLeft || MERGE_OVER.has(result.why)) notifyResult({ message });
    else
      onLeft({
        name: keep.fullName,
        message,
        draft: { keep, picked },
        errors: { form: why },
        ...(door.has
          ? { there: async () => (await door.has?.([keep.id, picked.id])) ?? null }
          : {}),
      });
  };
  return (
    <FormDialog
      box="typed"
      title={w.merge}
      description={C.merge.description(keep.fullName)}
      submitLabel={w.merge}
      busyLabel={C.merge.busy}
      busy={busy}
      open
      onOpenChange={(open) => (open ? undefined : onClose())}
      onSubmit={() => void submit()}
      formError={error}
      slot="contact-merge"
      askBeforeDiscard={false}
      missing={() => (picked ? [] : [{ message: C.merge.pick }])}
    >
      <div className="w-0 min-w-full rounded-md border" data-slot="contact-merge-pick">
        <Command>
          <CommandInput placeholder={C.merge.search} />
          <CommandList>
            <CommandEmpty>{C.merge.none}</CommandEmpty>
            {others.map((o) => (
              <CommandItem
                key={o.id}
                value={`${o.fullName} ${o.phoneTail}`}
                data-checked={picked?.id === o.id ? true : undefined}
                onSelect={() => setPicked(o)}
              >
                <span className="min-w-0 flex-1 truncate">{o.fullName}</span>
                {/* On the highlighted item's muted ground the tail turns to the foreground, as the shortcut of an item does. */}
                <span className="text-xs text-muted-foreground tabular-nums group-data-selected/command-item:text-foreground">
                  {maskedPhone(o.phoneTail)}
                </span>
              </CommandItem>
            ))}
          </CommandList>
        </Command>
      </div>
      {picked ? (
        <dl
          data-slot="contact-merge-preview"
          className="grid min-w-0 grid-cols-3 gap-x-3 gap-y-1 rounded-md bg-muted p-3 text-sm break-words"
        >
          <dt className="col-span-3 font-medium">{C.merge.preview}</dt>
          <dt className="text-muted-foreground">{C.merge.keeps}</dt>
          <dd className="col-span-2">{keep.fullName}</dd>
          <dt className="text-muted-foreground">{w.contactTypes}</dt>
          <dd className="col-span-2">
            {typesText(w, [...new Set([...keep.contactTypes, ...picked.contactTypes])])}
          </dd>
          <dt className="text-muted-foreground">{w.phones}</dt>
          <dd className="col-span-2 tabular-nums">
            {[maskedPhone(keep.phoneTail), maskedPhone(picked.phoneTail)].join(", ")}
          </dd>
          <dt className="text-muted-foreground">{w.ownerOf}</dt>
          <dd className="col-span-2">
            {[...new Set([...keep.ownerOf, ...picked.ownerOf])].join(", ") || C.ownsNone}
          </dd>
        </dl>
      ) : null}
    </FormDialog>
  );
}

/** The refusal in place of the remove confirmation when the contact still owns units (Hỏi-4, lối C). `units` is the
 *  server's count when it answered: it also counts the links the viewer cannot read. */
function refuseStillOwner(row: ContactRow, units?: number): void {
  notifyResult({ message: C.stillOwner.why(row.fullName, units ?? row.ownerOf.length) });
}

/** The add button of the page head: opens the draft in the record panel at `?them=1`. */
function CreateContactButton({
  w,
  variant = "default",
}: {
  w: ContactsWords;
  /** The empty state's copy is outlined: the page head keeps the screen's one solid button (button rule «hai nut chinh»). */
  variant?: "default" | "outline";
}) {
  const pathname = usePathname();
  const search = useSearchParams();
  const open = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
      return;
    event.preventDefault();
    openDraftAddress();
  };
  const button = (
    <Button
      size="sm"
      variant={variant}
      nativeButton={false}
      data-record-new=""
      data-slot="create-contact"
      render={<Link href={draftHref(pathname, search?.toString() ?? "")} onClick={open} />}
    >
      {w.create}
    </Button>
  );
  return (
    <PermittedAction action="createContact">
      {/* The page head wraps its own button; the empty state's copy gets its 44 px to a finger here (E9). */}
      {variant === "outline" ? <TouchTarget phoneOnly>{button}</TouchTarget> : button}
    </PermittedAction>
  );
}

/** The field of the name column, the one cell edited in place (AC-4; design §5: the rest is edited in the record). */
const NAME_FIELD = "Contact.fullName" as const;

/**
 * The name typed in its cell (the edit-data rule of design/behaviors.md, from 768 px): Enter or a click away saves, Esc gives up. A saved
 * name says so with «Hoàn tác», which puts the old name back the same way; a refusal stays under the input, the words
 * kept.
 */
function ContactNameEditor({
  session,
  row,
  door,
  onSaved,
  label,
  edits,
}: {
  session: CellEditSession;
  /** The name of the input: the column's header. */
  label: string;
  row: ContactRow;
  door: ContactsDoor;
  onSaved: () => void;
  /** The edits sent and not on the screen yet, from the record too. */
  edits: ContactSends;
}) {
  // Null while nothing is typed: the cell then shows the name the row has now, or the one on its way to it, and leaving it
  // writes nothing. Should that one not be saved, the cell shows the name that is kept again.
  const [typed, setTyped] = useState<string | null>(session.initialText ?? null);
  /** The contact as it was when the typing began. */
  const [seen, setSeen] = useState(row);
  const previous = edits.of(row.id)?.fullName ?? row.fullName;
  const text = typed ?? previous;
  const [why, setWhy] = useState<string | null>(null);
  const busy = useRef(false);
  const [saving, setSaving] = useState(false);
  const { sent } = useOpenings();
  const submit = async () => {
    if (busy.current) return;
    const name = text.trim();
    if (typed === null || name === previous) {
      session.close();
      return;
    }
    const problem = nameProblems(name)[0];
    if (problem) {
      setWhy(problem.why === "missing" ? C.nameMissing : C.nameTooLong);
      return;
    }
    busy.current = true;
    setSaving(true);
    const still = sent();
    // What the contact is kept as when this save's turn comes. It goes over what the person saw as they began to type and
    // over their own saves since, never over someone else's: the server is told the version before, and says whose it was.
    let kept = seen;
    const over = (now: ContactRow) => {
      if (now.version > kept.version && edits.allOwn(row.id, kept.version, now.version)) kept = now;
    };
    over(row);
    const result = await edits.send(row.id, { fullName: name }, (ahead) => {
      if (ahead?.kind === "saved") over(ahead.row);
      return door.rename(row.id, kept.version, name);
    });
    busy.current = false;
    setSaving(false);
    if (result.kind === "saved") {
      onSaved();
      session.close();
      const was = kept.fullName;
      const saved = result.row;
      notifyResult({
        message: C.saved(saved.fullName),
        undo: () =>
          void edits
            .send(saved.id, { fullName: was }, () => door.rename(saved.id, saved.version, was))
            .then((back) => {
              if (back.kind === "saved") return onSaved();
              // Someone else's change shows in the row, and the sentence gives the reason, as the save's own does.
              if (back.why === "conflict") onSaved();
              if (back.why !== "erased")
                notifyResult({ message: `${saved.fullName}: ${toldLater(back)}` });
            }),
      });
      return;
    }
    if (!still()) {
      // The cell was left meanwhile: said by the name of the person it was for, never in the cell open now.
      if (result.why === "conflict") onSaved();
      if (result.why !== "erased")
        notifyResult({
          message:
            result.why === "conflict"
              ? conflictLost(row.fullName, result.by ?? "")
              : `${row.fullName}: ${toldLater(result)}`,
        });
      return;
    }
    if (result.why === "invalid") setWhy(C.nameMissing);
    else if (result.why === "conflict") {
      onSaved();
      session.close();
      notifyResult({ message: C.conflict.why(result.by ?? "") });
    } else if (result.why === "erased") session.close();
    else
      setWhy(
        result.why === "offline" ? FRAME_COPY.saveFailedOffline.title : FRAME_COPY.refusedAction,
      );
  };
  useSaveOnAway(() => void submit());
  return (
    <div className="flex flex-col gap-1">
      <Input
        autoFocus
        aria-label={label}
        aria-invalid={why ? true : undefined}
        value={text}
        readOnly={saving}
        maxLength={200}
        onChange={(e) => {
          // Nothing is taken once the name is sent: its answer closes the cell, and words typed since would go with it.
          if (busy.current) return;
          if (typed === null) setSeen(row);
          setTyped(e.target.value);
          setWhy(null);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            void submit();
          } else if (e.key === "Escape") {
            e.preventDefault();
            session.close();
          }
        }}
      />
      {why ? (
        <p role="alert" data-slot="contact-name-error" className="text-xs text-destructive">
          {why}
        </p>
      ) : null}
    </div>
  );
}

const MergeWay = createContext<ReturnType<typeof useWayBack<MergeDraft>> | null>(null);

/**
 * Holds the way back to a merge that was left (row hop-hoi-mot-cach-tra-loi) around the Contacts screen: another type of
 * the second column draws a new grid on the same screen, and the words stay. A grid drawn without it holds its own.
 */
export function ContactsWaysBack({ children }: { children: ReactNode }) {
  return <MergeWay value={useWayBack<MergeDraft>()}>{children}</MergeWay>;
}

export function ContactsGrid({
  words: w,
  door: lent,
  state,
  title,
  pageTitle,
  headNote,
  team,
  contactType,
  due,
}: {
  words: ContactsWords;
  door: ContactsDoor;
  state: ContactsState;
  title: string;
  pageTitle: string;
  /** A line under the page head (the scope gate's placement pictures only). */
  headNote?: ReactNode;
  /** The members a team lead may put in charge of a contact; absent for anyone else. */
  team?: readonly ContactMember[];
  /** The second column's «Theo loại» entry: the list opens filtered to this type. */
  contactType?: ContactType;
  /**
   * Row 18e: the removed contacts due to be erased, as the page read them with the list (a team lead only): drawn apart
   * from the first paint, and said once, so a reload loses nobody.
   */
  due?: ContactDueRows;
}) {
  const [contacts, setContacts] = useState<ContactRow[]>(() => lent.rows());
  const [current, setCurrent] = useState<ContactsState>(state);
  const [merging, setMerging] = useState<ContactRow | null>(null);
  const alone = useWayBack<MergeDraft>();
  const merge = useContext(MergeWay) ?? alone;
  const { forget } = merge;
  /** A merge left while it was sent keeps two contacts: once one of them is erased, it goes, notice and all. */
  const forgetErased = useCallback(
    (ids: readonly string[]) =>
      forget(({ keep, picked }) => ids.includes(keep.id) || ids.includes(picked.id)),
    [forget],
  );
  const [erasing, setErasing] = useState<EraseStep | null>(null);
  // Row 18b: who may erase is the permission table's cell (TeamLead, company); a page or a door without it draws none.
  const permitted = useActionPermission();
  const slots = usePersonSlots();
  const mayErase = Boolean(
    lent.erase && w.erase && w.requestedOn && permitted("eraseContactPersonalData", false),
  );
  const [removed, setRemoved] = useState<readonly RemovedRows[]>(() =>
    mayErase && due ? withDue([], due) : [],
  );
  // Row 18b: a person someone else erased meanwhile leaves the whole screen, whichever command heard it: every state
  // that holds a copy of a contact is let go, and one line says what happened, without the name (S4-r6 t3).
  const door = useMemo(
    () =>
      hearingErased(lent, (ids) => {
        setMerging(null);
        forgetErased(ids);
        // Others of the same request still wait: the next one opens, as it does after one's own erase. An erase open on
        // another contact stays open, and so do the rows an erase left to do: nothing was erased there.
        setErasing((step) =>
          step && ids.includes(step.row.id) ? nextStep(heardAlready(step)) : step,
        );
        setContacts(lent.rows());
        notifyResult({ message: C.erase.already(w.erase) });
      }),
    [lent, w.erase, forgetErased],
  );
  const eraseDoor = useMemo(() => {
    const { erase } = lent;
    if (!erase) return lent;
    return {
      ...lent,
      erase: async (...a: Parameters<typeof erase>) => {
        const got = await erase(...a);
        if (got.kind === "erased" || got.why === "erased") forgetErased([a[0]]);
        return got;
      },
    };
  }, [lent, forgetErased]);
  const eraseWords =
    w.erase && w.requestedOn && door.erase ? { erase: w.erase, requestedOn: w.requestedOn } : null;
  const editNext = useRef<string | null>(null);
  const refresh = () => setContacts(door.rows());
  useTellDrawn(contacts, drawnOf, true);
  const byId = useMemo(() => new Map(contacts.map((c) => [c.id, c])), [contacts]);
  // The number column's filter finds a contact by a whole number: the door says which contact keeps it, by id only.
  const [match, setMatch] = useState<{ typed: string; id: string } | null>(null);
  // Row 18b, Hỏi-10: a whole number of a removed contact, answered to a team lead only, shows its rows with their erase
  // alone; the grid draws them only for someone the permission table lets erase.
  const [lookupFailed, setLookupFailed] = useState<{
    digits: string;
    typed: string;
    words: string;
  } | null>(null);
  const asked = useRef("");
  /** The lookup now waited for: an older answer, of another number or of before an erase, is dropped. */
  const turn = useRef(0);
  const ask = (typed: string, digits: string) => {
    turn.current += 1;
    const mine = turn.current;
    void door.lookup(digits).then((found) => {
      if (turn.current !== mine) return;
      setLookupFailed(
        found.kind === "refused"
          ? {
              digits,
              typed,
              words:
                found.why === "offline" || found.why === "expired"
                  ? C.lookupFailed[found.why]
                  : C.lookupFailed.failed,
            }
          : null,
      );
      setMatch(found.kind === "found" ? { typed, id: found.id } : null);
      const shown =
        found.kind === "removed" && eraseWords && permitted("eraseContactPersonalData", false)
          ? { typed, rows: found.rows, more: found.more }
          : null;
      setRemoved((r) => apartFound(r, shown));
    });
  };
  /**
   * Looks up again the whole number the filter still holds, after an erase changed who keeps it: nobody types what is
   * already in the box, and an empty grid beside it would read as «nobody» (S4-r11 t5). False when there is no such number.
   */
  const askAgain = (): boolean => {
    const read = readPhone(asked.current);
    if (read.ok) ask(asked.current, read.digits);
    return read.ok;
  };
  /** A request ended with something left: the line to say, after what was just said. */
  const endUnfinished = (said: string, unfinished: Unfinished | null): string =>
    [said, unfinished ? C.erase.unfinished(unfinished) : ""].filter(Boolean).join(" ");
  /**
   * After an erase whose marks the screen could not hear, what the read of who is due gave: drawn and said, or — the read
   * failed — the number in the filter looked up again and the line says how to see them (row 18e).
   */
  const afterReread = (
    said: string,
    line: Unfinished | null | "failed",
    waiting: Unfinished | null,
  ) => {
    if (line !== "failed") return endUnfinished(said, line);
    askAgain();
    return `${endUnfinished(said, waiting)} ${C.erase.rereadFailed}`;
  };
  /**
   * What the server said is due, as the line says it; null when nobody is. After an erase (`step`), a contact in use is
   * named only when that request was known to reach it: «người này» is the person just erased, nobody else (row ZL-4).
   */
  const dueLine = (
    d: { rows: readonly ContactRow[]; more: boolean; since?: string } | null,
    step?: EraseStep,
  ): Unfinished | null => {
    if (!d || d.rows.length === 0) return null;
    const ours = step && new Set([step.row, ...step.waiting].map((r) => r.id));
    const rows = ours ? d.rows.filter((r) => !r.inUse || ours.has(r.id)) : d.rows;
    return unfinishedOf(rows, d.more, d.since || undefined) ?? { left: 0, more: false };
  };
  /**
   * Row 18e: reads the list and who is due from the server again — after an answer that could not be read, an erase heard
   * as done before, or a dialog closed — and draws what it says. Null when the read failed: what is drawn stays.
   */
  const reread = async (step?: EraseStep): Promise<Unfinished | null | "failed"> => {
    if (!door.refresh) return "failed";
    const got = await door.refresh();
    if (!got.ok) return "failed";
    setContacts(door.rows());
    if ("beside" in got) slots?.onList(got.beside);
    const shown = mayErase ? got.due : null;
    setRemoved((r) => withDue(r, shown));
    return dueLine(shown, step);
  };
  // Held here: a cell or a record opened again while its save is on its way starts from what was sent. A list read before
  // the save landed may still come in after it: the version says which one it is.
  const sending = {
    saved: wasSaved,
    merge: (under: Partial<ContactDraft>, over: Partial<ContactDraft>) => ({ ...under, ...over }),
    caughtUp: (id: string, answer: ContactWrite) =>
      answer.kind !== "saved" || (byId.get(id)?.version ?? Infinity) >= answer.row.version,
    failed: (answer: ContactWrite) => {
      // No plain answer came, so the save may have landed: the list is read again. A read that fails changes nothing.
      if (answer.kind === "refused" && answer.why === "fault") void reread();
    },
  };
  const sends = useSends(contacts, sending);
  /** The versions saved from this screen, by contact. */
  const own = useRef(new Set<string>());
  const edits: ContactSends = {
    ...sends,
    send: (id, value, run) =>
      sends.send(id, value, async (ahead) => {
        const answer = await run(ahead);
        if (answer.kind === "saved") own.current.add(`${id} ${answer.row.version}`);
        return answer;
      }),
    allOwn: (id, from, to) =>
      Array.from({ length: to - from }, (_, i) => `${id} ${from + 1 + i}`).every((v) =>
        own.current.has(v),
      ),
  };
  // Row 18e: the page opened with someone due: said once, as after «Thôi».
  const saidDue = useRef(false);
  useEffect(() => {
    if (saidDue.current) return;
    saidDue.current = true;
    const line = mayErase ? dueLine(due ?? null) : null;
    if (line) notifyResult({ message: C.erase.unfinished(line) });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- said once, on the first paint: later changes are said where they happen
  }, []);
  const onViewChange = (view: GridView) => {
    const typed = view.filters[PHONE_FIELD];
    const text = typeof typed === "string" ? typed.trim() : "";
    // Any other change of the view leaves what the number found, and the rows an erase left to do, where they are.
    if (asked.current === text) return;
    asked.current = text;
    turn.current += 1;
    const read = readPhone(text);
    if (lookupFailed) setLookupFailed(null);
    if (match) setMatch(null);
    setRemoved((r) => apartFound(r, null));
    if (read.ok) ask(text, read.digits);
  };
  const lentColumn = slots?.column;
  const rows = useMemo(
    () => [
      ...contacts.map((c) => ({
        ...gridRowOf(w, c, match?.id === c.id ? match.typed : undefined),
        ...(lentColumn && { [lentColumn.column.field]: lentColumn.valueOf(c.id) }),
      })),
      // Row ZL-4: a due contact in use keeps its own row above, with everything it can do.
      ...removed.flatMap((g) =>
        g.rows
          .filter((c) => !byId.has(c.id))
          .map((c) => ({ ...gridRowOf(w, c, g.typed), muted: true })),
      ),
    ],
    [contacts, byId, w, match, removed, lentColumn],
  );
  const initialFilters = useMemo<ColumnFilters | undefined>(
    () => (contactType ? { [TYPES_FIELD]: w.types[contactType] } : undefined),
    [contactType, w],
  );
  const status: RegionStatus = current === "empty" ? "ready" : current;
  const shown =
    current === "empty" || current === "forbidden"
      ? []
      : current === "partial"
        ? rows.slice(0, PARTIAL_ROWS)
        : rows;

  // Editing goes with the numbers' right (Hỏi-2): one's own contact that owns a unit someone else keeps is read only.
  // The removed contact's «…» holds its erase alone (Hỏi-10).
  const removedOf = (id: string) => removed.flatMap((g) => g.rows).find((c) => c.id === id);
  const removedActions = (c: ContactRow): RecordAction[] =>
    eraseWords
      ? [
          {
            action: "eraseContactPersonalData",
            label: eraseWords.erase,
            onSelect: () => setErasing(firstStep(c, removed)),
            danger: true,
          },
        ]
      : [];
  /** Opens the record of a row through the row's own link (data-record-open of the shared grid). */
  const openRecord = (id: string) =>
    document.querySelector<HTMLElement>(`[data-record-open="${CSS.escape(id)}"]`)?.click();
  const actionsOf = (c: ContactRow): RecordAction[] => [
    ...(c.canReveal
      ? ([
          {
            action: "updateContact",
            label: w.edit,
            onSelect: () => {
              editNext.current = c.id;
              // The record opens, then its edit state.
              openRecord(c.id);
            },
          },
        ] satisfies RecordAction[])
      : []),
    { action: "mergeContacts", label: w.mergeWith, onSelect: () => setMerging(c) },
    c.ownerOf.length > 0
      ? { action: "removeContact", label: w.remove, onSelect: () => refuseStillOwner(c) }
      : {
          action: "removeContact",
          label: w.remove,
          remove: {
            // «Bạn chắc muốn xoá liên hệ?» (AC-5): the question lowers its verb, so the name stays out of it.
            verb: w.remove,
            what: C.removeWhat(c.fullName),
            done: C.removed(c.fullName),
            apply: async () => {
              const result = await door.remove(c.id);
              if (result.kind === "removed") {
                refresh();
                return;
              }
              // A remove the server did not take is said here, and the shared door hears it failed: no «Đã xoá», and
              // focus stays on this «…» (ledger row 13a, round 7 finding).
              if (result.why === "still-owner") refuseStillOwner(c, result.units);
              else if (result.why !== "erased") {
                notifyResult({
                  message:
                    result.why === "forbidden"
                      ? FRAME_COPY.refusedAction
                      : result.why === "offline"
                        ? FRAME_COPY.saveFailedOffline.title
                        : C.removeFailed(c.fullName),
                });
              }
              throw new ChangeRefused(result.why);
            },
          },
        },
    ...(eraseWords
      ? ([
          {
            action: "eraseContactPersonalData",
            label: eraseWords.erase,
            onSelect: () => setErasing(firstStep(c, removed)),
            danger: true,
          },
        ] satisfies RecordAction[])
      : []),
  ];

  /** The row's «…»: what a page lends stands after the edit item, and is answered in the record, which opens for it. */
  const rowActionsOf = (c: ContactRow): RecordAction[] => {
    const own = actionsOf(c);
    const at = own.findIndex((a) => a.action === "updateContact") + 1;
    const lent = (slots?.actionsOf(personOf(c)) ?? []).map((a) =>
      a.onSelect
        ? {
            ...a,
            onSelect: () => {
              a.onSelect();
              const open = new URLSearchParams(window.location.search).get("record");
              if (open !== c.id) openRecord(c.id);
            },
          }
        : a,
    );
    return [...own.slice(0, at), ...lent, ...own.slice(at)];
  };

  const cellEdit: RegionCellEdit = {
    action: "updateContact",
    fields: [NAME_FIELD],
    // The name changes with the numbers' right (Hỏi-2): one's own contact that owns a unit someone else keeps is not.
    mine: (gridRow) => {
      const c = byId.get(gridRow.id);
      return (c?.mine ?? false) && (c?.canReveal ?? false);
    },
    label: (gridRow) => `${w.fullName}: ${byId.get(gridRow.id)?.fullName ?? ""}`,
    render: (session) => {
      const c = byId.get(session.row.id);
      return c ? (
        <ContactNameEditor
          session={session}
          label={w.fullName}
          row={c}
          door={door}
          onSaved={refresh}
          edits={edits}
        />
      ) : null;
    },
  };

  const record: RegionRecord = {
    render: (gridRow) => {
      const c = byId.get(gridRow.id);
      const removed = c ? undefined : removedOf(gridRow.id);
      if (removed)
        return {
          title: removed.fullName,
          body: <p className="text-sm text-muted-foreground">{C.erase.removedRecord}</p>,
          actions: (
            <RowActions actions={removedActions(removed)} mine={false} title={removed.fullName} />
          ),
        };
      if (!c) return { title: "", body: null };
      const editAtOpen = editNext.current === c.id;
      if (editAtOpen) editNext.current = null;
      return {
        title: c.fullName,
        body: (
          <ContactRecordBody
            // Keyed by the contact alone: a save of the same contact elsewhere on the page (its name in the grid)
            // brings a new version, and the record being edited keeps what was typed; its save then meets the
            // conflict, as two sessions do (row 13a, round 8).
            key={c.id}
            w={w}
            row={c}
            door={door}
            editAtOpen={editAtOpen}
            onSaved={refresh}
            edits={edits}
            team={team}
          />
        ),
        actions: <RowActions actions={actionsOf(c).slice(1)} mine={c.mine} title={c.fullName} />,
      };
    },
    draft: (): RecordView => ({
      title: w.newContact,
      badge: w.draftBadge,
      mode: "draft",
      body: (
        <ContactDraftBody
          w={w}
          door={door}
          onAdded={(row, still) => {
            refresh();
            notifyResult({ message: C.added(row.fullName) });
            // The draft that sent it turns into its record; left meanwhile, what is open now stays.
            if (still) openSavedRecordAddress(row.id);
          }}
        />
      ),
    }),
  };

  return (
    <>
      <PageHeader
        title={pageTitle}
        action={current === "forbidden" ? undefined : <CreateContactButton w={w} />}
      />
      {headNote}
      {lookupFailed ? (
        <div
          role="alert"
          data-slot="contact-lookup-failed"
          className="flex flex-wrap items-center justify-between gap-2 text-sm"
        >
          <p className="text-destructive">{lookupFailed.words}</p>
          <TouchTarget phoneOnly>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => ask(lookupFailed.typed, lookupFailed.digits)}
            >
              {FRAME_COPY.retry}
            </Button>
          </TouchTarget>
        </div>
      ) : null}
      <DataRegion
        title={title}
        resizeName="contacts"
        columns={withLent(columnsOf(w), lentColumn)}
        rows={shown}
        status={status}
        onRetry={() => setCurrent("ready")}
        emptyWhy={C.emptyWhy}
        emptyAction={<CreateContactButton w={w} variant="outline" />}
        headAction={current === "forbidden" ? undefined : <CreateContactButton w={w} />}
        rowActions={(gridRow) => {
          const c = byId.get(gridRow.id);
          const removed = c ? undefined : removedOf(gridRow.id);
          if (removed) return { actions: removedActions(removed), mine: false };
          return { actions: c ? rowActionsOf(c) : [], mine: c?.mine ?? false };
        }}
        record={record}
        cellEdit={cellEdit}
        initialFilters={initialFilters}
        onViewChange={onViewChange}
      />
      {merging ? (
        <MergeDialog
          w={w}
          keep={merging}
          others={contacts.filter((o) => o.id !== merging.id)}
          door={door}
          onClose={() => setMerging(null)}
          onMerged={(still) => {
            if (still) setMerging(null);
            refresh();
          }}
          onLeft={merge.offer}
        />
      ) : null}
      {merge.back ? (
        <MergeDialog
          key={merge.back.n}
          w={w}
          keep={byId.get(merge.back.draft.keep.id) ?? merge.back.draft.keep}
          others={contacts.filter((o) => o.id !== merge.back?.draft.keep.id)}
          door={door}
          onClose={merge.close}
          onMerged={(still) => {
            if (still) merge.close();
            refresh();
          }}
          start={merge.back}
          onLeft={merge.offer}
        />
      ) : null}
      {erasing && eraseWords ? (
        <EraseDialog
          // A dialog of its own for each contact: its version, its day and its focus on «Thôi» start anew.
          key={erasing.row.id}
          words={eraseWords}
          row={erasing.row}
          // Not the screen's door: the dialog tells by itself that the person was erased before, with the day it sent, and
          // the line also says what its request leaves, which only this step knows.
          door={eraseDoor}
          onAlready={(requestedOn) => {
            const heard = heardAlready(erasing, requestedOn);
            const next = nextStep(heard);
            setErasing(next);
            setRemoved((r) => apartAfter(r, erasing, next));
            refresh();
            const already = C.erase.already(w.erase);
            if (next) {
              notifyResult({ message: already });
              return;
            }
            // Erased before: maybe one's own erase whose answer was lost, so who it marked is read from the server.
            void reread(erasing).then((line) =>
              notifyResult({ message: afterReread(already, line, leftOf(heard)) }),
            );
          }}
          step={erasing}
          onMore={(rest: EraseRest) => {
            if (rest.unread) {
              setErasing(null);
              setRemoved((r) => apartAfter(r, erasing, null));
              refresh();
              // The erase went through and its answer was lost: who is due is read again, and «done» only when nobody is.
              void reread(erasing).then((line) =>
                notifyResult({
                  message:
                    line === null
                      ? C.erase.done(eraseWords.erase)
                      : afterReread(C.erase.thisOne, line, leftOf(erasing)),
                }),
              );
              return;
            }
            const next = nextStep(erasing, rest);
            setErasing(next);
            setRemoved((r) =>
              apartAfter(withDue(r, { rows: rest.left, more: rest.more }), erasing, next),
            );
            refresh();
            if (!next)
              notifyResult({
                message: endUnfinished(C.erase.thisOne, unfinishedAfter(erasing, rest)),
              });
          }}
          onClose={(fate) => {
            setErasing(null);
            // A conflict gave the door's row the newer version: the grid reads it, so opening again sends that one.
            refresh();
            const step = erasing;
            // What the screen holds (`"held"`: nothing read, or the read failed) or what the server said, said once.
            const said = (line: Unfinished | null | "held") => {
              const left = line === "held" ? (step.follows ? leftAt(step) : null) : line;
              const words = left ? C.erase.unfinished(left) : "";
              if (words) notifyResult({ message: words });
              if (line === "held" || !left) {
                // A colleague took the contact off the list while the box was open: the number in the filter finds it
                // again, or the line asks for it.
                const { id } = step.row;
                const drawn = removedOf(id) !== undefined || door.rows().some((c) => c.id === id);
                if (!drawn && !askAgain()) notifyResult({ message: C.erase.leftList });
              }
            };
            // Row 18f (design D2, D3): every way of closing hands one fate, and one rule says what to read and say.
            const apply = (end: Fate) => {
              const { reread: again, say } = closeOutcome(end, step);
              if (say === "held") {
                // Row 18b: nothing sent, or every answer said why nothing was done, and the screen knows everyone
                // due: closing sends nothing. Row 18e: the screen may not know everyone due: who is due is read again.
                if (!again) said("held");
                else void reread(step).then((line) => said(line === "failed" ? "held" : line));
                return;
              }
              if (say === "done-or-left" || say === "already") {
                setRemoved((r) => apartAfter(r, step, null));
                refresh();
              }
              void reread(step).then((line) => {
                if (say === "done-or-left" && line === null) {
                  notifyResult({ message: C.erase.done(eraseWords.erase) });
                  return;
                }
                const head =
                  say === "done-or-left"
                    ? C.erase.thisOne
                    : say === "already"
                      ? C.erase.already(w.erase)
                      : say === "not-erased"
                        ? C.erase.notErased(eraseWords.erase)
                        : C.erase.unknown;
                notifyResult({ message: afterReread(head, line, leftOf(step)) });
              });
            };
            if (fate instanceof Promise) void fate.then(apply, () => apply({ kind: "unknown" }));
            else apply(fate);
          }}
          onErased={() => {
            setErasing(null);
            setRemoved((r) => apartAfter(r, erasing, null));
            // The door dropped the contact: it leaves the grid (Hỏi-4).
            refresh();
          }}
        />
      ) : null}
    </>
  );
}

/** What is left once `step.row` was heard gone and the server could not be read again: those waiting after it. */
function leftOf(step: EraseStep): Unfinished | null {
  return unfinishedAfter(step);
}

/**
 * What the sample company's contacts are made from. The page sends these, never the contacts: the sample numbers are made
 * in the browser, so the page itself carries no full number (AC-2), as the sample owner door does (row 13).
 */
export interface SampleContactsInput {
  companyId: string;
  listingIds: readonly string[];
  /** The unit of each listing, by listing id. */
  unitNames: Record<string, string>;
  /** The viewer's scope of updateContact. */
  scope: "own" | "company" | null;
  /** The viewer holds viewOwnerPhone. */
  seesOwnerPhones: boolean;
}

/** The screen on the sample company: the door over the sample contacts lives in the browser, made once. */
export function SampleContactsScreen({
  seed,
  sample,
  roles,
  ...props
}: { seed?: SampleContactRows; sample?: SampleContactsInput; roles: readonly Role[] } & Omit<
  Parameters<typeof ContactsGrid>[0],
  "door"
>) {
  const [door] = useState(() => {
    let n = 0;
    const rows =
      seed ??
      sampleContactRows({
        data: buildSampleContacts({
          companyId: sample?.companyId ?? "",
          listingIds: sample?.listingIds ?? [],
        }),
        unitOf: (id) => sample?.unitNames[id] ?? id,
        scope: sample?.scope ?? null,
        seesOwnerPhones: sample?.seesOwnerPhones ?? false,
      });
    return sampleContactsDoor(
      rows,
      () => `${SAMPLE_ID_PREFIX}0005-4000-8000-${String(++n).padStart(12, "0")}`,
    );
  });
  // The sample company's stand-in role decides every button, as ?role= does on Inventory.
  return (
    <SessionRoles roles={roles}>
      <ContactsGrid door={door} {...props} />
    </SessionRoles>
  );
}

/**
 * The Contacts screen on the signed-in company (row 13a): the list the page read on the server, then every write over
 * /api/v1/contacts. The session's own roles decide the buttons (the App Shell provides them); `unitNames` names the
 * unit of each listing a contact owns.
 */
export function LiveContactsScreen({
  initial,
  unitNames,
  due,
  ...props
}: {
  initial: readonly ContactListItem[];
  unitNames: Record<string, string>;
  /** Row 18e: the due rows the page read with the list (GET /api/v1/contacts `due`). */
  due?: ContactDue;
} & Omit<Parameters<typeof ContactsGrid>[0], "door" | "due">) {
  const [door] = useState(() => httpContactsDoor(initial, (id) => unitNames[id] ?? id));
  const [drawn] = useState<ContactDueRows | undefined>(() =>
    due
      ? {
          rows: due.rows.map(({ ownerListings, canEdit: _canEdit, ...item }) => ({
            ...item,
            ownerOf: ownerListings.map((id) => unitNames[id] ?? id),
          })),
          more: due.more,
          since: due.since,
        }
      : undefined,
  );
  return <ContactsGrid door={door} {...props} {...(drawn ? { due: drawn } : {})} />;
}
