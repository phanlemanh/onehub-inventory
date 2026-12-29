// @vitest-environment jsdom
// Row ZL-5 (nhan-chu-nha-tu-hom-nay), Task 6: the drawer of «Nhắn» on Today. The question stands written, a person reads it,
// changes it and presses once (SP-3); what was typed is never lost, and nothing is looked up, invited or sent by itself.
import {
  act,
  cleanup,
  createEvent,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { OWN_PRESS_MS } from "@/components/candidate/own-press";
import { SecondPress } from "@/components/candidate/second-press";
import { FRAME_COPY } from "@/components/templates/frame-copy";
import type { Listing } from "@/generated/ontology";
import { SessionRoles } from "@/modules/identity/ui";
import type { TodayQueue } from "@/modules/listings";
import type { AsksView, AskView, EntryView } from "@/modules/messaging";
import { InboxDrafts } from "@/modules/messaging/ui";
import { TodayScreen, type TodayState } from "@/modules/workspace/ui/today-screen";

import { FRAME_MS, pressesKeepTime } from "./event-clock";
import { setWidth } from "./hom-nay-kho";

/** Why a question did not go: it carries no card, so none of the reasons of a card. */
type AskedWhy = NonNullable<NonNullable<AskView["last"]>["why"]>;

pressesKeepTime();

const { refresh, notifyResult } = vi.hoisted(() => ({ refresh: vi.fn(), notifyResult: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh }) }));
vi.mock("@/components/templates/notify", () => ({ notify: vi.fn(), notifyResult }));

const NOW = new Date("2026-12-25T10:00:00+07:00");
const AT = "2026-12-25T09:30:00+07:00";
const COMPANY = "[Tên sàn]";
const PRICE =
  "Chào anh chị, em ở sàn [Tên sàn]. Căn S1.01-0901 mình còn bán giá 5,71 tỷ không ạ? Có đổi gì anh chị nhắn em với ạ.";
const NEW_PRICE = PRICE.replace("5,71", "5,9");
const HOLD =
  "Chào anh chị, em ở sàn [Tên sàn]. Căn S1.01-0903 mình đang tạm ngừng bán. Giờ anh chị muốn bán lại chưa ạ?";

const listing = (n: number, extra: Partial<Listing> = {}): Listing => ({
  id: `l-00${n}`,
  companyId: "co-a",
  buildingName: "[Tên]",
  unitNumber: `S1.01-090${n}`,
  standardStatus: "Active",
  listPrice: 5_710_000_000,
  listAgentKey: "agent-a",
  version: 1,
  ...extra,
});
const queueAt = (listPrice = 5_710_000_000): TodayQueue => ({
  held: 3,
  due: 2,
  items: [1, 2].map((n) => ({
    listing: listing(n, { listPrice }),
    heldDays: 31,
    reason: "price-held" as const,
    revealedAt: null,
  })),
  reminders: {
    kept: 1,
    asked: 0,
    items: [
      {
        listing: listing(3, { standardStatus: "Hold" }),
        status: "Hold",
        days: 40,
        revealedAt: null,
      },
    ],
  },
});
const ASKS: AsksView = { zalo: "connected", reach: ["l-001", "l-002", "l-003"], marks: {} };

const A = { contactId: "c-a", name: "[Tên] A" };
const B = { contactId: "c-b", name: "[Tên] B" };
const out = (over: Partial<Extract<EntryView, { kind: "out" }>> = {}): EntryView => ({
  id: "e-1",
  seq: 1,
  kind: "out",
  at: AT,
  author: "[Tên] D",
  text: "Căn mình còn bán không ạ?",
  delivery: "delivered",
  ...over,
});
const into = (over: Partial<Extract<EntryView, { kind: "in" }>> = {}): EntryView => ({
  id: "e-2",
  seq: 2,
  kind: "in",
  wroteAt: AT,
  body: "text",
  text: "Vẫn giá cũ em nhé.",
  ...over,
});
const view = (over: Partial<AskView> = {}, talk: Partial<AskView["talk"]> = {}): AskView => ({
  owners: [A],
  contactId: A.contactId,
  channel: { state: "connected" },
  shared: false,
  zalo: null,
  ...over,
  talk: { conversationId: "v-a", block: null, entries: [], ...talk },
});

type Call = {
  call: string;
  /** The conversation a reading stays with. */
  talk: string | null;
  body?: { requestId: string; contactId: string; conversationId: string; text: string };
};
let calls: Call[];
/** `lost`: the presses the reading asks about, whose own answer never came. */
let answers: Record<string, (lost: string[]) => Response | Promise<Response>>;
const says =
  (body: unknown, status = 200) =>
  () =>
    Response.json(body, { status });
const lostNet = () => {
  throw new TypeError("offline");
};
const posts = () => calls.filter(({ call }) => call.startsWith("POST"));
const pass = (ms = 0) => act(() => vi.advanceTimersByTimeAsync(ms));

/** The page as the server draws it for `owner`, a person at a brokerage. */
const pageOf = (owner: string, state: TodayState, asks: AsksView | null = ASKS) => (
  <InboxDrafts owner={owner}>
    <SessionRoles roles={["ListAgent"]}>
      <TodayScreen state={state} asks={asks} company={COMPANY} />
    </SessionRoles>
  </InboxDrafts>
);
const ready = (queue: TodayQueue): TodayState => ({ kind: "ready", data: { queue } });
const page = (queue: TodayQueue) => pageOf("u co-a", ready(queue));
/** Today without these units. */
const without = (...ids: string[]): TodayQueue => {
  const queue = queueAt();
  const { items, kept, asked } = queue.reminders!;
  return {
    ...{ held: queue.held, due: 0 },
    items: queue.items.filter((i) => !ids.includes(i.listing.id)),
    reminders: { ...{ kept, asked }, items: items.filter((i) => !ids.includes(i.listing.id)) },
  };
};
const EMPTY = without("l-001", "l-002", "l-003");
function show(phone = false) {
  setWidth(phone);
  return render(page(queueAt()));
}
const messageOf = (id: string) =>
  within(document.querySelector<HTMLElement>(`[data-listing="${id}"]`)!).getByRole("button", {
    name: /^Nhắn · /,
    hidden: true,
  });
/** `focused`: whether the press leaves the focus on the button; on a Mac, Safari does not. */
async function open(id = "l-001", focused = true) {
  const button = messageOf(id);
  if (focused) button.focus();
  fireEvent.click(button);
  await pass(50);
}
const drawer = () => screen.queryByRole("dialog");
const box = () => screen.getByRole<HTMLTextAreaElement>("textbox");
const write = (value: string) => fireEvent.change(box(), { target: { value } });
async function press(name: string) {
  fireEvent.click(screen.getByRole("button", { name }));
  await pass(50);
}
const markOn = (id: string) =>
  document.querySelector(`[data-listing="${id}"] [data-part=ask]`)?.textContent ?? null;
const question = () => screen.queryByRole("alertdialog");

beforeEach(() => {
  vi.useFakeTimers({ now: NOW });
  calls = [];
  answers = {
    "GET /asks": says(ASKS),
    "GET /asks/l-001": says(view()),
    "GET /asks/l-002": says(view()),
    "GET /asks/l-003": says(view()),
    "POST /asks/l-001": says({ entry: out({ delivery: "sending" }), taskId: "t-1" }),
  };
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init?: RequestInit) => {
      const asked = new URL(url, "http://localhost").searchParams;
      const lost = asked.get("press")?.split(",") ?? [];
      const path = url.replace("/api/v1/messaging", "").replace(/[?&](?:press|talk)=[^&]*/g, "");
      const call = `${init?.method ?? "GET"} ${path}`;
      const talk = asked.get("talk");
      calls.push({ call, talk, ...(init?.body ? { body: JSON.parse(String(init.body)) } : {}) });
      // Once it is open the drawer names the owner it opened on.
      const answer = answers[call] ?? answers[call.replace(/\?owner=c-a$/, "")];
      if (!answer) return Response.json({ why: `no answer for ${call}` }, { status: 500 });
      return answer(lost);
    }),
  );
  refresh.mockReset();
  notifyResult.mockReset();
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("opening it", () => {
  it("the question is written, the caret after its last word, and the drawer says whom and about what", async () => {
    show();
    await open();
    expect(drawer()?.textContent).toContain("S1.01-0901 · [Tên] A");
    expect(drawer()?.textContent).toContain("Giá giữ 31 ngày");
    expect(box().value).toBe(PRICE);
    expect(document.activeElement).toBe(box());
    expect(box().selectionStart).toBe(PRICE.length);
  });

  it("a unit of the other frame is asked about its own task", async () => {
    show(true);
    await open("l-003");
    expect(box().value).toBe(HOLD);
  });

  it("the last messages stand above the box, with no second way to send", async () => {
    answers["GET /asks/l-001"] = says(
      view({}, { entries: [out({ delivery: "not-sent" }), into()] }),
    );
    show();
    await open();
    expect(drawer()?.textContent).toContain("Vẫn giá cũ em nhé.");
    expect(screen.queryByRole("button", { name: "Gửi lại" })).toBeNull();
    expect(screen.queryByRole("tab", { name: "Ghi chú nội bộ" })).toBeNull();
  });

  it("the text of a message that did not go comes back with its reason", async () => {
    answers["GET /asks/l-001"] = says(
      view(
        { last: { text: "Còn bán không anh?", delivery: "not-sent", why: "refused" } },
        { entries: [out({ text: "Còn bán không anh?", delivery: "not-sent", why: "refused" })] },
      ),
    );
    show();
    await open();
    expect(box().value).toBe("Còn bán không anh?");
    expect(drawer()?.textContent).toContain("Chưa đi: Zalo từ chối tin này.");
  });

  it("an owner asked about two units: it says that nobody can tell which one an answer is about", async () => {
    answers["GET /asks/l-001"] = says(view({ shared: true }, { entries: [into()] }));
    show();
    await open();
    expect(drawer()?.textContent).toContain(
      "Bạn còn hỏi người này về căn khác. Zalo không cho biết câu trả lời là về căn nào.",
    );
  });

  it("opened and closed, ten minutes later: nothing was looked up, invited or sent", async () => {
    show();
    await open();
    await pass(600_000);
    await press("Đóng");
    expect(drawer()).toBeNull();
    expect(calls.filter(({ call }) => !/^GET \/asks(\/l-001(\?owner=c-a)?)?$/.test(call))).toEqual(
      [],
    );
  });

  it("while it is being read: a frame in the place of the messages, no box and no button that sends", async () => {
    let read: (answer: Response) => void = () => {};
    answers["GET /asks/l-001"] = () => new Promise<Response>((done) => (read = done));
    show();
    await open();
    const waiting = () => drawer()!.querySelector('[data-slot="pane-waiting"]');
    expect(waiting(), "nothing says that it is being read").not.toBeNull();
    // Under a second nothing turns or blinks (design/states.md).
    expect(waiting()!.className).toContain("onehub-reveal-after-1s");
    expect(screen.queryByRole("textbox")).toBeNull();
    expect(screen.queryByRole("button", { name: "Gửi" })).toBeNull();
    read(says(view())());
    await pass(50);
    expect(waiting()).toBeNull();
    expect(box().value).toBe(PRICE);
  });

  it("a failed reading offers to read again", async () => {
    answers["GET /asks/l-001"] = says({}, 500);
    show();
    await open();
    expect(drawer()?.textContent).toContain("Chưa lấy được tin mới");
    answers["GET /asks/l-001"] = says(view());
    await press("Thử lại");
    expect(box().value).toBe(PRICE);
  });
});

