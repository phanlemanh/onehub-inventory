// Row ZL-3 (hop-thu-giao-va-quyen), migration 076: a conversation remembers every contact it stood at or was saved as, whichever way it
// moved, so that erasing that person reminds the team lead of the contact that holds the conversation now (row ZL-4, migration 073).
import { randomUUID } from "node:crypto";

import { afterEach, describe, expect, it, vi } from "vitest";

import { dropWorld, type World } from "./bang-quyen-world";
import { age, ask, DAY, stranger } from "./giao-world";
import {
  as,
  carryOut,
  contact,
  inbox,
  lookUp,
  mergeContacts,
  nobody,
  one,
  poll,
  saw,
  unit,
} from "./hop-thu-world";

vi.mock("server-only", () => ({}));

const OWNER = "0900000001";
const OTHER = "0900000002";

const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});
async function make(suffix: string): Promise<World> {
  const w = await inbox(`nho_${suffix}`);
  worlds.push(w);
  return w;
}
async function find(w: World, contactId: string, phone: string, user: string | null) {
  await poll(w);
  const { taskId, why } = await lookUp(w, "TL", phone, { contactId });
  expect(why).toBeUndefined();
  await carryOut(w, taskId, user ? saw(user, "none") : nobody);
}
const save = (w: World, talk: string, phone: string, contactId: string) =>
  ask(w, "TL", "select app.messaging_claim($1, $2, $3)", [talk, phone, contactId]);
async function confirm(w: World, talk: string) {
  const { r } = await ask<{ r: { number: string } }>(
    w,
    "TL",
    "select app.messaging_call_card($1) as r",
    [talk],
  );
  const done = await ask<{ r: unknown }>(w, "TL", "select app.messaging_confirm($1, $2, $3) as r", [
    talk,
    r.number,
    randomUUID(),
  ]);
  expect(done.r).toEqual({ confirmed: true });
}
const at = async (w: World, talk: string) =>
  (await one<{ c: string }>(w, "select contact_id as c from conversations where id = $1", [talk]))
    .c;
/** Who the team lead is reminded of when `id` asks to be erased. */
const reminded = async (w: World, id: string) =>
  (
    await as(w, "TL", (c) =>
      c.query("select m as id from app.mark_same_number_for_erase($1, null, current_date - 1) m", [
        id,
      ]),
    )
  ).rows.map((r) => (r as { id: string }).id);

/** An owner whose number is in the book since ten days, and a stranger who wrote yesterday. */
async function scene(suffix: string) {
  const w = await make(suffix);
  const A = await contact(w, [OWNER]);
  await unit(w, "LA", A);
  await w.db.owner.query("alter table listing_owners disable trigger user");
  await w.db.owner.query("update listing_owners set side = contact_id");
  await w.db.owner.query("alter table listing_owners enable trigger user");
  const M = await contact(w, [OTHER]);
  await age(w, 10 * DAY);
  const talk = await stranger(w, "x");
  return { w, A, M, talk };
}
type Scene = Awaited<ReturnType<typeof scene>>;

const WAYS: Record<string, (s: Scene) => Promise<void>> = {
  "a call says they are the owner, while they stood at somebody else": async ({
    w,
    A,
    M,
    talk,
  }) => {
    await find(w, M, OTHER, "x");
    expect(await at(w, talk)).toBe(M);
    await find(w, A, OWNER, "x");
    expect(await at(w, talk), "a lookup moved them away from a contact in use").toBe(M);
    await confirm(w, talk);
  },
  "saved as a contact, then found to be the owner": async ({ w, A, M, talk }) => {
    await save(w, talk, OTHER, M);
    await find(w, A, OWNER, "x");
  },
  "saved as a contact that is merged into the owner, then found": async ({ w, A, M, talk }) => {
    await save(w, talk, OTHER, M);
    await mergeContacts(w, M, A);
    await find(w, A, OWNER, "x");
  },
  // The merge writes the memory itself, as in migration 073: this one says nothing of the rule of the row.
  "merged into the owner while they stood there (written by the merge itself)": async ({
    w,
    A,
    M,
    talk,
  }) => {
    await find(w, M, OTHER, "x");
    expect(await at(w, talk)).toBe(M);
    await mergeContacts(w, M, A);
  },
};

describe("nho lien he cu", () => {
  it.each(Object.entries(WAYS))("%s", async (name, move) => {
    const s = await scene(`giu_${Object.keys(WAYS).indexOf(name)}`);
    await move(s);
    expect(await at(s.w, s.talk)).toBe(s.A);
    expect(await reminded(s.w, s.M), "the owner holds their messages, and nobody is told").toEqual([
      s.A,
    ]);
    const { kept } = await one<{ kept: string[] }>(
      s.w,
      "select earlier_contact_ids as kept from conversations where id = $1",
      [s.talk],
    );
    expect(kept).toEqual([s.M]);
  });

  it("without the rule of the row, a call and both savings forget", async () => {
    for (const name of Object.keys(WAYS).slice(0, 3)) {
      const s = await scene(`quen_${Object.keys(WAYS).indexOf(name)}`);
      await s.w.db.owner.query("drop trigger remember_earlier_contact on conversations");
      await WAYS[name]!(s);
      expect(await at(s.w, s.talk)).toBe(s.A);
      expect(await reminded(s.w, s.M), name).toEqual([]);
    }
  });

  it("somebody unknown who is saved, and stands nowhere yet, left nobody", async () => {
    const { w, M, talk } = await scene("chua_dung");
    await save(w, talk, OTHER, M);
    expect(
      await one(
        w,
        "select contact_id, earlier_contact_ids as kept from conversations where id = $1",
        [talk],
      ),
    ).toEqual({ contact_id: null, kept: [] });
  });
});
