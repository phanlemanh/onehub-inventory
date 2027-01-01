// Row ZL-8a (ket-ban-va-nhan-tin-khach, evals E1 and E8), migrations 083 and 084 on this lane's Postgres: what each person may do
// with a buyer, asked at the doors of the product. The same table asked of the database: khach-quyen.db.test.ts.
//   «bay nguoi o cua» — seven people, five contacts, six actions.
//   «khong lot chu» — every answer K can get, searched for what K may not know.
import { randomUUID } from "node:crypto";

import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { dropWorld, type World } from "./bang-quyen-world";
import { ABLE, GREETING, poll, rows } from "./hop-thu-world";
import {
  DOINGS,
  GIVEN_TO_F,
  LINES,
  may,
  MAY_OF,
  READERS,
  type Doing,
  type Reader,
} from "./khach-bang";
import { doors } from "./khach-doors";
import { buyerWorld, nameOf, PERSON, wordsOf, type BuyerWorld } from "./khach-world";

const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});
type Of = (typeof MAY_OF)[number];
type Talk = keyof BuyerWorld["conversations"];

/** The world of the contract: everybody wrote, the channel is open, and F was given what the contract says. */
async function make(suffix: string): Promise<BuyerWorld> {
  const w = await buyerWorld(`viec_${suffix}`);
  worlds.push(w);
  await rows(
    w,
    `update conversations v set last_in_seq = (select max(e.seq) from conversation_entries e
                                                where e.conversation_id = v.id and e.kind = 'in') where v.company_id = $1`,
    [w.A],
  );
  await rows(
    w,
    `update conversations set assigned_to = $2, assigned_by = $3, assigned_at = now(), assignment = gen_random_uuid()
      where id = any ($1)`,
    [GIVEN_TO_F.map((of) => w.conversations[of as Talk]), w.id[PERSON.F], w.id.TL],
  );
  await poll(w, ABLE);
  return w;
}

/** Refused because of who asks: 403, or the 404 of a conversation that is not there for them. Any other answer is of the state. */
const REFUSED = new Set([403, 404]);
const SEEN = Number.MAX_SAFE_INTEGER;
const press = (w: BuyerWorld, who: Reader | "KB") => {
  const door = doors(w);
  const DO: Record<Doing, (of: Of) => Promise<{ status: number }>> = {
    find: (of) => door.look(who, w.contacts[of]),
    invite: (of) => door.invite(who, w.conversations[of], GREETING),
    read: (of) => door.read(who, w.conversations[of]),
    send: (of) => door.send(who, w.conversations[of], "Chào"),
    note: (of) => door.note(who, w.conversations[of], "[ghi chú]"),
    done: (of) => door.mark(who, w.conversations[of], "done", SEEN),
  };
  return DO;
};
async function able(w: BuyerWorld, who: Reader | "KB"): Promise<string[]> {
  const DO = press(w, who);
  const done: string[] = [];
  for (const of of MAY_OF)
    for (const doing of DOINGS) {
      const { status } = await DO[doing](of);
      expect(status, `${who}: ${doing} ${of} broke`).toBeLessThan(500);
      if (!REFUSED.has(status)) done.push(`${doing} ${of}`);
    }
  return done.sort();
}

describe("bay nguoi o cua", () => {
  it("each may do what the table says, and nothing else", { timeout: 120_000 }, async () => {
    const w = await make("bang");
    for (const who of READERS) {
      const want = MAY_OF.flatMap((of) =>
        DOINGS.filter((doing) => may(of, who, doing)).map((doing) => `${doing} ${of}`),
      );
      expect(await able(w, who), `what ${who} may do at the door`).toEqual(want.sort());
    }
    // Of another brokerage: nothing is done, and every answer is the one an id of nothing gets, so not even «it is there» is said.
    const [door, nobody] = [doors(w), randomUUID()];
    const said = async (contact: string, talk: string) => [
      await door.look("KB", contact),
      await door.invite("KB", talk, GREETING),
      await door.read("KB", talk),
      await door.send("KB", talk, "Chào"),
      await door.note("KB", talk, "[ghi chú]"),
      await door.mark("KB", talk, "done", SEEN),
    ];
    const nothing = await said(nobody, nobody);
    expect(nothing.every(({ status }) => status >= 400)).toBe(true);
    for (const of of MAY_OF)
      expect(
        await said(w.contacts[of], w.conversations[of]),
        `a buyer's agent of another brokerage, of ${of}`,
      ).toEqual(nothing);
  });
});

describe("khong lot chu", () => {
  it("every answer K gets holds no word, name, unit or person K may not know of", async () => {
    const w = await make("lot");
    const door = doors(w);
    const talks = Object.keys(w.conversations) as Talk[];
    const list = await door.list("K");
    const answers = [
      list,
      ...(await Promise.all(talks.map((of) => door.read("K", w.conversations[of])))),
      ...(await Promise.all(Object.values(w.contacts).map((id) => door.relation("K", id)))),
    ];
    const all = JSON.stringify(answers);
    const hidden = LINES.filter((line) => line.of !== "N" && !line.readers.includes("K"));
    expect(hidden.length).toBeGreaterThan(30);
    for (const line of hidden)
      expect(all, `K is sent ${wordsOf(line)}`).not.toContain(wordsOf(line));
    for (const [unit, id] of Object.entries(w.units))
      expect(all, `K is sent the unit of ${unit}`).not.toContain(id);
    for (const of of ["Q", "A", "A2", "R", "G"] as const) {
      expect(all, `K is sent the contact ${of}`).not.toContain(w.contacts[of]);
      expect(all, `K is sent the name of ${of}`).not.toContain(`"${nameOf(of)}"`);
    }
    for (const of of talks.filter((t) => t !== "M" && t !== "U"))
      expect(all, `K is sent the conversation of ${of}`).not.toContain(w.conversations[of]);
    expect(list.owners.length, "K may look nobody up").toBeGreaterThan(0);
    for (const { units } of list.owners) expect(units, "a unit beside a buyer").toEqual([]);
  });
});
