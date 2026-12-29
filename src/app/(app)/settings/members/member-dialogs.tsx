"use client";

import { useRouter } from "next/navigation";
import { useEffect, useEffectEvent, useId, useRef, useState } from "react";

import { FormDialog } from "@/components/candidate/form-dialog";
import { useOpenings } from "@/components/candidate/late-answer";
import { canSendAgain, type WayBackProps } from "@/components/candidate/way-back";
import { Badge } from "@/components/reui/badge";
import { FRAME_COPY } from "@/components/templates/frame-copy";
import {
  dismissStaying,
  type Notice,
  notify,
  notifyResult,
  notifyScreenStaying,
  sentences,
  type StayingNotice,
} from "@/components/templates/notify";
import {
  clearScreenBanner,
  getScreenBanner,
  type ScreenBannerState,
  showScreenBanner,
} from "@/components/templates/screen-banner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldError, FieldLabel, FieldLegend, FieldSet } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import type { Role } from "@/generated/ontology";
import { MEMBER_NAME_MAX, MEMBERS_BASE_PATH, ROLES } from "@/modules/identity";

import { lockRefusal, MEMBERS_COPY as COPY, removeRefusal } from "./copy";
import type { LockLabels, Member, MembersLabels, RemoveLabels } from "./members-screen";

/** A sentence of the copy as the banner takes it: the first one is its title, and the banner adds the full stop. */
function asNotice(sentences: string): Notice {
  const [first = "", ...rest] = sentences.split(". ");
  return { message: first.replace(/\.$/, ""), detail: rest.join(". ") };
}

/**
 * Says a refusal that no dialog can show, in the banner. The banner has one place: another work's «not saved» keeps its
 * only «Thử lại» there, and another member's refusal is told nowhere else, so neither is replaced; and once the person
 * left the screen nothing here could take a banner down again. In these cases a toast says the same words.
 * What this put up goes when `until` changes or the person leaves the screen, and only then: a banner of someone else is
 * never taken down here.
 */
function useTell(until: unknown) {
  const onScreen = useRef(true);
  const said = useRef<ScreenBannerState | null>(null);
  useEffect(() => {
    onScreen.current = true;
    return () => {
      onScreen.current = false;
    };
  }, []);
  useEffect(
    () => () => {
      if (said.current && getScreenBanner() === said.current) clearScreenBanner();
      said.current = null;
    },
    [until],
  );
  /** Another work's words, or another member's, have the banner. */
  const taken = () => {
    const now = getScreenBanner();
    return !!now && now !== said.current && ["save-failed", "other"].includes(now.kind ?? "");
  };
  /** `lost`: the answer did not come. The frame's «no network» then says enough, and leaves when the network is back. */
  function tell(notice: Notice, lost = false) {
    const before = getScreenBanner();
    if (!onScreen.current || taken()) notify("result", { message: sentences(notice) });
    else if (!lost) notify("screen", notice);
    else if (before?.kind !== "offline")
      showScreenBanner({ kind: "offline", title: FRAME_COPY.offline.title, detail: "" });
    const now = getScreenBanner();
    if (now !== before) said.current = now;
  }
  return { tell, taken, onScreen };
}

/** The body of a refused change of roles; `roles` are the ones held now. */
type Refusal = { error?: string; roles?: Role[] };

const EMAIL_SHAPE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * A 403 from the server (row 9e): the dialog shows the «not allowed» sentence, apart from the general error, and when
 * it closes the page refreshes, so the frame and its buttons follow the permission table again.
 */
function useRefusal(): { refused: () => void; onClose: () => void; is: boolean } {
  const router = useRouter();
  const [is, setIs] = useState(false);
  return {
    is,
    refused: () => setIs(true),
    onClose: () => {
      if (!is) return;
      setIs(false);
      router.refresh();
    },
  };
}

/**
 * Row 18c (the «…» rule): a dialog opened from an item of the row's «…» is given `open` and `onOpenChange` and has no
 * button of its own; without them it keeps its own button and state, as before.
 */
type Opened = { open?: boolean; onOpenChange?: (open: boolean) => void };
function useOpened(given: Opened): [boolean, (open: boolean) => void, boolean] {
  const [own, setOwn] = useState(false);
  const controlled = given.open !== undefined;
  return [
    controlled ? given.open! : own,
    (next) => (controlled ? given.onOpenChange?.(next) : setOwn(next)),
    controlled,
  ];
}

