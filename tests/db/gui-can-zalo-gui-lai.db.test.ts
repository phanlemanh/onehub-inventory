// Row ZL-8, AC-3 (eval E3): «Gửi lại» of a message with units. The units may be others by then, so it goes through the door that builds the
// text anew, and the door of plain words does not take it.
import { randomUUID } from "node:crypto";

import { afterAll, beforeAll, beforeEach, expect, it, vi } from "vitest";

import { sendDoors } from "./gui-can-zalo-doors";
import { dropSendWorld, sendWorld, type SendWorld } from "./gui-can-zalo-world";
import { ABLE, connect, disconnect, one, poll, rows } from "./hop-thu-world";
import { PERSON } from "./khach-world";

vi.mock("server-only", () => ({}));

let w: SendWorld;
let d: ReturnType<typeof sendDoors>;
beforeAll(async () => {
  w = await sendWorld("gui_lai");
  d = sendDoors(w);
});
afterAll(() => dropSendWorld(w));

const three = () => [w.ready[2]!, w.ready[0]!, w.ready[1]!];
const M = () => w.conversations.M;
const wentOut = async () =>
  Number(
    (await one<{ n: string }>(w, "select count(*) n from conversation_entries where kind = 'out'"))
      .n,
  );
const message = (id: string) =>
  one<{ text: string; delivery: string }>(
    w,
    "select text, delivery from conversation_entries where id = $1",
    [id],
  );
/** Three units pressed while the brokerage's account is not connected; connected again after `meanwhile`. */
async function lost(meanwhile: () => Promise<unknown> = async () => {}): Promise<string> {
  await disconnect(w);
  const { body } = await d.press("K", M(), three());
  expect(await message(body.entryId!)).toMatchObject({ delivery: "not-sent" });
  await meanwhile();
  await connect(w);
  await poll(w, ABLE);
  return body.entryId!;
}
const sold = (id: string) =>
  rows(
    w,
    "update listings set standard_status = 'Closed', close_price = 3000000000, close_date = current_date where id = $1",
    [id],
  );
beforeEach(async () => {
  await rows(
    w,
    "update listings set standard_status = 'Active', close_price = null, close_date = null where id = any($1::uuid[])",
    [three()],
  );
  await rows(
    w,
    "update messaging_tasks set state = 'done', ended_at = now() where state <> 'done'",
  );
});

it("three units, the connection lost, one of them sold, connected again: no door sends the old text", async () => {
  const entry = await lost(() => sold(three()[1]!));
  const { text } = await message(entry);
  const before = await wentOut();

  const plain = await d.write("K", M(), { text });
  expect([plain.status, plain.body.why], "a sold unit went as plain words").toEqual([
    409,
    "has-units",
  ]);
  const named = await d.write("K", M(), { text: "Chào anh/chị", again: entry });
  expect([named.status, named.body.why], "words went in the place of the units").toEqual([
    409,
    "has-units",
  ]);
  const { status, body } = await d.again("K", M(), entry);
  expect([status, body.why], "a sold unit was sent again").toEqual([409, "units-moved"]);
  expect(body.units, "another unit than the one that was sold is named").toEqual([
    { listingId: three()[1], gone: "not-active" },
  ]);
  expect(await wentOut(), "something was stored").toBe(before);
});

it("a price that reads otherwise: named with its text of now, and nothing goes", async () => {
  const id = three()[2]!;
  const { list_price } = await one<{ list_price: string }>(
    w,
    "select list_price from listings where id = $1",
    [id],
  );
  const entry = await lost(() =>
    rows(w, "update listings set list_price = 7400000000 where id = $1", [id]),
  );
  try {
    const { status, body } = await d.again("K", M(), entry);
    expect([status, body.why]).toEqual([409, "units-moved"]);
    const [now] = await d.shown(PERSON.K, [id]);
    expect(body.units).toEqual([{ listingId: id, copyText: now }]);
  } finally {
    await rows(w, "update listings set list_price = $2 where id = $1", [id, list_price]);
  }
});

it("the units are as they were: it goes, and the answer holds the line the inbox shows, with its units", async () => {
  const entry = await lost();
  const { text } = await message(entry);
  const { status, body } = await d.again("K", M(), entry);
  expect(status).toBe(200);
  const { entry: line } = body;
  expect(line).toMatchObject({ id: body.entryId, kind: "out", text, delivery: "sending" });
  const cards = line?.kind === "out" ? line.cards : undefined;
  expect(cards?.map((card) => card.listingId)).toEqual(three());
});

it("words of one's own go as before, also beside a message with units, and also when they were pressed twice", async () => {
  await lost();
  const requestId = randomUUID();
  const text = "Anh/chị xem giúp em mấy căn trên nhé";
  const first = await d.write("K", M(), { requestId, text });
  expect([first.status, first.body.why]).toEqual([200, undefined]);
  expect((await d.write("K", M(), { requestId, text })).body.id).toBe(first.body.id);
});
