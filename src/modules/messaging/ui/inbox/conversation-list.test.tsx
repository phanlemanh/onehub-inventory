// @vitest-environment jsdom
// Row ZL-2: the list of the inbox: who is in it, what a search finds, and looking an owner up.
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { GRID_COPY } from "@/components/candidate/grid-copy";

import type { ConversationRow, InboxView } from "../../conversation";
import type { Place } from "../../places";
import { ConversationList, matching } from "./conversation-list";
import { INBOX_COPY, lookupSentence, noFindSentence } from "./copy";
import { useLookups } from "./lookup";
import type { Lookup } from "./use-inbox";

const NOW = new Date("2026-12-24T05:00:00.000Z");
const row = (id: string, more: Partial<ConversationRow> = {}): ConversationRow => ({
  id: `t-${id}`,
  contactId: id,
  name: `[Tên] ${id}`,
  units: ["SA5 12.08"],
  status: "open",
  waiting: false,
  last: { id: "e", seq: 1, kind: "in", body: "text", text: "chào em", wroteAt: NOW.toISOString() },
  lastAt: NOW.toISOString(),
  inCharge: [{ userId: "la", name: "[Tên] LA", how: "unit" }],
  ...more,
});
const owner = (id: string, more: Partial<InboxView["owners"][number]> = {}) => ({
  contactId: id,
  name: `[Tên] ${id}`,
  units: ["S2 03.11"],
  phones: 1,
  version: 1,
  found: false,
  ...more,
});
const inbox = (more: Partial<InboxView> = {}): InboxView => ({
  channel: { state: "connected" },
  held: false,
  dayHasRoom: true,
  conversations: [row("Lan", { waiting: true }), row("Đông"), row("Hà", { status: "done" })],
  owners: [owner("Lan", { found: true }), owner("Đông", { found: true }), owner("Vân")],
  ...more,
});

/** Every way a lookup ends but finding them. One added to the type and not here does not compile. */
const NOT_FOUND: Record<Exclude<Lookup, "found">, true> = {
  "not-found": true,
  attached: true,
  held: true,
  refused: true,
  offline: true,
  waited: true,
  unclear: true,
  error: true,
  forbidden: true,
  "day-full": true,
  "buyer-day-full": true,
  "signed-out": true,
};
const ENDS = Object.keys(NOT_FOUND) as (keyof typeof NOT_FOUND)[];

const find = vi.fn<(contactId: string, phone: number) => Promise<Lookup>>();
const onOpen = vi.fn();
beforeEach(() => {
  find.mockReset().mockResolvedValue("found");
  onOpen.mockReset();
});
afterEach(cleanup);
const onRetry = vi.fn();
function Listed({ view, place = null }: { view: InboxView; place?: Place | null }) {
  const lookups = useLookups(find, vi.fn(), view.owners);
  return (
    <ConversationList
      inbox={view}
      now={NOW}
      active={null}
      place={place}
      me="la"
      onOpen={onOpen}
      lookups={lookups}
      onRetry={onRetry}
    />
  );
}
const show = (view = inbox(), place: Place | null = null) =>
  render(<Listed view={view} place={place} />);
const names = () => screen.queryAllByRole("link").map((a) => a.getAttribute("data-contact"));
const search = (value: string) =>
  fireEvent.change(screen.getByRole("searchbox"), { target: { value } });
const press = async (name: string) => {
  await act(async () => fireEvent.click(screen.getByRole("button", { name })));
};
const text = () => document.body.textContent;

describe("the three cards", () => {
  it("open, waiting and done", () => {
    show();
    expect(names()).toEqual(["Lan", "Đông"]);
    fireEvent.click(screen.getByRole("tab", { name: INBOX_COPY.tabs.waiting }));
    expect(names()).toEqual(["Lan"]);
    fireEvent.click(screen.getByRole("tab", { name: INBOX_COPY.tabs.done }));
    expect(names()).toEqual(["Hà"]);
  });
  it("no number on a card", () => {
    show();
    for (const tab of screen.getAllByRole("tab")) expect(tab.textContent).not.toMatch(/\d/);
  });
  it("a waiting row says so in words", () => {
    show();
    const [first, second] = screen.getAllByRole("link");
    expect(within(first!).getByText(INBOX_COPY.tabs.waiting)).toBeTruthy();
    expect(within(second!).queryByText(INBOX_COPY.tabs.waiting)).toBeNull();
  });
  it("a press opens that conversation; a press with a key held is the browser's", () => {
    show();
    const link = screen.getAllByRole("link")[1]!;
    expect(link.getAttribute("href")).toBe("/inbox/%C4%90%C3%B4ng?conversation=t-Đông");
    fireEvent.click(link, { metaKey: true });
    expect(onOpen).not.toHaveBeenCalled();
    fireEvent.click(link);
    expect(onOpen).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ id: "t-Đông" }));
  });
});

