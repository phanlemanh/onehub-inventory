// @vitest-environment jsdom
// Row ZL-7: a message that carried the card of a unit was pressed and its answer was lost. Whatever then empties the box, the same
// press stays the same message until it is known what became of it, and the person can read that nobody knows. One case for every
// way the box is emptied, for a card alone and for words with a card; what the table does not have stands at its end.
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { LABELS } from "@/generated/labels";

import type { ConversationView, EntryView, InboxView } from "../../conversation";
import { CARD_WORDS } from "./card-copy";
import { INBOX_COPY } from "./copy";
import { InboxDrafts } from "./drafts";
import { InboxScreen } from "./inbox-screen";

const { address } = vi.hoisted(() => ({
  address: { path: "/inbox/a", listeners: new Set<() => void>() },
}));
vi.mock("next/navigation", async () => {
  const { useSyncExternalStore } = await import("react");
  const url = () => new URL(address.path, "http://localhost");
  const read = (of: () => string) =>
    // eslint-disable-next-line react-hooks/rules-of-hooks -- the two hooks of the router, over one address
    useSyncExternalStore((changed) => {
      address.listeners.add(changed);
      return () => void address.listeners.delete(changed);
    }, of);
  return {
    // The record beside the conversations is read again through it (row ZL-6).
    useRouter: () => ({ refresh: vi.fn(), replace: vi.fn(), push: vi.fn() }),
    usePathname: () => read(() => url().pathname),
    useSearchParams: () => new URLSearchParams(read(() => url().search)),
  };
});
vi.mock("@/components/templates/notify", () => ({ notifyResult: vi.fn() }));

const AT = "2026-12-24T01:12:00.000Z";
const API = "/api/v1/messaging";
const SEND = "POST /conversations/t-a/messages";
const unit = (n: number) => ({
  listingId: `${n}`,
  unitCode: `S1.01-090${n}`,
  status: "Active" as const,
  listPrice: 1,
  lastConfirmedAt: AT,
});
const UNIT = unit(1);
const OTHER = unit(2);
const cardOf = ({ listingId, unitCode }: typeof UNIT, digest = "d") => ({
  listingId,
  code: unitCode,
  text: `[Thẻ ${listingId} ${digest}]`,
  digest,
});
const came: EntryView = { id: "e1", seq: 1, kind: "in", body: "text", text: "tin", wroteAt: AT };
const went = (seq: number, text: string, press: string): EntryView => ({
  id: `e${seq}`,
  seq,
  kind: "out",
  text,
  author: "[Tên] D",
  at: AT,
  delivery: "delivered",
  card: { listingId: "1", code: UNIT.unitCode },
  press,
});
const talk = (contact: string, entries: EntryView[] = [came]): ConversationView => ({
  id: `t-${contact}`,
  contactId: contact,
  name: `[Tên] ${contact}`,
  units: [],
  status: "open",
  waiting: true,
  block: null,
  entries,
  more: false,
  keptUnits: [],
  recorded: [],
  unkept: [],
  myUnits: [UNIT, OTHER],
  inCharge: [{ userId: "me", name: "[Tên]", how: "unit" }],
  assignedTo: null,
  assignment: null,
});
const row = (contact: string) => ({ ...talk(contact), last: came, lastAt: AT });
const inbox = {
  channel: { state: "connected" },
  held: false,
  dayHasRoom: true,
  conversations: [row("a"), row("b")],
  owners: [],
} as unknown as InboxView;

