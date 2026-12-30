// @vitest-environment jsdom
// Row ZL-5, E2 and E7 in the drawer: an owner who has not written to the brokerage. What stands in place of the box to write in, which
// buttons there are, and what opens the box. The sentences and the two buttons are ZL-4's own.
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { FRAME_COPY } from "@/components/templates/frame-copy";
import type { Listing } from "@/generated/ontology";
import { SessionRoles } from "@/modules/identity/ui";
import type { TodayQueue } from "@/modules/listings";
import type { AsksView, AskView } from "@/modules/messaging";
import { InboxDrafts } from "@/modules/messaging/ui";
import { INBOX_COPY } from "@/modules/messaging/ui/inbox/copy";
import { TodayScreen } from "@/modules/workspace/ui/today-screen";

import { setWidth } from "./hom-nay-kho";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }));

const NOW = "2026-12-25T10:00:00+07:00";
const unit: Listing = {
  ...{ id: "l-1", companyId: "co-a", buildingName: "[Tên]", unitNumber: "A-01" },
  ...{ standardStatus: "Active", listPrice: 5_710_000_000, listAgentKey: "agent-a", version: 1 },
};
const QUEUE: TodayQueue = {
  ...{ held: 1, due: 1 },
  items: [{ listing: unit, heldDays: 31, reason: "price-held", revealedAt: null }],
};
const ASKS: AsksView = { zalo: "connected", reach: ["l-1"], marks: {} };

type Call = { method: string; path: string; body?: unknown };
const doors = { calls: [] as Call[], answers: {} as Record<string, unknown> };
const asked = (call: string) =>
  doors.calls.filter(({ method, path }) => `${method} ${path}` === call);
const pass = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms));
const row = (id: string) => document.querySelector<HTMLElement>(`[data-listing="${id}"]`)!;
const writeButton = (id: string) =>
  within(row(id)).queryByRole("button", { name: /^Nhắn · /, hidden: true });

type Zalo = NonNullable<AskView["zalo"]>;
type Relation = NonNullable<Zalo["relations"]>[string];
type Invitation = NonNullable<Relation["invitation"]>;
const NEVER: Relation = { known: "never", relation: "unknown", missed: false, talked: false };
const person = (relation: Relation["relation"], more: Partial<Relation> = {}): Relation => ({
  ...NEVER,
  ...{ known: "person", conversationId: "c-1", relation },
  ...more,
});
const invited = (
  state: Invitation["state"],
  more: Partial<Invitation> = {},
): Partial<Relation> => ({
  invitation: {
    ...{
      state,
      at: "2026-12-24T03:00:00.000Z",
      by: "[Tên] E",
      mine: false,
      held: true,
      lookedSince: false,
    },
    ...more,
  },
});
const A = { contactId: "o-1", name: "[Tên] A" };
const ADMIN = "Nhờ Quản trị sàn [Tên] Q quét lại mã";
type Of = {
  offer?: Partial<Zalo["offer"]>;
  talk?: Partial<AskView["talk"]>;
  last?: AskView["last"];
};
function view(relation: Relation | null, { offer, talk, last }: Of = {}): AskView {
  const state = offer?.state ?? "connected";
  return {
    ...{ owners: [A], contactId: A.contactId, shared: false },
    channel: { state, ...(state === "expired" && { admins: ["[Tên] Q"] }) },
    ...(last && { last }),
    talk: { conversationId: "c-1", entries: [], block: "never-wrote", ...talk },
    zalo: relation && {
      offer: { ...{ state, lookRoom: true, inviteRoom: true, greeting: "Chào anh chị" }, ...offer },
      relations: { [A.contactId]: relation },
    },
  };
}
const OPEN = { talk: { block: null } } as const;