describe("one press, one message", () => {
  it("Enter makes a new line and sends nothing", async () => {
    show();
    await open();
    const event = createEvent.keyDown(box(), { key: "Enter" });
    fireEvent(box(), event);
    await pass(1_000);
    expect(posts(), "sent by Enter").toEqual([]);
    expect(event.defaultPrevented).toBe(false);
    expect(drawer()?.textContent).not.toContain("Enter để gửi");
  });

  it("two presses are one message, to one owner, word for word; the drawer closes and the row says so", async () => {
    show();
    await open();
    write("Căn mình còn bán không ạ?");
    const send = screen.getByRole("button", { name: "Gửi" });
    fireEvent.click(send);
    fireEvent.click(send);
    await pass(50);
    expect(posts(), "one press, one message").toHaveLength(1);
    expect(posts()[0]!.body).toEqual({
      requestId: expect.any(String),
      contactId: "c-a",
      conversationId: "v-a",
      text: "Căn mình còn bán không ạ?",
    });
    expect(drawer()).toBeNull();
    expect(question()).toBeNull();
    expect(markOn("l-001")).toBe("Đang gửi");
    expect(document.activeElement, "focus lost").toBe(messageOf("l-001"));
  });

  it.each([
    ["as it was sent", "Căn mình còn bán không ạ?"],
    ["with room around it", " \n Căn mình còn bán không ạ? \n"],
  ])("what went, %s, is not in the box the next time", async (_name, words) => {
    show();
    await open();
    write(words);
    await press("Gửi");
    expect(drawer()).toBeNull();
    await open();
    expect(box().value).toBe(PRICE);
  });

  it.each([
    ["nothing", "", "Chưa có chữ nào để gửi."],
    ["only spaces and line breaks", "  \n ", "Chưa có chữ nào để gửi."],
    [
      "one character too many",
      "a".repeat(2_001),
      "Dài quá 2.000 ký tự. Rút bớt hoặc chia làm hai tin.",
    ],
  ])("%s: said at the box, no call, the text stays", async (_name, text, why) => {
    show();
    await open();
    write(text);
    await press("Gửi");
    expect(drawer()?.textContent).toContain(why);
    expect(box().value).toBe(text);
    expect(posts()).toEqual([]);
  });

  it("an answer that was lost: the row says nobody knows, and pressing again is the same message", async () => {
    answers["POST /asks/l-001"] = lostNet;
    show();
    await open();
    await press("Gửi");
    await pass(3_000);
    expect(drawer()?.textContent).toContain("Chưa rõ đã lưu chưa.");
    expect(box().value).toBe(PRICE);
    expect(markOn("l-001")).toBe("Chưa rõ tin đã đi chưa");
    answers["POST /asks/l-001"] = says({ entry: out(), taskId: "t-1" });
    await press("Gửi");
    const presses = new Set(posts().map(({ body }) => body!.requestId));
    expect(presses.size, "second send for one press").toBe(1);
    expect(markOn("l-001")).toBe("Đã nhắn 09:30 · chờ chủ nhà");
    expect(drawer()).toBeNull();
  });

  it("an answer that was lost, then the session ends: told to look first, and signed in again it is the same message", async () => {
    answers["POST /asks/l-001"] = lostNet;
    show();
    await open();
    await press("Gửi");
    await pass(3_000);
    answers["POST /asks/l-001"] = says({ error: "unauthenticated" }, 401);
    await press("Gửi");
    expect(drawer()?.textContent, "a loss was called a refusal").toContain(
      "Đăng nhập lại xong, xem cuộc trò chuyện đã có chưa rồi hãy gửi.",
    );
    expect(box().value).toBe(PRICE);
    expect(markOn("l-001")).toBe("Chưa rõ tin đã đi chưa");
    // Signed in again in another tab: this page is the one that was there.
    answers["POST /asks/l-001"] = says({ entry: out(), taskId: "t-1" });
    await press("Gửi");
    const presses = new Set(posts().map(({ body }) => body!.requestId));
    expect(presses.size, "second send for one press").toBe(1);
    expect(markOn("l-001")).toBe("Đã nhắn 09:30 · chờ chủ nhà");
  });

  it("closed while nobody knows: no question, and the same words are the same message later", async () => {
    answers["POST /asks/l-001"] = lostNet;
    show();
    await open();
    write("Căn mình còn bán không ạ?");
    await press("Gửi");
    await pass(3_000);
    await press("Đóng");
    expect(question()).toBeNull();
    answers["POST /asks/l-001"] = says({ entry: out(), taskId: "t-1" });
    await open();
    expect(box().value).toBe("Căn mình còn bán không ạ?");
    await press("Gửi");
    expect(new Set(posts().map(({ body }) => body!.requestId)).size).toBe(1);
  });

  describe("an answer that was lost, of a message that is stored", () => {
    const NOBODY_KNOWS = "Chưa rõ đã lưu chưa.";
    /** What the drawer and Today read from then on: who asks about the press hears what became of it. */
    const stored = (id: string, how: Partial<Extract<EntryView, { kind: "out" }>>) => {
      const entry = out({ text: PRICE, ...how });
      const heard = (lost: string[]) =>
        lost.includes(id) ? { stored: [{ requestId: id, taskId: "t-1", entry }] } : {};
      const { delivery, why } = entry as Extract<EntryView, { kind: "out" }>;
      const last =
        delivery === "not-sent"
          ? { last: { text: PRICE, delivery, ...(why && { why: why as AskedWhy }) } }
          : {};
      answers["GET /asks/l-001"] = (lost) =>
        Response.json({ ...view(last, { entries: [entry] }), ...heard(lost) });
      answers["GET /asks"] = (lost) => Response.json({ ...ASKS, ...heard(lost) });
    };
    async function lose() {
      answers["POST /asks/l-001"] = lostNet;
      show();
      await open();
      await press("Gửi");
      await pass(2_000);
      expect(drawer()?.textContent).toContain(NOBODY_KNOWS);
      return posts()[0]!.body!.requestId;
    }

    it("the chat app refused it: «Gửi lại» is another message, and goes", async () => {
      const first = await lose();
      stored(first, { delivery: "not-sent", why: "refused" });
      await pass(3_000);
      expect(drawer()?.textContent, "it is known by now").not.toContain(NOBODY_KNOWS);
      expect(box().value).toBe(PRICE);
      answers["POST /asks/l-001"] = says({ entry: out({ delivery: "sending" }), taskId: "t-2" });
      const before = posts().length;
      await press("Gửi lại");
      expect(posts()).toHaveLength(before + 1);
      expect(posts().at(-1)!.body!.requestId, "the old message was asked for again").not.toBe(
        first,
      );
      expect(drawer()).toBeNull();
    });

    it("pressed before anybody could tell it was refused: nothing went, the words stay, and the next press is another message", async () => {
      const first = await lose();
      answers["POST /asks/l-001"] = says({
        entry: out({ text: PRICE, delivery: "not-sent", why: "refused" }),
        taskId: "t-1",
      });
      stored(first, { delivery: "not-sent", why: "refused" });
      await press("Gửi");
      expect(posts().at(-1)!.body!.requestId).toBe(first);
      expect(drawer(), "closed as though it went").not.toBeNull();
      expect(box().value).toBe(PRICE);
      answers["POST /asks/l-001"] = says({ entry: out({ delivery: "sending" }), taskId: "t-2" });
      await press("Gửi lại");
      expect(posts().at(-1)!.body!.requestId).not.toBe(first);
    });

    it("it went: the words leave the box, nobody is told that nobody knows, and the row says so", async () => {
      const first = await lose();
      stored(first, { delivery: "delivered" });
      await pass(3_000);
      expect(drawer()?.textContent).not.toContain(NOBODY_KNOWS);
      expect(box().value, "it would go a second time").toBe("");
      expect(markOn("l-001")).toBe("Đã nhắn 09:30 · chờ chủ nhà");
      expect(notifyResult).not.toHaveBeenCalled();
    });

    it("it went while other words were being typed: those stay", async () => {
      const first = await lose();
      write("Chiều nay anh chị ở nhà không ạ?");
      stored(first, { delivery: "delivered" });
      await pass(3_000);
      expect(box().value).toBe("Chiều nay anh chị ở nhà không ạ?");
    });

    it("closed meanwhile: the drawer opened anew knows from its first reading", async () => {
      const first = await lose();
      stored(first, { delivery: "not-sent", why: "refused" });
      await press("Đóng");
      await open();
      answers["POST /asks/l-001"] = says({ entry: out({ delivery: "sending" }), taskId: "t-2" });
      await press("Gửi lại");
      expect(posts().at(-1)!.body!.requestId).not.toBe(first);
    });

    it("nobody has heard of it yet: pressing again is still the same message", async () => {
      const first = await lose();
      await pass(6_000);
      expect(drawer()?.textContent).toContain(NOBODY_KNOWS);
      await press("Gửi");
      expect(new Set(posts().map(({ body }) => body!.requestId))).toEqual(new Set([first]));
    });
  });

  it("refused by the channel: the text stays, and the reason stands where the button was", async () => {
    answers["POST /asks/l-001"] = says({ error: "conflict", why: "lost" }, 409);
    show();
    await open();
    answers["GET /asks/l-001"] = says(
      view(
        { channel: { state: "lost", since: "2026-12-25T09:12:00+07:00" } },
        { block: "lost", waits: true },
      ),
    );
    await press("Gửi");
    expect(box().value).toBe(PRICE);
    expect(drawer()?.textContent).toContain("Zalo của sàn mất kết nối từ 09:12, đang tự nối lại.");
    expect(screen.queryByRole("button", { name: "Gửi" })).toBeNull();
    expect(markOn("l-001"), "marked as sent before the outcome").toBeNull();
  });
});