describe("a search", () => {
  it("reads names and codes, with or without accents, over every card", () => {
    const of = (query: string) => matching(inbox(), query).conversations.map((c) => c.contactId);
    expect(of("đông")).toEqual(["Đông"]);
    expect(of("dong")).toEqual(["Đông"]);
    expect(of("  HA ")).toEqual(["Hà"]);
    expect(of("sa5")).toEqual(["Lan", "Đông", "Hà"]);
    expect(of("%")).toEqual([]);
  });
  it("shows an owner without a conversation only when they were searched for", () => {
    show();
    expect(text()).not.toContain("Vân");
    search("van");
    expect(text()).toContain(INBOX_COPY.others);
    expect(text()).toContain("[Tên] Vân");
    expect(names()).toEqual([]);
    expect(text()).not.toContain(INBOX_COPY.noMatch);
  });
  it("finds nobody", () => {
    show();
    search("zz");
    expect(text()).toContain(INBOX_COPY.noMatch);
    expect(text()).toContain(INBOX_COPY.noMatchWhy);
  });
});

describe("nothing in the list", () => {
  it("no conversation at all", () => {
    show(inbox({ conversations: [] }));
    expect(text()).toContain(INBOX_COPY.none);
    expect(screen.getByRole("searchbox")).toBeTruthy();
  });
  it("none on this card", () => {
    show(inbox({ conversations: [row("Lan")] }));
    fireEvent.click(screen.getByRole("tab", { name: INBOX_COPY.tabs.waiting }));
    expect(text()).toContain(INBOX_COPY.nothingHere);
  });
});

