// Row ZL-8 (gui-can-qua-zalo-cua-san, evals E2, E6 and E8), migration 086: the units of one message to a buyer. How many, in which
// order and of whom is held by the database, whatever the door asks of it; the door is gui-can-zalo-cua.db.test.ts.
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import type { Person } from "./bang-quyen-world";
import { as, disown, one, own, rows } from "./hop-thu-world";
import { LINES, type Reader } from "./khach-bang";
import { PERSON } from "./khach-world";
import {
  cardsOf,
  dropSendWorld,
  sendWorld,
  store,
  stored,
  writeCards,
  type Card,
  type SendWorld,
} from "./gui-can-zalo-world";

vi.mock("server-only", () => ({}));

let w: SendWorld;
beforeAll(async () => {
  w = await sendWorld("luu");
});
afterAll(() => dropSendWorld(w));

/** Row level security said no: it names the table and no reason. */
const NOT_YOURS = {
  refused: "42501",
  by: 'new row violates row-level security policy "conversation_cards_insert_by_permission" for table "conversation_cards"',
};
const linesOf = async () =>
  Number((await one<{ n: string }>(w, "select count(*) n from conversation_cards")).n);

describe("the units of one message", () => {
  it("up to ten, each under its number, in the order they were ticked", async () => {
    const [a, b, c] = w.ready;
    for (const units of [[a!], [c!, a!, b!], w.ready.slice(0, 10)]) {
      const done = await store(w, "K", w.conversations.M, cardsOf(units));
      expect(done, `${units.length} units were refused`).toEqual({ entry: expect.any(String) });
      if ("entry" in done)
        expect((await stored(w, done.entry)).map((r) => r.listing_id)).toEqual(units);
    }
  });

  const at = (...positions: number[]): Card[] =>
    positions.map((position, i) => ({ listing: w.ready[i]!, position }));
  it.each<[string, () => Card[], string]>([
    ["eleven", () => cardsOf(w.ready.slice(0, 11)), "conversation_cards_one"],
    ["a number nought", () => at(0, 1), "conversation_cards_one"],
    ["a gap", () => at(1, 3), "conversation_cards_in_order"],
    ["none under the first number", () => at(2, 3), "conversation_cards_in_order"],
    ["two under one number", () => at(1, 1), "conversation_cards_pkey"],
    [
      "one unit twice",
      () => [1, 2].map((position) => ({ listing: w.ready[0]!, position })),
      "conversation_cards_once",
    ],
    [
      "a second one that is not for a buyer",
      () => at(1, 2).map((c) => ({ ...c, forBuyer: false })),
      "conversation_cards_one",
    ],
    [
      "one for a buyer beside one for an owner",
      () => at(1, 2).map((c) => ({ ...c, forBuyer: c.position === 2 })),
      "conversation_cards_in_order",
    ],
  ])("%s: the whole message is refused, by its own rule", async (name, cards, rule) => {
    const before = await linesOf();
    // By the owner of the tables, whom no rule of the rows stops: what refuses is the rule of the message.
    expect(
      await store(w, "K", w.conversations.M, cards(), { as: "owner" }),
      `it took ${name}`,
    ).toMatchObject({
      by: rule,
    });
    expect(await linesOf()).toBe(before);
  });

  it("2.001 characters written straight into the table: refused by its own rule; 2.000 are stored", async () => {
    const write = (length: number) =>
      store(w, "K", w.conversations.M, cardsOf(w.ready.slice(0, 1)), {
        ...{ as: "owner", text: "a".repeat(length) },
      });
    const before = await linesOf();
    expect(await write(2_001), "the database took a message too long to go").toEqual({
      refused: "23514",
      by: "conversation_entries_text",
    });
    expect(await linesOf()).toBe(before);
    expect(await write(2_000)).toEqual({ entry: expect.any(String) });
  });
});

