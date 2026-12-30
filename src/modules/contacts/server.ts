import "server-only";

// Server API of the contacts module (row 13 `so-chu-nha`): the owners of a listing over /api/v1, through the identity
// module's shared action door and its query door, withCompany; nothing here reads a session or a table by itself.
import { actionDoor, sessionDoor, withCompany } from "@/modules/identity/server";

import type { ContactList } from "./contacts";

import {
  contactListWith,
  createContactsHandlers,
  type Beside,
  type ContactsHandlers,
} from "./contacts-http";
import { createOwnersHandlers, type OwnersHandlers } from "./owners-http";
import { createFloorPricesHandlers, type FloorPricesHandlers } from "./floor-prices-http";

export type { ContactsHandlers } from "./contacts-http";
export type { OwnersHandlers } from "./owners-http";
export type { FloorPricesBody, FloorPricesHandlers } from "./floor-prices-http";
// Row 14b (can-cu-tra-gia): the owner's floor prices, added with an owner call in the caller's transaction, read through
// the viewOwnerPhone cell. The one writer and the one reader of owner_floor_prices.
export {
  FLOOR_READ_LIMIT,
  readFloorPrices,
  recordFloorPrice,
  type FloorPriceView,
} from "./floor-prices";
// Row 14 (hom-nay): the viewer's own phone reveals of today, for Today's mark (app.my_reveals_today, migration 031).
export { myRevealsToday } from "./reveals-today";
// Row ZL-2 (hop-thu-doc-va-tra-loi): the name of an owner beside a conversation, and the number a lookup goes to.
export {
  mayAddNumber,
  readContactBriefs,
  readContactPhones,
  readNumberHolder,
  type ContactBrief,
} from "./briefs";
// Row ZL-3 (hop-thu-giao-va-quyen): the inbox keeps somebody unknown the way this module's own door adds a contact.
export { createContact, type NewContact } from "./create";
// Row ZL-7: how a contact stands for an erase, asked before the photos the person sent are named.
export { eraseStanding } from "./erase";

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

export type MyContacts<T = never> =
  | { kind: "ready"; list: ContactList & { beside?: T } }
  | { kind: "signed-out" }
  | { kind: "forbidden" }
  | { kind: "unreadable" };

/**
 * The signed-in company's contacts for the /contacts page, through the session's door (viewContacts), and what the page
 * reads beside them in the same transaction.
 */
export async function myContacts<T = never>(beside?: Beside<T>): Promise<MyContacts<T>> {
  try {
    const door = await sessionDoor("viewContacts");
    if (door === "unauthenticated") return { kind: "signed-out" };
    if (door === "forbidden") return { kind: "forbidden" };
    if (door === "server-error") return { kind: "unreadable" };
    const list = await withCompany(door.pool, door.ctx, (c) =>
      contactListWith(c, door.ctx.userId, beside),
    );
    return { kind: "ready", list };
  } catch (err) {
    console.error("[lien-he] không đọc được:", err instanceof Error ? err.message : "không rõ");
    return { kind: "unreadable" };
  }
}

let floors: FloorPricesHandlers | undefined;

/** The handler behind GET /api/v1/listings/[id]/floor-prices (row 14b), on the shared door. */
export function floorPricesHandlers(): FloorPricesHandlers {
  floors ??= createFloorPricesHandlers({ door: actionDoor, withCompany });
  return floors;
}