/** Four checkboxes in register order; the set is what is checked. */
function RolePicker({
  value,
  onChange,
  labels,
  error,
  readOnly,
}: {
  value: Role[];
  onChange: (roles: Role[]) => void;
  labels: MembersLabels;
  error?: string | undefined;
  readOnly?: boolean | undefined;
}) {
  const base = useId();
  return (
    <FieldSet>
      <FieldLegend variant="label">{COPY.rolesLabel}</FieldLegend>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {ROLES.map((r) => (
          <Field key={r} orientation="horizontal">
            <Checkbox
              id={`${base}-${r}`}
              name="roles"
              value={r}
              checked={value.includes(r)}
              readOnly={readOnly}
              aria-invalid={error ? true : undefined}
              onCheckedChange={(on) =>
                onChange(ROLES.filter((x) => (x === r ? on : value.includes(x))))
              }
            />
            <FieldLabel htmlFor={`${base}-${r}`}>{labels.roles[r]}</FieldLabel>
          </Field>
        ))}
      </div>
      {error ? <FieldError>{error}</FieldError> : null}
    </FieldSet>
  );
}

/** What the invite dialog held when it was left. */
export interface InviteDraft {
  email: string;
  name: string;
  roles: Role[];
}

/**
 * «Invite»: email, the company's name for the person, roles. One press sends one invitation mail. Opened again on words
 * that were not sent (`start`) it has no button of its own, and says when it is closed.
 */
export function InviteDialog({
  labels,
  onInvited,
  start,
  onLeft,
  onClose,
}: WayBackProps<InviteDraft> & {
  labels: MembersLabels;
  onInvited: (name: string) => void;
  onClose?: () => void;
}) {
  const id = useId();
  const [open, setOpen] = useState(start !== undefined);
  const [email, setEmail] = useState(start?.draft.email ?? "");
  const [name, setName] = useState(start?.draft.name ?? "");
  const [roles, setRoles] = useState<Role[]>(start?.draft.roles ?? []);
  const [errors, setErrors] = useState<{
    email?: string;
    name?: string;
    roles?: string;
    form?: string;
  }>(start?.errors ?? {});
  const [busy, setBusy] = useState(false);
  const refusal = useRefusal();
  // Left while the invitation is sent and opened for the next person: the answer is told, and touches that box alone.
  const openings = useOpenings();

  function reset() {
    openings.turn();
    setBusy(false);
    setEmail("");
    setName("");
    setRoles([]);
    setErrors({});
  }

  async function submit() {
    const cleanEmail = email.trim().toLowerCase();
    const cleanName = name.trim();
    const found = {
      ...(cleanEmail === ""
        ? { email: COPY.emailEmpty }
        : EMAIL_SHAPE.test(cleanEmail)
          ? {}
          : { email: COPY.emailInvalid }),
      ...(cleanName ? {} : { name: COPY.nameEmpty }),
      ...(roles.length ? {} : { roles: COPY.rolesEmpty }),
    };
    setErrors(found);
    if (Object.keys(found).length) return;
    setBusy(true);
    const still = openings.sent();
    const fail = (why: { email?: string; form?: string }, status = 0) => {
      if (still()) setErrors(why);
      else if (!onLeft || !canSendAgain(status))
        tellLeft(cleanName, why.email ?? why.form ?? COPY.failed);
      else
        onLeft({
          name: cleanName,
          message: leftWords(cleanName, why.email ?? why.form ?? COPY.failed),
          draft: { email, name, roles },
          errors: why,
        });
    };
    try {
      const res = await fetch(MEMBERS_BASE_PATH, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email: cleanEmail, name: cleanName, roles }),
      });
      if (res.ok) {
        if (still()) {
          setOpen(false);
          reset();
          onClose?.();
        }
        onInvited(cleanName);
      } else if (res.status === 409) fail({ email: COPY.alreadyMember });
      else if (res.status === 400) fail({ email: COPY.emailInvalid });
      else if (res.status === 403) {
        if (still()) refusal.refused();
        fail({ form: FRAME_COPY.refusedAction }, res.status);
      } else fail({ form: COPY.failed }, res.status);
    } catch {
      fail({ form: COPY.failed });
    } finally {
      if (still()) setBusy(false);
    }
  }

  return (
    <FormDialog
      box="typed"
      slot="invite-dialog"
      {...(start ? {} : { trigger: { render: <Button size="sm" />, label: labels.invite } })}
      resumed={start !== undefined}
      badge={
        <Badge size="sm" variant="warning-light">
          {labels.company}
        </Badge>
      }
      title={labels.invite}
      description={COPY.inviteDescription}
      submitLabel={labels.sendInvite}
      busyLabel={COPY.sending}
      busy={busy}
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) {
          reset();
          refusal.onClose();
          onClose?.();
        }
      }}
      onSubmit={() => void submit()}
      formError={errors.form}
      refused={refusal.is}
    >
      <Field data-invalid={errors.email ? true : undefined}>
        <FieldLabel htmlFor={`${id}-email`}>{COPY.emailLabel}</FieldLabel>
        <Input
          id={`${id}-email`}
          type="email"
          autoComplete="off"
          value={email}
          readOnly={busy}
          aria-invalid={errors.email ? true : undefined}
          aria-describedby={errors.email ? `${id}-email-error` : undefined}
          onChange={(e) => setEmail(e.target.value)}
        />
        {errors.email ? <FieldError id={`${id}-email-error`}>{errors.email}</FieldError> : null}
      </Field>
      <Field data-invalid={errors.name ? true : undefined}>
        <FieldLabel htmlFor={`${id}-name`}>{COPY.nameLabel}</FieldLabel>
        <Input
          id={`${id}-name`}
          autoComplete="off"
          maxLength={MEMBER_NAME_MAX}
          value={name}
          readOnly={busy}
          aria-invalid={errors.name ? true : undefined}
          onChange={(e) => setName(e.target.value)}
        />
        {errors.name ? <FieldError>{errors.name}</FieldError> : null}
      </Field>
      <RolePicker
        value={roles}
        onChange={setRoles}
        labels={labels}
        readOnly={busy}
        error={errors.roles}
      />
    </FormDialog>
  );
}

