// Row ZL-2 (hop-thu-doc-va-tra-loi, evals E2-E8 and E12): what the doors of the inbox do to the rows of this lane's Postgres. The
// handlers are the real ones; only who is calling is given, because the sign-in and the refusal of the other roles are
// measured in bang-quyen-api.db.test.ts and inbox-http.test.ts.
import { randomUUID } from "node:crypto";

import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { withCompany } from "@/modules/identity/with-company";
import type { ConversationView, EntryView, InboxView } from "@/modules/messaging";
import { createInboxHandlers } from "@/modules/messaging/inbox-http";
import { LIMITS } from "@/modules/messaging/service-protocol";

import { dropWorld, type Person, type World } from "./bang-quyen-world";
import {
  bring,
  carryOut,
  connect,
  contact,
  conversationOf,
  disconnect,
  handOver,
  HASH_2,
  inbox,
  mergeContacts,
  message,
  one,
  own,
  pass,
  phones,
  PHONE,
  poll,
  recognise,
  rows,
  talk,
  task,
  unit,
  type Company,
} from "./hop-thu-world";

const worlds: World[] = [];
const make = async (suffix: string) => {
  const w = await inbox(`api_${suffix}`);
  worlds.push(w);
  return w;
};
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});

type Answer<T> = { status: number; body: T };
/** The doors as `who`; every answer is kept, to search it for what must not leave. */
function doors(w: World, who: Person, company: Company = "A") {
  const h = createInboxHandlers({
    door: async () => ({
      pool: w.pool,
      ctx: { userId: w.id[who], companyId: w[company] },
      scope: "own" as const,
    }),
    withCompany,
  });
  const said: string[] = [];
  const read = async <T>(answer: Promise<Response>): Promise<Answer<T>> => {
    const res = await answer;
    const text = await res.text();
    said.push(text);
    return { status: res.status, body: JSON.parse(text) as T };
  };
  const request = (method: string, body?: unknown, search = "") =>
    new Request(`http://127.0.0.1/x${search}`, {
      method,
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
  return {
    said: () => said.join("\n"),
    list: async () => (await read<InboxView>(h.list(request("GET")))).body,
    open: (contactId: string, search = "") =>
      read<ConversationView>(h.open(request("GET", undefined, search), contactId)),
    send: (id: string, text: string, requestId: string = randomUUID()) =>
      read<EntryView & { why?: string }>(h.send(request("POST", { requestId, text }), id)),
    note: (id: string, text: string, requestId: string = randomUUID()) =>
      read<EntryView>(h.note(request("POST", { requestId, text }), id)),
    mark: (id: string, status: "open" | "done", seenSeq: number) =>
      read<{ status: string }>(h.mark(request("PATCH", { status, seenSeq }), id)),
    find: (contactId: string, phone = 0) =>
      read<{ taskId: string; found?: true; why?: string }>(
        h.find(request("POST", { requestId: randomUUID(), contactId, phone })),
      ),
    task: (id: string) => read<{ state: string; why?: string }>(h.task(request("GET"), id)),
  };
}
const FOUND = { outcome: "done", kind: "find-user", found: true, relation: "none" } as const;
const tasks = async (w: World) => (await rows(w, "select 1 from messaging_tasks")).length;

describe("doc hop thu", () => {
  it("lists the conversation with the owner's name, the last message, and who else can be looked up", async () => {
    const w = await make("doc");
    const { owner, conversation } = await talk(w);
    const silent = await contact(w, ["0900000002", "0900000003"]);
    await unit(w, "LA", silent);
    const view = await doors(w, "LA").list();
    expect(view).toMatchObject({ channel: { state: "connected" }, held: false, dayHasRoom: true });
    expect(view.conversations).toEqual([
      expect.objectContaining({
        id: conversation,
        contactId: owner,
        name: "[Tên] Chủ",
        status: "open",
        waiting: true,
        last: expect.objectContaining({ kind: "in", body: "text", text: "Căn này còn không?" }),
      }),
    ]);
    const others = view.owners.map(({ contactId, phones, found }) => ({
      contactId,
      phones,
      found,
    }));
    expect(others).toHaveLength(2);
    expect(others).toContainEqual({ contactId: owner, phones: 1, found: true });
    expect(others).toContainEqual({ contactId: silent, phones: 2, found: false });
  });

  it("the state names no code, account, e-mail or person but the admins, and only when they are needed", async () => {
    const w = await make("trang_thai");
    await talk(w);
    const la = doors(w, "LA");
    expect((await la.list()).channel).toEqual({ state: "connected" });
    await disconnect(w);
    const { channel } = await la.list();
    expect(channel).toEqual({ state: "not-connected", admins: [expect.any(String)] });
    for (const secret of ["tai-khoan", "account", "@", "image", "generation"])
      expect(la.said()).not.toContain(secret);
  });

  it("answers an owner of someone else's unit, a made-up one and one without a conversation alike", async () => {
    const w = await make("la");
    const { owner } = await talk(w);
    const silent = await contact(w, ["0900000002"]);
    await unit(w, "X", silent);
    const x = doors(w, "X");
    const answers = [await x.open(owner), await x.open(randomUUID()), await x.open(silent)];
    for (const answer of answers)
      expect(answer).toEqual({ status: 404, body: { error: "not-found" } });
    expect((await x.list()).conversations).toEqual([]);
    // A list agent of another company, who may read conversations there.
    await w.db.owner.query(
      "update company_members set roles = '{ListAgent}' where company_id = $1",
      [w.B],
    );
    expect(await doors(w, "Y", "B").open(owner)).toEqual({
      status: 404,
      body: { error: "not-found" },
    });
  });

  it("gives fifty entries, the oldest first, and the ones before them when asked", async () => {
    const w = await make("trang");
    const { owner } = await talk(w);
    for (let from = 1; from <= 54; from += LIMITS.messagesPerCall)
      await bring(
        w,
        ...(await Promise.all(
          Array.from({ length: Math.min(LIMITS.messagesPerCall, 55 - from) }, (_, i) =>
            message(w, "u1", `tin ${from + i}`),
          ),
        )),
      );
    const la = doors(w, "LA");
    const { body: page } = await la.open(owner);
    expect(page.entries).toHaveLength(50);
    expect(page.more).toBe(true);
    const seqs = page.entries.map((e) => e.seq);
    expect(seqs).toEqual([...seqs].sort((a, b) => a - b));
    expect(page.entries.at(-1)).toMatchObject({ text: "tin 54" });
    const { body: older } = await la.open(owner, `?before=${seqs[0]}`);
    expect(older.entries).toHaveLength(5);
    expect(older.more).toBe(false);
  });

  it("opens the newest conversation of an owner, or the one named", async () => {
    const w = await make("hai_cuoc");
    const owner = await contact(w, [PHONE, "0900000002"]);
    await unit(w, "LA", owner);
    const first = await recognise(w, "LA", owner, PHONE, "u1");
    // Recognised by the first number: the second is another person's until it is looked up.
    const { taskId } = (await doors(w, "LA").find(owner, 1)).body;
    await carryOut(w, taskId, { ...FOUND, user: "u2" });
    await bring(w, await message(w, "u1", "tin một"));
    await bring(w, await message(w, "u2", "tin hai"));
    const second = (await conversationOf(w, "u2")).id;
    const la = doors(w, "LA");
    expect((await la.open(owner)).body.id).toBe(second);
    expect((await la.open(owner, `?conversation=${first}`)).body.id).toBe(first);
    expect((await la.open(owner, `?conversation=${randomUUID()}`)).status).toBe(404);
  });

  it("an open conversation of a contact merged into another goes on under the one that was kept", async () => {
    const w = await make("gop_dang_mo");
    const { owner, conversation } = await talk(w);
    const keep = await contact(w, ["0900000002"]);
    await unit(w, "LA", keep);
    await mergeContacts(w, owner, keep);
    const la = doors(w, "LA");
    const { body } = await la.open(owner, `?conversation=${conversation}`);
    expect(body).toMatchObject({ id: conversation, contactId: keep });
    expect((await la.open(owner)).status).toBe(404);
    // The conversation is found by its own id, whatever contact the address says; who may read it is not asked of the address.
    const anyone = randomUUID();
    expect((await la.open(anyone, `?conversation=${conversation}`)).body).toEqual(body);
    // Someone who keeps no unit of the kept contact learns nothing of it, by any address.
    const x = doors(w, "X");
    for (const address of [owner, keep, anyone])
      expect((await x.open(address, `?conversation=${conversation}`)).status).toBe(404);
  });
});

describe("can cua chu nha", () => {
  it("come from the listings, change with them, and never name a unit someone else keeps", async () => {
    const w = await make("can");
    const { owner, listing } = await talk(w);
    const second = await unit(w, "LA", owner);
    const hers = await unit(w, "X", owner);
    const la = doors(w, "LA");
    const units = async () => (await la.open(owner)).body.keptUnits;
    expect((await units()).map((u) => u.listingId).sort()).toEqual([listing, second].sort());
    expect((await units())[0]).toMatchObject({
      status: "Incomplete",
      listPrice: 3_000_000_000,
      lastConfirmedAt: null,
    });
    await w.db.owner.query("update listings set list_price = 3100000000 where id = $1", [listing]);
    expect((await units()).find((u) => u.listingId === listing)?.listPrice).toBe(3_100_000_000);
    await handOver(w, second, "X");
    expect((await units()).map((u) => u.listingId)).toEqual([listing]);
    await la.list();
    expect(la.said()).not.toContain(hers);
  });
});

describe("gui va ghi chu", () => {
  it("one press is one message with the name of the person, however often the call is repeated", async () => {
    const w = await make("gui");
    const { conversation, owner } = await talk(w);
    const la = doors(w, "LA");
    const requestId = randomUUID();
    const sent = await la.send(conversation, "Còn anh nhé", requestId);
    expect(sent).toMatchObject({
      status: 200,
      body: { kind: "out", delivery: "sending", text: "Còn anh nhé" },
    });
    expect(await la.send(conversation, "Còn anh nhé", requestId)).toEqual(sent);
    expect((await la.open(owner)).body.entries).toHaveLength(2);
    const { offers } = await poll(w);
    expect(offers).toHaveLength(1);
    expect(offers![0]).toMatchObject({ kind: "send-text", to: "u1", text: "Còn anh nhé" });
    await carryOut(w, offers![0]!.taskId, {
      outcome: "done",
      kind: "send-text",
      messageRef: "di-1",
    });
    const { body } = await la.open(owner);
    expect(body.waiting).toBe(false);
    expect(body.entries.at(-1)).toMatchObject({ kind: "out", delivery: "delivered" });
  });

  it("someone who keeps no unit of the owner sends nothing and notes nothing", async () => {
    const w = await make("cam");
    const { conversation } = await talk(w);
    const before = await tasks(w);
    const x = doors(w, "X");
    expect((await x.send(conversation, "a")).status).toBe(403);
    expect((await x.note(conversation, "a")).status).toBe(404);
    expect((await x.mark(conversation, "done", 99_999)).status).toBe(404);
    expect(await tasks(w)).toBe(before);
    expect(await rows(w, "select 1 from conversation_entries where kind <> 'in'")).toEqual([]);
  });

  it("a note is written once, goes to nobody, and leaves the owner waiting", async () => {
    const w = await make("ghi_chu");
    const { conversation, owner } = await talk(w);
    const la = doors(w, "LA");
    const requestId = randomUUID();
    const note = await la.note(conversation, "ghi chú kín", requestId);
    expect(note).toMatchObject({ status: 200, body: { kind: "note", text: "ghi chú kín" } });
    expect(await la.note(conversation, "ghi chú kín", requestId)).toEqual(note);
    const { body } = await la.open(owner);
    expect(body.entries.map((e) => e.kind)).toEqual(["in", "note"]);
    expect(body.waiting).toBe(true);
    expect((await la.list()).conversations[0]!.last?.kind).toBe("in");
    expect((await poll(w)).offers).toEqual([]);
  });

  it("done covers only what was seen: a message that came since keeps it open", async () => {
    const w = await make("xong");
    const { conversation, owner } = await talk(w);
    const la = doors(w, "LA");
    const seen = (await la.open(owner)).body.entries.at(-1)!.seq;
    await bring(w, await message(w, "u1", "thêm một tin"));
    expect((await la.mark(conversation, "done", seen)).status).toBe(409);
    const now = (await la.open(owner)).body.entries.at(-1)!.seq;
    expect(await la.mark(conversation, "done", now)).toEqual({
      status: 200,
      body: { status: "done" },
    });
    expect((await la.list()).conversations[0]).toMatchObject({ status: "done", waiting: false });
    expect((await la.mark(conversation, "open", 0)).status).toBe(200);
  });
});

describe("tim chu nha", () => {
  it("no number of an owner is in what goes to the screen: the list, a conversation, the end of a lookup", async () => {
    const w = await make("khong_so");
    const { owner, conversation } = await talk(w);
    const silent = await contact(w, ["0900000002", "0900000003"]);
    await unit(w, "LA", silent);
    const la = doors(w, "LA");
    expect((await la.send(conversation, "Dạ còn ạ")).status).toBe(200);
    const { body } = await la.find(silent, 1);
    await carryOut(w, body.taskId, { ...FOUND, user: "u2" });
    await la.task(body.taskId);
    expect((await la.list()).owners).toHaveLength(2);
    expect((await la.open(owner)).body.entries).toHaveLength(2);
    for (const number of [PHONE, "0900000002", "0900000003"])
      expect(la.said(), "a number in the data of the screen").not.toContain(number);
  });

  it("the number goes from the contact into the task by its place, and is in no answer", async () => {
    const w = await make("so");
    const numbers = [PHONE, "0900000002", "0900000003"];
    const owner = await contact(w, numbers);
    await unit(w, "LA", owner);
    const la = doors(w, "LA");
    const { body } = await la.find(owner, 2);
    expect(await task(w, body.taskId)).toMatchObject({ phone: "0900000003", contact_id: owner });
    expect((await la.task(body.taskId)).body).toEqual({ state: "going" });
    await carryOut(w, body.taskId, { outcome: "done", kind: "find-user", found: false });
    expect((await la.task(body.taskId)).body).toMatchObject({ state: "done", why: "not-found" });
    expect((await la.find(owner, 3)).status).toBe(403);
    await la.list();
    for (const number of numbers) expect(la.said()).not.toContain(number);
  });

  it("an owner of someone else's unit: 403 and no task", async () => {
    const w = await make("cua_nguoi_khac");
    const owner = await contact(w, [PHONE]);
    await unit(w, "X", owner);
    expect((await doors(w, "LA").find(owner)).status).toBe(403);
    expect(await tasks(w)).toBe(0);
  });

  it("an owner already found costs no lookup, and nothing can be sent before they write", async () => {
    const w = await make("im");
    const owner = await contact(w, [PHONE]);
    await unit(w, "LA", owner);
    const conversation = await recognise(w, "LA", owner, PHONE, "u1");
    const before = await tasks(w);
    const la = doors(w, "LA");
    expect(await la.find(owner)).toEqual({ status: 200, body: { found: true } });
    expect((await la.open(owner)).body).toMatchObject({ block: "never-wrote", entries: [] });
    expect((await la.open(owner)).body).not.toHaveProperty("closed");
    expect((await la.list()).conversations).toEqual([]);
    expect(await la.send(conversation, "a")).toMatchObject({
      status: 409,
      body: { why: "never-wrote" },
    });
    expect(await tasks(w)).toBe(before);
  });

  it("found by one of two numbers: the other is looked up all the same; whoever had written from it waits for a call", async () => {
    const w = await make("hai_so");
    const owner = await contact(w, [PHONE, "0900000002"]);
    await unit(w, "LA", owner);
    await recognise(w, "LA", owner, PHONE, "u1");
    await bring(w, await message(w, "u1", "từ số thứ nhất"));
    await bring(w, await message(w, "u2", "từ số thứ hai"));
    const la = doors(w, "LA");
    expect(await la.list()).toMatchObject({ held: true, conversations: [{ contactId: owner }] });
    const { status, body } = await la.find(owner, 1);
    expect(status).toBe(200);
    expect(await task(w, body.taskId)).toMatchObject({ phone: "0900000002", contact_id: owner });
    await carryOut(w, body.taskId, { ...FOUND, user: "u2" });
    // Row ZL-3 (AC-7): the owner has a person already, and somebody unknown who wrote before is not made a second one by a number
    // alone. They stay unknown until a team lead has called: whoever keeps the unit reads nothing of them.
    expect(await la.list()).toMatchObject({ held: true, conversations: [{ contactId: owner }] });
    expect(await task(w, body.taskId)).toMatchObject({ why: "held" });
    expect(await conversationOf(w, "u2")).toMatchObject({ contact_id: null });
    // The first number again: the lookup finds the conversation that is there, and makes no other.
    await carryOut(w, (await la.find(owner, 0)).body.taskId, { ...FOUND, user: "u1" });
    expect((await la.list()).conversations).toHaveLength(1);
  });

  it("found by one of two numbers: whoever has not written yet is theirs too", async () => {
    const w = await make("hai_so_im");
    const owner = await contact(w, [PHONE, "0900000002"]);
    await unit(w, "LA", owner);
    await recognise(w, "LA", owner, PHONE, "u1");
    await bring(w, await message(w, "u1", "từ số thứ nhất"));
    const la = doors(w, "LA");
    await carryOut(w, (await la.find(owner, 1)).body.taskId, { ...FOUND, user: "u2" });
    await bring(w, await message(w, "u2", "từ số thứ hai"));
    const { held, conversations } = await la.list();
    expect(held).toBe(false);
    expect(
      conversations.map((c) => [c.contactId, c.last && "text" in c.last && c.last.text]),
    ).toEqual(
      expect.arrayContaining([
        [owner, "từ số thứ nhất"],
        [owner, "từ số thứ hai"],
      ]),
    );
    expect(conversations).toHaveLength(2);
  });

  it("after a corrected number, a new lookup opens sending again", async () => {
    const w = await make("doi_so");
    const { owner, conversation } = await talk(w);
    await phones(w, owner, ["0900000009"]);
    const la = doors(w, "LA");
    expect((await la.open(owner)).body.block).toBe("number-changed");
    expect((await la.send(conversation, "a")).body.why).toBe("number-changed");
    const { taskId } = (await la.find(owner)).body;
    await carryOut(w, taskId, { ...FOUND, user: "u1" });
    expect((await la.open(owner)).body.block).toBeNull();
    expect((await la.send(conversation, "a")).status).toBe(200);
  });

  it("a corrected number that is someone else on Zalo: found, and the screen stops asking for a lookup", async () => {
    const w = await make("doi_nguoi");
    const { owner, conversation } = await talk(w);
    await phones(w, owner, ["0900000009"]);
    const la = doors(w, "LA");
    await carryOut(w, (await la.find(owner)).body.taskId, { ...FOUND, user: "u-moi" });
    expect((await la.open(owner)).body).toMatchObject({
      id: conversation,
      block: "never-wrote",
      closed: "number-changed",
    });
    expect((await la.send(conversation, "a")).body.why).toBe("number-changed");
    // Their first message opens the new conversation.
    expect((await la.open(owner)).body).not.toHaveProperty("wroteElsewhere");
    await bring(w, await message(w, "u-moi", "Chào em"));
    expect((await la.open(owner)).body).toMatchObject({ block: null });
    expect((await la.open(owner, `?conversation=${conversation}`)).body).toMatchObject({
      id: conversation,
      block: "never-wrote",
      closed: "number-changed",
      wroteElsewhere: true,
    });
  });

  it("after the brokerage changed its number, the old conversation is closed and a lookup starts a new one", async () => {
    const w = await make("doi_tai_khoan");
    const { owner, conversation } = await talk(w);
    await disconnect(w);
    await connect(w, HASH_2);
    const la = doors(w, "LA");
    expect((await la.open(owner)).body.block).toBe("old-account");
    expect((await la.send(conversation, "a")).body.why).toBe("old-account");
    const { taskId } = (await la.find(owner)).body;
    await carryOut(w, taskId, { ...FOUND, user: "v1" });
    expect((await la.open(owner)).body).toMatchObject({
      id: conversation,
      block: "never-wrote",
      closed: "old-account",
    });
    await bring(w, { ...(await message(w, "v1", "chào")), account: HASH_2 });
    const { body } = await la.open(owner);
    expect(body.id).not.toBe(conversation);
    expect(body.block).toBeNull();
    expect(body).not.toHaveProperty("wroteElsewhere");
    expect((await la.open(owner, `?conversation=${conversation}`)).body).toMatchObject({
      id: conversation,
      block: "never-wrote",
      closed: "old-account",
      wroteElsewhere: true,
    });
    expect((await la.send(body.id, "a")).status).toBe(200);
  });

  it("when the day's lookups are gone, the door says so and places nothing", async () => {
    const w = await make("het_luot");
    const owner = await contact(w, [PHONE]);
    await unit(w, "LA", owner);
    await w.db.owner.query(
      `insert into messaging_tasks (company_id, channel_id, account, kind, requested_by, request_id, phone, state, ended_at)
       select c.company_id, c.id, c.account, 'find-user', $1, gen_random_uuid(), '0900000099', 'unclear', now()
         from messaging_channels c, generate_series(1, $2)`,
      [w.id.LA, LIMITS.lookupsPerDay],
    );
    const la = doors(w, "LA");
    expect((await la.list()).dayHasRoom).toBe(false);
    expect(await la.find(owner)).toMatchObject({ status: 409, body: { why: "day-full" } });
    expect(await tasks(w)).toBe(LIMITS.lookupsPerDay);
  });

  it("a task of someone else is not found unless its contact's numbers may be seen", async () => {
    const w = await make("viec_nguoi_khac");
    const owner = await contact(w, [PHONE]);
    const listing = await unit(w, "LA", owner);
    const { taskId } = (await doors(w, "LA").find(owner)).body;
    expect((await doors(w, "X").task(taskId)).status).toBe(404);
    await handOver(w, listing, "X");
    expect((await doors(w, "X").task(taskId)).body).toEqual({ state: "going" });
    expect((await doors(w, "Y", "B").task(taskId)).status).toBe(404);
  });
});

it("a lost connection blocks sending and keeps the message as not sent; notes still work", async () => {
  const w = await make("mat");
  const { owner, conversation } = await talk(w);
  await pass(w, 100);
  const la = doors(w, "LA");
  expect((await la.open(owner)).body.block).toBe("lost");
  expect((await la.send(conversation, "a")).body).toMatchObject({
    delivery: "not-sent",
    why: "offline",
  });
  expect((await la.note(conversation, "b")).status).toBe(200);
  expect((await poll(w)).offers ?? []).toEqual([]);
});

it("an owner of two people's units keeps one conversation, read by both", async () => {
  const w = await make("chung_chu");
  const { owner, conversation } = await talk(w);
  const other = await one<{ id: string }>(
    w,
    `insert into listings (id, company_id, standard_status, list_agent_user_id, list_agent_full_name)
     values (gen_random_uuid(), $1, 'Incomplete', $2, '[Tên]') returning id`,
    [w.A, w.id.X],
  );
  await own(w, owner, other.id);
  expect((await doors(w, "X").open(owner)).body.id).toBe(conversation);
});
