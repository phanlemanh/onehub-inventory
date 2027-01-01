// Row ZL-8 (gui-can-qua-zalo-cua-san, eval E8), migration 086: a unit that went to a buyer cannot be removed, nor can one be sent
// that is being removed. The words on the screen are tests/gui-can-zalo-xoa-can.test.ts.
import { randomUUID } from "node:crypto";

import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { as, handOver, nameOf, one, place, rows, unit } from "./hop-thu-world";
import type { Reader } from "./khach-bang";
import { person, PERSON } from "./khach-world";
import {
  cardsOf,
  dropSendWorld,
  mayGo,
  sendWorld,
  store,
  writeCards,
  type SendWorld,
} from "./gui-can-zalo-world";

vi.mock("server-only", () => ({}));

let w: SendWorld;
let made = 0;
beforeAll(async () => {
  w = await sendWorld("xoa_can");
});
afterAll(() => dropSendWorld(w));

const fresh = async () => {
  const listing = await unit(w, PERSON.D, w.contacts.A);
  await mayGo(w, listing, `MAU-X${(made += 1)}`);
  return listing;
};
type Said = { code: string; reason: string | null };
const remove = (who: Reader, listing: string, hold: () => Promise<void> = async () => {}) =>
  as(w, PERSON[who], async (c) => {
    const { rows: said } = await c.query(
      "select r.code, r.reason from listings l, app.remove_listing(l.id, l.version) r where l.id = $1",
      [listing],
    );
    await hold();
    return (said[0] ?? { code: "not-found", reason: null }) as Said;
  });
const isThere = async (listing: string) =>
  (
    await one<{ here: boolean }>(
      w,
      "select removed_at is null as here from listings where id = $1",
      [listing],
    )
  ).here;

describe("a unit in a message to a buyer", () => {
  it.each([
    ["sending", { code: "blocked", reason: "sent" }],
    ["delivered", { code: "blocked", reason: "sent" }],
    ["unclear", { code: "blocked", reason: "sent" }],
    ["not-sent", { code: "ok", reason: null }],
  ])("the message is «%s»: %o, from its keeper and from the team lead", async (delivery, says) => {
    for (const who of ["D", "T"] as const) {
      const [first, listing] = [w.ready[0]!, await fresh()];
      expect(
        await store(w, "K", w.conversations.M, cardsOf([first, listing]), { delivery }),
      ).toEqual({ entry: expect.any(String) });
      expect(await remove(who, listing), `${who}: a message that is ${delivery}`).toEqual(says);
      expect(await isThere(listing)).toBe(says.code !== "ok");
    }
  });

  it("goes free once the message is known not to have gone", async () => {
    const listing = await fresh();
    const done = await store(w, "K", w.conversations.M, cardsOf([listing]));
    expect(await remove("D", listing)).toEqual({ code: "blocked", reason: "sent" });
    await rows(w, "update conversation_entries set delivery = 'not-sent' where id = $1", [
      "entry" in done ? done.entry : "",
    ]);
    expect(await remove("D", listing)).toEqual({ code: "ok", reason: null });
  });

  it("the card a keeper sent to the owner holds nothing", async () => {
    const listing = await fresh();
    const card = [{ listing, position: 1, forBuyer: false }];
    expect(
      await store(w, "D", w.conversations.A, card, { as: "owner", delivery: "delivered" }),
    ).toEqual({ entry: expect.any(String) });
    expect(await remove("D", listing), "an owner's card holds it").toEqual({
      code: "ok",
      reason: null,
    });
  });

  it("closed and shared are said as before, and whoever may not remove it is told nothing of the message", async () => {
    const listing = await fresh();
    await store(w, "K", w.conversations.M, cardsOf([listing]), { delivery: "delivered" });
    for (const who of ["K", "CA"] as const)
      expect(await remove(who, listing), who).toEqual({ code: "forbidden", reason: null });
    await rows(
      w,
      "update listings set standard_status = 'Closed', close_price = 1, close_date = current_date where id = $1",
      [listing],
    );
    expect(await remove("D", listing)).toEqual({ code: "blocked", reason: "closed" });
  });
});

