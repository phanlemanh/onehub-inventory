// Row ZL-3 (hop-thu-giao-va-quyen), migration 076: somebody unknown is looked after for more than 30 days. The line that says who was
// given them goes with its day, and who has them stays. A merge still knows whose turn came last. A move ends the assignment, and there no line can say so any more: a known limit.
import { afterEach, describe, expect, it, vi } from "vitest";

import { dropWorld, type Person, type World } from "./bang-quyen-world";
import {
  age,
  assign,
  DAY,
  invite,
  lock,
  removeContact,
  stranger,
  unlockMember,
} from "./giao-world";
import {
  bring,
  carryOut,
  contact,
  conversationOf,
  inbox,
  lookUp,
  mergeContacts,
  message,
  one,
  poll,
  rows,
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

async function find(w: World, contactId: string, phone: string, user: string) {
  await poll(w);
  const { taskId, why } = await lookUp(w, "TL", phone, { contactId });
  expect(why).toBeUndefined();
  await carryOut(w, taskId, saw(user, "none"));
}

/** B's conversation is given to K; later X, unknown, to F. X writes on for 32 days, and is then found to be the owner A. */
async function scene(suffix: string) {
  const w = await inbox(`dong_da_don_${suffix}`);
  worlds.push(w);
  const F = await invite(w, "F", "ListAgent");
  const K = await invite(w, "K", "ListAgent");
  const B = await contact(w, [OTHER]);
  await find(w, B, OTHER, "b");
  await bring(w, await message(w, "b", "chào"));
  const b = (await conversationOf(w, "b")).id;
  await assign(w, b, K);
  await age(w, DAY);
  const x = await stranger(w, "x", "ngày 1");
  await assign(w, x, F);
  await age(w, 20 * DAY);
  await bring(w, await message(w, "x", "ngày 20"));
  await age(w, 12 * DAY);
  await poll(w);
  expect(
    await rows(w, "select kind, text from conversation_entries where conversation_id = $1", [x]),
  ).toEqual([{ kind: "in", text: "ngày 20" }]);
  const A = await contact(w, [OWNER]);
  await unit(w, "LA", A);
  await find(w, A, OWNER, "x");
  return { w, F, K, A, B, x, b };
}
const given = (w: World, talk: string) =>
  one<{ to: string | null; line: string | null }>(
    w,
    "select assigned_to as to, assignment as line from conversations where id = $1",
    [talk],
  );
const lineOf = (w: World, id: string | null) =>
  rows(
    w,
    `select conversation_id as talk, author_user_id as by, author_name as "byName", about_user_id as to, about_name as "toName"
       from conversation_entries where id = $1 and kind = 'assign'`,
    [id],
  );
const nameOf = async (w: World, who: Person) =>
  (
    await one<{ name: string }>(
      w,
      "select name from company_members where company_id = $1 and user_id = $2",
      [w.A, w.id[who]],
    )
  ).name;

describe("dong giao da bi don", () => {
  it("merged: the later assignment has both conversations, and the line names both people", async () => {
    const { w, F, A, B, x, b } = await scene("gop");
    expect((await given(w, x)).to, "attaching ended the assignment").toBe(w.id[F]);
    await mergeContacts(w, B, A);
    const [ofX, ofB] = [await given(w, x), await given(w, b)];
    expect([ofX.to, ofB.to], "two people have one owner after the merge").toEqual([
      w.id[F],
      w.id[F],
    ]);
    expect(await lineOf(w, ofB.line)).toEqual([
      {
        talk: b,
        by: w.id.TL,
        byName: await nameOf(w, "TL"),
        to: w.id[F],
        toName: await nameOf(w, F),
      },
    ]);
  });

  it("merged while whoever was given it is locked: whoever works here keeps both, also once the other is let in", async () => {
    const { w, F, K, A, B, x, b } = await scene("khoa");
    expect(await lock(w, F)).toBe("ok");
    await mergeContacts(w, B, A);
    for (const talk of [x, b])
      expect((await given(w, talk)).to, "taken from the one who works here").toBe(w.id[K]);
    expect(await unlockMember(w, F)).toBe("ok");
    for (const talk of [x, b]) expect((await given(w, talk)).to).toBe(w.id[K]);
  });

  it("merged while both are locked: the later one has both again once they are let in", async () => {
    const { w, F, K, A, B, x, b } = await scene("khoa_ca_hai");
    for (const who of [F, K]) expect(await lock(w, who)).toBe("ok");
    await mergeContacts(w, B, A);
    expect(await unlockMember(w, F)).toBe("ok");
    for (const talk of [x, b])
      expect((await given(w, talk)).to, "two people have one owner after the merge").toBe(w.id[F]);
  });

  it("the conversation goes to another contact: the assignment ends, without a line, the limit on the card", async () => {
    const { w, A, x } = await scene("chuyen");
    await removeContact(w, A);
    const other = await contact(w, [OWNER]);
    await find(w, other, OWNER, "x");
    expect((await conversationOf(w, "x")).contact_id).toBe(other);
    const now = await given(w, x);
    expect(now.to, "the assignment outlived the move").toBeNull();
    // The service moves it and reads no member's name; the old line, which had the name, went with its 30 days.
    expect(await lineOf(w, now.line)).toEqual([]);
  });
});
