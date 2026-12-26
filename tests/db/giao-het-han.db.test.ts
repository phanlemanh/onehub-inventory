// Row ZL-3 (hop-thu-giao-va-quyen, E6 and E7): the thirty days of somebody unknown, day by day. Each line goes with its own day, whoever
// looks after them; saved as a contact, everything stays, also when Zalo says the number they gave is somebody else's.
import { randomUUID } from "node:crypto";

import { afterEach, describe, expect, it, vi } from "vitest";

import { addNote, readConversation } from "@/modules/messaging/conversation-store";

import { dropWorld, type Person, type World } from "./bang-quyen-world";
import { openDoors, type Said } from "./giao-cua-world";
import { claim, find, sent } from "./giao-goi-world";
import { age, ask, assign, DAY, invite } from "./giao-world";
import {
  as,
  bring,
  carryOut,
  contact,
  conversationOf,
  inbox,
  lookUp,
  message,
  one,
  place,
  poll,
  readTask,
  relationOf,
  rows,
  saw,
  send,
  unit,
} from "./hop-thu-world";

vi.mock("server-only", () => ({}));

const [WHO, FIRST, LATER, REPLY, NOTE] = [
  "danh-dau-nguoi",
  "danh-dau-tin-1",
  "danh-dau-tin-20",
  "danh-dau-tra-loi",
  "danh-dau-ghi-chu",
];
const SAVED = "0900000051";

const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});

/** The marks somebody would find who has the whole database in hand: every column of every table, as a dump writes them. */
async function dumped(w: World): Promise<string[]> {
  const tables = await rows<{ name: string }>(
    w,
    `select c.oid::regclass::text as name from pg_class c join pg_namespace n on n.oid = c.relnamespace
      where c.relkind = 'r' and n.nspname not in ('pg_catalog', 'information_schema')`,
  );
  const found = new Set<string>();
  for (const { name } of tables)
    for (const { row } of await rows<{ row: string }>(
      w,
      `select t::text as row from ${name} t where t::text like '%danh-dau-%'`,
    ))
      for (const [mark] of row.matchAll(/danh-dau-[a-z]+(?:-[a-z]+)?(?:-\d+)?/g)) found.add(mark);
  return [...found].sort();
}
const texts = (w: World, who: Person, id: string) =>
  as(w, who, async (c) => {
    const view = await readConversation(c, null, { conversation: id });
    return typeof view === "string"
      ? view
      : view.entries.flatMap((e) => ("text" in e && e.text ? [e.text] : []));
  });

/** They write on day 1 and on day 20; on day 2 the team lead answers, leaves a note, and maybe gives them to F. */
async function story(suffix: string, isGiven: boolean) {
  const w = await inbox(`het_han_${suffix}`);
  worlds.push(w);
  const F = await invite(w, "F", "ListAgent");
  await bring(w, await message(w, WHO!, FIRST!));
  const { id } = await one<{ id: string }>(w, "select id from conversations");
  await age(w, DAY);
  await poll(w);
  const { taskId } = await send(w, "TL", id, REPLY!);
  await poll(w, { claims: [taskId] });
  await poll(w, { results: [{ taskId, outcome: "done", kind: "send-text", messageRef: "ra-1" }] });
  await as(w, "TL", (c) =>
    addNote(c, { userId: w.id.TL, companyId: w.A }, id, { requestId: randomUUID(), text: NOTE! }),
  );
  if (isGiven) await assign(w, id, F);
  await age(w, 18 * DAY);
  await bring(w, await message(w, WHO!, LATER!));
  /** It is day 20 now. The service speaks up on the day, and that is when the lines go. */
  let today = 20;
  const day = async (n: number) => {
    await age(w, (n - today) * DAY);
    today = n;
    await poll(w);
  };
  return { w, F, id, day };
}

