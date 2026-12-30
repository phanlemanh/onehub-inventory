// Row ZL-8a (ket-ban-va-nhan-tin-khach, evals E2, E5 and E7), migration 084 over 079: the first message to a buyer who has never
// written. What it opens for an owner is nhan-chu-nha-dau-tien.db.test.ts (row ZL-5); here is who may write first to a buyer.
//   «tin dau cho khach» — one press, one message, to a friend the presser may reach.
//   «dat thang» — the thirteen of the contract (`REFUSED_FIRST` of khach-bang.ts), each at the door and by itself at the
//     function, with nothing written.
//   «thu tu tep» — 084 without 079 stops, and leaves no function behind.
//   «tu luc bam toi luc nhan» — the buyer goes to somebody else before the service takes the message.
import { randomUUID } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { openDoor } from "@/modules/identity/action-door";
import { withCompany } from "@/modules/identity/with-company";
import { createInboxHandlers } from "@/modules/messaging/inbox-http";

import { dropWorld, type World } from "./bang-quyen-world";
import { saveAs, stranger, without } from "./giao-world";
import {
  ABLE,
  as,
  code,
  connect,
  HASH_2,
  invite,
  look,
  mergeContacts,
  one,
  phones,
  place,
  poll,
  rows,
  saw,
  send,
  settle,
  task,
  unit,
} from "./hop-thu-world";
import { scratchDb } from "./helpers";
import { type Reader, REFUSED_FIRST } from "./khach-bang";
import { doors } from "./khach-doors";
import { buyerWorld, PERSON, PHONES, zaloOf, type BuyerWorld } from "./khach-world";

const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});
type Known = "M" | "Q" | "P";
type Talk = keyof BuyerWorld["conversations"];
/** The world of the contract, where no buyer has written: what stands in the table was put there by its owner. */
async function make(suffix: string): Promise<BuyerWorld> {
  const w = await buyerWorld(`nhan_${suffix}`);
  worlds.push(w);
  await rows(w, "update conversations set last_in_seq = null where company_id = $1", [w.A]);
  await poll(w, ABLE);
  return w;
}
/** The team lead looks somebody up, and Zalo says how they stand. */
const stand = (w: BuyerWorld, of: Known, relation: Parameters<typeof saw>[1]) =>
  look(w, "TL", w.contacts[of], PHONES[of], saw(zaloOf(of), relation));
const written = async (w: World) =>
  (
    await one<{ n: number }>(
      w,
      `select (select count(*) from messaging_tasks where kind = 'send-text')::int
            + (select count(*) from conversation_entries where kind = 'out')::int as n`,
    )
  ).n;

/** A press at the door and one straight at the function under the role of the product; a refusal leaves nothing behind. */
async function press(w: BuyerWorld, who: Reader, of: Talk): Promise<[door: string, base: string]> {
  const before = await written(w);
  const { status, body } = await doors(w).send(who, w.conversations[of], "Chào anh/chị");
  const door = status < 300 ? "placed" : String((body as { why?: string }).why ?? status);
  const between = await written(w);
  expect(between, `${door}: lines and tasks of the door`).toBe(
    before + (door === "placed" ? 2 : 0),
  );
  const { why } = await send(w, PERSON[who], w.conversations[of], "Chào anh/chị");
  expect(await written(w), `${why}: lines and tasks of the function`).toBe(between + (why ? 0 : 2));
  return [door, why ?? "placed"];
}
const PLACED = ["placed", "placed"];
/** Whoever has no part in a conversation: the door says no more than that. */
const NOT_ALLOWED = ["403", "not-allowed"];
const NEVER_WROTE = ["never-wrote", "never-wrote"];
const granted = async (w: World, taskId: string) => {
  const { granted: got } = await poll(w, { claims: [taskId] });
  const { state, why } = await task(w, taskId);
  return got?.length ? "granted" : `${state}: ${why ?? "no reason kept"}`;
};

