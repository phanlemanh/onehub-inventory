// Row ZL-8a (ket-ban-va-nhan-tin-khach, evals E2, E5 and E7), migration 084 over 079: the first message to a buyer who has never
// written. What it opens for an owner is nhan-chu-nha-dau-tien.db.test.ts (row ZL-5); here is who may write first to a buyer.
//   «tin dau cho khach» — one press, one message, to a friend the presser may reach.
//   «dat thang» — everybody and everything else, at the door and at the function, with nothing written.
//   «thu tu tep» — 084 without 079 stops, and leaves no function behind.
//   «tu luc bam toi luc nhan» — the buyer goes to somebody else before the service takes the message.
import { randomUUID } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { dropWorld, type World } from "./bang-quyen-world";
import { without } from "./giao-world";
import {
  ABLE,
  as,
  connect,
  HASH_2,
  invite,
  look,
  mergeContacts,
  one,
  phones,
  poll,
  rows,
  saw,
  send,
  settle,
  task,
  unit,
} from "./hop-thu-world";
import { scratchDb } from "./helpers";
import type { Reader } from "./khach-bang";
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
  const { why } = await send(w, PERSON[who], w.conversations[of], "Chào anh/chị");
  const placed = Number(door === "placed") + Number(!why);
  expect(await written(w), `${door}, ${why}: lines and tasks`).toBe(before + 2 * placed);
  return [door, why ?? "placed"];
}
const PLACED = ["placed", "placed"];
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
    const got: Record<string, string> = {};
    for (const who of ["K", "K2", "D", "T", "CA"] as const)
      for (const of of ["M", "P"] as const) got[`${who} ${of}`] = (await press(w, who, of))[1];
    // P buys, and owns a unit D keeps: K looks after them and may not write; T keeps no unit, so T does not write first. The admin
    // answers whoever wrote, and looks nobody up, so an admin writes first to nobody.
    expect(got, "who may write first to a friend").toEqual({
      ...{ "K M": "placed", "K2 M": "not-allowed", "D M": "not-allowed", "T M": "placed" },
      ...{ "CA M": "never-wrote", "CA P": "never-wrote", "K P": "not-allowed" },
      ...{ "K2 P": "not-allowed", "D P": "placed", "T P": "never-wrote" },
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

/** What stands between K and a first message to M. */
const NOT_YET: Record<string, readonly [(w: BuyerWorld) => Promise<unknown>, why: string]> = {
  "is not a friend": [(w) => stand(w, "M", "none"), "never-wrote"],
  "was never looked up": [async () => undefined, "never-wrote"],
  "is a friend or not, Zalo did not say": [(w) => stand(w, "M", "unknown"), "never-wrote"],
  "was invited": [
    async (w) => {
      await stand(w, "M", "none");
      const { taskId } = await invite(w, PERSON.K, w.conversations.M);
      await settle(w, taskId, { outcome: "done", kind: "ask-friend", now: "asked" });
    },
    "never-wrote",
  ],
  "is a friend of the account the brokerage had before": [
    async (w) => {
      await stand(w, "M", "friend");
      await connect(w, HASH_2);
      await poll(w, ABLE);
    },
    "old-account",
  ],
  "has another number since": [
    async (w) => {
      await stand(w, "M", "friend");
      await phones(w, w.contacts.M, ["0900000088"]);
    },
    "number-changed",
  ],
  "was merged with somebody who owned once": [
    async (w) => {
      await stand(w, "M", "friend");
      await mergeContacts(w, w.contacts.G, w.contacts.M);
    },
    "locked",
  ],
};

describe("dat thang", () => {
  it.each(Object.entries(NOT_YET))(
    "M %s: refused at the door and at the function",
    async (name, n) => {
      const [go, why] = n;
      const w = await make(`chua_${Object.keys(NOT_YET).indexOf(name)}`);
      await go(w);
      const [, base] = await press(w, "K", "M");
      expect(base, "first message to a non-friend accepted").toBe(why);
    },
  );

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
    expect((await press(w, "K", "M"))[1]).toBe("not-allowed");
  });
});
