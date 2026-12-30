// Row ZL-4 (so-co-zalo-va-ket-ban, AC-7, eval E7), migration 073: who learns how a lookup or an invitation ended from
// app.messaging_read_task, under the API role and with the task's id in hand. Only a list agent who keeps a unit of that owner
// does; the one who pressed and keeps none any more learns that it ended and why, and nothing of Zalo.
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { dropWorld, type Person, type World } from "./bang-quyen-world";
import {
  ABLE,
  as,
  contact,
  conversationOf,
  disown,
  GREETING,
  handOver,
  inbox,
  invite,
  look,
  nobody,
  pass,
  PHONE,
  poll,
  readTask,
  saw,
  settle,
  state,
  task,
  unit,
} from "./hop-thu-world";

const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});

/** LA keeps a unit of an owner, looked them up, and invited them. */
async function make(suffix: string) {
  const w = await inbox(`ket_ban_doc_${suffix}`);
  worlds.push(w);
  await poll(w, ABLE);
  const owner = await contact(w, [PHONE]);
  const listing = await unit(w, "LA", owner);
  const lookup = await look(w, "LA", owner, PHONE, saw("u1", "none"));
  const { id } = await conversationOf(w, "u1");
  const { taskId: invitation } = await invite(w, "LA", id);
  await settle(w, invitation, { outcome: "done", kind: "ask-friend", now: "asked" });
  /** What a person learns of the two tasks: the names of the fields, or nothing. */
  const learns = async (who: Person) => {
    const fields = async (task: string) => {
      const view = await readTask(w, who, task);
      return view && Object.keys(view).sort().join(" ");
    };
    return [await fields(lookup), await fields(invitation)];
  };
  const roles = (who: Person, some: string) =>
    w.db.owner.query(
      "update company_members set roles = $3::text[] where company_id = $1 and user_id = $2",
      [w.A, w.id[who], some],
    );
  const inCharge = (who: Person) =>
    as(w, "TL", (c) =>
      c.query("update contacts set owner_member = $2, version = version + 1 where id = $1", [
        owner,
        w.id[who],
      ]),
    );
  return { w, owner, listing, learns, roles, inCharge };
}
const NOTHING = [null, null];
const ENDED = ["at state", "at now state"];

