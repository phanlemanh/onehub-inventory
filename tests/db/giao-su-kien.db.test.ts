// Row ZL-3 (hop-thu-giao-va-quyen, E7 and E13), migration 076: the database gives the answer of the pure rule in
// _acceptance/hop-thu-giao-va-quyen/rang/khoa/luat.mjs. The end of every story, every state the orders start from and every
// combination of the table that can be played is written straight into the tables, and each conversation in it is asked: on what
// ground it is open, why it is locked, which number to look up, whether a call may open it, and which numbers are sure.
// This is the first half of Step 4 of the plan, facts → answer. The second, event → facts, goes through the doors of 073.
import { afterAll, beforeAll, expect, it, vi } from "vitest";

// @ts-expect-error -- a plain .mjs file of an acceptance record, no type declarations
import * as table from "../../_acceptance/hop-thu-giao-va-quyen/rang/khoa/bang.mjs";
// @ts-expect-error -- a plain .mjs file of an acceptance record, no type declarations
import * as told from "../../_acceptance/hop-thu-giao-va-quyen/rang/khoa/ca.mjs";
// @ts-expect-error -- a plain .mjs file of an acceptance record, no type declarations
import * as orders from "../../_acceptance/hop-thu-giao-va-quyen/rang/khoa/duong.mjs";
// @ts-expect-error -- a plain .mjs file of an acceptance record, no type declarations
import * as life from "../../_acceptance/hop-thu-giao-va-quyen/rang/khoa/viec.mjs";
// @ts-expect-error -- a plain .mjs file of an acceptance record, no type declarations
import * as judge from "../../_acceptance/hop-thu-giao-va-quyen/rang/khoa/xet.mjs";

import { dropWorld, type World } from "./bang-quyen-world";
import { channel, inbox, one } from "./hop-thu-world";
import { apart, askFacts, type Answer, type Doors, type Facts, type Off } from "./khoa-chung";

vi.mock("server-only", () => ({}));

const STATES: [string, Facts][] = [
  ...(told.CASES as [string, Facts, unknown[], unknown][]).map(
    ([name, from, steps]) =>
      [name, (life.story as (from: Facts, ...steps: unknown[]) => Facts)(from, ...steps)] as [
        string,
        Facts,
      ],
  ),
  ...(Object.entries(orders.STARTS) as [string, Facts][]),
  ...(table.CELLS as Record<string, unknown>[]).flatMap((r) => {
    const s = (table.play as (r: unknown) => Facts | null)(r);
    return s ? [[Object.values(r).join(" · "), s] as [string, Facts]] : [];
  }),
];
/** The stories come first, then the states the orders start from; they are the ones asked with a clause left out. */
const STORIES = (told.CASES as unknown[]).length;

let w: World;
let channelId: string;
const answers = new Map<number, Map<string, Answer>>();
const doors: Doors = { twoReasons: [], asked: 0, unread: 0, pressed: [] };

function faults(states: [string, Facts][], off: Off = {}): string[] {
  return states.flatMap(([name, s], n) =>
    s.convs.flatMap((v) => {
      const got = answers.get(n)?.get(v.id);
      const diff = got ? apart(s, v, got, off) : ["not answered"];
      return diff.map((d) => `the database and the rule disagree: ${name}: ${v.id}: ${d}`);
    }),
  );
}

beforeAll(async () => {
  w = await inbox("su_kien");
  channelId = (await channel(w)).id;
}, 120_000);
afterAll(async () => {
  if (w) await dropWorld(w);
});

it("the functions that answer are there", async () => {
  const { missing } = await one<{ missing: string[] }>(
    w,
    `select array(select f from unnest(array['app.messaging_ground(uuid)', 'app.messaging_lock(uuid)',
                                            'app.messaging_sure_numbers(uuid)']) f
                   where to_regprocedure(f) is null) as missing`,
  );
  expect(missing).toEqual([]);
});

it("every played state gets the answer of the rule", { timeout: 900_000 }, async () => {
  // Counted, so that an emptied list is not read as a good one.
  expect(STATES).toHaveLength(172 + 13 + 3111);
  for (const [n, [, s]] of STATES.entries()) answers.set(n, await askFacts(w, channelId, s, doors));
  expect(faults(STATES).slice(0, 20)).toEqual([]);
});

it("the door of sending refuses exactly what the read door calls locked, for the same reason", () => {
  expect(answers.size, "nothing was asked").toBe(STATES.length);
  expect(doors.unread, "nothing was read").toBeLessThan(doors.asked / 10);
  expect(doors.twoReasons.slice(0, 20), "the two doors say two things").toEqual([]);
});

it("no call opens a conversation but the one to the number the dialog shows", () => {
  expect(answers.size, "nothing was asked").toBe(STATES.length);
  expect(doors.pressed.slice(0, 20), "unlocked without an old number").toEqual([]);
});

it.each(judge.CLAUSES as string[])("a database without the clause %s would be seen", (clause) => {
  expect(answers.size, "nothing was asked").toBe(STATES.length);
  expect(faults(STATES.slice(0, STORIES), { [clause]: true })).not.toEqual([]);
});
