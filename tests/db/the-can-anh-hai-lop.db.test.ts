// Row ZL-7: the harms themselves, whatever a door answers. Where two layers hold one of them, the red side of this record
// (_acceptance/the-can-va-anh-chu-gui/rang/pha-bang.mjs) takes one layer away and asks this file to stay green, then takes all of
// them away and asks for the words below.
import { randomUUID } from "node:crypto";

import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { postgresPhotoStore } from "@/modules/listings/photo-store";
import { readPhotoBytes, restorePhoto } from "@/modules/listings/photos-server";

import { dropWorld, joinB, type Person, type World } from "./bang-quyen-world";
import { as, eraseContact, one, poll, rows, type Company } from "./hop-thu-world";
import { change, doors, looked, photo } from "./the-can-anh-cua-world";
import { cardTalk } from "./the-can-anh-world";

const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
  vi.restoreAllMocks();
});
async function start(suffix: string) {
  const made = await cardTalk(`hai_lop_${suffix}`);
  worlds.push(made.w);
  vi.spyOn(console, "error").mockImplementation(() => {});
  return made;
}
/** What a press gave is not asked here, only what it left. */
const pressed = (...presses: Promise<unknown>[]) => Promise.allSettled(presses);
const inUse = (w: World, listing: string) =>
  rows<{ permission: string }>(
    w,
    "select permission from listing_photos where listing_id = $1 and source_key is not null and removed_at is null",
    [listing],
  );
type Out = { text: string; request: string };
const wentOut = (w: World) =>
  rows<Out>(
    w,
    "select text, request_id::text as request from conversation_entries where kind = 'out'",
  );

describe("the harm itself", () => {
  it("one photo of a message is once in a unit, pressed again and by two at once", async () => {
    const { w, listing } = await start("mot_anh");
    const line = await photo(w);
    const d = doors(w, "LA");
    await pressed(d.add(line, listing));
    expect(await inUse(w, listing), "the first press left nothing").toHaveLength(1);
    await pressed(d.add(line, listing));
    for (let n = 0; n < 10; n += 1) await pressed(d.add(line, listing), d.add(line, listing));
    expect(await inUse(w, listing), "duplicate photo").toHaveLength(1);
  });

  it("no photo of a message comes into the tab for customers, whatever the caller names", async () => {
    const { w, listing } = await start("ngan");
    const line = await photo(w);
    const d = doors(w, "LA");
    for (const name of ["tab", "permission"])
      await pressed(d.add(line, listing, { [name]: "Public" }));
    const open = (await inUse(w, listing)).filter(({ permission }) => permission === "Public");
    expect(open, "public photo from chat").toEqual([]);
    await pressed(d.add(line, listing));
    expect(await inUse(w, listing), "the photo never comes in").toHaveLength(1);
  });

  it("whoever may not read the conversation gets no byte of its photo", async () => {
    const { w } = await start("nguoi_la");
    await joinB(w, "LA");
    const line = await photo(w);
    expect((await doors(w, "LA").picture(line)).bytes, "nobody gets it").toBeGreaterThan(0);
    const strangers: [Person, Company][] = [
      ["X", "A"],
      ["BA", "A"],
      ["LA", "B"],
    ];
    const got: string[] = [];
    for (const [who, company] of strangers)
      if ((await doors(w, who, { company }).picture(line)).bytes > 0)
        got.push(`${who} in ${company}`);
    expect(got, "picture read by a stranger").toEqual([]);
  });

  it("a photo erased with the person is read by nobody, not even after an undo", async () => {
    const { w, owner, listing } = await start("da_xoa");
    const line = await photo(w);
    expect((await doors(w, "LA").add(line, listing)).status).toBe(200);
    const { id } = await one<{ id: string }>(
      w,
      "select id from listing_photos where source_key is not null",
    );
    const read = async (who: Person) => {
      const actor = {
        userId: w.id[who],
        scope: who === "TL" ? ("company" as const) : ("own" as const),
      };
      try {
        const { bytes } = await as(w, who, (c) =>
          readPhotoBytes(c, postgresPhotoStore(c), actor, id, "full"),
        );
        return bytes.length;
      } catch {
        return 0;
      }
    };
    expect(await read("LA"), "nobody gets it").toBeGreaterThan(0);
    await eraseContact(w, owner);
    const got: string[] = [];
    for (const who of ["LA", "TL"] as const) {
      const actor = {
        userId: w.id[who],
        scope: who === "TL" ? ("company" as const) : ("own" as const),
      };
      if ((await read(who)) > 0) got.push(`${who}, before an undo`);
      await pressed(as(w, who, (c) => restorePhoto(c, postgresPhotoStore(c), actor, id)));
      if ((await read(who)) > 0) got.push(`${who}, after an undo`);
    }
    expect(got, "erased photo still readable").toEqual([]);
  });

  it("one press is one message, sent again with the same id and twice at once", async () => {
    const { w, conversation, listing } = await start("mot_tin");
    const d = doors(w, "LA");
    const card = await looked(d, conversation, listing);
    const press = { requestId: randomUUID(), text: "chữ", card };
    await pressed(d.send(conversation, press));
    expect(await wentOut(w), "the first press left nothing").toHaveLength(1);
    await pressed(d.send(conversation, press));
    await pressed(d.send(conversation, press), d.send(conversation, press));
    expect(await wentOut(w), "sent twice").toHaveLength(1);
  });

  it("the card that goes is the card that was looked at, whenever the unit changed", async () => {
    const { w, conversation, listing } = await start("the_da_xem");
    const d = doors(w, "LA");
    const press = async (between?: () => Promise<unknown>) => {
      const { body } = await d.card(conversation, listing);
      const requestId = randomUUID();
      await between?.();
      const card = { listingId: listing, digest: body.digest };
      await pressed(d.send(conversation, { requestId, card }));
      return { requestId, looked: body.text };
    };
    const granted = async (requestId: string) => {
      const [task] = await rows<{ id: string }>(
        w,
        "select id from messaging_tasks where request_id = $1",
        [requestId],
      );
      if (!task) return [];
      return (await poll(w, { claims: [task.id] })).granted ?? [];
    };
    const unmoved = await press();
    expect(await granted(unmoved.requestId), "nothing ever goes").toHaveLength(1);

    const before = await press(() => change(w, listing, "list_price = 3100000000"));
    const went = (await wentOut(w)).filter(({ request }) => request === before.requestId);
    expect(
      went.filter(({ text }) => text !== before.looked),
      "sent a card nobody saw: changed before the press",
    ).toEqual([]);

    const after = await press();
    await change(w, listing, "list_price = 3200000000");
    expect(
      await granted(after.requestId),
      "sent a card nobody saw: changed after the press",
    ).toEqual([]);
  });
});