// What one press opens or closes leaves «Gửi» where the finger is: the second press of a double one is not for it (SP-3).
describe("the second press of a double one", () => {
  const at = async (what: Element, x = 300, y = 600, detail = 1) => {
    fireEvent.pointerDown(what, { clientX: x, clientY: y });
    await pass(20);
    fireEvent.click(what, { clientX: x, clientY: y, detail });
    await pass(80);
  };
  const send = () => screen.getByRole("button", { name: "Gửi" });
  const showInFrame = () => {
    setWidth(true);
    return render(
      <>
        <SecondPress />
        {page(queueAt())}
      </>,
    );
  };
  const readIt = () => pass(OWN_PRESS_MS + FRAME_MS);

  it("«Nhắn» opens the drawer: the second press sends nothing, and a press of its own sends", async () => {
    showInFrame();
    await at(messageOf("l-001"));
    expect(box().value, "the scene: the question is not written yet").toBe(PRICE);
    await at(send(), 304, 597, 2);
    expect(posts(), "the press that opened the drawer sent the question").toEqual([]);
    await readIt();
    await at(send(), 304, 597);
    expect(posts(), "a press of its own is lost").toHaveLength(1);
  });

  it("staying with the words one typed: the second press sends none of them", async () => {
    showInFrame();
    await open();
    write("Chữ đang viết dở");
    await press("Đóng");
    await readIt();
    await at(screen.getByRole("button", { name: FRAME_COPY.discard.stay }));
    expect(question(), "the scene: the question still stands").toBeNull();
    await at(send(), 304, 597, 2);
    expect(posts(), "the press that kept the words sent them").toEqual([]);
    await readIt();
    await at(send(), 304, 597);
    expect(posts(), "a press of its own is lost").toHaveLength(1);
  });
});

