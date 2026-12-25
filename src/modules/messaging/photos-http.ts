// The doors of the photos owners sent (row ZL-7):
//   GET   /api/v1/messaging/photos/[entry]/[size]      its bytes, passed on as they come and kept nowhere here
//   POST  /api/v1/messaging/photos/[entry]/listings    into the Private photos of one unit: the two copies the browser drew
//   GET   /api/v1/messaging/contacts/[id]/photos       what erasing this person takes and leaves, before it is pressed
// No answer and no log says where a photo is kept.
import { z } from "zod";

import type { DbClient } from "@/modules/identity/server";
import { readPhotoForm, type PhotoStore } from "@/modules/listings/server";

import {
  entered,
  Id,
  nothing,
  Nothing,
  personDoor,
  type InboxDeps,
  type OfOne,
} from "./inbox-http";
import { readOwnerPicture } from "./owner-pictures";
import { addFromConversation, markGone, pictureOf, sentPhotosOf } from "./photo-store";
import { errorCode } from "./service-http";

export type PhotosHandlers = {
  picture(req: Request, entryId: string, size: string): Promise<Response>;
  add: OfOne;
  ofContact: OfOne;
};

const NONE = {
  "not-found": 404,
  gone: 410,
  "too-large": 413,
  "not-a-picture": 415,
  "server-error": 500,
  failed: 502,
} as const;
const none = (code: keyof typeof NONE) => Response.json({ error: code }, { status: NONE[code] });

const Size = z.enum(["small", "large"]);
/** One unit; which of its photos it becomes is not the caller's to say. */
const Fields = z.strictObject({ listing: Id });
type Form = NonNullable<Awaited<ReturnType<typeof readPhotoForm<z.infer<typeof Fields>>>>>;

export function createPhotosHandlers(
  deps: InboxDeps & { store: (client: DbClient) => PhotoStore; send?: typeof fetch },
): PhotosHandlers {
  return {
    async picture(req, entryId, size) {
      try {
        const who = await entered(deps, req, "viewConversations", entryId);
        if (who instanceof Response) return who;
        const wanted = Size.safeParse(size);
        if (!wanted.success) return none("not-found");
        const kept = await deps.withCompany(who.pool, who.ctx, (client) =>
          pictureOf(client, entryId, wanted.data),
        );
        if (kept === null) return none("not-found");
        if (kept === "gone") return none(kept);
        // The transaction has ended: no connection waits for the other side.
        const read = await readOwnerPicture(kept, deps.send);
        if (read.kind === "gone")
          await deps.withCompany(who.pool, who.ctx, (client) => markGone(client, entryId));
        if (read.kind !== "picture") return none(read.kind);
        return new Response(read.body, {
          headers: {
            "content-type": read.mime,
            "cache-control": "private, no-store",
            "x-content-type-options": "nosniff",
            "content-security-policy": "sandbox",
          },
        });
      } catch (err) {
        console.error("[messaging] photo call failed:", errorCode(err));
        return none("server-error");
      }
    },
    add: personDoor(deps, "photo")(
      "addPhotoFromConversation",
      (req) => readPhotoForm(req, Fields),
      z.custom<Form>((form) => form !== null),
      (client, entryId, form, who) =>
        addFromConversation(client, who, entryId, form, deps.store(client)),
    ),
    ofContact: personDoor(deps, "photo")(
      "eraseContactPersonalData",
      nothing,
      Nothing,
      sentPhotosOf,
    ),
  };
}
