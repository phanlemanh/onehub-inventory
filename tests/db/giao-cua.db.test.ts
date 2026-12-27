// Row ZL-3 (hop-thu-giao-va-quyen, AC-7): keeping somebody unknown as a contact, and correcting the number they gave, through the doors
// and on the real tables. What the lock makes of it afterwards: giao-khoa and giao-su-kien. The sign-in alone is a stand-in.
import { randomUUID } from "node:crypto";

import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { mayAddNumber } from "@/modules/contacts/server";
import { withCompany } from "@/modules/identity/with-company";
import { readConversation, readInbox } from "@/modules/messaging/conversation-store";
import { createSenderHandlers } from "@/modules/messaging/sender-http";
import { saveSender } from "@/modules/messaging/sender-store";

import { dropWorld, type Person, type World } from "./bang-quyen-world";
import { age, ask, DAY, invite, stranger } from "./giao-world";
import {
  as,
  bring,
  carryOut,
  connect,
  contact,
  disconnect,
  HASH_2,
  inbox,
  mergeContacts,
  message,
  nobody,
  one,
  place,
  poll,
  rows,
  saw,
  talk,
  unit,
} from "./hop-thu-world";

const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});
const NEW = "0900000041";

/** Somebody unknown who wrote, given to F, a list agent with no unit. */
async function make(suffix: string) {
  const w = await inbox(`cua_${suffix}`);
  worlds.push(w);
  const F = await invite(w, "F", "ListAgent");
  const id = await stranger(w, "x");
  await ask(w, "TL", "select app.messaging_assign($1, $2, null, $3) as r", [
    id,
    w.id[F],
    randomUUID(),
  ]);
  return { w, F, id };
}
/** A contact changes only in the hands of a person: a team lead's here. */
const change = (w: World, id: string, what: string, ...values: unknown[]) =>
  as(w, "TL", (c) =>
    c.query(`update contacts set ${what}, version = version + 1 where id = $1`, [id, ...values]),
  );
type Said = [status: number, body: Record<string, unknown>];
async function press(
  w: World,
  who: Person,
  id: string,
  method: "POST" | "PATCH",
  body: object,
): Promise<Said> {
  const h = createSenderHandlers({
    withCompany,
    door: async () => ({
      pool: w.pool,
      ctx: { userId: w.id[who], companyId: w.A },
      scope: "own" as const,
    }),
  });
  const request = new Request("http://127.0.0.1/x", { method, body: JSON.stringify(body) });
  const res = await (method === "POST" ? h.save : h.correct)(request, id);
  const text = await res.text();
  // No answer repeats a number, not even the one that was typed.
  expect(text).not.toMatch(/\d{9}/);
  return [res.status, JSON.parse(text) as Record<string, unknown>];
}
const save = (w: World, who: Person, id: string, phone = NEW, more: object = {}) =>
  press(w, who, id, "POST", {
    requestId: randomUUID(),
    name: "[Tên] Người lạ",
    phone,
    contactType: "Seller",
    ...more,
  });
const correct = (w: World, who: Person, id: string, phone: string) =>
  press(w, who, id, "PATCH", { phone });
const kept = (w: World, id: string) =>
  one<{ contact_id: string | null; saved_contact: string | null; claimed_phone: string | null }>(
    w,
    "select contact_id, saved_contact, claimed_phone from conversations where id = $1",
    [id],
  );
const contacts = (w: World) =>
  rows<{ id: string; full_name: string; phones: string; owner_member: string }>(
    w,
    "select id, full_name, phones, owner_member from contacts where company_id = $1 order by created_at",
    [w.A],
  );
const CHANGED: Said = [409, { error: "conflict", why: "changed" }];

