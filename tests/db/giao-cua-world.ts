// Row ZL-3 (hop-thu-giao-va-quyen): every door of the inbox in one hand. The list comes from the handlers themselves, so that a test can
// ask whether it called them all; only the sign-in is a stand-in.
import type { ActionName } from "@/modules/identity/permissions";
import { requireAction } from "@/modules/identity/require-action";
import { withCompany } from "@/modules/identity/with-company";
import { createAskHandlers } from "@/modules/messaging/ask-http";
import { createAssignHandlers } from "@/modules/messaging/assign-http";
import { createInboxHandlers, type InboxDeps } from "@/modules/messaging/inbox-http";
import { createPeopleHandlers } from "@/modules/messaging/people-http";
import { createPhotosHandlers } from "@/modules/messaging/photos-http";
import { createReplyHandlers } from "@/modules/messaging/reply-http";
import { createSendUnitsHandlers } from "@/modules/messaging/send-units-http";
import { createSenderHandlers } from "@/modules/messaging/sender-http";
import { createUnlockHandlers } from "@/modules/messaging/unlock-http";

import { postgresPhotoStore } from "@/modules/listings/photo-store";

import { jpeg } from "../fixtures/anh/sinh-anh";

import { asPerson, type Person, type World } from "./bang-quyen-world";
import type { Company } from "./hop-thu-world";

/** What the browser sends to put a photo into this unit: the two copies it drew. */
export function photoForm(listing: string): FormData {
  const form = new FormData();
  form.set("listing", listing);
  for (const name of ["full", "thumb"]) form.set(name, new Blob([PICTURE as BlobPart]), "a.jpg");
  return form;
}
export type Said = [door: string, status: number, text: string];
/** Whoever gets past a door gets this photo: the place Zalo keeps them is not asked. */
export const PICTURE = jpeg(64, 48);
const HANDLERS = {
  inbox: createInboxHandlers,
  people: createPeopleHandlers,
  sender: createSenderHandlers,
  assign: createAssignHandlers,
  unlock: createUnlockHandlers,
  // Row ZL-5.
  ask: createAskHandlers,
  // Row ZL-8.
  units: createSendUnitsHandlers,
  photos: (deps: InboxDeps) =>
    createPhotosHandlers({
      ...deps,
      store: postgresPhotoStore,
      load: async () => new Response(PICTURE as BodyInit),
    }),
  // Row ZL-6. Nobody is there to read a reply: what a door answers and writes by itself is what is asked here.
  reply: (deps: InboxDeps) =>
    createReplyHandlers({
      ...deps,
      limits: () => ({ shut: null, perDay: 200 }),
      ask: { client: () => null, log: () => undefined, timeoutMs: 1 },
      now: () => new Date(),
    }),
};
/** All the doors of the inbox for one person; each answer is kept with the name of its door. */
export function openDoors(
  w: World,
  who: Person,
  said: Said[],
  // By itself the first door is open to everybody, so that what stands behind it is what refuses.
  // `isTakenBack`: whatever a door writes is rolled back once it has answered.
  {
    company = "A",
    tableAsks = false,
    isTakenBack = false,
  }: { company?: Company; tableAsks?: boolean; isTakenBack?: boolean } = {},
) {
  const ctx = { userId: w.id[who], companyId: w[company] };
  const deps: InboxDeps = {
    withCompany: isTakenBack ? (_pool, _ctx, fn) => asPerson(w, who, w[company], fn) : withCompany,
    door: async (_req: Request, action: ActionName) => {
      const scope = tableAsks ? await requireAction({ pool: w.pool }, ctx, action) : "company";
      return scope === null ? ("forbidden" as const) : { pool: w.pool, ctx, scope };
    },
  };
  const all = Object.fromEntries(
    Object.entries(HANDLERS).flatMap(([group, create]) =>
      Object.entries(create(deps)).map(([name, handler]) => [`${group}.${name}`, handler]),
    ),
  ) as Record<string, (req: Request, id?: string, ...more: unknown[]) => Promise<Response>>;
  /** `more`: what a door is given after the id, as its route gives it. */
  const call = async (door: string, id?: string, body?: object, query = "", ...more: unknown[]) => {
    const req = new Request(`http://127.0.0.1:3485/api/v1/x${query}`, {
      method: body ? "POST" : "GET",
      ...(body && { body: body instanceof FormData ? body : JSON.stringify(body) }),
    });
    const res = await all[door]!(req, id, ...more);
    const text = await res.text();
    said.push([door, res.status, text]);
    if (res.headers.get("content-type")?.startsWith("image/")) return {};
    return JSON.parse(text) as Record<string, unknown>;
  };
  return { names: Object.keys(all), call };
}