describe("ba muoi ngay", () => {
  it.each([
    ["nobody was given them", false],
    ["given to F: that does not make it longer", true],
  ])("%s", async (_, isGiven) => {
    const { w, F, id, day } = await story(String(isGiven), isGiven);
    const reader = isGiven ? F : "TL";
    const all = [FIRST, REPLY, NOTE, LATER];
    expect(await texts(w, reader, id)).toEqual(all);
    expect(await dumped(w), "nothing there to expire").toEqual([...all, WHO].sort());

    await day(29);
    expect(await texts(w, reader, id), "a line went before its day").toEqual(all);

    await day(31);
    expect(await texts(w, reader, id), "a hand-over kept a line past its 30 days").toEqual(
      all.slice(1),
    );
    expect(await dumped(w), "expired text still in the dump").not.toContain(FIRST);

    await day(33);
    expect(await texts(w, reader, id), "a hand-over kept a line past its 30 days").toEqual([LATER]);
    expect(await dumped(w), "expired text still in the dump").toEqual([WHO, LATER].sort());

    await day(51);
    expect(await texts(w, "TL", id)).toBe("not-found");
    expect(await dumped(w), "expired text still in the dump").toEqual([]);
  });

  it("saved as a contact on day 20: every line is still there on day 60, also when the number is somebody else's", async () => {
    for (const shows of ["nguoi-khac", null]) {
      const { w, F, id, day } = await story(`luu_${shows === null}`, true);
      const kept = await contact(w, [SAVED]);
      expect(await claim(w, "TL", id, SAVED, kept)).toBe("saved");
      await day(60);
      const all = [FIRST, REPLY, NOTE, LATER];
      expect(await texts(w, F, id), "a saved conversation lost a line").toEqual(all);
      const refs = () =>
        rows(
          w,
          "select message_ref from conversation_entries where conversation_id = $1 order by seq",
          [id],
        );
      const before = await refs();
      await find(w, kept, SAVED, shows);
      await day(61);
      expect(await refs(), "a lookup changed the messages").toEqual(before);
      expect(await texts(w, F, id)).toEqual(all);
      expect(
        await one(w, "select contact_id, saved_contact from conversations where id = $1", [id]),
      ).toEqual({ contact_id: null, saved_contact: kept });
      expect(await sent(w, F, id), "a number of nobody's in the book locks nothing").toBe("sent");
    }
  });
});

it("the number they gave became an owner's: locked 40 days after they were saved, and nothing is lost, whoever it shows", async () => {
  for (const shows of ["nguoi-khac", null]) {
    const { w, F, id, day } = await story(`khoa_${shows === null}`, true);
    const kept = await contact(w, [SAVED]);
    expect(await claim(w, "TL", id, SAVED, kept)).toBe("saved");
    await unit(w, "LA", kept);
    await day(60);
    const all = () =>
      rows(
        w,
        `select e.id::text as id, e.text, c.full_name, c.phones, v.saved_contact from conversation_entries e
           join conversations v on v.id = e.conversation_id join contacts c on c.id = v.saved_contact
          where v.id = $1 order by e.seq`,
        [id],
      );
    const before = await all();
    expect(before.length, "nothing there to lose").toBeGreaterThanOrEqual(4);
    await find(w, kept, SAVED, shows);
    await day(61);
    expect(await all(), "lookup deleted messages").toEqual(before);
    for (const who of ["TL", F, "CA"] as Person[])
      expect(await sent(w, who, id), "message sent to an unverified owner").toBe("locked");
  }
});

