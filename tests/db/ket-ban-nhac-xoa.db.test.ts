// Row ZL-4 (so-co-zalo-va-ket-ban, AC-8), migration 073, through the contacts door: a person asked to be erased at a
// contact that was removed, and is on Zalo behind another contact, in use, with another number. The team lead is told that
// contact's name and nothing of Zalo; the agent in charge of it is told nothing.
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import type { ActionName } from "@/modules/identity";
import type { ContactList, ContactListItem } from "@/modules/contacts";
import { createContactsHandlers } from "@/modules/contacts/contacts-http";
import { withCompany, type DbClient } from "@/modules/identity/with-company";

import { dropWorld, type Person, type World } from "./bang-quyen-world";
import {
  contact,
  conversationOf,
  disown,
  inbox,
  look,
  lookUp,
  mergeContacts,
  one,
  poll,
  readTask,
  recognise,
  relationOf,
  removeContact,
  rows,
  saw,
  unit,
} from "./hop-thu-world";

const ONE = "0900000001";
const TWO = "0900000002";

let w: World | undefined;
afterEach(async () => {
  if (w) await dropWorld(w);
  w = undefined;
});

/** `last` runs when the door has asked everything, before its transaction ends; `first`, before it asks anything. */
const contactsAs = (
  world: World,
  who: Person,
  last: (c: DbClient) => Promise<unknown> = async () => {},
  first: (c: DbClient) => Promise<unknown> = async () => {},
) =>
  createContactsHandlers({
    withCompany: (pool, ctx, fn) =>
      withCompany(pool, ctx, async (c) => {
        await first(c);
        const result = await fn(c);
        await last(c);
        return result;
      }),
    door: async (_req: Request, action: ActionName) => {
      const { scope } = await one<{ scope: string | null }>(
        world,
        `select max(p.scope) as scope from app.permissions p join company_members m on p.role = any (m.roles)
          where m.company_id = $1 and m.user_id = $2 and p.action = $3`,
        [world.A, world.id[who], action],
      );
      if (!scope) return "forbidden" as const;
      return {
        pool: world.pool,
        ctx: { userId: world.id[who], companyId: world.A },
        scope,
      } as never;
    },
  });
const listAs = async (world: World, who: Person) =>
  (await (
    await contactsAs(world, who).list(new Request("http://x/api/v1/contacts"))
  ).json()) as ContactList;
const askErase = async (
  world: World,
  id: string,
  daysAgo = 1,
  last?: (c: DbClient) => Promise<unknown>,
  first?: (c: DbClient) => Promise<unknown>,
) => {
  const { version, on } = await one<{ version: number; on: string }>(
    world,
    "select version, to_char(current_date - $2::int, 'YYYY-MM-DD') as on from contacts where id = $1",
    [id, daysAgo],
  );
  return contactsAs(world, "TL", last, first).erase(
    new Request(`http://x/api/v1/contacts/${id}/erase`, {
      method: "POST",
      body: JSON.stringify({ version, requestedOn: on }),
    }),
    id,
  );
};
const eraseAs = async (world: World, id: string, daysAgo = 1) => {
  const res = await askErase(world, id, daysAgo);
  expect(res.status).toBe(200);
  return (await res.json()) as { left?: ContactListItem[]; others?: string[] };
};