/** What a dialog left while it was sent did not do, by the name of the person: the dialog open now is another (row NQ-B). */
function tellLeft(name: string, why: string) {
  notifyResult({ message: leftWords(name, why) });
}
function leftWords(name: string, why: string): string {
  return `${name}: ${why === COPY.failed ? COPY.failedLater : why}`;
}

/** The roles chosen for one member, and the ones they held when the box was opened: the server still compares those. */
export interface RolesDraft {
  member: Member;
  seen: Role[];
  roles: Role[];
}

const sameRoles = (a: readonly Role[], b: readonly Role[]) =>
  a.length === b.length && a.every((r) => b.includes(r));

/**
 * «Change roles» of one member; the last company admin cannot drop the role. The send carries the roles this dialog
 * opened with (`seen`), whatever the list behind it reads meanwhile. Another person changed them first: the server
 * refuses, the dialog stays with the roles held now, and `onRoles` gives them to the row, as it does after a save.
 * Left while it was sent, its refusal stands in the banner with the way back to the roles chosen (`onLeft`).
 */
export function RolesDialog({
  member,
  labels,
  onRoles,
  onSaved,
  start: again,
  onLeft,
  ...given
}: {
  member: Member;
  labels: MembersLabels;
  onRoles: (roles: Role[]) => void;
  onSaved: () => void;
} & Opened &
  WayBackProps<RolesDraft>) {
  const [open, setOpen, controlled] = useOpened(given);
  const [roles, setRoles] = useState<Role[]>(again?.draft.roles ?? member.roles);
  const [seen, setSeen] = useState<Role[]>(again?.draft.seen ?? member.roles);
  // The server refused once because the roles had changed: the boxes hold the new ones until the person picks again.
  const [stale, setStale] = useState(false);
  function start() {
    setRoles(member.roles);
    setSeen(member.roles);
    setStale(false);
  }
  // Opened from the row's «…» (row 18c): start from the member's roles as the list shows them now.
  const [shown, setShown] = useState(open);
  if (open !== shown) {
    setShown(open);
    if (open) start();
  }
  const [errors, setErrors] = useState<{ roles?: string; form?: string }>(again?.errors ?? {});
  const [busy, setBusy] = useState(false);
  const refusal = useRefusal();
  // The dialog can be closed while the save is on its way: its refusal is then said in the screen banner, never lost.
  const openNow = useRef(open);
  const { tell, taken, onScreen } = useTell(open);
  useEffect(() => {
    openNow.current = open;
  }, [open]);
  /**
   * `over`: the same roles sent again would be refused again, so there is no way back to them. `mine`: the box is still
   * the one that sent; opened again since, it holds other roles, and the ones sent go to the way back, never into it.
   */
  function refuse(
    inside: { roles: string } | { form: string },
    notice: Notice,
    { over, mine }: { over: boolean; mine: boolean },
  ) {
    const shown = openNow.current && onScreen.current;
    if (shown && (mine || over || !onLeft)) setErrors(inside);
    else if (over || !onLeft) tell(notice);
    else leave(inside, notice, taken() ? undefined : (stay) => notifyScreenStaying(notice, stay));
  }
  /** Says it with the way back: as `say` does, or among the notices that stay. */
  function leave(
    errors: Record<string, string>,
    notice: Notice,
    say?: (stay: StayingNotice) => () => void,
  ) {
    onLeft?.({
      draft: { member, seen, roles },
      errors,
      name: member.name,
      message: sentences(notice),
      there: () => stillMember(member.userId),
      ...(say ? { tell: say } : {}),
    });
  }
  /**
   * The answer was lost: «no network» in the banner, and the way back beside it, never in it, as the banner leaves when
   * the network is back. The browser may not have noticed a thing, and then nothing else takes that banner down: it goes
   * with the way back.
   */
  function leaveUnknown(unknown: Notice) {
    const before = getScreenBanner();
    if (onScreen.current && !taken()) tell(unknown, true);
    const put = getScreenBanner();
    const message = `${unknown.message}.`;
    leave({ form: COPY.failed }, { message }, (stay) => {
      notifyResult({ message, stay });
      return () => {
        dismissStaying(stay.id);
        if (put && put !== before && getScreenBanner() === put) clearScreenBanner();
      };
    });
  }
  // Opened again since the send, the box stays: a save that went through closes only the one that sent it (row NQ-B).
  const openings = useOpenings();

  async function submit() {
    if (!roles.length) {
      setErrors({ roles: COPY.rolesEmpty });
      return;
    }
    if (stale && sameRoles(roles, seen)) {
      setErrors({ roles: COPY.rolesStale });
      return;
    }
    setBusy(true);
    const still = openings.sent();
    try {
      const res = await fetch(`${MEMBERS_BASE_PATH}/${member.userId}/roles`, {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ seen, roles }),
      });
      if (res.ok) {
        if (still()) {
          setOpen(false);
          setErrors({});
        }
        // A box opened since holds the roles of before this save: sent as `seen`, they would read as another person's change.
        setSeen(roles);
        setRoles(roles);
        onRoles(roles);
        onSaved();
        return;
      }
      // One status, 409, has two reasons: the code of the body says which.
      const answer: Refusal = res.status === 409 ? await res.json().catch(() => ({})) : {};
      if (answer.error === "conflict" && answer.roles) {
        setSeen(answer.roles);
        setRoles(answer.roles);
        setStale(true);
        refuse({ roles: COPY.rolesStale }, COPY.rolesNotSaved(member.name, labels.changeRoles), {
          over: true,
          mine: still(),
        });
        onRoles(answer.roles);
      } else if (answer.error === "last-admin") {
        const why = COPY.lastAdmin(labels.companyAdmin);
        refuse({ roles: why }, asNotice(onLeft ? leftWords(member.name, why) : why), {
          over: false,
          mine: still(),
        });
      } else if (res.status === 403) {
        if (openNow.current && onScreen.current) refusal.refused();
        refuse({ form: FRAME_COPY.refusedAction }, asNotice(FRAME_COPY.refusedAction), {
          over: true,
          mine: still(),
        });
      } else if (res.status === 401) {
        const { title, next } = FRAME_COPY.sessionExpired;
        refuse(
          { form: COPY.failed },
          { message: title, detail: next },
          { over: true, mine: still() },
        );
      } else
        refuse({ form: COPY.failed }, asNotice(COPY.rolesServerFailed(member.name)), {
          over: false,
          mine: still(),
        });
    } catch {
      // The answer was lost, not the change: outside the dialog nothing says whether it was saved.
      const unknown = COPY.rolesUnknown(member.name, labels.changeRoles);
      if (openNow.current && onScreen.current && (still() || !onLeft))
        setErrors({ form: COPY.failed });
      else if (!onLeft) tell(unknown, true);
      else leaveUnknown(unknown);
    } finally {
      setBusy(false);
    }
  }

  return (
    <FormDialog
      box="typed"
      slot="roles-dialog"
      {...(controlled
        ? {}
        : {
            trigger: {
              render: (
                <Button
                  variant="outline"
                  size="sm"
                  aria-label={`${labels.changeRoles} · ${member.name}`}
                />
              ),
              label: labels.changeRoles,
            },
          })}
      title={`${labels.changeRoles} · ${member.name}`}
      description={COPY.rolesDescription(member.name)}
      submitLabel={COPY.save}
      busyLabel={COPY.saving}
      busy={busy}
      open={open}
      onOpenChange={(next) => {
        openings.turn();
        setOpen(next);
        if (!next) refusal.onClose();
        start();
        setErrors({});
      }}
      resumed={again !== undefined}
      // Nothing of the person's own is lost while the boxes still hold the roles the server gave.
      askBeforeDiscard={!sameRoles(roles, seen)}
      onSubmit={() => void submit()}
      formError={errors.form}
      refused={refusal.is}
    >
      <RolePicker
        value={roles}
        onChange={(next) => {
          setRoles(next);
          // The sentence speaks of the boxes as they were: it goes with the first new choice.
          setErrors(({ form }) => (form ? { form } : {}));
        }}
        labels={labels}
        error={errors.roles}
        // What goes out is the set at the press of «Lưu»: a choice made while it is on its way would be lost unsaid.
        // Read only and not disabled: a disabled box drops the focus of a person who pressed Enter on it.
        readOnly={busy}
      />
    </FormDialog>
  );
}

