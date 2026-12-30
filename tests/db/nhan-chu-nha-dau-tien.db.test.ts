// Row ZL-5 (nhan-chu-nha-tu-hom-nay, eval E2, Task 8), migration 079: the first message to an owner who has never written. It goes
// only when the last lookup said «friend» on the brokerage's present account, the number has not changed since, and the person who
// presses keeps a unit of that owner. Asked at the function that places a message, and again when the service takes the task.
import { randomUUID } from "node:crypto";

import { afterEach, describe, expect, it } from "vitest";

import { dropWorld, type Person, type World } from "./bang-quyen-world";
import { asService, assign, changeKeeper, without } from "./giao-world";
import {
  ABLE,
  connect,
  contact,
  HASH_2,
  inbox,
  invite,
  look,
  nobody,
  pass,
  phones,
  poll,
  recognise,
  relationOf,
  rows,
  saw,
  send,
  settle,
  task,
  unit,
} from "./hop-thu-world";

const PHONE = "0900000001";
const DAY = 86_400;
const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});

interface Scene {
  w: World;
  owner: string;
  listing: string;
  conversation: string;
}
/** An owner LA keeps a unit of, found on Zalo without a card, so nothing is known of them yet; they have never written. */
async function make(suffix: string): Promise<Scene> {
  const w = await inbox(`nhan_dau_${suffix}`);
  worlds.push(w);
  const owner = await contact(w, [PHONE]);
  const listing = await unit(w, "LA", owner);
  const conversation = await recognise(w, "LA", owner, PHONE, "u1");
  await poll(w, ABLE);
  return { w, owner, listing, conversation };
}
const friend = ({ w, owner }: Scene) => look(w, "LA", owner, PHONE, saw("u1", "friend"));
const written = async (w: World) =>
  (
    await rows<{ n: number }>(
      w,
      `select (select count(*) from messaging_tasks where kind = 'send-text')::int
            + (select count(*) from conversation_entries where kind = 'out')::int as n`,
    )
  )[0]!.n;
/** What a press answers: `placed`, or why not; a press that was refused leaves no task and no line behind. */
async function press(s: Scene, who: Person = "LA"): Promise<string> {
  const before = await written(s.w);
  const said = await send(s.w, who, s.conversation, "Chào anh/chị");
  if (!said.why) return "placed";
  expect(await written(s.w), `${said.why}, and something was written`).toBe(before);
  return said.why;
}
/** Whether the service is handed the message; if not, how the task ended, and why when a reason is kept. */
async function granted(w: World, taskId: string): Promise<string> {
  const { granted: got } = await poll(w, { claims: [taskId] });
  const { state, why } = await task(w, taskId);
  return got?.length ? "granted" : `${state}: ${why ?? "no reason kept"}`;
}

/** Everything that is not a friend found by the last lookup, and what the press answers. */
const NOT_YET: Record<string, readonly [(s: Scene) => Promise<unknown>, string]> = {
  "found, and nobody asked how they stand": [async () => undefined, "never-wrote"],
  "not a friend": [({ w, owner }) => look(w, "LA", owner, PHONE, saw("u1", "none")), "never-wrote"],
  "Zalo did not say": [
    ({ w, owner }) => look(w, "LA", owner, PHONE, saw("u1", "unknown")),
    "never-wrote",
  ],
  "invited, and has not answered": [
    async ({ w, owner, conversation }) => {
      await look(w, "LA", owner, PHONE, saw("u1", "none"));
      const { taskId } = await invite(w, "LA", conversation);
      await settle(w, taskId, { outcome: "done", kind: "ask-friend", now: "asked" });
    },
    "never-wrote",
  ],
  "a friend only by the answer to an invitation": [
    async ({ w, owner, conversation }) => {
      await look(w, "LA", owner, PHONE, saw("u1", "none"));
      const { taskId } = await invite(w, "LA", conversation);
      await settle(w, taskId, { outcome: "done", kind: "ask-friend", now: "friend" });
    },
    "never-wrote",
  ],
  "a friend on day 1 whom a lookup on day 10 did not find": [
    async (s) => {
      await friend(s);
      await pass(s.w, 9 * DAY);
      await s.w.db.owner.query(
        "update messaging_relations set found_at = found_at - interval '9 days', looked_at = looked_at - interval '9 days'",
      );
      await poll(s.w, ABLE);
      await look(s.w, "LA", s.owner, PHONE, nobody);
      expect(await relationOf(s.w, s.conversation)).toMatchObject({ relation: "friend" });
    },
    "never-wrote",
  ],
  "a friend of another brokerage alone": [
    async ({ w }) => {
      const theirs = await contact(w, [PHONE], "B");
      await unit(w, "Y", theirs, "B");
      await connect(w, "tai-khoan-san-b", "B");
      await poll(w, ABLE, "B");
      await rows(
        w,
        `with v as (insert into conversations (company_id, channel_id, account, zalo_user, contact_id)
                    select company_id, id, account, 'u1', $2 from messaging_channels where company_id = $1 returning id, company_id)
         insert into messaging_relations (company_id, conversation_id, relation, found_at, looked_at, looked_by)
         select company_id, id, 'friend', now(), now(), $3 from v`,
        [w.B, theirs, w.id.Y],
      );
    },
    "never-wrote",
  ],
  "a friend, and the number changed since": [
    async (s) => {
      await friend(s);
      await phones(s.w, s.owner, ["0900000002"]);
    },
    "number-changed",
  ],
  "a friend of the account the brokerage had before": [
    async (s) => {
      await friend(s);
      await connect(s.w, HASH_2);
      await poll(s.w, ABLE);
    },
    "old-account",
  ],
};

