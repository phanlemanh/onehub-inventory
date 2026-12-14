import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { loginHref, PageState } from "@/components/templates/page-state";
import { label } from "@/modules/company-config";
import { allowedScope } from "@/modules/identity";
import { currentSession } from "@/modules/identity/server";

import { HANDOVER_HREF } from "../routes";

import { HandoverScreen } from "./handover-screen";

export const metadata: Metadata = { title: label("HandOverMember") };

/**
 * The handover place of the settings entry (row 18a): whoever the permission table gives listHandovers sees the locked members of the
 * company and what they keep; anyone else sees «not allowed».
 */
export default async function Page() {
  const session = await currentSession();
  if (!session?.company) redirect(loginHref(HANDOVER_HREF));
  if (allowedScope(session.roles, "listHandovers") === null) {
    return <PageState kind="forbidden" homeHref="/" />;
  }
  return (
    <HandoverScreen
      labels={{
        screen: label("Settings"),
        title: label("HandOverMember"),
        handOver: label("HandOverMember"),
        undo: label("UndoHandover"),
        confirmHandOver: label("ConfirmHandover"),
        confirmUndo: label("ConfirmUndoHandover"),
        locked: label("MemberLocked"),
        listingsTo: label("ListingsReceiver"),
        contactsTo: label("ContactsReceiver"),
        listAgent: label("ListAgent"),
        company: session.company.name,
      }}
    />
  );
}