describe("saving somebody unknown", () => {
  it("makes one contact with the number as digits, attaches them to nobody, and keeps every message", async () => {
    const { w, F, id } = await make("moi");
    const lines = () =>
      rows(w, "select id from conversation_entries where conversation_id = $1 order by seq", [id]);
    const before = await lines();
    expect(await save(w, F, id, "+84 900 000 041")).toEqual([200, { saved: true }]);
    const [made, ...more] = await contacts(w);
    expect(more).toEqual([]);
    expect(made).toMatchObject({
      full_name: "[Tên] Người lạ",
      phones: NEW,
      owner_member: w.id[F],
    });
    expect(await kept(w, id), "attached without a lookup").toEqual({
      contact_id: null,
      saved_contact: made!.id,
      claimed_phone: NEW,
    });
    expect(await lines()).toEqual(before);

    // The same words once more, by anybody: it is saved already. Other words are not quietly dropped.
    expect(await save(w, "TL", id)).toEqual([200, { saved: true }]);
    expect(await save(w, "TL", id, "0900000042")).toEqual(CHANGED);
    expect(await contacts(w)).toHaveLength(1);
  });

  it("without a number, when they gave none, nothing is saved", async () => {
    const { w, F, id } = await make("khong_so");
    expect(await save(w, F, id, "", { phone: undefined })).toEqual(CHANGED);
    expect(await contacts(w)).toEqual([]);
  });

  it("two people at the same moment make one contact", async () => {
    const { w, F, id } = await make("cung_luc");
    expect(await Promise.all([save(w, F, id), save(w, "TL", id)])).toEqual([
      [200, { saved: true }],
      [200, { saved: true }],
    ]);
    expect(await contacts(w)).toHaveLength(1);
  });

  it.each([
    ["every line is past its 30 days", []],
    ["one line is, and one is not", ["tin mới"]],
  ])("while the service takes away what is past its 30 days: %s", async (name, stays) => {
    const { w, id } = await make(`don_${stays.length}`);
    await age(w, 10 * DAY);
    for (const text of stays) await bring(w, await message(w, "x", text));
    await age(w, 21 * DAY);
    let tidied: Promise<unknown> | undefined;
    const saved = as(w, "TL", async (client) => {
      // The door holds the conversation first. The service begins now, on a connection of its own.
      await client.query("select from conversations where id = $1 for update", [id]);
      let over = false;
      tidied = poll(w).finally(() => (over = true));
      tidied.catch(() => undefined);
      await vi.waitFor(async () => {
        const waits = await rows(
          w,
          "select from pg_stat_activity where datname = current_database() and wait_event_type = 'Lock'",
        );
        expect(over || waits.length > 0).toBe(true);
      }, 10_000);
      return saveSender(client, { userId: w.id.TL, companyId: w.A }, id, {
        fullName: "[Tên] Người lạ",
        phone: NEW,
        contactTypes: ["Seller"],
      });
    });
    const how = await Promise.allSettled([
      saved,
      saved.then(
        () => tidied,
        () => tidied,
      ),
    ]);
    expect(
      how.map((one) => (one.status === "rejected" ? String(one.reason) : "done")),
      "saving and tidying stopped each other",
    ).toEqual(["done", "done"]);
    expect(await saved).toEqual({ saved: true });
    expect((await kept(w, id)).saved_contact, name).toBe((await contacts(w))[0]!.id);
    const left = "select text from conversation_entries where conversation_id = $1 and kind = 'in'";
    expect(await rows(w, left, [id])).toEqual(stays.map((text) => ({ text })));
  });

  it("the number of an owner makes no second contact: the team lead is told whose it is, whoever it was given to is not", async () => {
    const { w, F, id } = await make("cua_chu");
    const A = await contact(w, [NEW]);
    await unit(w, "LA", A);
    expect(await save(w, F, id), "second contact for one number").toEqual([
      200,
      { known: "owner" },
    ]);
    expect(await save(w, "TL", id)).toEqual([200, { known: "owner", name: "[Tên] Chủ" }]);
    expect(
      (await contacts(w)).map((c) => c.id),
      "second contact for one number",
    ).toEqual([A]);
    // What they said is kept, and it opens nothing.
    expect(await kept(w, id)).toEqual({
      contact_id: null,
      saved_contact: null,
      claimed_phone: NEW,
    });
  });

  it("the number of a buyer: said, without a name to anybody", async () => {
    const { w, F, id } = await make("cua_khach");
    await change(w, await contact(w, [NEW]), "contact_types = '{Buyer}'");
    for (const who of [F, "TL"] as const)
      expect(await save(w, who, id), who).toEqual([200, { known: "buyer" }]);
    expect(await contacts(w)).toHaveLength(1);
  });

  it("a number that stands at two contacts", async () => {
    const { w, id } = await make("hai_noi");
    const A = await contact(w, [NEW]);
    await unit(w, "LA", A);
    await contact(w, ["0900000042", NEW]);
    expect(await save(w, "TL", id)).toEqual([200, { known: "two" }]);
    expect(await contacts(w)).toHaveLength(2);
  });

  it("is not for the admin, nor for a colleague who does not look after it, nor where an owner is already known", async () => {
    const { w, id } = await make("khong_phai");
    // The door that asks for the right is a stand-in here (sender-http.test.ts has it); the database says no by itself.
    const { said } = await ask<{ said: string }>(
      w,
      "CA",
      "select app.messaging_claim($1, $2) as said",
      [id, NEW],
    );
    expect(said, "saved by somebody who may not: the admin").toBe("not-allowed");
    expect((await save(w, "X", id))[0], "found by somebody who may not read it").toBe(404);
    const { conversation } = await talk(w);
    const before = await contacts(w);
    expect(await save(w, "TL", conversation)).toEqual(CHANGED);
    expect(await contacts(w)).toEqual(before);
  });
});

