// @vitest-environment jsdom
// Row ZL-8a (AC-1, AC-2, AC-4, AC-6, AC-12): the inbox of whoever looks after buyers, the lines nobody could place, and a
// conversation of a buyer that is given to nobody. Every sentence is one of the approved table or of the approved pictures.
import { useSyncExternalStore } from "react";

import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { LABELS } from "@/generated/labels";
import type { Role } from "@/generated/ontology";
import { SessionRoles } from "@/modules/identity/ui";

import { BUYER_COPY, mergeNotice } from "../../buyer-copy";
import type { ConversationView, InboxView } from "../../conversation";
import type { InCharge } from "../../places";
import { INBOX_COPY } from "./copy";
import { InboxDrafts } from "./drafts";
import { InboxScreen } from "./inbox-screen";

const { address, notifyResult } = vi.hoisted(() => ({
  address: { path: "/inbox", listeners: new Set<() => void>() },
  notifyResult: vi.fn(),
}));
vi.mock("next/navigation", () => {
  const useUrl = <T,>(of: (url: URL) => T) =>
    useSyncExternalStore(
      (changed) => {
        address.listeners.add(changed);
        return () => void address.listeners.delete(changed);
      },
      () => of(new URL(address.path, "http://localhost")),
    );
  return {
    // The record beside the conversations is read again through it (row ZL-6).
    useRouter: () => ({ refresh: vi.fn(), replace: vi.fn(), push: vi.fn() }),
    usePathname: () => useUrl((url) => url.pathname),
    useSearchParams: () => new URLSearchParams(useUrl((url) => url.search)),
  };
});
vi.mock("@/components/templates/notify", () => ({ notifyResult }));

const NOW = new Date("2026-12-25T05:00:00.000Z");
const AT = "2026-12-25T02:12:00.000Z";
const LOOK = INBOX_COPY.find;
const CONTACTS = `Mở ${LABELS.Contact.pref}`;
const K: InCharge = { userId: "k", name: "[Tên] K", how: "contact" };
const D: InCharge = { userId: "d", name: "[Tên] D", how: "unit" };
const came = (id: string, more: object = {}) => ({
  ...{ id, seq: Number(id.slice(1)), kind: "in", body: "text", text: `[lời ${id}]`, wroteAt: AT },
  ...more,
});
const about = (of: string) => ({
  ...{ id: `t-${of}`, contactId: of, name: `[Tên] ${of}`, units: [] },
  ...{ status: "open" as const, waiting: true, inCharge: [K] },
});
const row = (of: string, more: object = {}) =>
  ({ ...about(of), last: came("e1"), lastAt: AT, ...more }) as InboxView["conversations"][number];
const talk = (of: string, more: object = {}) =>
  ({
    ...about(of),
    ...{ block: null, entries: [came("e1")], more: false, keptUnits: [] },
    ...{ recorded: [], unkept: [] },
    ...{ assignedTo: null, assignment: null },
    ...more,
  }) as unknown as ConversationView;
const someone = (of: string, more: object = {}) => ({
  ...{
    contactId: of,
    name: `[Tên] ${of}`,
    units: [],
    phones: 1,
    found: false,
    buyer: true as const,
  },
  ...more,
});
const MINE = { dayHasRoom: true, mine: "only" as const };
const inbox = (more: Partial<InboxView> = {}): InboxView => ({
  channel: { state: "connected" },
  held: false,
  dayHasRoom: true,
  buyers: MINE,
  conversations: [],
  owners: [],
  ...more,
});

