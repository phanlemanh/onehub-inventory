import type { Metadata } from "next";

import { FRAME_COPY } from "@/components/templates/frame-copy";
import { PageState } from "@/components/templates/page-state";
import { currentSession, databaseConfigured } from "@/modules/identity/server";

import FrameLayout from "./(app)/layout";
import ScreenNotFound from "./(app)/not-found";

export const metadata: Metadata = { title: FRAME_COPY.notFound.title };

/**
 * An address that matches no route. Next sends every unknown URL here and renders it on the server as a real 404.
 * A person signed in gets the internal not-found page inside the App Shell, with the rail and the top bar, so a person
 * who strayed goes on from where they are (owner's choice at the scope gate of row VP13, Hỏi-2). On a server with a
 * database anyone else, such as a customer with a mistyped link, gets the page with no internal frame and no internal
 * label (product invariant 3). A server without one shows its sample frame to everyone, as the internal screens do.
 */
export default async function NotFound() {
  const session = await currentSession();
  if (session?.company || !databaseConfigured()) {
    return (
      <FrameLayout>
        <ScreenNotFound />
      </FrameLayout>
    );
  }
  return (
    <main className="flex min-h-svh p-4">
      <PageState kind="not-found" />
    </main>
  );
}
