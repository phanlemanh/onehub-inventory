// Row ZL-8a (ket-ban-va-nhan-tin-khach, E2), on the lane's Postgres: the 48 stories of a buyer in rang/khoa-khach.mjs, each with its
// answer written down. That file runs them through the pure rule of row ZL-3; here the database is asked, with the contacts of the
// story as buyers in the book. This row has no lock of its own, so a buyer gets the answer of the rule and of the door of sending.
import { afterAll, beforeAll, expect, it, vi } from "vitest";

// @ts-expect-error -- a plain .mjs file of an acceptance record, no type declarations
import * as life from "../../_acceptance/hop-thu-giao-va-quyen/rang/khoa/viec.mjs";
// @ts-expect-error -- a plain .mjs file of an acceptance record, no type declarations
import * as buyers from "../../_acceptance/ket-ban-va-nhan-tin-khach/rang/khoa-khach.mjs";

import { dropWorld, type World } from "./bang-quyen-world";
import { channel, inbox } from "./hop-thu-world";
import { apart, askFacts, type Conv, type Doors, type Facts } from "./khoa-chung";

vi.mock("server-only", () => ({}));

type Story = [name: string, steps: unknown[][], want: string, person?: string, zalo?: object];
const STORIES = buyers.CASES as Story[];
const play = life as {
  start: (zalo: object) => Facts;
  connected: (s: Facts) => Facts;
  story: (s: Facts, ...steps: unknown[][]) => Facts;
  convOf: (s: Facts, person: string) => Conv;
};

let w: World;
let channelId: string;
beforeAll(async () => {
  w = await inbox("khach_khoa");
  channelId = (await channel(w)).id;
}, 120_000);
afterAll(async () => {
  if (w) await dropWorld(w);
});

it(
  "each of the 48 stories of a buyer gets the answer that was written down",
  { timeout: 300_000 },
  async () => {
    expect(STORIES).toHaveLength(48);
    const doors: Doors = { twoReasons: [], asked: 0, unread: 0, pressed: [] };
    const wrong: string[] = [];
    let ofBuyers = 0;
    for (const [name, steps, want, person = "X", zalo = {}] of STORIES) {
      const s = play.story(
        play.connected(play.start({ ...(buyers.ZALO as object), ...zalo })),
        ...steps,
      );
      const owns = new Set(s.units.flatMap((u) => [u.at, u.side]));
      const typesOf = (contact: string) => ["Buyer", ...(owns.has(contact) ? ["Seller"] : [])];
      const got = await askFacts(w, channelId, s, doors, typesOf);
      const asked = play.convOf(s, person);
      const { ground, why, call } = got.get(asked.id)!;
      // The lock does not ask whether they ever wrote; the door of sending does, first, and `doors` holds it to that below.
      const answer = asked.startedAt === null ? "never-wrote" : (ground ?? why);
      if (answer !== want) wrong.push(`${name}: ${want} written, ${answer} given`);
      if (call) wrong.push(`${name}: a call opens it`);
      for (const v of s.convs)
        for (const diff of apart(s, v, got.get(v.id)!)) wrong.push(`${name}: ${v.id}: ${diff}`);
      if (asked.contact && !owns.has(asked.contact)) ofBuyers += 1;
    }
    expect(wrong, "a buyer is locked or opened by another rule").toEqual([]);
    expect(doors.twoReasons, "the two doors say two things").toEqual([]);
    expect(doors.pressed, "opened by a number the dialog does not show").toEqual([]);
    expect(ofBuyers, "conversations of somebody who never owned a unit").toBeGreaterThan(30);
  },
);