let answers: Record<string, object | number>;
let calls: { door: string; body: unknown }[];
/** The doors that were read, apart from what was sent. */
let reads: string[];
beforeEach(() => {
  vi.useFakeTimers({ now: NOW });
  notifyResult.mockReset();
  answers = {};
  calls = [];
  reads = [];
  vi.stubGlobal("matchMedia", () => ({
    matches: true,
    addEventListener() {},
    removeEventListener() {},
  }));
  vi.stubGlobal("fetch", async (path: string, init: RequestInit = {}) => {
    const door = path.slice("/api/v1/messaging".length).replace(/\?.*$/, "");
    if (door.endsWith("/here")) return Response.json({ others: [] });
    const method = init.method ?? "GET";
    if (method === "GET") reads.push(door);
    else calls.push({ door, body: JSON.parse(String(init.body)) });
    const answer = (await answers[method === "GET" ? door : `${method} ${door}`]) ?? 404;
    if (typeof answer === "number") return Response.json({ error: "x" }, { status: answer });
    const { httpStatus = 200, ...body } = answer as { httpStatus?: number };
    return Response.json(body, { status: httpStatus });
  });
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});
const pass = (ms = 0) => act(async () => void (await vi.advanceTimersByTimeAsync(ms)));
const text = () => document.body.textContent ?? "";
async function show(view: InboxView, roles: Role[], opened?: ConversationView, me = "k") {
  address.path = opened ? `/inbox/${opened.contactId}` : "/inbox";
  answers["/inbox"] = view;
  if (opened) answers[`/inbox/${opened.contactId}`] = opened;
  const page = (who: string) => (
    <SessionRoles roles={roles}>
      <InboxDrafts owner={who}>
        <InboxScreen me={who} />
      </InboxDrafts>
    </SessionRoles>
  );
  const { rerender } = render(page(me));
  await pass();
  /** Somebody else is in front of the page now. */
  return (who: string) => rerender(page(who));
}
const search = (value: string) =>
  fireEvent.change(screen.getByRole("searchbox"), { target: { value } });
const button = (name: string) => screen.getByRole("button", { name });
const OF_OWNER = /chủ nhà/i;

describe("the list of a buyer's agent", () => {
  it("a search that finds nobody asks for another name, and for no unit: a buyer has none", async () => {
    await show(inbox({ conversations: [row("m")] }), ["BuyerAgent"]);
    search("zz");
    expect(text()).toContain("Không có cuộc nào khớpThử tên khác.");
  });
  it("says who sees a buyer nobody looked up yet, has no places, and asks for a name", async () => {
    await show(inbox({ conversations: [row("m")] }), ["BuyerAgent"]);
    expect(text()).toContain(BUYER_COPY["lead-sees-first"]);
    expect(screen.getByRole("searchbox").getAttribute("placeholder")).toBe("Gõ tên khách của bạn");
    expect(text()).toContain("Chọn một khách để đọc tin.");
    expect(text()).not.toMatch(OF_OWNER);
    for (const place of [LABELS.ScopeOwn.pref, LABELS.UnassignedConversations.pref])
      expect(text()).not.toContain(place);
  });

  it("nobody wrote yet: where to invite somebody", async () => {
    await show(inbox({ owners: [someone("n")] }), ["BuyerAgent"]);
    expect(text()).toContain(BUYER_COPY.empty);
    expect(screen.getByRole("link", { name: CONTACTS }).getAttribute("href")).toBe("/contacts");
    expect(text(), "a buyer is listed before anybody searched").not.toContain("[Tên] n");
  });

  it("a search finds a buyer without a conversation, and looks them up with one press", async () => {
    answers["POST /find"] = { httpStatus: 409, error: "conflict", why: "buyer-day-full" };
    await show(inbox({ conversations: [row("m")], owners: [someone("n")] }), ["BuyerAgent"]);
    search("[tên] n");
    expect(text()).toContain("[Tên] n");
    expect(text()).not.toMatch(OF_OWNER);
    // The last turn of the buyers was taken meanwhile, while the brokerage still has some.
    fireEvent.click(button(LOOK));
    await pass();
    expect(calls.filter((c) => c.door === "/find")).toHaveLength(1);
    expect(text()).toContain(BUYER_COPY["no-lookups-left"]);
    expect(text()).not.toContain(INBOX_COPY.dayFull);
  });

  it("while the number is looked up, the row says which by its last three digits", async () => {
    answers["POST /find"] = { taskId: "t1", tail: "012" };
    answers["/tasks/t1"] = { state: "going" };
    await show(inbox({ conversations: [row("m")], owners: [someone("n")] }), ["BuyerAgent"]);
    search("[tên] n");
    fireEvent.click(button(LOOK));
    await pass();
    expect(text()).toContain("Đang tìm số đuôi 012…");
  });

  it.each([
    [
      "the buyers' share",
      { buyers: { ...MINE, dayHasRoom: false } },
      BUYER_COPY["no-lookups-left"],
    ],
    [
      "the brokerage's turns, said first",
      { dayHasRoom: false, buyers: { ...MINE, dayHasRoom: false } },
      INBOX_COPY.dayFull,
    ],
  ])("used up, %s: a sentence and no button", async (_, more, says) => {
    await show(inbox({ owners: [someone("n")], ...more }), ["BuyerAgent"]);
    search("n");
    expect(text()).toContain(says);
    expect(screen.queryByRole("button", { name: LOOK })).toBeNull();
  });

  it("somebody who keeps units too: the owners can be looked up while the buyers have none left", async () => {
    const buyers = { dayHasRoom: false, mine: "beside" as const };
    const owner = { ...someone("n1"), units: ["S2 03.11"], buyer: undefined };
    await show(inbox({ buyers, owners: [owner, someone("n2")] }), ["ListAgent", "BuyerAgent"]);
    expect(text()).toContain(BUYER_COPY["lead-sees-first"]);
    search("n");
    expect(screen.queryAllByRole("button", { name: LOOK }), "one button, the owner's").toHaveLength(
      1,
    );
    expect(text()).toContain(BUYER_COPY["no-lookups-left"]);
  });

  it("a line of somebody unknown is the list agents' business, and tells them who else it may be about", async () => {
    await show(inbox({ held: true }), ["BuyerAgent"]);
    expect(text()).not.toContain(INBOX_COPY.held);
    cleanup();
    await show(inbox({ held: true, buyers: undefined }), ["ListAgent"], undefined, "d");
    expect(text()).toContain(`${INBOX_COPY.held} ${BUYER_COPY["not-my-owner"]}`);
    for (const buyers of ["lead-sees-first", "empty"] as const)
      expect(text()).not.toContain(BUYER_COPY[buyers]);
  });
});

