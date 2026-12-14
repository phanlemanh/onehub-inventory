"use client";

import { useEffect, useState } from "react";

import { notifyResult } from "@/components/templates/notify";
import { PageHeader } from "@/components/templates/page-header";
import { PageSkeleton } from "@/components/templates/page-skeleton";
import { PageState } from "@/components/templates/page-state";
import type { Role } from "@/generated/ontology";
import { formatDate } from "@/lib/format";
import { MEMBERS_BASE_PATH } from "@/modules/identity";
import { MembersList, PermittedAction } from "@/modules/identity/ui";

import { MEMBERS_COPY as COPY } from "./copy";
import { InviteDialog, LOCK_SLOT, LockDialog, RolesDialog, UnlockButton } from "./member-dialogs";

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

type Load = { kind: "loading" } | { kind: "error" } | { kind: "ready"; members: Member[] };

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

  const header = (
    <PageHeader
      title={labels.screen}
      action={
        <PermittedAction action="inviteMember">
          <InviteDialog
            labels={labels}
            onInvited={(name) => {
              notifyResult({ message: COPY.invited(name) });
              reload();
            }}
          />
        </PermittedAction>
      }
    />
  );

  if (load.kind === "loading")
    return (
      <div className="flex flex-col gap-6" data-state="loading">
        {header}
        <PageSkeleton />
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

  const changeRoles = (m: Member) => (
    <PermittedAction action="changeMemberRoles">
      <RolesDialog
        member={m}
        labels={labels}
        onSaved={() => {
          notifyResult({ message: COPY.rolesChanged(m.name) });
          reload();
        }}
      />
    </PermittedAction>
  );

  // Row 18a (Hỏi-A, kept by the owner): «lock» opens a dialog from the row; a locked row offers «unlock», one step.
  const lockAction = (m: Member, lock: LockLabels) =>
    m.locked ? (
      <PermittedAction action="unlockMember">
        <span className={LOCK_SLOT}>
          <UnlockButton member={m} labels={labels} lock={lock} onUnlocked={reload} />
        </span>
      </PermittedAction>
    ) : (
      <PermittedAction action="lockMember">
        <span className={LOCK_SLOT}>
          <LockDialog member={m} labels={labels} lock={lock} onLocked={reload} />
        </span>
      </PermittedAction>
    );
  const { lock } = labels;
  const rowAction = (m: Member) =>
    lock ? (
      <>
        {changeRoles(m)}
        {lockAction(m, lock)}
      </>
    ) : (
      changeRoles(m)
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
        action={rowAction}
        controlWidth={lock ? "fit" : "fixed"}
      />
    </div>
  );
}
