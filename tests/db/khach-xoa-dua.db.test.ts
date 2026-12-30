// Row ZL-8a (ket-ban-va-nhan-tin-khach, eval E9), migrations 083 and 084: a person is erased while their conversation is on its way to
// a buyer. The moves are those of ZL-3 (giao-xoa-dua.db.test.ts); since 084 a buyer can be at the other end of them, found by whoever
// looks after them or by the number the person shows, and 083 writes app.messaging_confirm again as a whole.
import { randomUUID } from "node:crypto";

import { afterEach, describe, expect, it, vi } from "vitest";

import { dropWorld, type World } from "./bang-quyen-world";
import { age, ask, DAY, saveAs, stranger } from "./giao-world";
import {
  ABLE,
  as,
  inbox,
  look,
  one,
  poll,
  removeContact,
  rows,
  saw,
  settle,
  unit,
} from "./hop-thu-world";
import { person, PERSON } from "./khach-world";

vi.mock("server-only", () => ({}));

const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});
const phoneOf = async (w: World, id: string) =>
  (await one<{ phones: string }>(w, "select phones from contacts where id = $1", [id])).phones;

/** Two people of the book since ten days, `gone` and a buyer K looks after, and a stranger who wrote yesterday. */
async function scene(suffix: string) {
  const w = await inbox(`khach_xoa_${suffix}`);
  worlds.push(w);
  const gone = await person(w, ["Seller"]);
  const buyer = await person(w, ["Buyer"]);
  await age(w, 10 * DAY);
  await poll(w, ABLE);
  const talk = await stranger(w, "zalo-x");
  return {
    ...{ w, gone, buyer, talk },
    phone: { gone: await phoneOf(w, gone), buyer: await phoneOf(w, buyer) },
  };
}
type Scene = Awaited<ReturnType<typeof scene>>;
const findBuyer = ({ w, buyer, phone }: Scene) =>
  look(w, PERSON.K, buyer, phone.buyer, saw("zalo-x", "none")).then(() => undefined);
const findGone = ({ w, gone, phone }: Scene) =>
  look(w, "TL", gone, phone.gone, saw("zalo-x", "none")).then(() => undefined);

/** The team lead erases `gone` as the door does, mark first; `meanwhile` runs before the transaction ends. «ok», or the refusal. */
const erase = ({ w, gone }: Scene, meanwhile: () => Promise<void> = async () => {}) =>
  as(w, "TL", async (c) => {
    await c.query("select app.mark_same_number_for_erase($1, null, current_date - 1)", [gone]);
    const done = await c.query(
      "select code from app.erase_contact($1, (select version from contacts where id = $1), current_date - 1)",
      [gone],
    );
    expect(done.rows).toEqual([{ code: "ok" }]);
    await meanwhile();
  }).then(
    () => "ok",
    (error: { code?: string }) => {
      if (error.code === undefined) throw error;
      return error.code;
    },
  );

const MOVES: Record<string, Record<"before" | "move", (s: Scene) => Promise<void>>> = {
  "kept as the erased contact, and K looks their own buyer up": {
    before: async ({ w, talk, gone, phone }) => void (await saveAs(w, talk, gone, phone.gone)),
    move: findBuyer,
  },
  "the contact was removed first, and K looks their own buyer up": {
    before: async (s) => {
      await findGone(s);
      await removeContact(s.w, s.gone);
    },
    move: findBuyer,
  },
  "kept as the erased contact, and the number they show is a buyer's": {
    before: async ({ w, talk, gone, phone }) => void (await saveAs(w, talk, gone, phone.gone)),
    move: async ({ w, talk, phone }) => {
      const { id } = await one<{ id: string }>(
        w,
        `insert into messaging_tasks (company_id, channel_id, account, kind, zalo_user)
         select company_id, channel_id, account, 'read-profile', zalo_user from conversations where id = $1 returning id`,
        [talk],
      );
      await settle(w, id, { outcome: "done", kind: "read-profile", phone: phone.buyer });
    },
  },
  "a call says they are somebody who sells and buys": {
    before: async (s) => {
      const { w, buyer } = s;
      await unit(w, "LA", buyer);
      await w.db.owner.query("alter table listing_owners disable trigger user");
      await w.db.owner.query("update listing_owners set side = contact_id");
      await w.db.owner.query("alter table listing_owners enable trigger user");
      await findGone(s);
      await look(w, "TL", buyer, s.phone.buyer, saw("zalo-x", "none"));
    },
    move: async ({ w, talk }) => {
      const { r } = await ask<{ r: { number?: string } }>(
        w,
        "TL",
        "select app.messaging_call_card($1) as r",
        [talk],
      );
      expect(r.number, `no call can say it: ${JSON.stringify(r)}`).toBeTruthy();
      const done = await ask(w, "TL", "select app.messaging_confirm($1, $2, $3) as r", [
        ...[talk, r.number, randomUUID()],
      ]);
      expect(done).toEqual({ r: { confirmed: true } });
    },
  },
};

describe("xoa dua voi chuyen cuoc sang khach", () => {
  it.each(Object.entries(MOVES))("%s", async (name, { before, move }) => {
    const s = await scene(`${Object.keys(MOVES).indexOf(name)}`);
    await before(s);
    // The move does take the conversation to the buyer when nobody is erased: without it the case would measure nothing.
    const at = () =>
      rows<{ c: string | null }>(s.w, "select contact_id as c from conversations where id = $1", [
        s.talk,
      ]);
    expect((await at())[0]?.c, "the conversation is there already").not.toBe(s.buyer);
    const erased = async () =>
      (
        await one<{ e: boolean }>(
          s.w,
          "select erased_at is not null as e from contacts where id = $1",
          [s.gone],
        )
      ).e;
    const marked = async () =>
      (
        await one<{ due: boolean }>(
          s.w,
          "select erase_due_on is not null as due from contacts where id = $1",
          [s.buyer],
        )
      ).due;
    const said = await erase(s, async () => {
      await move(s);
      expect(await at(), "the move moves nothing").toEqual([{ c: s.buyer }]);
    });
    // The mark was made while the conversation was still theirs: the whole erase goes back, and nothing of it stays (073).
    const untold = "the messages of an erased person stay at a buyer, and nobody is told";
    expect(said, untold).toBe("40001");
    expect(await erased(), "half an erase").toBe(false);
    expect(await marked()).toBe(false);
    // Pressed again, it sees that they are at the buyer now.
    expect(await erase(s)).toBe("ok");
    expect(await erased()).toBe(true);
    expect({ gone: (await at()).length === 0, marked: await marked() }, untold).not.toEqual({
      gone: false,
      marked: false,
    });
  });
});