it("the address of somebody else's conversation says only that it is not theirs to open", async () => {
  address.path = "/inbox/q";
  answers["/inbox"] = inbox({ conversations: [row("m")] });
  render(
    <SessionRoles roles={["BuyerAgent"]}>
      <InboxDrafts owner="k">
        <InboxScreen me="k" />
      </InboxDrafts>
    </SessionRoles>,
  );
  await pass();
  expect(text()).toContain("Không đủ quyền");
  for (const told of [/căn/i, OF_OWNER]) expect(text()).not.toMatch(told);
});

it.each([
  [["TeamLead"], { find: true as const }, BUYER_COPY["number-of-a-buyer"], 1],
  [["ListAgent"], {}, BUYER_COPY["number-of-a-buyer-assigned"], 0],
] as [Role[], object, string, number][])(
  "somebody unknown gave the number of a buyer, read by %j",
  async (roles, may, says, looks) => {
    const sender = { claim: "unchecked" as const, ofBuyer: true as const, ...may };
    const stranger = { contactId: null, name: null, inCharge: [], sender };
    address.path = "/inbox?conversation=t-x";
    answers["/inbox"] = inbox({
      buyers: { dayHasRoom: true },
      conversations: [row("x", stranger)],
    });
    answers["/conversations/t-x"] = talk("x", stranger);
    render(
      <SessionRoles roles={roles}>
        <InboxDrafts owner="t">
          <InboxScreen me="t" />
        </InboxDrafts>
      </SessionRoles>,
    );
    await pass();
    expect(text()).toContain(says);
    expect(text()).not.toContain("Bản này chưa gắn được");
    expect(screen.queryAllByRole("button", { name: LOOK })).toHaveLength(looks);
  },
);