/** Whether the person is still in the company; null when the server does not say. */
async function stillMember(userId: string): Promise<boolean | null> {
  const res = await fetch(MEMBERS_BASE_PATH, { cache: "no-store" });
  if (!res.ok) return null;
  return ((await res.json()) as { members: Member[] }).members.some((m) => m.userId === userId);
}

async function errorCode(res: Response): Promise<string | undefined> {
  try {
    return ((await res.json()) as { error?: string }).error;
  } catch {
    return undefined;
  }
}

/**
 * Row 18a: «Lock» of one member. The dialog says three things and no count; a refusal of the server (self, the last
 * company admin, a row that changed meanwhile) shows its sentence from the copy, never the raw code.
 */
export function LockDialog({
  member,
  labels,
  lock,
  onLocked,
  ...given
}: {
  member: Member;
  labels: MembersLabels;
  lock: LockLabels;
  onLocked: () => void;
} & Opened) {
  const [open, setOpen, controlled] = useOpened(given);
  const [error, setError] = useState<string | undefined>();
  const [busy, setBusy] = useState(false);
  const refusal = useRefusal();
  const openings = useOpenings();

  async function submit() {
    setBusy(true);
    const still = openings.sent();
    const fail = (why: string) => {
      if (still()) setError(why);
      else tellLeft(member.name, why);
    };
    try {
      const res = await fetch(`${MEMBERS_BASE_PATH}/${member.userId}/lock`, { method: "POST" });
      if (res.ok) {
        if (still()) {
          setOpen(false);
          setError(undefined);
        }
        notifyResult({ message: COPY.lockedDone(lock.locked, member.name) });
        onLocked();
      } else if (res.status === 403) {
        if (still()) refusal.refused();
        fail(FRAME_COPY.refusedAction);
      } else fail(lockRefusal(await errorCode(res), labels.companyAdmin));
    } catch {
      fail(COPY.failed);
    } finally {
      setBusy(false);
    }
  }

  return (
    <FormDialog
      box="answer"
      slot="lock-dialog"
      {...(controlled
        ? {}
        : {
            trigger: {
              render: (
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full"
                  aria-label={`${lock.lock} · ${member.name}`}
                />
              ),
              label: lock.lock,
            },
          })}
      title={`${lock.lock} · ${member.name}`}
      description={COPY.lockLead(member.name)}
      submitLabel={lock.confirmLock}
      irreversible={member.userId}
      busyLabel={COPY.locking}
      busy={busy}
      open={open}
      onOpenChange={(next) => {
        openings.turn();
        setOpen(next);
        if (!next) refusal.onClose();
        setError(undefined);
      }}
      onSubmit={() => void submit()}
      formError={error}
      refused={refusal.is}
    >
      <ul className="flex list-disc flex-col gap-2 ps-5 text-sm" data-slot="lock-points">
        {COPY.lockPoints(member.name, labels.company, lock.teamLead, lock.handOver).map((p) => (
          <li key={p}>{p}</li>
        ))}
      </ul>
    </FormDialog>
  );
}

