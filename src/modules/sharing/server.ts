import "server-only";

// Server API of the sharing module (roadmap row 16, _acceptance/gui-link). The doors of share links go through the
// identity module's shared action door and its query door, withCompany; which listings may be sent is the listings
// module's answer (decision 0072). Nothing here reads a session or another module's table by itself.
import { actionDoor, sessionDoor, withCompany } from "@/modules/identity/server";
import { checkSendable } from "@/modules/listings/server";

import { newShareCode } from "./code";
import { createShareLinksHandlers, type ShareLinksHandlers } from "./create-share-link";
import { createListShareLinksHandler, readSentLinks, type SentLinks } from "./list-share-links";
import { readSentListingIds } from "./sent-listings";

export {
  createShareLinksHandlers,
  type ShareLinksDeps,
  type ShareLinksHandlers,
} from "./create-share-link";
export {
  createListShareLinksHandler,
  type ListShareLinksDeps,
  type SentLinks,
} from "./list-share-links";

// Row ZL-7: the card of one unit in a chat, its text from the copy door and the digest of that text.
export { unitCard, type UnitCard } from "./unit-card";

let handlers: ShareLinksHandlers | undefined;
let list: ((req: Request) => Promise<Response>) | undefined;

/** The handlers behind /api/v1/share-links: create one link, and read the links one may read. */
export function shareLinkHandlers(): ShareLinksHandlers & {
  list(req: Request): Promise<Response>;
} {
  handlers ??= createShareLinksHandlers({
    door: actionDoor,
    withCompany,
    checkSendable,
    newCode: () => newShareCode(),
  });
  list ??= createListShareLinksHandler({ door: actionDoor, withCompany });
  return { ...handlers, list };
}

/** What the Sent page reads for the signed-in person: the links the row rules let them read, or why not. */
export type MySentLinks =
  ({ status: "ok" } & SentLinks) | { status: "denied" } | { status: "error" };

/** The signed-in person's readable links, through the session cookie (Sent of a real company, AC-8). */
export async function mySentLinks(): Promise<MySentLinks> {
  try {
    const door = await sessionDoor("listShareLinks");
    if (door === "server-error") return { status: "error" };
    if (typeof door === "string") return { status: "denied" };
    return { status: "ok", ...(await withCompany(door.pool, door.ctx, readSentLinks)) };
  } catch (err) {
    console.error(
      "[gui-link] không đọc được lần gửi:",
      (err as { code?: string }).code ?? "không rõ",
    );
    return { status: "error" };
  }
}

/**
 * Row 18b: which of these listings the signed-in person can see were sent in a link, so the unit record hides
 * the remove-unit item (RemoveListing) on them. A role without listShareLinks, or a read that fails, answers none: the server still refuses
 * removing a sent listing (409 blocked shared), so the answer only spares a click.
 */
export async function sentListingIds(ids: readonly string[]): Promise<string[]> {
  if (ids.length === 0) return [];
  try {
    const door = await sessionDoor("listShareLinks");
    if (typeof door === "string") return [];
    return await withCompany(door.pool, door.ctx, (c) => readSentListingIds(c, ids));
  } catch (err) {
    console.error(
      "[gui-link] không đọc được căn đã gửi:",
      (err as { code?: string }).code ?? "không rõ",
    );
    return [];
  }
}