describe("«Tìm trên …»", () => {
  const phones = (n: number) => inbox({ owners: [owner("Vân", { phones: n })] });
  it("one press is one lookup, «Đang tìm…» meanwhile, and the button keeps its place and the keyboard", async () => {
    let done!: (end: Lookup) => void;
    find.mockReturnValue(new Promise((r) => (done = r)));
    show();
    search("van");
    screen.getByRole("button", { name: INBOX_COPY.find }).focus();
    await press(INBOX_COPY.find);
    expect(text()).toContain(INBOX_COPY.finding);
    const button = screen.queryByRole("button", { name: INBOX_COPY.find });
    expect(button?.getAttribute("aria-disabled"), "button left its place to another").toBe("true");
    expect(document.activeElement).toBe(button);
    await press(INBOX_COPY.find);
    expect(find).toHaveBeenCalledExactlyOnceWith("Vân", 0);
    await act(async () => done("refused"));
    expect(text()).toContain(lookupSentence("refused"));
    expect(screen.getByRole("button", { name: INBOX_COPY.find })).toBeTruthy();
  });
  it("three numbers: nobody on the first, then the second with one more press, then the first again", async () => {
    find.mockResolvedValue("not-found");
    show(phones(3));
    search("van");
    expect(text()).toContain("Có 3 số, sẽ tìm bằng số thứ 1.");
    await press(INBOX_COPY.find);
    expect(text()).toContain(lookupSentence("not-found"));
    expect(text()).toContain("Có 3 số, sẽ tìm bằng số thứ 2.");
    await press(INBOX_COPY.find);
    await press(INBOX_COPY.find);
    expect(find.mock.calls.map(([, phone]) => phone)).toEqual([0, 1, 2]);
    expect(text()).toContain("sẽ tìm bằng số thứ 1.");
    expect(screen.getByRole<HTMLInputElement>("searchbox").value).toBe("van");
  });
  it.each([
    ["linked to another contact", "attached"],
    ["who has to be called first", "held"],
  ] as const)("a number of someone %s leaves the turn to the next number", async (_who, end) => {
    find.mockResolvedValue(end);
    show(phones(2));
    search("van");
    await press(INBOX_COPY.find);
    await press(INBOX_COPY.find);
    expect(find.mock.calls.map(([, phone]) => phone)).toEqual([0, 1]);
  });
  it("a lookup that failed stays on its number", async () => {
    find.mockResolvedValue("waited");
    show(phones(3));
    search("van");
    await press(INBOX_COPY.find);
    await press(INBOX_COPY.find);
    expect(find.mock.calls.map(([, phone]) => phone)).toEqual([0, 0]);
  });
  it("an owner found who never wrote: said, no button", () => {
    show(inbox({ owners: [owner("Vân", { found: true })] }));
    search("van");
    expect(text()).toContain(INBOX_COPY.foundSilent);
    expect(screen.queryByRole("button", { name: INBOX_COPY.find })).toBeNull();
  });
  it("found by one of two numbers and never wrote: said, and the other can be looked up while someone unknown wrote", async () => {
    const two = [owner("Vân", { found: true, phones: 2 })];
    show(inbox({ held: true, owners: two }));
    search("van");
    expect(text()).toContain(INBOX_COPY.foundSilent);
    await press(INBOX_COPY.find);
    await press(INBOX_COPY.find);
    expect(find.mock.calls.map(([, phone]) => phone)).toEqual([0, 1]);
    cleanup();
    show(inbox({ owners: two }));
    search("van");
    expect(screen.queryByRole("button", { name: INBOX_COPY.find })).toBeNull();
  });
  // Found by the first number, and what is known of them on the network could not be read: the last lookup still has its say.
  it.each(ENDS)("found by one number, then the other: %s is said", async (end) => {
    const two = [owner("Vân", { found: true, phones: 2 })];
    show(inbox({ held: true, owners: two }));
    search("van");
    find.mockResolvedValue(end);
    await press(INBOX_COPY.find);
    expect(text()).toContain(lookupSentence(end));
    expect(text()).not.toContain(INBOX_COPY.foundSilent);
  });
  it("an owner in conversation with two numbers: offered apart, only while someone unknown wrote", async () => {
    const two = [owner("Lan", { found: true, phones: 2 }), owner("Đông", { found: true })];
    show(inbox({ held: true, owners: two }));
    search("ten");
    expect(text()).toContain(INBOX_COPY.otherNumbers);
    expect(text()).not.toContain(INBOX_COPY.others);
    expect(text()).not.toContain(INBOX_COPY.foundSilent);
    expect(names()).toContain("Lan");
    await press(INBOX_COPY.find);
    expect(find).toHaveBeenCalledExactlyOnceWith("Lan", 0);
    cleanup();
    show(inbox({ owners: two }));
    search("ten");
    expect(text()).not.toContain(INBOX_COPY.otherNumbers);
  });
  it("a contact without a number: said, no button", () => {
    show(phones(0));
    search("van");
    expect(text()).toContain(INBOX_COPY.noPhone);
    expect(screen.queryByRole("button", { name: INBOX_COPY.find })).toBeNull();
  });
  it.each([
    [{ channel: { state: "lost" as const, since: NOW.toISOString() } }],
    [{ channel: { state: "expired" as const, admins: ["[Tên]"] } }],
    [{ dayHasRoom: false }],
  ])("nobody can be looked up: one sentence in place of the buttons (%j)", (more) => {
    const view = inbox({ ...more, owners: [owner("Vân"), owner("Vân B")] });
    show(view);
    search("van");
    expect(text()!.split(noFindSentence(view.channel, view.dayHasRoom)!)).toHaveLength(2);
    expect(screen.queryByRole("button", { name: INBOX_COPY.find })).toBeNull();
  });
});

it("a search does not say nobody fits while everybody is still being asked for (row ZL-3)", () => {
  const { rerender } = show(inbox({ owners: [], everyOwner: false }));
  search("van");
  expect(text()).toContain(INBOX_COPY.finding);
  expect(text()).not.toContain(INBOX_COPY.noMatch);
  rerender(<Listed view={inbox({ owners: [], everyOwner: true })} />);
  expect(text()).toContain(INBOX_COPY.noMatch);
});

it("a search says it when everybody could not be read, beside whom it did find (row ZL-3)", async () => {
  onRetry.mockClear();
  const own = [owner("Vân")];
  const { rerender } = show(inbox({ owners: [], everyOwner: "unread" }));
  expect(text(), "said to somebody who looks for nobody").not.toContain(GRID_COPY.error.title);
  search("van");
  expect(text(), "searching without an end").not.toContain(INBOX_COPY.finding);
  expect(text()).not.toContain(INBOX_COPY.noMatch);
  expect(text()).toContain(GRID_COPY.error.title);
  await press(GRID_COPY.retry);
  expect(onRetry).toHaveBeenCalledOnce();
  rerender(<Listed view={inbox({ owners: own, everyOwner: "unread" })} />);
  expect(screen.getByRole("button", { name: INBOX_COPY.find })).toBeTruthy();
  expect(text(), "part of the answer passes for all of it").toContain(GRID_COPY.error.title);
});