/**
 * Row 18a: «Unlock» is one step, no dialog; the result is a toast, a refusal a banner with its sentence. Row 18c: it is an
 * item of the row's «…», so it has no button of its own — each new `request` (a count the item raises) runs it once.
 */
export function UnlockAction({
  member,
  labels,
  request,
  onUnlocked,
}: {
  member: Member;
  labels: MembersLabels;
  request: number;
  onUnlocked: () => void;
}) {
  const router = useRouter();
  const ran = useRef(request);
  // A second unlock request while the first is on its way sends nothing, as the remove dialog's submit.
  const sending = useRef(false);
  const { tell } = useTell(request);
  const refuse = useEffectEvent((why: string) =>
    tell(asNotice(why === COPY.failed ? COPY.unlockFailed(member.name) : why)),
  );
  const lost = useEffectEvent(() => tell(COPY.unlockUnknown(member.name, labels.title)));

  useEffect(() => {
    if (request === ran.current) return;
    ran.current = request;
    if (sending.current) return;
    sending.current = true;
    void (async () => {
      try {
        const res = await fetch(`${MEMBERS_BASE_PATH}/${member.userId}/unlock`, {
          method: "POST",
        });
        if (res.ok) {
          notifyResult({ message: COPY.unlockedDone(member.name) });
          onUnlocked();
        } else if (res.status === 403) {
          refuse(FRAME_COPY.refusedAction);
          router.refresh();
        } else refuse(lockRefusal(await errorCode(res), labels.companyAdmin));
      } catch {
        lost();
      } finally {
        sending.current = false;
      }
    })();
  }, [request, member, labels.companyAdmin, onUnlocked, router]);

  return null;
}