/** What it is called when the press goes all the same. */
const WRONG: Partial<Record<string, string>> = {
  "a friend on day 1 whom a lookup on day 10 did not find":
    "first message after a lookup that found nobody",
  "a friend of the account the brokerage had before": "friend of an old channel accepted",
};

describe("tin dau tien", () => {
  it("to a friend, by who keeps a unit of theirs: one message, and the service is handed it", async () => {
    const s = await make("ban");
    await friend(s);
    const requestId = randomUUID();
    const first = await send(s.w, "LA", s.conversation, "Chào anh/chị", { requestId });
    expect(first.why).toBeUndefined();
    const second = await send(s.w, "LA", s.conversation, "Chào anh/chị", { requestId });
    expect(await written(s.w), "one press, one message").toBe(2);
    expect(second).toEqual(first);
    expect(await granted(s.w, first.taskId)).toBe("granted");
  });

  it("an invitation the owner accepted opens it only after another lookup", async () => {
    const s = await make("nhan_loi");
    await NOT_YET["invited, and has not answered"]![0](s);
    expect(await press(s)).toBe("never-wrote");
    await friend(s);
    expect(await press(s)).toBe("placed");
  });

  it("an invitation whose answer was lost, asked for again as another press: refused, and still one invitation", async () => {
    const { w, owner, conversation } = await make("moi_lai");
    await look(w, "LA", owner, PHONE, saw("u1", "none"));
    const again = async () =>
      (await invite(w, "LA", conversation, { requestId: randomUUID() })).why;
    const { taskId } = await invite(w, "LA", conversation);
    expect(await again(), "a second invitation while the first one waits").toBe("asked");
    await poll(w, { ...ABLE, claims: [taskId] });
    expect(await again(), "a second invitation while the first one is on its way").toBe("asked");
    await pass(w, 61);
    await poll(w, ABLE);
    expect(await task(w, taskId)).toMatchObject({ state: "unclear" });
    expect(await again(), "a second invitation while nobody knows").toBe("look-first");
    const placed = await rows(w, "select id from messaging_tasks where kind = 'ask-friend'");
    expect(placed, "two invitations").toHaveLength(1);
  });

  it.each(Object.entries(NOT_YET))("%s: refused, with nothing written", async (name, [go, why]) => {
    const s = await make(`chua_${Object.keys(NOT_YET).indexOf(name)}`);
    await go(s);
    expect(await press(s), WRONG[name] ?? "first message to a non-friend accepted").toBe(why);
  });

  it("a team lead, and whoever was given the conversation, keep no unit: refused", async () => {
    const s = await make("khong_giu");
    await friend(s);
    await assign(s.w, s.conversation, "X");
    expect(await press(s, "TL"), "a team lead without a unit wrote first").toBe("never-wrote");
    expect(await press(s, "X"), "an assignee without a unit wrote first").toBe("never-wrote");
    expect(await press(s, "BA")).toBe("not-allowed");
    expect(await press(s)).toBe("placed");
  });
});

describe("ban cua mot can khac, va so tim le", () => {
  it("asks about a unit that went to somebody else while keeping another one of that owner: told about the unit", async () => {
    const s = await make("can_khac");
    await friend(s);
    const kept = await unit(s.w, "LA", s.owner);
    await changeKeeper(s.w, s.listing, "X");
    const about = (listingId: string) =>
      send(s.w, "LA", s.conversation, "Chào anh/chị", { listingId });
    const before = await written(s.w);
    expect((await about(s.listing)).why).toBe("unit-moved");
    expect(await written(s.w)).toBe(before);
    expect((await about(kept)).why).toBeUndefined();
  });
});

describe("luc dich vu nhan viec", () => {
  it("the unit went to somebody else after the press: not sent, also when the presser became a team lead", async () => {
    const s = await make("mat_can");
    await friend(s);
    const one = await send(s.w, "LA", s.conversation, "Một");
    const two = await send(s.w, "LA", s.conversation, "Hai");
    await changeKeeper(s.w, s.listing, "X");
    expect(await granted(s.w, one.taskId)).toBe("not-done: not-allowed");
    await rows(s.w, "update company_members set roles = '{TeamLead}' where user_id = $1", [
      s.w.id.LA,
    ]);
    expect(await granted(s.w, two.taskId), "went without a unit").toMatch(/^not-done/);
  });

  it("the friendship ended before the service took it, by a newer lookup: not sent", async () => {
    const s = await make("het_ban");
    await friend(s);
    const { taskId } = await send(s.w, "LA", s.conversation, "Một");
    await look(s.w, "LA", s.owner, PHONE, saw("u1", "none"));
    expect(await granted(s.w, taskId)).toBe("not-done: no reason kept");
  });
});

