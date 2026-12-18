import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { loginHref, PageState } from "@/components/templates/page-state";
import { label } from "@/modules/company-config";
import { allowedScope, ROLES } from "@/modules/identity";
import { currentSession } from "@/modules/identity/server";

import { MEMBERS_HREF } from "../routes";

import { MEMBERS_COPY } from "./copy";
import { MembersScreen } from "./members-screen";

export const metadata: Metadata = { title: label("Member") };

/** Whoever the permission table gives listMembers sees the people of the company; anyone else sees «not allowed». */
export default async function Page() {
  const session = await currentSession();
  if (!session?.company) redirect(loginHref(MEMBERS_HREF));
  const admin = label("CompanyAdmin");
  if (allowedScope(session.roles, "listMembers") === null) {
    return <PageState kind="forbidden" homeHref="/" />;
  }
  return (
    <MembersScreen
      labels={{
        screen: label("Settings"),
        title: label("Member"),
        company: session.company.name,
        invite: label("Invite"),
        sendInvite: label("SendInvite"),
        changeRoles: label("ChangeRoles"),
        companyAdmin: admin,
        lock: {
          lock: label("LockMember"),
          confirmLock: label("ConfirmLock"),
          unlock: label("UnlockMember"),
          locked: label("MemberLocked"),
          teamLead: label("TeamLead"),
          handOver: label("HandOverMember"),
        },
        remove: {
          remove: label("RemoveMember"),
          confirmRemove: label("ConfirmRemoveMember"),
          stillHolds: MEMBERS_COPY.removeStillHolds(label("TeamLead")),
          adminLog: label("AdminLog"),
          unit: label("Unit"),
        },
        roles: Object.fromEntries(ROLES.map((r) => [r, label(r)])) as Record<
          (typeof ROLES)[number],
          string
        >,
      }}
    />
  );
}
