// Row ZL-3 (hop-thu-giao-va-quyen, E2, E3, E7), migration 077: a team lead looks an owner up and invites them as the keeper does; whoever
// only reads the conversation still does not learn what is known of the owner on Zalo; and nobody invites a person a merge left in doubt.
import { afterEach, describe, expect, it, vi } from "vitest";

import { dropWorld, type Person, type World } from "./bang-quyen-world";
import { assign, invite as join, setRoles } from "./giao-world";
import {
  ABLE,
  as,
  bring,
  contact,
  conversationOf,
  inbox,
  invite,
  linkFound,
  look,
  lookUp,
  mergeContacts,
  message,
  one,
  own,
  poll,
  readTask,
  rows,
  saw,
  settle,
  unit,
} from "./hop-thu-world";

vi.mock("server-only", () => ({}));

const PHONE = "0900000001";
const OTHER = "0900000002";
const BUYER = "0900000003";

const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});
/** X keeps the unit of an owner a team lead found on Zalo. */
async function make(suffix: string) {
  const w = await inbox(`tim_moi_${suffix}`);
  worlds.push(w);
  await poll(w, ABLE);
  const owner = await contact(w, [PHONE]);
  const listing = await unit(w, "X", owner);
  return { w, owner, listing };
}
const found = async (w: World, owner: string) => {
  await look(w, "TL", owner, PHONE, saw("u1", "none"));
  return (await conversationOf(w, "u1")).id;
};
const relations = async (w: World, who: Person, company: "A" | "B" = "A") =>
  (await as(w, who, (c) => c.query("select id from messaging_relations"), company)).rowCount;

describe("truong nhom", () => {
  it("looks up and invites the owner of a colleague's unit, and one who owns nothing", async () => {
    const { w, owner } = await make("duoc");
    const talk = await found(w, owner);
    expect(await relations(w, "TL")).toBe(1);
    const { taskId, why } = await invite(w, "TL", talk);
    expect(why, "a team lead could not invite").toBeUndefined();
    await settle(w, taskId, { outcome: "done", kind: "ask-friend", now: "asked" });
    const [row] = await rows<{ invited_by: string }>(
      w,
      "select invited_by from messaging_relations",
    );
    expect(row!.invited_by).toBe(w.id.TL);

    const nothing = await contact(w, [OTHER]);
    await look(w, "TL", nothing, OTHER, saw("u2", "none"));
    expect(await invite(w, "TL", (await conversationOf(w, "u2")).id)).toHaveProperty("taskId");
  });

  it("never a buyer, by the contact or by the number", async () => {
    const { w } = await make("khach_mua");
    const { id } = await one<{ id: string }>(
      w,
      `insert into contacts (company_id, full_name, contact_types, phones, phone_key, created_by, lead_source)
       values ($1, '[Tên]', '{Buyer}', $2, $2, $3, 'Referral') returning id`,
      [w.A, BUYER, w.id.TL],
    );
    for (const more of [{ contactId: id }, {}])
      expect(await lookUp(w, "TL", BUYER, more), "a buyer was looked up").toEqual({
        why: "not-allowed",
      });
  });

  it("shares the 100 lookups and 20 invitations of the day with everybody", async () => {
    const { w, owner } = await make("tran");
    const talk = await found(w, owner);
    const fill = (kind: string, n: number) =>
      w.db.owner.query(
        `insert into messaging_tasks (company_id, channel_id, account, kind, requested_by, request_id, state, ended_at)
         select company_id, id, account, $1, $2, gen_random_uuid(), 'done', now()
           from messaging_channels, generate_series(1, $3::int) where company_id = $4`,
        [kind, w.id.X, n, w.A],
      );
    await fill("find-user", 99);
    await fill("ask-friend", 20);
    expect(await lookUp(w, "TL", OTHER), "101st lookup").toEqual({ why: "day-full" });
    expect(await invite(w, "TL", talk), "21st invitation").toEqual({ why: "day-full" });
  });
});

describe("ai doc quan he", () => {
  it("whoever it was given to, and the admin, read 0 rows and may not invite; the lead and the keeper read it", async () => {
    const { w, owner } = await make("doc");
    const talk = await found(w, owner);
    await bring(w, await message(w, "u1", "chào"));
    const F = await join(w, "F", "ListAgent");
    await assign(w, talk, F);
    const seen: Record<string, number | null> = {};
    for (const who of ["TL", "X", F, "LA", "CA", "BA"] as Person[])
      seen[who] = await relations(w, who);
    expect(seen, "relation table open to assignee or admin").toEqual({
      TL: 1,
      X: 1,
      [F]: 0,
      LA: 0,
      CA: 0,
      BA: 0,
    });
    expect(await relations(w, "Y", "B")).toBe(0);
    for (const who of [F, "LA", "CA", "BA"] as Person[])
      expect(
        await invite(w, who, talk),
        who === F ? "assignee can invite" : `${who} can invite`,
      ).toEqual({ why: "not-allowed" });

    // Whether they may send is said to all of them alike, and says nothing of what is known on Zalo.
    const told = async (who: Person) =>
      JSON.stringify(
        (await as(w, who, (c) => c.query("select app.conversation_lock($1) as said", [talk]))).rows,
      );
    for (const state of ["none", "asked", "friend"]) {
      await w.db.owner.query("update messaging_relations set relation = $1", [state]);
      for (const who of [F, "CA"] as Person[]) {
        const said = await told(who);
        expect(said, "relation detail in the send reason").toBe(await told("TL"));
        expect(said, "relation detail in the send reason").not.toMatch(/none|asked|friend/);
      }
    }
  });

  it("somebody who is a team lead and a list agent reads all of them", async () => {
    const { w, owner } = await make("hai_vai");
    await found(w, owner);
    expect(await setRoles(w, "TL", "TeamLead", "ListAgent")).toBe("ok");
    expect(await relations(w, "TL"), "two roles read less than one").toBe(1);
  });
});

describe("gop", () => {
  it("nobody invites the person of a merge that is not settled; the keeper's lookup that settles it opens it", async () => {
    const { w, owner } = await make("gop");
    const B = await contact(w, [OTHER]);
    await look(w, "TL", B, OTHER, saw("u2", "none"));
    await bring(w, await message(w, "u2", "chào"));
    const talk = (await conversationOf(w, "u2")).id;
    await mergeContacts(w, B, owner);
    for (const who of ["TL", "X"] as const)
      expect(await invite(w, who, talk), "invited a person in doubt").toEqual({ why: "locked" });
    await look(w, "TL", owner, PHONE, saw("u2", "none"));
    expect(await invite(w, "X", talk)).toHaveProperty("taskId");
  });
});

describe("luu sau khi tim", () => {
  it("a lead ties what a typed number showed to the contact saved after it", async () => {
    const { w, listing } = await make("gan");
    const task = await look(w, "TL", undefined, OTHER, saw("u2", "none"));
    const saved = await contact(w, [OTHER]);
    await own(w, saved, listing);
    expect(await linkFound(w, "TL", task, saved)).toBe("linked");
    expect(await readTask(w, "TL", task)).toMatchObject({ state: "done" });
  });
});
