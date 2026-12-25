// Row ZL-3 (hop-thu-giao-va-quyen, E7, E6), migration 076: a lookup shows somebody unknown who wrote before, and the owner has a
// person already. They are tied to nobody by a number alone, and whoever looked is told to call, never to merge two contacts.
import { afterEach, describe, expect, it, vi } from "vitest";

import { dropWorld, type World } from "./bang-quyen-world";
import { changeContact, saveAs, stranger } from "./giao-world";
import {
  carryOut,
  contact,
  conversationOf,
  inbox,
  linkFound,
  look,
  lookUp,
  PHONE,
  readTask,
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