it("what Zalo calls them, and their picture, are kept in no column", async () => {
  const { w, F, id } = await story("ten", false);
  expect(await claim(w, "TL", id, SAVED, await contact(w, [SAVED]))).toBe("saved");
  await poll(w);
  const { taskId, why } = await place(w, "TL", {
    kind: "find-user",
    conversationId: id,
    card: false,
  });
  expect(why).toBeUndefined();
  const shown = {
    ...saw(WHO!, "none"),
    name: "danh-dau-ten",
    avatarUrl: "https://zalo.test/danh-dau-anh.jpg",
  };
  await carryOut(w, taskId, shown);
  const columns = await rows<{ at: string; name: string }>(
    w,
    `select c.oid::regclass::text as at, a.attname as name from pg_class c join pg_attribute a on a.attrelid = c.oid
      where c.relkind = 'r' and c.relnamespace = 'public'::regnamespace and a.attnum > 0 and not a.attisdropped`,
  );
  const kept: string[] = [];
  for (const { at, name } of columns)
    if (
      (await rows(w, `select 1 from ${at} where "${name}"::text ~ 'danh-dau-(ten|anh)' limit 1`))
        .length
    )
      kept.push(`${at}.${name}`);
  expect(kept, "a name of Zalo is kept").toEqual([]);
  expect(await dumped(w), "the search finds nothing at all").toContain(WHO);

  // Nor is it in what a door answers, for the lead or for whoever it was given to.
  await assign(w, id, F);
  for (const who of ["TL", "CA", F] as Person[]) {
    const said: Said[] = [];
    const { call } = openDoors(w, who, said, { tableAsks: true });
    await call("inbox.read", id);
    await call("inbox.list");
    expect(said.map(([, status]) => status)).toEqual([200, 200]);
    expect(said[0]![2], "the answer is empty").toContain(FIRST);
    expect(JSON.stringify(said), "a name of Zalo went out").not.toMatch(/danh-dau-(ten|anh)/);
  }
  // Zalo did send it: the same answer to somebody who asked for the card says the name.
  await poll(w);
  const card = await place(w, "TL", { kind: "find-user", phone: "0900000052", card: true });
  await carryOut(w, card.taskId, shown);
  expect(JSON.stringify(await readTask(w, "TL", card.taskId))).toContain("danh-dau-ten");
});

// The body of migration 073 the owner is to put in place (its fifth version): red with the one before it.
it("already a friend, and looked up without asking for the card: it is known, and an answer that says nothing leaves it", async () => {
  const w = await inbox("het_han_ban");
  worlds.push(w);
  const owner = await contact(w, [SAVED]);
  await unit(w, "LA", owner);
  const known: unknown[] = [];
  for (const relation of ["friend", "unknown", "none"] as const) {
    await poll(w);
    const { taskId, why } = await lookUp(w, "LA", SAVED, { contactId: owner, card: false });
    expect(why).toBeUndefined();
    const shown = {
      ...saw(WHO!, relation),
      name: "danh-dau-ten",
      avatarUrl: "https://zalo.test/danh-dau-anh.jpg",
    };
    await carryOut(w, taskId, shown);
    // What a lookup said of somebody is kept as the one who pressed reads it, as the screen does at once.
    await readTask(w, "LA", taskId);
    const { id } = await conversationOf(w, WHO!);
    known.push((await relationOf(w, id))?.["relation"]);
  }
  expect(known).toEqual(["friend", "friend", "none"]);
  expect(
    (await dumped(w)).filter((mark) => /-(ten|anh)$/.test(mark)),
    "a name of Zalo is kept",
  ).toEqual([]);
});

it("a contact is tied to a lookup only once Zalo has answered it", async () => {
  const w = await inbox("het_han_gan");
  worlds.push(w);
  const { taskId } = await lookUp(w, "LA", SAVED, { card: true });
  const kept = await contact(w, [SAVED]);
  await unit(w, "LA", kept);
  const tie = async () =>
    (
      await ask<{ r: string }>(w, "LA", "select app.messaging_link_found($1, $2) as r", [
        taskId,
        kept,
      ])
    ).r;
  expect(await tie(), "tied while nobody knows whose the number is").toBe("not-found");
  expect(await rows(w, "select 1 from conversations")).toEqual([]);
  await poll(w);
  await carryOut(w, taskId, saw(WHO!, "none"));
  expect(await tie()).toBe("linked");
});
