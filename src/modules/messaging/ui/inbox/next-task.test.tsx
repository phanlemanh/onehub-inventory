// @vitest-environment jsdom
// Row ZL-5 (nhan-chu-nha-tu-hom-nay), Task 7: the inbox says what is still to be done for whom, in the words and the order of
// Today, and lists only those when asked to. Only a list agent has any of it, and there is no digit in it.
import { useSyncExternalStore } from "react";

import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { FRAME_COPY } from "@/components/templates/frame-copy";
import { LABELS } from "@/generated/labels";
import type { Role } from "@/generated/ontology";
import { SessionRoles } from "@/modules/identity/ui";

import type { NextTasks } from "../../ask";
import type { ConversationRow, ConversationView, EntryView, InboxView } from "../../conversation";
import { InboxDrafts } from "./drafts";
import { InboxScreen } from "./inbox-screen";

const { address, told } = vi.hoisted(() => ({
  told: vi.fn(),
  address: { path: "/inbox", listeners: new Set<() => void>() },
}));
vi.mock("next/navigation", () => {
  const read = <T,>(of: (url: URL) => T) =>
    // eslint-disable-next-line react-hooks/rules-of-hooks -- the two hooks of the router, over one address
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
    usePathname: () => read((url) => url.pathname),
    useSearchParams: () => new URLSearchParams(read((url) => url.search)),
  };
});
vi.mock("@/components/templates/notify", () => ({ notifyResult: told }));

const NOW = new Date("2026-12-25T03:00:00.000Z");
const AT = "2026-12-25T01:12:00.000Z";
const QUESTION = "Nhà mình còn bán không ạ?";
const PRICE = "Gọi chỉnh giá";
const WAITING = "Hỏi lại hàng chờ";
const ME: ConversationRow["inCharge"] = [{ userId: "la", name: "[Tên] LA", how: "unit" }];
const came: EntryView = { id: "e1", seq: 1, kind: "in", body: "text", text: "tin 1", wroteAt: AT };
const row = (contact: string, more: Partial<ConversationRow> = {}): ConversationRow => ({
  id: `t-${contact}`,
  contactId: contact,
  name: `[Tên] ${contact}`,
  units: ["SA5 12.08"],
  status: "open",
  waiting: true,
  last: came,
  lastAt: AT,
  inCharge: ME,
  ...more,
});
const unit = (listingId: string, unitCode: string) => ({
  ...{ listingId, unitCode, status: "Active" as const, listPrice: 3_250_000_000 },
  lastConfirmedAt: AT,
  keeper: "me" as const,
});
const talk = (contact: string, more: Partial<ConversationView> = {}): ConversationView => ({
  ...{ id: `t-${contact}`, contactId: contact, name: `[Tên] ${contact}`, units: ["SA5 12.08"] },
  ...{ status: "open", waiting: true, block: null, entries: [came], more: false },
  keptUnits: [unit("l-1", "S1.01-0905"), unit("l-9", "S1.01-0909")],
  ...{ recorded: [], unkept: [] },
  ...{ inCharge: ME, assignedTo: null, assignment: null },
  ...more,
});
const INBOX: InboxView = {
  ...{ channel: { state: "connected" }, held: false, dayHasRoom: true },
  conversations: [row("a"), row("b"), row("c"), row("x", { status: "done", waiting: false })],
  owners: [],
};
const TASKS: NextTasks = {
  a: [
    { listingId: "l-1", unitCode: "S1.01-0905", task: "price" },
    { listingId: "l-2", unitCode: "C1-1301", task: "waiting" },
  ],
  b: [{ listingId: "l-3", unitCode: "C1-1302", task: "waiting" }],
};

type Call = { call: string; body?: Record<string, unknown> };
let calls: Call[];
let answers: Record<string, unknown>;
let shown: DocumentVisibilityState;
const goTo = (path: string) => {
  address.path = path;
  for (const changed of address.listeners) changed();
};
const asked = () => calls.filter(({ call }) => call === "GET /next-tasks").length;
const pass = (ms = 0) => act(() => vi.advanceTimersByTimeAsync(ms));