describe("the unit went to somebody else", () => {
  const MOVED = "Tin chưa đi: bạn không còn giữ căn S1.01-0901.";

  it("before the press: nothing is stored, it is said once, and Today is read anew", async () => {
    answers["POST /asks/l-001"] = says({ error: "conflict", why: "unit-moved" }, 409);
    show();
    await open();
    await press("Gửi");
    expect(notifyResult.mock.calls).toEqual([[{ message: MOVED }]]);
    expect(refresh).toHaveBeenCalledOnce();
    expect(drawer()).toBeNull();
    expect(question()).toBeNull();
  });

  it("after it, before the message left: said once, from what became of the press", async () => {
    show();
    await open();
    await press("Gửi");
    answers["GET /asks"] = says({ ...ASKS, reach: ["l-002", "l-003"] });
    answers["GET /asks/l-001"] = says({ error: "not-found" }, 404);
    answers["GET /tasks/t-1"] = says({ state: "not-done", why: "unit-moved" });
    await pass(60_000);
    expect(notifyResult.mock.calls).toEqual([[{ message: MOVED }]]);
    expect(refresh).toHaveBeenCalledOnce();
  });

  // The database keeps the reason from whoever keeps nothing of that owner any more: what Zalo says of them is not theirs to hear.
  it("and nothing else of that owner is theirs: the door gives no reason, and the same is said", async () => {
    show();
    await open();
    await press("Gửi");
    answers["GET /asks"] = says({ ...ASKS, reach: ["l-002", "l-003"] });
    answers["GET /asks/l-001"] = says({ error: "not-found" }, 404);
    answers["GET /tasks/t-1"] = says({ state: "not-done" });
    await pass(60_000);
    expect(notifyResult.mock.calls, "not told that the unit went").toEqual([[{ message: MOVED }]]);
  });

  describe("the answer was lost, and the drawer closed", () => {
    async function leave() {
      answers["POST /asks/l-001"] = lostNet;
      show();
      await open();
      await press("Gửi");
      await pass(2_000);
      await press("Đóng");
      answers["GET /asks/l-001"] = says({ error: "not-found" }, 404);
      return posts()[0]!.body!.requestId;
    }
    const gone = { ...ASKS, reach: ["l-002", "l-003"] };

    it("stored, and it never left: said once, and Today is read anew", async () => {
      const id = await leave();
      answers["GET /asks"] = (lost) =>
        Response.json({
          ...gone,
          ...(lost.includes(id) && { stored: [{ requestId: id, taskId: "t-1", entry: null }] }),
        });
      answers["GET /tasks/t-1"] = says({ state: "not-done", why: "unit-moved" });
      await pass(60_000);
      expect(notifyResult.mock.calls).toEqual([[{ message: MOVED }]]);
      expect(refresh).toHaveBeenCalledOnce();
    });

    it("stored, and it went: nobody is told that it did not", async () => {
      const id = await leave();
      answers["GET /asks"] = (lost) =>
        Response.json({
          ...gone,
          ...(lost.includes(id) && { stored: [{ requestId: id, taskId: "t-1", entry: null }] }),
        });
      answers["GET /tasks/t-1"] = says({ state: "done" });
      await pass(60_000);
      expect(notifyResult, "told that a message that went did not").not.toHaveBeenCalled();
      expect(refresh).toHaveBeenCalledOnce();
    });

    it("stored, and its owner left while the unit stayed: said of the owner, once", async () => {
      const id = await leave();
      answers["GET /asks/l-001"] = says({ error: "conflict", why: "not-owner", owners: [B] }, 409);
      answers["GET /asks"] = (lost) =>
        Response.json({
          ...ASKS,
          ...(lost.includes(id) && { stored: [{ requestId: id, taskId: "t-1", entry: null }] }),
        });
      answers["GET /tasks/t-1"] = says({ state: "not-done" });
      await pass(60_000);
      expect(notifyResult.mock.calls, "nobody says that it did not go").toEqual([
        [{ message: "Tin chưa đi: căn S1.01-0901 đã đổi chủ nhà." }],
      ]);
    });

    it("the ninth: a reading asks about eight, and of the one it left out nothing is said", async () => {
      const nine = [1, 2, 3, 4, 5, 6, 7, 8, 9];
      const ids = nine.map((n) => `l-00${n}`);
      const today = queueAt();
      answers["GET /asks"] = lostNet;
      for (const id of ids) {
        answers[`GET /asks/${id}`] = says(view());
        answers[`POST /asks/${id}`] = lostNet;
      }
      const rows = nine.map((n) => ({ ...today.items[0]!, listing: listing(n) }));
      const queue = { ...today, items: rows, reminders: { ...today.reminders!, items: [] } };
      setWidth(false);
      render(pageOf("u co-a", ready(queue), { ...ASKS, reach: ids }));
      for (const id of ids) {
        await open(id);
        await press("Gửi");
        await pass(2_000);
        await press("Đóng");
      }
      const first = posts()[0]!.body!.requestId;
      const asked: string[][] = [];
      answers["GET /asks/l-001"] = says({ error: "not-found" }, 404);
      answers["GET /asks"] = (lost) => {
        asked.push(lost);
        return Response.json({
          ...ASKS,
          reach: ids.slice(1),
          ...(lost.includes(first) && {
            stored: [{ requestId: first, taskId: "t-1", entry: null }],
          }),
        });
      };
      answers["GET /tasks/t-1"] = says({ state: "done" });
      await pass(120_000);
      expect(asked[0], "the scene").toHaveLength(8);
      expect(asked[0], "the scene").not.toContain(first);
      expect(notifyResult, "told of a press nobody had asked about").not.toHaveBeenCalled();
      expect(asked.flat(), "never asked about").toContain(first);
      expect(refresh).toHaveBeenCalledOnce();
    });

    it("never stored: said the same way, once", async () => {
      await leave();
      answers["GET /asks"] = says(gone);
      await pass(60_000);
      expect(notifyResult.mock.calls).toEqual([[{ message: MOVED }]]);
      expect(refresh).toHaveBeenCalledOnce();
    });
  });

  it("its owner left, and the door gives no reason: the unit stayed, so it is said of the owner", async () => {
    show();
    await open();
    await press("Gửi");
    answers["GET /asks/l-001"] = says({ error: "conflict", why: "not-owner", owners: [B] }, 409);
    answers["GET /tasks/t-1"] = says({ state: "not-done" });
    await pass(60_000);
    expect(notifyResult.mock.calls).toEqual([
      [{ message: "Tin chưa đi: căn S1.01-0901 đã đổi chủ nhà." }],
    ]);
  });

  it.each([
    ["no reason, as for an owner who never wrote", {}],
    ["a reason this page does not know", { why: "something-new" }],
  ])("%s, and nothing changed hands: only that it did not go is said", async (_name, more) => {
    show();
    await open();
    await press("Gửi");
    answers["GET /tasks/t-1"] = says({ state: "not-done", ...more });
    await pass(60_000);
    expect(notifyResult.mock.calls, "a reason was guessed").toEqual([
      [{ message: "Tin hỏi về căn S1.01-0901 chưa đi." }],
    ]);
  });

  it.each([
    ["may not be asked", 403, { error: "forbidden" }],
    [
      "finds no number of that owner any more",
      409,
      { error: "conflict", why: "no-number", owners: [A] },
    ],
  ])(
    "no reason, and the unit's own door %s: nothing is said of the unit",
    async (_name, status, body) => {
      show();
      await open();
      await press("Gửi");
      answers["GET /asks/l-001"] = says(body, status);
      answers["GET /tasks/t-1"] = says({ state: "not-done" });
      await pass(60_000);
      expect(notifyResult.mock.calls, "told that the unit or its owner went").toEqual([
        [{ message: "Tin hỏi về căn S1.01-0901 chưa đi." }],
      ]);
    },
  );

  it("no reason, and the session ended before the unit's own door was asked: told to sign in again", async () => {
    show();
    await open();
    await press("Gửi");
    answers["GET /asks/l-001"] = says({ error: "unauthenticated" }, 401);
    answers["GET /tasks/t-1"] = says({ state: "not-done" });
    await pass(60_000);
    expect(notifyResult.mock.calls, "not told to sign in again").toEqual([
      [
        {
          message:
            "Tin hỏi về căn S1.01-0901 chưa đi. Phiên đăng nhập đã hết hạn. Bạn đăng nhập lại rồi gửi.",
        },
      ],
    ]);
  });

  it("the session ended just as the question's end was asked for: said once, after signing in again", async () => {
    show();
    await open();
    await press("Gửi");
    answers["GET /tasks/t-1"] = says({ error: "unauthenticated" }, 401);
    await pass(60_000);
    expect(notifyResult).not.toHaveBeenCalled();
    answers["GET /tasks/t-1"] = says({ state: "not-done", why: "refused" });
    await pass(60_000);
    expect(notifyResult.mock.calls, "how the question ended was forgotten").toEqual([
      [{ message: "Tin hỏi về căn S1.01-0901 chưa đi." }],
    ]);
  });

  it("its owner left while the unit stayed: said as that, never that the unit went", async () => {
    show();
    await open();
    await press("Gửi");
    // The mark of somebody who is no owner any more is not on the row; the unit is still on Today.
    answers["GET /tasks/t-1"] = says({ state: "not-done", why: "unit-moved" });
    await pass(60_000);
    expect(notifyResult.mock.calls).toEqual([
      [{ message: "Tin chưa đi: căn S1.01-0901 đã đổi chủ nhà." }],
    ]);
  });

  it("the only owner left, so no owner is there to write to: the same words", async () => {
    show();
    await open();
    await press("Gửi");
    answers["GET /asks"] = says({ ...ASKS, reach: ["l-002", "l-003"] });
    answers["GET /asks/l-001"] = says({ error: "conflict", why: "not-owner", owners: [] }, 409);
    answers["GET /tasks/t-1"] = says({ state: "not-done", why: "unit-moved" });
    await pass(60_000);
    expect(notifyResult.mock.calls).toEqual([
      [{ message: "Tin chưa đi: căn S1.01-0901 đã đổi chủ nhà." }],
    ]);
  });

  it.each([
    [{ state: "not-done", why: "refused" }, "Tin hỏi về căn S1.01-0901 chưa đi."],
    [
      { state: "unclear" },
      "Chưa rõ tin hỏi về căn S1.01-0901 đã đi chưa. Xem Zalo của sàn trên điện thoại trước khi gửi lại.",
    ],
  ])("no mark is left to say it: %o is said once", async (end, message) => {
    show();
    await open();
    await press("Gửi");
    answers["GET /tasks/t-1"] = says(end);
    await pass(60_000);
    expect(notifyResult.mock.calls).toEqual([[{ message }]]);
  });

  describe("two owners, and the row carries the mark of the question to the other one", () => {
    const EARLIER = "2026-12-25T08:00:00+07:00";
    const waiting = { kind: "waiting", at: EARLIER };
    const replied = {
      ...{ kind: "replied", at: EARLIER, from: "[Tên] A" },
      reply: { contactId: "c-a", seq: 2, wroteAt: EARLIER, body: "text", text: "Vẫn giá cũ." },
    };
    const askB = async (mark: object, end: object, hasLeft = false) => {
      answers["GET /asks/l-001"] = says(view({ owners: [A, B] }));
      answers["GET /asks/l-001?owner=c-b"] = says(
        view({ owners: [A, B], contactId: "c-b" }, { conversationId: "v-b" }),
      );
      show();
      await open();
      fireEvent.click(screen.getByRole("tab", { name: "[Tên] B" }));
      await pass(50);
      await press("Gửi");
      expect(posts()[0]!.body!.contactId).toBe("c-b");
      answers["GET /asks"] = says({ ...ASKS, marks: { "l-001": mark } });
      answers["GET /tasks/t-1"] = says(end);
      // The unit is still this person's with A on it: only asked about B does its door say so.
      if (hasLeft)
        answers["GET /asks/l-001?owner=c-b"] = says(
          { error: "conflict", why: "not-owner", owners: [A] },
          409,
        );
      await pass(60_000);
    };
    const NOT_SENT = "Tin hỏi về căn S1.01-0901 chưa đi.";
    const CHANGED = "Tin chưa đi: căn S1.01-0901 đã đổi chủ nhà.";
    it.each([
      ["waiting, and B left", waiting, { state: "not-done", why: "unit-moved" }, CHANGED],
      ["replied, and B left", replied, { state: "not-done", why: "unit-moved" }, CHANGED],
      [
        "not sent, and B left",
        { kind: "not-sent", at: EARLIER },
        { state: "not-done", why: "unit-moved" },
        CHANGED,
      ],
      ["waiting, and B was refused", waiting, { state: "not-done", why: "refused" }, NOT_SENT],
    ])("%s: said once, and the mark stays", async (_name, mark, end, message) => {
      await askB(mark, end);
      expect(notifyResult.mock.calls).toEqual([[{ message }]]);
      expect(markOn("l-001")).not.toBeNull();
    });

    it("waiting, and B left with no reason given: asked about B, and said of the owner", async () => {
      await askB(waiting, { state: "not-done" }, true);
      expect(notifyResult.mock.calls, "asked about another owner").toEqual([
        [{ message: CHANGED }],
      ]);
      expect(markOn("l-001")).not.toBeNull();
    });

    it("nobody knows of B: said once", async () => {
      await askB(waiting, { state: "unclear" });
      expect(notifyResult).toHaveBeenCalledOnce();
      expect(notifyResult.mock.calls[0]![0].message).toContain("Chưa rõ tin hỏi về căn S1.01-0901");
    });

    it("it went to B: nothing to say, and its task is asked once", async () => {
      await askB(waiting, { state: "done" });
      expect(notifyResult).not.toHaveBeenCalled();
      expect(calls.filter(({ call }) => call.includes("/tasks/"))).toHaveLength(1);
    });
  });

  it.each([
    ["not-sent", { state: "not-done", why: "refused" }],
    ["unclear", { state: "unclear" }],
  ])("the row says it itself (%s): nothing more is told", async (kind, end) => {
    show();
    await open();
    await press("Gửi");
    answers["GET /asks"] = says({ ...ASKS, marks: { "l-001": { kind, at: AT } } });
    answers["GET /tasks/t-1"] = says(end);
    await pass(60_000);
    expect(notifyResult).not.toHaveBeenCalled();
  });

  it("it went, and the unit stayed: nothing to say, and Today is not read again", async () => {
    show();
    await open();
    await press("Gửi");
    answers["GET /tasks/t-1"] = says({ state: "done" });
    await pass(60_000);
    expect(notifyResult).not.toHaveBeenCalled();
    expect(refresh).not.toHaveBeenCalled();
  });

  it("after the message left: Today is read anew and nobody is told that it did not go", async () => {
    show();
    await open();
    await press("Gửi");
    answers["GET /asks"] = says({ ...ASKS, reach: ["l-002", "l-003"] });
    answers["GET /asks/l-001"] = says({ error: "not-found" }, 404);
    answers["GET /tasks/t-1"] = says({ state: "done" });
    await pass(60_000);
    expect(notifyResult).not.toHaveBeenCalled();
    expect(refresh).toHaveBeenCalledOnce();
  });
});

