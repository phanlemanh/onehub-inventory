"use client";

import { type ComponentProps, useEffect, useState } from "react";

import { FramedList } from "@/components/candidate/framed-list";
import { RowActions, type RecordAction } from "@/components/candidate/row-actions";

import { useWayBack } from "@/components/candidate/way-back";
import { notifyResult } from "@/components/templates/notify";
import { PageHeader } from "@/components/templates/page-header";
import { PageState } from "@/components/templates/page-state";
import type { Role } from "@/generated/ontology";
import { formatDate } from "@/lib/format";
import { MEMBERS_BASE_PATH } from "@/modules/identity";
import { MembersList, PermittedAction } from "@/modules/identity/ui";

import { MEMBERS_COPY as COPY } from "./copy";
import {
  InviteDialog,
  LockDialog,
  RemoveDialog,
  RolesDialog,
  UnlockAction,
  type InviteDraft,
  type RolesDraft,
} from "./member-dialogs";

export interface Member {
  userId: string;
  name: string;
  email: string;
  roles: Role[];
  invitedByName: string | null;
  invitedAt: string | null;
  /** Row 18a: locked in this company — the row keeps its place and says so. */
  locked: boolean;
}

export interface MembersLabels {
  /** The settings entry's name, the head of every place of it (row IA-1, design/ia.md rule T-3). */
  screen: string;
  /** The members' own name, on their framed list and after «›» in the head. */
  title: string;
  /** The company being worked in: whom an invitation lets in. */
  company: string;
  invite: string;
  /** The invite dialog's submit: its first word differs from the button that opens it (row VP13). */
  sendInvite: string;
  changeRoles: string;
  companyAdmin: string;
  roles: Record<Role, string>;
  /** Row 18a: the words of locking a member; a screen given none marks and offers no lock. */
  lock?: LockLabels;
  /** Row 18c: the words of removing a member from the company; a screen given none offers no remove. */
  remove?: RemoveLabels;
}

/** Row 18c: the concept names the remove item and its dialog use, from label() in the page. */
export interface RemoveLabels {
  /** The red, last item of a locked row's «…», and the dialog's title. */
  remove: string;
  /** The dialog's submit: a word apart from the item that opens it (button guard, rule AC-7). */
  confirmRemove: string;
  /** The sentence of a person who still holds units or contacts. */
  stillHolds: string;
  /** Where the history of the company's people is kept, named in the dialog. */
  adminLog: string;
  /** The word for a unit, which opens the dialog's third point. */
  unit: string;
}

/** Row 18a: the concept names the lock dialog and the locked tag use, from label() in the page. */
export interface LockLabels {
  lock: string;
  /** The lock dialog's submit: a word apart from the opener (button guard, rule AC-7). */
  confirmLock: string;
  unlock: string;
  locked: string;
  teamLead: string;
  handOver: string;
}

/** Grey rows while the list is on its way (row NQ-C, AC-10). */
const WAITING_ROWS = 4;

type Load = { kind: "loading" } | { kind: "error" } | { kind: "ready"; members: Member[] };

/** The list with one person's roles replaced: a dialog opened before the list is read again starts from them. */
function withRoles(load: Load, userId: string, roles: Role[]): Load {
  if (load.kind !== "ready") return load;
  return {
    kind: "ready",
    members: load.members.map((m) => (m.userId === userId ? { ...m, roles } : m)),
  };
}

