// @vitest-environment jsdom
// Row ZL-8 (gui-can-qua-zalo-cua-san, AC-6): the answer to a press was lost, the price of a unit changed since, and the page reads the new
// one. The same press again is still the first message, and the drawer says what became of that one. Both halves are the real ones: what
// the browser sends goes to the function behind the door, over a database that only remembers the message it stored.
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { DbClient, OpenedDoor } from "@/modules/identity/server";
import { sendUnits, type PressedUnits } from "@/modules/messaging/send-units";
import { InboxDrafts, useDrafts } from "@/modules/messaging/ui/inbox/drafts";
import { askFor } from "@/modules/messaging/ui/inbox/press";
import { doors, OFFER, view, type Answers } from "@/modules/messaging/ui/person/fixture";
import { ZaloPeople } from "@/modules/messaging/ui/person/people";
import { useUnitsLane } from "@/modules/messaging/ui/send/lane";
import { UnitPresses } from "@/modules/messaging/ui/send/presses";
import { messageDigest, unitsMessage, type PublicWords } from "@/modules/sharing";
import { SendDraftContext, type DraftUnit } from "@/modules/sharing/ui";

import { pressedAt, pressesKeepTime } from "./event-clock";
import { tabStorage } from "./support/tab-storage";
import { digestsMade } from "./support/gui-can-zalo-ma-bam";

pressesKeepTime();
vi.mock("server-only", () => ({}));
vi.mock("@/components/templates/notify", () => ({ notifyResult: vi.fn() }));

const SEND = "POST /conversations/talk-x/listings";
const SEND_Y = "POST /conversations/talk-y/listings";
const GO = "Gửi 1 căn cho [Tên] M";
const WORDS = "Em gửi anh/chị";
const NOTHING_WENT = "Chưa nhắn được cho khách này.";
const unit = (price: string): DraftUnit => ({
  id: "1",
  code: "S1.03-0703",
  copyText: `Căn hộ · Giá ${price}`,
});

type Message = {
  entryId: string;
  author: string;
  conversationId: string;
  text: string;
  listingIds: string[];
  /** The text each unit went with. */
  texts: string[];
};
let answers: Answers;
let door: ReturnType<typeof doors>;
let presses: UnitPresses;
/** The messages the server stored, by the id of their press. */
let stored: Map<string, Message>;

const client = {
  query: async (sql: string, values: unknown[] = []) => {
    const all = (rows: unknown[]) => ({ rows, rowCount: rows.length });
    if (sql.includes("pg_advisory_xact_lock")) return all([]);
    if (sql.includes("from company_members")) return all([{ name: "[Tên] K" }]);
    if (sql.includes("e.request_id = $1")) {
      const one = stored.get(String(values[0]));
      return all(one?.author === values[1] ? [one] : []);
    }
    // The buyer is theirs to write to in no other conversation.
    if (sql.includes("from conversations v join contacts c")) return all([]);
    if (sql.includes("messaging_place_task")) {
      const { requestId } = JSON.parse(String(values[0])) as { requestId: string };
      const one = stored.get(requestId);
      const answer =
        one?.author === asks ? { taskId: "t", entryId: one.entryId } : { why: "not-allowed" };
      return all([{ answer }]);
    }
    if (sql.includes("from conversation_cards where entry_id = $1")) {
      const one = [...stored.values()].find(({ entryId }) => entryId === values[0]);
      return all((one?.texts ?? []).map((text) => ({ text })));
    }
    throw new Error(`the server asks for something else: ${sql}`);
  },
} as unknown as DbClient;
/** Who asks the server now. */
let asks: string;
const server = (conversationId: string, body: PressedUnits, userId = "k") => {
  asks = userId;
  const who = { userId, companyId: "s" } as OpenedDoor["ctx"];
  return sendUnits(client, who, conversationId, body, {} as PublicWords);
};

/** The door of the real server for a press that is stored already; a press of its own is taken as another message. */
async function again(conversationId = "talk-x") {
  const body = door.calls.at(-1)!.body as unknown as PressedUnits;
  if (!stored.has(body.requestId)) return { httpStatus: 200, taskId: "t2", entryId: "e2" };
  const answer = await server(conversationId, body);
  if (typeof answer !== "object") return { httpStatus: 404 };
  return "refused" in answer
    ? { httpStatus: 409, error: "conflict", why: answer.refused }
    : { httpStatus: 200, ...answer };
}
/** The first press: the message is stored, and the answer never comes back. */
function storedAndLost() {
  const body = door.calls.at(-1)!.body as unknown as PressedUnits;
  const text = unitsMessage(body.words, [unit("3 tỷ").copyText]);
  stored.set(body.requestId, {
    ...{ entryId: "e", author: "k", conversationId: "talk-x", text },
    ...{ listingIds: [...body.listingIds], texts: [unit("3 tỷ").copyText] },
  });
  return "broken" as const;
}