const ASK = "select app.messaging_may_go_first($1, $2) as r";
/** LA has every role in brokerage B as well, and is asked about there with the conversation of A. */
async function askInB({ w, conversation }: Scene): Promise<boolean> {
  await rows(
    w,
    `insert into company_members (company_id, user_id, name, roles)
     values ($1, $2, '[Tên]', '{CompanyAdmin,TeamLead,ListAgent,BuyerAgent}') on conflict do nothing`,
    [w.B, w.id.LA],
  );
  const c = w.db.owner;
  await c.query("begin");
  try {
    await c.query(
      "select set_config('app.user_id', $1, true), set_config('app.company_id', $2, true)",
      [w.id.LA, w.B],
    );
    await c.query("set local role quy_hang_messaging");
    return (await c.query(ASK, [conversation, w.id.LA])).rows[0].r;
  } finally {
    await c.query("rollback");
  }
}

describe("ai hoi duoc", () => {
  it("in a session, about the person of the session and their own brokerage only; without one, about whoever pressed", async () => {
    const s = await make("ai_hoi");
    await friend(s);
    const ask = async (session: Person | null, about: Person) =>
      (await asService<{ r: boolean }>(s.w, session, ASK, [s.conversation, s.w.id[about]]))[0]!.r;
    expect(await ask("LA", "LA")).toBe(true);
    expect(await ask("TL", "LA"), "told who keeps the unit").toBe(false);
    expect(await ask(null, "LA"), "told outside a session, with nothing pressed").toBe(false);
    const { taskId } = await send(s.w, "LA", s.conversation, "Một");
    expect(await ask(null, "LA")).toBe(true);
    expect(await ask(null, "X")).toBe(false);
    expect(await askInB(s), "a conversation of another brokerage").toBe(false);
    expect(await granted(s.w, taskId)).toBe("granted");
    expect(await ask(null, "LA"), "still told once the service took it").toBe(false);
  });

  it("nobody but the service may ask, and the one of the two that reads units has no other right", async () => {
    const { w } = await make("quyen");
    expect(
      await rows(
        w,
        `select p.oid::regprocedure::text as f, pg_get_userbyid(p.proowner) as owner, p.prosecdef as definer,
                array(select r.rolname::text from pg_roles r where r.rolname like 'quy_hang%' and r.oid <> p.proowner
                         and has_function_privilege(r.oid, p.oid, 'execute') order by 1) as callers
           from pg_proc p where p.pronamespace = 'app'::regnamespace and p.proname in ('messaging_may_open', 'messaging_may_go_first')
          order by 1`,
      ),
    ).toEqual([
      {
        ...{ f: "app.messaging_may_go_first(uuid,uuid)", owner: "quy_hang_identity" },
        ...{ definer: true, callers: ["quy_hang_messaging"] },
      },
      {
        ...{ f: "app.messaging_may_open(uuid,uuid)", owner: "quy_hang_messaging" },
        ...{ definer: false, callers: [] },
      },
    ]);
  });
});

/** Each condition taken out by itself, and the press or the question that then says something else. */
const GO_FIRST = "app.messaging_may_go_first(uuid, uuid)";
const IS_FRIEND = "app.messaging_is_friend(uuid)";
const BREAKS: Record<string, readonly [string, string, string, string]> = {
  "somebody who is not a friend": [IS_FRIEND, "r.relation = 'friend'", "true", "not a friend"],
  "a lookup that found nobody": [
    IS_FRIEND,
    "r.found_at >= r.looked_at",
    "true",
    "a friend on day 1 whom a lookup on day 10 did not find",
  ],
};
describe("bo tung dieu kien", () => {
  it.each(Object.entries(BREAKS))(
    "without the condition, %s: the message goes",
    async (name, b) => {
      const [signature, rule, instead, how] = b;
      const s = await make(`bo_${Object.keys(BREAKS).indexOf(name)}`);
      await NOT_YET[how]![0](s);
      expect(await press(s)).toBe("never-wrote");
      await without(s.w, signature, rule, instead);
      expect(await press(s)).toBe("placed");
    },
  );

  it("without «keeps the unit», a team lead writes first; without the brokerage, one of B is answered about A", async () => {
    const s = await make("bo_can");
    await friend(s);
    await without(
      s.w,
      GO_FIRST,
      "app.messaging_may_reach(v.company_id, p_user, v.contact_id)",
      "true",
    );
    expect(await press(s, "TL")).toBe("placed");
    const other = await make("bo_san");
    expect(await askInB(other)).toBe(false);
    // Since 084 app.messaging_may_reach stands behind this condition and says no as well: both have to go.
    await without(other.w, GO_FIRST, "v.company_id = app.current_company_id()", "true");
    expect(await askInB(other)).toBe(false);
    await without(
      other.w,
      "app.messaging_may_reach(uuid, uuid, uuid)",
      "p_company = app.current_company_id() and ",
    );
    expect(await askInB(other)).toBe(true);
  });
});