describe("whose the number is, whatever the conversation is closed for", () => {
  const BUYER: Said = [200, { known: "buyer" }];
  const OWNER: Said = [200, { known: "owner" }];
  const NAMED: Said = [200, { known: "owner", name: "[Tên] Chủ" }];
  const TWO: Said = [200, { known: "two" }];
  const why = async (w: World, id: string) =>
    (await ask<{ why: string }>(w, "TL", "select app.conversation_lock($1) ->> 'why' as why", [id]))
      .why;
  const buys = async (w: World, ...numbers: string[]) => {
    const B = await contact(w, numbers);
    await change(w, B, "contact_types = '{Buyer}'");
    return B;
  };
  /** The brokerage goes over to another account: the conversation stays on the one before. */
  const moved = async (suffix: string) => {
    const made = await make(suffix);
    await disconnect(made.w);
    await connect(made.w, HASH_2);
    return made;
  };
  /** Zalo showed this person for the number of an owner, and they stayed unknown. */
  const shown = async (suffix: string) => {
    const made = await make(suffix);
    const A = await contact(made.w, ["0900000046"]);
    await unit(made.w, "LA", A);
    await made.w.db.owner.query(
      `insert into number_lookups (company_id, number_id, account, conversation_id)
       select n.company_id, n.id, v.account, v.id from contact_numbers n, conversations v where n.contact_id = $1 and v.id = $2`,
      [A, made.id],
    );
    return made;
  };
  /** Saved as a contact with a number of its own, which owns a unit since, or does not. */
  const saved = async (suffix: string, owns: boolean) => {
    const made = await make(suffix);
    expect(await save(made.w, made.F, made.id, "0900000048")).toEqual([200, { saved: true }]);
    if (owns) await unit(made.w, "LA", (await kept(made.w, made.id)).saved_contact!);
    return made;
  };

  it.each([
    ["on the account before", "cu", moved, /^old-account$/],
    ["shown for an owner's number", "ra", shown, /^claimed-(two|owner|other-person)$/],
  ])("%s, a buyer: said, without a name to anybody", async (_, suffix, begin, closed) => {
    const { w, F, id } = await begin(`khach_${suffix}`);
    await buys(w, NEW);
    for (const who of [F, "TL"] as const)
      expect(await save(w, who, id), `a buyer was called an owner to ${who}`).toEqual(BUYER);
    expect(await why(w, id)).toMatch(closed);
    // Corrected to a number that is new, and back.
    await correct(w, "TL", id, "0900000043");
    for (const who of [F, "TL"] as const)
      expect(await correct(w, who, id, NEW), `a buyer was called an owner to ${who}`).toEqual(
        BUYER,
      );
  });

  it.each([
    ["somebody who owns a unit since", "co", true, /^claimed-(owner|other-person)$/],
    ["somebody without a unit", "khong", false, /^claimed-two$/],
  ])("saved as %s, and corrected to a buyer's number", async (_, suffix, owns, closed) => {
    const { w, F, id } = await saved(`luu_${suffix}`, owns);
    await buys(w, NEW);
    for (const who of [F, "TL"] as const)
      expect(await correct(w, who, id, NEW), `a buyer was called something else to ${who}`).toEqual(
        BUYER,
      );
    expect(await why(w, id)).toMatch(closed);
  });

  it("where the number of who they stand at was changed: a buyer is a buyer", async () => {
    const { w, id } = await make("doi_so");
    await unit(w, "LA", await contact(w, [NEW]));
    const S = await contact(w, ["0900000046"]);
    await buys(w, "0900000047");
    await w.db.owner.query(
      "update conversations set contact_id = $2, saved_contact = $2, claimed_phone = $3, phone_changed_at = now() where id = $1",
      [id, S, NEW],
    );
    expect(await correct(w, "TL", id, "0900000047"), "a buyer was called an owner to TL").toEqual(
      BUYER,
    );
    expect(await why(w, id)).toBe("number-changed");
  });

  it.each([
    ["an owner", "{Seller}"],
    ["somebody who buys too", "{Buyer,Seller}"],
    ["a buyer by kind who owns a unit", "{Buyer}"],
  ])("on the account before, %s of a colleague's unit: an owner, to both", async (_, kinds) => {
    const { w, F, id } = await moved(`chu_${kinds.length}`);
    const A = await contact(w, [NEW]);
    await change(w, A, "contact_types = $2", kinds);
    await unit(w, "LA", A);
    expect(await save(w, F, id), "an owner was called a buyer").toEqual(OWNER);
    expect(await save(w, "TL", id), "an owner was called a buyer").toEqual(NAMED);
    expect(await why(w, id)).toBe("old-account");
  });

  it("a buyer by kind whose unit came with a contact merged into theirs: an owner", async () => {
    const { w, F, id } = await make("gop");
    const B = await buys(w, NEW);
    const A = await contact(w, ["0900000046"]);
    await unit(w, "LA", A);
    await mergeContacts(w, A, B);
    expect(await save(w, F, id), "an owner was called a buyer").toEqual(OWNER);
    expect((await save(w, "TL", id))[1], "an owner was called a buyer").toMatchObject({
      known: "owner",
    });
  });

  it("a number that went with a contact merged away, and that whoever is left has no more: named to nobody", async () => {
    const { w, F, id } = await make("so_cu");
    const A = await contact(w, [NEW]);
    const B = await contact(w, ["0900000046"]);
    await unit(w, "LA", B);
    await mergeContacts(w, A, B);
    await change(w, B, "phones = $2, phone_key = $2", "0900000047");
    for (const who of [F, "TL"] as const) {
      const [status, body] = await save(w, who, id);
      expect(status).toBe(200);
      expect(body).toHaveProperty("known");
      expect(body, `whoever has it no more was named to ${who}`).not.toHaveProperty("name");
    }
  });

  it("on the account before, a number that stands at two contacts: named to nobody", async () => {
    const { w, F, id } = await moved("hai_cho");
    await unit(w, "LA", await contact(w, [NEW]));
    await contact(w, ["0900000042", NEW]);
    for (const who of [F, "TL"] as const)
      expect(await save(w, who, id), "one of two was picked").toEqual(TWO);
    expect(await why(w, id)).toBe("old-account");
  });

  it("two contacts, each by a number of its own: the number they gave stands at one", async () => {
    const { w, F, id } = await shown("hai_so");
    const C = await contact(w, [NEW]);
    await unit(w, "LA", C);
    expect(await save(w, F, id), "said to stand at two").toEqual(OWNER);
    expect(await save(w, "TL", id), "said to stand at two").toEqual(NAMED);
    expect(await why(w, id)).toBe("claimed-two");
  });

  it("where they never wrote: nothing is written down, and nobody is told whose it is", async () => {
    const { w, id } = await make("chua_nhan");
    await buys(w, NEW);
    await w.db.owner.query("update conversations set last_in_seq = null where id = $1", [id]);
    expect(await save(w, "TL", id)).toEqual(CHANGED);
  });

  it("asked of the database itself: told to whoever may save them there, and to nobody else", async () => {
    const { w, F, id } = await make("hoi_thang");
    const kind = async (who: Person, company: "A" | "B" = "A") => {
      const { rows: said } = await as(
        w,
        who,
        (c) => c.query("select app.messaging_claimed_is($1) as kind", [id]),
        company,
      );
      return (said as { kind: string | null }[])[0]!.kind;
    };
    expect(await kind("TL"), "no number is written there").toBeNull();
    await unit(w, "LA", await contact(w, [NEW]));
    await save(w, "TL", id);
    expect([await kind(F), await kind("TL")]).toEqual(["owner", "owner"]);
    // The admin reads the conversation and saves nobody; LA keeps the very unit, and the conversation was given to F.
    expect(
      (await as(w, "CA", (c) => readConversation(c, null, { conversation: id }))) as object,
      "read",
    ).toBeTypeOf("object");
    for (const who of ["CA", "LA", "X", "BA"] as const)
      expect(await kind(who), `whose the number is was told to ${who}`).toBeNull();
    for (const who of ["X", "Y"] as const)
      expect(await kind(who, "B"), `told to ${who} of another company`).toBeNull();
  });
});

