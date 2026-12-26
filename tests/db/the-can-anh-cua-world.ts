// The doors of the card and of the photos of an owner on this lane's Postgres (row ZL-7), for the files that measure them. The
// handlers are the real ones, and so is the question which role may use a door; the place the photos are kept is a function that
// counts its calls. A file that imports this mocks "server-only" first.
import { randomUUID } from "node:crypto";

import { expect } from "vitest";

import { PUBLIC_UNIT_WORDS } from "@/app/(app)/public-unit-words";
import type { ActionName } from "@/modules/identity";
import { requireAction } from "@/modules/identity/require-action";
import { withCompany } from "@/modules/identity/with-company";
import type { SentPhotos } from "@/modules/contacts";
import { postgresPhotoStore } from "@/modules/listings/photo-store";
import type { ConversationView, EntryView } from "@/modules/messaging";
import { createInboxHandlers } from "@/modules/messaging/inbox-http";
import { createPhotosHandlers } from "@/modules/messaging/photos-http";
import type { InboundMessage } from "@/modules/messaging/service-protocol";

import { jpeg } from "../fixtures/anh/sinh-anh";

import type { Person, World } from "./bang-quyen-world";
import { bring, message, one, type Company } from "./hop-thu-world";

export const FULL = jpeg(64, 48);
export const THUMB = jpeg(32, 24);
export const HOST = "example.zdn.vn";
/** Where the photo of a line is kept, as this file gives it. */
export const kept = (size: string) => `https://${HOST}/${size}.jpg`;
export async function photo(w: World, user = "u1", picture: object | null = null) {
  const at = picture ?? { small: kept("small"), large: kept("large") };
  const body = { kind: "photo", picture: at } as InboundMessage["body"];
  const sent = await message(w, user, "", { body });
  await bring(w, sent);
  return (
    await one<{ id: string }>(w, "select id from conversation_entries where message_ref = $1", [
      sent.messageRef,
    ])
  ).id;
}

export type Said<T> = { status: number; body: T };
export type Card = { listingId: string; code: string; text: string; digest: string };
export type Refused = { error?: string; why?: string; card?: Card };
/** The doors as `who`, by the roles they hold now; every answer is kept, to search it for what must not leave. */
export function doors(
  w: World,
  who: Person,
  {
    company = "A",
    tab,
    store = postgresPhotoStore,
  }: { company?: Company; tab?: string; store?: typeof postgresPhotoStore } = {},
) {
  const ctx = { userId: w.id[who], companyId: w[company] };
  const calls: string[] = [];
  let answer = () => new Response(FULL as BodyInit);
  const deps = {
    door: async (_req: Request, action: ActionName) => {
      const scope = await requireAction({ pool: w.pool }, ctx, action);
      return scope === null ? ("forbidden" as const) : { pool: w.pool, ctx, scope };
    },
    withCompany,
  };
  const inbox = createInboxHandlers(deps);
  const photos = createPhotosHandlers({
    ...deps,
    store,
    load: async (url) => {
      calls.push(String(url));
      return answer();
    },
  });
  const said: string[] = [];
  const headers = tab ? { "x-tab-owner": tab } : undefined;
  const read = async <T>(given: Promise<Response>): Promise<Said<T & Refused>> => {
    const res = await given;
    const text = await res.text();
    said.push(text);
    return { status: res.status, body: JSON.parse(text) as T & Refused };
  };
  const ask = (method: string, body?: unknown) =>
    new Request("http://127.0.0.1/x", {
      method,
      ...(headers && { headers }),
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
  return {
    calls,
    said: () => said.join("\n"),
    answers: (next: () => Response) => (answer = next),
    open: (contact: string) => read<ConversationView>(inbox.open(ask("GET"), contact)),
    card: (talkId: string, listing: string) =>
      read<Card>(inbox.card(ask("GET"), talkId, listing, PUBLIC_UNIT_WORDS)),
    send: (talkId: string, body: object) =>
      read<Extract<EntryView, { kind: "out" }>>(
        inbox.send(
          ask("POST", { requestId: randomUUID(), text: "", ...body }),
          talkId,
          PUBLIC_UNIT_WORDS,
        ),
      ),
    note: (talkId: string, body: object) =>
      read<Extract<EntryView, { kind: "note" }>>(inbox.note(ask("POST", body), talkId)),
    picture: async (entry: string, size = "small") => {
      const res = await photos.picture(ask("GET"), entry, size);
      const bytes = new Uint8Array(await res.arrayBuffer());
      if (res.status !== 200) said.push(new TextDecoder().decode(bytes));
      return { status: res.status, bytes: res.status === 200 ? bytes.length : 0 };
    },
    beforeErase: (contact: string) => read<SentPhotos>(photos.ofContact(ask("GET"), contact)),
    add: (entry: string, listing: string, more: Record<string, string> = {}) => {
      const form = new FormData();
      for (const [name, value] of Object.entries(more)) form.set(name, value);
      form.set("listing", listing);
      form.set("full", new Blob([FULL as BlobPart]), "a.jpg");
      form.set("thumb", new Blob([THUMB as BlobPart]), "b.jpg");
      const req = new Request("http://127.0.0.1/x", {
        method: "POST",
        body: form,
        ...(headers && { headers }),
      });
      return read<{ units: { listingId: string; code: string }[]; elsewhere?: true }>(
        photos.add(req, entry),
      );
    },
  };
}
export type Doors = ReturnType<typeof doors>;

export const looked = async (d: Doors, conversation: string, listing: string) => {
  const { status, body } = await d.card(conversation, listing);
  expect(status).toBe(200);
  return { listingId: listing, digest: body.digest };
};
export const change = (w: World, listing: string, set: string) =>
  w.db.owner.query(`update listings set ${set} where id = $1`, [listing]);