describe("how the connection is, for whoever only looks after buyers", () => {
  // The sentences of the approved table of the inbox, and nothing greyed out.
  it.each<[InboxView["channel"], ConversationView["block"], string | null]>([
    [{ state: "connected" }, null, null],
    [
      { state: "lost", since: AT },
      "lost",
      `${LABELS.MessagingChannel.pref} mất kết nối từ 09:12, đang tự nối lại. Chữ bạn viết còn nguyên, nối xong thì gửi được.`,
    ],
    [
      { state: "expired", admins: ["[Tên]"] },
      "expired",
      `${LABELS.MessagingChannel.pref} đã hết phiên. Nhờ `,
    ],
    [
      { state: "not-connected", admins: ["[Tên]"] },
      "not-connected",
      `${LABELS.Company.pref} chưa nối ${LABELS.LeadSourceSocialZalo.pref}. `,
    ],
  ])("%o, %s", async (channel, block, says) => {
    await show(
      inbox({ channel, conversations: [row("m")], owners: [someone("n")] }),
      ["BuyerAgent"],
      talk("m", { block }),
    );
    expect(text(), "what was written is still read").toContain("[lời e1]");
    if (says) expect(text()).toContain(says);
    expect(document.querySelectorAll("button:disabled, [aria-disabled=true]")).toHaveLength(0);
    expect(screen.queryAllByRole("button", { name: INBOX_COPY.send })).toHaveLength(says ? 0 : 1);
    expect(text()).not.toMatch(OF_OWNER);
  });
});