it("an admin who is a list agent too, where it is not theirs: refused, and not told whose the number is", async () => {
  const { w, F, id } = await make("hai_vai");
  const H = await invite(w, "H", "ListAgent", "CompanyAdmin");
  await unit(w, "LA", await contact(w, [NEW]));
  expect((await save(w, H, id))[0], "saved by somebody who may not: a colleague").toBe(403);
  expect(await save(w, F, id)).toEqual([200, { known: "owner" }]);
  const [status, body] = await save(w, H, id);
  expect(status, "told whose the number is").toBe(403);
  expect(body).not.toHaveProperty("known");
});

describe("correcting the number they gave", () => {
  it("changes what is written at the conversation, and never the number of a contact", async () => {
    const { w, F, id } = await make("sua");
    expect(await correct(w, F, id, NEW), "nothing was given yet").toEqual(CHANGED);
    await save(w, F, id);
    const before = await contacts(w);
    expect(await correct(w, F, id, "0900 000 042")).toEqual([200, { saved: true }]);
    expect(await kept(w, id)).toMatchObject({ claimed_phone: "0900000042" });
    // Back to the number of the contact they were saved as: it is their own, not somebody else's.
    expect(await correct(w, F, id, NEW)).toEqual([200, { saved: true }]);
    expect(await contacts(w)).toEqual(before);
  });

  it("from an owner's number to one that is new to the book: they can be saved then", async () => {
    const { w, F, id } = await make("sua_roi_luu");
    const A = await contact(w, [NEW]);
    await unit(w, "LA", A);
    await save(w, F, id);
    expect(await correct(w, F, id, "0900000043")).toEqual([200, { saved: true }]);
    expect(await save(w, F, id, "0900000044"), "another number than the one written").toEqual(
      CHANGED,
    );
    // The screen asks for the number once: without it, the one that is written already.
    expect(await save(w, F, id, "", { phone: undefined })).toEqual([200, { saved: true }]);
    const made = (await contacts(w)).find((c) => c.id !== A);
    expect(await kept(w, id), "attached without a lookup").toEqual({
      contact_id: null,
      saved_contact: made!.id,
      claimed_phone: "0900000043",
    });
  });

  it("to an owner's number: the same is said as when saving", async () => {
    const { w, F, id } = await make("sua_sang_chu");
    const A = await contact(w, [NEW]);
    await unit(w, "LA", A);
    await save(w, F, id, "0900000045");
    expect(await correct(w, F, id, NEW)).toEqual([200, { known: "owner" }]);
    expect(await correct(w, "TL", id, NEW)).toEqual([200, { known: "owner", name: "[Tên] Chủ" }]);
  });
});

