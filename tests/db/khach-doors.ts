// The doors of the inbox and of the block of a person, over the world of the buyers (row ZL-8a), for the tests that ask what an
// answer carries. Only the sign-in is a stand-in, and it lets everybody in: what is refused, the database refuses. A test that uses
// them mocks "server-only" itself.
import { randomUUID } from "node:crypto";

import { withCompany } from "@/modules/identity/with-company";
import type { ConversationView, InboxView } from "@/modules/messaging/conversation";
import { createInboxHandlers } from "@/modules/messaging/inbox-http";
import { createPeopleHandlers } from "@/modules/messaging/people-http";

import type { Person, World } from "./bang-quyen-world";
import type { Reader } from "./khach-bang";
import { PERSON } from "./khach-world";

type Who = Reader | "KB";
type Pressed = { taskId?: string; error?: string; why?: string };

export function doors(w: World) {
  const deps = {
    withCompany,
    door: async (req: Request) => {
      const who = req.headers.get("x-who") as Person;
      const companyId = who === PERSON.KB ? w.B : w.A;
      return {
        pool: w.pool,
        ctx: { userId: w.id[who], companyId },
        scope: "company" as const,
      };
    },
  };
  const inbox = createInboxHandlers(deps);
  const people = createPeopleHandlers(deps);
  const request = (who: Who, method = "GET", body?: unknown) =>
    new Request("http://127.0.0.1:3485/api/v1/x", {
      method,
      headers: { "content-type": "application/json", "x-who": PERSON[who] },
      ...(body !== undefined && { body: JSON.stringify(body) }),
    });
  const press = (who: Who, body: object) =>
    request(who, "POST", { requestId: randomUUID(), ...body });
  const answer = async <T>(res: Response) => ({
    status: res.status,
    body: (await res.json()) as T,
  });
  return {
    list: async (who: Who) => (await answer<InboxView>(await inbox.list(request(who)))).body,
    read: async (who: Who, id: string) =>
      answer<ConversationView & { error?: string }>(await inbox.read(request(who), id)),
    mark: async (who: Who, id: string, status: "open" | "done", seenSeq: number) =>
      answer<{ status?: string; error?: string }>(
        await inbox.mark(request(who, "PATCH", { status, seenSeq }), id),
      ),
    tag: async (who: Who, conversation: string, entry: string, side: string) =>
      answer<{ side?: string; error?: string; why?: string }>(
        await inbox.tag(request(who, "PATCH", { side }), conversation, entry),
      ),
    send: async (who: Who, id: string, text: string, more: object = {}) =>
      answer<Pressed>(await inbox.send(press(who, { text, ...more }), id)),
    note: async (who: Who, id: string, text: string) =>
      answer<Pressed>(await inbox.note(press(who, { text }), id)),
    look: async (who: Who, contactId: string) =>
      answer<Pressed>(await people.lookContact(press(who, { contactId }))),
    invite: async (who: Who, conversationId: string, greeting: string) =>
      answer<Pressed>(await people.invite(press(who, { conversationId, greeting }))),
    relation: async (who: Who, contactId: string) =>
      answer<object>(await people.relation(request(who), contactId)),
  };
}