describe("tin dau cho khach", () => {
  it("K to a friend: pressed twice it is one message, to M alone, and the name of K is not in it", async () => {
    const w = await make("ban");
    await stand(w, "M", "friend");
    const requestId = randomUUID();
    const press2 = () => send(w, PERSON.K, w.conversations.M, "Chào anh/chị", { requestId });
    const first = await press2();
    expect(first.why).toBeUndefined();
    expect(await press2()).toEqual(first);
    const { offers } = await poll(w, ABLE);
    expect(offers).toHaveLength(1);
    expect(offers![0]).toMatchObject({ kind: "send-text", to: zaloOf("M"), text: "Chào anh/chị" });
    expect(JSON.stringify(offers), "the name of who pressed").not.toContain("[Tên]");
    expect(await granted(w, first.taskId)).toBe("granted");
  });

  it("whoever may reach a buyer writes first: who looks after them, and the team lead; nobody else", async () => {
    const w = await make("ai");
    for (const of of ["M", "P"] as const) await stand(w, of, "friend");
    const got: Record<string, string[]> = {};
    for (const who of ["K", "K2", "D", "T", "CA"] as const)
      for (const of of ["M", "P"] as const) got[`${who} ${of}`] = await press(w, who, of);
    // P buys, and owns a unit D keeps: K looks after them and may not write; T keeps no unit, so T does not write first. The admin
    // answers whoever wrote, and looks nobody up, so an admin writes first to nobody.
    expect(got, "who may write first to a friend").toEqual({
      ...{ "K M": PLACED, "K2 M": NOT_ALLOWED, "D M": NOT_ALLOWED, "T M": PLACED },
      ...{ "CA M": NEVER_WROTE, "CA P": NEVER_WROTE, "K P": NOT_ALLOWED },
      ...{ "K2 P": NOT_ALLOWED, "D P": PLACED, "T P": NEVER_WROTE },
    });
  });

  it("a buyer who wrote to the brokerage is answered, friend or not", async () => {
    const w = await make("da_nhan");
    await stand(w, "M", "none");
    expect(await press(w, "K", "M")).toEqual(["never-wrote", "never-wrote"]);
    await rows(w, "update conversations set last_in_seq = 1 where id = $1", [w.conversations.M]);
    expect(await press(w, "K", "M")).toEqual(PLACED);
  });
});

/** One way to put a first message in place: at the door, and by the same words at the function under the role of the product. */
interface Way {
  door: () => Promise<string>;
  base: () => Promise<string>;
}
interface Straight {
  /** What happened before; then the ways to press, K to M unless said. */
  before?: (w: BuyerWorld) => Promise<unknown>;
  ways?: (w: BuyerWorld) => Promise<Way[]> | Way[];
  /** What each layer says: a refusal by its reason, by the status of the answer, or by the code of the database. */
  door: string;
  base: string;
}
const HELLO = "Chào anh/chị";
const atDoor = async (answer: Promise<{ status: number; body: object }>) => {
  const { status, body } = await answer;
  return status < 300 ? "placed" : String((body as { why?: string }).why ?? status);
};
const atBase = (answer: Promise<{ why?: string }>) =>
  answer.then(
    ({ why }) => why ?? "placed",
    (err: unknown) => String(code(err)),
  );
/** K presses in one conversation, given by its id. */
const byK = (w: BuyerWorld, conversation: string): Way => ({
  door: () => atDoor(doors(w).send("K", conversation, HELLO)),
  base: () => atBase(send(w, PERSON.K, conversation, HELLO)),
});
/** The same, with something beside the id that names more, or somebody else: the door takes no such body. */
const withMore = (w: BuyerWorld, more: object, base: Way["base"]): Way => ({
  door: () => atDoor(doors(w).send("K", w.conversations.M, HELLO, more)),
  base,
});
/** A stranger wrote and was saved as a buyer of K by the number they gave: nobody has seen that it is that buyer. */
async function claimsToBe(w: BuyerWorld, of: "M" | "N"): Promise<string> {
  const talk = await stranger(w, `zalo-la-${of}`, "[lời lạ]");
  await saveAs(w, talk, w.contacts[of], PHONES[of]);
  return talk;
}

