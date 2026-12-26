// The photos owners send (row ZL-7, decision 0106): where one is kept, for the server alone, and putting one into the Private
// photos of a unit. Who may read a photo is who may read its line.
import type { SentPhotos } from "@/modules/contacts";
import { eraseStanding } from "@/modules/contacts/server";
import type { DbClient, OpenedDoor } from "@/modules/identity/server";
import { photoPath } from "@/modules/listings";
import {
  addPhoto,
  holdMyUnitOf,
  PhotoError,
  type PhotoErrorCode,
  readPhotosOfSource,
  type PhotoStore,
} from "@/modules/listings/server";

import { readPhotoMarks, type PhotoMarks } from "./on-line";

/** A conversation whose contact was removed from the book is nobody's to read, and neither is what was sent in it. */
const LINE = `conversation_entries e join conversations v on v.id = e.conversation_id
   where e.id = $1 and e.photo_key is not null
     and exists (select from app.conversation_people() p where p.conversation_id = v.id
                  and (p.name is not null or (v.contact_id is null and v.saved_contact is null)))`;

export type PhotoSize = "small" | "large";

/** Where the photo is kept: for the call of the server, in no answer and no log. */
export async function pictureOf(
  client: DbClient,
  entryId: string,
  size: PhotoSize,
): Promise<string | "gone" | null> {
  const { rows } = await client.query(
    `select e.picture_small as small, e.picture_large as large, e.picture_gone_at is not null as gone from ${LINE}`,
    [entryId],
  );
  const [line] = rows as ({ gone: boolean } & Record<PhotoSize, string>)[];
  if (!line) return null;
  return line.gone ? "gone" : line[size];
}

/** The chat service no longer has it: kept once, so that nobody asks again. */
export async function markGone(client: DbClient, entryId: string): Promise<void> {
  await client.query(
    "update conversation_entries set picture_gone_at = now() where id = $1 and photo_key is not null and picture_gone_at is null",
    [entryId],
  );
}

/** The photo form of a browser that is not one: said without a reason, like any other body of the wrong shape. */
const MALFORMED = new Set<PhotoErrorCode>(["photo-type", "photo-too-large"]);

/**
 * Into the Private photos, always. The unit is held first and asked for again, so a hand-over at the same moment wins or
 * waits. A photo that is in the unit already is where the person wants it.
 */
export async function addFromConversation(
  client: DbClient,
  who: OpenedDoor["ctx"],
  entryId: string,
  { listing, full, thumb }: { listing: string; full: Uint8Array; thumb: Uint8Array },
  store: PhotoStore,
): Promise<PhotoMarks | "not-found" | "bad-request" | { refused: "not-kept" | "photo-too-many" }> {
  const { rows } = await client.query(
    `select e.photo_key::text as key, v.contact_id::text as contact from ${LINE}`,
    [entryId],
  );
  const [line] = rows as { key: string; contact: string | null }[];
  if (!line) return "not-found";
  if (!line.contact || !(await holdMyUnitOf(client, listing, line.contact)))
    return { refused: "not-kept" };
  try {
    const actor = { userId: who.userId, scope: "own" as const };
    await addPhoto(client, store, actor, listing, "Private", full, thumb, {
      key: line.key,
      record: async (photoId) => {
        await client.query(
          "insert into conversation_photos (company_id, entry_id, photo_id, added_by) values ($1, $2, $3, $4)",
          [who.companyId, entryId, photoId, who.userId],
        );
      },
    });
  } catch (err) {
    // Each of these is said before a row or a byte is written.
    if (!(err instanceof PhotoError)) throw err;
    if (MALFORMED.has(err.code)) return "bad-request";
    if (err.code === "photo-too-many") return { refused: err.code };
    if (err.code === "photo-not-found") return { refused: "not-kept" };
    if (err.code !== "photo-again") throw err;
  }
  return (await readPhotoMarks(client, [line.key])).get(line.key)!;
}

/**
 * What erasing this contact does to the photos they sent that are in units: read before the erase, since nothing says whose a
 * photo was afterwards. The conversations are those the erase takes (migration 076). A photo in a removed unit goes too, and is
 * not named: nobody uses it. The conversation of a removed contact is nobody's to read (migration 074), so of them one narrow
 * question gives the keys of the photos and nothing else, to whoever may erase them.
 */
export async function sentPhotosOf(
  client: DbClient,
  contactId: string,
): Promise<SentPhotos | "not-found"> {
  const standing = await eraseStanding(client, contactId);
  if (standing === null) return "not-found";
  if (standing === "over") return { internal: 0, kept: [] };
  const { rows } = await client.query(
    standing === "removed"
      ? "select key::text from app.photo_keys_of_removed_contact($1) as key"
      : `select e.photo_key::text as key
           from conversation_entries e join conversations v on v.id = e.conversation_id
          where e.photo_key is not null
            and (v.contact_id = $1 or (v.contact_id is null and v.saved_contact = $1))`,
    [contactId],
  );
  const photos = await readPhotosOfSource(
    client,
    (rows as { key: string }[]).map(({ key }) => key),
  );
  return {
    internal: photos.filter(({ tab }) => tab === "Private").length,
    kept: photos
      .filter(({ tab }) => tab === "Public")
      .map(({ photoId, listingId, unitCode }) => ({
        photoId,
        unitCode,
        href: photoPath(listingId, photoId),
        thumb: `/api/v1/listing-photos/${photoId}/thumb`,
      })),
  };
}