/** The people of the company in one framed list (ReUI solution-users-8, row 9c), with the invite button at the head. */
export function MembersScreen({ labels }: { labels: MembersLabels }) {
  const [load, setLoad] = useState<Load>({ kind: "loading" });

  const [tick, setTick] = useState(0);
  const reload = () => setTick((t) => t + 1);

  useEffect(() => {
    let alive = true;
    fetch(MEMBERS_BASE_PATH, { cache: "no-store" })
      .then(async (res) => {
        if (!res.ok) throw new Error(String(res.status));
        return ((await res.json()) as { members: Member[] }).members;
      })
      .then(
        (members) => alive && setLoad({ kind: "ready", members }),
        () => alive && setLoad({ kind: "error" }),
      );
    return () => {
      alive = false;
    };
  }, [tick]);

  const invite = useWayBack<InviteDraft>();
  const onInvited = (name: string) => {
    notifyResult({ message: COPY.invited(name) });
    reload();
  };
  const roles = useWayBack<RolesDraft>();
  /** What a save of one person's roles does to the list, from the row's box or from one opened again. */
  const rolesOf = (m: Member) => ({
    onLeft: roles.offer,
    onRoles: (held: Role[]) => setLoad((now) => withRoles(now, m.userId, held)),
    onSaved: () => {
      notifyResult({ message: COPY.rolesChanged(m.name) });
      reload();
    },
  });
  const header = (
    <>
      <PageHeader
        title={labels.screen}
        action={
          <PermittedAction action="inviteMember">
            <InviteDialog labels={labels} onInvited={onInvited} onLeft={invite.offer} />
          </PermittedAction>
        }
      />
      {invite.back ? (
        <PermittedAction action="inviteMember">
          <InviteDialog
            key={invite.back.n}
            labels={labels}
            onInvited={onInvited}
            start={invite.back}
            onLeft={invite.offer}
            onClose={invite.close}
          />
        </PermittedAction>
      ) : null}
      {roles.back ? (
        <PermittedAction action="changeMemberRoles">
          <RolesDialog
            key={roles.back.n}
            member={roles.back.draft.member}
            labels={labels}
            open
            onOpenChange={(open) => (open ? undefined : roles.close())}
            start={roles.back}
            {...rolesOf(roles.back.draft.member)}
          />
        </PermittedAction>
      ) : null}
    </>
  );

  if (load.kind === "loading")
    return (
      <div className="flex flex-col gap-6" data-state="loading">
        {header}
        <div className="onehub-reveal-after-1s" aria-hidden="true">
          <FramedList title={labels.title} rows={[]} waiting={WAITING_ROWS} />
        </div>
      </div>
    );

  if (load.kind === "error")
    return (
      <div className="flex flex-col gap-6" data-state="error">
        {header}
        <PageState
          kind="error"
          onRetry={() => {
            setLoad({ kind: "loading" });
            reload();
          }}
        />
      </div>
    );

  return (
    <div className="flex flex-col gap-6" data-state="ready">
      {header}
      <MembersList
        members={load.members}
        title={labels.title}
        count={COPY.peopleCount(load.members.length)}
        invited={(m) =>
          `${COPY.columns.invited}: ${COPY.invitedBy(m.invitedByName, formatDate(m.invitedAt))}`
        }
        roleLabels={labels.roles}
        lockedLabel={labels.lock?.locked}
        action={(m) => (
          <MemberActions
            member={m}
            labels={labels}
            roles={rolesOf(m)}
            // Roles chosen for this person and not saved: their box opens on them, as from the banner.
            onAgain={() => roles.resume((draft) => draft.member.userId === m.userId)}
            onDone={reload}
          />
        )}
        controlBesideName
      />
    </div>
  );
}

type Open = "roles" | "lock" | "remove" | null;

/**
 * Row 18c (the «…» rule, design/behaviors.md; owner's option B): the things a person can do to one member sit in one
 * «…» at the end of the row — change roles, then lock (a working member) or unlock (a locked one), then, apart and in
 * red, remove from the company (a locked member only). Each item opens its own dialog, or unlocks in one step; each
 * dialog stands in the permission door of its action, and an action the session may not run is not in the menu.
 */
function MemberActions({
  member,
  labels,
  roles,
  onAgain,
  onDone,
}: {
  member: Member;
  labels: MembersLabels;
  roles: Pick<ComponentProps<typeof RolesDialog>, "onRoles" | "onSaved" | "onLeft">;
  onAgain: () => boolean;
  onDone: () => void;
}) {
  const [open, setOpen] = useState<Open>(null);
  const [unlock, setUnlock] = useState(0);
  const { lock, remove } = labels;
  const show = (which: Exclude<Open, null>) => (next: boolean) => setOpen(next ? which : null);

  const actions: RecordAction[] = [
    {
      action: "changeMemberRoles",
      label: labels.changeRoles,
      onSelect: () => (onAgain() ? undefined : setOpen("roles")),
    },
    ...(lock && !member.locked
      ? [{ action: "lockMember", label: lock.lock, onSelect: () => setOpen("lock") } as const]
      : []),
    ...(lock && member.locked
      ? [
          {
            action: "unlockMember",
            label: lock.unlock,
            onSelect: () => setUnlock((n) => n + 1),
          } as const,
        ]
      : []),
    ...(remove && member.locked
      ? [
          {
            action: "removeMember",
            label: remove.remove,
            danger: true,
            onSelect: () => setOpen("remove"),
          } as const,
        ]
      : []),
  ];

  return (
    <>
      <RowActions actions={actions} mine={false} title={member.name} />
      <PermittedAction action="changeMemberRoles">
        <RolesDialog
          member={member}
          labels={labels}
          open={open === "roles"}
          onOpenChange={show("roles")}
          {...roles}
        />
      </PermittedAction>
      {lock && !member.locked ? (
        <PermittedAction action="lockMember">
          <LockDialog
            member={member}
            labels={labels}
            lock={lock}
            open={open === "lock"}
            onOpenChange={show("lock")}
            onLocked={onDone}
          />
        </PermittedAction>
      ) : null}
      {lock && member.locked ? (
        <PermittedAction action="unlockMember">
          <UnlockAction member={member} labels={labels} request={unlock} onUnlocked={onDone} />
        </PermittedAction>
      ) : null}
      {remove && member.locked ? (
        <PermittedAction action="removeMember">
          <RemoveDialog
            member={member}
            labels={labels}
            remove={remove}
            open={open === "remove"}
            onOpenChange={show("remove")}
            onRemoved={onDone}
          />
        </PermittedAction>
      ) : null}
    </>
  );
}