describe("nhac xoa lien he dang dung", () => {
  it("the erase answer and the list name it to the team lead, until it is erased too", async () => {
    w = await inbox("ket_ban_nhac_xoa");
    const d = await contact(w, [ONE]);
    await unit(w, "LA", d);
    await recognise(w, "LA", d, ONE, "u1");
    await disown(w, d);
    await removeContact(w, d);
    const e = await contact(w, [TWO]);
    await unit(w, "X", e);
    const found = await readTask(w, "X", await look(w, "X", e, TWO, saw("u1", "none")));
    expect(found!["why"]).toBeUndefined();

    const answer = await eraseAs(w, d);
    expect(answer.left).toEqual([expect.objectContaining({ id: e, inUse: true })]);
    const lead = await listAs(w, "TL");
    expect(lead.due?.rows).toEqual([expect.objectContaining({ id: e, inUse: true })]);
    // It is in use: it stays in the list too, and nothing in the answer comes from Zalo.
    expect(lead.contacts.map((c) => c.id)).toContain(e);
    expect(JSON.stringify([answer, lead])).not.toMatch(/zalo|conversation|earlier|u1/i);

    // X keeps its unit and reads it, without the mark.
    const agent = await listAs(w, "X");
    expect(agent.due).toBeUndefined();
    const row = agent.contacts.find((c) => c.id === e);
    expect(row).toBeDefined();
    expect(row).not.toHaveProperty("eraseDueOn");

    expect((await eraseAs(w, e)).left).toBeUndefined();
    expect((await listAs(w, "TL")).due).toBeUndefined();
    expect(await rows(w, "select 1 from conversations")).toEqual([]);
  });

  /** D was removed, asked to be erased, and is on Zalo behind E, in use. */
  const marked = async (suffix: string) => {
    w = await inbox(`ket_ban_nhac_${suffix}`);
    const d = await contact(w, [ONE]);
    await unit(w, "LA", d);
    await recognise(w, "LA", d, ONE, "u1");
    await disown(w, d);
    await removeContact(w, d);
    const e = await contact(w, [TWO]);
    await unit(w, "X", e);
    await readTask(w, "X", await look(w, "X", e, TWO, saw("u1", "none")));
    const answer = await eraseAs(w, d, 7);
    expect(answer.left?.map((r) => r.id)).toEqual([e]);
    expect(answer).not.toHaveProperty("others");
    return { w, e, day: answer.left![0]!.eraseDueOn };
  };

  it("somebody else is erased a week later: the answer says E is not of this request, and E keeps its own day", async () => {
    const { w, e, day } = await marked("nguoi_khac");
    const z = await contact(w, ["0900000004"]);
    const answer = await eraseAs(w, z);
    expect(answer.left).toEqual([expect.objectContaining({ id: e, inUse: true, eraseDueOn: day })]);
    expect(answer.others).toEqual([e]);
  });

  it("E is merged into K: K is the one named, in use, never the merged row; K erased, nobody waits", async () => {
    const { w, e, day } = await marked("da_gop");
    const k = await contact(w, ["0900000003"]);
    await mergeContacts(w, e, k);
    const due = (await listAs(w, "TL")).due;
    expect(due?.rows).toEqual([expect.objectContaining({ id: k, inUse: true, eraseDueOn: day })]);
    expect(due).toMatchObject({ more: false, since: day });
    expect((await eraseAs(w, k)).left).toBeUndefined();
    expect((await listAs(w, "TL")).due).toBeUndefined();
    expect(await rows(w, "select 1 from contacts where erase_due_on is not null")).toEqual([]);
  });
});

