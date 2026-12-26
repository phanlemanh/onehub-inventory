// Row ZL-4 (so-co-zalo-va-ket-ban, AC-3 and AC-5, evals E3 and E5): what the doors of the inbox say of an owner nobody has
// a conversation with yet. The sentence, the button and the receiver are of one person, and an owner who has written keeps
// the conversation they wrote in, whoever a later lookup finds.
import { randomUUID } from "node:crypto";
import { afterEach, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { withCompany } from "@/modules/identity/with-company";
import type { ConversationView, InboxView } from "@/modules/messaging";
import { createInboxHandlers } from "@/modules/messaging/inbox-http";

import { dropWorld, type Person, type World } from "./bang-quyen-world";
import {
  ABLE,
  bring,
  connect,
  contact,
  conversationOf,
  disconnect,
  HASH_2,
  inbox,
  invite,
  look,
  lookUp,
  message,
  nobody,
  pass,
  PHONE,
  phones,
  poll,
  rows,
  saw,
  settle,
  unit,
} from "./hop-thu-world";

const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});

const SECOND = "0900000002";
/** LA keeps a unit of an owner with these numbers. */
async function make(suffix: string, numbers = [PHONE]) {
  const w = await inbox(`ket_ban_hop_thu_${suffix}`);
  worlds.push(w);
  await poll(w, ABLE);
  const owner = await contact(w, numbers);
  await unit(w, "LA", owner);
  return { w, owner };
}
function doors(w: World, who: Person = "LA") {
  const h = createInboxHandlers({
    door: async () => ({
      pool: w.pool,
      ctx: { userId: w.id[who], companyId: w.A },
      scope: "own" as const,
    }),
    withCompany,
  });
  const ask = (search = "") => new Request(`http://127.0.0.1/x${search}`);
  return {
    list: async () => (await (await h.list(ask())).json()) as InboxView,
    find: async (contactId: string) =>
      (await (
        await h.find(
          new Request("http://127.0.0.1/x", {
            method: "POST",
            body: JSON.stringify({ requestId: randomUUID(), contactId, phone: 0 }),
          }),
        )
      ).json()) as { taskId: string },
    task: async (id: string) => (await h.task(ask(), id)).text(),
    open: async (id: string, search = "") =>
      (await (await h.open(ask(search), id)).json()) as ConversationView,
  };
}
const idOf = async (w: World, user: string) => (await conversationOf(w, user)).id;

it("what is known of an owner nobody spoke with comes with the list, and with the conversation it is about", async () => {
  const { w, owner } = await make("biet");
  const { list, open } = doors(w);
  expect((await list()).owners[0]!.relation).toMatchObject({ known: "never" });

  await look(w, "LA", owner, PHONE, nobody);
  expect((await list()).owners[0]!.relation).toMatchObject({ known: "not-found" });

  await look(w, "LA", owner, PHONE, saw("u1", "none"));
  const conversationId = await idOf(w, "u1");
  const { offer, owners } = await list();
  expect(offer).toMatchObject({ state: "connected", lookRoom: true, inviteRoom: true });
  expect(offer!.greeting).not.toBe("");
  const known = { known: "person", conversationId, relation: "none" };
  expect(owners[0]).toMatchObject({ found: true, relation: known });
  expect(await open(owner)).toMatchObject({ id: conversationId, entries: [] });

  const { taskId } = await invite(w, "LA", conversationId);
  await settle(w, taskId, { outcome: "done", kind: "ask-friend", now: "asked" });
  expect((await list()).owners[0]!.relation).toMatchObject({
    invitation: { state: "asked", mine: true, held: true },
  });
});

