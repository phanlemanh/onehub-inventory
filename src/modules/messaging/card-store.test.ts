// The send of a message with the card of a unit (row ZL-7, eval E3): what is asked, in which order, and what a refusal brings
// back. The rules themselves stand in the database and are measured there: tests/db/the-can-anh-cua.db.test.ts.
import { beforeEach, describe, expect, it, vi } from "vitest";

const deep = vi.hoisted(() => ({
  readAsShown: vi.fn(),
  readUnitsById: vi.fn(),
  unitCard: vi.fn(),
  placeMessage: vi.fn(),
  readEntry: vi.fn(),
  sendMessage: vi.fn(),
}));
vi.mock("server-only", () => ({}));
vi.mock("@/modules/listings/server", () => ({
  readAsShown: deep.readAsShown,
  readUnitsById: deep.readUnitsById,
}));
vi.mock("@/modules/sharing/server", () => ({ unitCard: deep.unitCard }));
vi.mock("./conversation-store", () => ({
  placeMessage: deep.placeMessage,
  readEntry: deep.readEntry,
  sendMessage: deep.sendMessage,
}));

import type { DbClient } from "@/modules/identity/server";
import type { PublicWords } from "@/modules/sharing";

import { readCard, sendPressed } from "./card-store";

const WHO = { userId: "d", companyId: "a" };
const WORDS = {} as PublicWords;
const CARD = { text: "S1\nGiá 3 tỷ", digest: "x1" };
const PRESS = { requestId: "r1", text: "Chào anh", card: { listingId: "l1", digest: "x1" } };
const LINE = { id: "e1", kind: "out", text: "…" };
const SHOWN = { listingId: "l1", code: "S1-01", ...CARD };

/** What the database answers, and every step in the order it was taken. */
let steps: string[] = [];
let answers: { talk: object[]; card: object[]; why: (string | null)[] };
const client = {
  query: async (sql: string, values: unknown[] = []) => {
    const say = (step: string, rows: object[] = []) => (steps.push(step), { rows, rowCount: 1 });
    if (sql.includes("pg_advisory_xact_lock")) return say(`lock ${values[0]}`);
    if (sql.includes("from conversation_cards")) return say("the card of a line", answers.card);
    if (sql.includes("unit_card_mark")) return say("mark", [{ mark: "m1" }]);
    if (sql.includes("unit_card_refusal")) return say("rule", [{ why: answers.why.shift() }]);
    if (sql.includes("insert into conversation_cards"))
      return say(`write ${JSON.stringify(values)}`);
    if (sql.includes("from conversations")) return say("talk", answers.talk);
    throw new Error(sql);
  },
} as unknown as DbClient;
const send = (press: Parameters<typeof sendPressed>[3]) =>
  sendPressed(client, WHO, "c1", press, WORDS);

beforeEach(() => {
  vi.resetAllMocks();
  steps = [];
  answers = { talk: [{ contactId: "o1" }], card: [], why: [null, null] };
  deep.readAsShown.mockResolvedValue(new Map([["l1", { listing: {}, code: "01" }]]));
  deep.readUnitsById.mockResolvedValue([{ listingId: "l1", unitCode: "S1-01" }]);
  deep.unitCard.mockReturnValue(CARD);
  deep.readEntry.mockResolvedValue(null);
  deep.placeMessage.mockImplementation(async (_client: unknown, _talk: string, sent: object) => {
    steps.push(`place ${JSON.stringify(sent)}`);
    return { entry: LINE, taskId: "t1" };
  });
});

it("goes as one message: the words, the card, and the unit written beside it", async () => {
  expect(await send(PRESS)).toEqual({ ...LINE, card: { listingId: "l1", code: "S1-01" } });
  const text = `Chào anh\n\n${CARD.text}`;
  expect(steps).toEqual([
    "lock r1",
    "talk",
    "mark",
    "rule",
    "rule",
    `place ${JSON.stringify({ requestId: "r1", text })}`,
    `write ${JSON.stringify(["a", "e1", "l1", CARD.text, "m1"])}`,
  ]);
});

it("the card alone is a message", async () => {
  await send({ ...PRESS, text: " " });
  expect(deep.placeMessage.mock.calls[0]![2]).toEqual({ requestId: "r1", text: CARD.text });
});

it("a press that is stored already is answered with its message, whatever became of the unit", async () => {
  deep.readEntry.mockResolvedValue(LINE);
  answers.why = ["unit-not-active"];
  expect(await send(PRESS)).toBe(LINE);
  expect(steps).toEqual(["lock r1"]);
});

it("another text than the one looked at: nothing goes, and the card of now comes back", async () => {
  expect(await send({ ...PRESS, card: { listingId: "l1", digest: "old" } })).toEqual({
    refused: "unit-changed",
    card: SHOWN,
  });
  expect(deep.placeMessage).not.toHaveBeenCalled();
});