// The conversation leaves the contact being erased while the erasure is on its way: marked before it moved, so nobody was
// told that the person's messages are behind another contact. The erasure must go back whole, and find that contact when
// the door tries it again. The service and the person who looked are other connections than the one that erases.
describe("xoa du lieu dua voi chuyen cuoc", () => {
  /** D was removed and is on Zalo; X looks E up, and the person found is D's. */
  const scene = async (suffix: string) => {
    w = await inbox(`ket_ban_dua_${suffix}`);
    const d = await contact(w, [ONE]);
    await unit(w, "LA", d);
    await recognise(w, "LA", d, ONE, "u1");
    await disown(w, d);
    await removeContact(w, d);
    const e = await contact(w, [TWO]);
    await unit(w, "X", e);
    return { w, d, e };
  };
  type Left = { held_by: string | null; erased: boolean; due: string | null; name: string | null };
  /** Who holds the conversation, whether D is erased, and since how many days E waits to be. */
  const left = (world: World, d: string, e: string) =>
    one<Left>(
      world,
      `select (select contact_id from conversations) as held_by, d.erased_at is not null as erased, d.full_name as name,
              current_date - e.erase_due_on as due
         from contacts d, contacts e where d.id = $1 and e.id = $2`,
      [d, e],
    );
  /** Runs before the end of the first try only, and counts the tries of one press. */
  const firstTry = (move: () => Promise<unknown>) => {
    const press = {
      tries: 0,
      last: async () => {
        press.tries += 1;
        if (press.tries === 1) await move();
      },
    };
    return press;
  };
  const NOBODY_TOLD =
    "the messages of an erased person stay behind another contact, and nobody is told";

  it("moves before the erasure ends: it goes back and is tried again by itself, and E is the one named", async () => {
    const { w, d, e } = await scene("chuyen");
    const press = firstTry(() => look(w, "X", e, TWO, saw("u1", "none")));
    const res = await askErase(w, d, 1, press.last);
    expect(await left(w, d, e), NOBODY_TOLD).toEqual({
      ...{ held_by: e, erased: true, due: 1, name: null },
    });
    expect(res.status).toBe(200);
    expect(press.tries).toBe(2);
    const answer = (await res.json()) as { left?: ContactListItem[]; others?: string[] };
    expect(answer.left).toEqual([expect.objectContaining({ id: e, inUse: true })]);
    expect(answer).not.toHaveProperty("others");
    await eraseAs(w, e);
    expect(await rows(w, "select 1 from conversations")).toEqual([]);
  });

  it("moves again at every try: not erased, nobody marked, nobody blamed; pressed again it goes through", async () => {
    const { w, d } = await scene("ba_lan");
    const others: string[] = [];
    for (const n of [4, 5, 6]) others.push(await contact(w, [`090000000${n}`]));
    let tries = 0;
    const res = await askErase(w, d, 1, () =>
      w!.db.owner.query(
        "update conversations set contact_id = $1, earlier_contact_ids = earlier_contact_ids || contact_id",
        [others[tries++]],
      ),
    );
    expect(tries).toBe(3);
    expect([res.status, await res.json()]).toEqual([409, { error: "not-erased" }]);
    expect(
      await rows(
        w,
        "select 1 from contacts where erase_due_on is not null or erased_at is not null",
      ),
    ).toEqual([]);
    expect((await eraseAs(w, d)).left).toEqual([expect.objectContaining({ id: others[2] })]);
  });

  // E waits from another request. That day may be too late for this one, which would be put off without a word.
  it.each([
    ["later", 0, 7, 2],
    ["the same day", 7, 7, 1],
    ["earlier", 9, 9, 1],
  ])("E waits from another request, %s: the earlier day stands", async (_, was, due, tries) => {
    const { w, d, e } = await scene(`ngay_${was}`);
    await w.db.owner.query("begin");
    await w.db.owner.query("set local role quy_hang_identity");
    await w.db.owner.query(
      "update contacts set erase_due_on = current_date - $2::int where id = $1",
      [e, was],
    );
    await w.db.owner.query("commit");
    const press = firstTry(() => look(w, "X", e, TWO, saw("u1", "none")));
    expect((await askErase(w, d, 7, press.last)).status).toBe(200);
    expect(await left(w, d, e), "put off to the day of another request").toEqual({
      ...{ held_by: e, erased: true, due, name: null },
    });
    expect(press.tries).toBe(tries);
  });

  // The rows merged into the one erased are erased with it, in whatever order the database takes them; joined by merging,
  // it takes them in the order of their ids. The one that holds the conversation may so come after the others.
  it.each(["first", "last"])(
    "two contacts merged into the one erased, which is taken %s: erased at the first try, with the conversation",
    async (when) => {
      w = await inbox(`ket_ban_ba_tang_${when}`);
      const ids: string[] = [];
      for (const phone of [ONE, TWO, "0900000003"]) ids.push(await contact(w, [phone]));
      ids.sort();
      if (when === "first") ids.reverse();
      const [a, b, k] = ids as [string, string, string];
      const { phones } = await one<{ phones: string }>(
        w,
        "select phones from contacts where id = $1",
        [a],
      );
      await unit(w, "LA", a);
      await recognise(w, "LA", a, phones, "u1");
      await disown(w, a);
      await mergeContacts(w, a, b);
      await mergeContacts(w, b, k);
      expect(await rows(w, "select contact_id from conversations")).toEqual([{ contact_id: k }]);
      const press = firstTry(async () => {});
      const res = await askErase(w, k, 1, press.last, (c) =>
        c.query("set local enable_nestloop = off; set local enable_hashjoin = off"),
      );
      expect(
        [res.status, press.tries],
        "a contact with others merged into it can never be erased",
      ).toEqual([200, 1]);
      expect(await rows(w, "select 1 from conversations")).toEqual([]);
      expect(await rows(w, "select 1 from contacts where erased_at is null")).toEqual([]);
    },
  );

  it("looks at the person's own brokerage only: what stands in another one never holds the erasure back", async () => {
    const { w, d } = await scene("hai_san");
    const other = await contact(w, ["0900000009"], "B");
    // No door writes this; it is what would make the function look across, if it did.
    await w.db.owner.query("begin");
    await w.db.owner.query("set local session_replication_role = replica");
    await w.db.owner.query(
      `insert into conversations (company_id, channel_id, account, zalo_user, contact_id, earlier_contact_ids)
       select $1, id, 'x', 'u9', $2, array[$3::uuid] from messaging_channels where company_id = $4`,
      [w.B, other, d, w.A],
    );
    await w.db.owner.query("commit");
    const press = firstTry(async () => {});
    const res = await askErase(w, d, 1, press.last);
    expect([res.status, press.tries], "held back by another brokerage").toEqual([200, 1]);
    expect(await rows(w, "select contact_id from conversations")).toEqual([{ contact_id: other }]);
  });

  /** Until another connection waits for a lock: the two really overlap. */
  const somebodyWaits = (world: World) =>
    vi.waitFor(
      async () =>
        expect(
          await rows(
            world,
            "select 1 from pg_stat_activity where datname = current_database() and wait_event_type = 'Lock'",
          ),
        ).toHaveLength(1),
      { timeout: 5000, interval: 25 },
    );
  /** The same world, where a transaction that is about to be saved waits for `go`. */
  const slow = (world: World) => {
    let go = () => {};
    let arrived = () => {};
    const gate = new Promise<void>((done) => (go = done));
    const ready = new Promise<void>((done) => (arrived = done));
    const pool = {
      connect: async () => {
        const c = await world.pool.connect();
        return {
          release: () => c.release(),
          query: async (text: string, values?: unknown[]) => {
            if (text === "commit") {
              arrived();
              await gate;
            }
            return c.query(text, values);
          },
        };
      },
    };
    return { world: { ...world, pool } as unknown as World, go, ready };
  };

  /** The person is found behind E, and that is saved only while the erasure waits its turn to be saved. */
  const overlap = async (world: World, d: string, e: string) => {
    const { taskId } = await lookUp(world, "X", TWO, { contactId: e, card: true });
    await poll(world, { claims: [taskId] });
    const { world: held, go, ready } = slow(world);
    let moving: Promise<unknown> = Promise.resolve();
    const press = firstTry(async () => {
      moving = poll(held, { results: [{ taskId, ...saw("u1", "none") }] });
      await ready;
    });
    const erasing = askErase(world, d, 1, press.last);
    await somebodyWaits(world);
    go();
    await moving;
    return erasing;
  };

  it("moves while the erasure waits for the channel: it looks after it has it, so E is named too", async () => {
    const { w, d, e } = await scene("cho_kenh");
    const res = await overlap(w, d, e);
    expect(
      await left(w, d, e),
      "the erasure looked before it held the channel, or at what was there before",
    ).toEqual({ held_by: e, erased: true, due: 1, name: null });
    expect(res.status).toBe(200);
  });

  // Triggers of one event run in the order of their names: this one must come after the one that takes the channel.
  it("it looks after the conversation followed the contact, never before", async () => {
    const { w } = await scene("thu_tu");
    const named = await rows<{ tgname: string }>(
      w,
      `select t.tgname from pg_trigger t join pg_proc p on p.oid = t.tgfoid
        where t.tgrelid = 'contacts'::regclass and t.tgdeferrable and t.tginitdeferred
          and p.proname in ('messaging_follow_contact', 'messaging_nobody_left_behind') order by t.tgname`,
    );
    expect(named.map((t) => t.tgname)).toEqual([
      "messaging_follow_contact",
      "messaging_follow_contact_then_look_again",
    ]);
    // Neither the service nor a person signed in may call it, and it writes nothing.
    expect(
      await one(
        w,
        `select pg_get_userbyid(p.proowner) as owner, p.provolatile as kind,
                has_function_privilege('quy_hang_messaging', p.oid, 'EXECUTE') as service,
                has_function_privilege('quy_hang_app', p.oid, 'EXECUTE') as person
           from pg_proc p where p.oid = 'app.messaging_nobody_left_behind()'::regprocedure`,
      ),
    ).toEqual({ owner: "quy_hang_identity", kind: "v", service: false, person: false });
  });

  it("E is merged into K at the same time: neither waits for the other for ever, and K is named next", async () => {
    const { w, d, e } = await scene("gop_cung_luc");
    const k = await contact(w, ["0900000003"]);
    await look(w, "X", e, TWO, saw("u1", "none"));
    const { world: held, go, ready } = slow(w);
    // The merge has both contacts and is not over; the erasure marks E, so it waits for the merge, then ends.
    const merging = mergeContacts(held, e, k);
    await ready;
    const press = firstTry(async () => {});
    const erasing = askErase(w, d, 1, press.last);
    await somebodyWaits(w);
    go();
    await merging;
    const res = await erasing;
    // The row merged got the mark, and stands for K: a reminder is there, so nothing is refused for nothing.
    expect([res.status, press.tries], "sent back for nothing").toEqual([200, 1]);
    expect(await rows(w, "select contact_id from conversations")).toEqual([{ contact_id: k }]);
    expect((await listAs(w, "TL")).due?.rows).toEqual([expect.objectContaining({ id: k })]);
  });

  it("found behind E, which is merged into K, while D is being erased: K is the one named", async () => {
    const { w, d, e } = await scene("chuyen_roi_gop");
    const k = await contact(w, ["0900000003"]);
    const press = firstTry(async () => {
      await look(w!, "X", e, TWO, saw("u1", "none"));
      await mergeContacts(w!, e, k);
    });
    const res = await askErase(w, d, 1, press.last);
    expect([res.status, press.tries]).toEqual([200, 2]);
    const { left: named } = (await res.json()) as { left?: ContactListItem[] };
    expect(named).toEqual([expect.objectContaining({ id: k, inUse: true })]);
  });

  it("control: nothing moves meanwhile, D is erased at the first press with the conversation", async () => {
    const { w, d, e } = await scene("doi_chung");
    expect((await askErase(w, d)).status).toBe(200);
    expect(await left(w, d, e)).toEqual({ held_by: null, erased: true, due: null, name: null });
  });
});

