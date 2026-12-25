// Row ZL-3 (hop-thu-giao-va-quyen, E7), migration 076: every pair of events from every state the orders start from, asked of the database
// as giao-su-kien.db.test.ts asks the stories. Two orders that leave the same facts in the same sequence are asked once.
import { afterAll, beforeAll, expect, it, vi } from "vitest";

// @ts-expect-error -- a plain .mjs file of an acceptance record, no type declarations
import * as orders from "../../_acceptance/hop-thu-giao-va-quyen/rang/khoa/duong.mjs";
// @ts-expect-error -- a plain .mjs file of an acceptance record, no type declarations
import * as life from "../../_acceptance/hop-thu-giao-va-quyen/rang/khoa/viec.mjs";

import { dropWorld, type World } from "./bang-quyen-world";
import { channel, inbox } from "./hop-thu-world";
import { apart, askFacts, type Doors, type Facts } from "./khoa-chung";

vi.mock("server-only", () => ({}));

const step = life.step as (s: Facts, event: unknown[]) => Facts | null;
const MENU = orders.MENU as unknown[][];
const HOURS = new Set([
  "at",
  "goneAt",
  "startedAt",
  "changedAt",
  "leftMergeAt",
  "firstAt",
  "lastAt",
  "connectedAt",
  "since",
  "closedAt",
]);

/** The facts with each hour as its place among the others: only which came first ever counts. */
function inOrder(s: Facts): string {
  const {
    contacts,
    numbers,
    merges,
    removed,
    units,
    convs,
    found,
    calls,
    account,
    connectedAt,
    changedAt,
  } = s;
  const all = {
    contacts,
    numbers,
    merges,
    removed,
    units,
    convs,
    found,
    calls,
    account,
    connectedAt,
    changedAt,
  };
  const hours = new Set<number>();
  JSON.stringify(all, (key, value: unknown) => {
    if (HOURS.has(key) && typeof value === "number") hours.add(value);
    return value;
  });
  const place = [...hours].sort((a, b) => a - b);
  return JSON.stringify(all, (key, value: unknown) =>
    HOURS.has(key) && typeof value === "number" ? place.indexOf(value) : value,
  );
}

const PAIRS = new Map<string, [string, Facts]>();
for (const [from, s] of Object.entries(orders.STARTS as Record<string, Facts>))
  for (const first of MENU) {
    const once = step(s, first);
    if (!once) continue;
    for (const second of MENU) {
      const twice = step(once, second);
      if (!twice) continue;
      const key = inOrder(twice);
      if (!PAIRS.has(key))
        PAIRS.set(key, [`${from} > ${first.join(" ")} > ${second.join(" ")}`, twice]);
    }
  }

let w: World;
let channelId: string;
beforeAll(async () => {
  w = await inbox("cap_viec");
  channelId = (await channel(w)).id;
}, 120_000);
afterAll(async () => {
  if (w) await dropWorld(w);
});

it(
  "every pair of events gets the answer of the rule, at both doors",
  { timeout: 900_000 },
  async () => {
    // Counted, so that an emptied list is not read as a good one.
    expect(PAIRS.size).toBe(3777);
    const doors: Doors = { twoReasons: [], asked: 0, unread: 0, pressed: [] };
    const wrong: string[] = [];
    for (const [name, s] of PAIRS.values()) {
      const got = await askFacts(w, channelId, s, doors);
      for (const v of s.convs)
        for (const diff of got.has(v.id) ? apart(s, v, got.get(v.id)!) : ["not answered"])
          wrong.push(`the database and the rule disagree: ${name}: ${v.id}: ${diff}`);
    }
    expect(wrong.slice(0, 20)).toEqual([]);
    expect(doors.twoReasons.slice(0, 20), "the two doors say two things").toEqual([]);
    expect(doors.pressed.slice(0, 20), "unlocked without an old number").toEqual([]);
    expect(doors.unread, "nothing was read").toBeLessThan(doors.asked / 10);
  },
);