beforeEach(() => {
  vi.useFakeTimers({
    toFake: [
      "setTimeout",
      "clearTimeout",
      "performance",
      "requestAnimationFrame",
      "cancelAnimationFrame",
    ],
  });
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
  Element.prototype.getAnimations ??= () => [];
  tabStorage();
  stored = new Map();
  presses = new UnitPresses("k");
  answers = {
    "GET /relations/m": {
      offer: OFFER,
      relation: { ...view({ relation: "friend" }), buyer: true },
    },
    [SEND]: storedAndLost,
    "GET /tasks/t": { state: "done" },
    "GET /tasks/t2": { state: "done" },
  };
  door = doors(answers);
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const pass = async (ms = 500) => {
  // The digest is made outside the clock of the test.
  for (let n = 0; n < 4; n += 1) {
    await act(async () => {
      await digestsMade();
      await vi.advanceTimersByTimeAsync(ms / 4);
    });
  }
};

function Page({ units }: { units: DraftUnit[] }) {
  const drafts = useDrafts();
  const [ask] = useState(() => askFor(drafts, () => {}));
  const lane = useUnitsLane({
    ask,
    presses,
    everybody: false,
    find: async () => ({ buyers: [{ contactId: "m", name: "[Tên] M", tails: ["021"] }] }),
    contacts: { add: async () => ({ kind: "refused" }) as never },
  });
  const [words, setWords] = useState(WORDS);
  return (
    <SendDraftContext
      value={{
        ...{ opening: 1, units, words, setWords, edited: words !== WORDS, wordsField: null },
        resetWords: () => setWords(WORDS),
        ...{ drop: () => {}, replaceText: () => {}, toCopy: () => {} },
      }}
    >
      {lane.body}
      <footer>{lane.foot}</footer>
    </SendDraftContext>
  );
}
const page = (price: string) => (
  <InboxDrafts owner="me">
    <ZaloPeople people={{ offer: OFFER, relations: {} }}>
      <Page units={[unit(price)]} />
    </ZaloPeople>
  </InboxDrafts>
);
const foot = () => document.querySelector("footer")!.textContent ?? "";

async function choose() {
  const input = screen.getByRole<HTMLInputElement>("combobox");
  fireEvent.mouseDown(input);
  fireEvent.click(input);
  await pass();
  fireEvent.click(screen.getByRole("option", { name: /\[Tên\] M ·/ }));
  // The button that came up is read before it is pressed.
  await pass(1_000);
}
async function press() {
  const button = screen.getByRole("button", { name: GO });
  const down = { bubbles: true, cancelable: true, detail: 1 };
  fireEvent(button, pressedAt(new MouseEvent("pointerdown", down), performance.now()));
  fireEvent(button, pressedAt(new MouseEvent("click", down), performance.now()));
  await pass(6_000);
}
/** How the page comes to show the price of now. */
const WAYS: [string, (price: string) => Promise<void>][] = [
  [
    "the page is loaded again",
    async (price) => {
      cleanup();
      presses = new UnitPresses("k");
      shown = render(page(price));
      await pass();
      await choose();
    },
  ],
  [
    "the page stays open and reads it",
    async (price) => {
      shown.rerender(page(price));
      await pass(1_000);
    },
  ],
];
let shown: ReturnType<typeof render>;

it.each(WAYS)(
  "the price is as it was, and %s: pressed again it is the first message, and it went",
  async (_, comesBack) => {
    shown = render(page("3 tỷ"));
    await pass();
    await choose();
    await press();
    expect(foot()).toContain("Chưa rõ đã gửi chưa.");
    answers[SEND] = again;
    await comesBack("3 tỷ");
    await press();
    expect(new Set(door.to(SEND).map(({ body }) => body!.requestId)).size).toBe(1);
    expect(foot()).toContain("Đã chuyển 1 căn cho [Tên] M.");
  },
);

it.each(WAYS)(
  "the price changed, and %s: pressed again, nobody is told that nothing went",
  async (_, comesBack) => {
    shown = render(page("3 tỷ"));
    await pass();
    await choose();
    await press();
    expect(stored.size, "the first message was not stored").toBe(1);
    answers[SEND] = again;
    await comesBack("4 tỷ");
    await press();
    expect(
      new Set(door.to(SEND).map(({ body }) => body!.requestId)).size,
      "not the same press",
    ).toBe(1);
    expect(foot(), "the message is stored, and the drawer says it did not go").not.toContain(
      NOTHING_WENT,
    );
  },
);

it.each(WAYS)(
  "the price changed, and %s: pressed again, what became of the first message is said (AC-6)",
  async (_, comesBack) => {
    shown = render(page("3 tỷ"));
    await pass();
    await choose();
    await press();
    answers[SEND] = again;
    await comesBack("4 tỷ");
    await press();
    expect(foot(), "what became of the first press is not said").toContain(
      "Đã chuyển 1 căn cho [Tên] M.",
    );
  },
);

it("the price changed and the first message did not go: that is said, and the next press is a message of its own with the new price", async () => {
  shown = render(page("3 tỷ"));
  await pass();
  await choose();
  await press();
  answers[SEND] = again;
  answers["GET /tasks/t"] = { state: "not-done", why: "refused" };
  await WAYS[0]![1]("4 tỷ");
  await press();
  expect(foot(), "what became of the first press is not said").toContain(
    "Chưa đi: Zalo từ chối tin này.",
  );
  await WAYS[0]![1]("4 tỷ");
  await press();
  // A lost answer is asked for again by itself, so the first press made more than one call.
  const calls = door.to(SEND).map(({ body }) => body!);
  const [first, second, third] = [calls[0], calls.at(-2), calls.at(-1)];
  expect(second!.requestId).toBe(first!.requestId);
  expect(third!.requestId, "a message sent on purpose was swallowed").not.toBe(first!.requestId);
  expect(third!.digest, "the new message is not the one shown").toBe(
    await messageDigest(unitsMessage(WORDS, [unit("4 tỷ").copyText])),
  );
  expect(foot()).toContain("Đã chuyển 1 căn cho [Tên] M.");
});

const friend = (conversationId: string) => ({
  offer: OFFER,
  relation: { ...view({ relation: "friend", conversationId }), buyer: true },
});
const UNCLEAR = "Chưa rõ tin đã đi chưa. Xem Zalo của sàn trên điện thoại trước khi gửi lại.";

it("the buyer has another conversation by then: the first message may have gone, and nobody is told that nothing went", async () => {
  shown = render(page("3 tỷ"));
  await pass();
  await choose();
  await press();
  expect(stored.size, "the first message was not stored").toBe(1);
  answers["GET /relations/m"] = friend("talk-y");
  answers[SEND_Y] = () => again("talk-y");
  await WAYS[0]![1]("3 tỷ");
  await press();
  const [first, second] = [door.to(SEND)[0]!.body!, door.to(SEND_Y).at(-1)!.body!];
  expect(second.requestId, "not the same press").toBe(first.requestId);
  expect(foot(), "a message is stored, and the drawer says it did not go").toBe(
    `${UNCLEAR}Mở cuộc trò chuyện`,
  );
});

it.each([
  ["at the first press", false],
  ["after an answer that was lost, with nothing stored", true],
])("refused %s: nothing went, and that is said", async (_, wasLost) => {
  if (wasLost) answers[SEND] = "broken";
  else answers[SEND] = { httpStatus: 409, error: "conflict", why: "expired" };
  shown = render(page("3 tỷ"));
  await pass();
  await choose();
  await press();
  if (wasLost) {
    answers[SEND] = { httpStatus: 409, error: "conflict", why: "expired" };
    await press();
  }
  expect(foot(), "a refusal is told as something nobody knows").toContain(NOTHING_WENT);
  expect(foot()).not.toContain(UNCLEAR);
});

// What the server takes for the same press, with a price that changed since: the buyer, the units in their order and the words.
describe("the id of a press that is stored", () => {
  const TEXTS = ["Căn hộ · Giá 3 tỷ", "Căn hộ · Giá 5 tỷ"];
  const NOW = ["Căn hộ · Giá 4 tỷ", "Căn hộ · Giá 5 tỷ"];
  const pressed = async (change: Partial<PressedUnits> = {}): Promise<PressedUnits> => {
    const words = change.words ?? WORDS;
    const digest = await messageDigest(unitsMessage(words, NOW));
    return { requestId: "r", listingIds: ["1", "2"], words, digest, ...change };
  };
  const FIRST = { taskId: "t", entryId: "e" };
  beforeEach(() => {
    stored.set("r", {
      ...{ entryId: "e", author: "k", conversationId: "talk-x", listingIds: ["1", "2"] },
      ...{ text: unitsMessage(WORDS, TEXTS), texts: TEXTS },
    });
  });

  it("with the same buyer, units and words is the first message", async () => {
    expect(await server("talk-x", await pressed())).toEqual(FIRST);
  });
  it("without words, and with blanks around them, too", async () => {
    stored.set("r", { ...stored.get("r")!, text: unitsMessage("", TEXTS) });
    expect(await server("talk-x", await pressed({ words: " \n" }))).toEqual(FIRST);
  });
  it.each<[string, string, Partial<PressedUnits>]>([
    ["another buyer, or the same one on another account", "talk-y", {}],
    ["the units in another order", "talk-x", { listingIds: ["2", "1"] }],
    ["one unit less", "talk-x", { listingIds: ["1"] }],
    ["other words", "talk-x", { words: "Chào chị" }],
    ["no words", "talk-x", { words: "" }],
  ])("with %s is refused", async (what, conversation, change) => {
    expect(await server(conversation, await pressed(change)), what).toEqual({
      refused: "another-press",
    });
  });
  it("from somebody else is nobody's: nothing of the first message is told", async () => {
    expect(await server("talk-x", await pressed(), "k2")).toBe("not-found");
  });
});
