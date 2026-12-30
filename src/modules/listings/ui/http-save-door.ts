// The real save door of a listing edit (row 10): one PATCH /api/v1/listings/<id> per change, with the version the person
// edited. Its outcomes are the ones of the sample door (row 4), so the editors do not change: saved with the listing the
// server keeps now, offline (no network, or the device says it is offline — no writes while offline), and for an answer
// that is not ok the one reading of src/lib/write-failure.ts (row 3g): session ended, refused, conflict with the listing
// as it is now, invalid with the rule the server named, or a server fault — also when a saved answer cannot be read.
//
// Row mot-lan-luu-mot-dong: a call goes with its press (record-parts/call-press-key.ts) in up to three headers; the body stays what
// it was, so a server of before that row takes it too. What the server says of the press is written on it, and the outcome
// is a conflict: to the grid the listing may have changed, only the call knows more.
import type { Listing } from "@/generated/ontology";
import { failureOfStatus } from "@/lib/write-failure";

import { ASK_HEADER, PRESS_HEADER, UNHEARD_HEADER } from "../owner-call";
import type { ReadyCondition } from "../ready";
import type { Invalid, ListingSaveDoor, SaveOutcome } from "../save-door";

import { takePress } from "./record-parts/call-press-key";

/** The save door on /api/v1. `online` says whether the device has a network. */
export function httpSaveDoor(
  env: { online: () => boolean; fetch?: typeof fetch } = { online: () => navigator.onLine },
): ListingSaveDoor {
  return {
    async save({ id, version, change, via }): Promise<SaveOutcome> {
      // Taken by every save of the unit, and used by a call alone: none is left for a later one.
      const handed = takePress(id);
      const press = change.field === "call" ? handed : undefined;
      if (!env.online()) return { kind: "offline" };
      let response: Response;
      try {
        response = await (env.fetch ?? fetch)(`/api/v1/listings/${encodeURIComponent(id)}`, {
          method: "PATCH",
          headers: {
            "content-type": "application/json",
            ...(press ? { [PRESS_HEADER]: press.key } : {}),
            ...(press?.ask ? { [ASK_HEADER]: press.ask } : {}),
            ...(press?.unheard ? { [UNHEARD_HEADER]: String(press.unheard) } : {}),
          },
          body: JSON.stringify(via ? { version, change, via } : { version, change }),
        });
      } catch {
        return { kind: "offline" };
      }
      const body = (await response.json().catch(() => null)) as {
        listing?: Listing;
        matched?: boolean;
        repeated?: boolean;
        calledAt?: string;
        once?: boolean;
        current?: Listing;
        why?: Invalid;
        error?: string;
        missing?: ReadyCondition[];
      } | null;
      if (press && body?.error === "call-recorded" && body.calledAt) {
        press.at = body.calledAt;
        press.once = body.once === true;
        return { kind: "conflict" };
      }
      if (
        press &&
        response.ok &&
        body?.repeated &&
        body.listing &&
        body.listing.version > version
      ) {
        press.kept = true;
        return { kind: "conflict", current: body.listing };
      }
      if (response.ok)
        return body?.listing
          ? { kind: "saved", listing: body.listing, ...(body.matched ? { matched: true } : {}) }
          : { kind: "fault" };
      switch (failureOfStatus(response.status)) {
        case "expired":
          return { kind: "expired" };
        case "refused":
          return { kind: "refused" };
        case "conflict":
          // A listing that is gone (404), or one this company does not have, reads as changed elsewhere.
          return body?.current ? { kind: "conflict", current: body.current } : { kind: "conflict" };
        case "invalid":
          // Row 15: the record's button on a listing the server found not ready names what it misses.
          if (body?.error === "listing-not-ready")
            return { kind: "invalid", why: { rule: "not-ready", missing: body.missing ?? [] } };
          return { kind: "invalid", why: body?.why ?? { rule: "locked" } };
        case "fault":
          return { kind: "fault" };
      }
    },
  };
}
