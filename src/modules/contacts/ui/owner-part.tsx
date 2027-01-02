"use client";
// The owner part of the unit record (row 13 `so-chu-nha`, design §5): who owns the unit, their number masked to its
// last three digits, and the work on each owner behind its «…» by the «…» rule (design/behaviors.md): RevealOwnerPhone,
// then RemoveListingOwner last, in red, confirmed. AddListingOwner at the part's head opens three fields in place. One job
// at a time, and «Thôi» and «Lưu» of either stand at the head (row NQ-F). The record frame draws the part's section and its
// head (listings' slot file); this file gives the head's buttons and the body.
// A full number lives only in this part's state: closing the record, or turning to another listing, masks it again.
import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";

import { useActionPermission } from "@/components/candidate/action-permission";
import { useRecordAsk, useRecordLeave, type RecordLeave } from "@/components/candidate/data-region";
import { untouchedTo, useOpenings, useSends } from "@/components/candidate/late-answer";
import { useOwnPress } from "@/components/candidate/own-press";
import { RecordField } from "@/components/candidate/record-field";
import { RowActions, type RecordAction } from "@/components/candidate/row-actions";
import { FRAME_COPY } from "@/components/templates/frame-copy";
import { notifyResult } from "@/components/templates/notify";
import { PageSkeleton } from "@/components/templates/page-skeleton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import {
  NAME_MAX,
  OWNER_CONTACT_TYPES,
  ownerInputProblems,
  type OwnerInput,
  type OwnerRefusal,
  type OwnerRow,
  type OwnersRead,
  type OwnerEdited,
} from "../owners";
import { callHref, maskedPhone, readPhone, showPhone } from "../phone";

import { CONTACTS_COPY } from "./contacts-copy";
import { OWNER_COPY as C, type OwnerWords } from "./owner-copy";
import { useOwnerDoor, useOwnerWords, type OwnerDoor } from "./owner-door";
import { LENT_PLACE, ownerKey, pressOnce, useQuestionPressOnce } from "./owner-keys";
import { usePersonSlots, useTellDrawn } from "./person-slots";

type Read = "loading" | "failed" | OwnersRead;
type Draft = { fullName: string; phone: string; contactType: OwnerInput["contactType"] };
const EMPTY_DRAFT: Draft = { fullName: "", phone: "", contactType: "Seller" };

/** An owner being edited (row 18b, AC-6): the contact, the version the edit started from, and what is typed. */
type Edit = {
  owner: OwnerRow;
  version: number;
  fullName: string;
  phones: string[];
  /** What the fields held when the edit opened: leaving asks only when something differs (row NQ-B). */
  opened: { fullName: string; phones: readonly string[] };
  /** What the server showed when the edit began: it leaves the screen with the right to see it (row NQ-B). */
  theirs: { fullName: string; phones: readonly string[] };
};
type EditErrors = { fullName?: string; phones: Record<number, string> };

/** What the record's slot draws: the part's title, the buttons of its head, and its body. */
export interface OwnerPart {
  title: string;
  head: ReactNode;
  body: ReactNode;
}

const roleWord = (w: OwnerWords, type: string) => (type === "Landlord" ? w.landlord : w.seller);

