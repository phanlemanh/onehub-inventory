// Row ZL-8a (ket-ban-va-nhan-tin-khach, eval E2), migrations 076, 083 and 084 on this lane's Postgres: what a lookup opens and what
// it leaves shut, told as K lives it. The first message to somebody who never wrote is of migration 079: khach-nhan.db.test.ts.
//   «so doi» — a number changed: every way to write is refused, at the door and in the database, until somebody looks again.
//   «san doi Zalo» — the conversations of the Zalo before stay shut.
//   «gop» — two buyers become one; whoever was an owner once keeps it shut.
//   «so la» — a new number of somebody who was merged once, and a number that is somebody else's.
// Every state of the lock against the pure rule: giao-su-kien.db.test.ts and giao-chuyen-that.db.test.ts, which E2 runs as well.
import { randomUUID } from "node:crypto";

import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { withCompany } from "@/modules/identity/with-company";
import { createInboxHandlers } from "@/modules/messaging/inbox-http";
import { createPeopleHandlers } from "@/modules/messaging/people-http";

import { dropWorld, type Person, type World } from "./bang-quyen-world";
import { age, doors, stranger } from "./giao-world";
import {
  ABLE,
  as,
  bring,
  connect,
  disconnect,
  GREETING,
  HASH,
  HASH_2,
  invite,
  look,
  message,
  one,
  phones,
  poll,
  relationOf,
  rows,
  saw,
  send,
} from "./hop-thu-world";
import type { Reader } from "./khach-bang";
import {
  buyerWorld,
  freshPhone,
  nameOf,
  person,
  PERSON,
  PHONES,
  type BuyerWorld,
} from "./khach-world";

const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});
async function make(suffix: string): Promise<BuyerWorld> {
  const w = await buyerWorld(`tim_lai_${suffix}`);
  worlds.push(w);
  await poll(w, ABLE);
  return w;
}
/** Ten minutes go by between two steps of a story, so that each has an hour of its own; no trigger takes it for an event. */
async function later(w: World): Promise<void> {
  const db = w.db.owner;
  await db.query("begin");
  await db.query("set local session_replication_role = replica");
  await age(w, 600);
  await db.query("update contacts set removed_at = removed_at - interval '10 minutes'");
  await db.query("commit");
  await poll(w, ABLE);
}
const tasks = async (w: World) =>
  (
    await one<{ n: number }>(
      w,
      "select count(*)::int as n from messaging_tasks where kind in ('ask-friend', 'send-text')",
    )
  ).n;
/** K writes and invites in a conversation: in the database, and at the doors of the product. */
async function ways(w: BuyerWorld, conversation: string, who: Reader = "K") {
  const door = async (req: Request) => ({
    pool: w.pool,
    ctx: { userId: w.id[req.headers.get("x-who") as Person], companyId: w.A },
    scope: "company" as const,
  });
  const request = (body: object) =>
    new Request("http://127.0.0.1:3485/api/v1/x", {
      method: "POST",
      headers: { "content-type": "application/json", "x-who": PERSON[who] },
      body: JSON.stringify({ requestId: randomUUID(), ...body }),
    });
  const said = async (res: Response) => {
    const { why, error } = (await res.json()) as { why?: string; error?: string };
    return res.ok ? "goes" : (why ?? error);
  };
  return {
    sent: (await send(w, PERSON[who], conversation, "Chào")).why ?? "goes",
    invited: (await invite(w, PERSON[who], conversation)).why ?? "goes",
    "sent at the door": await said(
      await createInboxHandlers({ withCompany, door }).send(
        request({ text: "Chào" }),
        conversation,
      ),
    ),
    "invited at the door": await said(
      await createPeopleHandlers({ withCompany, door }).invite(
        request({ conversationId: conversation, greeting: GREETING }),
      ),
    ),
  };
}
const words = async (w: World, who: Reader, conversation: string) =>
  (
    await as(w, PERSON[who], (c) =>
      c.query("select text from conversation_entries where conversation_id = $1 order by seq", [
        conversation,
      ]),
    )
  ).rows.map((r) => (r as { text: string }).text);
const talkOf = async (w: World, user: string, account = HASH) =>
  one<{ id: string; contact_id: string | null }>(
    w,
    "select id, contact_id from conversations where zalo_user = $1 and account = $2",
    [user, account],
  );