it("changed between the look and the press: the same, by the database's word", async () => {
  answers.why = [null, "unit-changed", null];
  expect(await send(PRESS), "changed after its text was built").toEqual({
    refused: "unit-changed",
    card: SHOWN,
  });
  expect(deep.placeMessage).not.toHaveBeenCalled();
});

it.each(["unit-not-active", "unit-not-ready", "unit-not-kept", "unit-not-theirs"])(
  "%s: nothing goes, at the first look or at the last",
  async (why) => {
    answers.why = [why];
    expect(await send(PRESS)).toEqual({ refused: why });
    answers.why = [null, why];
    expect(await send(PRESS)).toEqual({ refused: why });
    expect(deep.placeMessage).not.toHaveBeenCalled();
  },
);

it("a unit that the reading of the inventory does not give is not kept; one it calls not ready is not ready", async () => {
  deep.unitCard.mockReturnValue({ why: "not-ready" });
  expect(await send(PRESS)).toEqual({ refused: "unit-not-ready" });
  deep.readAsShown.mockResolvedValue(new Map());
  answers.why = [null];
  expect(await send(PRESS)).toEqual({ refused: "unit-not-kept" });
});

it("words and card together over the limit: refused, nothing placed", async () => {
  expect(await send({ ...PRESS, text: "a".repeat(1_999) })).toBe("bad-request");
  expect(deep.placeMessage).not.toHaveBeenCalled();
});

it("what the conversation refuses is passed on, and no unit is written", async () => {
  for (const said of ["forbidden", "conflict", { refused: "locked" }]) {
    steps = [];
    answers.why = [null, null];
    deep.placeMessage.mockResolvedValue(said);
    expect(await send(PRESS)).toEqual(said);
    expect(steps.filter((step) => step.startsWith("write"))).toEqual([]);
  }
});

it("a conversation that cannot be read any more: only whether the press was stored is asked", async () => {
  answers.talk = [];
  deep.placeMessage.mockResolvedValue("forbidden");
  expect(await send(PRESS)).toBe("forbidden");
  expect(deep.placeMessage.mock.calls[0]![1]).toBeNull();
  deep.placeMessage.mockResolvedValue({ entry: null, taskId: "t1" });
  expect(await send(PRESS)).toBe("conflict");
});

it("a message without a card goes the way it always went", async () => {
  deep.sendMessage.mockResolvedValue(LINE);
  const plain = { requestId: "r1", text: "Chào" };
  expect(await send(plain)).toBe(LINE);
  expect(await send({ ...plain, again: "e0" })).toBe(LINE);
  expect(deep.sendMessage.mock.calls.map((call) => call[2])).toEqual([
    plain,
    { ...plain, again: "e0" },
  ]);
  expect(steps).toEqual(["the card of a line"]);
});

describe("«Gửi lại»", () => {
  const STORED = { listingId: "l1", card: CARD.text, text: `Chào anh\n\n${CARD.text}` };
  const AGAIN = { requestId: "r2", text: "chữ của trình duyệt", again: "e0" };

  it("sent again with the unit as it was: the stored text goes, never the browser's", async () => {
    answers.card = [STORED];
    expect(await send(AGAIN)).toEqual({ ...LINE, card: { listingId: "l1", code: "S1-01" } });
    expect(deep.placeMessage.mock.calls[0]![2]).toEqual({
      requestId: "r2",
      text: STORED.text,
      again: "e0",
    });
  });

  it("sent again when the card reads otherwise, or may not go: one sentence, and no new card", async () => {
    answers.card = [{ ...STORED, card: "Giá 2 tỷ" }];
    expect(await send(AGAIN)).toEqual({ refused: "card-moved" });
    answers.card = [STORED];
    for (const why of [["unit-not-active"], [null, "unit-changed"]]) {
      answers.why = why;
      expect(await send(AGAIN)).toEqual({ refused: "card-moved" });
    }
    expect(deep.placeMessage).not.toHaveBeenCalled();
  });

  it("sent again, the answer lost, then the unit changed: the stored message", async () => {
    answers.card = [STORED];
    answers.why = ["unit-not-active"];
    deep.readEntry.mockResolvedValue(LINE);
    expect(await send(AGAIN)).toBe(LINE);
  });
});

it("the card to look at: the text of now, without the mark; or why there is none", async () => {
  const read = () => readCard(client, WHO, "c1", "l1", WORDS);
  expect(await read()).toEqual(SHOWN);
  answers.why = ["unit-not-theirs"];
  expect(await read()).toEqual({ refused: "unit-not-theirs" });
  answers.talk = [];
  expect(await read()).toBe("not-found");
});
