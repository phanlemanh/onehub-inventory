import "server-only";

// Server API of the contacts module (row 13 `so-chu-nha`): the owners of a listing over /api/v1, through the identity
// module's shared action door and its query door, withCompany; nothing here reads a session or a table by itself.
import { actionDoor, sessionDoor, withCompany } from "@/modules/identity/server";

import type { ContactList } from "./contacts";

import { contactListOf, createContactsHandlers, type ContactsHandlers } from "./contacts-http";
import { createOwnersHandlers, type OwnersHandlers } from "./owners-http";

export type { ContactsHandlers } from "./contacts-http";
export type { OwnersHandlers } from "./owners-http";
// Row 14 (hom-nay): the viewer's own phone reveals of today, for Today's mark (app.my_reveals_today, migration 031).
export { myRevealsToday } from "./reveals-today";

let handlers: OwnersHandlers | undefined;
let contacts: ContactsHandlers | undefined;

/** The four owner commands of /api/v1/listings/[id]/owners, on the shared door. */
export function ownersHandlers(): OwnersHandlers {
  handlers ??= createOwnersHandlers({ door: actionDoor, withCompany });
  return handlers;
}

/** The company's contacts over /api/v1/contacts (row 13a): list, lookup, add, edit, reveal, remove, merge. */
export function contactsHandlers(): ContactsHandlers {
  contacts ??= createContactsHandlers({ door: actionDoor, withCompany });
  return contacts;
}

export type MyContacts =
  | { kind: "ready"; list: ContactList }
  | { kind: "signed-out" }
  | { kind: "forbidden" }
  | { kind: "unreadable" };

/** The signed-in company's contacts for the /contacts page, through the session's door (viewContacts). */
export async function myContacts(): Promise<MyContacts> {
  try {
    const door = await sessionDoor("viewContacts");
    if (door === "unauthenticated") return { kind: "signed-out" };
    if (door === "forbidden") return { kind: "forbidden" };
    if (door === "server-error") return { kind: "unreadable" };
    const list = await withCompany(door.pool, door.ctx, (c) => contactListOf(c, door.ctx.userId));
    return { kind: "ready", list };
  } catch (err) {
    console.error("[lien-he] không đọc được:", err instanceof Error ? err.message : "không rõ");
    return { kind: "unreadable" };
  }
}