/** AC-5, one by one: whoever adds a case to the list of the contract has to say here how it is placed. */
const STRAIGHT: Record<(typeof REFUSED_FIRST)[number], Straight> = {
  "M is not a friend": {
    before: (w) => stand(w, "M", "none"),
    ...{ door: "never-wrote", base: "never-wrote" },
  },
  "M was invited and has not answered": {
    before: async (w) => {
      await stand(w, "M", "none");
      const { taskId } = await invite(w, PERSON.K, w.conversations.M);
      await settle(w, taskId, { outcome: "done", kind: "ask-friend", now: "asked" });
    },
    ...{ door: "never-wrote", base: "never-wrote" },
  },
  "M was never looked up": { door: "never-wrote", base: "never-wrote" },
  "Zalo did not say whether M is a friend": {
    before: (w) => stand(w, "M", "unknown"),
    ...{ door: "never-wrote", base: "never-wrote" },
  },
  "M is a friend of the Zalo the brokerage had before": {
    before: async (w) => {
      await stand(w, "M", "friend");
      await connect(w, HASH_2);
      await poll(w, ABLE);
    },
    ...{ door: "old-account", base: "old-account" },
  },
  "the number of M changed after the lookup": {
    before: async (w) => {
      await stand(w, "M", "friend");
      await phones(w, w.contacts.M, ["0900000088"]);
    },
    ...{ door: "number-changed", base: "number-changed" },
  },
  "M is locked after a merge": {
    before: async (w) => {
      await stand(w, "M", "friend");
      await mergeContacts(w, w.contacts.G, w.contacts.M);
    },
    ...{ door: "locked", base: "locked" },
  },
  "M was tied by the number they gave": {
    // M has another person on Zalo already; N, a buyer of K as well, has nobody yet.
    ways: async (w) => [byK(w, await claimsToBe(w, "M")), byK(w, await claimsToBe(w, "N"))],
    ...{ door: "403", base: "not-allowed" },
  },
  "to Q": {
    before: (w) => stand(w, "Q", "friend"),
    ways: (w) => [byK(w, w.conversations.Q)],
    ...{ door: "403", base: "not-allowed" },
  },
  "to P": {
    before: (w) => stand(w, "P", "friend"),
    ways: (w) => [byK(w, w.conversations.P)],
    ...{ door: "403", base: "not-allowed" },
  },
  // Both are friends K looks after, so nothing but the number of people is wrong.
  "to two people": {
    before: async (w) => {
      await stand(w, "M", "friend");
      await look(w, "TL", w.contacts.U, PHONES.U, saw(zaloOf("U"), "friend"));
    },
    ways: (w) => {
      const both = [w.conversations.M, w.conversations.U];
      const place2 = (conversationId: unknown) => () =>
        atBase(place(w, PERSON.K, { kind: "send-text", conversationId, text: HELLO }));
      return [
        withMore(w, { conversationId: both }, place2(both)),
        withMore(w, { conversationIds: both }, place2(both.join(","))),
      ];
    },
    ...{ door: "400", base: "22P02" },
  },
  // A group has no conversation here, so all there is to name it by is what Zalo calls it.
  "to a group": {
    before: (w) => stand(w, "M", "friend"),
    ways: (w) => {
      const group = (task: object) => () =>
        atBase(place(w, PERSON.K, { kind: "send-text", text: HELLO, ...task }));
      return [
        withMore(w, { group: "nhom-1" }, group({ conversationId: "nhom-1" })),
        withMore(w, { zaloUser: "nhom-1" }, group({ conversationId: "nhom-1", group: true })),
      ];
    },
    ...{ door: "400", base: "22P02" },
  },
  "with nobody who pressed": {
    before: (w) => stand(w, "M", "friend"),
    ways: (w) => {
      // The door of the product itself, which reads the session, and here there is none.
      const real = createInboxHandlers({
        withCompany,
        door: (_req, action) => openDoor(() => w.pool, undefined, action),
      });
      const request = () =>
        new Request("http://127.0.0.1:3485/api/v1/x", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ requestId: randomUUID(), text: HELLO }),
        });
      const task = {
        ...{ kind: "send-text", conversationId: w.conversations.M, text: HELLO },
        ...{ requestId: randomUUID(), author: "[Tên]" },
      };
      return [
        {
          door: async () => {
            const res = await real.send(request(), w.conversations.M);
            return atDoor(
              Promise.resolve({ status: res.status, body: (await res.json()) as object }),
            );
          },
          base: () =>
            atBase(
              withCompany(w.pool, { userId: "", companyId: w.A }, async (c) => {
                const { rows: said } = await c.query(
                  "select app.messaging_place_task($1::jsonb) as r",
                  [JSON.stringify(task)],
                );
                return (said[0] as { r: { why?: string } }).r;
              }),
            ),
        },
      ];
    },
    ...{ door: "401", base: "42501" },
  },
};

