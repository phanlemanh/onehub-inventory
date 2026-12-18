"use client";

import type { ReactNode } from "react";

import { FramedList, ListFace } from "@/components/candidate/framed-list";
import { Badge } from "@/components/reui/badge";

import type { Role } from "../../../generated/ontology";

/** What one row shows: who, their email, their roles, and whether they are locked (row 18a). */
export interface ListedMember {
  userId: string;
  name: string;
  email: string;
  roles: readonly Role[];
  locked?: boolean;
}

/**
 * The people of the company on the shared framed list (row 9c): initials, name and email, who invited them, their
 * roles as tags, and the row's action at the end. No seat count, guests, invites or export: not in this product.
 */
export function MembersList<M extends ListedMember>({
  members,
  title,
  count,
  invited,
  roleLabels,
  lockedLabel,
  action,
  controlWidth = "fixed",
  controlBesideName = false,
}: {
  members: readonly M[];
  title: string;
  /** The line under the title, e.g. «9 người trong sàn». */
  count: string;
  /** The inviter column's text for one person, e.g. «Người mời: [Tên] · 10/11/2026». */
  invited: (m: M) => string;
  roleLabels: Readonly<Record<Role, string>>;
  /** Row 18a: the tag of a locked member, first among the row's tags; without it nothing marks a lock. */
  lockedLabel?: string;
  /** The row's action, at the end of the row. */
  action: (m: M) => ReactNode;
  /** Row 18a: the end column as wide as each row's actions, when a row has more than one. */
  controlWidth?: "fixed" | "fit";
  /** Row 18c: the row's «…» stays on the name's line when the frame is narrow; the tags take the next line. */
  controlBesideName?: boolean;
}) {
  return (
    <FramedList
      slot="members-frame"
      controlWidth={controlWidth}
      controlBesideName={controlBesideName}
      title={title}
      count={count}
      rows={members.map((m) => ({
        id: m.userId,
        data: { "data-member": m.email, ...(m.locked ? { "data-locked": "" } : {}) },
        main: <ListFace name={m.name} sub={m.email} />,
        secondary: invited(m),
        tags: [
          ...(m.locked && lockedLabel
            ? [
                <Badge key="locked" variant="outline" data-slot="member-locked">
                  {lockedLabel}
                </Badge>,
              ]
            : []),
          ...m.roles.map((r) => (
            <Badge key={r} variant="outline">
              {roleLabels[r]}
            </Badge>
          )),
        ],
        control: action(m),
      }))}
    />
  );
}