describe("a colleague edits the numbers of an owner who was looked up", () => {
  const OLD = "what an old number came to stands under a new one";
  const notFound = lookupSentence("not-found")!;

  it("the second number of somebody found already: the answer about the old one goes", async () => {
    find.mockResolvedValue("not-found");
    const two = (version: number) =>
      inbox({ held: true, owners: [owner("Vân", { found: true, phones: 2, version })] });
    const { rerender } = show(two(1));
    search("vân");
    await press(INBOX_COPY.find);
    expect(text()).toContain(notFound);
    rerender(<Listed view={two(1)} />);
    expect(text(), "gone though nobody edited anything").toContain(notFound);
    rerender(<Listed view={two(2)} />);
    expect(text(), OLD).not.toContain(notFound);
    expect(screen.getByRole("button", { name: INBOX_COPY.find })).toBeTruthy();
  });

  it("while they were in no list, the search being empty: found by name again, nothing is said of the old number", async () => {
    find.mockResolvedValue("not-found");
    const all = (version: number) =>
      inbox({ conversations: [], owners: [owner("Vân", { version })], everyOwner: true });
    const { rerender } = show(all(1));
    search("vân");
    await press(INBOX_COPY.find);
    expect(text()).toContain(notFound);
    search("");
    rerender(<Listed view={inbox({ conversations: [], owners: [], everyOwner: false })} />);
    rerender(<Listed view={all(2)} />);
    search("vân");
    expect(text(), OLD).not.toContain(notFound);
  });

  it("during the lookup: its answer is about a number that is no longer there", async () => {
    let end = (_: Lookup) => {};
    find.mockReturnValue(new Promise<Lookup>((done) => (end = done)));
    const one = (version: number) =>
      inbox({ conversations: [], owners: [owner("Vân", { version })] });
    const { rerender } = show(one(1));
    search("vân");
    await press(INBOX_COPY.find);
    rerender(<Listed view={one(2)} />);
    expect(text(), "a lookup under way is not shown").toContain(INBOX_COPY.finding);
    await act(async () => end("not-found"));
    expect(text(), OLD).not.toContain(notFound);
  });
});

// Nobody edited the owner, so the mark of their numbers stays: our server says that nobody was looked up on this account.
it("the brokerage connects another account: what a lookup on the one before came to is not said of this one", async () => {
  find.mockResolvedValue("not-found");
  const nothing = { relation: "unknown", missed: false, talked: false } as const;
  const on = (known: "never" | "not-found") =>
    inbox({ conversations: [], owners: [owner("Vân", { relation: { known, ...nothing } })] });
  const { rerender } = show(on("never"));
  search("vân");
  await press(INBOX_COPY.find);
  rerender(<Listed view={on("not-found")} />);
  expect(text(), "gone though the account is the same").toContain(lookupSentence("not-found")!);
  rerender(<Listed view={on("never")} />);
  expect(text(), "the answer of another account stands").not.toContain(
    lookupSentence("not-found")!,
  );
  expect(screen.getByRole("button", { name: INBOX_COPY.find })).toBeTruthy();
});

describe("above the list", () => {
  it("messages from someone not recognised, also when the list is empty", () => {
    show(inbox({ held: true, conversations: [] }));
    expect(text()).toContain(INBOX_COPY.held);
  });
  it("messages from someone not recognised, also for a list agent who keeps no unit", () => {
    show(inbox({ held: true, conversations: [], owners: [] }));
    expect(text()).toContain(INBOX_COPY.held);
  });
  it("messages from someone not recognised, to whoever looks everybody up and keeps no unit (row ZL-3)", () => {
    const own = inbox({ held: true, owners: [], everyOwner: false });
    show(own, "unassigned");
    expect(text()).toContain(INBOX_COPY.held);
    cleanup();
    // A company admin reads every conversation and looks nobody up.
    const { everyOwner: _, ...admin } = own;
    show(admin, "unassigned");
    expect(text()).not.toContain(INBOX_COPY.held);
  });
  it("not while nobody can be looked up", () => {
    show(inbox({ held: true, channel: { state: "lost", since: NOW.toISOString() } }));
    expect(text()).not.toContain(INBOX_COPY.held);
  });
  it("not connected any more, with old conversations still in the list", () => {
    show(inbox({ channel: { state: "not-connected", admins: ["[Tên]"] } }));
    expect(text()).toContain(INBOX_COPY.notConnected);
    expect(names()).toEqual(["Lan", "Đông"]);
  });
  it("the gap", () => {
    show(inbox({ gap: { from: "2026-12-24T01:12:00.000Z", to: "2026-12-24T01:40:00.000Z" } }));
    expect(text()).toContain("từ 08:12 tới 08:40, có thể thiếu tin.");
  });
});

it("no button is dimmed", () => {
  const { container } = show();
  expect(container.querySelector("[disabled], [aria-disabled=true]")).toBeNull();
});
