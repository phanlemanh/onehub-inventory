// Row ZL-3 (hop-thu-giao-va-quyen, E7, E6), migration 076: a lookup shows somebody unknown who wrote before, and the owner has a
// person already. They are tied to nobody by a number alone, and whoever looked is told to call, never to merge two contacts.
import { afterEach, describe, expect, it, vi } from "vitest";

import { dropWorld, type World } from "./bang-quyen-world";
import { changeContact, removeContact, saveAs, stranger, without } from "./giao-world";
import {
  as,
  carryOut,
  contact,
  conversationOf,
  inbox,
  linkFound,
  look,
  lookUp,
  mergeContacts,
  PHONE,
  readTask,
  recognise,
  rows,
  saw,
  talk,
  task,
} from "./hop-thu-world";

vi.mock("server-only", () => ({}));

const SECOND = "0900000002";
const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});
async function make(suffix: string): Promise<World> {
  const w = await inbox(`phai_goi_${suffix}`);
  worlds.push(w);
  return w;
}
const kept = (w: World, owner: string) =>
  rows(w, "select result from messaging_relations where contact_id = $1", [owner]);
/** An owner with a person on the chat app, whose second number is written down too. */
async function twoNumbers(w: World) {
  const { owner } = await talk(w);
  await changeContact(w, owner, "phones = $2", `${PHONE}, ${SECOND}`);
  return owner;
}

describe("a lookup of the owner's second number", () => {
  it("shows somebody unknown who wrote: a call comes first, and nothing is kept at the owner", async () => {
    const w = await make("la");
    const owner = await twoNumbers(w);
    await stranger(w, "u2");
    const taskId = await look(w, "LA", owner, SECOND, saw("u2", "none"));
    expect(await task(w, taskId), "told to merge two contacts").toMatchObject({
      state: "done",
      why: "held",
    });
    expect(await readTask(w, "LA", taskId)).toMatchObject({ state: "done", why: "held" });
    expect(await conversationOf(w, "u2")).toMatchObject({ contact_id: null });
    expect(await kept(w, owner), "what a stranger is was written at the owner").toEqual([]);
  });

  it("shows somebody saved as another contact: that contact is said, as before", async () => {
    const w = await make("da_luu");
    const owner = await twoNumbers(w);
    await saveAs(w, await stranger(w, "u2"), await contact(w, ["0900000003"]), "0900000003");
    const taskId = await look(w, "LA", owner, SECOND, saw("u2", "none"));
    expect(await task(w, taskId)).toMatchObject({ state: "done", why: "attached" });
    expect(await kept(w, owner)).toEqual([{ result: "attached" }]);
  });

  it("shows somebody who stands at another contact: they stay there, and the one who looked is told", async () => {
    const w = await make("dang_dung");
    const owner = await twoNumbers(w);
    const other = await contact(w, [THIRD]);
    const id = await recognise(w, "TL", other, THIRD, "u2");
    const taskId = await look(w, "LA", owner, SECOND, saw("u2", "none"));
    const { contact_id: at } = await conversationOf(w, "u2");
    expect(at, "conversation moved to another person").toBe(other);
    expect(await conversationOf(w, "u2")).toMatchObject({ id });
    expect(await task(w, taskId)).toMatchObject({ state: "done", why: "attached" });
  });
});

describe("a person who stands at a contact that was removed", () => {
  it("is not tied by the owner's second number; a contact of their own with that number brings them back", async () => {
    const w = await make("da_xoa");
    const { owner } = await talk(w);
    const gone = await contact(w, [SECOND]);
    await stranger(w, "u2");
    await carryOut(
      w,
      (await lookUp(w, "TL", SECOND, { contactId: gone })).taskId,
      saw("u2", "none"),
    );
    const { id } = await conversationOf(w, "u2");
    expect(await conversationOf(w, "u2")).toMatchObject({ contact_id: gone });
    await removeContact(w, gone);
    const card = async () =>
      (await as(w, "TL", (c) => c.query("select app.messaging_call_card($1) as card", [id])))
        .rows[0];

    await changeContact(w, owner, "phones = $2", `${PHONE}, ${SECOND}`);
    const taskId = await look(w, "TL", owner, SECOND, saw("u2", "none"));
    expect(await task(w, taskId)).toMatchObject({ why: "held" });
    expect(
      await card(),
      "the call could be written down after all: the limit on the card is gone",
    ).toEqual({
      card: { why: "not-allowed" },
    });

    // What the card tells a team lead to do.
    await changeContact(w, owner, "phones = $2", PHONE);
    const own = await contact(w, [SECOND]);
    await look(w, "TL", own, SECOND, saw("u2", "none"));
    expect(await conversationOf(w, "u2")).toMatchObject({ id, contact_id: own });
    const read = await as(w, "TL", (c) =>
      c.query("select 1 from conversation_entries where conversation_id = $1 and kind = 'in'", [
        id,
      ]),
    );
    expect(read.rowCount, "the way out of the card does not work").toBeGreaterThan(0);
  });
});