it("looked up from the inbox: whether they are friends is known, and no name or picture is ever kept", async () => {
  const { w, owner } = await make("tim");
  const { list, find, task } = doors(w);
  const { taskId } = await find(owner);
  const answer = {
    ...saw("u1", "friend"),
    // Not the words of the brokerage's own account, whose name is kept.
    ...{ name: "[Tên] trên Zalo", avatarUrl: "https://pictures.test/x.jpg" },
  };
  await settle(w, taskId, answer);
  // Read by who pressed: that is when what Zalo said is written down.
  expect(await task(taskId), "a name or a picture of Zalo in the inbox").not.toMatch(
    /Tên|pictures/,
  );
  expect((await list()).owners[0]!.relation, "a friend is offered an invitation").toMatchObject({
    known: "person",
    relation: "friend",
  });

  // Said by the service all the same: a lookup from the inbox did not ask for it (AC-9 of row ZL-2). Every table, whole rows.
  const keptIn = async () => {
    const found: string[] = [];
    for (const { tablename } of await rows<{ tablename: string }>(
      w,
      "select tablename from pg_tables where schemaname = 'public' order by 1",
    )) {
      const hit = `select 1 from "${tablename}" x where x::text ~ 'Tên. trên Zalo|pictures[.]test'`;
      if ((await rows(w, hit)).length > 0) found.push(tablename);
    }
    return found;
  };
  expect(await keptIn(), "a name of Zalo kept by a lookup from the inbox").toEqual([]);
  // Control: the contacts do ask for it, and there it is seen for its two minutes.
  const { taskId: withCard } = await lookUp(w, "LA", PHONE, { contactId: owner, card: true });
  await settle(w, withCard, answer);
  expect(await keptIn()).toEqual(["messaging_tasks"]);
});

it("an owner with two silent people: the one the relation speaks of opens, and a named one stays open", async () => {
  const { w, owner } = await make("hai", [PHONE, SECOND]);
  const { list, open } = doors(w);
  await look(w, "LA", owner, PHONE, saw("x", "none"));
  await pass(w, 60);
  await look(w, "LA", owner, SECOND, saw("y", "asked-us"));
  const [x, y] = [await idOf(w, "x"), await idOf(w, "y")];
  // Whichever of the two sorts first by its id, the other lookup must win as well.
  for (const [number, user, id] of [
    [SECOND, "y", y],
    [PHONE, "x", x],
  ] as const) {
    await pass(w, 60);
    await look(w, "LA", owner, number, saw(user, "none"));
    expect((await list()).owners[0]!.relation, user).toMatchObject({ conversationId: id });
    expect((await open(owner)).id, "another person opens than the one spoken of").toBe(id);
  }
  expect((await open(owner, `?conversation=${y}`)).id).toBe(y);
});

it("an owner who has written keeps their conversation, whoever a lookup finds after", async () => {
  const { w, owner } = await make("da-nhan", [PHONE, SECOND]);
  const { list, open } = doors(w);
  await look(w, "LA", owner, PHONE, saw("x", "none"));
  await bring(w, await message(w, "x", "Căn này còn không?"));
  await look(w, "LA", owner, SECOND, saw("y", "none"));
  expect((await open(owner)).id).toBe(await idOf(w, "x"));
  expect((await list()).owners[0], "asked to invite who has written").not.toHaveProperty(
    "relation",
  );
});

it("after their number changed, or the brokerage's account did, the conversation with messages opens", async () => {
  const { w, owner } = await make("doi", [PHONE]);
  const { list, open } = doors(w);
  await look(w, "LA", owner, PHONE, saw("x", "none"));
  await bring(w, await message(w, "x", "Căn này còn không?"));
  const x = await idOf(w, "x");
  await phones(w, owner, [SECOND]);
  await look(w, "LA", owner, SECOND, saw("y", "none"));
  expect(await open(owner)).toMatchObject({
    id: x,
    closed: "number-changed",
    block: "never-wrote",
  });

  await disconnect(w);
  await connect(w, HASH_2);
  await poll(w, ABLE);
  expect(await open(owner)).toMatchObject({ id: x, closed: "old-account" });
  expect((await list()).owners[0]).not.toHaveProperty("relation");
});

it("disconnected: nothing of anybody on the network is told", async () => {
  const { w, owner } = await make("ngat");
  const { list } = doors(w);
  await look(w, "LA", owner, PHONE, saw("x", "friend"));
  await disconnect(w);
  const inboxNow = await list();
  expect(inboxNow).not.toHaveProperty("offer");
  expect(inboxNow.owners[0]).not.toHaveProperty("relation");
});
