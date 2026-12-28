// @vitest-environment jsdom
// Row ZL-3 (AC-1, AC-4, AC-5, AC-8): the inbox screen for whoever gives conversations, for the one they are given to, and for the
// keeper of a unit. The parts have tests of their own; here they stand in the screen.
import { useSyncExternalStore, type ReactNode } from "react";

import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { FRAME_COPY } from "@/components/templates/frame-copy";
import { Button } from "@/components/ui/button";
import { OWN_PRESS_MS } from "@/components/candidate/own-press";
import { LABELS } from "@/generated/labels";
import type { Role } from "@/generated/ontology";
import { SessionRoles } from "@/modules/identity/ui";

import type { ConversationRow, ConversationView, InboxView, Words } from "../../conversation";
import type { LockView } from "../../lock";
import type { InCharge } from "../../places";
import { PERSON_COPY } from "../person/copy";
import { SENDER_COPY } from "./assign-copy";
import { INBOX_COPY, lookupSentence } from "./copy";
import { InboxDrafts, useDraft } from "./drafts";
import { InboxScreen } from "./inbox-screen";
import { lockSentence, STILL_THEM, UNLOCK_COPY } from "./lock-copy";

const { address } = vi.hoisted(() => ({
  address: { path: "/inbox", listeners: new Set<() => void>() },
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
vi.mock("@/components/templates/notify", () => ({ notifyResult: vi.fn() }));

const ZALO = LABELS.LeadSourceSocialZalo.pref;
const NOW = new Date("2026-12-25T05:00:00.000Z");
const AT = "2026-12-25T01:12:00.000Z";
const D: InCharge = { userId: "d", name: "[Tên] D", how: "unit" };
const F: InCharge = { userId: "f", name: "[Tên] F", how: "assigned" };
const G: InCharge = { userId: "g", name: "[Tên] G", how: "assigned" };
const came: Words = {
  id: "e1",
  seq: 1,
  kind: "in",
  body: "text",
  text: "Chào em",
  wroteAt: AT,
};
const row = (id: string, inCharge: InCharge[], more: Partial<ConversationRow> = {}) =>
  ({
    id: `t-${id}`,
    contactId: id,
    name: `[Tên] ${id}`,
    units: ["SA5 12.08"],
    status: "open",
    waiting: true,
    last: came,
    lastAt: AT,
    inCharge,
    ...more,
  }) satisfies ConversationRow;
const talk = (
  id: string,
  inCharge: InCharge[],
  more: Partial<ConversationView> = {},
): ConversationView => ({
  id: `t-${id}`,
  contactId: id,
  name: `[Tên] ${id}`,
  units: ["SA5 12.08"],
  status: "open",
  waiting: true,
  block: null,
  entries: [came],
  more: false,
  keptUnits: [],
  recorded: [],
  unkept: [],
  inCharge,
  assignedTo: null,
  assignment: null,
  ...more,
});
const list = (conversations: ConversationRow[], more: Partial<InboxView> = {}): InboxView => ({
  channel: { state: "connected" },
  held: false,
  dayHasRoom: true,
  conversations,
  owners: [],
  ...more,
});
const ROWS = [row("a", [D]), row("b", []), row("c", [D, G])];

type Call = { method: string; path: string; body?: Record<string, unknown> };
let calls: Call[];
let answers: Record<string, object | number>;
/** What a door says when a rule of the conversation refuses. */
let refusals: Record<string, object>;
/** The doors that have not answered yet. */
let silent: Set<string>;
/** The doors the network does not reach. */
let down: Set<string>;
/** For whom the calls said that their tab was drawn, and who it was drawn for. */
let drawnFor: { said: Set<string | null>; is: Set<string> };
const API = "/api/v1/messaging";
const goTo = (path: string) => {
  address.path = path;
  for (const changed of address.listeners) changed();
};

beforeEach(() => {
  vi.useFakeTimers({ now: NOW });
  calls = [];
  refusals = {};
  silent = new Set();
  down = new Set();
  drawnFor = { said: new Set(), is: new Set() };
  answers = { "GET /inbox": list(ROWS) };
  for (const { id, inCharge } of ROWS)
    answers[`GET /inbox/${id.slice(2)}`] = talk(id.slice(2), inCharge);
  vi.stubGlobal("matchMedia", () => ({
    matches: false,
    addEventListener() {},
    removeEventListener() {},
  }));
  vi.spyOn(window.history, "pushState").mockImplementation((_, __, url) => goTo(String(url)));
  vi.stubGlobal("fetch", async (path: string, init: RequestInit = {}) => {
    const call = { method: init.method ?? "GET", path: path.slice(API.length) };
    calls.push({ ...call, ...(init.body ? { body: JSON.parse(String(init.body)) } : {}) });
    const door = `${call.method} ${call.path}`.replace(/\?conversation=[^&]*$/, "");
    drawnFor.said.add(new Headers(init.headers).get("x-tab-owner"));
    if (silent.has(door)) return new Promise<Response>(() => {});
    if (down.has(door)) throw new TypeError("Failed to fetch");
    if (refusals[door]) return Response.json(refusals[door], { status: 409 });
    const answer = door.endsWith("/here") ? (answers[door] ?? { others: [] }) : answers[door];
    return typeof answer === "object"
      ? Response.json(answer)
      : Response.json({ error: "x" }, { status: answer ?? 404 });
  });
});
afterEach(() => {
  cleanup();
  // Of every case here: no call goes out without saying it.
  expect(drawnFor.said).toEqual(drawnFor.is);
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const pass = (ms = 0) => act(async () => void (await vi.advanceTimersByTimeAsync(ms)));
const shell = (role: Role | readonly Role[], me: string, beside?: ReactNode) => {
  drawnFor.is.add(me);
  return (
    <SessionRoles roles={typeof role === "string" ? [role] : [...role]}>
      <InboxDrafts owner={me}>
        {beside}
        <InboxScreen me={me} />
      </InboxDrafts>
    </SessionRoles>
  );
};
let page: ReturnType<typeof render>;
async function open(path: string, role: Role | readonly Role[], me: string) {
  address.path = path;
  page = render(shell(role, me));
  await pass();
}
/** The page is drawn anew for somebody else, in the same place. */
const again = async (me: string, role: Role) => {
  page.rerender(shell(role, me));
  await pass();
};
const listed = () =>
  screen
    .queryAllByRole("link")
    .map((link) => link.dataset["contact"])
    .filter(Boolean);
const rowOf = (id: string) =>
  screen.getAllByRole("link").find((link) => link.dataset["contact"] === id)!;
const text = () => document.body.textContent ?? "";
const press = (name: string) =>
  act(async () => void fireEvent.click(screen.getByRole("button", { name })));

const pick = async (name: string) => {
  const kind = screen.getByRole("combobox", { name: LABELS.ContactTypes.pref });
  await act(async () => void fireEvent.click(kind));
  await choose(name);
};
/** In a box that is open. */
const choose = async (name: string) => {
  await pass();
  const option = screen.getByRole("option", { name });
  await act(async () => {
    fireEvent.pointerDown(option, { pointerType: "mouse" });
    fireEvent.mouseDown(option);
    fireEvent.pointerUp(option, { pointerType: "mouse" });
    fireEvent.mouseUp(option);
    fireEvent.click(option);
  });
};

it("a team lead starts at what nobody looks after; the other places are addresses", async () => {
  await open("/inbox", "TeamLead", "g");
  expect(listed()).toEqual(["b"]);
  for (const [path, ids] of [
    ["/inbox?place=mine", ["c"]],
    ["/inbox?place=all", ["a", "b", "c"]],
  ] as const) {
    act(() => goTo(path));
    expect(listed(), path).toEqual(ids);
  }
});

it("a list agent has one list, whatever the address says", async () => {
  await open("/inbox?place=unassigned", "ListAgent", "d");
  expect(listed()).toEqual(["a", "b", "c"]);
  expect(rowOf("a").getAttribute("href")).toBe("/inbox/a?conversation=t-a");
});

it("a conversation is opened from its place and leads back to it, also when it was opened by its address", async () => {
  await open("/inbox?place=all", "TeamLead", "g");
  // In a tab of its own too, where nothing is pressed here.
  expect(rowOf("a").getAttribute("href")).toBe("/inbox/a?conversation=t-a&place=all");
  await act(async () => void fireEvent.click(rowOf("a")));
  expect(address.path).toBe("/inbox/a?conversation=t-a&place=all");
  expect(listed()).toEqual(["a", "b", "c"]);
  cleanup();
  await open("/inbox/a?conversation=t-a&place=all", "TeamLead", "g");
  await press(INBOX_COPY.back);
  expect(address.path).toBe("/inbox?place=all");
});

it("whoever gives conversations reads in the list who looks after each", async () => {
  await open("/inbox?place=all", "TeamLead", "g");
  expect(rowOf("c").textContent).toContain("[Tên] D, [Tên] G");
  expect(rowOf("b").textContent).toContain(LABELS.UnassignedConversations.pref);
});

it("a search of a team lead goes over every place", async () => {
  await open("/inbox", "TeamLead", "g");
  fireEvent.change(screen.getByRole("searchbox"), { target: { value: "[Tên] a" } });
  expect(listed()).toEqual(["a"]);
});

it.each([
  ["/inbox", "Cuộc nào cũng đã có người lo.", "Tất cả", "/inbox?place=all"],
  ["/inbox?place=mine", "Chưa có cuộc nào của bạn.", LABELS.UnassignedConversations.pref, "/inbox"],
])("%s empty says so and leads on", async (path, says, next, href) => {
  answers["GET /inbox"] = list([row("a", [D])]);
  await open(path, "TeamLead", "g");
  expect(text()).toContain(says);
  expect(screen.getByRole("link", { name: next }).getAttribute("href")).toBe(href);
});

it("a conversation given to a person says by whom, until the answer no longer does", async () => {
  answers["GET /inbox"] = list([row("a", [D, F], { givenBy: "[Tên] G" })]);
  await open("/inbox", "ListAgent", "f");
  expect(rowOf("a").textContent).toContain("[Tên] G giao cho bạn");
  answers["GET /inbox"] = list([row("a", [D, F])]);
  await pass(15_000);
  expect(rowOf("a").textContent).not.toContain("giao cho bạn");
});

it("a team lead gives the open conversation; it leaves the place and stays open", async () => {
  answers["GET /conversations/assignees"] = { people: [{ userId: "f", name: "[Tên] F" }] };
  answers["POST /conversations/t-b/assignment"] = { assignment: "x1" };
  await open("/inbox/b?conversation=t-b", "TeamLead", "g");
  const box = screen.getByRole("combobox", { name: LABELS.ContactOwnerMember.pref });
  await act(async () => void fireEvent.click(box));
  answers["GET /inbox"] = list([row("a", [D]), row("b", [F])]);
  answers["GET /inbox/b"] = talk("b", [F], {
    assignedTo: "f",
    assignment: "x1",
    entries: [came, { id: "x1", seq: 2, kind: "assign", author: "[Tên] G", to: "[Tên] F", at: AT }],
  });
  await pass();
  const option = screen.getByRole("option", { name: "[Tên] F" });
  await act(async () => {
    fireEvent.pointerDown(option, { pointerType: "mouse" });
    fireEvent.mouseDown(option);
    fireEvent.pointerUp(option, { pointerType: "mouse" });
    fireEvent.mouseUp(option);
    fireEvent.click(option);
  });
  await pass();
  const given = calls.find((call) => call.path === "/conversations/t-b/assignment");
  expect(given?.body).toMatchObject({ to: "f", seen: null });
  expect(listed()).toEqual([]);
  expect(box.textContent).toContain("[Tên] F");
  expect(screen.getByRole("log").textContent).toMatch(
    /\[Tên\] G giao cuộc này cho \[Tên\] F.*08:12/,
  );
});

it("taken back is a line too, and names nobody", async () => {
  answers["GET /inbox/a"] = talk("a", [D], {
    entries: [came, { id: "x2", seq: 2, kind: "assign", author: "[Tên] G", to: null, at: AT }],
  });
  await open("/inbox/a", "ListAgent", "d");
  expect(screen.getByRole("log").textContent).toMatch(/\[Tên\] G bỏ giao cuộc này/);
});

it("an assignment that ended by itself says why, and names nobody who pressed", async () => {
  answers["GET /inbox/a"] = talk("a", [D], {
    entries: [came, { id: "x3", seq: 2, kind: "assign", author: null, to: "[Tên] F", at: AT }],
  });
  await open("/inbox/a", "ListAgent", "d");
  expect(screen.getByRole("log").textContent).toMatch(
    /Cuộc này sang liên hệ khác nên không còn giao cho \[Tên\] F.*08:12/,
  );
});

it("a list agent reads who looks after the conversation and cannot change it", async () => {
  await open("/inbox/c", "ListAgent", "d");
  expect(text()).toContain("[Tên] D, [Tên] G");
  expect(screen.queryByRole("combobox")).toBeNull();
});

it("who else has it open stands above the box one writes in", async () => {
  answers["POST /conversations/t-a/here"] = { others: ["[Tên] D"] };
  await open("/inbox/a", "TeamLead", "g");
  expect(text()).toContain("[Tên] D cũng đang mở cuộc trò chuyện này.");
});

it("an owner none of whose units has a keeper says so, in the list and in the conversation", async () => {
  answers["GET /inbox"] = list([row("b", [], { units: [] })]);
  answers["GET /inbox/b"] = talk("b", [], { units: [] });
  await open("/inbox/b?conversation=t-b", "TeamLead", "g");
  const says = `${LABELS.Seller.alt[0]} này không còn căn nào có người giữ.`;
  expect(rowOf("b").textContent).toContain(says);
  expect(screen.getAllByText(says)).toHaveLength(2);
  expect(text()).not.toContain(INBOX_COPY.noCode);
});

it.each([
  [[D, F], "f", "Cuộc này không còn là của bạn."],
  [[D], "d", INBOX_COPY.noLongerMine],
])(
  "lost while writing: what is said fits how it was theirs, the words stay",
  async (charge, me, says) => {
    answers["GET /inbox/a"] = talk("a", charge);
    await open("/inbox/a", "ListAgent", me);
    fireEvent.change(screen.getByRole("textbox", { name: INBOX_COPY.message }), {
      target: { value: "viết dở" },
    });
    answers["GET /inbox/a"] = 404;
    await pass(3_000);
    expect(text()).toContain(says);
    expect((screen.getByRole("textbox") as HTMLTextAreaElement).value).toBe("viết dở");
  },
);

it.each([
  [INBOX_COPY.reply, INBOX_COPY.message, INBOX_COPY.send, "messages"],
  [LABELS.InternalNote.pref, LABELS.InternalNote.pref, INBOX_COPY.saveNote, "notes"],
])(
  "%s: the answer was lost, then the conversation is taken away and given back: nobody is told it did not go, and it is one press",
  async (pane, box, button, door) => {
    answers["GET /inbox/a"] = talk("a", [D, F]);
    await open("/inbox/a", "ListAgent", "f");
    fireEvent.click(screen.getByRole("tab", { name: pane }));
    fireEvent.change(screen.getByRole("textbox", { name: box }), { target: { value: "viết rồi" } });
    answers[`POST /conversations/t-a/${door}`] = 500;
    await press(button);
    await pass(3_000);
    answers["GET /inbox/a"] = 404;
    await pass(3_000);
    expect(text()).toContain("Cuộc này không còn là của bạn.");
    expect((screen.getByRole("textbox") as HTMLTextAreaElement).value).toBe("viết rồi");
    expect(text(), "told that it did not go, and nobody knows").not.toMatch(/chưa gửi|chưa lưu/);
    expect(text()).toContain(INBOX_COPY.leftUnsure);

    answers["GET /inbox/a"] = talk("a", [D, F]);
    await pass(3_000);
    fireEvent.click(screen.getByRole("tab", { name: pane }));
    await press(button);
    await pass(3_000);
    const ids = calls
      .filter((c) => c.path === `/conversations/t-a/${door}`)
      .map((c) => (c.body as { requestId: string }).requestId);
    expect(ids).toHaveLength(2);
    expect(new Set(ids).size, "a second press of the same words").toBe(1);
  },
);

it("the contact was removed while somebody wrote: the press is refused and the words are still there to copy", async () => {
  answers["GET /inbox/a"] = talk("a", [D, F]);
  await open("/inbox/a", "ListAgent", "f");
  fireEvent.change(screen.getByRole("textbox", { name: INBOX_COPY.message }), {
    target: { value: "viết dở" },
  });
  answers["POST /conversations/t-a/messages"] = 403;
  answers["GET /inbox/a"] = 404;
  await press(INBOX_COPY.send);
  await pass(3_000);
  expect(calls.filter((c) => c.path === "/conversations/t-a/messages")).toHaveLength(1);
  expect(text()).toContain("Cuộc này không còn là của bạn.");
  const left = screen.getByRole<HTMLTextAreaElement>("textbox");
  expect(left.value).toBe("viết dở");
  expect(left.readOnly).toBe(true);
});

/** A team lead at a conversation that nobody is sure of: words being written, and the card of the call open over them. */
async function leadAtTheCard() {
  answers["GET /inbox/a"] = talk("a", [D], {
    block: "locked",
    lock: { why: "merged-late", call: "mine", sure: true },
  });
  answers["GET /conversations/t-a/unlock"] = {
    name: "[Tên] a",
    units: ["SA5 12.08"],
    tail: "0xx",
    number: "n1",
    wroteAt: AT,
  };
  await open("/inbox/a?conversation=t-a&place=all", "TeamLead", "g");
  fireEvent.change(screen.getByRole("textbox", { name: INBOX_COPY.message }), {
    target: { value: "viết dở" },
  });
  await press(UNLOCK_COPY.open);
  expect(screen.getByRole("dialog").textContent).toContain("0xx");
}
const nothingRead = () => {
  expect(screen.queryByRole("dialog"), "the card of the call is still open").toBeNull();
  for (const read of ["Chào em", "SA5 12.08", "0xx"]) expect(text()).not.toContain(read);
};

it("a colleague called meanwhile and the number changed: the card stays until it is closed, then the lookup is offered", async () => {
  await leadAtTheCard();
  answers["GET /inbox/a"] = talk("a", [D], {
    block: "number-changed",
    find: { phones: 1, version: 1 },
  });
  await pass(15_000);
  expect(screen.queryByRole("dialog"), "gone without a word").not.toBeNull();
  expect(text()).toContain(UNLOCK_COPY.changed);
  // The cross of the dialog has the same name.
  fireEvent.click(screen.getAllByRole("button", { name: UNLOCK_COPY.close })[0]!);
  await pass(400);
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(screen.queryByRole("button", { name: FINDS })).not.toBeNull();
});

it("a team lead who becomes a list agent meanwhile: the conversation and the card of the call go, the words stay", async () => {
  await leadAtTheCard();
  answers["GET /inbox"] = list([]);
  answers["GET /inbox/a"] = 404;
  await pass(15_000);
  nothingRead();
  expect(text()).toContain("Cuộc này không còn là của bạn.");
  expect(screen.getByRole<HTMLTextAreaElement>("textbox", { name: INBOX_COPY.message }).value).toBe(
    "viết dở",
  );
});

it("a team lead who loses every role of the inbox meanwhile reads nothing of it any more", async () => {
  await leadAtTheCard();
  answers["GET /inbox"] = 403;
  answers["GET /inbox/a"] = 403;
  await pass(3_000);
  nothingRead();
  expect(text()).toContain(FRAME_COPY.forbidden.title);
});

it("the list is read again at once when the open conversation is no longer there", async () => {
  await leadAtTheCard();
  answers["GET /inbox"] = list([]);
  answers["GET /inbox/a"] = 404;
  await pass(3_000);
  nothingRead();
});

it("the conversation went to somebody else and the network fails: its row is gone too, not only its messages", async () => {
  answers["GET /inbox"] = list([row("a", [F]), row("c", [F])]);
  await open("/inbox/a?conversation=t-a", "ListAgent", "f");
  answers["GET /inbox/a"] = 404;
  down.add("GET /inbox");
  await pass(3_000);
  down.add("GET /inbox/a");
  await pass(15_000);
  expect(listed()).toEqual(["c"]);
  expect(screen.queryByRole("log")).toBeNull();
});

it("a team lead who lost every role, and then the network fails: nothing comes back", async () => {
  await leadAtTheCard();
  answers["GET /inbox"] = 403;
  answers["GET /inbox/a"] = 403;
  await pass(15_000);
  for (const door of ["GET /inbox", "GET /inbox/a"]) down.add(door);
  await pass(15_000);
  nothingRead();
  expect(listed()).toEqual([]);
});

it("another person signs in on the same page: the card of the call, the typed words and the list of the one before are gone", async () => {
  await leadAtTheCard();
  for (const door of ["GET /inbox", "GET /inbox/a"]) silent.add(door);
  await again("h", "TeamLead");
  nothingRead();
  expect(listed()).toEqual([]);
  expect(document.body.innerHTML).not.toContain("viết dở");
});

const ELSE = { error: "conflict", why: "another-owner" };
it.each([
  ["the card of the call", "GET /conversations/t-a/unlock"],
  ["who else has it open", "POST /conversations/t-a/here"],
  ["whom it can be given to", "GET /conversations/assignees"],
  ["the press that gives it", "POST /conversations/t-a/assignment"],
  ["the press that says somebody was called", "POST /conversations/t-a/unlock"],
])(
  "%s is asked with another person's session: everything goes, and the page is loaded anew",
  async (_what, door) => {
    const reload = vi.fn();
    vi.stubGlobal("location", { reload });
    answers["GET /conversations/assignees"] = { people: [{ userId: "f", name: "[Tên] F" }] };
    await leadAtTheCard();
    await press(UNLOCK_COPY.unsure);
    refusals[door] = ELSE;
    if (door.endsWith("/here")) await pass(10_000);
    if (door.endsWith("/unlock")) await press(UNLOCK_COPY.open);
    if (door === "POST /conversations/t-a/unlock") {
      await pass(OWN_PRESS_MS);
      await press(UNLOCK_COPY.yes);
    }
    if (door.includes("assign")) await act(async () => void fireEvent.click(giveBox()!));
    if (door.endsWith("/assignment")) await choose("[Tên] F");
    await pass();
    expect(calls.some((c) => `${c.method} ${c.path}` === door)).toBe(true);
    nothingRead();
    expect(listed()).toEqual([]);
    expect(document.body.innerHTML).not.toContain("viết dở");
    expect(reload).toHaveBeenCalledOnce();
    const asked = calls.length;
    await pass(30_000);
    expect(calls, "a tab of somebody else goes on asking").toHaveLength(asked);
  },
);

it("locked out of the brokerage meanwhile: nothing that was read stays, the words do", async () => {
  await leadAtTheCard();
  answers["GET /inbox"] = 401;
  answers["GET /inbox/a"] = 401;
  await pass(15_000);
  nothingRead();
  expect(screen.getByRole<HTMLTextAreaElement>("textbox", { name: INBOX_COPY.message }).value).toBe(
    "viết dở",
  );
});

it.each([
  ["and has it no other way: nothing of it is shown again", [], false],
  ["and it was given to them too: it is there at once", [row("a", [F])], true],
])("the keeper opens another one, loses the unit of the first, %s", async (_what, rows, there) => {
  answers["GET /inbox"] = list([row("a", [D, F]), row("c", [D])]);
  await open("/inbox/a?conversation=t-a", "ListAgent", "f");
  act(() => goTo("/inbox/c?conversation=t-c"));
  await pass();
  answers["GET /inbox"] = list([...rows, row("c", [D])]);
  await pass(15_000);
  silent.add("GET /inbox/a");
  act(() => goTo("/inbox/a?conversation=t-a"));
  await pass();
  expect(screen.queryByRole("log") !== null).toBe(there);
});

/** Somebody unknown, whom the team lead is keeping as a contact: a name and a number are typed. */
async function keepingSomebody(number = "0900 000 0xx") {
  answers["GET /conversations/t-x"] = talk("x", [], { contactId: null, name: null, sender: {} });
  await open("/inbox?conversation=t-x&place=all", "TeamLead", "g");
  await press(LABELS.SaveSenderAsContact.pref);
  for (const [name, value] of [
    [LABELS.ContactFullName.pref, "[Tên] gõ dở"],
    [LABELS.ContactPhones.pref, number],
  ] as const)
    fireEvent.change(screen.getByRole("textbox", { name }), { target: { value } });
}
it.each([401, 404])(
  "what was typed to keep somebody as a contact is still there to copy after a %i",
  async (status) => {
    await keepingSomebody();
    answers["GET /inbox"] = status === 401 ? 401 : list([]);
    answers["GET /conversations/t-x"] = status;
    await pass(3_000);
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(text()).not.toContain("Chào em");
    const left = (name: string) => screen.getByRole<HTMLTextAreaElement>("textbox", { name });
    expect(left(LABELS.ContactFullName.pref).value).toBe("[Tên] gõ dở");
    expect(left(LABELS.ContactPhones.pref).value).toBe("0900 000 0xx");
    expect(left(LABELS.ContactPhones.pref).readOnly).toBe(true);
  },
);
it("signed out at the press that keeps somebody: the screen says so at once, with what was typed", async () => {
  await keepingSomebody("0900000001");
  await pick(LABELS.Seller.pref);
  for (const door of ["GET /inbox", "GET /conversations/t-x", "POST /conversations/t-x/contact"])
    answers[door] = 401;
  await act(async () => void fireEvent.submit(screen.getByRole("dialog").querySelector("form")!));
  await pass();
  expect(calls.some((c) => c.path === "/conversations/t-x/contact")).toBe(true);
  expect(text()).toContain(INBOX_COPY.copyFirst);
  expect(screen.getByRole("textbox", { name: LABELS.ContactFullName.pref })).toBeDefined();
  expect(screen.queryByRole("dialog")).toBeNull();
});
it("signed out with an invitation being written: its words are called a greeting, not a message", async () => {
  function Greet() {
    const [, write] = useDraft("t-a", "greeting");
    return <Button onClick={() => write("Em chào chị")}>greet</Button>;
  }
  answers["GET /inbox"] = 401;
  render(shell("TeamLead", "g", <Greet />));
  await press("greet");
  await pass();
  expect(screen.getByRole<HTMLTextAreaElement>("textbox").value).toBe("Em chào chị");
  expect(screen.getByRole("textbox").getAttribute("aria-label")).toBe(PERSON_COPY.greeting);
});
it("typing left behind by closing the dialog is nowhere", async () => {
  await keepingSomebody();
  fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
  await pass(500);
  const discard = screen.queryByRole("button", { name: FRAME_COPY.discard.discard });
  if (discard) await act(async () => void fireEvent.click(discard));
  await pass(500);
  answers["GET /inbox"] = 401;
  await pass(15_000);
  expect(screen.queryByRole("textbox")).toBeNull();
});

const FINDS = INBOX_COPY.find;
const LOCKED = { block: "number-changed", closed: "number-changed" } as const;

it("a team lead who keeps no unit of the owner looks them up again from the conversation", async () => {
  answers["GET /inbox/a"] = talk("a", [D], { ...LOCKED, find: { phones: 2, version: 1 } });
  answers["POST /find"] = { found: true };
  await open("/inbox/a?conversation=t-a", "TeamLead", "g");
  expect(text()).toContain(`Số của chủ nhà đã đổi. Tìm lại trên ${ZALO} trước khi gửi.`);
  await press(FINDS);
  expect(calls.filter((c) => c.path === "/find").map((c) => c.body)).toMatchObject([
    { contactId: "a", phone: 0 },
  ]);
});

it.each([
  ["TeamLead", "Gọi hỏi lại; đúng là một người thì gộp hai liên hệ."],
  ["ListAgent", `Nhờ ${LABELS.TeamLead.pref} gộp hai liên hệ.`],
] as const)(
  "the person found belongs to another contact: a %s reads what they can do",
  async (role, says) => {
    const owner = {
      contactId: "v",
      name: "[Tên] V",
      units: [],
      phones: 1,
      version: 1,
      found: false,
    };
    answers["GET /inbox"] = list(ROWS, { owners: [owner] });
    answers["POST /find"] = { taskId: "t1" };
    answers["GET /tasks/t1"] = { state: "done", why: "attached" };
    await open("/inbox", role, "g");
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "[Tên] V" } });
    await press(FINDS);
    await pass(2_000);
    expect(text()).toContain(`Người này đang gắn với một liên hệ khác của sàn. ${says}`);
  },
);

it("the number changes once more after nobody was found: the conversation says nothing of the old one", async () => {
  const waits = (version: number) => talk("a", [D], { ...LOCKED, find: { phones: 1, version } });
  answers["GET /inbox/a"] = waits(2);
  answers["POST /find"] = { taskId: "t1" };
  answers["GET /tasks/t1"] = { state: "done", why: "not-found" };
  await open("/inbox/a?conversation=t-a", "TeamLead", "g");
  await press(FINDS);
  await pass(2_000);
  const said = lookupSentence("not-found")!;
  expect(text()).toContain(said);
  answers["GET /inbox/a"] = waits(3);
  await pass(15_000);
  expect(text(), "what an old number came to stands under a new one").not.toContain(said);
  expect(screen.getByRole("button", { name: FINDS })).toBeTruthy();
});

it("a lookup needs a number: a team lead is told when the owner has none", async () => {
  answers["GET /inbox/a"] = talk("a", [D], { ...LOCKED, find: { phones: 0, version: 1 } });
  await open("/inbox/a?conversation=t-a", "TeamLead", "g");
  expect(screen.queryByRole("button", { name: FINDS })).toBeNull();
  expect(text()).toContain(INBOX_COPY.noPhone);
});

it.each([
  ["ListAgent", "f"],
  ["CompanyAdmin", "g"],
] as const)(
  "%s who may not look up is told whom to ask, and nothing of numbers",
  async (role, me) => {
    answers["GET /inbox"] = list(ROWS, { dayHasRoom: false });
    answers["GET /inbox/a"] = talk("a", [D, F], LOCKED);
    await open("/inbox/a?conversation=t-a", role, me);
    expect(text()).toContain(`Số của chủ nhà đã đổi. Nhờ ${LABELS.TeamLead.pref} tìm lại.`);
    expect(screen.queryByRole("button", { name: FINDS })).toBeNull();
    for (const theirs of [INBOX_COPY.noPhone, INBOX_COPY.dayFull])
      expect(text()).not.toContain(theirs);
  },
);

it("an admin, who may not look anybody up, is not told to look up whoever wrote", async () => {
  answers["GET /inbox"] = list(ROWS, { held: true });
  await open("/inbox?place=all", "CompanyAdmin", "g");
  expect(text()).not.toContain(INBOX_COPY.held);
});

it("signing in again leads back to the same place and the same conversation", async () => {
  answers["GET /inbox"] = 401;
  await open("/inbox/a?conversation=t-a&place=all", "TeamLead", "g");
  const link = screen.getByText(FRAME_COPY.signInAgain);
  expect(link.closest("a")?.getAttribute("href")).toBe(
    `/login?next=${encodeURIComponent("/inbox/a?conversation=t-a&place=all")}`,
  );
});

// A locked conversation: it is not certain that this person is the owner (AC-7).
const lockedBy = (lock: LockView) => talk("a", [D], { block: "locked", lock });

it("the one number left to check by is looked up from the conversation, and the client never says which", async () => {
  answers["GET /inbox/a"] = lockedBy({ why: "claimed-owner", find: "mine" });
  answers["POST /find"] = { taskId: "t1" };
  answers["GET /tasks/t1"] = { state: "done", why: "not-found" };
  await open("/inbox/a?conversation=t-a", "TeamLead", "g");
  expect(text()).toContain(lockSentence({ why: "claimed-owner", find: "mine" }));
  expect(screen.queryByRole("button", { name: INBOX_COPY.send })).toBeNull();
  await press(FINDS);
  await pass(2_000);
  const [sent, ...more] = calls.filter((c) => c.path === "/find");
  expect(more).toEqual([]);
  expect(sent!.body).toEqual({ requestId: expect.any(String), conversationId: "t-a" });
});

it("somebody else looked it up meanwhile: the conversation is read again, and nothing is said to have failed", async () => {
  answers["GET /inbox/a"] = lockedBy({ why: "merged", find: "mine" });
  refusals["POST /find"] = { error: "conflict", why: "nothing-to-look-up" };
  await open("/inbox/a?conversation=t-a", "TeamLead", "g");
  const reads = () => calls.filter((c) => c.path.startsWith("/inbox/a")).length;
  const before = reads();
  answers["GET /inbox/a"] = lockedBy({ why: "merged-other" });
  await press(FINDS);
  await pass();
  expect(reads()).toBeGreaterThan(before);
  expect(text()).toContain(lockSentence({ why: "merged-other" }));
  expect(text()).not.toContain(INBOX_COPY.notStored);
});

it("whoever may not look up has the sentence and no button; a note can still be written", async () => {
  answers["GET /inbox/a"] = lockedBy({ why: "claimed-owner", find: "lead" });
  await open("/inbox/a?conversation=t-a", "ListAgent", "f");
  expect(text()).toContain(lockSentence({ why: "claimed-owner", find: "lead" }));
  for (const name of [FINDS, INBOX_COPY.send])
    expect(screen.queryByRole("button", { name })).toBeNull();
  fireEvent.click(screen.getByRole("tab", { name: LABELS.InternalNote.pref }));
  expect(screen.getByRole("button", { name: INBOX_COPY.saveNote })).toBeTruthy();
});

it("the reminder of a late number stands over the box, and the message can be sent", async () => {
  answers["GET /inbox/a"] = talk("a", [D], { lateNumber: true });
  await open("/inbox/a?conversation=t-a", "ListAgent", "d");
  expect(text()).toContain(STILL_THEM);
  expect(screen.getByRole("button", { name: INBOX_COPY.send })).toBeTruthy();
});

it("the line of a call says who called and when", async () => {
  answers["GET /inbox/a"] = talk("a", [D], {
    entries: [came, { id: "e2", seq: 2, kind: "confirm", author: "[Tên] G", at: AT }],
  });
  await open("/inbox/a?conversation=t-a", "ListAgent", "d");
  expect(text()).toContain("[Tên] G đã gọi, chủ nhà nhận là họ nhắn · 08:12");
});

// Somebody unknown (AC-6, AC-7): a row like any other for whoever has them, without the name they have on the chat app.
const NOBODY_KNOWN = "Người chưa nhận ra";
const SAVE = LABELS.SaveSenderAsContact.pref;
const CORRECT = `${LABELS.Edit.pref} số tự khai`;
const unknownRow = (more: Partial<ConversationRow> = {}) =>
  row("x", [], { contactId: null, name: null, units: [], sender: {}, ...more });
const unknown = (more: Partial<ConversationView> = {}) =>
  talk("x", [], { contactId: null, name: null, units: [], sender: {}, ...more });
async function openUnknown(
  more: Partial<ConversationView>,
  role: Role | readonly Role[] = "TeamLead",
  me = "g",
) {
  answers["GET /inbox"] = list([unknownRow()]);
  answers["GET /conversations/t-x"] = unknown(more);
  await open("/inbox?conversation=t-x", role, me);
}
const button = (name: string) => screen.queryByRole("button", { name });
const heading = () => screen.getByRole("heading", { level: 2 }).textContent;
const giveBox = () => screen.queryByRole("combobox", { name: LABELS.ContactOwnerMember.pref });

it("somebody unknown waits in «unassigned», says so, and opens at an address of their own", async () => {
  answers["GET /inbox"] = list([unknownRow()], { held: true });
  answers["GET /conversations/t-x"] = unknown();
  await open("/inbox", "TeamLead", "g");
  const link = screen.getByRole("link", { name: new RegExp(NOBODY_KNOWN) });
  expect(link.getAttribute("href")).toBe("/inbox?conversation=t-x");
  expect(link.textContent).toContain("Chào em");
  expect(link.textContent).toContain("08:12");
  // Neither a unit without a code nor an owner without a keeper: nobody says they own one.
  for (const wrong of [INBOX_COPY.noCode, "không còn căn nào"])
    expect(link.textContent).not.toContain(wrong);
  await act(async () => void fireEvent.click(link));
  await pass();
  expect(address.path).toBe("/inbox?conversation=t-x");
  expect(heading()).toBe(NOBODY_KNOWN);
  expect(text()).toContain("Tin này bị xoá sau 30 ngày nếu chưa lưu thành liên hệ.");
  expect(button(SAVE)).toBeTruthy();
  for (const absent of [CORRECT, FINDS, INBOX_COPY.closeUnits]) expect(button(absent)).toBeNull();
  expect(text()).not.toContain("không còn căn nào có người giữ");
});

it("the way back from somebody unknown leads to the list, and nothing of them stays open", async () => {
  await openUnknown({});
  expect(screen.getByRole("log")).toBeTruthy();
  await press(INBOX_COPY.back);
  await pass();
  expect(address.path).toBe("/inbox");
  expect(screen.queryByRole("log")).toBeNull();
  expect(text()).toContain(INBOX_COPY.choose);
});

it("whoever writes is not called an owner while nobody knows them", async () => {
  const photo: Words = { id: "e1", seq: 1, kind: "in", body: "photo", wroteAt: AT };
  answers["GET /inbox"] = list([unknownRow({ last: photo })]);
  answers["GET /conversations/t-x"] = unknown({ entries: [photo] });
  await open("/inbox?conversation=t-x", "TeamLead", "g");
  expect(screen.getAllByText(/^Người này gửi ảnh\./)).toHaveLength(2);
  expect(text()).toContain("người này không thấy tên bạn");
  expect(text().toLocaleLowerCase("vi")).not.toContain("chủ nhà");
});

it("saved with a number nobody checked: it is said beside the name, and can be looked up or corrected", async () => {
  const sender = { saved: true, claim: "unchecked", find: true } as const;
  await openUnknown({ name: "[Tên] X", sender, correctable: true });
  expect(heading()).toBe("[Tên] X · số tự khai, chưa kiểm");
  expect(text()).not.toContain("30 ngày");
  expect(button(SAVE)).toBeNull();
  expect(button(CORRECT)).toBeTruthy();
  answers["POST /find"] = { taskId: "t1" };
  answers["GET /tasks/t1"] = { state: "done", why: "not-found" };
  await press(FINDS);
  await pass(2_000);
  expect(calls.find((c) => c.path === "/find")!.body).toEqual({
    requestId: expect.any(String),
    conversationId: "t-x",
  });
});

it("the number is somebody else's on the chat app: said, and corrected from there", async () => {
  const sender = { saved: true, claim: "someone-else" } as const;
  await openUnknown({ name: "[Tên] X", sender, correctable: true });
  expect(heading()).toBe("[Tên] X · số tự khai không đúng");
  expect(text()).toContain(`Số này trên ${ZALO} là của người khác, nên chưa gắn.`);
  expect(button(CORRECT)).toBeTruthy();
  expect(button(FINDS)).toBeNull();
});

it("a lookup that comes to somebody else says so in the words for a number they gave", async () => {
  const sender = { saved: true, claim: "unchecked", find: true } as const;
  await openUnknown({ name: "[Tên] X", sender, correctable: true });
  answers["POST /find"] = { taskId: "t1" };
  answers["GET /tasks/t1"] = { state: "done", why: "attached" };
  await press(FINDS);
  await pass(2_000);
  expect(text()).toContain(`Số này trên ${ZALO} là của người khác, nên chưa gắn.`);
  expect(text()).not.toContain("gộp hai liên hệ");
});

// What a lookup came to is about one number. The view says when there is another one to look up, whoever typed it.
it.each([
  ["attached", "here", `Số này trên ${ZALO} là của người khác, nên chưa gắn.`, false],
  ["not-found", "here", lookupSentence("not-found")!, true],
  ["not-found", "here, and the answer was lost", lookupSentence("not-found")!, true],
  ["attached", "by somebody else", `Số này trên ${ZALO} là của người khác, nên chưa gắn.`, true],
])(
  "%s, then the number is corrected %s: nothing is said of the number before",
  async (why, by, said, again) => {
    const asked = {
      name: "[Tên] X",
      sender: { saved: true, claim: "unchecked", find: true },
    } as const;
    await openUnknown({ ...asked, correctable: true });
    answers["POST /find"] = { taskId: "t1" };
    answers["GET /tasks/t1"] = { state: "done", why };
    // Read again after the lookup, or not: then the screen never learns that this number is done with.
    answers["GET /conversations/t-x"] = again
      ? unknown({ ...asked, sender: { saved: true, claim: "unchecked" }, correctable: true })
      : 500;
    await press(FINDS);
    await pass(2_000);
    expect(text()).toContain(said);
    const isHere = by !== "by somebody else";
    if (isHere) {
      await press(CORRECT);
      fireEvent.change(screen.getByRole("textbox", { name: LABELS.ContactPhones.pref }), {
        target: { value: "0900000002" },
      });
      answers["PATCH /conversations/t-x/contact"] = { saved: true };
      if (by !== "here") down.add("PATCH /conversations/t-x/contact");
    }
    answers["GET /conversations/t-x"] = unknown({ ...asked, correctable: true });
    if (isHere)
      await act(
        async () => void fireEvent.submit(screen.getByRole("dialog").querySelector("form")!),
      );
    await pass(3_000);
    expect(calls.some((c) => c.method === "PATCH")).toBe(isHere);
    expect(text()).not.toContain(said);
    // The dialog of an answer that was lost stays up, over the button.
    expect(screen.queryByRole("dialog") !== null).toBe(isHere && by !== "here");
    expect(screen.getByRole("button", { name: FINDS, hidden: true })).toBeTruthy();
  },
);

it("another person signs in while a lookup is on its way: what it came to is not theirs to read", async () => {
  answers["POST /find"] = { taskId: "t1" };
  answers["GET /tasks/t1"] = { state: "going" };
  const asked = {
    name: "[Tên] X",
    sender: { saved: true, claim: "unchecked", find: true },
  } as const;
  await openUnknown({ ...asked, correctable: true });
  await press(FINDS);
  await again("h", "TeamLead");
  answers["GET /tasks/t1"] = { state: "done", why: "not-found" };
  await pass(3_000);
  expect(text()).not.toContain(lookupSentence("not-found")!);
});

// What a colleague does while a dialog is open is said in it: whoever typed a name knows that it was not saved.
const dialog = () => screen.queryByRole("dialog");
const nameBox = () =>
  screen.getByRole<HTMLInputElement>("textbox", { name: LABELS.ContactFullName.pref });
it.each<[string, Partial<ConversationView>]>([
  ["a colleague saves them first", { name: "[Tên] Y", sender: { saved: true } }],
  [
    "the number they give locks it",
    {
      sender: { claim: "unchecked" },
      correctable: true,
      block: "locked",
      lock: { why: "claimed-owner", find: "mine" },
    },
  ],
  ["they turn out to be a contact", { contactId: "x", name: "[Tên] Y", sender: undefined }],
])(
  "%s: the open dialog of the name stays, says so, and the words do not come back",
  async (_, then) => {
    await openUnknown({});
    await press(SAVE);
    fireEvent.change(nameBox(), { target: { value: "[Tên] X" } });
    answers["GET /conversations/t-x"] = unknown(then);
    await pass(3_000);
    expect(dialog(), "gone without a word").not.toBeNull();
    expect(screen.getByRole("alert").textContent).toBe(SENDER_COPY.changed);
    expect(nameBox().value).toBe("[Tên] X");
    await press(FRAME_COPY.confirm.cancel);
    expect(dialog()).toBeNull();
    expect(button(SAVE)).toBeNull();
    answers["GET /conversations/t-x"] = 404;
    await pass(3_000);
    expect(document.body.innerHTML, "words of a dialog that is over").not.toContain("[Tên] X");
  },
);

it("a colleague opens the lock while the card of the call is up: said, then the conversation as it is", async () => {
  await leadAtTheCard();
  answers["GET /inbox/a"] = talk("a", [D]);
  await pass(3_000);
  expect(dialog(), "gone without a word").not.toBeNull();
  expect(dialog()!.textContent).toContain(UNLOCK_COPY.changed);
  await act(
    async () =>
      void fireEvent.click(screen.getAllByRole("button", { name: UNLOCK_COPY.close })[0]!),
  );
  expect(dialog()).toBeNull();
  expect(button(UNLOCK_COPY.open), "a lock that is gone").toBeNull();
  expect(screen.getByRole<HTMLTextAreaElement>("textbox").value).toBe("viết dở");
});

it("no button over somebody unknown takes the place of another while a lookup runs, nor once it has ended", async () => {
  const names = () =>
    [...document.querySelectorAll("[data-slot=sender-strip] button")].map((b) => b.textContent);
  const asked = { sender: { claim: "unchecked", find: true }, correctable: true } as const;
  await openUnknown(asked);
  expect(names()).toEqual([SAVE, CORRECT, FINDS]);
  answers["POST /find"] = { taskId: "t1" };
  answers["GET /tasks/t1"] = { state: "going" };
  await press(FINDS);
  expect(names(), "a button left its place to another").toEqual([SAVE, CORRECT, FINDS]);
  expect(button(FINDS)!.getAttribute("aria-disabled")).toBe("true");
  answers["GET /tasks/t1"] = { state: "done", why: "attached" };
  answers["GET /conversations/t-x"] = unknown({
    sender: { claim: "someone-else" },
    correctable: true,
  });
  await pass(3_000);
  expect(names()).toEqual([SAVE, CORRECT]);
  // Nor does a sentence push the row down.
  expect(document.querySelector("[data-slot=sender-strip]")!.firstElementChild!.textContent).toBe(
    SAVE + CORRECT,
  );
});

it("no lookups left today stands where the button would be", async () => {
  answers["GET /inbox"] = list([unknownRow()], { dayHasRoom: false });
  const sender = { saved: true, claim: "unchecked", find: true } as const;
  answers["GET /conversations/t-x"] = unknown({ name: "[Tên] X", sender });
  await open("/inbox?conversation=t-x", "TeamLead", "g");
  expect(text()).toContain(INBOX_COPY.dayFull);
  expect(button(FINDS)).toBeNull();
});

it("locked by the number of an owner: one lookup, one correction, and no second contact", async () => {
  await openUnknown({
    sender: { claim: "unchecked" },
    correctable: true,
    block: "locked",
    lock: { why: "claimed-owner", find: "mine" },
  });
  expect(text()).toContain(lockSentence({ why: "claimed-owner", find: "mine" }));
  expect(screen.getAllByRole("button", { name: FINDS })).toHaveLength(1);
  expect(button(CORRECT)).toBeTruthy();
  expect(button(SAVE)).toBeNull();
});

it("the brokerage changed its number: whoever is unknown can only write again", async () => {
  await openUnknown({ block: "old-account", closed: "old-account" });
  expect(text()).toContain(
    `${LABELS.Company.pref} đã đổi số ${ZALO}. Người này nhắn tới số mới thì trả lời được.`,
  );
  expect(button(FINDS)).toBeNull();
});

// AC-2 as the screen shows it, for the conversation of somebody unknown who was given to F: whoever has two roles has what either
// of them gives, and an admin who is a list agent too reads every conversation but saves only out of their own.
it.each([
  [["TeamLead"], "g", { save: true, correct: true, give: true }],
  [["ListAgent"], "f", { save: true, correct: true, give: false }],
  [["CompanyAdmin"], "q", { save: false, correct: false, give: true }],
  [["ListAgent", "CompanyAdmin"], "f", { save: true, correct: true, give: true }],
  [["ListAgent", "CompanyAdmin"], "h", { save: false, correct: false, give: true }],
  [["TeamLead", "CompanyAdmin"], "g", { save: true, correct: true, give: true }],
] as const)("%s, as %s: the buttons over somebody unknown", async (roles, me, has) => {
  const given = { inCharge: [F], assignedTo: "f" };
  await openUnknown(given, roles, me);
  expect(button(SAVE) !== null, "keeps them as a contact").toBe(has.save);
  expect(button(INBOX_COPY.send), "whoever reads may answer").toBeTruthy();
  expect(giveBox() !== null, "gives them to somebody").toBe(has.give);
  cleanup();
  await openUnknown({ ...given, sender: { claim: "unchecked" }, correctable: true }, roles, me);
  expect(button(CORRECT) !== null, "corrects the number they gave").toBe(has.correct);
});

it("an admin answers and gives, and saves nobody", async () => {
  await openUnknown({ sender: { claim: "unchecked" }, correctable: true }, "CompanyAdmin");
  expect(button(INBOX_COPY.send)).toBeTruthy();
  for (const absent of [SAVE, CORRECT, FINDS]) expect(button(absent)).toBeNull();
});

it.each([
  ["TeamLead", { why: "merged-late", call: "mine", sure: true }, true],
  ["TeamLead", { why: "merged", find: "mine" }, false],
  ["ListAgent", { why: "merged-late", call: "lead", sure: true }, false],
] as const)("%s has the button of the call only when a call is next", async (role, lock, has) => {
  answers["GET /inbox/a"] = lockedBy(lock);
  await open("/inbox/a?conversation=t-a", role, role === "TeamLead" ? "g" : "d");
  expect(button(LABELS.UnlockConversation.pref) !== null).toBe(has);
});