describe("who reads what of the units of a message", () => {
  it("a card to a person who owns and buys, from somebody with both jobs: never a message that nobody sees", async () => {
    const both = await person(w, ["Seller", "Buyer"]);
    await unit(w, PERSON.D, both);
    // Whoever sends a card looks after the person: here they keep another unit of theirs.
    const kept = await unit(w, PERSON.H, both);
    const { id: conversation } = await one<{ id: string }>(
      w,
      `insert into conversations (company_id, channel_id, account, zalo_user, contact_id)
       select company_id, channel_id, account, 'zalo-hai-ben', $2 from conversations where id = $1 returning id`,
      [w.conversations.M, both],
    );
    const sent = await store(
      w,
      "H",
      conversation,
      [{ listing: w.ready[0]!, position: 1, forBuyer: false }],
      { as: "owner", delivery: "delivered" },
    );
    const entry = "entry" in sent ? sent.entry : "";
    const readers = async () => {
      const seen: string[] = [];
      for (const who of ["T", "CA", "H", "D", "K"] as const) {
        const lines = await as(w, PERSON[who], async (c) => {
          const { rows: found } = await c.query(
            "select e.id from conversation_entries e join conversation_cards c on c.entry_id = e.id where e.id = $1",
            [entry],
          );
          return found.length;
        });
        if (lines > 0) seen.push(who);
      }
      return seen;
    };
    const { side } = await one<{ side: string }>(
      w,
      "select transaction_side as side from conversation_entries where id = $1",
      [entry],
    );
    expect(side).toBe("unclear");
    expect(await readers(), "who sees a card on no side").toEqual(["T", "CA", "H"]);
    await handOver(w, kept, PERSON.D);
    expect(await readers(), "the sender keeps no unit of theirs any more").toEqual(["T", "CA"]);
    await as(w, PERSON.T, (c) =>
      c.query("select app.messaging_set_entry_side($1, 'list')", [entry]),
    );
    expect(await readers(), "who sees it once the team lead has sorted it").toEqual(
      expect.arrayContaining(["T", "CA", "D"]),
    );
  });

  const read = async (role: string) =>
    (
      await rows<{ c: string }>(
        w,
        `select a.attname as c from pg_attribute a where a.attrelid = 'conversation_cards'::regclass and a.attnum > 0
            and not a.attisdropped and has_column_privilege($1, a.attrelid, a.attnum, 'SELECT') order by 1`,
        [role],
      )
    ).map((r) => r.c);

  it("the messaging service reads nothing: not that units went to a buyer, not which one moved", async () => {
    expect(await read("quy_hang_messaging"), "the service can tell a buyer by it").toEqual([]);
  });

  it("the role that removes a unit reads which message it is in and whether a buyer got it, and no word of it", async () => {
    expect(await read("quy_hang_identity")).toEqual([
      ...["company_id", "entry_id", "for_buyer", "listing_id", "mark", "position"],
    ]);
  });
});

/** K's press as the door makes it: the line by the function of the database, then its units. */
const press = async (listing: string, hold: () => Promise<void> = async () => {}) => {
  const author = await nameOf(w, PERSON.K);
  return as(w, PERSON.K, async (c) => {
    const task = {
      ...{ requestId: randomUUID(), author, kind: "send-text", text: "[lời]" },
      conversationId: w.conversations.M,
    };
    const { rows: placed } = await c.query("select app.messaging_place_task($1::jsonb) as r", [
      JSON.stringify(task),
    ]);
    const { entryId, why } = (placed[0] as { r: { entryId: string; why?: string } }).r;
    if (why) throw new Error(`the press was refused: ${why}`);
    await writeCards(c, w.A, entryId, cardsOf([listing]));
    await hold();
  }).then(
    () => "stored",
    (error: { code?: string; constraint?: string }) => {
      if (error.code === undefined) throw error;
      return error.constraint ?? error.code;
    },
  );
};
const waits = () =>
  vi.waitFor(
    async () =>
      expect(
        await rows(
          w,
          "select 1 from pg_stat_activity where datname = current_database() and wait_event_type = 'Lock'",
        ),
        "nobody waits",
      ).not.toEqual([]),
    { timeout: 5_000, interval: 20 },
  );
/** A unit that is gone is in no message that may have gone. */
const GONE_YET_SENT = `
  select l.id from listings l join conversation_cards c on c.listing_id = l.id and c.for_buyer
    join conversation_entries e on e.id = c.entry_id
   where l.removed_at is not null and e.delivery <> 'not-sent'`;

describe("removed and sent at the same moment", () => {
  it("the press is first: the removal waits, then says that it was sent", async () => {
    const listing = await fresh();
    let removal: Promise<Said> | undefined;
    const pressed = await press(listing, async () => {
      removal = remove("T", listing);
      await waits();
    });
    expect([pressed, await removal]).toEqual(["stored", { code: "blocked", reason: "sent" }]);
  });

  it("the removal is first: the press waits, then nothing of the message is stored", async () => {
    const listing = await fresh();
    const lines = () => rows(w, "select id from conversation_entries where kind = 'out'");
    const before = (await lines()).length;
    let pressed: Promise<string> | undefined;
    const removed = await remove("T", listing, async () => {
      pressed = press(listing);
      await waits();
    });
    expect([removed.code, await pressed], "a unit that is gone was sent").toEqual([
      "ok",
      "conversation_cards_unit_here",
    ]);
    expect((await lines()).length, "a line without its units was kept").toBe(before);
  });

  it("fifty times at once: exactly one of the two happens", async () => {
    const seen = new Set<string>();
    // How far each reaches before its first lock differs from machine to machine: a few milliseconds let one side win every turn.
    const HEAD_STARTS_MS = [0, 3, 10, 30, 90];
    for (let n = 0; n < 50; n += 1) {
      const listing = await fresh();
      const late = () =>
        new Promise<void>((done) => setTimeout(done, HEAD_STARTS_MS[n % HEAD_STARTS_MS.length]));
      const [pressed, removed] = await Promise.all(
        n % 2
          ? [press(listing), late().then(() => remove("T", listing))]
          : [late().then(() => press(listing)), remove("T", listing)],
      );
      const [sent, gone] = [pressed === "stored", removed.code === "ok"];
      expect(sent !== gone, `turn ${n}: ${pressed}, ${JSON.stringify(removed)}`).toBe(true);
      seen.add(pressed);
    }
    expect(await rows(w, GONE_YET_SENT), "a removed unit is in a message").toEqual([]);
    expect(seen, "one of the two always won, so the race was not run").toContain("stored");
    expect(seen.size).toBeGreaterThan(1);
  });
});

it("the scene can send at all", async () => {
  expect(
    await place(w, PERSON.K, {
      ...{ kind: "send-text", conversationId: w.conversations.M, text: "[lời]" },
    }),
  ).toMatchObject({ entryId: expect.any(String) });
});