type Answer = object | number | "broken";
let answers: Record<string, Answer>;
let sent: { requestId: string; text: string }[];
const pass = (ms = 0) => act(() => vi.advanceTimersByTimeAsync(ms));
beforeEach(() => {
  vi.useFakeTimers({ now: new Date("2026-12-24T05:00:00.000Z") });
  address.path = "/inbox/a";
  sent = [];
  answers = {
    "GET /inbox": inbox,
    "GET /inbox/a": talk("a"),
    "GET /inbox/b": talk("b"),
    "GET /conversations/t-a/cards/1": cardOf(UNIT),
    "GET /conversations/t-a/cards/2": cardOf(OTHER),
  };
  vi.stubGlobal("matchMedia", () => ({
    matches: false,
    addEventListener() {},
    removeEventListener() {},
  }));
  vi.stubGlobal("fetch", async (path: string, init: RequestInit = {}) => {
    const door = `${init.method ?? "GET"} ${path.slice(API.length).replace(/\?.*$/, "")}`;
    if (/^POST .*\/(messages|notes)$/.test(door)) sent.push(JSON.parse(String(init.body)));
    const answer = answers[door] ?? 404;
    if (answer === "broken") throw new TypeError("Failed to fetch");
    return typeof answer === "number"
      ? Response.json({ error: "x" }, { status: answer })
      : Response.json(answer);
  });
});
afterEach(() => {
  cleanup();
  sessionStorage.clear();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const shell = (owner = "a") => (
  <InboxDrafts owner={owner}>
    <InboxScreen me="me" />
  </InboxDrafts>
);
const text = () => document.body.textContent ?? "";
const box = () => screen.getByRole<HTMLTextAreaElement>("textbox", { name: INBOX_COPY.message });
const write = (value: string) => fireEvent.change(box(), { target: { value } });
const onBox = () => document.querySelector("[data-slot=card-on-box]")?.textContent ?? null;
const press = async (name: string) => {
  fireEvent.click(screen.getByRole("button", { name }));
  await pass();
};
const goTo = async (path: string) => {
  act(() => {
    address.path = path;
    for (const changed of address.listeners) changed();
  });
  await pass();
};
const attach = async ({ unitCode } = UNIT) => {
  fireEvent.click(screen.getByRole("button", { name: CARD_WORDS.attach }));
  await pass(100);
  fireEvent.click(screen.getByRole("menuitem", { name: new RegExp(unitCode) }));
  await pass(100);
};
/** Presses «Gửi» with the answer lost, and gives the one id it went with. */
const lose = async () => {
  answers[SEND] = "broken";
  const from = sent.length;
  await press(INBOX_COPY.send);
  await pass(2_500);
  const ids = new Set(sent.slice(from).map((one) => one.requestId));
  expect(ids.size, "one press went as more than one message").toBe(1);
  return [...ids][0]!;
};
const everyDoor = (answer: Answer) =>
  Object.fromEntries(Object.keys(answers).map((door) => [door, answer]));

/** What empties the box, and brings the person back in front of it. */
const EMPTIED: Record<string, (words: string) => Promise<void>> = {
  "the session ended, and they signed in again in another tab": async (words) => {
    const good = answers;
    answers = everyDoor(401);
    await pass(3_000);
    // With words in the box it is said of them already.
    expect(text()).toContain(words ? INBOX_COPY.unsureSignedOut : CARD_WORDS.lostSignedOut);
    expect(text().split("Chưa rõ đã lưu chưa").length, "said twice").toBe(2);
    expect(text(), "names what was read").not.toContain(UNIT.unitCode);
    answers = good;
    await pass(16_000);
  },
  "they dropped the card": () => press(CARD_WORDS.drop),
  "they dropped the card, looked at another conversation and came back": async () => {
    await press(CARD_WORDS.drop);
    await goTo("/inbox/b");
    expect(text(), "said of somebody else").not.toContain("Chưa rõ");
    await goTo("/inbox/a");
  },
  "the conversation was somebody else's for a while": async () => {
    answers["GET /inbox/a"] = 404;
    await pass(3_000);
    answers["GET /inbox/a"] = talk("a");
    await pass(16_000);
  },
};

describe.each(["", "Dạ đây ạ"])("the answer was lost, with the words «%s»", (words) => {
  const lost = async () => {
    render(shell());
    await pass();
    if (words) write(words);
    await attach();
    return lose();
  };
  it.each(Object.keys(EMPTIED))(
    "%s: it is said, and the same again is the same message",
    async (how) => {
      const id = await lost();
      await EMPTIED[how]!(words);
      expect(onBox()).toBeNull();
      expect(text(), "nothing says that it may have gone").toContain(CARD_WORDS.lost);
      write(words);
      await attach();
      expect(await lose(), "the same again would be a second message").toBe(id);
    },
  );
  it("they emptied the box, words and card: the same", async () => {
    const id = await lost();
    write("");
    await press(CARD_WORDS.drop);
    expect(text()).toContain(CARD_WORDS.lost);
    write(words);
    await attach();
    expect(await lose()).toBe(id);
  });
  it("they looked at another conversation and came back: words and card stand there, and it is said", async () => {
    const id = await lost();
    await goTo("/inbox/b");
    await goTo("/inbox/a");
    expect([box().value, onBox() !== null]).toEqual([words, true]);
    expect(text()).toContain(INBOX_COPY.unsure);
    expect(await lose()).toBe(id);
  });
  it.each([
    ["another unit", () => attach(OTHER)],
    ["other words", async () => void write(`${words} nhé`)],
    [
      "the same unit, changed since",
      async () => {
        answers["GET /conversations/t-a/cards/1"] = cardOf(UNIT, "e");
        await attach();
      },
    ],
  ])("%s: another message, and what may have gone is still said", async (_, change) => {
    const id = await lost();
    await change();
    expect(text()).toContain(CARD_WORDS.lost);
    expect(await lose()).not.toBe(id);
  });
  it("it stands in the conversation after all: nothing is said, and the same again is another message", async () => {
    const id = await lost();
    await press(CARD_WORDS.drop);
    answers["GET /inbox/a"] = talk("a", [came, went(2, `${words}\n\n[Thẻ 1 d]`.trim(), id)]);
    await pass(3_000);
    expect(text()).not.toContain("Chưa rõ");
    write(words);
    await attach();
    expect(await lose()).not.toBe(id);
  });
  it("it stands in the conversation while the card still is on the box: pressed again, it is the same message", async () => {
    const id = await lost();
    answers["GET /inbox/a"] = talk("a", [came, went(2, `${words}\n\n[Thẻ 1 d]`.trim(), id)]);
    await pass(3_000);
    expect(await lose(), "pressed again it is a second message").toBe(id);
  });
  it("somebody else signs in: nothing is said, and it is another message", async () => {
    const { rerender } = render(shell());
    await pass();
    if (words) write(words);
    await attach();
    const id = await lose();
    rerender(shell("b"));
    await pass();
    expect(text()).not.toContain("Chưa rõ");
    if (words) write(words);
    await attach();
    expect(await lose()).not.toBe(id);
  });
});

it("words alone were lost, and a card is put beside them: said until they stand in the conversation", async () => {
  render(shell());
  await pass();
  write("Dạ đây ạ");
  const id = await lose();
  expect(text()).toContain(INBOX_COPY.unsure);
  await attach();
  expect(text(), "nothing says that the words may have gone").toContain(CARD_WORDS.lostWords);
  expect(text(), "says that pressing again is safe").not.toContain(INBOX_COPY.unsure);
  write("");
  expect(text()).toContain(CARD_WORDS.lostWords);
  answers["GET /inbox/a"] = talk("a", [came, went(2, "Dạ đây ạ", id)]);
  await pass(3_000);
  expect(text()).not.toContain(CARD_WORDS.lostWords);
});

it("a card sent before by somebody is not the one that was lost", async () => {
  answers["GET /inbox/a"] = talk("a", [came, went(2, "[Thẻ 1 d]", "another-press")]);
  render(shell());
  await pass();
  await attach();
  const id = await lose();
  await press(CARD_WORDS.drop);
  await pass(3_000);
  expect(text(), "one sent before counts as the lost one").toContain(CARD_WORDS.lost);
  await attach();
  expect(await lose()).toBe(id);
});

it("somebody else sends the same card after it: the lost one is still lost, and still the same message", async () => {
  render(shell());
  await pass();
  await attach();
  const id = await lose();
  await press(CARD_WORDS.drop);
  answers["GET /inbox/a"] = talk("a", [
    came,
    { ...went(2, "[Thẻ 1 d]", ""), press: undefined } as unknown as EntryView,
    went(3, "[Thẻ 1 d]", "a-press-of-mine-before"),
  ]);
  await pass(3_000);
  expect(text(), "the card of somebody else counts as the lost one").toContain(CARD_WORDS.lost);
  await attach();
  expect(await lose()).toBe(id);
});

it("it stands in the conversation, they drop its card and choose it again at once: that is another message", async () => {
  render(shell());
  await pass();
  await attach();
  const id = await lose();
  answers["GET /inbox/a"] = talk("a", [came, went(2, "[Thẻ 1 d]", id)]);
  await pass(3_000);
  // Nothing is read again between the two: the screen must not wait for that.
  answers["GET /inbox/a"] = "broken";
  await press(CARD_WORDS.drop);
  await attach();
  expect(await lose(), "nothing went, and the box looks as if it had").not.toBe(id);
});

describe("words alone, whose answer was lost", () => {
  const lost = async () => {
    render(shell());
    await pass();
    write("Vâng ạ");
    return lose();
  };
  const back = async () => {
    await goTo("/inbox/b");
    expect(text(), "said of somebody else").not.toContain("Chưa rõ");
    await goTo("/inbox/a");
  };
  it("they looked at another conversation and came back: it is said again", async () => {
    const id = await lost();
    await back();
    expect(box().value).toBe("Vâng ạ");
    expect(text(), "nothing says that it may have gone").toContain(INBOX_COPY.unsure);
    expect(await lose()).toBe(id);
  });
  it("it is said of these words alone, and no more once they are in the conversation", async () => {
    const id = await lost();
    write("Vâng ạ, mai nhé");
    expect(text(), "said of other words").not.toContain("Chưa rõ");
    write("Vâng ạ");
    expect(text()).toContain(INBOX_COPY.unsure);
    await back();
    answers["GET /inbox/a"] = talk("a", [came, went(2, "Vâng ạ", id)]);
    await pass(3_000);
    expect(text(), "it stands in the conversation").not.toContain("Chưa rõ");
  });
});

it("another message went after it: it was read by then, and is not said for ever", async () => {
  render(shell());
  await pass();
  await attach();
  await lose();
  await press(CARD_WORDS.drop);
  write("Dạ");
  expect(text()).toContain(CARD_WORDS.lost);
  answers[SEND] = {
    id: "e9",
    seq: 9,
    kind: "out",
    text: "Dạ",
    author: "",
    at: AT,
    delivery: "sending",
  };
  await press(INBOX_COPY.send);
  expect(box().value).toBe("");
  expect(text()).not.toContain("Chưa rõ");
});

it("signed out with a card lost: the screen says so, once, and names no unit", async () => {
  render(shell());
  await pass();
  await attach();
  await lose();
  answers = everyDoor(401);
  await pass(3_000);
  expect(text(), "signed out, and nothing says that it may have gone").toContain(
    CARD_WORDS.lostSignedOut,
  );
  expect(text()).not.toContain(UNIT.unitCode);
});

it("signed out with nothing lost: no word of a card, though one was chosen", async () => {
  render(shell());
  await pass();
  await attach();
  answers = everyDoor(401);
  await pass(3_000);
  expect(text()).not.toContain("Chưa rõ");
  expect(text()).not.toContain(CARD_WORDS.lostSignedOut);
});

// The page itself goes: it is loaded again, or signing in again loads it. For words alone and for a note as much as for a card.
describe.each([
  ["words", SEND, async () => write("Vâng ạ"), INBOX_COPY.send],
  [
    "a card",
    SEND,
    async () => {
      write("");
      await attach();
    },
    INBOX_COPY.send,
  ],
  [
    "a note",
    "POST /conversations/t-a/notes",
    async () => {
      fireEvent.mouseDown(screen.getByRole("tab", { name: LABELS.InternalNote.pref }));
      fireEvent.click(screen.getByRole("tab", { name: LABELS.InternalNote.pref }));
      fireEvent.change(screen.getByRole("textbox", { name: LABELS.InternalNote.pref }), {
        target: { value: "Vâng ạ" },
      });
    },
    INBOX_COPY.saveNote,
  ],
] as const)(
  "the page was loaded again after %s went without an answer",
  (_, door, fill, button) => {
    const page = async (owner = "a") => {
      cleanup();
      render(shell(owner));
      await pass();
    };
    const pressed = async (answer: Answer) => {
      answers[door] = answer;
      const from = sent.length;
      await fill();
      await press(button);
      await pass(2_500);
      const ids = new Set(sent.slice(from).map((one) => one.requestId));
      expect(ids.size, "one press went as more than one message").toBe(1);
      return [...ids][0]!;
    };
    it("loaded again, the same is the same message", async () => {
      await page();
      const id = await pressed("broken");
      await page();
      expect(await pressed("broken"), "one press made two messages").toBe(id);
    });
    it("also when somebody else was signed in between, who gets an id of their own", async () => {
      await page();
      const id = await pressed("broken");
      await page("b");
      expect(text(), "somebody else reads of it").not.toContain("Chưa rõ");
      expect(await pressed("broken"), "somebody else holds the id").not.toBe(id);
      await page();
      expect(await pressed("broken"), "one press made two messages").toBe(id);
    });
    it("it stands in the conversation: the same again is meant, and is another message", async () => {
      await page();
      const id = await pressed("broken");
      answers["GET /inbox/a"] = talk("a", [came, went(2, "Vâng ạ", id)]);
      await page();
      expect(await pressed("broken"), "a message sent on purpose was swallowed").not.toBe(id);
    });
  },
);
