import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";

import { loginHref } from "@/components/templates/page-state";
import { label } from "@/modules/company-config";
import { currentSession } from "@/modules/identity/server";

export const metadata: Metadata = { title: label("PageNotFound") };

/**
 * An address no screen answers: for a person signed in, the not-found page inside the App Shell, with the rail and the
 * top bar, so a person who strayed goes on from where they are (owner's choice at the scope gate of row VP13, Hỏi-2).
 * Anyone else goes to sign-in like every internal screen, so the internal frame never reaches a visitor who is not
 * staff, such as a customer with a mistyped link (product invariant 3). The customer pages under /s will need their own.
 */
export default async function MissingPage({
  params,
}: {
  params: Promise<{ missing: string[] }>;
}): Promise<never> {
  const session = await currentSession();
  if (!session?.company) {
    const { missing } = await params;
    redirect(loginHref(`/${missing.map(encodeURIComponent).join("/")}`));
  }
  notFound();
}
