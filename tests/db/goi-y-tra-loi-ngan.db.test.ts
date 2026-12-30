// Row ZL-6 in the drawer of Today (row ZL-5): what stands beside an owner's replies there is what the inbox hands the same person,
// no more and no less. Both doors are the real ones; who gets a suggestion at all is measured in the other files of this row.
import { afterAll, afterEach, beforeAll, beforeEach, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { withCompany } from "@/modules/identity/with-company";
import type { AskView, ConversationView } from "@/modules/messaging";
import { createAskHandlers } from "@/modules/messaging/ask-http";

import { startFakeClaude, type FakeClaude } from "../support/fake-claude-server";
import { dropWorld, type Person, type World } from "./bang-quyen-world";
import {
  answers,
  coded,
  doors,
  give,
  LATER_MS,
  OPEN,
  owner,
  pressOf,
  replyWorld,
} from "./goi-y-tra-loi-world";

let fake: FakeClaude;
const worlds: World[] = [];
beforeAll(async () => {
  fake = await startFakeClaude();
});
beforeEach(() => answers(fake, "PriceLowered", "4 tỷ"));
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});
afterAll(() => fake.stop());

/** The drawer of one unit, as `who` opens it. */
async function drawer(w: World, who: Person, listing: string) {
  const asks = createAskHandlers({
    door: async () => ({
      pool: w.pool,
      ctx: { userId: w.id[who], companyId: w.A },
      scope: "own" as const,
    }),
    withCompany,
    replies: () => ({ limits: OPEN, now: () => new Date(Date.now() + LATER_MS) }),
  });
  const res = await asks.open(new Request("http://127.0.0.1/x"), listing);
  return { status: res.status, text: await res.text() };
}
type Beside = NonNullable<AskView["talk"]["replies"]>;
const inDrawer = async (w: World, who: Person, listing: string): Promise<Beside> => {
  const { status, text } = await drawer(w, who, listing);
  expect(status, text).toBe(200);
  return (JSON.parse(text) as AskView).talk.replies!;
};
const inInbox = async (w: World, who: Person, contactId: string): Promise<Beside> => {
  const { keptUnits, recorded, unkept } = (await doors(w, who, fake).thread(contactId))
    .body as unknown as ConversationView;
  return { keptUnits, recorded, unkept };
};

it("the drawer hands out beside the replies what the inbox does, to whoever keeps a unit of the owner, and to nobody else", async () => {
  const w = await replyWorld("ngan");
  worlds.push(w);
  const a = await owner(w);
  const ofX = await coded(w, "X", a.id);
  const nobodys = await coded(w, null, a.id);
  await a.says("Chị bớt còn 4 tỷ nhé em");
  const la = doors(w, "LA", fake);
  const { suggestion } = (await la.open(a.talk, a.unit.id)).body;
  expect((await la.record(a.talk, pressOf(suggestion, a.unit.id))).body).toHaveProperty("recorded");
  await a.says("Căn kia thì sao em");

  const keeper = await inDrawer(w, "LA", a.unit.id);
  expect(keeper, "the drawer differs from the inbox: LA").toEqual(await inInbox(w, "LA", a.id));
  // The scene has something in it, so that equal does not mean empty.
  expect(keeper.recorded.map((line) => line.listingId)).toEqual([a.unit.id]);
  expect(keeper.keptUnits.find((unit) => unit.listingId === a.unit.id)?.keeper).toBe("me");

  // X keeps another unit of the same owner, and reads the conversation from the row of that one.
  const other = await inDrawer(w, "X", ofX.id);
  expect(other, "the drawer differs from the inbox: X").toEqual(await inInbox(w, "X", a.id));
  // Only whoever the conversation is given to is told of the unit nobody keeps (row ZL-3).
  expect(other.unkept).toEqual([]);
  await give(w, a.talk, "X");
  const given = await inDrawer(w, "X", ofX.id);
  expect(given, "the drawer differs from the inbox: X, given it").toEqual(
    await inInbox(w, "X", a.id),
  );
  expect(given.unkept, "the drawer is silent about a unit nobody keeps").toEqual([
    { listingId: nobodys.id, unitCode: nobodys.code, way: "claim" },
  ]);

  // The unit of LA opens no drawer to X, nor does any to whoever has no Today.
  for (const [who, listing] of [
    ["X", a.unit.id],
    ["TL", a.unit.id],
    ["CA", a.unit.id],
  ] as const) {
    const { status, text } = await drawer(w, who, listing);
    expect(status, who).toBe(404);
    expect(text, `leaked to ${who}`).not.toContain(a.unit.code);
  }
});