describe("a number being typed", () => {
  it("found first, then saved at an owner who has a person: a call comes first", async () => {
    const w = await make("go_tay");
    const { owner } = await talk(w);
    await stranger(w, "u2");
    const { taskId } = await lookUp(w, "LA", SECOND);
    await carryOut(w, taskId, saw("u2", "none"));
    expect(await task(w, taskId)).toMatchObject({ state: "done", why: null });
    await changeContact(w, owner, "phones = $2", `${PHONE}, ${SECOND}`);
    expect(await linkFound(w, "LA", taskId, owner)).toBe("attached");
    expect(await task(w, taskId)).toMatchObject({ contact_id: owner, why: "held" });
    expect(await kept(w, owner)).toEqual([]);
  });

  it("of an owner, not saved for anybody yet: the one who typed it is told nothing of the person", async () => {
    const w = await make("chua_luu");
    await twoNumbers(w);
    await stranger(w, "u2");
    const { taskId } = await lookUp(w, "LA", SECOND);
    await carryOut(w, taskId, saw("u2", "none"));
    expect(await readTask(w, "LA", taskId)).not.toHaveProperty("why");
  });
});

/** Where the person whom the owner's second number shows is, before anybody looks. `y` is a contact in use with a number of its own. */
const THIRD = "0900000003";
const PLACES = {
  "stands at another contact": (w: World, y: string) => recognise(w, "TL", y, THIRD, "u2"),
  "is saved as another contact": async (w: World, y: string) =>
    saveAs(w, await stranger(w, "u2"), y, THIRD),
  "stands at a contact that was removed": async (w: World, y: string) => {
    await recognise(w, "TL", y, THIRD, "u2");
    await stranger(w, "u2");
    await removeContact(w, y);
  },
  "is saved as a contact that was removed": async (w: World, y: string) => {
    await saveAs(w, await stranger(w, "u2"), y, THIRD);
    await removeContact(w, y);
  },
  "is saved as a contact that was merged into this owner": async (
    w: World,
    y: string,
    owner: string,
  ) => {
    await saveAs(w, await stranger(w, "u2"), y, THIRD);
    await mergeContacts(w, y, owner);
  },
};
type Place = keyof typeof PLACES;
/** The two ways a lookup comes to an owner: looked up at them, or typed first and saved at them after. */
const WAYS = {
  "app.messaging_take_result(uuid, jsonb)": (w: World, owner: string) =>
    look(w, "LA", owner, SECOND, saw("u2", "none")),
  "app.messaging_link_found(uuid, uuid)": async (w: World, owner: string) => {
    await changeContact(w, owner, "phones = $2", PHONE);
    const { taskId } = await lookUp(w, "LA", SECOND);
    await carryOut(w, taskId, saw("u2", "none"));
    await changeContact(w, owner, "phones = $2", `${PHONE}, ${SECOND}`);
    expect(await linkFound(w, "LA", taskId, owner)).toBe("attached");
    return taskId;
  },
};
type Way = keyof typeof WAYS;
/** What the one who looked is told, and what is kept at the owner. */
async function told(w: World, way: Way, place: Place) {
  const owner = await twoNumbers(w);
  await PLACES[place](w, await contact(w, [THIRD]), owner);
  const { why } = await task(w, await WAYS[way](w, owner));
  return { why, kept: (await kept(w, owner)).length };
}
const MERGE = { why: "attached", kept: 1 };
const CALL = { why: "held", kept: 0 };
const EXPECTED: Record<Place, typeof MERGE> = {
  "stands at another contact": MERGE,
  "is saved as another contact": MERGE,
  "stands at a contact that was removed": CALL,
  "is saved as a contact that was removed": CALL,
  "is saved as a contact that was merged into this owner": CALL,
};
const ways = Object.keys(WAYS) as Way[];

describe.each(ways)("the owner has a person, and the other one: %s", (way) => {
  it.each(Object.keys(PLACES) as Place[])("%s", async (place) => {
    expect(await told(await make("noi_nao"), way, place)).toEqual(EXPECTED[place]);
  });

  const target = way.includes("take_result") ? "v_contact" : "p_contact";
  const PAIR = "array[v.contact_id, v.saved_contact]";
  it.each<[string, string, string, Place]>([
    ["where they stand is not asked", PAIR, "array[v.saved_contact]", "stands at another contact"],
    [
      "what they are saved as is not asked",
      PAIR,
      "array[v.contact_id]",
      "is saved as another contact",
    ],
    [
      "this owner counts as another contact",
      `other <> ${target}`,
      "other is not null",
      "is saved as a contact that was merged into this owner",
    ],
    [
      "a removed contact counts",
      "not app.messaging_contact_removed(v.company_id, other)",
      "true",
      "stands at a contact that was removed",
    ],
  ])("is told wrong when %s", async (_, rule, instead, place) => {
    const w = await make("pha");
    await without(w, way, rule, instead);
    expect(await told(w, way, place)).not.toEqual(EXPECTED[place]);
  });
});