describe("the conversation of a buyer", () => {
  it("nobody said anything on their side yet: there is nothing to be done with, so no «Xong»; the first line brings it", async () => {
    const done = () => screen.queryByRole("button", { name: INBOX_COPY.done });
    const silent = talk("m", { entries: [], waiting: false });
    await show(inbox({ conversations: [row("m")] }), ["BuyerAgent"], silent);
    expect(button(INBOX_COPY.send)).toBeTruthy();
    expect(done(), "pressed, it would say that they wrote meanwhile").toBeNull();
    answers["/inbox/m"] = talk("m");
    await pass(30_000);
    expect(done()).not.toBeNull();
  });
  it("shut for a reason that is an owner's: one sentence for whoever looks after the buyer, and nothing to press", async () => {
    const lock = { why: "locked", find: false } as const;
    await show(
      inbox({ conversations: [row("m")] }),
      ["BuyerAgent"],
      talk("m", { block: "locked", lock }),
    );
    expect(text()).toContain(`Cuộc này đang khoá gửi. Nhờ ${LABELS.TeamLead.pref}.`);
    for (const name of [INBOX_COPY.send, LOOK])
      expect(screen.queryByRole("button", { name }), name).toBeNull();
    expect(text()).not.toMatch(OF_OWNER);
  });

  it("open on the screen of whoever was given it, and a side is put right: the line comes within 30 seconds", async () => {
    await show(inbox({ conversations: [row("m")] }), ["ListAgent"], talk("m"), "d");
    expect(text()).not.toContain("[lời e2]");
    answers["/inbox/m"] = talk("m", { entries: [came("e1"), came("e2")] });
    await pass(30_000);
    expect(text(), "the line did not come by itself").toContain("[lời e2]");
  });

  it("has no column of units, and under the box stands that the buyer does not see the name", async () => {
    await show(inbox({ conversations: [row("m")] }), ["BuyerAgent"], talk("m"));
    expect(text()).toContain(`Gửi từ ${LABELS.MessagingChannel.pref}, khách không thấy tên bạn.`);
    expect(text()).not.toMatch(OF_OWNER);
    expect(screen.queryByRole("button", { name: INBOX_COPY.closeUnits })).toBeNull();
    expect(screen.queryByRole("complementary")).toBeNull();
  });

  it.each([
    ["number-changed", BUYER_COPY["number-changed"]],
    ["old-account", BUYER_COPY["earlier-channel"]],
  ] as const)("%s: the sentence of a buyer, and one press looks them up", async (block, says) => {
    const view = talk("m", { block, closed: block, find: { phones: 1 } });
    await show(inbox({ conversations: [row("m")] }), ["BuyerAgent"], view);
    expect(text()).toContain(says);
    expect(text()).not.toMatch(OF_OWNER);
    expect(button(LOOK)).toBeTruthy();
  });

  it.each(["forbidden", "attached", "not-allowed"])(
    "a lookup that ended «%s» names no owner",
    async (why) => {
      const view = talk("m", {
        block: "number-changed",
        closed: "number-changed",
        find: { phones: 1 },
      });
      answers["POST /find"] = why === "forbidden" ? 403 : { taskId: "x" };
      answers["/tasks/x"] = { state: "not-done", why };
      await show(inbox({ conversations: [row("m")] }), ["BuyerAgent"], view);
      fireEvent.click(button(LOOK));
      await pass(1_500);
      expect(
        calls.map((c) => c.door),
        "nothing was looked up",
      ).toEqual(["/find"]);
      if (why !== "forbidden") expect(reads, "the answer was not read").toContain("/tasks/x");
      expect(text()).not.toMatch(OF_OWNER);
      if (why === "attached") expect(text()).toContain(BUYER_COPY["second-person"]);
    },
  );

  it("two contacts were made one: a reminder over the box, and «Gửi» works as before", async () => {
    const merged = { at: "2026-12-24T03:00:00.000Z", by: "[Tên] T", tail: "012" };
    await show(inbox({ conversations: [row("m")] }), ["BuyerAgent"], talk("m", { merged }));
    const notice = screen.getByText(mergeNotice(merged));
    const box = screen.getByRole("textbox", { name: INBOX_COPY.message });
    expect(notice.compareDocumentPosition(box) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    fireEvent.change(box, { target: { value: "chào" } });
    fireEvent.click(button(INBOX_COPY.send));
    await pass();
    expect(calls.map((c) => c.door)).toContain("/conversations/t-m/messages");
  });
});

describe("a line nobody could place", () => {
  const lines = [
    came("e1", { side: "buyer" }),
    came("e2", { side: "unclear" }),
    came("e3", { side: "list" }),
  ];
  const p = talk("p", { inCharge: [D], entries: lines });
  const lead = () =>
    show(inbox({ buyers: { dayHasRoom: true }, conversations: [row("p")] }), ["TeamLead"], p, "t");
  const OWN = LABELS.EntryAboutOwnUnit.pref;
  const BUYING = LABELS.EntryAboutBuying.pref;

  it("only the team lead has the two buttons, and only under that line", async () => {
    await lead();
    expect(
      screen.getAllByRole("group", { name: new RegExp(`^${LABELS.EntrySideUnclear.pref}`) }),
    ).toHaveLength(1);
    cleanup();
    // Whoever may not place a line is sent no side at all.
    const plain = talk("p", { inCharge: [D], entries: [came("e1")], beingRead: true });
    await show(inbox({ buyers: undefined, conversations: [row("p")] }), ["ListAgent"], plain, "d");
    expect(screen.queryByRole("button", { name: OWN })).toBeNull();
    expect(
      within(document.querySelector("section")!).getByText(BUYER_COPY["side-waits"]),
    ).toBeTruthy();
  });

  it("one press places it, and the other button puts it right", async () => {
    await lead();
    const door = "/conversations/t-p/entries/e2";
    for (const [name, side] of [
      [OWN, "list"],
      [BUYING, "buyer"],
    ] as const) {
      answers[`PATCH ${door}`] = { side };
      answers["/inbox/p"] = { ...p, entries: [lines[0], came("e2", { side }), lines[2]] };
      fireEvent.click(button(name));
      await pass();
      expect(calls.at(-1)).toEqual({ door, body: { side } });
      expect(button(name).getAttribute("aria-pressed")).toBe("true");
    }
    expect(calls.filter((c) => c.door === door)).toHaveLength(2);
    expect(notifyResult).not.toHaveBeenCalled();
  });

  // Rows ZL-7 and ZL-8a: photos that stand together have one pair of buttons, and each of them is placed.
  it("two photos nobody could place: one press places both, and their menu moves both", async () => {
    const seen = (id: string, side: string) =>
      came(id, { side, body: "photo", text: undefined, photo: { units: [] } });
    const both = (side: string) =>
      talk("p", {
        ...{ inCharge: [D], bothSides: true, entries: [seen("e1", side), seen("e2", side)] },
      });
    const doors = ["/conversations/t-p/entries/e1", "/conversations/t-p/entries/e2"];
    const placed = () => calls.filter((c) => doors.includes(c.door));
    const view = inbox({ buyers: { dayHasRoom: true }, conversations: [row("p")] });
    await show(view, ["TeamLead"], both("unclear"), "t");
    expect(screen.getAllByRole("button", { name: BUYING })).toHaveLength(1);
    for (const door of doors) answers[`PATCH ${door}`] = { side: "buyer" };
    answers["/inbox/p"] = both("buyer");
    fireEvent.click(button(BUYING));
    await pass();
    expect(placed()).toEqual(doors.map((door) => ({ door, body: { side: "buyer" } })));
    expect(button(BUYING).getAttribute("aria-pressed")).toBe("true");
    cleanup();
    calls = [];
    await show(view, ["TeamLead"], both("buyer"), "t");
    fireEvent.click(screen.getByRole("button", { name: /^Xếp lại tin lúc/ }));
    await pass();
    fireEvent.click(screen.getByRole("menuitemradio", { name: OWN }));
    await pass();
    expect(placed()).toEqual(doors.map((door) => ({ door, body: { side: "list" } })));
  });

  it("read again: a line that has a side can still be moved to the other one, from its own menu", async () => {
    const both = { ...p, bothSides: true as const };
    const door = "/conversations/t-p/entries/e1";
    await show(
      inbox({ buyers: { dayHasRoom: true }, conversations: [row("p")] }),
      ["TeamLead"],
      both,
      "t",
    );
    // e2 has its two buttons already.
    const menus = screen.getAllByRole("button", { name: /^Xếp lại tin lúc/ });
    expect(menus).toHaveLength(2);
    answers[`PATCH ${door}`] = { side: "list" };
    answers["/inbox/p"] = { ...both, entries: [came("e1", { side: "list" }), lines[1], lines[2]] };
    const open = async () => {
      fireEvent.click(screen.getAllByRole("button", { name: /^Xếp lại tin lúc/ })[0]!);
      await pass();
    };
    await open();
    const choice = (name: string) => screen.getByRole("menuitemradio", { name });
    expect(choice(BUYING).getAttribute("aria-checked")).toBe("true");
    fireEvent.click(choice(OWN));
    await pass();
    expect(calls.filter((c) => c.door === door)).toEqual([{ door, body: { side: "list" } }]);
    expect(notifyResult).not.toHaveBeenCalled();
    await open();
    expect(choice(OWN).getAttribute("aria-checked"), "the menu shows the old side").toBe("true");
  });

  it("a line the machine placed: refused, and the sentence says why", async () => {
    await show(
      inbox({ buyers: { dayHasRoom: true }, conversations: [row("p")] }),
      ["TeamLead"],
      { ...p, bothSides: true },
      "t",
    );
    answers["PATCH /conversations/t-p/entries/e3"] = {
      httpStatus: 409,
      error: "conflict",
      why: "not-unclear",
    };
    fireEvent.click(screen.getAllByRole("button", { name: /^Xếp lại tin lúc/ })[1]!);
    await pass();
    fireEvent.click(screen.getByRole("menuitemradio", { name: BUYING }));
    await pass();
    expect(notifyResult).toHaveBeenCalledWith({
      message: "Dòng này máy tự xếp, không đổi được.",
    });
  });

  it("somebody who only ever bought: no line has a menu", async () => {
    await lead();
    expect(screen.queryByRole("button", { name: /^Xếp lại tin/ }), "a menu for nothing").toBeNull();
  });

  it("not placed: said, and the line stays unplaced", async () => {
    await lead();
    answers["PATCH /conversations/t-p/entries/e2"] = 500;
    fireEvent.click(button(OWN));
    await pass();
    expect(notifyResult).toHaveBeenCalledWith({ message: "Chưa xếp được. Bạn thử lại." });
    expect(button(OWN).getAttribute("aria-pressed")).toBe("false");
  });
  it.each([
    ["still theirs", "t", 1],
    ["another person's", "x", 0],
  ])("not placed, and the page is %s by then: told to nobody else", async (_, who, times) => {
    const hand = await lead();
    let answer!: (status: number) => void;
    answers["PATCH /conversations/t-p/entries/e2"] = new Promise<number>((done) => (answer = done));
    fireEvent.click(button(OWN));
    await pass();
    hand(who);
    await act(async () => answer(500));
    await pass();
    expect(notifyResult, "told to whoever is in front of the page").toHaveBeenCalledTimes(times);
  });
});

describe("somebody was given a conversation, and it is a buyer's", () => {
  const PAUSED = `Người này là khách mua. ${LABELS.TeamLead.pref} lo tiếp cuộc trò chuyện này.`;
  const paused = { httpStatus: 404, error: "not-found", why: "assignment-paused" };

  it("while they have it open: the words go and the sentence says who goes on with it", async () => {
    await show(inbox({ conversations: [row("m")] }), ["ListAgent"], talk("m"), "d");
    fireEvent.change(screen.getByRole("textbox", { name: INBOX_COPY.message }), {
      target: { value: "viết dở" },
    });
    answers["/inbox/m"] = paused;
    answers["/inbox"] = inbox();
    await pass(3_000);
    expect(text()).toContain(PAUSED);
    expect(text()).not.toContain("[lời e1]");
    expect(text()).not.toContain(INBOX_COPY.noLongerMine);
    expect(screen.getByRole<HTMLTextAreaElement>("textbox").value).toBe("viết dở");
    // The same address without the reason is the plain sentence again.
    answers["/inbox/m"] = 404;
    await pass(3_000);
    expect(text()).not.toContain(PAUSED);
  });

  it("opened from an old address: the same sentence, not that there is no such conversation", async () => {
    answers["/inbox/m"] = paused;
    answers["/inbox"] = inbox();
    address.path = "/inbox/m";
    render(
      <SessionRoles roles={["ListAgent"]}>
        <InboxDrafts owner="d">
          <InboxScreen me="d" />
        </InboxDrafts>
      </SessionRoles>,
    );
    await pass();
    expect(text()).toContain(PAUSED);
    expect(text()).not.toContain(INBOX_COPY.noSuch);
  });
});

describe("a buyer is given to nobody by hand", () => {
  const lead = (more: object, role: Role = "TeamLead") =>
    show(
      inbox({ buyers: { dayHasRoom: true }, conversations: [row("m", { isBuyer: true })] }),
      [role],
      talk("m", { isBuyer: true, ...more }),
      "t",
    );

  it("a sentence and the way to the contacts stand where the box would be", async () => {
    await lead({});
    expect(text()).toContain(BUYER_COPY["buyer-not-assigned"]);
    expect(screen.getByRole("link", { name: CONTACTS }).getAttribute("href")).toBe("/contacts");
    expect(screen.queryByRole("combobox")).toBeNull();
    expect(text(), "who looks after them").toContain("[Tên] K");
  });

  it("the admin, who may not open the contacts, reads the sentence and gets no way that ends in a refusal", async () => {
    await lead({}, "CompanyAdmin");
    expect(text()).toContain(BUYER_COPY["buyer-not-assigned"]);
    expect(screen.queryByRole("link", { name: CONTACTS })).toBeNull();
  });

  it("an assignment that stands still can still be taken back", async () => {
    await lead({ assignedTo: "f", assignment: "a1" });
    expect(text()).toContain(BUYER_COPY["buyer-not-assigned"]);
    expect(screen.getByRole("combobox")).toBeTruthy();
  });
});
