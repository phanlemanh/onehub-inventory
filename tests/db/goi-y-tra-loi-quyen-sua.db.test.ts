// Row ZL-6 on the shared record frame: who can press «Sửa» in the inbox. Until now whoever was offered a unit could; now the
// unit's record has to come with the page as well. For each person the two sets are the same: nobody loses the press, and
// nobody gains a record by it.
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";

const { source } = vi.hoisted(() => ({ source: { now: null as unknown } }));
vi.mock("server-only", () => ({}));
// The page's own reads beside the inventory; none of them decides which units come.
vi.mock("../../src/modules/company-config/server", async (real) => ({
  ...(await real<object>()),
  myFeeSchedule: async () => null,
}));
vi.mock("../../src/modules/identity/server", () => ({ currentSession: async () => null }));
vi.mock("../../src/modules/sharing/server", () => ({ sentListingIds: async () => [] }));
vi.mock("../../src/app/(app)/inventory-source", () => ({
  inventorySource: async () => source.now,
}));

import { recordsOf } from "@/app/(app)/inventory-view";
import { keptUnits } from "@/app/(app)/list-units";
import { readInventory } from "@/modules/listings/inventory-read";

import { startFakeClaude, type FakeClaude } from "../support/fake-claude-server";
import { dropWorld, type Person, type World } from "./bang-quyen-world";
import {
  answers,
  coded,
  doors,
  give,
  offersIn,
  owner,
  replyWorld,
  type Doors,
} from "./goi-y-tra-loi-world";
import { as } from "./hop-thu-world";

let fake: FakeClaude;
const worlds: World[] = [];
beforeAll(async () => {
  fake = await startFakeClaude();
});
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});
afterAll(() => fake.stop());

/** The units offered to `who` in the conversation: step one, where each had «Sửa». */
async function offered(w: World, who: Person, talk: string): Promise<string[]> {
  const { body } = await (doors(w, who, fake) as Doors).open(talk);
  return offersIn(body.suggestion ?? null)
    .map((o) => o.listingId)
    .sort();
}
/** What comes with the inbox of `who`, whose address may name a unit, and the inventory it was read from. */
async function pageOf(w: World, who: Person, named?: string) {
  const data = await as(w, who, (c) => readInventory(c, w.id[who]));
  source.now = { kind: "ready", live: true, data };
  return { data, units: await keptUnits(named, {}, null) };
}
/** The units whose record comes with the inbox of `who`. */
const withRecord = async (w: World, who: Person): Promise<string[]> =>
  (await pageOf(w, who)).units.rows.map(({ id }) => id).sort();

describe("«Sửa» in the inbox", () => {
  it("is for the same people, on the same units, as before the record frame", async () => {
    const w = await replyWorld("quyen_sua");
    worlds.push(w);
    answers(fake, "OwnerChangedMind");
    const a = await owner(w);
    const pending = await coded(w, "LA", a.id, { status: "Pending" });
    const held = await coded(w, "LA", a.id, { status: "Hold" });
    const sold = await coded(w, "LA", a.id, { status: "Closed" });
    const draft = await coded(w, "LA", a.id, { status: "Incomplete" });
    const nobody = await coded(w, null, a.id);
    const theirs = await coded(w, "X", a.id);
    await a.says("Anh thôi không bán nữa");

    const mine = [a.unit.id, pending.id, held.id].sort();
    const can = async (who: Person) => {
      const [offers, records] = [await offered(w, who, a.talk), await withRecord(w, who)];
      return { offers, opens: offers.filter((id) => records.includes(id)), records };
    };

    const la = await can("LA");
    expect(la.offers, "offered in step one").toEqual(mine);
    expect(la.opens, "a unit offered without a record to open").toEqual(la.offers);
    // What more comes with the page is theirs and open; no unit of somebody else, or of nobody, and none that is over.
    expect(la.records).toEqual([...mine, draft.id].sort());
    for (const { id } of [nobody, theirs, sold]) expect(la.records).not.toContain(id);

    const x = await can("X");
    expect([x.offers, x.opens, x.records]).toEqual([[theirs.id], [theirs.id], [theirs.id]]);

    // Reads the whole brokerage, keeps none of it.
    for (const who of ["TL", "CA", "BA"] as const)
      expect(await can(who), who).toEqual({ offers: [], opens: [], records: [] });
  });

  it("given the conversation, or no longer a list agent: no offer, whoever keeps the units", async () => {
    const w = await replyWorld("quyen_sua_giao");
    worlds.push(w);
    answers(fake, "OwnerChangedMind");
    const a = await owner(w);
    await a.says("Anh thôi không bán nữa");
    await give(w, a.talk, "X");
    const thread = await doors(w, "X", fake).thread(a.id);
    expect(thread.status, "the scene: X reads the conversation").toBe(200);
    expect(await offered(w, "X", a.talk), "offered to who does not keep it").toEqual([]);
    expect(await withRecord(w, "X"), "a record of a unit they do not keep").toEqual([]);

    expect(await offered(w, "LA", a.talk), "the scene: its keeper is offered it").toEqual([
      a.unit.id,
    ]);
    await w.db.owner.query(
      "update company_members set roles = '{BuyerAgent}' where company_id = $1 and user_id = $2",
      [w.A, w.id.LA],
    );
    expect(await offered(w, "LA", a.talk), "offered without the role").toEqual([]);
  });
});

// Row ZL-8a lets somebody who is a buyer's agent alone open the inbox, which ZL-6 made carry the records of units.
describe("the inbox of a buyer's agent alone", () => {
  it("carries no unit: neither the row, nor the record, nor who keeps it", async () => {
    const w = await replyWorld("khach_mo_hop_thu");
    worlds.push(w);
    const a = await owner(w);
    const { data, units } = await pageOf(w, "BA");
    expect(
      data.current.map((l) => l.id),
      "the scene: the unit is on their inventory",
    ).toContain(a.unit.id);
    expect([units.rows, units.listings]).toEqual([[], []]);
    expect([units.fullRecord.records, units.fullRecord.keepers]).toEqual([{}, {}]);
  });

  it("shows of a unit named in the address what their inventory shows, and nothing of its owner", async () => {
    const w = await replyWorld("khach_goi_can");
    worlds.push(w);
    const a = await owner(w);
    const other = await coded(w, "X", a.id);
    const { data, units } = await pageOf(w, "BA", a.unit.id);
    expect(units.rows.map(({ id }) => id)).toEqual([a.unit.id]);
    expect(units.fullRecord.records).toEqual(recordsOf(data, new Date(), new Set([a.unit.id])));
    const said = JSON.stringify(units);
    expect(said).toContain(a.unit.id);
    for (const [what, hidden] of Object.entries({
      "the owner": a.id,
      "their number": a.phone,
      "their Zalo account": a.user,
      "a unit nobody named": other.id,
    }))
      expect(said, `${what} came with the page`).not.toContain(hidden);
  });
});