const DOOR = "/asks/l-1";
const READ_AGAIN = `${DOOR}?owner=o-1`;
const LOOK = "Tìm trên Zalo";
const INVITE = "Kết bạn";
beforeEach(() => {
  vi.useFakeTimers({ now: new Date(NOW) });
  setWidth(false);
  doors.calls = [];
  doors.answers = { "GET /asks": ASKS };
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init?: RequestInit) => {
      const call: Call = {
        method: init?.method ?? "GET",
        path: url.replace("/api/v1/messaging", ""),
        ...(init?.body ? { body: JSON.parse(String(init.body)) as unknown } : {}),
      };
      doors.calls.push(call);
      const answer = doors.answers[`${call.method} ${call.path.replace(/&talk=[^&]*/, "")}`];
      if (answer === undefined) return Response.json({}, { status: 500 });
      return Response.json(
        typeof answer === "function" ? await (answer as () => unknown)() : answer,
      );
    }),
  );
});
afterEach(() => {
  cleanup();
  // A press whose answer was lost is kept by the tab, and would be asked about in the next test.
  sessionStorage.clear();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const drawer = () => screen.getByRole("dialog", { name: /A-01/ });
const box = () => screen.queryByRole<HTMLTextAreaElement>("textbox", { name: "Tin nhắn" });
/** The buttons of the drawer beside its own «Đóng» and the one that scrolls to the last words. */
const buttons = () =>
  within(drawer())
    .queryAllByRole("button")
    .map((button) => button.textContent)
    .filter((name) => !["Đóng", "", INBOX_COPY.newest].includes(name ?? ""));
const click = async (name: string) => {
  fireEvent.click(within(drawer()).getByRole("button", { name }));
  await pass(0);
};
const answer = (now: AskView) => {
  for (const path of [DOOR, READ_AGAIN]) doors.answers[`GET ${path}`] = now;
};
const open = async (now: AskView) => {
  answer(now);
  render(
    <InboxDrafts owner="u co-a">
      <SessionRoles roles={["ListAgent"]}>
        <TodayScreen
          state={{ kind: "ready", data: { queue: QUEUE } }}
          asks={ASKS}
          company="[Tên sàn]"
        />
      </SessionRoles>
    </InboxDrafts>,
  );
  await pass(0);
  fireEvent.click(writeButton("l-1")!);
  await pass(50);
};
/** What a press asks of the chat app; reading our own server is none. */
const pressed = () => doors.calls.filter((call) => call.method !== "GET");

type Cell = [string, AskView, says: string[], has: string[]];
const CELLS: Cell[] = [
  ["nobody looked", view(NEVER), [], [LOOK]],
  ["not a friend", view(person("none")), ["Chưa kết bạn với Zalo của sàn."], [INVITE, LOOK]],
  [
    "Zalo did not say",
    view(person("unknown")),
    ["Đã thấy trên Zalo, chưa rõ đã kết bạn chưa."],
    [INVITE, LOOK],
  ],
  [
    "invited yesterday",
    view(person("none", invited("asked"))),
    ["Đã mời kết bạn 24/12 · [Tên] E", "Họ đồng ý rồi thì tìm lại để nhắn."],
    [LOOK],
  ],
  [
    "Zalo says that they were invited, and nobody here did",
    view(person("asked")),
    ["đã mời, đang chờ trả lời.", "Họ đồng ý rồi thì tìm lại để nhắn."],
    [LOOK],
  ],
  [
    "the unit went to somebody else meanwhile",
    view(person("none"), { talk: { block: "unit-moved" } }),
    [INBOX_COPY.noLongerMine],
    [],
  ],
  [
    "no Zalo",
    view({ ...NEVER, known: "not-found" }),
    ["Số này không có Zalo, hoặc người ấy chặn tìm bằng số."],
    [],
  ],
  [
    "a friend whom the last lookup did not find",
    view(person("friend", { missed: true })),
    ["Đã là bạn với Zalo của sàn."],
    [LOOK],
  ],
  [
    "the number changed, nothing was ever said",
    view(
      { ...NEVER, known: "number-changed" },
      {
        talk: {
          block: "number-changed",
          closed: "number-changed",
          find: { phones: 1, version: 1 },
        },
      },
    ),
    ["Số của chủ nhà đã đổi."],
    [LOOK],
  ],
  [
    "the brokerage changed its number",
    view(NEVER, {
      talk: { block: "old-account", closed: "old-account", find: { phones: 1, version: 1 } },
    }),
    ["Cuộc này thuộc số Zalo trước của sàn. Gọi chủ nhà, hoặc tìm lại trên Zalo."],
    [LOOK],
  ],
  [
    "another account, and nothing there yet",
    view(NEVER, { talk: { conversationId: null } }),
    [],
    [LOOK],
  ],
  [
    "no lookups left",
    view(person("none"), { offer: { lookRoom: false } }),
    ["Hôm nay sàn đã hết lượt tìm trên Zalo."],
    [INVITE],
  ],
  [
    "no lookups left, nobody looked",
    view(NEVER, { offer: { lookRoom: false } }),
    ["Hôm nay sàn đã hết lượt tìm trên Zalo."],
    [],
  ],
  [
    "no invitations left",
    view(person("none"), { offer: { inviteRoom: false } }),
    ["Hôm nay sàn đã hết lượt mời kết bạn."],
    [LOOK],
  ],
  [
    "the session is over, not a friend",
    view(person("none"), {
      offer: { state: "expired", admins: ["[Tên] Q"] },
      talk: { block: "expired" },
    }),
    [ADMIN],
    [],
  ],
  [
    "the session is over, nobody looked",
    view(NEVER, { offer: { state: "expired", admins: ["[Tên] Q"] }, talk: { block: "expired" } }),
    [ADMIN],
    [],
  ],
  [
    "nobody knows whether the invitation went",
    view(person("none", invited("unclear"))),
    ["Chưa rõ lời mời đã đi chưa."],
    [LOOK],
  ],
  [
    "the person belongs to another contact",
    view({ ...NEVER, known: "attached" }),
    ["Nhờ Trưởng nhóm"],
    [],
  ],
];

describe("in place of the box", () => {
  it.each(CELLS)("%s", async (_name, now, says, has) => {
    await open(now);
    expect(box(), "a box nothing can be sent from").toBeNull();
    for (const sentence of says) expect(drawer().textContent).toContain(sentence);
    expect(buttons(), "friend without a way on").toEqual(has);
    expect(
      within(drawer())
        .queryAllByRole<HTMLButtonElement>("button")
        .filter((b) => b.disabled),
      "a dimmed button",
    ).toEqual([]);
    expect(pressed(), "lookup without a press").toEqual([]);
    expect(
      within(row("l-1")).getByRole("button", { name: /^Ghi cuộc gọi/, hidden: true }),
      "the row lost its call",
    ).toBeTruthy();
  });

  it.each([
    ["nobody looked", NEVER],
    ["not a friend", person("none")],
  ])("why everybody of the brokerage has to wait is said once: %s", async (_name, relation) => {
    await open(
      view(relation, {
        offer: { state: "expired", admins: ["[Tên] Q"] },
        talk: { block: "expired" },
      }),
    );
    expect(drawer().textContent!.split(ADMIN)).toHaveLength(2);
  });

  it("a brokerage whose connection is only lost offers nothing it cannot do", async () => {
    await open(view(person("none"), { offer: { state: "lost" }, talk: { block: "lost" } }));
    expect(buttons()).toEqual([]);
    expect(drawer().textContent).toContain("mất kết nối");
  });

  it("what is known of the owner could not be read: the box is not offered, and nothing is made up", async () => {
    await open(view(null));
    expect(box()).toBeNull();
    expect(buttons()).toEqual([]);
    expect(drawer().textContent).toContain("Chủ nhà nhắn tới Zalo của sàn thì tin hiện ở đây.");
  });
});

describe("the box", () => {
  it("a friend who has never written gets the written question, and no lookup", async () => {
    await open(view(person("friend"), OPEN));
    expect(box()!.value).toContain("Chào anh chị");
    expect(buttons()).toEqual(["Gửi"]);
  });

  it("the door decides, not the mark: a friend whose door says no gets no box", async () => {
    await open(view(person("friend")));
    expect(box(), "drawer and door disagree").toBeNull();
    cleanup();
    await open(view(person("none"), OPEN));
    expect(box(), "drawer and door disagree").not.toBeNull();
  });

  it("while the connection is lost the box of whoever can be written to waits with its words", async () => {
    await open(
      view(person("friend"), { offer: { state: "lost" }, talk: { block: "lost", waits: true } }),
    );
    expect(box()!.value).toContain("Chào anh chị");
    expect(buttons()).toEqual([]);
  });

  it("while the connection is lost a conversation that is closed besides has no box: it would not open with it", async () => {
    const wrote = { id: "e1", seq: 1, kind: "in", body: "text", text: "Còn em nhé", wroteAt: NOW };
    for (const more of [
      { closed: "number-changed" },
      { lock: { why: "merged", find: "mine" } },
    ] as Partial<AskView["talk"]>[]) {
      await open(
        view(person("friend"), {
          offer: { state: "lost" },
          talk: { block: "lost", entries: [wrote as AskView["talk"]["entries"][number]], ...more },
        }),
      );
      expect(box(), "a box for a closed conversation").toBeNull();
      cleanup();
    }
  });

  it("Zalo refused the first message: the words stay, and one may look again", async () => {
    const last = { text: "Còn không ạ?", delivery: "not-sent", why: "refused" } as const;
    await open(
      view(person("friend"), {
        last,
        talk: {
          ...OPEN.talk,
          entries: [
            {
              id: "e1",
              seq: 1,
              kind: "out",
              text: last.text,
              author: "[Tên] D",
              at: NOW,
              delivery: "not-sent",
              why: "refused",
            },
          ],
        },
      }),
    );
    expect(box()!.value).toBe(last.text);
    expect(drawer().textContent).toContain("Chưa đi: Zalo từ chối tin này.");
    expect(buttons()).toEqual(["Gửi lại", LOOK]);
  });

  it("Zalo refused a message to an owner who has written before: one may look again as well", async () => {
    const last = { text: "Còn không ạ?", delivery: "not-sent", why: "refused" } as const;
    const wrote = { id: "e1", seq: 1, kind: "in", body: "text", text: "Còn em nhé", wroteAt: NOW };
    const entries = [wrote] as AskView["talk"]["entries"];
    await open(view(person("friend"), { last, talk: { block: null, entries } }));
    expect(box()!.value).toBe(last.text);
    expect(buttons(), "friend without a way on").toContain(LOOK);
  });
});

describe("what a press brings", () => {
  const found = (relation: Relation["relation"]) => ({
    state: "found",
    relation,
    name: "[Tên] A",
    leftMs: 100_000,
    conversationId: "c-1",
  });
  const looksAnd = (now: Relation, after: AskView) => {
    doors.answers["POST /lookups/contact"] = { taskId: "t-9" };
    doors.answers["GET /lookups/t-9"] = () => {
      answer(after);
      return found(now.relation);
    };
    doors.answers["GET /relations/o-1"] = { offer: view(now).zalo!.offer, relation: now };
  };

  it("one look at an owner who accepted the invitation opens the box, and nothing else was asked", async () => {
    const friend = person("friend");
    looksAnd(friend, view(friend, OPEN));
    await open(view(person("none", invited("asked"))));
    expect(buttons(), "accepted invite never opens the composer").toContain(LOOK);
    await click(LOOK);
    await pass(3_000);
    expect(box(), "accepted invite never opens the composer").not.toBeNull();
    expect(pressed().map(({ method, path }) => `${method} ${path}`)).toEqual([
      "POST /lookups/contact",
    ]);
    expect(asked("POST /lookups/contact")[0]!.body).toMatchObject({ contactId: "o-1" });
  });

  it("a friend by the answer to an invitation alone: the button to look again, and one look opens the box", async () => {
    const friend = person("friend");
    looksAnd(friend, view(friend, OPEN));
    await open(view(person("friend", invited("asked"))));
    expect(box(), "a box before anybody looked").toBeNull();
    expect(buttons(), "friend without a way on").toEqual([LOOK]);
    await click(LOOK);
    await pass(3_000);
    expect(box(), "one look does not open the composer").not.toBeNull();
  });

  it("somebody who is no friend yet: how they stand, and the button to invite them", async () => {
    const none = person("none");
    looksAnd(none, view(none));
    await open(view(NEVER));
    await click(LOOK);
    await pass(3_000);
    expect(drawer().textContent).toContain("Chưa kết bạn với Zalo của sàn.");
    expect(buttons()).toEqual([INVITE, LOOK]);
    const reads = asked(`GET ${READ_AGAIN}`).length;
    // Once every three seconds, as any drawer: what was found starts no reading of its own.
    await pass(6_000);
    expect(asked(`GET ${READ_AGAIN}`).length - reads, "the drawer reads without end").toBe(2);
    expect(pressed(), "a lookup nobody pressed").toHaveLength(1);
  });

  it("the greeting opens in the drawer; Escape closes the greeting, not the drawer, and nothing went", async () => {
    await open(view(person("none")));
    await click(INVITE);
    const greeting = screen.getByRole("textbox", { name: "Lời chào" });
    expect(buttons(), "a lookup beside the greeting").not.toContain(LOOK);
    fireEvent.keyDown(greeting, { key: "Escape" });
    await pass(0);
    expect(drawer()).toBeTruthy();
    expect(screen.queryByRole("textbox", { name: "Lời chào" })).toBeNull();
    expect(pressed()).toEqual([]);
  });

  const greeting = () => screen.getByRole<HTMLTextAreaElement>("textbox", { name: "Lời chào" });
  it("closing the drawer asks about a greeting somebody wrote, and about no other", async () => {
    await open(view(person("none")));
    await click(INVITE);
    await click("Đóng");
    expect(screen.queryByRole("dialog"), "asked about words nobody wrote").toBeNull();
    fireEvent.click(writeButton("l-1")!);
    await pass(0);
    await click(INVITE);
    fireEvent.change(greeting(), { target: { value: "Chào anh, em là [Tên]" } });
    await click("Đóng");
    expect(screen.getByRole("alertdialog").textContent).toContain(FRAME_COPY.discard.title);
    fireEvent.click(screen.getByRole("button", { name: FRAME_COPY.discard.stay }));
    await pass(0);
    expect(greeting().value).toBe("Chào anh, em là [Tên]");
    await click("Đóng");
    fireEvent.click(screen.getByRole("button", { name: FRAME_COPY.discard.discard }));
    await pass(1_000);
    fireEvent.click(writeButton("l-1")!);
    await pass(0);
    await click(INVITE);
    expect(greeting().value, "the dropped words came back").toBe("Chào anh chị");
  });

  it.each([
    ["the same drawer", false],
    ["one opened anew", true],
  ])(
    "a question to one owner is stored while a greeting to the other is written in %s: the drawer and the words stay",
    async (_, anew) => {
      const B = { contactId: "o-2", name: "[Tên] B" };
      const both = { owners: [A, B] };
      let stored: (answer: unknown) => void = () => {};
      doors.answers[`POST ${DOOR}`] = () => new Promise((done) => (stored = done));
      const toB = { ...view(person("none")), ...both, contactId: B.contactId };
      doors.answers[`GET ${DOOR}?owner=o-2`] = {
        ...toB,
        zalo: { ...toB.zalo!, relations: { [B.contactId]: person("none") } },
      };
      await open({ ...view(person("friend"), OPEN), ...both });
      await click("Gửi");
      if (anew) {
        await click("Đóng");
        fireEvent.click(writeButton("l-1")!);
        await pass(50);
      }
      fireEvent.click(screen.getByRole("tab", { name: B.name }));
      await pass(50);
      await click(INVITE);
      fireEvent.change(greeting(), { target: { value: "Chào anh, em là [Tên]" } });
      stored({
        entry: { ...{ id: "e-1", seq: 1, kind: "out", at: NOW }, author: "D", delivery: "sending" },
        taskId: "t-1",
      });
      await pass(400);
      expect(greeting().value, "words lost").toBe("Chào anh, em là [Tên]");
      await click("Đóng");
      expect(screen.queryByRole("alertdialog"), "closed without a question").not.toBeNull();
    },
  );

  it("the owner leaves the unit while the greeting is written: the words can be copied, also beside the next owner", async () => {
    const B = { contactId: "o-2", name: "[Tên] B" };
    await open({ ...view(person("none")), owners: [A, B] });
    await click(INVITE);
    fireEvent.change(greeting(), { target: { value: "Chào anh, em là [Tên]" } });
    const ours = globalThis.fetch;
    const refusal = { error: "conflict", why: "not-owner", owners: [B] };
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string, init?: RequestInit) =>
        url.includes(DOOR) && !url.includes("o-2")
          ? Response.json(refusal, { status: 409 })
          : ours(url, init),
      ),
    );
    doors.answers[`GET ${DOOR}?owner=o-2`] = {
      ...view(null, OPEN),
      ...{ owners: [B], contactId: B.contactId },
    };
    await pass(4_000);
    expect(greeting().value, "words lost").toBe("Chào anh, em là [Tên]");
    expect(greeting().readOnly).toBe(true);
    fireEvent.click(screen.getByRole("tab", { name: B.name }));
    await pass(50);
    expect(box(), "no box for the next owner").not.toBeNull();
    expect(greeting().value, "words lost with the choice").toBe("Chào anh, em là [Tên]");
    await click("Đóng");
    expect(screen.queryByRole("alertdialog"), "closed without a question").not.toBeNull();
  });

  it("they became a friend while the greeting was written: the box opens, and the words can be copied", async () => {
    await open(view(person("none")));
    await click(INVITE);
    fireEvent.change(greeting(), { target: { value: "Chào anh, em là [Tên]" } });
    answer(view(person("friend"), OPEN));
    await pass(15_000);
    expect(box()).not.toBeNull();
    expect(greeting().value).toBe("Chào anh, em là [Tên]");
    expect(greeting().readOnly).toBe(true);
  });

  it("one press sends one invitation, to this owner", async () => {
    const asks = person("none", invited("asked", { mine: true, at: NOW }));
    doors.answers["POST /invitations"] = { taskId: "t-8" };
    doors.answers["GET /tasks/t-8"] = { state: "done", now: "asked", at: NOW };
    doors.answers["GET /relations/o-1"] = { offer: view(asks).zalo!.offer, relation: asks };
    await open(view(person("none")));
    await click(INVITE);
    answer(view(asks));
    fireEvent.click(screen.getByRole("button", { name: "Gửi lời mời" }));
    await pass(3_000);
    expect(asked("POST /invitations").map((call) => call.body)).toEqual([
      { requestId: expect.any(String), conversationId: "c-1", greeting: "Chào anh chị" },
    ]);
    expect(drawer().textContent).toContain("Họ đồng ý rồi thì tìm lại để nhắn.");
    await click("Đóng");
    expect(screen.queryByRole("alertdialog"), "asked about a greeting that went").toBeNull();
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("a greeting changed and dropped by its own button: closing the drawer asks nothing more", async () => {
    await open(view(person("none")));
    await click(INVITE);
    fireEvent.change(greeting(), { target: { value: "Khác" } });
    fireEvent.keyDown(greeting(), { key: "Escape" });
    await pass(50);
    fireEvent.click(screen.getByRole("button", { name: FRAME_COPY.discard.discard }));
    await pass(300);
    await click("Đóng");
    expect(screen.queryByRole("alertdialog"), "asked about no words").toBeNull();
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});

describe("a conversation that is closed", () => {
  const CHANGED: AskView = view(
    { ...NEVER, known: "number-changed" },
    {
      talk: {
        ...{ block: "number-changed", closed: "number-changed", find: { phones: 1, version: 1 } },
        entries: [{ id: "e1", seq: 1, kind: "in", body: "text", text: "Còn em nhé", wroteAt: NOW }],
      },
    },
  );
  it("the number changed: the old words, why, and one press looks one number up", async () => {
    doors.answers["POST /find"] = { taskId: "t-7" };
    doors.answers["GET /tasks/t-7"] = { state: "done", found: true };
    await open(CHANGED);
    expect(drawer().textContent).toContain("Còn em nhé");
    expect(drawer().textContent).toContain(
      "Số của chủ nhà đã đổi. Tìm lại trên Zalo trước khi gửi.",
    );
    expect([box(), buttons()]).toEqual([null, [LOOK]]);
    answer(view(person("friend"), OPEN));
    await click(LOOK);
    await pass(3_000);
    expect(asked("POST /find").map((call) => call.body)).toEqual([
      { requestId: expect.any(String), contactId: "o-1", phone: 0 },
    ]);
    expect(box(), "nothing opened after the lookup").not.toBeNull();
  });

  it("the brokerage changed its account under an open box: one press finds them, and the drawer goes where they are now", async () => {
    doors.answers["POST /find"] = { found: true };
    await open(view(person("friend"), OPEN));
    const moved = view(person("friend"), {
      talk: { block: "old-account", closed: "old-account", find: { phones: 1, version: 1 } },
    });
    const now = view(person("friend"), { talk: { block: null, conversationId: "c-2" } });
    const readings = () => asked(`GET ${READ_AGAIN}&talk=c-1`).length;
    doors.answers[`GET ${READ_AGAIN}`] = () =>
      doors.calls.at(-1)!.path.includes("talk=c-1") ? moved : now;
    await pass(3_100);
    expect([box(), readings()], "it moved before anybody looked").toEqual([null, 1]);
    await click(LOOK);
    await pass(10);
    expect(box(), "nothing opened after the lookup").not.toBeNull();
    await click("Gửi");
    expect(asked(`POST ${DOOR}`).map((call) => call.body)).toMatchObject([
      { conversationId: "c-2" },
    ]);
  });

  it("somebody else looked it up meanwhile: the box is there at once, not with the next reading", async () => {
    doors.answers["POST /find"] = { found: true };
    await open(CHANGED);
    answer(view(person("friend"), OPEN));
    await click(LOOK);
    await pass(10);
    expect(box()).not.toBeNull();
  });

  it("merged, with a number left to look up: why, and that lookup; without one, no button", async () => {
    doors.answers["POST /find"] = { taskId: "t-7" };
    const merged = (why: "merged" | "merged-no-number") =>
      view(person("friend"), {
        talk: {
          block: "locked",
          lock: why === "merged" ? { why, find: "mine" } : { why, mayAddNumber: true },
        } as Partial<AskView["talk"]>,
      });
    await open(merged("merged"));
    expect(drawer().textContent).toContain(
      "Liên hệ này đã được gộp. Tìm lại trên Zalo bằng số của chủ nhà trước khi gửi.",
    );
    expect([box(), buttons()], "merged friend mark opened the composer").toEqual([null, [LOOK]]);
    await click(LOOK);
    expect(asked("POST /find").map((call) => call.body)).toEqual([
      { requestId: expect.any(String), conversationId: "c-1" },
    ]);
    cleanup();
    await open(merged("merged-no-number"));
    expect(drawer().textContent).toContain("Thêm số của chủ nhà rồi tìm trên Zalo.");
    expect(buttons()).toEqual([]);
  });

  describe("looked up and nobody was found, and then a colleague writes another number", () => {
    const NOBODY = "Số này không có Zalo, hoặc người ấy chặn tìm bằng số.";
    const lookedAt = async (before: AskView, after: AskView) => {
      doors.answers["POST /find"] = { taskId: "t-7" };
      doors.answers["GET /tasks/t-7"] = { state: "done", why: "not-found" };
      await open(before);
      await click(LOOK);
      answer(after);
      await pass(6_000);
      expect(drawer().textContent, "what the lookup came to is not said").toContain(NOBODY);
    };
    const edited = async (now: AskView) => {
      answer(now);
      await pass(3_000);
      expect(drawer().textContent, "said of the number before").not.toContain(NOBODY);
      expect(buttons(), "the new number cannot be looked up").toContain(LOOK);
    };

    it("the conversation closed because the number had changed", async () => {
      const at = (version: number) => ({
        ...CHANGED,
        talk: { ...CHANGED.talk, find: { phones: 1, version } },
      });
      await lookedAt(at(1), at(1));
      await edited(at(2));
    });

    it("a locked conversation: a number may be looked up again", async () => {
      const locked = (find?: "mine") =>
        view(person("friend"), {
          talk: { block: "locked", lock: { why: "merged", ...(find && { find }) } },
        });
      await lookedAt(locked("mine"), locked("mine"));
      // Every number was looked up: nothing is left to look for, until there is another one.
      answer(locked());
      await pass(3_000);
      await edited(locked("mine"));
    });

    it("an owner there is no conversation with", async () => {
      const none = { ...NEVER, known: "not-found" as const };
      doors.answers["POST /lookups/contact"] = { taskId: "t-9" };
      doors.answers["GET /lookups/t-9"] = { state: "ended", why: "not-found" };
      doors.answers["GET /relations/o-1"] = { offer: view(none).zalo!.offer, relation: none };
      await lookedAt(view(NEVER), view(none));
      await edited(view(NEVER));
    });
  });
});
