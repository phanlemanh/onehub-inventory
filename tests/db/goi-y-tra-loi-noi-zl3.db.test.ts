// Row ZL-6 on row ZL-3: the four places of ZL-6 that need what ZL-3 brings (migrations 074 and 076). ZL-3 is not in this
// branch, so each stands skipped, with its reason. Joining the two means: take `.skip` away, see it red, connect it, see
// it green. ZL-6 is not graded while one of them is skipped.
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { startFakeClaude, type FakeClaude } from "../support/fake-claude-server";
import { dropWorld, type Person, type World } from "./bang-quyen-world";
import { answers, coded, doors, owner, pressOf, replyWorld } from "./goi-y-tra-loi-world";
import { bring, contact, mergeContacts, message, rows } from "./hop-thu-world";

const LOWER = "Chị bớt còn 4 tỷ nhé em";

let fake: FakeClaude;
const worlds: World[] = [];
const make = async (suffix: string) => {
  const w = await replyWorld(`noi_${suffix}`);
  worlds.push(w);
  return w;
};
const by = (w: World, who: Person) => doors(w, who, fake);
/** A conversation in which LA recorded what the owner wrote; X keeps no unit of theirs. */
async function recorded(w: World) {
  const a = await owner(w);
  await a.says(LOWER);
  const la = by(w, "LA");
  const { suggestion } = (await la.open(a.talk)).body;
  expect((await la.record(a.talk, pressOf(suggestion))).body).toHaveProperty("recorded");
  return a;
}
const linesFor = async (w: World, who: Person, contactId: string) =>
  (await by(w, who).thread(contactId)).body.recorded?.map((line) => line.listingId);

beforeAll(async () => {
  fake = await startFakeClaude();
  answers(fake, "PriceLowered", "4 tỷ");
});
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});
afterAll(() => fake.stop());

describe("joined with ZL-3", () => {
  // Waits for conversations.assigned_to (074) and the row rule that lets the assignee read the conversation.
  it.skip("ZL-3, 074: whoever the conversation is assigned to reads what was recorded, and gets no suggestion", async () => {
    const w = await make("nguoi_duoc_giao");
    const a = await recorded(w);
    await w.db.owner.query("update conversations set assigned_to = $2 where id = $1", [
      a.talk,
      w.id.X,
    ]);
    expect(await linesFor(w, "X", a.id), "assignee cannot see the record").toEqual([a.unit.id]);
    const asked = await by(w, "X").open(a.talk);
    expect(asked.body.suggestion ?? null, "suggested to a non-keeper").toBeNull();
  });

  // Waits for app.messaging_lock (076): reply/store.ts asks phone_changed_at alone until then (readTalk).
  it.skip("ZL-3, 076: a conversation locked for any reason of ZL-3 gives no suggestion and records nothing", async () => {
    const w = await make("khoa");
    const a = await owner(w);
    const la = by(w, "LA");
    await a.says(LOWER);
    const { suggestion } = (await la.open(a.talk)).body;
    // Another owner is merged into this one with a unit of their own, and no number of that side ever showed this person.
    const other = await contact(w, ["0900000099"]);
    await coded(w, "LA", other);
    await mergeContacts(w, other, a.id);
    const [state] = await rows<{ changed: Date | null; lock: unknown }>(
      w,
      "select phone_changed_at as changed, app.messaging_lock(id) as lock from conversations where contact_id = $1",
      [a.id],
    );
    expect(state!.changed, "the scene no longer needs the rule of ZL-3").toBeNull();
    expect(state!.lock, "the scene is not locked").not.toBeNull();
    expect((await la.record(a.talk, pressOf(suggestion))).body, "recorded while locked").toEqual({
      notRecorded: "locked",
    });
    expect((await la.open(a.talk)).body.suggestion, "suggested while locked").toBeNull();
  });

  // AC-8 promises this to F. Today a list agent reads the owner of no unit but their own (listing_owners, migration 063), so
  // the unit is not even seen. ZL-3's approved table of rights gives whoever is in charge every unit of the owner, beside the
  // conversation (design of hop-thu-giao-va-quyen; readUnitsByIds of listings/kept-units.ts): the units nobody keeps are
  // to come from that very list. No right of our own is added.
  it.skip("ZL-3, 074: whoever the conversation is assigned to is told of a unit nobody keeps, and may take it", async () => {
    const w = await make("can_chua_ai_giu");
    const a = await owner(w);
    const nobodys = await coded(w, null, a.id);
    await a.says(LOWER);
    await w.db.owner.query("update conversations set assigned_to = $2 where id = $1", [
      a.talk,
      w.id.X,
    ]);
    expect((await by(w, "X").thread(a.id)).body.unkept, "a unit nobody keeps is not told").toEqual([
      { listingId: nobodys.id, unitCode: nobodys.code, way: "claim" },
    ]);
  });

  // Waits for ZL-3's row rule of `conversations`: a team lead and a company admin read every conversation.
  it.skip("ZL-3, 074: a team lead and a company admin read what was recorded and the units nobody keeps", async () => {
    const w = await make("nguoi_quan_ly");
    const a = await recorded(w);
    const nobodys = await coded(w, null, a.id);
    await bring(w, await message(w, a.user, "Căn kia thì sao em"));
    for (const [who, way] of [
      ["TL", "change"],
      ["CA", "ask-lead"],
    ] as const) {
      expect(await linesFor(w, who, a.id), `${who} cannot see the record`).toEqual([a.unit.id]);
      expect((await by(w, who).thread(a.id)).body.unkept, who).toEqual([
        { listingId: nobodys.id, unitCode: nobodys.code, way },
      ]);
    }
  });
});
