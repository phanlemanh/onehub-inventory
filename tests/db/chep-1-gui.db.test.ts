// Row chep-1-o-gui-khach, AC-5 and AC-10 on this lane's Postgres: what the doors of the two sends say of a unit whose text left a field
// out, and what they do with a text from before. The doors are the real ones; the unit is changed behind them by the owner of the tables,
// as a person who edits it meanwhile, or a new release, would.
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { unitsMessage } from "@/modules/sharing";

import { dropWorld, type World } from "./bang-quyen-world";
import { sendDoors, WORDS } from "./gui-can-zalo-doors";
import { dropSendWorld, sendWorld, type SendWorld } from "./gui-can-zalo-world";
import { one, rows } from "./hop-thu-world";
import { PERSON } from "./khach-world";
import { doors, looked } from "./the-can-anh-cua-world";
import { cardTalk } from "./the-can-anh-world";

vi.mock("server-only", () => ({}));

const TYPED = "S1, chị Mẫu 0900 000 012";
const PHONE = 900_000_012;
const RAW = /Mẫu|0900|900[. ]?000[. ]?012/;
const sent = async (w: World) =>
  (
    await one<{ n: number }>(
      w,
      "select count(*)::int as n from conversation_entries where kind = 'out'",
    )
  ).n;

describe("many units to a buyer", () => {
  let w: SendWorld;
  let d: ReturnType<typeof sendDoors>;
  beforeAll(async () => {
    w = await sendWorld("chep_1");
    d = sendDoors(w);
  });
  afterAll(() => dropSendWorld(w));

  const two = () => [w.ready[0]!, w.ready[1]!];
  const building = (listing: string, name: string) =>
    rows(
      w,
      `update company_pending_units set building_text = $2
        where id = (select pending_unit_id from listing_pending_units where listing_id = $1 and open)`,
      [listing, name],
    );
  beforeEach(async () => {
    for (const id of two()) await building(id, "S1");
    await rows(
      w,
      "update messaging_tasks set state = 'done', ended_at = now() where state <> 'done'",
    );
  });

  /** Nothing went; the first unit comes back with its text of now and the name of the field, and nothing of the field itself. */
  async function refused(press: () => ReturnType<typeof d.press>) {
    const before = await sent(w);
    const { status, body } = await press();
    expect([status, body.why], "an old text was sent").toEqual([409, "units-moved"]);
    const now = body.units!.find(({ listingId }) => listingId === two()[0]);
    expect(now?.heldBack, "the answer does not name the field").toEqual(["building"]);
    expect(JSON.stringify(body), "the answer holds what stood in the field").not.toMatch(RAW);
    expect(now?.copyText).toBe((await d.shown(PERSON.K, two()))[0]);
    expect(await sent(w), "something was stored").toBe(before);
  }

  it("changed after the look: nothing goes, and the new text comes with the name of the field", async () => {
    const seen = await d.shown(PERSON.K, two());
    expect(seen[0]).toContain("S1");
    await building(two()[0]!, TYPED);
    await refused(() => d.press("K", w.conversations.M, two(), { seen }));
  });

  it("a page from before this row, which still shows the number: the same", async () => {
    const seen = await d.shown(PERSON.K, two());
    await building(two()[0]!, TYPED);
    const old = seen.map((text, n) => (n === 0 ? text.replace("S1", TYPED) : text));
    expect(old[0], "the scene: the old text holds no number").toMatch(RAW);
    await refused(() => d.press("K", w.conversations.M, two(), { seen: old }));
  });

  it("«Gửi lại» of a message from before this row: nothing goes", async () => {
    const seen = await d.shown(PERSON.K, two());
    const { body } = await d.press("K", w.conversations.M, two(), { seen });
    const entry = body.entryId!;
    const old = seen.map((text, n) => (n === 0 ? text.replace("S1", TYPED) : text));
    await rows(w, "update messaging_tasks set state = 'not-done', ended_at = now() where id = $1", [
      body.taskId,
    ]);
    await rows(
      w,
      "update conversation_entries set delivery = 'not-sent', text = $2 where id = $1",
      [entry, unitsMessage(WORDS, old)],
    );
    await rows(
      w,
      "update conversation_cards set text = $2 where entry_id = $1 and listing_id = $3",
      [entry, old[0], two()[0]],
    );
    await building(two()[0]!, TYPED);
    await refused(() => d.again("K", w.conversations.M, entry));
  });

  it("shown as it is now, it goes, and the stored message holds no number", async () => {
    await building(two()[0]!, TYPED);
    const { status, body } = await d.press("K", w.conversations.M, two());
    expect(status).toBe(200);
    const { text } = await one<{ text: string }>(
      w,
      "select text from conversation_entries where id = $1",
      [body.entryId],
    );
    expect(text, "the number went out").not.toMatch(RAW);
  });
});

describe("the card in a chat", () => {
  const worlds: World[] = [];
  afterEach(async () => {
    for (const w of worlds.splice(0)) await dropWorld(w);
  });
  const start = async (suffix: string) => {
    const made = await cardTalk(`chep_1_${suffix}`);
    worlds.push(made.w);
    const area = (value: number) =>
      made.w.db.owner.query(
        "update listings set living_area = $2, living_area_source = 'Typed' where id = $1",
        [made.listing, value],
      );
    return { ...made, area, d: doors(made.w, "LA") };
  };

  it("names the field and holds nothing of it; an old one is refused with the new one beside it", async () => {
    const { w, conversation, listing, area, d } = await start("the");
    await area(70);
    const card = await looked(d, conversation, listing);
    await area(PHONE);
    const { status, body } = await d.send(conversation, { card });
    expect([status, body.why], "an old card was sent").toEqual([409, "unit-changed"]);
    expect(body.card, "the answer does not name the field").toMatchObject({
      heldBack: ["livingArea"],
    });
    expect(await sent(w)).toBe(0);
    const now = await d.card(conversation, listing);
    expect(now.body).toEqual(body.card);
    expect(d.said(), "a door told what stood in the field").not.toMatch(RAW);
  });

  it("«Gửi lại» of a card from before this row: nothing goes", async () => {
    const { w, conversation, listing, area, d } = await start("lai");
    await area(70);
    const first = await d.send(conversation, { card: await looked(d, conversation, listing) });
    expect(first.status).toBe(200);
    await w.db.owner.query("update conversation_entries set delivery = 'not-sent' where id = $1", [
      first.body.id,
    ]);
    await area(PHONE);
    const next = await d.send(conversation, { text: "x", again: first.body.id });
    expect([next.status, next.body.why], "an old card was sent again").toEqual([409, "card-moved"]);
    expect(await sent(w)).toBe(1);
  });
});