describe("who may store them", () => {
  const TABLE: Record<"M" | "Q", Record<Reader, boolean>> = {
    M: { K: true, K2: false, D: false, H: false, F: false, T: true, CA: false },
    Q: { K: false, K2: true, D: false, H: false, F: false, T: true, CA: false },
  };
  it.each(
    Object.entries(TABLE).flatMap(([of, by]) =>
      Object.entries(by).map(([who, may]) => [who, of, may] as [Reader, "M" | "Q", boolean]),
    ),
  )("%s, to the buyer %s: %s", async (who, of, may) => {
    const done = await store(w, who, w.conversations[of], cardsOf(w.ready.slice(0, 2)));
    expect(done, `${who} to ${of}`).toEqual(may ? { entry: expect.any(String) } : NOT_YOURS);
  });

  it("not to somebody who only sells, whoever looks after them", async () => {
    for (const who of ["K", "D", "T"] as const)
      expect(await store(w, who, w.conversations.A, cardsOf([w.ready[0]!])), who).toEqual(
        NOT_YOURS,
      );
  });

  it("a buyer who owns a unit now: no more from their agent, still from the team lead", async () => {
    const units = cardsOf([w.ready[0]!]);
    await own(w, w.contacts.M, w.units.P);
    try {
      expect(await store(w, "K", w.conversations.M, units)).toEqual(NOT_YOURS);
      expect(await store(w, "T", w.conversations.M, units)).toEqual({ entry: expect.any(String) });
    } finally {
      await disown(w, w.contacts.M);
    }
    expect(await store(w, "K", w.conversations.M, units)).toEqual({ entry: expect.any(String) });
  });

  it("reading the line is not enough: H keeps the unit of a buyer whom K looks after", async () => {
    const units = cardsOf([w.ready[0]!]);
    expect(await store(w, "H", w.conversations.V, units), "H to V").toEqual(NOT_YOURS);
    // What H may not do is send units to them: the line itself is theirs to read.
    const line =
      "select from conversation_entries where conversation_id = $1 and author_user_id = $2";
    const done = await store(w, "H", w.conversations.V, [], {});
    expect(done).toEqual({ entry: expect.any(String) });
    const { rowCount } = await as(w, PERSON.H, (c) =>
      c.query(line, [w.conversations.V, w.id[PERSON.H]]),
    );
    expect(rowCount, "H does not read their own line, so nothing was measured").toBeGreaterThan(0);
  });

  it("not under a line of somebody else, nor under one of before", async () => {
    const units = cardsOf([w.ready[0]!]);
    expect(
      await store(w, "T", w.conversations.M, units, { author: "K" }),
      "under another's line",
    ).toEqual(NOT_YOURS);
    expect(
      await store(w, "K", w.conversations.M, units, { earlier: true }),
      "under an old line",
    ).toEqual(NOT_YOURS);
  });

  it("a unit of another brokerage is like none at all, and stores nothing", async () => {
    const before = await linesOf();
    for (const listing of [w.theirs, crypto.randomUUID()])
      expect(
        await store(w, "K", w.conversations.M, cardsOf([w.ready[0]!, listing])),
        "the two answers differ",
      ).toEqual(NOT_YOURS);
    expect(await linesOf()).toBe(before);
  });

  it("from the other brokerage, by somebody who sends buyers units there", async () => {
    const done = await store(w, "K", w.conversations.M, cardsOf([w.ready[0]!]));
    const entry = "entry" in done ? done.entry : "";
    const said = await as(
      w,
      "KB" as Person,
      (c) => writeCards(c, w.B, entry, cardsOf([w.theirs])),
      "B",
    ).then(
      () => "stored",
      (error: { code?: string }) => error.code,
    );
    expect(said).toBe("42501");
    expect(await stored(w, entry)).toHaveLength(1);
  });
});

describe("once they are stored", () => {
  it("nobody of the brokerage changes one or takes one away", async () => {
    const done = await store(w, "K", w.conversations.M, cardsOf(w.ready.slice(0, 3)));
    const entry = "entry" in done ? done.entry : "";
    for (const who of ["K", "D", "T", "CA"] as const)
      for (const sql of [
        "update conversation_cards set position = position + 1 where entry_id = $1",
        "update conversation_cards set moved = 'unit-changed' where entry_id = $1",
        "delete from conversation_cards where entry_id = $1",
      ])
        await expect(
          as(w, PERSON[who], (c) => c.query(sql, [entry])),
          `${who}: ${sql}`,
        ).rejects.toMatchObject({ code: "42501" });
    expect(await stored(w, entry)).toHaveLength(3);
  });

  it("whoever reads the message reads its units, and nobody else", async () => {
    // From the table of row ZL-8a: who reads a line that K sent the buyer M.
    const READ_M = LINES.find((l) => l.of === "M" && l.kind === "out" && l.by === "K")!.readers;
    expect(READ_M).toEqual(["K", "T", "CA"]);
    const done = await store(w, "K", w.conversations.M, cardsOf(w.ready.slice(0, 3)));
    const entry = "entry" in done ? done.entry : "";
    for (const who of ["K", "K2", "D", "H", "F", "T", "CA"] as const) {
      const seen = await as(w, PERSON[who], async (c) => [
        (await c.query("select from conversation_entries where id = $1", [entry])).rowCount,
        (await c.query("select from conversation_cards where entry_id = $1", [entry])).rowCount,
      ]);
      expect(seen, who).toEqual(READ_M.includes(who) ? [1, 3] : [0, 0]);
    }
  });

  it("they go with their message", async () => {
    const done = await store(w, "K", w.conversations.M, cardsOf(w.ready.slice(0, 2)));
    const entry = "entry" in done ? done.entry : "";
    await rows(w, "delete from conversation_entries where id = $1", [entry]);
    expect(await stored(w, entry)).toEqual([]);
  });
});