beforeEach(() => {
  vi.useFakeTimers({ now: NOW });
  calls = [];
  told.mockReset();
  shown = "visible";
  address.path = "/inbox";
  answers = {
    "GET /inbox": INBOX,
    "GET /inbox/a": talk("a"),
    "GET /next-tasks": { tasks: TASKS, keeps: true },
  };
  vi.stubGlobal("matchMedia", () => ({
    matches: true,
    addEventListener() {},
    removeEventListener() {},
  }));
  vi.spyOn(document, "visibilityState", "get").mockImplementation(() => shown);
  vi.spyOn(window.history, "pushState").mockImplementation((_, __, url) => goTo(String(url)));
  vi.spyOn(window.history, "replaceState").mockImplementation((_, __, url) => goTo(String(url)));
  vi.stubGlobal("fetch", async (path: string, init: RequestInit = {}) => {
    const call = `${init.method ?? "GET"} ${path.replace("/api/v1/messaging", "")}`;
    calls.push({ call, ...(init.body ? { body: JSON.parse(String(init.body)) } : {}) });
    const answer = (await answers[call.replace(/\?conversation=[^&]*$/, "")]) ?? 404;
    return typeof answer === "number"
      ? Response.json({ error: "x" }, { status: answer })
      : Response.json(answer);
  });
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const pageOf = (owner: string, roles: Role[]) => (
  <SessionRoles roles={roles}>
    <InboxDrafts owner={owner}>
      <InboxScreen me="la" />
    </InboxDrafts>
  </SessionRoles>
);
async function open(path = "/inbox", roles: Role[] = ["ListAgent"]) {
  address.path = path;
  const page = render(pageOf("a", roles));
  await pass(20);
  return page;
}
const rowOf = (contact: string) =>
  document.querySelector<HTMLElement>(`[data-conversation="t-${contact}"]`);
const taskOn = (contact: string) =>
  rowOf(contact)?.querySelector("[data-slot=next-task]")?.textContent ?? null;
const listed = () =>
  [...document.querySelectorAll<HTMLElement>("[data-conversation]")].map(
    (at) => at.dataset.conversation,
  );
const filter = () => screen.queryByRole("button", { name: /^Lọc/ });
async function choose(name: string) {
  fireEvent.click(filter()!);
  await pass(300);
  fireEvent.click(screen.getByRole("menuitemradio", { name }));
  await pass(300);
}

describe("on a conversation", () => {
  it("the first task of its owner, with the unit; an owner without one says nothing", async () => {
    await open();
    expect(taskOn("a")).toBe(`${PRICE} · S1.01-0905`);
    expect(taskOn("b")).toBe(`${WAITING} · C1-1302`);
    expect(taskOn("c")).toBeNull();
  });

  it("another session: the tasks of the one before are gone before its own are read", async () => {
    const page = await open();
    expect(taskOn("a")).toBe(`${PRICE} · S1.01-0905`);
    answers["GET /next-tasks"] = 500;
    page.rerender(pageOf("b", ["ListAgent"]));
    await pass(20);
    expect(rowOf("a")).not.toBeNull();
    expect(taskOn("a"), "a task of the session before").toBeNull();
  });

  it("a unit with no code: the task alone, no dangling dot", async () => {
    answers["GET /next-tasks"] = {
      keeps: true,
      tasks: { a: [{ listingId: "l", unitCode: "", task: "price" }] },
    };
    await open();
    expect(taskOn("a")).toBe(PRICE);
  });

  it("the unit column says it of the very unit, and nothing of the others", async () => {
    await open("/inbox/a?conversation=t-a");
    const units = within(screen.getByRole("complementary")).getAllByRole("listitem");
    expect(units.map((at) => at.textContent!.includes(`${LABELS.NextTask.pref}${PRICE}`))).toEqual([
      true,
      false,
    ]);
  });
});

describe("the filter", () => {
  it("lists only the conversations with that task, on every card, and names it without a digit", async () => {
    answers["GET /next-tasks"] = { tasks: { ...TASKS, x: TASKS.b }, keeps: true };
    await open();
    await choose(WAITING);
    expect(listed()).toEqual(["t-a", "t-b", "t-x"]);
    expect(taskOn("a"), "the task that is asked for").toBe(`${WAITING} · C1-1301`);
    expect(filter()!.textContent).toBe(`Lọc: ${WAITING}`);
    expect(address.path).toBe("/inbox?task=waiting");
    expect(screen.queryByRole("tab")).toBeNull();
    await choose(PRICE);
    expect(listed()).toEqual(["t-a"]);
    await choose("Tất cả");
    expect(listed()).toEqual(["t-a", "t-b", "t-c"]);
    expect(filter()!.textContent).toBe("Lọc");
    expect(address.path).toBe("/inbox");
  });

  it("stays while a conversation is opened and on the way back", async () => {
    await open("/inbox?task=price");
    fireEvent.click(rowOf("a")!);
    await pass(20);
    expect(address.path).toBe("/inbox/a?conversation=t-a&task=price");
    expect(listed()).toEqual(["t-a"]);
  });

  it("changed beside an open conversation: it keeps the open conversation and its words", async () => {
    await open("/inbox/a?conversation=t-a");
    const box = () => screen.getByRole<HTMLTextAreaElement>("textbox", { name: "Tin nhắn" });
    fireEvent.change(box(), { target: { value: "đang viết dở" } });
    await choose(WAITING);
    expect(address.path).toBe("/inbox/a?conversation=t-a&task=waiting");
    expect(box().value).toBe("đang viết dở");
  });

  it("nobody with that task: it says so and offers every conversation again", async () => {
    answers["GET /next-tasks"] = { tasks: {}, keeps: true };
    await open("/inbox?task=price");
    expect(document.body.textContent).toContain("Không có cuộc nào có việc này.");
    fireEvent.click(screen.getByRole("button", { name: "Bỏ lọc" }));
    await pass(20);
    expect(listed()).toEqual(["t-a", "t-b", "t-c"]);
  });

  it("the tasks cannot be read: never «nobody», but a way to read them again", async () => {
    answers["GET /next-tasks"] = 500;
    await open("/inbox?task=price");
    expect(document.body.textContent).not.toContain("Không có cuộc nào có việc này.");
    answers["GET /next-tasks"] = { tasks: TASKS, keeps: true };
    fireEvent.click(screen.getByRole("button", { name: FRAME_COPY.retry }));
    await pass(20);
    expect(listed()).toEqual(["t-a"]);
  });

  it("an address with another word is no filter", async () => {
    await open("/inbox?task=photos");
    expect(listed()).toEqual(["t-a", "t-b", "t-c"]);
    expect(filter()!.textContent).toBe("Lọc");
  });
});

describe("when it is read", () => {
  it("at opening and when the tab comes back: a saved call takes the task away", async () => {
    await open();
    await pass(60_000);
    expect(asked(), "asked while the tab only stood there").toBe(1);
    answers["GET /next-tasks"] = { tasks: { b: TASKS.b }, keeps: true };
    for (const state of ["hidden", "visible"] as const) {
      shown = state;
      document.dispatchEvent(new Event("visibilitychange"));
    }
    await pass(20);
    expect(asked()).toBe(2);
    expect(taskOn("a")).toBeNull();
    expect(taskOn("b")).toBe(`${WAITING} · C1-1302`);
  });

  it("a list agent who keeps no unit has no task and no filter, also by the address", async () => {
    answers["GET /next-tasks"] = { tasks: {}, keeps: false };
    await open("/inbox?task=price");
    expect(filter(), "a filter with nothing in it").toBeNull();
    expect(listed()).toEqual(["t-a", "t-b", "t-c"]);
  });

  it("a keeper with nothing left to do today keeps the filter", async () => {
    answers["GET /next-tasks"] = { tasks: {}, keeps: true };
    await open();
    expect(filter()!.textContent).toBe("Lọc");
  });

  it("the filter comes once it is known that they keep a unit, and goes with the last one", async () => {
    let tell = (_: unknown) => {};
    answers["GET /next-tasks"] = new Promise((done) => (tell = done));
    await open();
    expect(listed()).toEqual(["t-a", "t-b", "t-c"]);
    expect(filter(), "a filter before anybody knows").toBeNull();
    tell({ tasks: TASKS, keeps: true });
    await pass(20);
    expect(filter()).not.toBeNull();
    answers["GET /next-tasks"] = { tasks: {}, keeps: false };
    for (const state of ["hidden", "visible"] as const) {
      shown = state;
      document.dispatchEvent(new Event("visibilitychange"));
    }
    await pass(20);
    expect(filter()).toBeNull();
  });

  it.each<Role>(["TeamLead", "CompanyAdmin", "BuyerAgent"])(
    "%s: nothing is asked, no task and no filter, also by the address",
    async (role) => {
      await open("/inbox?place=all&task=price", [role]);
      expect(asked()).toBe(0);
      expect(filter()).toBeNull();
      expect(document.body.textContent).not.toContain(PRICE);
      expect(listed()).toEqual(["t-a", "t-b", "t-c"]);
    },
  );
});

describe("a question from Today that did not go", () => {
  const failed = (ask: object): EntryView =>
    ({
      ...{ id: "e2", seq: 2, kind: "out", text: QUESTION, author: "[Tên] D" },
      ...{ at: AT, delivery: "not-sent", why: "refused", ask },
    }) as EntryView;
  const resend = () => screen.queryByRole("button", { name: "Gửi lại" });

  it("its keeper of now sends it again, as the same question", async () => {
    answers["GET /inbox/a"] = talk("a", { entries: [failed({ unitCode: "C", again: true })] });
    answers["POST /conversations/t-a/messages"] = failed({ unitCode: "C", again: true });
    await open("/inbox/a?conversation=t-a");
    fireEvent.click(resend()!);
    await pass(20);
    const sent = calls.filter(({ call }) => call === "POST /conversations/t-a/messages");
    expect(sent.map(({ body }) => body)).toEqual([
      { requestId: expect.any(String), text: QUESTION, again: "e2" },
    ]);
  });

  it.each([
    ["[Tên] E", "Tin này hỏi về căn của [Tên] E. Để [Tên] E gửi lại."],
    [null, `${LABELS.Unit.pref} này chưa có ai giữ. ${LABELS.ClaimListing.pref} rồi gửi lại.`],
  ])("another holder (%s): why, in the place of the button", async (holder, why) => {
    answers["GET /inbox/a"] = talk("a", { entries: [failed({ unitCode: "C", holder })] });
    await open("/inbox/a?conversation=t-a");
    expect(resend()).toBeNull();
    expect(document.body.textContent).toContain(why);
  });

  it("the unit is in the inventory no more: why, in the place of the button", async () => {
    answers["GET /inbox/a"] = talk("a", { entries: [failed({ gone: true })] });
    await open("/inbox/a?conversation=t-a");
    expect(resend(), "a question about a removed unit can be sent again").toBeNull();
    expect(document.body.textContent).toContain(
      `${LABELS.Unit.pref} này không còn trong kho nên không gửi lại được.`,
    );
  });

  it("a message written in the inbox names no question", async () => {
    const plain = { ...failed({}), ask: undefined } as EntryView;
    answers["GET /inbox/a"] = talk("a", { entries: [plain] });
    answers["POST /conversations/t-a/messages"] = plain;
    await open("/inbox/a?conversation=t-a");
    fireEvent.click(resend()!);
    await pass(20);
    expect(calls.find(({ call }) => call === "POST /conversations/t-a/messages")!.body).toEqual({
      requestId: expect.any(String),
      text: QUESTION,
    });
  });
});