describe("so doi", () => {
  it("two numbers are two people: each has a mark of its own", async () => {
    const w = await make("hai_so");
    const second = freshPhone();
    await phones(w, w.contacts.M, [PHONES.M, second]);
    await look(w, PERSON.K, w.contacts.M, PHONES.M, saw("zalo-M", "none"));
    await look(w, PERSON.K, w.contacts.M, second, saw("zalo-M-hai", "friend"));
    const other = await talkOf(w, "zalo-M-hai");
    expect(other.contact_id, "the second person stands nowhere").toBe(w.contacts.M);
    expect(other.id).not.toBe(w.conversations.M);
    expect((await relationOf(w, w.conversations.M))?.["relation"], "one mark over the other").toBe(
      "none",
    );
    expect((await relationOf(w, other.id))?.["relation"]).toBe("friend");
  });

  it("M wrote and their number changed: still read, nothing goes, and a new lookup opens it", async () => {
    const w = await make("doi");
    const M = w.conversations.M;
    await look(w, PERSON.K, w.contacts.M, PHONES.M, saw("zalo-M", "none"));
    await later(w);
    await bring(w, await message(w, "zalo-M", "[lời M mới]"));
    await later(w);
    const next = freshPhone();
    await phones(w, w.contacts.M, [next]);
    const before = await tasks(w);
    expect(await ways(w, M), "goes to a number that changed").toEqual({
      sent: "number-changed",
      invited: "number-changed",
      "sent at the door": "number-changed",
      "invited at the door": "number-changed",
    });
    expect(await tasks(w), "a task was made").toBe(before);
    expect(await words(w, "K", M), "not read any more").toContain("[lời M mới]");
    await look(w, PERSON.K, w.contacts.M, next, saw("zalo-M", "none"));
    expect((await ways(w, M)).sent, "a new lookup opened nothing").toBe("goes");
  });
});

describe("san doi Zalo", () => {
  it("the old conversation goes nowhere, looked up again or not; the new one opens when M writes there", async () => {
    const w = await make("doi_zalo");
    const M = w.conversations.M;
    await look(w, PERSON.K, w.contacts.M, PHONES.M, saw("zalo-M", "none"));
    await bring(w, await message(w, "zalo-M", "[lời cũ]"));
    await disconnect(w);
    await connect(w, HASH_2);
    await poll(w, ABLE);
    const before = await tasks(w);
    const shut = { sent: "old-account", "sent at the door": "old-account" };
    expect(await ways(w, M), "goes from the Zalo before").toMatchObject(shut);
    await look(w, PERSON.K, w.contacts.M, PHONES.M, saw("zalo-M-moi", "none"));
    expect(await ways(w, M), "a lookup opened the conversation before").toMatchObject(shut);
    expect(await tasks(w), "a task was made").toBe(before);
    const now = await talkOf(w, "zalo-M-moi", HASH_2);
    expect(now.contact_id).toBe(w.contacts.M);
    expect((await ways(w, now.id)).sent, "went before M wrote there").not.toBe("goes");
    await bring(w, await message(w, "zalo-M-moi", "[lời ở số mới]", { account: HASH_2 }));
    expect((await ways(w, now.id)).sent, "M wrote and K cannot answer").toBe("goes");
  });
});

describe("gop", () => {
  it.each([
    ["Q into M", "Q", "M", "K"],
    ["M into Q", "M", "Q", "K2"],
  ] as const)(
    "%s: the conversation that was found before can be answered by whoever looks after them now",
    async (_, from, into, who) => {
      const w = await make(`gop_${from.toLowerCase()}`);
      for (const of of ["M", "Q"] as const)
        await look(w, "TL", w.contacts[of], PHONES[of], saw(`zalo-${of}`, "none"));
      await later(w);
      for (const of of ["M", "Q"] as const)
        await bring(w, await message(w, `zalo-${of}`, `[lời mới ${of}]`));
      await later(w);
      await doors(w).merge(w.contacts[from], w.contacts[into]);
      for (const of of ["M", "Q"] as const) {
        const went = await ways(w, w.conversations[of], who);
        expect([went.sent, went["sent at the door"]], `${of} after the merge`).toEqual([
          "goes",
          "goes",
        ]);
      }
    },
  );

  it("merged with somebody who was an owner once: nothing goes, and K is told one reason, without the word owner", async () => {
    const w = await make("gop_chu_cu");
    const M = w.conversations.M;
    await look(w, "TL", w.contacts.M, PHONES.M, saw("zalo-M", "none"));
    await later(w);
    await bring(w, await message(w, "zalo-M", "[lời M mới]"));
    await later(w);
    await doors(w).merge(w.contacts.G, w.contacts.M);
    const before = await tasks(w);
    const said = await ways(w, M);
    expect([said.sent, said["sent at the door"]], "K is told why, or it goes").toEqual([
      "locked",
      "locked",
    ]);
    for (const way of [said.invited, said["invited at the door"]]) expect(way).not.toBe("goes");
    expect(JSON.stringify(said)).not.toMatch(/merged|owner|claimed/);
    expect(await tasks(w), "a task was made").toBe(before);
  });

  it("merged twice: the reminder is of the last merge and of whoever made it", async () => {
    const w = await make("gop_hai_lan");
    const M = w.conversations.M;
    await rows(
      w,
      "update company_members set name = case user_id when $1 then $2 else $3 end where user_id = any ($4)",
      [w.id.TL, nameOf("T" as never), nameOf("CA" as never), [w.id.TL, w.id.CA]],
    );
    await look(w, PERSON.K, w.contacts.M, PHONES.M, saw("zalo-M", "none"));
    await bring(w, await message(w, "zalo-M", "[lời M mới]"));
    await rows(w, "update conversations set started_at = now() - interval '9 days' where id = $1", [
      M,
    ]);
    // Everything said so far is older than the first merge: a message that went after it ends the reminder.
    await rows(
      w,
      "update conversation_entries set wrote_at = wrote_at - interval '8 days' where conversation_id = $1",
      [M],
    );
    const notice = async () =>
      (
        (await as(w, PERSON.K, (c) => c.query("select app.messaging_merge_notice($1) as r", [M])))
          .rows[0] as { r: { at: string; by: string } }
      ).r;
    const [first, second] = [await person(w, ["Buyer"]), await person(w, ["Buyer"])];
    await doors(w).merge(first, w.contacts.M);
    // Four days pass, and somebody else had pressed: a contact that is gone takes no change, so the scene is set past the triggers.
    await rows(w, "alter table contacts disable trigger user");
    await rows(
      w,
      "update contacts set removed_at = now() - interval '4 days', removed_by = $2 where id = $1",
      [first, w.id.CA],
    );
    await rows(w, "alter table contacts enable trigger user");
    const old = await notice();
    expect(old.by).toBe(nameOf("CA" as never));
    await doors(w).merge(second, w.contacts.M);
    const now = await notice();
    expect(now.by, "somebody else is named").toBe(nameOf("T" as never));
    expect(Date.parse(now.at), "the day of the merge before").toBeGreaterThan(
      Date.parse(old.at) + 3 * 86_400_000,
    );
  });

  it("found by two numbers: the digits are of the one looked up last", async () => {
    const w = await make("hai_so_gop");
    const second = freshPhone();
    await phones(w, w.contacts.M, [PHONES.M, second]);
    await look(w, PERSON.K, w.contacts.M, PHONES.M, saw("zalo-M", "none"));
    await later(w);
    await look(w, PERSON.K, w.contacts.M, second, saw("zalo-M", "none"));
    await rows(w, "update conversations set started_at = now() - interval '3 days' where id = $1", [
      w.conversations.M,
    ]);
    await doors(w).merge(await person(w, ["Buyer"]), w.contacts.M);
    const { rows: said } = await as(w, PERSON.K, (c) =>
      c.query("select app.messaging_merge_notice($1) ->> 'tail' as tail", [w.conversations.M]),
    );
    expect(said, "the digits of the number before").toEqual([{ tail: second.slice(-3) }]);
  });
});

