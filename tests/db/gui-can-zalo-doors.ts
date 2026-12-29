// The doors of row ZL-8 over its scene, for the tests that ask what an answer carries. Only the sign-in is a stand-in: whether the
// person holds the action is asked of the permission table, as the real door does. A test that uses them mocks "server-only".
import { randomUUID } from "node:crypto";

import { PUBLIC_UNIT_WORDS } from "@/app/(app)/public-unit-words";
import { withCompany, type DbClient } from "@/modules/identity/with-company";
import { readAsShown } from "@/modules/listings/as-shown";
import type { BuyersView } from "@/modules/messaging/buyers";
import type { EntryView } from "@/modules/messaging/conversation";
import { createInboxHandlers } from "@/modules/messaging/inbox-http";
import { createSendUnitsHandlers } from "@/modules/messaging/send-units-http";
import type { SentRecord, SentRow } from "@/modules/messaging/sent";
import type { MovedUnit } from "@/modules/messaging/ui/send/send";
import { customerCopies, messageDigest, unitsMessage } from "@/modules/sharing";

import type { Person } from "./bang-quyen-world";
import type { SendWorld } from "./gui-can-zalo-world";
import { as } from "./hop-thu-world";
import type { Reader } from "./khach-bang";
import { PERSON } from "./khach-world";

export type Who = Reader | "KB";
export type Pressed = {
  taskId?: string;
  entryId?: string;
  error?: string;
  why?: string;
  units?: MovedUnit[];
  /** The message as the inbox shows it, where one was sent again. */
  entry?: EntryView | null;
};
export type Answered<T> = { status: number; body: T };
/** Runs before the statement that matches, on a connection of its own: what somebody else did at that very moment. */
export type Meanwhile = { before: RegExp; run: () => Promise<unknown> };

export const WORDS = "Em gửi anh/chị mấy căn phù hợp:";

export function sendDoors(w: SendWorld) {
  let meanwhile: Meanwhile | null = null;
  const interrupted = (client: DbClient): DbClient => ({
    release: () => client.release(),
    query: async (text, params) => {
      if (meanwhile?.before.test(text)) {
        const { run } = meanwhile;
        meanwhile = null;
        await run();
      }
      return client.query(text, params);
    },
  });
  const doorOf = (who: Who) => ({ userId: w.id[PERSON[who]], companyId: who === "KB" ? w.B : w.A });
  const deps: Parameters<typeof createSendUnitsHandlers>[0] = {
    withCompany: (pool, ctx, fn) => withCompany(pool, ctx, (client) => fn(interrupted(client))),
    door: async (req: Request, action: string) => {
      const ctx = doorOf(req.headers.get("x-who") as Who);
      const allowed = await withCompany(
        w.pool,
        ctx,
        async (c) => (await c.query("select app.allowed($1) as scope", [action])).rows,
      );
      const { scope } = allowed[0] as { scope: "own" | "company" | null };
      return scope ? { pool: w.pool, ctx, scope } : "forbidden";
    },
  };
  const handlers = createSendUnitsHandlers(deps);
  const inbox = createInboxHandlers(deps);
  const request = (who: Who, method: string, body?: unknown, headers: object = {}) =>
    new Request("http://127.0.0.1:3485/api/v1/x", {
      method,
      headers: { "content-type": "application/json", "x-who": who, ...headers },
      ...(body !== undefined && { body: JSON.stringify(body) }),
    });
  const answer = async <T>(res: Response): Promise<Answered<T>> => ({
    status: res.status,
    body: (await res.json()) as T,
  });
  /** What the drawer of this person shows of these units now. */
  const shown = (who: Person, listings: readonly string[]) =>
    as(w, who, async (c) => {
      const units = await readAsShown(c, w.id[who], listings);
      return listings.flatMap((id) => {
        const unit = units.get(id);
        const [copy] = unit
          ? customerCopies(
              [unit.listing],
              PUBLIC_UNIT_WORDS,
              unit.catalog ? { [id]: unit.catalog } : {},
            )
          : [];
        return copy ? [copy.copyText] : [];
      });
    });
  const post = async (who: Who, conversation: string, body: object, headers: object = {}) =>
    answer<Pressed>(
      await handlers.send(request(who, "POST", body, headers), conversation, PUBLIC_UNIT_WORDS),
    );
  return {
    shown,
    post,
    /** One press as the drawer makes it: what it showed, and nothing of a unit but its id. */
    press: async (
      who: Who,
      conversation: string,
      listingIds: readonly string[],
      {
        words = WORDS,
        requestId = randomUUID() as string,
        seen = undefined as string[] | undefined,
      } = {},
    ) => {
      const texts = seen ?? (await shown(PERSON.K, listingIds));
      const digest = await messageDigest(unitsMessage(words, texts));
      return post(who, conversation, { requestId, listingIds, words, digest });
    },
    again: (who: Who, conversation: string, entryId: string) =>
      post(who, conversation, { requestId: randomUUID(), again: entryId }),
    /** The door of the box in the inbox: words alone. */
    write: async (who: Who, conversation: string, body: object) =>
      answer<{ id?: string; error?: string; why?: string }>(
        await inbox.send(request(who, "POST", { requestId: randomUUID(), ...body }), conversation),
      ),
    buyers: async (who: Who, body: object) =>
      answer<BuyersView & { error?: string }>(await handlers.buyers(request(who, "POST", body))),
    sent: async (who: Who) =>
      answer<{ sent?: SentRow[]; error?: string }>(await handlers.sent(request(who, "GET"))),
    one: async (who: Who, entry: string) =>
      answer<SentRecord & { error?: string }>(await handlers.one(request(who, "GET"), entry)),
    during: (before: RegExp, run: () => Promise<unknown>) => void (meanwhile = { before, run }),
  };
}