/** What the screen of `who` reads of somebody unknown. */
const read = async (w: World, who: Person, id: string) => {
  const view = await as(w, who, (c) => readConversation(c, null, { conversation: id }));
  if (typeof view === "string") return view;
  const { name, contactId, sender, block, lock, units, inCharge } = view;
  return { name, contactId, sender, block, lock: lock?.why, units, inCharge };
};
const listed = async (w: World, who: Person) => {
  const view = await as(w, who, readInbox);
  return view === "forbidden" ? view : view.conversations;
};
const find = async (w: World, id: string, outcome: Parameters<typeof carryOut>[2]) => {
  await poll(w);
  const { taskId, why } = await place(w, "TL", {
    kind: "find-user",
    conversationId: id,
    card: false,
  });
  if (!taskId) throw new Error(`the lookup is refused: ${why}`);
  await carryOut(w, taskId, outcome);
};

const KEPT = [
  "conversations",
  "conversation_entries",
  "contacts",
  "contact_numbers",
  "listing_owners",
  "messaging_relations",
];
/** Every line of what a lookup may not touch, by its table and its key. What was asked and answered is a line of its own. */
async function asItStands(w: World): Promise<Map<string, Record<string, unknown>>> {
  const all = new Map<string, Record<string, unknown>>();
  for (const table of KEPT)
    for (const { line } of await rows<{ line: Record<string, unknown> }>(
      w,
      `select to_jsonb(t) as line from ${table} t`,
    ))
      all.set(`${table} ${line["id"] ?? line["conversation_id"]}`, line);
  return all;
}
/** The columns that are not what they were; a line that came or went is said whole. */
const changed = (before: Awaited<ReturnType<typeof asItStands>>, after: typeof before) =>
  [...new Set([...before.keys(), ...after.keys()])].flatMap((key) => {
    const [was, is] = [before.get(key), after.get(key)];
    if (!was || !is) return [`${key} ${was ? "is gone" : "is new"}`];
    return Object.keys(is)
      .filter((column) => JSON.stringify(was[column]) !== JSON.stringify(is[column]))
      .map((column) => `${key.split(" ")[0]}.${column}`);
  });