/**
 * Row 18c: «Remove from the company» of one locked member, from the last, red item of the row's «…». The dialog says
 * three things and no count. A person who still holds units or contacts gets the sentence of the labels and only
 * «Thôi» (there is nothing to try again until a team lead hands them over); a failed send keeps the dialog open with
 * «Thử lại»; a second press while the first is on its way sends nothing.
 */
export function RemoveDialog({
  member,
  labels,
  remove,
  open,
  onOpenChange,
  onRemoved,
}: {
  member: Member;
  labels: MembersLabels;
  remove: RemoveLabels;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onRemoved: () => void;
}) {
  const [error, setError] = useState<string | undefined>();
  const [held, setHeld] = useState(false);
  const [busy, setBusy] = useState(false);
  const sending = useRef(false);
  const refusal = useRefusal();
  const openings = useOpenings();

  async function submit() {
    if (sending.current) return;
    sending.current = true;
    setBusy(true);
    const still = openings.sent();
    const fail = (why: string) => {
      if (still()) setError(why);
      else tellLeft(member.name, why);
    };
    try {
      const res = await fetch(`${MEMBERS_BASE_PATH}/${member.userId}/remove`, { method: "POST" });
      if (res.ok) {
        if (still()) {
          onOpenChange(false);
          setError(undefined);
        }
        notifyResult({ message: COPY.removedDone(member.name, labels.company) });
        onRemoved();
      } else if (res.status === 403) {
        if (still()) refusal.refused();
        fail(FRAME_COPY.refusedAction);
      } else {
        const code = await errorCode(res);
        if (code === "still-holds") {
          if (still()) setHeld(true);
          fail(remove.stillHolds);
        } else fail(removeRefusal(code));
      }
    } catch {
      fail(COPY.failed);
    } finally {
      sending.current = false;
      setBusy(false);
    }
  }

  return (
    <FormDialog
      box="answer"
      slot="remove-dialog"
      title={`${remove.remove} · ${member.name}`}
      description={COPY.removeLead(member.name, labels.company)}
      submitLabel={remove.confirmRemove}
      busyLabel={COPY.removing}
      busy={busy}
      open={open}
      onOpenChange={(next) => {
        openings.turn();
        onOpenChange(next);
        if (!next) {
          refusal.onClose();
          setHeld(false);
        }
        setError(undefined);
      }}
      onSubmit={() => void submit()}
      formError={error}
      refused={refusal.is || held}
      focusCancel
      irreversible={member.userId}
    >
      <ul className="flex list-disc flex-col gap-2 ps-5 text-sm" data-slot="remove-points">
        {COPY.removePoints(member.name, labels.title, remove.adminLog, remove.unit).map((p) => (
          <li key={p}>{p}</li>
        ))}
      </ul>
    </FormDialog>
  );
}