describe("so la", () => {
  /** N was made of two contacts, and writes for the first time from a number nobody has. */
  async function firstFromNew(suffix: string) {
    const w = await make(suffix);
    await doors(w).merge(await person(w, ["Buyer"]), w.contacts.N);
    await later(w);
    const talk = await stranger(w, "zalo-moi", "[lời từ số lạ]");
    await later(w);
    return { w, talk, phone: freshPhone() };
  }

  it("typed right at the contact: shut", async () => {
    const { w, talk, phone } = await firstFromNew("ghi_thang");
    await phones(w, w.contacts.N, [PHONES.N, phone]);
    await later(w);
    await look(w, PERSON.K, w.contacts.N, phone, saw("zalo-moi", "none"));
    const before = await tasks(w);
    expect((await ways(w, talk)).sent, "goes where nobody knows whose number it is").toBe("locked");
    expect(await tasks(w)).toBe(before);
  });

  it("recorded as a contact of its own, looked up, then merged: K answers", async () => {
    const { w, talk, phone } = await firstFromNew("ghi_rieng");
    const own = await person(w, ["Buyer"]);
    await phones(w, own, [phone]);
    await later(w);
    await look(w, PERSON.K, own, phone, saw("zalo-moi", "none"));
    await later(w);
    await doors(w).merge(own, w.contacts.N);
    expect(await words(w, "K", talk)).toEqual(["[lời từ số lạ]"]);
    expect((await ways(w, talk)).sent, "the advised way does not open it").toBe("goes");
  });

  it("a second number of M is Y's, who wrote before: K reads nothing of Y until Y is a contact of their own", async () => {
    const w = await make("so_cua_y");
    await look(w, PERSON.K, w.contacts.M, PHONES.M, saw("zalo-M", "none"));
    const Y = await stranger(w, "zalo-Y", "[lời của Y]");
    await later(w);
    const second = freshPhone();
    await phones(w, w.contacts.M, [PHONES.M, second]);
    await look(w, PERSON.K, w.contacts.M, second, saw("zalo-Y", "none"));
    expect(await words(w, "K", Y), "K reads Y as M").toEqual([]);
    expect((await ways(w, Y, "T")).sent, "the team lead cannot answer Y").toBe("goes");
    await phones(w, w.contacts.M, [PHONES.M]);
    const own = await person(w, ["Buyer"]);
    await phones(w, own, [second]);
    await later(w);
    await look(w, PERSON.K, own, second, saw("zalo-Y", "none"));
    expect((await words(w, "K", Y))[0], "Y is known and K reads nothing").toBe("[lời của Y]");
  });
});