describe("reading somebody unknown", () => {
  it("they stand in the list of whoever has them, without a name, and in nobody else's", async () => {
    const { w, F, id } = await make("doc");
    const here = { id, contactId: null, name: null, units: [], sender: {}, waiting: true };
    expect(await listed(w, F)).toMatchObject([here]);
    expect(await listed(w, "TL")).toMatchObject([
      { ...here, inCharge: [{ userId: w.id[F], how: "assigned" }] },
    ]);
    expect(await listed(w, "X")).toEqual([]);
    expect(await read(w, F, id)).toMatchObject({ name: null, sender: {}, block: null, units: [] });
    expect(await read(w, "X", id)).toBe("not-found");
  });

  it("saved: the name somebody typed, and that nobody checked the number, until Zalo answers", async () => {
    const { w, F, id } = await make("doc_luu");
    await save(w, F, id);
    const name = "[Tên] Người lạ";
    expect(await read(w, F, id)).toMatchObject({
      name,
      contactId: null,
      sender: { saved: true, claim: "unchecked" },
      units: [],
    });
    expect((await listed(w, F))[0]).toMatchObject({ name, sender: { claim: "unchecked" } });
    // Only whoever may look up is offered to: the one it was given to is not.
    const offers = async (who: Person) => {
      const view = await read(w, who, id);
      return typeof view === "object" && view.sender?.find === true;
    };
    expect([await offers(F), await offers("TL")]).toEqual([false, true]);

    const before = await asItStands(w);
    await find(w, id, nobody);
    // That the number was looked up is written down, and nothing else: it is not offered again.
    expect(changed(before, await asItStands(w)), "nobody was found and more changed").toEqual([
      "conversations.claimed_result",
    ]);
    expect(await read(w, "TL", id)).toMatchObject({ sender: { claim: "unchecked" }, block: null });
    expect(await offers("TL"), "offered a number that was looked up already").toBe(false);
  });

  it("somebody else answers to the number: it is said to be wrong, and every message stays", async () => {
    const { w, F, id } = await make("doc_khac");
    await save(w, F, id);
    const before = await asItStands(w);
    await find(w, id, saw("u-khac", "none"));
    const after = await asItStands(w);
    const came = [...after].filter(([key]) => !before.has(key));
    // Whoever answered is on the network for that number, so for the contact that was saved with it, as after every lookup.
    const { contact } = await one<{ contact: string }>(
      w,
      "select saved_contact as contact from conversations where id = $1",
      [id],
    );
    expect(contact, "not saved").not.toBeNull();
    expect(came.map(([, line]) => [line["zalo_user"], line["contact_id"]])).toEqual([
      ["u-khac", contact],
    ]);
    expect(
      await rows(
        w,
        "select 1 from conversation_entries where conversation_id = $1 and kind = 'in'",
        [id],
      ),
      "lookup deleted messages",
    ).not.toEqual([]);
    const isNew = came.map(([key]) => `${key} is new`);
    expect(changed(before, after), "more changed than the line that says so").toEqual([
      "conversations.claimed_result",
      ...isNew,
    ]);
    expect(await read(w, F, id)).toMatchObject({
      name: "[Tên] Người lạ",
      sender: { saved: true, claim: "someone-else" },
      block: null,
    });
  });

  it("found by that number: a contact like any other from then on", async () => {
    const { w, F, id } = await make("doc_dung");
    await save(w, F, id);
    await find(w, id, saw("x", "none"));
    const view = await read(w, "TL", id);
    expect(view).toMatchObject({ name: "[Tên] Người lạ", block: null });
    expect(view).toMatchObject({ contactId: expect.any(String), sender: undefined });
  });

  it("the number of an owner: locked, not saved, and nothing of the owner beside it", async () => {
    const { w, F, id } = await make("doc_chu");
    const A = await contact(w, [NEW]);
    await unit(w, "LA", A);
    await save(w, F, id);
    expect(await read(w, F, id)).toMatchObject({
      name: null,
      units: [],
      sender: { claim: "unchecked" },
      block: "locked",
      lock: "claimed-owner",
    });
    expect(await listed(w, "LA"), "the owner's keeper sees somebody unknown").toEqual([]);
  });

  it("the number of a buyer: not offered to look up, since the press would be refused", async () => {
    const { w, id } = await make("doc_mua");
    await change(w, await contact(w, [NEW]), "contact_types = '{Buyer}'");
    await save(w, "TL", id);
    expect(await read(w, "TL", id)).toMatchObject({ sender: { claim: "unchecked" }, block: null });
    expect(await read(w, "TL", id)).not.toMatchObject({ sender: { find: true } });
  });

  it("thirty days without being saved: gone from the list and from its address", async () => {
    const { w, F, id } = await make("doc_het_han");
    await age(w, 31 * DAY);
    for (const who of [F, "TL"] as const) {
      expect(await listed(w, who), who).toEqual([]);
      expect(await read(w, who, id), who).toBe("not-found");
    }
    // They write again: it is somebody new, whom nobody looks after yet.
    await poll(w);
    await bring(w, await message(w, "x", "Còn đó không"));
    expect(await listed(w, F)).toEqual([]);
    expect(await listed(w, "TL")).toHaveLength(1);
  });
});