function OwnerLine({
  owner,
  words: w,
  mine,
  later,
  typed,
  shown,
  onReveal,
  onEdit,
  onRemove,
}: {
  owner: OwnerRow;
  words: OwnerWords;
  mine: boolean;
  /** Not the first owner of the unit. */
  later: boolean;
  /** An owner is being written or edited here, with something typed. */
  typed: boolean;
  shown: readonly string[] | undefined;
  onReveal: () => void;
  /** Row 18b: present only when this person may edit this owner's contact (updateContact, Hỏi-6). */
  onEdit: (() => void) | null;
  onRemove: () => Promise<void>;
}) {
  const slots = usePersonSlots();
  const person = {
    contactId: owner.contactId,
    name: owner.fullName,
    hasPhone: owner.phoneTail !== null,
    kept: mine,
    later,
    ...(typed && { typed }),
  };
  const actions: RecordAction[] = [];
  if (!shown) actions.push({ action: "viewOwnerPhone", label: w.reveal, onSelect: onReveal });
  if (onEdit && w.edit) actions.push({ action: "updateContact", label: w.edit, onSelect: onEdit });
  if (slots) actions.push(...slots.actionsOf(person));
  actions.push({
    action: "removeListingOwner",
    label: w.remove,
    remove: {
      verb: w.remove,
      what: C.removeWhat(owner.fullName, w.unit),
      done: C.removed(owner.fullName),
      apply: onRemove,
    },
  });
  const line = (
    <>
      <div className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-2 text-sm">
        <span className="truncate font-medium">{owner.erased ? w.erased : owner.fullName}</span>
        <span className="text-muted-foreground">{roleWord(w, owner.contactType)}</span>
        {owner.phoneTail === null ? null : shown ? (
          <span data-slot="owner-phone" data-shown="" className="flex flex-wrap gap-x-2">
            {shown.map((digits) => (
              <a
                key={digits}
                href={callHref(digits)}
                className="text-primary tabular-nums underline underline-offset-4"
              >
                {showPhone(digits)}
              </a>
            ))}
          </span>
        ) : (
          <span data-slot="owner-phone" className="text-muted-foreground tabular-nums">
            <span className="sr-only">{w.phone}: </span>
            {maskedPhone(owner.phoneTail)}
          </span>
        )}
      </div>
      {/* Row 18b: an erased owner keeps its line and its history; nothing is left to show or do on it here. */}
      {owner.erased ? null : (
        <RowActions
          actions={actions}
          mine={mine}
          title={owner.fullName}
          name={C.moreOn(owner.fullName)}
        />
      )}
    </>
  );
  const row = "flex min-h-11 items-center gap-2 md:min-h-9";
  if (!slots || owner.erased)
    return (
      <li data-slot="owner-line" data-owner={owner.id} className={row} onKeyDown={pressOnce}>
        {line}
      </li>
    );
  return (
    <li data-slot="owner-line" data-owner={owner.id} onKeyDown={pressOnce}>
      <div className={row}>{line}</div>
      <div className="pb-2 empty:hidden has-[>.hidden]:hidden">{slots.under(person)}</div>
    </li>
  );
}