describe("what was typed", () => {
  it("unchanged closes at once; changed asks, staying keeps it, leaving drops it", async () => {
    show();
    await open();
    await press("Đóng");
    expect(drawer()).toBeNull();
    await open();
    write("Chữ đang viết dở");
    await press("Đóng");
    expect(question()?.textContent).toContain(FRAME_COPY.discard.title);
    await press(FRAME_COPY.discard.stay);
    expect(question()).toBeNull();
    expect(box().value).toBe("Chữ đang viết dở");
    await press("Đóng");
    await press(FRAME_COPY.discard.discard);
    expect(drawer()).toBeNull();
    await open();
    expect(box().value).toBe(PRICE);
    expect(posts()).toEqual([]);
  });

  it("a box that was emptied has nothing to lose: it closes at once", async () => {
    show();
    await open();
    write("  ");
    await press("Đóng");
    expect(question(), "asked about no words").toBeNull();
    expect(drawer()).toBeNull();
  });

  it("Esc asks as «Đóng» does, and the focus goes back to the row", async () => {
    show();
    await open("l-002", false);
    fireEvent.keyDown(box(), { key: "Escape" });
    await pass(400);
    expect(drawer()).toBeNull();
    expect(document.activeElement, "focus lost").toBe(messageOf("l-002"));
    await open("l-002", false);
    write("Chữ đang viết dở");
    fireEvent.keyDown(box(), { key: "Escape" });
    await pass(50);
    expect(question()).not.toBeNull();
  });

  it("a price that changed meanwhile: untouched words follow it, changed ones stay", async () => {
    const screenOf = show();
    await open();
    screenOf.rerender(page(queueAt(5_900_000_000)));
    await pass();
    expect(box().value).toBe(NEW_PRICE);
    write("Chữ của tôi");
    screenOf.rerender(page(queueAt()));
    await pass();
    expect(box().value).toBe("Chữ của tôi");
  });

  it("two owners: one box each, and closing asks about either", async () => {
    answers["GET /asks/l-001"] = says(view({ owners: [A, B] }));
    answers["GET /asks/l-001?owner=c-b"] = says(view({ owners: [A, B], contactId: "c-b" }));
    answers["GET /asks/l-001?owner=c-a"] = answers["GET /asks/l-001"]!;
    show();
    await open();
    write("Cho người thứ nhất");
    fireEvent.click(screen.getByRole("tab", { name: "[Tên] B" }));
    await pass(50);
    expect(drawer()?.textContent).toContain("S1.01-0901 · [Tên] B");
    expect(box().value, "draft crossed owners").toBe(PRICE);
    await press("Đóng");
    expect(question()).not.toBeNull();
    await press(FRAME_COPY.discard.stay);
    fireEvent.click(screen.getByRole("tab", { name: "[Tên] A" }));
    await pass(50);
    expect(box().value).toBe("Cho người thứ nhất");
    fireEvent.click(screen.getByRole("tab", { name: "[Tên] B" }));
    await pass(50);
    await press("Gửi");
    expect(posts()[0]!.body!.contactId).toBe("c-b");
  });
});

describe("another session", () => {
  const OTHERS = [
    ["another person", "u2 co-a"],
    ["another brokerage", "u co-b"],
  ] as const;

  it.each(OTHERS)("%s: the open drawer is not theirs, whatever their list is", async (_, next) => {
    answers["GET /asks/l-001"] = says(view({}, { entries: [into()] }));
    for (const queue of [EMPTY, queueAt()]) {
      const screenOf = show();
      await open();
      expect(drawer()?.textContent).toContain("Vẫn giá cũ em nhé.");
      screenOf.rerender(pageOf(next, ready(queue)));
      await pass(400);
      expect(drawer(), "the drawer of the session before").toBeNull();
      screenOf.rerender(pageOf(next, ready(queueAt())));
      await pass(400);
      expect(drawer(), "opened by itself").toBeNull();
      cleanup();
    }
  });

  it.each(OTHERS)("%s after the page could not be read: no drawer comes back", async (_, next) => {
    const screenOf = show();
    await open();
    write("Chữ đang gõ");
    screenOf.rerender(pageOf("u co-a", { kind: "unreadable" }));
    await pass(400);
    screenOf.rerender(pageOf(next, ready(EMPTY)));
    await pass(400);
    expect(drawer(), "the drawer of the session before").toBeNull();
    // Going back does not bring it either: its words went with the session.
    screenOf.rerender(page(queueAt()));
    await pass(400);
    expect(drawer(), "opened by itself").toBeNull();
  });

  it.each(OTHERS)(
    "%s: how a question of before ended is nobody's here, and its mark is gone",
    async (_, next) => {
      const screenOf = show();
      await open();
      await press("Gửi");
      expect(markOn("l-001")).toBe("Đang gửi");
      answers["GET /tasks/t-1"] = says({ state: "not-done", why: "unit-moved" });
      calls = [];
      screenOf.rerender(pageOf(next, ready(queueAt()), null));
      await pass(20_000);
      expect(markOn("l-001"), "a mark of the session before").toBeNull();
      expect(
        calls.filter(({ call }) => call.includes("/tasks/")),
        "asked about in another session",
      ).toEqual([]);
      expect(notifyResult, "told in another session").not.toHaveBeenCalled();
    },
  );

  it.each(OTHERS)(
    "%s before the page is read anew: the marks it was read with are shown to nobody",
    async (_, next) => {
      const asks: AsksView = { ...ASKS, marks: { "l-001": { kind: "waiting", at: AT } } };
      answers["GET /asks"] = says({}, 500);
      setWidth(false);
      const screenOf = render(pageOf("u co-a", ready(queueAt()), asks));
      expect(markOn("l-001")).toContain("chờ chủ nhà");
      screenOf.rerender(pageOf(next, ready(queueAt()), asks));
      await pass(400);
      expect(markOn("l-001"), "a mark of the session before").toBeNull();
    },
  );

  it.each(OTHERS)(
    "%s after the page was read again: its marks are shown to nobody",
    async (_, next) => {
      const waitsOn = (id: string): AsksView => ({
        ...ASKS,
        marks: { [id]: { kind: "waiting", at: AT } },
      });
      answers["GET /asks"] = says({}, 500);
      setWidth(false);
      const screenOf = render(pageOf("u co-a", ready(queueAt()), { ...ASKS, marks: {} }));
      const again = waitsOn("l-001");
      screenOf.rerender(pageOf("u co-a", ready(queueAt()), again));
      await pass(400);
      expect(markOn("l-001")).toContain("chờ chủ nhà");
      screenOf.rerender(pageOf(next, ready(queueAt()), again));
      await pass(400);
      expect(markOn("l-001"), "a mark of the session before").toBeNull();
      // What is read for the new session is shown.
      screenOf.rerender(pageOf(next, ready(queueAt()), waitsOn("l-002")));
      await pass(400);
      expect(markOn("l-002")).toContain("chờ chủ nhà");
    },
  );

  it.each(OTHERS)(
    "%s while it is asked how a question ended: the answer is told to nobody",
    async (_, next) => {
      const screenOf = show();
      await open();
      await press("Gửi");
      let answer: (response: Response) => void = () => {};
      answers["GET /tasks/t-1"] = () => new Promise<Response>((done) => (answer = done));
      await pass(4_000);
      expect(calls.map(({ call }) => call)).toContain("GET /tasks/t-1");
      screenOf.rerender(pageOf(next, ready(queueAt())));
      await pass(400);
      answer(Response.json({ state: "not-done", why: "refused" }));
      await pass(400);
      expect(notifyResult, "told in another session").not.toHaveBeenCalled();
    },
  );

  it.each(OTHERS)(
    "%s while a press is on its way: its answer changes nothing here",
    async (_, next) => {
      const screenOf = show();
      let answer: (response: Response) => void = () => {};
      answers["POST /asks/l-001"] = () => new Promise<Response>((done) => (answer = done));
      await open();
      await press("Gửi");
      screenOf.rerender(pageOf(next, ready(queueAt())));
      await pass(400);
      answer(Response.json({ error: "conflict", why: "unit-moved" }, { status: 409 }));
      await pass(400);
      expect(notifyResult, "told in another session").not.toHaveBeenCalled();
      expect([markOn("l-001"), drawer()]).toEqual([null, null]);
    },
  );

  it.each([
    ["signed out: told to nobody", "told after they signed out", null, []],
    [
      "on another screen of theirs: told that it did not go",
      "it did not go, and they are not told",
      <InboxDrafts key="shell" owner="u co-a">
        <p>Kho hàng</p>
      </InboxDrafts>,
      [[{ message: expect.stringContaining("S1.01-0901") }]],
    ],
  ])("a press is on its way and they are %s", async (_, wrong, next, said) => {
    const shell = (inside: ReactNode) => <main>{inside}</main>;
    setWidth(false);
    const today = (
      <InboxDrafts key="shell" owner="u co-a">
        <SessionRoles roles={["ListAgent"]}>
          <TodayScreen state={ready(queueAt())} asks={ASKS} company={COMPANY} />
        </SessionRoles>
      </InboxDrafts>
    );
    const screenOf = render(shell(today));
    let answer: (response: Response) => void = () => {};
    answers["POST /asks/l-001"] = () => new Promise<Response>((done) => (answer = done));
    await open();
    await press("Gửi");
    screenOf.rerender(shell(next));
    await pass(400);
    answer(Response.json({ error: "conflict", why: "unit-moved" }, { status: 409 }));
    await pass(400);
    expect(notifyResult.mock.calls, wrong).toEqual(said);
  });
});