it("who may write a number into a contact: a yes or a no, as the guard of the table decides", async () => {
  const { w } = await make("them_so");
  const A = await contact(w, [NEW]);
  await change(w, A, "owner_member = $2", w.id.LA);
  const asked = async (who: Person) => as(w, who, (c) => mayAddNumber(c, A));
  const written = (who: Person) =>
    as(w, who, (c) =>
      c.query(
        // The API role may write the numbers and not read them, so the statement gives them whole.
        "update contacts set phones = $2, version = version + 1 where id = $1",
        [A, `${NEW}, 0900000049`],
      ),
    ).then(
      ({ rowCount }) => rowCount === 1,
      (err: { code?: string }) => {
        if (err.code !== "42501") throw err;
        return false;
      },
    );
  for (const [who, may] of [
    ["TL", true],
    ["LA", true],
    ["X", false],
    ["CA", false],
  ] as const) {
    expect(await asked(who), who).toBe(may);
    expect(await written(who), `${who}: the table says otherwise`).toBe(may);
    await change(w, A, "phones = $2", NEW);
  }
  // In charge of an owner whose unit a colleague keeps: they may not see the number, so they may not write one either.
  await unit(w, "X", A);
  expect([await asked("LA"), await written("LA")]).toEqual([false, false]);
});