describe("ai doc duoc ket cuc", () => {
  it("the one who pressed reads all, a colleague who keeps a unit reads how it ended", async () => {
    const { w, owner, learns } = await make("duoc_doc");
    expect(await learns("LA")).toEqual(["at result state", "at now result state"]);
    await unit(w, "X", owner);
    expect(await learns("X")).toEqual(ENDED);
  });

  it.each<[string, Person]>([
    ["a list agent who keeps none", "X"],
    ["a buyer's agent", "BA"],
    ["the company admin", "CA"],
  ])("%s: nothing", async (_, who) => {
    const { learns } = await make(`vai_${who.toLowerCase()}`);
    expect(await learns(who)).toEqual(NOTHING);
  });

  // Row ZL-3, Hỏi-4: a team lead looks up and invites for the whole company, so they read how it ended, and never the answer itself.
  it("the team lead, with no unit: how it ended", async () => {
    const { learns } = await make("vai_tl");
    expect(await learns("TL")).toEqual(ENDED);
  });

  it("a team lead who is a list agent too: with or without a unit of that owner", async () => {
    const { w, owner, learns, roles } = await make("kiem_vai");
    await roles("TL", "{TeamLead,ListAgent}");
    expect(await learns("TL")).toEqual(ENDED);
    await unit(w, "TL", owner);
    expect(await learns("TL")).toEqual(ENDED);
  });

  it.each<[string, Person]>([
    ["a list agent", "X"],
    ["a buyer's agent", "BA"],
  ])("%s in charge of somebody who owns no unit any more: nothing", async (_, who) => {
    const { w, owner, learns, inCharge } = await make(`chu_cu_${who.toLowerCase()}`);
    await inCharge(who);
    await disown(w, owner);
    expect(await learns(who)).toEqual(NOTHING);
  });

  it("no list agent any more, still named on the unit: nothing, also of one's own presses", async () => {
    const { learns, roles } = await make("het_vai");
    await roles("LA", "{CompanyAdmin}");
    expect(await learns("LA")).toEqual(NOTHING);
    // Row ZL-8a: a buyer's agent looks people up too, so they learn that what they pressed has ended, and nothing of Zalo.
    await roles("LA", "{BuyerAgent}");
    expect(await learns("LA")).toEqual(["at state", "at state"]);
  });

  it("the unit went to a colleague: the one who pressed learns that it ended, nothing of Zalo", async () => {
    const { w, listing, learns } = await make("chuyen_can");
    await handOver(w, listing, "X");
    expect(await learns("X")).toEqual(ENDED);
    expect(await learns("LA")).toEqual(["at state", "at state"]);
  });

  /** LA's own task ended as `run` says, then the unit went to X. What each reads, whole. */
  const endedThenHandedOver = async (
    suffix: string,
    run: (w: World, owner: string) => Promise<string>,
  ) => {
    const { w, owner, listing } = await make(suffix);
    const task = await run(w, owner);
    const before = await readTask(w, "LA", task);
    await handOver(w, listing, "X");
    return {
      before,
      after: await readTask(w, "LA", task),
      colleague: await readTask(w, "X", task),
    };
  };

  it("not found, then the unit went to a colleague: the one who pressed no longer reads that nobody was found", async () => {
    const { before, after, colleague } = await endedThenHandedOver("khong_thay", (w, owner) =>
      look(w, "LA", owner, PHONE, nobody),
    );
    expect(before).toMatchObject({ why: "not-found" });
    expect(Object.keys(after!).sort()).toEqual(["at", "state"]);
    expect(colleague).toMatchObject({ why: "not-found" });
  });

  it("refused by Zalo, then the unit went to a colleague: the one who pressed no longer reads why", async () => {
    const { before, after, colleague } = await endedThenHandedOver("tu_choi", async (w) => {
      // Never invited before: the one invitation is the one refused.
      await w.db.owner.query(
        "update messaging_relations set invited_at = null, invited_by = null, invite_task = null, confirmed_at = null, relation = 'none'",
      );
      const { taskId } = await invite(w, "LA", (await conversationOf(w, "u1")).id);
      await settle(w, taskId, { outcome: "not-done", why: "refused", code: 215 });
      return taskId;
    });
    expect(before).toMatchObject({ why: "refused" });
    expect(Object.keys(after!).sort()).toEqual(["at", "state"]);
    expect(colleague).toMatchObject({ why: "refused" });
  });
});

describe("ten va anh doc duoc hai phut", () => {
  // With the service stopped it is a person's page that clears them, by asking how the connection is, whatever it shows.
  it.each<[string, (w: World) => Promise<unknown>]>([
    ["the service asks for work", (w) => poll(w)],
    ["a person's page asks how the connection is", (w) => state(w, "LA")],
  ])(
    "after that nobody reads them, though the row still holds them until %s",
    async (who, next) => {
      const w = await inbox(`ket_ban_doc_het_han_${who.startsWith("the") ? "dich_vu" : "nguoi"}`);
      worlds.push(w);
      await poll(w, ABLE);
      const owner = await contact(w, [PHONE]);
      await unit(w, "LA", owner);
      const card = { name: "[Tên] Zalo", avatarUrl: "https://example.test/a.jpg" };
      const lookup = await look(w, "LA", owner, PHONE, { ...saw("u1", "none"), ...card });
      const reads = async () => JSON.stringify((await readTask(w, "LA", lookup))!["result"]);
      expect(await reads()).toContain(card.name);
      const { taskId } = await invite(w, "LA", (await conversationOf(w, "u1")).id);
      await settle(w, taskId, { outcome: "done", kind: "ask-friend", now: "asked" });
      await pass(w, 121);
      expect(await task(w, lookup)).toMatchObject({ found_name: card.name });
      const late = await reads();
      for (const word of Object.values(card))
        expect(late, "expired name readable").not.toContain(word);
      await next(w);
      const left = JSON.stringify([await task(w, lookup), await task(w, taskId)]);
      for (const word of [...Object.values(card), GREETING])
        expect(left, "messaging_tasks still holds the words").not.toContain(word);
    },
  );
});