describe("while it is open", () => {
  it("the unit leaves Today, and comes back: the drawer stays with what was typed, and asks before it drops it", async () => {
    const screenOf = show();
    await open();
    write("Chữ đang gõ");
    screenOf.rerender(page(without("l-001")));
    await pass(400);
    expect(drawer(), "the drawer went with the row").not.toBeNull();
    expect(drawer()?.textContent).toContain("S1.01-0901");
    expect(box().value).toBe("Chữ đang gõ");
    screenOf.rerender(page(queueAt()));
    await pass(400);
    expect(box().value).toBe("Chữ đang gõ");
    screenOf.rerender(page(without("l-001")));
    await press("Đóng");
    expect(question(), "closed without a question").not.toBeNull();
    await press(FRAME_COPY.discard.discard);
    expect(drawer()).toBeNull();
    screenOf.rerender(page(queueAt()));
    await pass(400);
    expect(drawer(), "opened by itself").toBeNull();
  });

  it("the page cannot be read for a while: the drawer comes back with what was typed", async () => {
    const screenOf = show();
    await open();
    write("Chữ đang gõ");
    screenOf.rerender(pageOf("u co-a", { kind: "unreadable" }));
    await pass(400);
    expect(drawer()).toBeNull();
    screenOf.rerender(page(EMPTY));
    await pass(400);
    expect(box().value, "typed words were lost").toBe("Chữ đang gõ");
  });

  it.each([
    ["the next row's button", without("l-001"), () => messageOf("l-002")],
    ["the last one", without("l-001", "l-002"), () => messageOf("l-003")],
  ])(
    "closed after its unit left Today, the focus goes to %s",
    async (_, left: TodayQueue, to: () => HTMLElement) => {
      const screenOf = show();
      await open();
      screenOf.rerender(page(left));
      await pass(400);
      await press("Đóng");
      await pass(400);
      expect(drawer()).toBeNull();
      expect(document.activeElement, "focus lost").toBe(to());
    },
  );

  it("closed after no unit is left, the focus goes to the first thing to press on the page", async () => {
    setWidth(false);
    const framed = (queue: TodayQueue) => <main tabIndex={-1}>{page(queue)}</main>;
    const screenOf = render(framed(queueAt()));
    await open();
    screenOf.rerender(framed(EMPTY));
    await pass(400);
    await press("Đóng");
    await pass(400);
    expect(drawer()).toBeNull();
    const first = screen.getByRole("main").querySelector("a, button");
    expect(first).not.toBeNull();
    expect(document.activeElement, "focus lost").toBe(first);
  });

  it("another owner comes first in the list: the drawer, its words and the press stay with the one it opened on", async () => {
    const first = { contactId: "c-0", name: "[Tên] 0" };
    show();
    await open();
    write("Đang gõ dở");
    answers["GET /asks/l-001"] = says(view({ owners: [first, A], contactId: first.contactId }));
    answers["GET /asks/l-001?owner=c-a"] = says(view({ owners: [first, A] }));
    await pass(3_100);
    expect(drawer()?.textContent).toContain("S1.01-0901 · [Tên] A");
    expect(screen.getAllByRole("tab")).toHaveLength(2);
    expect(box().value, "the words went under another name").toBe("Đang gõ dở");
    await press("Gửi");
    expect(posts()[0]!.body).toMatchObject({ contactId: "c-a", text: "Đang gõ dở" });
  });

  describe("the owner is two people on the network, and the other one writes", () => {
    const FIRST = "Em cứ nhắn số này.";
    const OTHER = "Ai đấy ạ?";
    const of = (conversationId: string, text: string) =>
      view({}, { conversationId, entries: [into({ id: `e-${conversationId}`, text })] });
    /** The door as it is: a reading that names a conversation is answered about that one, and any other about whoever wrote last. */
    const twoPeople = (over: { "v-b"?: AskView } = {}) => {
      let last = "v-b";
      answers["GET /asks/l-001"] = () => {
        const talk = calls.at(-1)!.talk ?? last;
        return Response.json(talk === "v-b" ? (over["v-b"] ?? of("v-b", FIRST)) : of("v-a", OTHER));
      };
      return () => void (last = "v-a");
    };

    it("while words are being typed: the drawer stays with whom it shows, and so does the press", async () => {
      const otherWrites = twoPeople();
      show();
      await open();
      write("Chữ đang gõ");
      otherWrites();
      await pass(6_100);
      expect(drawer()?.textContent, "the drawer moved to somebody else by itself").toContain(FIRST);
      expect(drawer()?.textContent).not.toContain(OTHER);
      expect(box().value).toBe("Chữ đang gõ");
      await press("Gửi");
      expect(
        posts().map(({ body }) => body),
        "sent to somebody not shown",
      ).toMatchObject([{ conversationId: "v-b", contactId: "c-a", text: "Chữ đang gõ" }]);
    });

    it("closed and opened again: it is with whoever wrote last, and the press goes there", async () => {
      const otherWrites = twoPeople();
      show();
      await open();
      otherWrites();
      await press("Đóng");
      await pass(400);
      await open();
      expect(drawer()?.textContent).toContain(OTHER);
      await press("Gửi");
      expect(posts()[0]!.body).toMatchObject({ conversationId: "v-a" });
    });

    it("the answer was lost, and the drawer opened again is with the other one: the same press, and it says who was written to", async () => {
      const otherWrites = twoPeople();
      answers["POST /asks/l-001"] = lostNet;
      show();
      await open();
      write("Căn mình còn bán không ạ?");
      await press("Gửi");
      await pass(3_000);
      await press("Đóng");
      otherWrites();
      await open();
      expect(drawer()?.textContent).toContain(OTHER);
      const entry = out({ text: "Căn mình còn bán không ạ?" });
      answers["POST /asks/l-001"] = says({ entry, taskId: "t-1", elsewhere: true });
      await press("Gửi");
      expect(posts().at(-1)!.body).toMatchObject({ conversationId: "v-a" });
      expect(new Set(posts().map(({ body }) => body!.requestId)).size, "a second message").toBe(1);
      expect(drawer()?.textContent, "it looks as though the one shown was written to").toContain(
        "Tin này đã lưu từ lần bấm trước, ở cuộc trò chuyện khác của chủ nhà này. Lần bấm này không gửi thêm.",
      );
      expect(drawer()?.textContent, "it stands among the words of the other one").not.toContain(
        "Căn mình còn bán không ạ?",
      );
      expect(box().value, "the next press would send it again").toBe("");
      expect(markOn("l-001")).toBe("Đã nhắn 09:30 · chờ chủ nhà");
    });

    it("the one it shows is this owner's no longer: no box, the words are there to copy, and nobody takes their place", async () => {
      const over: { "v-b"?: AskView } = {};
      const otherWrites = twoPeople(over);
      show();
      await open();
      write("Chữ đang gõ");
      otherWrites();
      over["v-b"] = view({}, { conversationId: null, block: "locked" });
      answers["POST /asks/l-001"] = says({ error: "conflict", why: "locked" }, 409);
      await press("Gửi");
      await pass(3_100);
      expect(screen.queryByRole("button", { name: "Gửi" })).toBeNull();
      expect(drawer()?.textContent).toContain("Chưa gửi được lúc này.");
      expect(drawer()?.textContent, "the words are gone").toContain("Chữ đang gõ");
      expect(drawer()?.textContent, "somebody else took their place").not.toContain(OTHER);
    });
  });

  describe("the owner it is with is one no longer", () => {
    const left = (owners: { contactId: string; name: string }[]) =>
      says({ error: "conflict", why: "not-owner", owners }, 409);
    const LEFT = "[Tên] A không còn là chủ của căn này.";

    it("said, nothing can be sent, what was typed can be copied, and a person chooses who is next", async () => {
      answers["GET /asks/l-001"] = says(view({}, { entries: [into()] }));
      show();
      await open();
      write("Đang gõ dở");
      answers["GET /asks/l-001?owner=c-a"] = left([B]);
      answers["GET /asks/l-001?owner=c-b"] = says(view({ owners: [B], contactId: "c-b" }));
      answers["GET /asks/l-001"] = answers["GET /asks/l-001?owner=c-b"];
      // Read again and again: whoever is first in the list now is still not chosen for the person.
      await pass(10_000);
      expect(drawer()?.textContent).toContain(`${LEFT} Chọn người khác để nhắn.`);
      expect(drawer()?.textContent, "the drawer went to another owner by itself").toContain(
        "S1.01-0901 · [Tên] A",
      );
      expect(drawer()?.textContent, "words of somebody who is no owner").not.toContain(
        "Vẫn giá cũ",
      );
      expect(screen.queryByRole("button", { name: "Gửi" })).toBeNull();
      expect(box().readOnly).toBe(true);
      expect(box().value).toBe("Đang gõ dở");
      const next = screen.getByRole("tab", { name: "[Tên] B" });
      expect(next.getAttribute("aria-selected")).toBe("false");
      fireEvent.click(next);
      await pass(50);
      const [writing, kept] = screen.getAllByRole<HTMLTextAreaElement>("textbox");
      expect(kept!.value, "typed words were lost").toBe("Đang gõ dở");
      expect(writing!.value, "draft crossed owners").toBe(PRICE);
      await press("Gửi");
      expect(posts().map(({ body }) => body!.contactId)).toEqual(["c-b"]);
    });

    it("nobody else to write to: said, with no box and no choice", async () => {
      show();
      await open();
      answers["GET /asks/l-001?owner=c-a"] = left([]);
      await pass(3_100);
      expect(drawer()?.textContent).toContain(LEFT);
      expect(drawer()?.textContent).not.toContain("Chọn người khác");
      expect(screen.queryByRole("textbox")).toBeNull();
      expect(screen.queryByRole("tab")).toBeNull();
    });

    it("the next one chosen is an owner no longer either: said so, and the first words are still there", async () => {
      answers["GET /asks/l-001"] = says(view({ owners: [A, B] }));
      show();
      await open();
      write("Đang gõ dở");
      answers["GET /asks/l-001?owner=c-b"] = left([{ contactId: "c-c", name: "[Tên] C" }]);
      fireEvent.click(screen.getByRole("tab", { name: "[Tên] B" }));
      await pass(50);
      expect(drawer()?.textContent).toContain(
        "Người vừa chọn không còn là chủ của căn này. Chọn người khác để nhắn.",
      );
      expect(drawer()?.textContent).not.toContain("chưa có chủ nhà nào");
      expect(screen.getAllByRole("tab").map((tab) => tab.textContent)).toEqual(["[Tên] C"]);
      expect(box().value, "typed words were out of sight").toBe("Đang gõ dở");
    });

    it("still an owner, whose number was taken out: said as that", async () => {
      show();
      await open();
      answers["GET /asks/l-001?owner=c-a"] = says(
        { error: "conflict", why: "no-number", owners: [B] },
        409,
      );
      await pass(3_100);
      expect(drawer()?.textContent).toContain(
        "[Tên] A không còn số nào để nhắn. Chọn người khác để nhắn.",
      );
      expect(drawer()?.textContent).not.toContain("không còn là chủ");
    });

    it("found out by the press: nobody is told that the unit went", async () => {
      show();
      await open();
      write("Đang gõ dở");
      answers["POST /asks/l-001"] = says({ error: "conflict", why: "not-owner" }, 409);
      answers["GET /asks/l-001?owner=c-a"] = left([B]);
      await press("Gửi");
      expect(drawer()?.textContent).toContain(LEFT);
      expect(box().value).toBe("Đang gõ dở");
      expect(notifyResult).not.toHaveBeenCalled();
      expect(markOn("l-001")).toBeNull();
    });

    it("an owner again: the box and the words are back", async () => {
      show();
      await open();
      write("Đang gõ dở");
      answers["GET /asks/l-001?owner=c-a"] = left([B]);
      await pass(3_100);
      answers["GET /asks/l-001?owner=c-a"] = says(view());
      await pass(3_100);
      expect(drawer()?.textContent).not.toContain(LEFT);
      expect(box().readOnly).toBe(false);
      expect(box().value).toBe("Đang gõ dở");
    });
  });

  it("an answer that was lost is looked for until it is known, though the drawer was closed", async () => {
    answers["POST /asks/l-001"] = says({}, 500);
    show();
    await open();
    await press("Gửi");
    await press("Đóng");
    answers["GET /asks"] = says({ ...ASKS, marks: { "l-001": { kind: "unclear", at: AT } } });
    await pass(60_000);
    expect(markOn("l-001")).toBe("Chưa rõ tin đã đi chưa");
    answers["GET /asks"] = says({ ...ASKS, marks: { "l-001": { kind: "waiting", at: AT } } });
    await pass(15_000);
    expect(markOn("l-001")).toBe("Đã nhắn 09:30 · chờ chủ nhà");
  });

  it.each([
    ["the number changed", { error: "conflict", why: "number-changed" }, 409],
    ["the receiver owns it no longer", { error: "conflict", why: "not-owner" }, 409],
    ["the right is gone", { error: "forbidden" }, 403],
  ])("refused after the drawer was closed (%s): said once", async (_name, body, status) => {
    let done: (answer: Response) => void = () => {};
    answers["POST /asks/l-001"] = () => new Promise<Response>((answer) => (done = answer));
    show();
    await open();
    await press("Gửi");
    await press("Đóng");
    done(Response.json(body, { status }));
    await pass(400);
    expect(notifyResult.mock.calls).toEqual([[{ message: "Tin hỏi về căn S1.01-0901 chưa đi." }]]);
    expect(markOn("l-001")).toBeNull();
  });

  it("refused while another owner is in the drawer: said once, and the box of that one is as it was", async () => {
    let done: (answer: Response) => void = () => {};
    answers["GET /asks/l-001"] = says(view({ owners: [A, B] }));
    answers["GET /asks/l-001?owner=c-b"] = says(view({ owners: [A, B], contactId: "c-b" }));
    answers["POST /asks/l-001"] = () => new Promise<Response>((answer) => (done = answer));
    show();
    await open();
    await press("Gửi");
    fireEvent.click(screen.getByRole("tab", { name: "[Tên] B" }));
    await pass(50);
    done(Response.json({ error: "conflict", why: "number-changed" }, { status: 409 }));
    await pass(400);
    expect(notifyResult.mock.calls).toEqual([[{ message: "Tin hỏi về căn S1.01-0901 chưa đi." }]]);
    expect(box().value).toBe(PRICE);
    expect(drawer()?.textContent).toContain("S1.01-0901 · [Tên] B");
  });

  it("refused after another owner was looked at and the first one is back: their new box says nothing, so it is said once", async () => {
    let done: (answer: Response) => void = () => {};
    answers["GET /asks/l-001"] = says(view({ owners: [A, B] }));
    answers["GET /asks/l-001?owner=c-a"] = says(view({ owners: [A, B] }));
    answers["GET /asks/l-001?owner=c-b"] = says(view({ owners: [A, B], contactId: "c-b" }));
    answers["POST /asks/l-001"] = () => new Promise<Response>((answer) => (done = answer));
    show();
    await open();
    await press("Gửi");
    for (const name of ["[Tên] B", "[Tên] A"]) {
      fireEvent.click(screen.getByRole("tab", { name }));
      await pass(50);
    }
    done(Response.json({ error: "conflict", why: "conflict" }, { status: 409 }));
    await pass(400);
    expect(notifyResult.mock.calls).toEqual([[{ message: "Tin hỏi về căn S1.01-0901 chưa đi." }]]);
  });

  describe("stored while other words were being typed: they stay, and so does their drawer", () => {
    let done: (answer: Response) => void;
    const stored = async () => {
      done(Response.json({ entry: out({ delivery: "sending" }), taskId: "t-1" }));
      await pass(400);
    };
    beforeEach(() => {
      answers["POST /asks/l-001"] = () => new Promise<Response>((answer) => (done = answer));
      answers["GET /asks/l-001"] = says(view({ owners: [A, B] }));
      answers["GET /asks/l-001?owner=c-a"] = says(view({ owners: [A, B] }));
      answers["GET /asks/l-001?owner=c-b"] = says(view({ owners: [A, B], contactId: "c-b" }));
    });
    const kept = async (words: string) => {
      expect(box().value, "words lost").toBe(words);
      expect(markOn("l-001")).toBe("Đang gửi");
      await press("Đóng");
      expect(question(), "closed without a question").not.toBeNull();
    };

    it("in the same drawer", async () => {
      show();
      await open();
      await press("Gửi");
      write("Câu khác hẳn");
      await stored();
      await kept("Câu khác hẳn");
    });

    it("after what went: only what went leaves the box", async () => {
      show();
      await open();
      write("Còn bán không ạ?");
      await press("Gửi");
      write("Còn bán không ạ? Giá có đổi không?");
      await stored();
      await kept("Giá có đổi không?");
    });

    it("the same words once more: what went leaves the box once", async () => {
      show();
      await open();
      write("Dạ alo");
      await press("Gửi");
      write("Dạ alo Dạ alo anh ơi");
      await stored();
      await kept("Dạ alo anh ơi");
    });

    it("the unit went, and only the other owner's words are left: said once, and they can be copied", async () => {
      show();
      await open();
      await press("Gửi");
      fireEvent.click(screen.getByRole("tab", { name: "[Tên] B" }));
      await pass(50);
      write("Chữ cho B");
      answers["GET /asks/l-001?owner=c-b"] = says({ error: "not-found" }, 404);
      done(Response.json({ error: "conflict", why: "unit-moved" }, { status: 409 }));
      await pass(4_000);
      expect(notifyResult.mock.calls).toEqual([
        [{ message: "Tin chưa đi: bạn không còn giữ căn S1.01-0901." }],
      ]);
      expect(drawer(), "the drawer went with the words").not.toBeNull();
      expect(box().value).toBe("Chữ cho B");
      expect(screen.queryByRole("button", { name: "Gửi" }), "a way to send").toBeNull();
      await press("Đóng");
      expect(question(), "closed without a question").not.toBeNull();
    });

    it("in the drawer opened anew", async () => {
      show();
      await open();
      await press("Gửi");
      await press("Đóng");
      await open();
      write("Câu khác hẳn");
      await stored();
      await kept("Câu khác hẳn");
    });

    it("for the other owner", async () => {
      show();
      await open();
      await press("Gửi");
      fireEvent.click(screen.getByRole("tab", { name: "[Tên] B" }));
      await pass(50);
      write("Chữ cho B");
      await stored();
      await kept("Chữ cho B");
    });

    it("the words for the other owner put back as they were: nothing is left to ask about", async () => {
      show();
      await open();
      await press("Gửi");
      fireEvent.click(screen.getByRole("tab", { name: "[Tên] B" }));
      await pass(50);
      write("Chữ cho B");
      await stored();
      write(PRICE);
      await press("Đóng");
      expect(question(), "asked about words that went").toBeNull();
      expect(drawer()).toBeNull();
    });

    it("nothing else was typed: the drawer opened anew closes, and what went is not in it the next time", async () => {
      show();
      await open();
      write("Còn bán không ạ?");
      await press("Gửi");
      await press("Đóng");
      await open();
      await stored();
      expect(drawer()).toBeNull();
      await open();
      expect(box().value).toBe(PRICE);
    });
  });

  it("the answer to a press about one unit leaves the drawer of another alone", async () => {
    let done: (answer: Response) => void = () => {};
    answers["POST /asks/l-001"] = () => new Promise<Response>((answer) => (done = answer));
    show();
    await open();
    await press("Gửi");
    await press("Đóng");
    await open("l-002");
    write("Đang gõ cho căn hai");
    done(Response.json({ entry: out({ delivery: "sending" }), taskId: "t-1" }));
    await pass(400);
    expect(drawer()?.textContent).toContain("S1.01-0902");
    expect(box().value).toBe("Đang gõ cho căn hai");
    expect(question()).toBeNull();
    expect(markOn("l-001")).toBe("Đang gửi");
  });
});