function OwnerForm({
  words: w,
  draft,
  setDraft,
  errors,
  saving,
  lost,
  ids,
  underPhone,
  onKeyDown,
}: {
  words: OwnerWords;
  draft: Draft;
  setDraft: (d: Draft) => void;
  errors: { fullName?: string; phone?: string };
  /** Being saved: read only, so no word is typed that the answer would drop with the box. */
  saving: boolean;
  /** The right to see the owners is gone: what the person typed stays to be read, and nothing can be saved. */
  lost: boolean;
  ids: { name: string; phone: string; role: string };
  /** What another module places under the number (row ZL-4). */
  underPhone: ReactNode;
  onKeyDown: (event: KeyboardEvent<HTMLElement>) => void;
}) {
  const roles = OWNER_CONTACT_TYPES.map((t) => ({ value: t, label: roleWord(w, t) }));
  return (
    <div data-slot="owner-form" className="flex flex-col gap-2" onKeyDown={onKeyDown}>
      <RecordField
        label={w.name}
        mode="draft"
        field="fullName"
        htmlFor={ids.name}
        error={errors.fullName}
      >
        <Input
          id={ids.name}
          value={draft.fullName}
          readOnly={saving || lost}
          maxLength={NAME_MAX + 20}
          autoComplete="off"
          aria-invalid={errors.fullName ? true : undefined}
          onChange={(e) => setDraft({ ...draft, fullName: e.target.value })}
        />
      </RecordField>
      <RecordField
        label={w.phone}
        mode="draft"
        field="phone"
        htmlFor={ids.phone}
        error={errors.phone}
      >
        <Input
          id={ids.phone}
          value={draft.phone}
          readOnly={saving || lost}
          inputMode="tel"
          autoComplete="off"
          aria-invalid={errors.phone ? true : undefined}
          onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
        />
      </RecordField>
      {/* On a phone as wide as the record; from 768 px in line with the value: the label's 112 px and the gap of 16. */}
      {underPhone ? (
        <div data-slot={LENT_PLACE} className="empty:hidden md:pl-32">
          {underPhone}
        </div>
      ) : null}
      <RecordField label={C.role} mode="draft" field="contactType" htmlFor={ids.role}>
        <Select
          value={draft.contactType}
          readOnly={saving || lost}
          onValueChange={(v) => setDraft({ ...draft, contactType: v as Draft["contactType"] })}
          items={roles}
        >
          <SelectTrigger id={ids.role}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {roles.map((r) => (
              <SelectItem key={r.value} value={r.value}>
                {r.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </RecordField>
    </div>
  );
}

/** A row of the edit's own buttons: a 44 px touch box below 768 px (the repository's touch rule), small from 768 px. */
const TOUCH_ROW = "flex flex-wrap gap-2 max-md:[&>button]:min-h-11";

/** The edit of one owner's name and numbers, in place under the part's lines (row 18b, AC-6). */
function OwnerEditForm({
  words: w,
  edit,
  setEdit,
  errors,
  conflict,
  problem,
  busy,
  saving,
  lost,
  nameId,
  onKeepMine,
  onUseTheirs,
  onKeyDown,
}: {
  words: OwnerWords;
  edit: Edit;
  setEdit: (e: Edit) => void;
  errors: EditErrors;
  conflict: string | null;
  problem: string | null;
  busy: boolean;
  /** This very edit is being saved: read only, as the box that adds an owner. */
  saving: boolean;
  /** The right to see the owner is gone: what the person typed stays to be read, and nothing can be saved. */
  lost: boolean;
  nameId: string;
  onKeepMine: () => void;
  onUseTheirs: () => void;
  onKeyDown: (event: KeyboardEvent<HTMLElement>) => void;
}) {
  const base = useId();
  // The press that saved is not the answer to what it brought up: the other version would take the typed words away.
  const own = useOwnPress(conflict);
  return (
    <div
      data-slot="owner-edit"
      data-owner={edit.owner.id}
      className="flex flex-col gap-2"
      onKeyDown={onKeyDown}
    >
      {conflict ? (
        <div data-slot="owner-conflict" role="alert" className="flex flex-col gap-2 text-sm">
          <p>{conflict}</p>
          <div className={TOUCH_ROW}>
            <Button variant="outline" size="sm" onClick={onKeepMine}>
              {CONTACTS_COPY.conflict.keepMine}
            </Button>
            <Button size="sm" onClick={onUseTheirs} {...own.guard}>
              {CONTACTS_COPY.conflict.useTheirs}
            </Button>
          </div>
        </div>
      ) : null}
      <RecordField
        label={w.name}
        mode="edit"
        field="fullName"
        htmlFor={nameId}
        error={errors.fullName}
      >
        <Input
          id={nameId}
          value={edit.fullName}
          readOnly={saving || lost}
          maxLength={NAME_MAX + 20}
          autoComplete="off"
          aria-invalid={errors.fullName ? true : undefined}
          onChange={(e) => setEdit({ ...edit, fullName: e.target.value })}
        />
      </RecordField>
      {edit.phones.map((phone, index) => (
        <RecordField
          key={index}
          label={index === 0 ? w.phone : ""}
          mode="edit"
          field="phone"
          htmlFor={`${base}-phone-${index}`}
          error={errors.phones[index]}
        >
          <Input
            id={`${base}-phone-${index}`}
            value={phone}
            readOnly={saving || lost}
            inputMode="tel"
            autoComplete="off"
            placeholder={CONTACTS_COPY.phonePlaceholder}
            {...(index === 0 ? {} : { "aria-label": `${w.phone} ${index + 1}` })}
            aria-invalid={errors.phones[index] ? true : undefined}
            onChange={(e) =>
              setEdit({
                ...edit,
                phones: edit.phones.map((p, i) => (i === index ? e.target.value : p)),
              })
            }
          />
        </RecordField>
      ))}
      {lost ? null : (
        <div className={TOUCH_ROW}>
          <Button
            variant="ghost"
            size="sm"
            disabled={busy}
            onClick={() => setEdit({ ...edit, phones: [...edit.phones, ""] })}
          >
            {CONTACTS_COPY.addPhone}
          </Button>
        </div>
      )}
      {problem ? (
        <p data-slot="owner-edit-problem" role="alert" className="text-sm text-destructive">
          {problem}
        </p>
      ) : null}
    </div>
  );
}

/** What is wrong with an edit, field by field: a name, and every number typed (blank extra rows are dropped). */
function editErrors(edit: Edit, w: OwnerWords): EditErrors {
  const out: EditErrors = { phones: {} };
  const name = edit.fullName.trim();
  if (name === "") out.fullName = C.nameMissing;
  else if (name.length > NAME_MAX) out.fullName = C.nameTooLong(NAME_MAX);
  edit.phones.forEach((p, i) => {
    if ((i === 0 || p.trim() !== "") && !readPhone(p).ok) out.phones[i] = C.phoneInvalid(w.phone);
  });
  return out;
}

/** Something typed in the edit: the name or a number differs; a blank row added since is nothing typed. */
const editTyped = ({ fullName, phones, opened }: Edit): boolean =>
  fullName.trim() !== opened.fullName.trim() ||
  phones.some((p, i) => p.trim() !== (opened.phones[i] ?? "").trim());

const digits = (phone: string) => phone.replace(/\D/g, "");
/** Only what the person typed in the edit, without what the server showed them; null when they typed nothing. */
function ownWords(edit: Edit): Edit | null {
  const { theirs } = edit;
  const known = new Set(theirs.phones.map(digits));
  const fullName = edit.fullName.trim() === theirs.fullName.trim() ? "" : edit.fullName;
  const phones = edit.phones.filter((p) => p.trim() !== "" && !known.has(digits(p)));
  if (fullName.trim() === "" && phones.length === 0) return null;
  const nothing = { fullName: "", phones: [] };
  return { ...edit, fullName, phones, opened: nothing, theirs: nothing };
}

const draftTyped = (draft: Draft) => draft.fullName.trim() !== "" || draft.phone.trim() !== "";

/** The «…» that opened an edit, on the line of that very owner. */
const moreOf = (id: string) =>
  document.querySelector<HTMLElement>(
    `[data-slot="owner-line"][data-owner="${CSS.escape(id)}"] [data-slot="row-actions"]`,
  );

/** Whether the person is typing somewhere: an answer that comes late never takes the focus out of a field. */
const typing = () => document.activeElement?.matches("input, textarea") ?? false;

/** The app's own question before typed words are dropped (decision:leave-unsaved-asks). */
const leaveWords = (dirty: boolean, onLeave: () => void): RecordLeave => ({
  dirty,
  question: FRAME_COPY.discard.title,
  why: FRAME_COPY.discard.why,
  confirm: FRAME_COPY.discard.discard,
  stay: FRAME_COPY.discard.stay,
  settle: true,
  onLeave,
});

/** The numbers of an owner as they were revealed, and which owner that was: another version may have other numbers. */
type Revealed = { of: string; phones: readonly string[] };
const versionOf = (o: OwnerRow) => `${o.contactVersion ?? ""} ${o.phoneTail ?? ""}`;

const drawnOf = (o: OwnerRow) => ({
  id: o.contactId,
  version: o.contactVersion,
  number: o.phoneTail ?? "",
});

const fieldErrors = (draft: Draft, w: OwnerWords) => {
  const out: { fullName?: string; phone?: string } = {};
  for (const p of ownerInputProblems(draft)) {
    if (p.field === "phone") out.phone = C.phoneInvalid(w.phone);
    else out.fullName = p.why === "missing" ? C.nameMissing : C.nameTooLong(NAME_MAX);
  }
  return out;
};

/**
 * The owner part of one listing, or null when there is nothing for this person to see: no door on the page, a role
 * that may not see owners at all, or a listing the person does not keep (the server answers 403 and nothing is drawn).
 */
export function useOwnerPart({ listingId }: { listingId: string }): OwnerPart | null {
  const door = useOwnerDoor();
  const words = useOwnerWords();
  const permitted = useActionPermission();
  const slots = usePersonSlots();
  // A role with no scope at all never asks; a role with own scope asks, and the server says whether it keeps the unit.
  const mayAsk = permitted("viewOwnerPhone", true);
  const [read, setRead] = useState<Read | "forbidden">("loading");
  const [shown, setShown] = useState<Record<string, Revealed>>({});
  const [draft, setDraft] = useState<Draft | null>(null);
  const [errors, setErrors] = useState<{ fullName?: string; phone?: string }>({});
  const [problem, setProblem] = useState<string | null>(null);
  // Which of the two jobs is being saved: the other one, open beside it, still has words to lose.
  const [saving, setSaving] = useState<"draft" | "edit" | null>(null);
  const busy = saving !== null;
  // The job whose last save the server refused by rights: nothing typed there can be kept, so leaving it asks nothing.
  // The next save is judged afresh.
  const [barred, setBarred] = useState<{ draft?: boolean; edit?: boolean }>({});
  const [edit, setEdit] = useState<Edit | null>(null);
  const [editErrs, setEditErrs] = useState<EditErrors>({ phones: {} });
  // The version saved meanwhile waits here: the edit takes it only when «Giữ bản của tôi» is chosen (S4-r8 t1).
  const [conflict, setConflict] = useState<{ by: string; version: number } | null>(null);
  const [editProblem, setEditProblem] = useState<string | null>(null);
  const addButton = useRef<HTMLButtonElement>(null);
  const base = useId();
  const ids = { name: `${base}-name`, phone: `${base}-phone`, role: `${base}-role` };
  const editNameId = `${base}-edit-name`;
  // The edit open now, for an answer that comes after the person opened another one.
  const editNow = useRef<Edit | null>(null);
  const draftNow = useRef<Draft | null>(null);
  useEffect(() => {
    editNow.current = edit;
    draftNow.current = draft;
  });

  // The box closes and the focus goes back to the button that opened it, once the box is off the page: until then its own
  // field still has the focus, and nobody typing is disturbed. At once, for the sheet of a phone takes a focus that is
  // nowhere to itself; and a frame later again, once a question that was answered has gone.
  const backTo = useRef<(() => HTMLElement | null) | null>(null);
  useLayoutEffect(() => {
    const opener = backTo.current;
    if (!opener || draft || edit) return;
    backTo.current = null;
    const back = () => {
      if (!typing()) opener()?.focus();
    };
    back();
    requestAnimationFrame(back);
  });

  // An answer that comes late touches only the box that sent it: each box counts its openings.
  const draftOpenings = useOpenings();
  const editOpenings = useOpenings();
  const sentAgain = useRef(false);
  // The edits sent and not read again yet: the same owner's edit begun again meanwhile starts from what was sent.
  const edits = useSends<Pick<Edit, "fullName" | "phones">, OwnerEdited>(read, {
    saved: (answer) => answer.kind === "saved",
    // By version: owners read before the save landed may still come in after it.
    caughtUp: (contactId, answer) =>
      answer.kind !== "saved" ||
      (typeof read === "object" &&
        read.owners.every(
          (o) => o.contactId !== contactId || (o.contactVersion ?? Infinity) >= answer.version,
        )),
    failed: (answer) => {
      // No plain answer came, so the save may have landed. A read that fails changes nothing.
      if (answer.kind === "refused" && answer.why === "fault")
        void door?.list(listingId).then((got) => {
          if (got !== null && typeof got === "object") setRead(got);
        });
    },
  });
  const closeDraft = () => {
    draftOpenings.turn();
    setSaving((job) => (job === "draft" ? null : job));
    setDraft(null);
    setErrors({});
    setProblem(null);
    setBarred((b) => ({ ...b, draft: false }));
  };
  const closeEdit = () => {
    editOpenings.turn();
    setSaving((job) => (job === "edit" ? null : job));
    setEdit(null);
    setEditErrs({ phones: {} });
    setConflict(null);
    setEditProblem(null);
    setBarred((b) => ({ ...b, edit: false }));
  };
  // One question for each job, so «Thôi» of one never drops the other; the record is told of both as one.
  const draftLeave = leaveWords(
    draft !== null && draftTyped(draft) && saving !== "draft" && !barred.draft,
    closeDraft,
  );
  const editLeave = leaveWords(
    edit !== null && editTyped(edit) && saving !== "edit" && !barred.edit,
    closeEdit,
  );
  const bothLeave = leaveWords(draftLeave.dirty || editLeave.dirty, () => {
    closeDraft();
    closeEdit();
  });
  const typedOwners = () => {
    // Of an owner on file, only what the person typed: what the server showed of them goes with the right to see it.
    const own = edit && ownWords(edit);
    const said = [
      ...(draft ? [draft.fullName, draft.phone] : []),
      ...(own ? [own.fullName, ...own.phones] : []),
    ];
    return said.filter((word) => word.trim() !== "").join("\n");
  };
  useRecordLeave(draft || edit ? { ...bothLeave, typed: typedOwners } : null);
  const { ask, dialog } = useRecordAsk();
  useQuestionPressOnce(draft !== null || edit !== null);

  // The page read what it knows of them before the owners were read here: somebody may have been edited in between.
  useTellDrawn(typeof read === "object" ? read.owners : null, drawnOf, false);

  // A reload (after a save, a removal or «Thử lại») keeps what is drawn until the answer comes: going back to "loading"
  // would unmount the whole part for a role with own scope, losing focus and the confirm dialog of a removal.
  const load = useCallback(
    async (d: OwnerDoor) => {
      const got = await d.list(listingId);
      if (got === "forbidden") {
        // What the server showed leaves the screen; what the person typed stays to be read, though it cannot be saved.
        const [typedDraft, typedEdit] = [draftNow.current, editNow.current];
        const own = typedEdit && ownWords(typedEdit);
        setShown({});
        setConflict(null);
        if (own) setEdit(own);
        else if (typedEdit) closeEdit();
        if (typedDraft && !draftTyped(typedDraft)) closeDraft();
        setBarred({ draft: true, edit: true });
        if (words) {
          setProblem(C.refused("forbidden", words.unit));
          setEditProblem(C.refused("forbidden", words.unit));
        }
      }
      setRead(got === null ? "failed" : got);
      return got;
    },
    [listingId], // eslint-disable-line react-hooks/exhaustive-deps -- closeDraft and closeEdit only set state, and the words do not change while the page is open
  );

  useEffect(() => {
    // The record's slot keys this part by listing: turning to another listing starts it afresh, every number masked.
    if (!door || !mayAsk) return;
    let gone = false;
    void door.list(listingId).then((got) => {
      if (!gone) setRead(got === null ? "failed" : got);
    });
    return () => {
      gone = true;
    };
  }, [door, mayAsk, listingId]);

  if (!door || !words || !mayAsk) return null;
  const lost = read === "forbidden";
  if (lost && !draft && !edit) return null;
  const mine = typeof read === "object" ? read.mine : false;
  // Until the read answers, only a role that sees every listing's owners draws the part's frame.
  if (read === "loading" && !permitted("viewOwnerPhone", false)) return null;
  if (typeof read === "object" && !permitted("viewOwnerPhone", mine)) return null;
  // On the listing in view, newest or earlier: an owner written by mistake on an earlier listing can still be removed.
  const canAdd = permitted("addListingOwner", mine);

  /**
   * A command on an owner refused because the person is not there for it any more: the owners are read again, so what
   * was drawn of someone erased meanwhile — name, number tail, a number shown, the edit box — leaves the screen (row
   * 18b, S4-r6 t3). A reveal of an erased owner hears «forbidden»: no number is left. True when that is what happened.
   */
  const wasErased = async (owner: OwnerRow, why: string): Promise<boolean> => {
    if (why !== "not-found" && why !== "forbidden") return false;
    const now = await load(door);
    if (now === null || now === "forbidden") return false;
    if (!now.owners.find((o) => o.id === owner.id)?.erased) return false;
    setShown({});
    // Only the edit of that same person closes: words typed about someone else stay.
    if (editNow.current?.owner.contactId === owner.contactId) closeEdit();
    notifyResult({ message: CONTACTS_COPY.erase.already() });
    return true;
  };

  const reveal = async (owner: OwnerRow) => {
    const got = await door.reveal(listingId, owner.id);
    if (got.kind === "shown")
      setShown((s) => ({ ...s, [owner.id]: { of: versionOf(owner), phones: got.phones } }));
    else if (!(await wasErased(owner, got.why)))
      notifyResult({ message: C.refused(got.why, words.unit) });
  };

  // Row 18b (AC-6): who may edit an owner is who may edit the contact (updateContact of row 13a, Hỏi-6): the member
  // in charge of it, and the team lead. A page or a door without the edit draws no Edit item.
  const mayEdit = (owner: OwnerRow) =>
    Boolean(words.edit && door.edit && door.contactPhones) &&
    owner.contactVersion !== undefined &&
    permitted("updateContact", owner.inCharge ?? false);

  const beginEdit = async (owner: OwnerRow) => {
    // The numbers are edited as they are: the edit reveals them first, with the contact's reveal mark (row 13a). The
    // question before this closed both boxes; what was opened while the numbers were on the way stays.
    editOpenings.turn();
    const still = editOpenings.sent();
    const got = await door.contactPhones!(owner.contactId);
    if (got.kind !== "shown") {
      if (!(await wasErased(owner, got.why)))
        notifyResult({ message: C.refused(got.why, words.unit) });
      return;
    }
    if (!still()) return;
    const kept = {
      fullName: owner.fullName,
      phones: got.phones.length > 0 ? got.phones.map(showPhone) : [""],
    };
    const sentBefore = edits.of(owner.contactId);
    const opened = sentBefore ?? kept;
    sentAgain.current = false;
    setEdit({ owner, version: owner.contactVersion!, ...opened, opened, theirs: kept });
    requestAnimationFrame(() => {
      if (!typing()) document.getElementById(editNameId)?.focus();
    });
    // Begun again while its save is on its way: the version it leaves is this edit's, and what it did not save is undone.
    const answer = sentBefore && (await edits.ahead(owner.contactId));
    // Sent once more meanwhile: that save went with what this box shows, and says itself how it ended.
    if (!answer || !still() || sentAgain.current) return;
    // The last one that was saved, this one or the one before it, is what the owner is kept as.
    const saved = edits.saved(owner.contactId);
    const newer =
      saved?.answer.kind === "saved" && saved.answer.version > owner.contactVersion!
        ? { ...saved.value, version: saved.answer.version }
        : undefined;
    const { version, ...stands } = newer ?? { ...kept, version: owner.contactVersion! };
    setEdit(
      (now) =>
        now && {
          ...now,
          ...untouchedTo({ fullName: now.fullName, phones: now.phones }, opened, stands),
          opened: stands,
          version,
        },
    );
  };

  /**
   * A save refused after its box was left is told as a result, not as an error of the box open now. The box's own words
   * for a session that ended say that what was typed is still there, which is no longer true: the frame's stand in.
   */
  const tellRefused = (why: OwnerRefusal | "number-taken") =>
    notifyResult({
      message:
        why === "number-taken"
          ? C.numberTaken
          : why === "expired"
            ? FRAME_COPY.sessionExpired.title
            : C.refused(why, words.unit),
    });

  const saveEdit = async () => {
    if (!edit) return;
    const found = editErrors(edit, words);
    setEditErrs(found);
    setEditProblem(null);
    if (found.fullName || Object.keys(found.phones).length > 0) return;
    setSaving("edit");
    setBarred((b) => ({ ...b, edit: false }));
    const still = editOpenings.sent();
    sentAgain.current = true;
    const typed = {
      fullName: edit.fullName,
      phones: edit.phones.filter((p, i) => i === 0 || p.trim() !== ""),
    };
    const { contactId } = edit.owner;
    const got = await edits.send(contactId, typed, (ahead) => {
      const version = Math.max(edit.version, ahead?.kind === "saved" ? ahead.version : 0);
      // This one may be refused with the box still open: its next «Lưu» goes over that save too.
      setEdit((now) =>
        now && now.owner.contactId === contactId && now.version < version
          ? { ...now, version }
          : now,
      );
      return door.edit!(contactId, version, typed);
    });
    if (still()) setSaving(null);
    if (got.kind === "saved") {
      if (still()) {
        backTo.current = () => moreOf(edit.owner.id);
        closeEdit();
      }
      // The numbers drawn before the save may be the ones just replaced: every line is masked again (S4-r6 t1).
      setShown({});
      await load(door);
      notifyResult({ message: CONTACTS_COPY.saved(got.fullName) });
      return;
    }
    if (!still()) {
      if (got.why === "conflict")
        notifyResult({
          message: `${edit.owner.fullName}: ${CONTACTS_COPY.conflict.why(got.by)} ${CONTACTS_COPY.conflict.unsaved}`,
        });
      else if (!(await wasErased(edit.owner, got.why))) tellRefused(got.why);
      return;
    }
    if (got.why === "conflict") {
      setConflict({ by: got.by, version: got.version });
      return;
    }
    if (await wasErased(edit.owner, got.why)) return;
    // Left while the owners were read again: the box open now is another one.
    if (!still()) return tellRefused(got.why);
    if (got.why === "forbidden") setBarred((b) => ({ ...b, edit: true }));
    setEditProblem(got.why === "number-taken" ? C.numberTaken : C.refused(got.why, words.unit));
  };

  const remove = (owner: OwnerRow) => async () => {
    const got = await door.remove(listingId, owner.id);
    if (got.kind !== "removed") throw new Error(C.refused(got.why, words.unit));
    await load(door);
  };

  const save = async () => {
    if (!draft) return;
    const found = fieldErrors(draft, words);
    setErrors(found);
    setProblem(null);
    if (Object.keys(found).length > 0) return;
    setSaving("draft");
    setBarred((b) => ({ ...b, draft: false }));
    const still = draftOpenings.sent();
    const got = await door.add(listingId, draft);
    if (still()) setSaving(null);
    if (got.kind !== "saved") {
      if (!still()) return tellRefused(got.why);
      setProblem(C.refused(got.why, words.unit));
      if (got.why === "forbidden") setBarred((b) => ({ ...b, draft: true }));
      return;
    }
    // Told before the box closes, which forgets its number; a box opened since is about somebody else. One left for the
    // edit of another owner has still what was found of its number.
    if (still() || draftNow.current === null) slots?.onSaved(listingId, got.owner.contactId);
    if (still()) {
      backTo.current = () => addButton.current;
      closeDraft();
    }
    await load(door);
    const name = got.owner.fullName;
    notifyResult({
      message: got.linkedExisting
        ? `${C.added(name)} ${C.linkedExisting(name, words.unit)}`
        : C.added(name),
      undo: () => void door.remove(listingId, got.owner.id).then(() => load(door)),
    });
  };

  // One job at a time: a new owner, or the edit of one on file. Its buttons and its keys do the same.
  const open = draft !== null || edit !== null;
  const canSave = !lost && (draft === null || canAdd);
  const pressSave = () => void (draft ? save() : saveEdit());
  const pressCancel = () => {
    const back = (opener: () => HTMLElement | null) => () => void (backTo.current = opener);
    if (draft)
      ask(
        back(() => addButton.current),
        draftLeave,
      );
    else if (edit)
      ask(
        back(() => moreOf(edit.owner.id)),
        editLeave,
      );
  };
  const onKeyDown = (event: KeyboardEvent<HTMLElement>) =>
    ownerKey(event, {
      save: canSave && !busy ? pressSave : null,
      cancel: busy ? null : pressCancel,
    });

  const head = open ? (
    <>
      <Button
        variant="outline"
        size="sm"
        data-action="cancelListingOwner"
        disabled={busy}
        onClick={pressCancel}
        onKeyDown={onKeyDown}
      >
        {C.cancel}
      </Button>
      {canSave ? (
        <Button
          variant="outline"
          size="sm"
          data-action={draft ? "addListingOwner" : "updateContact"}
          disabled={busy}
          onClick={pressSave}
          onKeyDown={onKeyDown}
        >
          {busy ? C.saving : C.save}
        </Button>
      ) : null}
    </>
  ) : canAdd ? (
    <Button
      ref={addButton}
      variant="outline"
      size="sm"
      data-action="addListingOwner"
      onKeyDown={pressOnce}
      onClick={() => {
        draftOpenings.turn();
        // An edit was chosen and its numbers are still on their way: this is the job now, and they open nothing.
        editOpenings.turn();
        setDraft(EMPTY_DRAFT);
        requestAnimationFrame(() => document.getElementById(ids.name)?.focus());
      }}
    >
      {words.add}
    </Button>
  ) : null;

  let body: ReactNode;
  if (read === "loading")
    body = (
      <div data-slot="owner-loading" aria-busy="true">
        <PageSkeleton />
      </div>
    );
  else if (read === "failed")
    body = (
      <div
        data-slot="owner-failed"
        className="flex items-center gap-2 text-sm"
        onKeyDown={pressOnce}
      >
        <span className="text-muted-foreground">{C.loadFailed}</span>
        <Button variant="link" size="sm" onClick={() => void load(door)}>
          {C.retry}
        </Button>
      </div>
    );
  else
    body = (
      <>
        {lost ? null : read.owners.length === 0 && !draft ? (
          <p data-slot="owner-none" className="text-sm text-muted-foreground">
            {C.none}
          </p>
        ) : (
          <ul data-slot="owner-lines" className="flex flex-col">
            {read.owners.map((o, i) => (
              <OwnerLine
                key={o.id}
                owner={o}
                words={words}
                mine={mine}
                later={i > 0}
                typed={bothLeave.dirty}
                // Masked again once the owner is read at another version: the number revealed may be the one replaced.
                shown={shown[o.id]?.of === versionOf(o) ? shown[o.id]!.phones : undefined}
                onReveal={() => void reveal(o)}
                // Asked before the numbers are revealed; it takes the place of whatever is typed in either box.
                onEdit={mayEdit(o) ? () => ask(() => void beginEdit(o), bothLeave) : null}
                onRemove={remove(o)}
              />
            ))}
          </ul>
        )}
        {draft ? (
          <OwnerForm
            words={words}
            draft={draft}
            setDraft={setDraft}
            errors={errors}
            saving={saving === "draft"}
            lost={lost}
            ids={ids}
            onKeyDown={onKeyDown}
            underPhone={
              lost
                ? null
                : slots?.underDraft({
                    listingId,
                    phone: draft.phone,
                    onIncomplete: () => {
                      setErrors((e) => ({ ...e, phone: C.phoneInvalid(words.phone) }));
                      document.getElementById(ids.phone)?.focus();
                    },
                  })
            }
          />
        ) : null}
        {edit ? (
          <OwnerEditForm
            words={words}
            edit={edit}
            setEdit={setEdit}
            errors={editErrs}
            conflict={conflict ? CONTACTS_COPY.conflict.why(conflict.by) : null}
            problem={editProblem}
            busy={busy}
            saving={saving === "edit"}
            lost={lost}
            nameId={editNameId}
            // «Giữ bản của tôi»: the next «Lưu» starts from the version saved meanwhile, as on the Contacts screen.
            onKeepMine={() => {
              if (conflict) setEdit({ ...edit, version: conflict.version });
              setConflict(null);
            }}
            onUseTheirs={() => {
              closeEdit();
              setShown({});
              void load(door);
            }}
            onKeyDown={onKeyDown}
          />
        ) : null}
        {problem && !(lost && !draft) ? (
          <p data-slot="owner-problem" role="alert" className="text-sm text-destructive">
            {problem}
          </p>
        ) : null}
        {dialog}
      </>
    );

  return { title: words.title, head, body };
}