// Somebody's number belongs to a person who is already another contact's: the row says so, with what Zalo said of that
// person, and not whose it is. The person erased may be that one, so nothing of them stays behind.
describe("dong «dang gan voi lien he khac» sau khi xoa", () => {
  it("the person is erased: what was known through somebody else's number goes too", async () => {
    w = await inbox("ket_ban_dong_khac");
    const d = await contact(w, [ONE]);
    await unit(w, "LA", d);
    await recognise(w, "LA", d, ONE, "u1");
    const e = await contact(w, [TWO]);
    await unit(w, "X", e);
    await look(w, "X", e, TWO, saw("u1", "friend"));
    expect(await relationOf(w, e)).toMatchObject({ result: "attached", relation: "friend" });
    // Control: the erasure of somebody who was never on Zalo changes nothing of it.
    await eraseAs(w, await contact(w, ["0900000004"]));
    expect(await relationOf(w, e)).toMatchObject({ result: "attached" });
    await eraseAs(w, d);
    expect(
      await relationOf(w, e),
      "still says what Zalo told of the person erased",
    ).toBeUndefined();
    expect(await rows(w, "select 1 from messaging_tasks")).toEqual([]);
  });

  // A limit the card names: the line does not say whose it is, so one about a third person goes as well.
  it("the line about somebody else goes too, and that person's own conversation stays", async () => {
    w = await inbox("ket_ban_dong_nguoi_ba");
    const [d, other] = [await contact(w, [ONE]), await contact(w, ["0900000005"])];
    await unit(w, "LA", d);
    await unit(w, "LA", other);
    await recognise(w, "LA", d, ONE, "u1");
    await recognise(w, "LA", other, "0900000005", "u2");
    const f = await contact(w, [TWO]);
    await unit(w, "X", f);
    await look(w, "X", f, TWO, saw("u2", "none"));
    expect(await relationOf(w, f)).toMatchObject({ result: "attached" });
    await eraseAs(w, d);
    expect(await relationOf(w, f)).toBeUndefined();
    expect(await conversationOf(w, "u2")).toMatchObject({ contact_id: other });
  });
});