describe("what the row says of a press", () => {
  it.each<[string, Partial<Extract<EntryView, { kind: "out" }>>, string]>([
    ["did not go", { delivery: "not-sent", why: "offline" }, "Chưa đi"],
    ["nobody knows", { delivery: "unclear" }, "Chưa rõ tin đã đi chưa"],
  ])("%s", async (_name, entry, mark) => {
    answers["POST /asks/l-001"] = says({ entry: out(entry), taskId: "t-1" });
    show();
    await open();
    await press("Gửi");
    expect(markOn("l-001")).toBe(mark);
  });

  it("stored, though the conversation is no longer this person's to read: how it ended is asked of its task", async () => {
    answers["POST /asks/l-001"] = says({ entry: null, taskId: "t-1" });
    show();
    await open();
    await press("Gửi");
    expect(drawer()).toBeNull();
    expect(markOn("l-001")).toBe("Đang gửi");
    answers["GET /asks"] = says({ ...ASKS, reach: ["l-002", "l-003"] });
    answers["GET /asks/l-001"] = says({ error: "not-found" }, 404);
    answers["GET /tasks/t-1"] = says({ state: "done" });
    await pass(60_000);
    expect(notifyResult, "told that a message which went did not").not.toHaveBeenCalled();
    expect(refresh).toHaveBeenCalledOnce();
  });
});