describe("dat thang", () => {
  it.each(REFUSED_FIRST)("%s: refused at the door and at the function", async (name) => {
    const { before, ways, ...want } = STRAIGHT[name];
    const w = await make(`chua_${REFUSED_FIRST.indexOf(name)}`);
    await before?.(w);
    const all = ways ? await ways(w) : [byK(w, w.conversations.M)];
    for (const { door, base } of all) {
      // Each layer by itself, and what each left behind: a door that lets one through is not made good by the database.
      const start = await written(w);
      expect(await base(), "first message to a non-friend accepted").toBe(want.base);
      expect(await written(w), "the function refused, and wrote").toBe(start);
      expect(await door(), "the door took a first message it has to refuse").toBe(want.door);
      expect(await written(w), "the door refused, and wrote").toBe(start);
    }
    const { offers } = await poll(w, ABLE);
    expect((offers ?? []).filter((o) => o.kind === "send-text")).toEqual([]);
  });

  it("a lookup shows that whoever gave the number is that buyer: now K may write, so only the claim stood between", async () => {
    const w = await make("het_tu_khai");
    const talk = await claimsToBe(w, "N");
    await look(w, PERSON.K, w.contacts.N, PHONES.N, saw("zalo-la-N", "none"));
    const { door, base } = byK(w, talk);
    expect([await door(), await base()]).toEqual(PLACED);
  });

  it("without «is a friend» in the database, the message goes though nothing else changed", async () => {
    const w = await make("bo_ban");
    await stand(w, "M", "none");
    await without(w, "app.messaging_is_friend(uuid)", "r.relation = 'friend'", "true");
    expect((await send(w, PERSON.K, w.conversations.M, "Chào")).why).toBeUndefined();
  });
});

describe("thu tu tep", () => {
  it("084 without 079: it stops and says so, and no function is left open to everybody", async () => {
    const db = await scratchDb("thieu_079", undefined, { prefix: "khach_nhan", upTo: 78 });
    try {
      const dir = join(process.cwd(), "db/migrations");
      const run = (number: string) => {
        const file = readdirSync(dir).find((f) => f.startsWith(`${number}_`))!;
        return db.owner.query(readFileSync(join(dir, file), "utf8"));
      };
      await run("082");
      await run("083");
      await db.owner.query("begin");
      const said = await run("084").then(
        () => "084 went in without 079",
        (e: Error) => e.message,
      );
      await db.owner.query("rollback");
      expect(said).toBe("084 replaces app.messaging_may_go_first: apply migration 079 first");
      const { rows: left } = await db.owner.query(
        "select to_regprocedure('app.messaging_may_go_first(uuid, uuid)') as f",
      );
      expect(left).toEqual([{ f: null }]);
    } finally {
      await db.drop();
    }
  });
});

describe("tu luc bam toi luc nhan", () => {
  const toK2 = (w: BuyerWorld) =>
    as(w, "TL", (c) =>
      c.query(
        "update contacts set owner_member = $2, updated_by = $3, version = version + 1 where id = $1",
        [w.contacts.M, w.id[PERSON.K2], w.id.TL],
      ),
    );
  it.each([
    ["M goes to K2", toK2],
    ["D records M as an owner", (w: BuyerWorld) => unit(w, "LA", w.contacts.M)],
  ] as const)("%s: the first message K pressed does not go", async (name, change) => {
    const w = await make(name.startsWith("M") ? "sang_k2" : "thanh_chu");
    await stand(w, "M", "friend");
    const { taskId } = await send(w, PERSON.K, w.conversations.M, "Chào");
    await change(w);
    expect(await granted(w, taskId), "press outlived the hand-over").toBe("not-done: not-allowed");
  });

  it("K2, to whom M went, writes first by a press of their own", async () => {
    const w = await make("k2_nhan");
    await stand(w, "M", "friend");
    await toK2(w);
    expect(await press(w, "K2", "M")).toEqual(PLACED);
    expect(await press(w, "K", "M")).toEqual(NOT_ALLOWED);
  });
});
