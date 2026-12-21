"use client";

// Row 18d (nhan-can-va-doi-nguoi-giu): the claim button (ClaimListing) at the foot of the record of a unit nobody keeps, for a list agent. It
// writes at once, with no confirming box (design.md §4: a team lead can change the keeper back at any time); while it
// sends, the button is off and reads «Đang lưu…». A unit someone claimed a moment before says who, and the page reads
// the new keeper again, so the foot becomes the ask button with that name.
import { HandIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";

import { useActionPermission } from "@/components/candidate/action-permission";

import { FRAME_COPY } from "@/components/templates/frame-copy";
import { notifyResult } from "@/components/templates/notify";
import { Button } from "@/components/ui/button";
import { failureOfStatus } from "@/lib/write-failure";
import { PermittedAction } from "@/modules/identity/ui";

import { KEEPER_COPY } from "./keeper-copy";

/** What a claim came back with. */
export type ClaimOutcome =
  | { kind: "ok" }
  | { kind: "taken"; name: string }
  | { kind: "closed" | "gone" | "refused" | "expired" | "offline" | "failed" };

/** POST /api/v1/listings/[id]/claim, read into one outcome; never throws. */
export async function claimOverHttp(
  id: string,
  send: (input: string, init: RequestInit) => Promise<Response> = (input, init) =>
    fetch(input, init),
): Promise<ClaimOutcome> {
  if (typeof navigator !== "undefined" && navigator.onLine === false) return { kind: "offline" };
  let res: Response;
  try {
    res = await send(`/api/v1/listings/${encodeURIComponent(id)}/claim`, { method: "POST" });
  } catch {
    return { kind: "offline" };
  }
  if (res.ok) return { kind: "ok" };
  const body = (await res.json().catch(() => null)) as {
    error?: string;
    keeper?: { name?: string };
  } | null;
  switch (failureOfStatus(res.status)) {
    case "expired":
      return { kind: "expired" };
    case "refused":
      return { kind: "refused" };
    case "conflict":
      if (body?.error === "taken") return { kind: "taken", name: body.keeper?.name ?? "" };
      if (body?.error === "closed") return { kind: "closed" };
      if (body?.error === "not-found") return { kind: "gone" };
      return { kind: "failed" };
    case "invalid":
    case "fault":
      return { kind: "failed" };
  }
}

/** The one sentence a claim leaves, by outcome (design.md §3, ST-inventory-nhan-can and -tre). */
export function claimWords(outcome: ClaimOutcome, unit: string): string {
  switch (outcome.kind) {
    case "ok":
      return KEEPER_COPY.claimed(unit);
    case "taken":
      return KEEPER_COPY.claimedLate(unit, outcome.name);
    case "closed":
      return KEEPER_COPY.closed(unit);
    case "gone":
      return KEEPER_COPY.gone(unit);
    case "refused":
      return FRAME_COPY.refusedAction;
    case "expired":
    case "failed":
      return KEEPER_COPY.claimFailed(unit);
    case "offline":
      return KEEPER_COPY.offline;
  }
}

/**
 * The page's «read again»: the app router's refresh. A record drawn outside the app router (a check that renders the
 * inventory record alone) has none, and reads the whole page again instead.
 */
export function useReadAgain(): () => void {
  try {
    const router = useRouter();
    return () => router.refresh();
  } catch {
    return () => window.location.reload();
  }
}

/** The foot of an unkept unit's record for a person who may claim it. */
export function ClaimFooter({
  listingId,
  unit,
  claim = claimOverHttp,
}: {
  listingId: string;
  /** The unit's number, as the sentences name it. */
  unit: string;
  claim?: (id: string) => Promise<ClaimOutcome>;
}) {
  const readAgain = useReadAgain();
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState<string | null>(null);

  const press = async () => {
    setSending(true);
    setFailed(null);
    const outcome = await claim(listingId);
    setSending(false);
    if (outcome.kind === "ok" || outcome.kind === "taken") {
      notifyResult({ message: claimWords(outcome, unit) });
      readAgain();
      return;
    }
    setFailed(claimWords(outcome, unit));
    if (outcome.kind === "closed" || outcome.kind === "gone") readAgain();
  };

  return (
    <div data-slot="record-footer" className="flex flex-col gap-2 border-t bg-background p-4">
      <PermittedAction action="claimListing">
        <Button
          size="lg"
          className="w-full"
          data-action="claimListing"
          data-slot="claim-listing"
          disabled={sending}
          onClick={() => void press()}
        >
          <HandIcon aria-hidden="true" />
          {sending ? KEEPER_COPY.saving : KEEPER_COPY.claim()}
        </Button>
      </PermittedAction>
      {failed === null ? null : (
        <p role="alert" className="text-sm text-destructive">
          {failed}
        </p>
      )}
    </div>
  );
}

/**
 * The foot of an open unit nobody keeps: the claim button for a person the permission table lets claim it, otherwise
 * `fallback` (the ask foot, which says in one quiet line that nobody keeps the unit).
 */
export function UnkeptFoot({
  listingId,
  unit,
  fallback,
}: {
  listingId: string;
  unit: string;
  fallback: ReactNode;
}) {
  const permitted = useActionPermission();
  if (!permitted("claimListing", true)) return <>{fallback}</>;
  return <ClaimFooter listingId={listingId} unit={unit} />;
}