describe("nothing can be sent now", () => {
  it.each<[string, Partial<AskView>, Partial<AskView["talk"]>, string]>([
    [
      "lost",
      { channel: { state: "lost", since: "2026-12-25T09:12:00+07:00" } },
      { block: "lost", waits: true },
      "Zalo của sàn mất kết nối từ 09:12, đang tự nối lại.",
    ],
    [
      "expired",
      { channel: { state: "expired", admins: ["[Tên]"] } },
      { block: "expired", waits: true },
      "Zalo của sàn đã hết phiên. Nhờ Quản trị sàn [Tên] quét lại mã ở Cài đặt › Zalo của sàn.",
    ],
  ])(
    "%s: the words stay in the box, a line stands where the button was",
    async (_n, of, talk, why) => {
      answers["GET /asks/l-001"] = says(view(of, talk));
      show();
      await open();
      expect(box().value).toBe(PRICE);
      expect(drawer()?.textContent).toContain(why);
      expect(screen.queryByRole("button", { name: "Gửi" })).toBeNull();
    },
  );

  it("the owner never wrote: no box, and the row keeps its own button", async () => {
    answers["GET /asks/l-001"] = says(view({}, { conversationId: null, block: "never-wrote" }));
    show();
    await open();
    expect(screen.queryByRole("textbox")).toBeNull();
    expect(drawer()?.textContent).toContain("Chủ nhà nhắn tới Zalo của sàn thì tin hiện ở đây.");
  });
});

// Every end a door has, against what the person sees: a screen that says something else than what happened is what the first
// reading of this row found five times. The same table stands in the record: bang-ket-cuc.md.
describe("what a door answers, and what the drawer says of it", () => {
  const problem = (error: string, status: number, more: object = {}) =>
    says({ error, ...more }, status);
  const EXPIRED = "Phiên đăng nhập đã hết hạn.";
  const NOT_MINE = "Bạn không còn giữ căn của chủ nhà này.";
  const NO_RIGHT = "Bạn không còn quyền nhắn chủ nhà này.";
  const COPY_FIRST = `${EXPIRED} Chữ bạn viết còn ở đây: chép lại trước khi đăng nhập lại.`;
  const NOT_READ = "Chưa lấy được tin mới";
  type End = [name: string, answer: () => Response, says: string, box: boolean, send: boolean];

  const seen = ([, , sentence, hasBox, send]: End) => {
    expect(drawer()?.textContent).toContain(sentence);
    expect(screen.queryAllByRole("textbox"), "the box").toHaveLength(hasBox ? 1 : 0);
    expect(screen.queryAllByRole("button", { name: "Gửi" }), "the button").toHaveLength(
      send ? 1 : 0,
    );
  };

  const OPENING: End[] = [
    ["signed out", problem("unauthenticated", 401), `${EXPIRED} Bạn đăng nhập lại`, false, false],
    ["no right", problem("forbidden", 403), NO_RIGHT, false, false],
    ["another keeper", problem("not-found", 404), NOT_MINE, false, false],
    [
      "no owner to write to",
      problem("conflict", 409, { why: "not-owner", owners: [] }),
      "Căn này chưa có chủ nhà nào để nhắn.",
      false,
      false,
    ],
    ["the server failed", problem("server-error", 500), NOT_READ, false, false],
    ["no network", lostNet, NOT_READ, false, false],
  ];
  it.each(OPENING)("opening it: %s", async (...end) => {
    answers["GET /asks/l-001"] = end[1];
    show();
    await open();
    seen(end);
  });

  const WHILE_OPEN: End[] = [
    ["signed out", problem("unauthenticated", 401), COPY_FIRST, true, false],
    ["no right", problem("forbidden", 403), NO_RIGHT, true, false],
    ["another keeper", problem("not-found", 404), NOT_MINE, true, false],
    // Nothing is claimed about now: a press asks the server.
    ["the server failed", problem("server-error", 500), "S1.01-0901 · [Tên] A", true, true],
    ["no network", lostNet, "S1.01-0901 · [Tên] A", true, true],
  ];
  it.each(WHILE_OPEN)("while it is open: %s, and the words stay", async (...end) => {
    show();
    await open();
    write("Đang gõ dở");
    answers["GET /asks/l-001?owner=c-a"] = end[1];
    await pass(3_100);
    seen(end);
    expect(box().value).toBe("Đang gõ dở");
  });

  // What stops this owner from being written to is read again after the press, and stands where the box was.
  const blocked = (block: AskView["talk"]["block"], talk: Partial<AskView["talk"]> = {}) =>
    says(view({}, { block, ...talk }));
  const rule = (why: string) => problem("conflict", 409, { why });
  const PRESSED: [...End, after: (() => Response) | null][] = [
    ["signed out", problem("unauthenticated", 401), COPY_FIRST, true, true, null],
    [
      "signed out, and the next reading says so too",
      problem("unauthenticated", 401),
      COPY_FIRST,
      true,
      false,
      problem("unauthenticated", 401),
    ],
    ["no right", problem("forbidden", 403), NO_RIGHT, true, false, problem("forbidden", 403)],
    [
      "the number changed",
      rule("number-changed"),
      "Số của chủ nhà đã đổi.",
      true,
      false,
      blocked("number-changed", { find: "phone" as never }),
    ],
    [
      "the brokerage changed its number",
      rule("old-account"),
      "Cuộc này thuộc số Zalo trước của sàn.",
      true,
      false,
      blocked("old-account"),
    ],
    [
      "not sure who it is",
      rule("locked"),
      "Chưa gửi được lúc này.",
      true,
      false,
      blocked("locked"),
    ],
    [
      "they never wrote",
      rule("never-wrote"),
      "Chủ nhà nhắn tới Zalo của sàn thì tin hiện ở đây.",
      true,
      false,
      blocked("never-wrote", { conversationId: null }),
    ],
    [
      "a rule refused it, and the reading after it was lost",
      rule("number-changed"),
      "Chưa gửi được lúc này. Chữ bạn viết còn nguyên.",
      true,
      true,
      lostNet,
    ],
    ["the server failed", problem("server-error", 500), "Chưa rõ đã lưu chưa.", true, true, null],
  ];
  it.each(PRESSED)("a press: %s; what was typed is still there", async (...end) => {
    const after = end[5];
    show();
    await open();
    write("Đang gõ dở");
    answers["POST /asks/l-001"] = end[1];
    if (after) answers["GET /asks/l-001?owner=c-a"] = after;
    await press("Gửi");
    seen(end.slice(0, 5) as End);
    expect(box().value, "typed words were lost").toBe("Đang gõ dở");
    expect(drawer()?.textContent, "told to try again").not.toContain("bạn thử lại");
    expect(notifyResult).not.toHaveBeenCalled();
  });
});
