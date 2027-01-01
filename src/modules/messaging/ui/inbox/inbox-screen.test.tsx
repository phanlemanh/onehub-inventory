// @vitest-environment jsdom
// Row ZL-2: the inbox screen, one case for every row of the approved state table (design.md, part 3), each with its own
// sentence and no dimmed button; then what a person does across conversations.
import { readFileSync } from "node:fs";
import { useSyncExternalStore } from "react";

import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { OWN_PRESS_MS } from "@/components/candidate/own-press";
import { GRID_COPY } from "@/components/candidate/grid-copy";
import { SecondPress } from "@/components/candidate/second-press";
import { FRAME_COPY } from "@/components/templates/frame-copy";
import { clearScreenBanner, ScreenBanner } from "@/components/templates/screen-banner";
import { LABELS } from "@/generated/labels";
import { recordPath } from "@/modules/listings";

import type { ConversationRow, ConversationView, EntryView, InboxView } from "../../conversation";
import { CARD_WORDS } from "./card-copy";
import { blockSentence, INBOX_COPY, noFindSentence, notConnectedSentence } from "./copy";
import { InboxDrafts } from "./drafts";
import { InboxScreen } from "./inbox-screen";
import { PHOTO_WORDS } from "./photo-copy";
import { FRAME_MS, pressesKeepTime } from "../../../../../tests/event-clock";

pressesKeepTime();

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

/** What stands by for the news of another tab. */
const heard = new Set<() => void>();
vi.mock("@/modules/identity", async (whole) => ({
  ...(await whole<typeof import("@/modules/identity")>()),
  onSessionChanged: (hear: () => void) => {
    heard.add(hear);
    return () => void heard.delete(hear);
  },
}));

vi.mock("@/components/templates/notify", () => ({ notifyResult: told }));

const NOW = new Date("2026-12-24T05:00:00.000Z");
const AT = "2026-12-24T01:12:00.000Z";
const came = (seq: number, text = `tin ${seq}`): EntryView => ({
  id: `e${seq}`,
  seq,
  kind: "in",
  body: "text",
  text,
  wroteAt: AT,
});
type Out = Extract<EntryView, { kind: "out" }>;
const went = (seq: number, delivery: Out["delivery"], more: Partial<Out> = {}): EntryView => ({
  id: `e${seq}`,
  seq,
  kind: "out",
  text: "Dạ còn ạ",
  author: "[Tên] D",
  at: AT,
  delivery,
  ...more,
});
/** The person of these tests keeps the unit (row ZL-3 says who looks after a conversation). */
const ME: ConversationRow["inCharge"] = [{ userId: "la", name: "[Tên] LA", how: "unit" }];
const talk = (contact: string, more: Partial<ConversationView> = {}): ConversationView => ({
  id: `t-${contact}`,
  contactId: contact,
  name: `[Tên] ${contact}`,
  units: ["SA5 12.08"],
  status: "open",
  waiting: true,
  block: null,
  entries: [came(1)],
  more: false,
  keptUnits: [
    {
      listingId: "00000000-0000-4000-8000-000000000001",
      unitCode: "SA5 12.08",
      status: "Active",
      listPrice: 3_250_000_000,
      lastConfirmedAt: AT,
      keeper: "me",
    },
  ],
  recorded: [],
  unkept: [],
  inCharge: ME,
  assignedTo: null,
  assignment: null,
  ...more,
});
const row = (contact: string, more: Partial<ConversationRow> = {}): ConversationRow => ({
  id: `t-${contact}`,
  contactId: contact,
  name: `[Tên] ${contact}`,
  units: ["SA5 12.08"],
  status: "open",
  waiting: true,
  last: came(1),
  lastAt: AT,
  inCharge: ME,
  ...more,
});
const owner = (contact: string, more: Partial<InboxView["owners"][number]> = {}) => ({
  contactId: contact,
  name: `[Tên] ${contact}`,
  units: ["S2 03.11"],
  phones: 1,
  version: 1,
  found: false,
  ...more,
});
const list = (more: Partial<InboxView> = {}): InboxView => ({
  channel: { state: "connected" },
  held: false,
  dayHasRoom: true,
  conversations: [row("a"), row("b", { waiting: false })],
  owners: [owner("a", { found: true }), owner("b", { found: true }), owner("v")],
  ...more,
});
const LOST = { state: "lost", since: AT } as const;
const EXPIRED: InboxView["channel"] = { state: "expired", since: AT, admins: ["[Tên]"] };
const NONE: InboxView["channel"] = { state: "not-connected", admins: ["[Tên]"] };

type Call = { method: string; path: string; body?: Record<string, unknown> };
type Answer = object | number | "broken" | Promise<object>;
let calls: Call[];
let answers: Record<string, Answer | (() => Answer)>;
const API = "/api/v1/messaging";
const asked = (method: string, path: string) =>
  calls.filter((c) => c.method === method && c.path === path);

/** A rule of ours that refuses. */
const conflict = (why: string) => () => Response.json({ error: "conflict", why }, { status: 409 });

const goTo = (path: string) => {
  address.path = path;
  for (const changed of address.listeners) changed();
};
beforeEach(() => {
  vi.useFakeTimers({ now: NOW });
  calls = [];
  told.mockReset();
  address.path = "/inbox";
  answers = {
    "GET /inbox": list(),
    "GET /inbox/a": talk("a"),
    "GET /inbox/b": talk("b"),
  };
  vi.stubGlobal("matchMedia", () => ({
    matches: false,
    addEventListener() {},
    removeEventListener() {},
  }));
  vi.spyOn(window.history, "pushState").mockImplementation((_, __, url) => goTo(String(url)));
  vi.stubGlobal("fetch", async (path: string, init: RequestInit = {}) => {
    const call = { method: init.method ?? "GET", path: path.slice(API.length) };
    calls.push({ ...call, ...(init.body ? { body: JSON.parse(String(init.body)) } : {}) });
    const door = `${call.method} ${call.path}`;
    // The conversation that is open is asked for by its id; the answers here name the contact alone.
    const known = answers[door] ?? answers[door.replace(/\?conversation=[^&]*$/, "")] ?? 404;
    const answer = await (typeof known === "function" ? known() : known);
    if (answer === "broken") throw new TypeError("Failed to fetch");
    if (answer instanceof Response) return answer;
    return typeof answer === "number"
      ? Response.json({ error: "x" }, { status: answer })
      : Response.json(answer);
  });
});
afterEach(() => {
  cleanup();
  sessionStorage.clear();
  clearScreenBanner();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const pass = (ms = 0) => act(() => vi.advanceTimersByTimeAsync(ms));
const open = async (path = "/inbox") => {
  address.path = path;
  render(
    <InboxDrafts owner="a">
      <SecondPress />
      <ScreenBanner />
      <InboxScreen me="la" />
    </InboxDrafts>,
  );
  await pass();
};
const shell = (owner: string) => (
  <InboxDrafts owner={owner}>
    <ScreenBanner />
    <InboxScreen me="la" />
  </InboxDrafts>
);
const text = () => document.body.textContent ?? "";
/** jsdom lays nothing out: the test says when something got another size, as the browser does. Called before the page comes up. */
function sizesTold() {
  const watchers = new Set<{ of: Set<Element>; tell: (el: Element) => void }>();
  vi.stubGlobal(
    "ResizeObserver",
    class {
      private readonly mine = {
        of: new Set<Element>(),
        tell: (el: Element) => this.told([{ target: el }], this),
      };
      constructor(private readonly told: (sizes: unknown[], self: unknown) => void) {
        watchers.add(this.mine);
      }
      observe = (el: Element) => void this.mine.of.add(el);
      unobserve = (el: Element) => void this.mine.of.delete(el);
      disconnect = () => this.mine.of.clear();
    },
  );
  return {
    changed: (which: (el: Element) => boolean) =>
      act(() => watchers.forEach(({ of, tell }) => [...of].filter(which).forEach(tell))),
  };
}
const press = async (name: string | RegExp) => {
  fireEvent.click(screen.getByRole("button", { name }));
  await pass();
};
const pick = (name: string) => fireEvent.click(screen.getByRole("tab", { name }));
const box = () => screen.getByRole<HTMLTextAreaElement>("textbox", { name: INBOX_COPY.message });
const noteBox = () =>
  screen.getByRole<HTMLTextAreaElement>("textbox", { name: LABELS.InternalNote.pref });
const write = (value: string) => fireEvent.change(box(), { target: { value } });
const search = (value: string) =>
  fireEvent.change(screen.getByRole("searchbox"), { target: { value } });
const find = async (end: object) => {
  answers["POST /find"] = { taskId: "k" };
  answers["GET /tasks/k"] = end;
  await open();
  search("v");
  await press(INBOX_COPY.find);
};

/** An old conversation whose owner was found again, in another one: why this one is closed is said first, and nothing is left to look up. */
const foundElsewhere = async (closed: "old-account" | "number-changed", wroteElsewhere = false) => {
  answers["GET /inbox"] = list({ owners: [owner("a", { found: true })] });
  answers["GET /inbox/a"] = talk("a", {
    block: "never-wrote",
    closed,
    ...(wroteElsewhere && { wroteElsewhere }),
  });
  await open("/inbox/a");
  expect(screen.queryByRole("button", { name: INBOX_COPY.find })).toBeNull();
  expect(screen.queryByRole("button", { name: INBOX_COPY.send })).toBeNull();
  const why = {
    "old-account": `Cuộc này thuộc số ${LABELS.LeadSourceSocialZalo.pref} trước của sàn.`,
    "number-changed": "Số của chủ nhà đã đổi.",
  }[closed];
  if (!wroteElsewhere) return [`${why} ${INBOX_COPY.foundSilent}`, "tin 1"];
  expect(text()).not.toContain(INBOX_COPY.foundSilent);
  return [why, "tin 1"];
};

/** What was read is off the screen: the names, the words, the units. */
const nothingRead = () => {
  for (const gone of ["[Tên]", "tin 1", "SA5 12.08", INBOX_COPY.unitsTitle, INBOX_COPY.send])
    expect(text()).not.toContain(gone);
};
const leftBoxes = () =>
  screen.queryAllByRole<HTMLTextAreaElement>("textbox").map((one) => [one.value, one.readOnly]);

/** One row of the table: how to come to the state, and what must be read there. */
const STATES: Record<string, () => Promise<(string | null)[]>> = {
  loading: async () => {
    answers["GET /inbox"] = new Promise<object>(() => {});
    await open();
    expect(document.querySelector("[data-slot=pane-waiting]")).toBeTruthy();
    return [LABELS.Inbox.pref];
  },
  "not-connected": async () => {
    answers["GET /inbox"] = list({ channel: NONE, conversations: [] });
    await open();
    return [INBOX_COPY.notConnected, notConnectedSentence(NONE)];
  },
  empty: async () => {
    answers["GET /inbox"] = list({ conversations: [] });
    await open();
    expect(screen.getByRole("searchbox")).toBeTruthy();
    return [INBOX_COPY.none];
  },
  ready: async () => {
    await open("/inbox/a");
    expect(box()).toBeTruthy();
    return [INBOX_COPY.unitsTitle, "[Tên] b", "tin 1"];
  },
  waiting: async () => {
    await open();
    pick(INBOX_COPY.tabs.waiting);
    expect(screen.getAllByRole("link")).toHaveLength(1);
    cleanup();
    answers["GET /inbox"] = list({ conversations: [row("b", { waiting: false })] });
    await open();
    pick(INBOX_COPY.tabs.waiting);
    return [INBOX_COPY.nothingHere];
  },
  "no-match": async () => {
    await open();
    search("zz");
    return [INBOX_COPY.noMatch, INBOX_COPY.noMatchWhy];
  },
  done: async () => {
    answers["GET /inbox/a"] = talk("a", { status: "done", waiting: false });
    await open("/inbox/a");
    expect(screen.getByRole("button", { name: INBOX_COPY.reopen })).toBeTruthy();
    expect(box()).toBeTruthy();
    return [INBOX_COPY.reopen];
  },
  sending: async () => {
    answers["GET /inbox/a"] = talk("a", { entries: [went(1, "sending")] });
    await open("/inbox/a");
    return [INBOX_COPY.sending];
  },
  delivered: async () => {
    answers["GET /inbox/a"] = talk("a", { entries: [went(1, "delivered")] });
    await open("/inbox/a");
    expect(text()).toContain("[Tên] D");
    expect(text()).toContain("08:12");
    return [INBOX_COPY.delivered];
  },
  "not-sent": async () => {
    answers["GET /inbox/a"] = talk("a", { entries: [went(1, "not-sent", { why: "refused" })] });
    await open("/inbox/a");
    return ["Chưa đi:", INBOX_COPY.resend];
  },
  unclear: async () => {
    answers["GET /inbox/a"] = talk("a", { entries: [went(1, "unclear")] });
    await open("/inbox/a");
    return [INBOX_COPY.unclear, INBOX_COPY.resend];
  },
  lost: async () => {
    answers["GET /inbox"] = list({ channel: LOST });
    answers["GET /inbox/a"] = talk("a", { block: "lost" });
    await open("/inbox/a");
    write("còn viết được");
    expect(box().value).toBe("còn viết được");
    expect(text()).toContain(blockSentence("lost", LOST, NOW));
    return [];
  },
  expired: async () => {
    answers["GET /inbox"] = list({ channel: EXPIRED });
    answers["GET /inbox/a"] = talk("a", { block: "expired" });
    await open("/inbox/a");
    expect(text()).toContain(blockSentence("expired", EXPIRED, NOW));
    return [];
  },
  gap: async () => {
    answers["GET /inbox"] = list({ gap: { from: AT, to: "2026-12-24T01:40:00.000Z" } });
    await open();
    expect(text()).toContain("từ 08:12 tới 08:40, có thể thiếu tin.");
    return [];
  },
  held: async () => {
    answers["GET /inbox"] = list({ held: true, conversations: [] });
    await open();
    return [INBOX_COPY.held];
  },
  "old-account": async () => {
    answers["GET /inbox/a"] = talk("a", { block: "old-account", find: { phones: 1, version: 1 } });
    await open("/inbox/a");
    expect(screen.getByRole("button", { name: INBOX_COPY.find })).toBeTruthy();
    return [
      blockSentence("old-account", { state: "connected" }, NOW, {
        find: { phones: 1, version: 1 },
      }),
      "tin 1",
    ];
  },
  "old-account-found": () => foundElsewhere("old-account"),
  finding: async () => {
    await find({ state: "going" });
    const button = screen.getByRole("button", { name: INBOX_COPY.find });
    expect(button.getAttribute("aria-disabled"), "can be pressed while it looks").toBe("true");
    return [INBOX_COPY.others, INBOX_COPY.finding];
  },
  "found-silent": async () => {
    await find({ state: "done" });
    expect(screen.queryByRole("button", { name: INBOX_COPY.find })).toBeNull();
    return [INBOX_COPY.foundSilent];
  },
  "find-failed": async () => {
    await find({ state: "not-done", why: "refused" });
    expect(screen.getByRole("button", { name: INBOX_COPY.find })).toBeTruthy();
    return ["Chưa tìm được:"];
  },
  "not-found": async () => {
    await find({ state: "done", why: "not-found" });
    return ["hoặc người ấy chặn tìm bằng số."];
  },
  attached: async () => {
    await find({ state: "done", why: "attached" });
    return [`Nhờ ${LABELS.TeamLead.pref} gộp hai liên hệ.`];
  },
  "day-full": async () => {
    answers["GET /inbox"] = list({ dayHasRoom: false });
    await open();
    search("v");
    expect(text()).toContain(INBOX_COPY.dayFull);
    expect(screen.queryByRole("button", { name: INBOX_COPY.find })).toBeNull();
    cleanup();
    answers["GET /inbox/a"] = talk("a", {
      block: "number-changed",
      find: { phones: 1, version: 1 },
    });
    await open("/inbox/a");
    expect(screen.queryByRole("button", { name: INBOX_COPY.find })).toBeNull();
    return [INBOX_COPY.dayFull, INBOX_COPY.dayFullTomorrow];
  },
  "number-changed": async () => {
    answers["GET /inbox/a"] = talk("a", {
      block: "number-changed",
      find: { phones: 1, version: 1 },
    });
    await open("/inbox/a");
    expect(screen.getByRole("button", { name: INBOX_COPY.find })).toBeTruthy();
    return [
      blockSentence("number-changed", { state: "connected" }, NOW, {
        find: { phones: 1, version: 1 },
      }),
      "tin 1",
    ];
  },
  "number-changed-found": () => foundElsewhere("number-changed"),
  "no-longer-mine": async () => {
    await open("/inbox/a");
    write("viết dở");
    answers["GET /inbox/a"] = 404;
    answers["GET /inbox"] = list({ conversations: [row("b", { last: came(9) })], owners: [] });
    await pass(3_000);
    for (const gone of ["[Tên] a", "tin 1", INBOX_COPY.unitsTitle])
      expect(text()).not.toContain(gone);
    const left = screen.getByRole<HTMLTextAreaElement>("textbox");
    expect(left.value).toBe("viết dở");
    expect(left.readOnly).toBe(true);
    expect(screen.queryByRole("button", { name: INBOX_COPY.send })).toBeNull();
    return [INBOX_COPY.noLongerMine];
  },
  "signed-out": async () => {
    await open("/inbox/a");
    write("viết dở");
    pick(LABELS.InternalNote.pref);
    fireEvent.change(noteBox(), { target: { value: "ghi dở" } });
    answers["GET /inbox/a"] = 401;
    await pass(3_000);
    nothingRead();
    expect(leftBoxes()).toEqual([
      ["viết dở", true],
      ["ghi dở", true],
    ]);
    const link = within(screen.getByRole("alert")).getByText(FRAME_COPY.signInAgain);
    expect(link.closest("a")?.getAttribute("href")).toBe("/login?next=%2Finbox%2Fa");
    return [FRAME_COPY.sessionExpired.title, INBOX_COPY.copyFirst];
  },
  "not-connected-history": async () => {
    answers["GET /inbox"] = list({ channel: NONE });
    answers["GET /inbox/a"] = talk("a", { block: "not-connected" });
    await open("/inbox/a");
    expect(screen.queryByRole("button", { name: INBOX_COPY.send })).toBeNull();
    // «Như chưa nối»: the sentences of the row above.
    for (const said of [INBOX_COPY.notConnected, notConnectedSentence(NONE)])
      expect(text()).toContain(said);
    return ["tin 1"];
  },
  offline: async () => {
    await open("/inbox/a");
    write("viết dở");
    answers["GET /inbox/a"] = "broken";
    await pass(3_000);
    expect(text()).toContain(FRAME_COPY.offline.title);
    expect(box().value).toBe("viết dở");
    answers["GET /inbox/a"] = talk("a");
    await press(FRAME_COPY.retry);
    expect(text()).not.toContain(FRAME_COPY.offline.title);
    return [];
  },
  error: async () => {
    answers["GET /inbox"] = 500;
    await open();
    expect(text()).toContain(FRAME_COPY.error.title);
    return [FRAME_COPY.retry];
  },
  "no-find": async () => {
    answers["GET /inbox"] = list({ channel: LOST });
    await open();
    search("v");
    expect(screen.queryByRole("button", { name: INBOX_COPY.find })).toBeNull();
    return [noFindSentence(LOST, true)];
  },
  "no-resend": async () => {
    answers["GET /inbox"] = list({ channel: LOST });
    answers["GET /inbox/a"] = talk("a", { block: "lost", entries: [went(1, "unclear")] });
    await open("/inbox/a");
    expect(screen.queryByRole("button", { name: INBOX_COPY.resend })).toBeNull();
    return [INBOX_COPY.cannotResend];
  },
  "too-long": async () => {
    await open("/inbox/a");
    write("a".repeat(2_001));
    await press(INBOX_COPY.send);
    return [INBOX_COPY.tooLong];
  },
  "blank-draft": async () => {
    await open("/inbox/a");
    await press(INBOX_COPY.send);
    return [INBOX_COPY.blank];
  },
  "unit-blank": async () => {
    const [unit] = talk("a").keptUnits;
    answers["GET /inbox/a"] = talk("a", {
      keptUnits: [{ ...unit!, listPrice: null, lastConfirmedAt: null }],
    });
    await open("/inbox/a");
    return [INBOX_COPY.noPrice, INBOX_COPY.notConfirmed];
  },
  "long-text": async () => {
    const long = `[Tên] ${"rất dài ".repeat(20)}`.trim();
    answers["GET /inbox"] = list({ conversations: [row("a", { name: long })] });
    answers["GET /inbox/a"] = talk("a", { name: long, entries: [came(1, "chữ ".repeat(300))] });
    await open("/inbox/a");
    expect(screen.getAllByTitle(long).length).toBeGreaterThanOrEqual(2);
    expect(text()).toContain("chữ ".repeat(300).trim());
    return [];
  },
  forbidden: async () => {
    answers["GET /inbox"] = 403;
    await open();
    return [FRAME_COPY.forbidden.title];
  },
};

describe("every state of the approved table", () => {
  const rowsOf = (row: string) => {
    const table = readFileSync(`_acceptance/${row}/design.md`, "utf8")
      .split("<!-- <<<UX-STATE-TABLE -->")[1]!
      .split("<!-- UX-STATE-TABLE>>> -->")[0]!;
    return new Map(
      [...table.matchAll(/^\| ST-inbox-(\S+) (.*)$/gm)].map(([, id, words]) => [id!, words!]),
    );
  };
  const rows = rowsOf("hop-thu-doc-va-tra-loi");
  // Row ZL-3 lets more people read and look up, and its own approved table says these two anew.
  const anew = rowsOf("hop-thu-giao-va-quyen");
  const ANEW: Record<string, string> = {
    "number-changed": "so-vua-doi",
    "old-account": "san-doi-so",
  };
  it("each row has its case here", () => {
    expect(Object.keys(STATES).sort()).toEqual([...rows.keys()].sort());
  });
  it.each(Object.keys(STATES))("%s", async (id) => {
    for (const sentence of await STATES[id]!()) {
      expect(text()).toContain(sentence);
      const own = sentence && !/^(\[|tin \d)/.test(sentence) && sentence !== LABELS.Inbox.pref;
      if (own) expect(ANEW[id] ? anew.get(ANEW[id]) : rows.get(id)).toContain(sentence);
    }
    // Off only while it does what it was pressed for (row ZL-3): it keeps its place then.
    const off = [...document.querySelectorAll("button:disabled, [aria-disabled=true]")];
    expect(
      off.map((button) => button.textContent),
      `${id}: a dimmed button`,
    ).toEqual(id === "finding" ? [INBOX_COPY.find] : []);
  });
});

describe("whoever looks up everybody of the brokerage (row ZL-3)", () => {
  const ALL = "/inbox?owners=all";
  const lead = (more: Partial<InboxView> = {}) => list({ owners: [], everyOwner: false, ...more });
  beforeEach(() => {
    answers["GET /inbox"] = lead();
    answers[`GET ${ALL}`] = lead({ everyOwner: true, owners: [owner("v")] });
  });

  it("everybody is asked for while they search, at once, and not before or after", async () => {
    await open();
    await pass(15_000);
    expect(asked("GET", ALL), "everybody was asked for without a search").toHaveLength(0);
    search("S2 03.11");
    await pass();
    expect(asked("GET", ALL)).toHaveLength(1);
    expect(screen.getByRole("button", { name: INBOX_COPY.find })).toBeTruthy();
    search("S2 03");
    await pass(15_000);
    expect(asked("GET", ALL), "one press of a key, one more list").toHaveLength(2);
    search("");
    await pass(15_000);
    expect(asked("GET", ALL)).toHaveLength(2);
  });

  it("also while a conversation without a message is open: how its owner stands comes with them", async () => {
    answers["GET /inbox"] = lead({ conversations: [row("a")] });
    await open("/inbox/v");
    answers["GET /inbox/v"] = talk("v", { entries: [] });
    await pass(3_000);
    expect(asked("GET", ALL), "the owner of a silent conversation is known no more").toHaveLength(
      1,
    );
    await pass(15_000);
    expect(asked("GET", ALL).length).toBeGreaterThan(1);
  });

  it("everybody could not be read: a press asks again at once, and the answer takes the sentence away", async () => {
    const all = answers[`GET ${ALL}`];
    answers[`GET ${ALL}`] = lead({ everyOwner: "unread" });
    await open();
    search("S2 03.11");
    await pass();
    expect(text()).toContain(GRID_COPY.error.title);
    answers[`GET ${ALL}`] = all!;
    const before = asked("GET", ALL).length;
    await press(GRID_COPY.retry);
    expect(asked("GET", ALL)).toHaveLength(before + 1);
    expect(text()).not.toContain(GRID_COPY.error.title);
    expect(screen.getByRole("button", { name: INBOX_COPY.find })).toBeTruthy();
  });

  it("everybody else is sent what is their own, and never asks for more", async () => {
    answers["GET /inbox"] = list();
    await open();
    search("S2 03.11");
    await pass(15_000);
    expect(asked("GET", ALL)).toHaveLength(0);
  });
});

describe("a price typed in the panel that changes a suggestion (row ZL-6), when the conversation closes under it", () => {
  const PRICE = "3,15 tỷ";
  const unit = talk("a").keptUnits[0]!;
  const offer = {
    listingId: unit.listingId,
    unitCode: unit.unitCode,
    version: 3,
    outcome: "PriceLowered",
    from: unit.listPrice,
    to: 3_100_000_000,
    press: "save",
  };
  const type = async (show: () => void | Promise<void> = () => open("/inbox/a")) => {
    const listens = { addEventListener: () => {}, removeEventListener: () => {} };
    // A phone, where the panel is a sheet; beside the conversation: tests/goi-y-tra-loi-hop-thu.test.tsx.
    vi.stubGlobal("matchMedia", (query: string) => ({
      matches: query.includes("max-width"),
      ...listens,
    }));
    answers["POST /conversations/t-a/reply"] = {
      suggestion: { id: "s1", under: 1, offers: { kind: "one", offer } },
    };
    await show();
    await pass();
    await press(LABELS.Edit.pref);
    fireEvent.change(screen.getByRole("textbox", { name: "Giá mới" }), {
      target: { value: PRICE },
    });
    await pass();
  };
  const copies = () =>
    screen
      .queryAllByRole<HTMLTextAreaElement>("textbox")
      .map((box) => [box.getAttribute("aria-label"), box.value, box.readOnly]);
  const KEPT = [["Giá mới", PRICE, true]];
  const signOut = () => {
    for (const door of Object.keys(answers)) answers[door] = 401;
  };

  it("the session ends: only the price is left, to copy before signing in", async () => {
    await type();
    signOut();
    await pass(3_000);
    nothingRead();
    expect(copies(), "typed words lost").toEqual(KEPT);
    expect(text()).toContain(INBOX_COPY.copyFirst);
    expect(text()).not.toMatch(/3,25|3,1 /);
  });

  it("the session ends while it is saved: nobody claims to know", async () => {
    await type();
    signOut();
    answers["POST /conversations/t-a/reply/record"] = new Promise<object>(() => {});
    await press("Lưu");
    await pass(3_000);
    nothingRead();
    expect(copies(), "typed words lost").toEqual(KEPT);
    expect(text(), "claims what nobody knows").toContain(INBOX_COPY.unsureSignedOut);
    expect(text()).not.toMatch(/Đã ghi|Chưa ghi/);
  });

  it("the conversation is not theirs any more: the price is left, and nothing else of it", async () => {
    await type();
    answers["GET /inbox/a"] = 404;
    answers["GET /inbox"] = list({ conversations: [row("b", { last: came(9) })], owners: [] });
    await pass(3_000);
    expect(text()).toContain(INBOX_COPY.noLongerMine);
    expect(text()).not.toContain("SA5 12.08 ·");
    expect(copies(), "typed words lost").toEqual(KEPT);
  });

  it.each(["signed out", "not theirs any more"])(
    "%s: the price and the day of a sale are left as well",
    async (how) => {
      await type();
      const panel = within(screen.getByRole("dialog"));
      fireEvent.click(
        panel.getByRole("button", { name: new RegExp(`^${LABELS.OwnerCallDeposited.pref} / bán`) }),
      );
      fireEvent.click(panel.getByRole("button", { name: /mình bán/ }));
      fireEvent.change(panel.getByLabelText(LABELS.ClosePrice.pref), {
        target: { value: "3 tỷ" },
      });
      fireEvent.change(panel.getByLabelText(LABELS.CloseDate.pref), {
        target: { value: "2026-12-20" },
      });
      await pass();
      if (how === "signed out") signOut();
      else {
        answers["GET /inbox/a"] = 404;
        answers["GET /inbox"] = list({ conversations: [row("b", { last: came(9) })], owners: [] });
      }
      await pass(3_000);
      expect(copies(), "typed words lost").toEqual(
        expect.arrayContaining([
          [LABELS.ClosePrice.pref, "3 tỷ", true],
          [LABELS.CloseDate.pref, "20/12/2026", true],
        ]),
      );
    },
  );

  it("nothing is suggested: a call can still be written down by hand, from the unit beside", async () => {
    answers["POST /conversations/t-a/reply"] = { suggestion: null };
    await open("/inbox/a");
    await pass();
    expect(screen.queryByRole("group", { name: "Gợi ý từ tin này" })).toBeNull();
    // Its record is where a call is written down: the way there stands as without the machine, and is not dimmed.
    const ways = [
      ...document.querySelectorAll(`a[href="${recordPath(talk("a").keptUnits[0]!.listingId)}"]`),
    ];
    expect(ways.length, "no way left to write it down by hand").toBeGreaterThan(0);
    for (const way of ways) expect(way.getAttribute("aria-disabled")).toBeNull();
  });

  it("signed in again on another tab: it stands under the message it was about", async () => {
    await type();
    const good = { ...answers };
    signOut();
    await pass(3_000);
    answers = good;
    await pass(15_000);
    const log = within(screen.getByRole("log"));
    expect(
      log.getByRole<HTMLTextAreaElement>("textbox", { name: "Giá mới · SA5 12.08" }).value,
    ).toBe(PRICE);
  });

  it("signed out in another tab: it is gone, as every word begun here", async () => {
    await type();
    signOut();
    act(() => heard.forEach((hear) => hear()));
    await pass();
    expect(text()).toContain(FRAME_COPY.sessionExpired.title);
    expect(copies(), "words of another session").toEqual([]);
  });

  it("the next person does not see it", async () => {
    address.path = "/inbox/a";
    const { rerender } = render(shell("u1 san-a"));
    await type(() => {});
    answers["GET /inbox"] = list({ conversations: [], owners: [] });
    answers["GET /inbox/a"] = 404;
    rerender(shell("u2 san-a"));
    await pass();
    expect(document.body.innerHTML, "words of another person").not.toContain(PRICE);
    expect(copies(), "words of another person").toEqual([]);
  });
});

describe("another person, or another company, in the same tab", () => {
  it("nothing of the one before stays, though the network does not answer", async () => {
    address.path = "/inbox/a";
    const { rerender } = render(shell("u san-a"));
    await pass();
    write("viết dở");
    expect(text()).toContain("[Tên] b");
    answers["GET /inbox"] = answers["GET /inbox/a"] = new Promise<object>(() => {});
    rerender(shell("u san-b"));
    nothingRead();
    expect(leftBoxes()).toEqual([]);
    await pass();
    nothingRead();
  });

  it("the next person keeps no unit of this owner: none of the words left are shown to them", async () => {
    address.path = "/inbox/a";
    const { rerender } = render(shell("u1 san-a"));
    await pass();
    write("viết dở");
    answers["GET /inbox"] = list({ conversations: [], owners: [] });
    answers["GET /inbox/a"] = 404;
    rerender(shell("u2 san-a"));
    await pass();
    nothingRead();
    expect(text()).not.toContain("viết dở");
    expect(leftBoxes()).toEqual([]);
  });
});

describe("one conversation, then another", () => {
  it("the units opened over one conversation do not open by themselves over the next", async () => {
    const units = () => screen.queryByRole("dialog", { name: INBOX_COPY.unitsTitle });
    await open("/inbox/a");
    await press(/^SA5 12\.08/);
    expect(units()).toBeTruthy();
    act(() => goTo("/inbox/b"));
    await pass(1_000);
    expect(units()).toBeNull();
  });

  it("the address names the owner, and the box of each keeps its own words", async () => {
    await open();
    fireEvent.click(screen.getAllByRole("link")[0]!);
    await pass();
    expect(address.path).toBe("/inbox/a?conversation=t-a");
    write("cho a");
    pick(LABELS.InternalNote.pref);
    fireEvent.change(noteBox(), { target: { value: "ghi chú về a" } });
    act(() => goTo("/inbox/b"));
    await pass();
    expect(box().value).toBe("");
    pick(LABELS.InternalNote.pref);
    expect(noteBox().value).toBe("");
    act(() => goTo("/inbox/a"));
    await pass();
    expect(box().value).toBe("cho a");
    pick(LABELS.InternalNote.pref);
    expect(noteBox().value).toBe("ghi chú về a");
  });

  // On a phone the conversation takes the place of the list, and «Gửi» may come up under the finger that opened it.
  describe("the second press of a double press", () => {
    const press = (what: Element, x: number, y: number) => {
      fireEvent.pointerDown(what, { clientX: x, clientY: y });
      fireEvent.click(what, { clientX: x, clientY: y, detail: 1 });
    };
    const begun = async () => {
      await open("/inbox/a");
      write("Chưa viết xong");
      fireEvent.click(screen.getByRole("button", { name: INBOX_COPY.back }));
      await pass(1_000);
      press(screen.getAllByRole("link")[0]!, 300, 600);
      await pass(100);
      expect(box().value, "the scene: what was begun is not there").toBe("Chưa viết xong");
      return screen.getByRole("button", { name: INBOX_COPY.send });
    };
    const sent = () => calls.filter((c) => c.method === "POST" && c.path.endsWith("/messages"));

    it("sends nothing the person did not see", async () => {
      press(await begun(), 304, 597);
      await pass(100);
      expect(sent(), "the press that opened the conversation sent what was begun").toEqual([]);
    });
    it("takes a note instead of the message no more than it sends", async () => {
      await begun();
      const note = screen.getByRole("tab", { name: LABELS.InternalNote.pref });
      press(note, 304, 597);
      await pass(100);
      expect(note.getAttribute("aria-selected"), "it landed on another button").toBe("false");
      await pass(1_000);
      press(note, 304, 597);
      await pass(100);
      expect(note.getAttribute("aria-selected"), "a press of its own is lost").toBe("true");
    });
    it("two messages written and sent one after the other both go", async () => {
      await open("/inbox/a");
      const send = () => screen.getByRole("button", { name: INBOX_COPY.send });
      answers["POST /conversations/t-a/messages"] = () => went(calls.length, "sending");
      for (const words of ["một", "hai"]) {
        write(words);
        press(send(), 304, 597);
        await pass(100);
      }
      expect(sent().map((c) => c.body?.text)).toEqual(["một", "hai"]);
    });
    it("the units put away: the press lands on nothing they covered", async () => {
      await open("/inbox/a");
      answers["POST /conversations/t-a/messages"] = () => went(calls.length, "sending");
      write("Còn anh nhé");
      fireEvent.click(screen.getByRole("button", { name: /^SA5 12\.08/ }));
      await pass(1_000);
      const units = screen.getByRole("dialog", { name: INBOX_COPY.unitsTitle });
      press(within(units).getByRole("button"), 300, 600);
      press(screen.getByRole("button", { name: INBOX_COPY.send, hidden: true }), 304, 597);
      await pass(100);
      expect(screen.queryByRole("dialog"), "the scene: the units are still up").toBeNull();
      expect(sent(), "the press that put the units away sent the message").toEqual([]);
      await pass(1_000);
      press(screen.getByRole("button", { name: INBOX_COPY.send }), 304, 597);
      await pass(100);
      expect(sent()).toHaveLength(1);
    });
    it("later, it is a press of its own", async () => {
      const send = await begun();
      await pass(700);
      press(send, 304, 597);
      await pass(100);
      expect(sent(), "a press of its own is lost").toHaveLength(1);
    });
  });

  it("a message sent just before moving on lands in its own conversation", async () => {
    let done!: (entry: object) => void;
    answers["POST /conversations/t-a/messages"] = new Promise<object>((r) => (done = r));
    await open("/inbox/a");
    write("cho a");
    await press(INBOX_COPY.send);
    act(() => goTo("/inbox/b"));
    await pass();
    write("cho b");
    answers["GET /inbox/a"] = talk("a", {
      entries: [came(1), went(2, "sending", { text: "cho a" })],
    });
    done(went(2, "sending", { text: "cho a" }));
    await pass();
    expect(box().value).toBe("cho b");
    expect(screen.getByRole("log").textContent).not.toContain("cho a");
    act(() => goTo("/inbox/a"));
    await pass();
    expect(box().value).toBe("");
    expect(screen.getByRole("log").textContent).toContain("cho a");
    expect(asked("POST", "/conversations/t-a/messages")).toHaveLength(1);
  });

  describe.each([
    ["message", "messages", INBOX_COPY.reply, INBOX_COPY.message, INBOX_COPY.send],
    ["note", "notes", LABELS.InternalNote.pref, LABELS.InternalNote.pref, INBOX_COPY.saveNote],
  ])("a %s that did not go after the person moved on", (_, door, pane, field, button) => {
    const POST = `POST /conversations/t-a/${door}`;
    const wrote = async () => {
      let end!: (answer: object) => void;
      const waited = new Promise<object>((r) => (end = r));
      answers[POST] = waited;
      await open("/inbox/a");
      pick(pane);
      fireEvent.change(screen.getByRole("textbox", { name: field }), {
        target: { value: "cho a" },
      });
      await press(button);
      return async (answer: number | "broken") => {
        answers[POST] = answer;
        end(answer as unknown as object);
        await pass(5_000);
      };
    };
    it.each([
      ["the server fails", 500, INBOX_COPY.unsure],
      ["it is refused", 409, INBOX_COPY.notStored],
      ["the answer is lost", "broken", INBOX_COPY.unsure],
    ] as const)("%s: told, with whose conversation it is", async (_why, answer, sentence) => {
      const end = await wrote();
      act(() => goTo("/inbox/b"));
      await pass();
      await end(answer);
      expect(told.mock.calls).toEqual([
        [{ message: `${LABELS.Conversation.pref} với [Tên] a: ${sentence}` }],
      ]);
    });
    it("signed out in another tab by then: the owner is not named", async () => {
      const end = await wrote();
      act(() => heard.forEach((hear) => hear()));
      await pass();
      await end(500);
      expect(told).not.toHaveBeenCalled();
    });
  });

  it("an owner with two conversations after a merge: two rows, each opens its own", async () => {
    answers["GET /inbox"] = list({
      conversations: [row("a"), row("a", { id: "old", waiting: false })],
    });
    answers["GET /inbox/a?conversation=old"] = talk("a", {
      id: "old",
      entries: [came(1, "cuộc cũ")],
    });
    await open();
    const links = screen.getAllByRole("link");
    expect(links.map((l) => l.getAttribute("href"))).toEqual([
      "/inbox/a?conversation=t-a",
      "/inbox/a?conversation=old",
    ]);
    fireEvent.click(links[0]!);
    await pass();
    write("cuộc mới");
    fireEvent.click(screen.getAllByRole("link").find((l) => l.dataset.conversation === "old")!);
    await pass();
    expect(screen.getByRole("log").textContent).toContain("cuộc cũ");
    expect(box().value).toBe("");
  });

  it("«Gửi lại» is a new message, offered once, also after the page is loaded again", async () => {
    const failed = went(1, "not-sent", { why: "refused" });
    answers["GET /inbox/a"] = talk("a", { entries: [failed] });
    answers["POST /conversations/t-a/messages"] = () => {
      answers["GET /inbox/a"] = talk("a", { entries: [failed, went(2, "sending")] });
      return went(2, "sending");
    };
    await open("/inbox/a");
    await pass(OWN_PRESS_MS + FRAME_MS);
    await press(INBOX_COPY.resend);
    expect(asked("POST", "/conversations/t-a/messages").map((c) => c.body?.text)).toEqual([
      "Dạ còn ạ",
    ]);
    expect(screen.queryByRole("button", { name: INBOX_COPY.resend })).toBeNull();
    cleanup();
    await open("/inbox/a");
    expect(screen.queryByRole("button", { name: INBOX_COPY.resend })).toBeNull();
    // Failed again: the last one can be sent again, the first one still cannot.
    answers["GET /inbox/a"] = talk("a", { entries: [failed, went(2, "unclear")] });
    await pass(3_000);
    expect(screen.getAllByRole("button", { name: INBOX_COPY.resend })).toHaveLength(1);
  });

  it("«Gửi lại» of a message with a card names that message, and a changed unit is said under it", async () => {
    answers["GET /inbox/a"] = talk("a", { entries: [went(1, "unclear", { card: {} })] });
    answers["POST /conversations/t-a/messages"] = conflict("card-moved");
    await open("/inbox/a");
    write("đang viết dở");
    await press(INBOX_COPY.resend);
    const [sent] = asked("POST", "/conversations/t-a/messages");
    expect(sent!.body?.again).toBe(went(1, "unclear").id);
    expect(screen.getByRole("log").textContent).toContain(CARD_WORDS.stale);
    expect(told).not.toHaveBeenCalled();
    expect(box().value).toBe("đang viết dở");
  });

  it("words that are those of a message with units, for who has none to attach: written anew, says the box", async () => {
    answers["GET /inbox/a"] = talk("a", { myUnits: [] });
    answers["POST /conversations/t-a/messages"] = conflict("has-units");
    await open("/inbox/a");
    write("Chào anh");
    await press(INBOX_COPY.send);
    expect(screen.queryByText(CARD_WORDS.stale), "told to attach what they do not have").toBeNull();
    expect(screen.queryByText(INBOX_COPY.hasUnits), "nothing says what to do").toBeTruthy();
    expect(box().value).toBe("Chào anh");
  });

  it("words that are those of a message with a unit: what to do is said, in the box and under a message", async () => {
    const [kept] = talk("a").keptUnits;
    answers["GET /inbox/a"] = talk("a", { entries: [went(1, "unclear")], myUnits: [kept!] });
    answers["POST /conversations/t-a/messages"] = conflict("has-units");
    await open("/inbox/a");
    write("Chào anh");
    await press(INBOX_COPY.send);
    expect(screen.queryByText(CARD_WORDS.stale), "nothing says to attach the unit").toBeTruthy();
    expect(box().value).toBe("Chào anh");
    await press(INBOX_COPY.resend);
    expect(screen.getByRole("log").textContent).toContain(CARD_WORDS.stale);
    expect(told).not.toHaveBeenCalled();
  });

  it("«Gửi lại» moved by a message that comes in: a press on its way there sends nothing", async () => {
    const lost = (seq: number, words: string) =>
      went(seq, "not-sent", { why: "offline", text: words } as Partial<Out>);
    const two = [lost(1, "Tin một"), lost(2, "Tin hai")];
    answers["GET /inbox/a"] = talk("a", { entries: two });
    await open("/inbox/a");
    const lower = () => screen.getAllByRole("button", { name: INBOX_COPY.resend }).at(-1)!;
    const finger = (on: Element) => {
      fireEvent.pointerDown(on);
      fireEvent.click(on, { detail: 1 });
    };
    const sent = () => calls.filter((c) => c.method === "POST" && c.path.endsWith("/messages"));
    await pass(1_000);
    answers["GET /inbox/a"] = talk("a", { entries: [...two, came(3, "Em ơi")] });
    // Read every three seconds: it came a moment ago.
    await pass(2_100);
    expect(text(), "the scene: nothing came in").toContain("Em ơi");
    finger(lower());
    await pass();
    expect(sent(), "sent again by a press meant for another message").toEqual([]);
    await pass(OWN_PRESS_MS + FRAME_MS);
    finger(lower());
    await pass();
    expect(sent()).toHaveLength(1);
  });

  it("«Gửi lại» moved by the line of who else is here: a press on its way there sends nothing", async () => {
    const sizes = sizesTold();
    const lost = (seq: number, words: string) =>
      went(seq, "not-sent", { why: "offline", text: words });
    answers["GET /inbox/a"] = talk("a", { entries: [lost(1, "Tin một"), lost(2, "Tin hai")] });
    await open("/inbox/a");
    const messages = document.querySelector("[data-slot=message-scroller-viewport]")!;
    const lower = () => screen.getAllByRole("button", { name: INBOX_COPY.resend }).at(-1)!;
    const finger = async () => {
      fireEvent.pointerDown(lower());
      fireEvent.click(lower(), { detail: 1 });
      await pass();
    };
    const sent = () => asked("POST", "/conversations/t-a/messages");
    await pass(1_000);
    answers["POST /conversations/t-a/here"] = { others: ["[Tên] LB"] };
    // Told every ten seconds: the answer came a moment ago.
    await pass(9_100);
    expect(text(), "the scene: nobody else is here").toContain("cũng đang mở");
    sizes.changed((el) => el !== messages && el.contains(messages));
    await finger();
    expect(sent(), "sent again by a press on its way to another message").toEqual([]);
    await pass(OWN_PRESS_MS + FRAME_MS);
    await finger();
    expect(sent()).toHaveLength(1);
  });

  describe("«Gửi lại» of the last message, under a list of another height", () => {
    const lost = (seq: number, words: string) =>
      went(seq, "not-sent", { why: "offline", text: words });
    const sent = () => asked("POST", "/conversations/t-a/messages");
    const finger = async () => {
      const lower = screen.getAllByRole("button", { name: INBOX_COPY.resend }).at(-1)!;
      fireEvent.pointerDown(lower);
      fireEvent.click(lower, { detail: 1 });
      await pass();
    };
    /** A line comes under the list, and the frame around it is lower. */
    let lowers: () => void;
    const opened = async () => {
      const sizes = sizesTold();
      answers["GET /inbox/a"] = talk("a", { entries: [lost(1, "Tin một"), lost(2, "Tin hai")] });
      await open("/inbox/a");
      await pass(1_000);
      const list = document.querySelector("[data-slot=message-scroller-content]")!;
      const messages = document.querySelector("[data-slot=message-scroller-viewport]")!;
      lowers = () => sizes.changed((el) => el !== messages && el !== list && el.contains(messages));
      return () => sizes.changed((el) => el === list);
    };

    it("a press on its way there sends nothing, and the next one does", async () => {
      const grows = await opened();
      grows();
      await finger();
      expect(sent(), "sent again by a press on its way to what stood there").toEqual([]);
      await pass(OWN_PRESS_MS + FRAME_MS);
      await finger();
      expect(sent()).toHaveLength(1);
    });

    it("a press in the frame before the browser tells of it sends nothing, and the next one does", async () => {
      const grows = await opened();
      const list = document.querySelector<HTMLElement>("[data-slot=message-scroller-content]")!;
      vi.spyOn(list, "offsetHeight", "get").mockReturnValue(140);
      await finger();
      expect(sent(), "sent again before the browser told that the list moved").toEqual([]);
      grows();
      await pass(OWN_PRESS_MS + FRAME_MS);
      await finger();
      expect(sent()).toHaveLength(1);
    });

    /** One line gets as much higher as another gets lower: the list keeps its height, and nothing tells of it. */
    const trades = (by: number) => {
      const list = document.querySelector<HTMLElement>("[data-slot=message-scroller-content]")!;
      vi.spyOn(list.children[1] as HTMLElement, "offsetTop", "get").mockReturnValue(by);
      return list;
    };

    it("a list that keeps its height while the messages in it move: a press on its way there sends nothing", async () => {
      await opened();
      trades(151);
      await finger();
      expect(sent(), "sent again though the message moved in a list of the same height").toEqual(
        [],
      );
      await pass(OWN_PRESS_MS + FRAME_MS);
      await finger();
      expect(sent()).toHaveLength(1);
    });

    it("messages that moved a while ago in a list of the same height: the first press goes", async () => {
      await opened();
      trades(151).lastElementChild!.append(document.createElement("i"));
      await pass(OWN_PRESS_MS + FRAME_MS);
      await finger();
      expect(sent(), "a press long after the messages moved is lost").toHaveLength(1);
    });

    it("a list that takes itself to its end: no press goes while it moves, and the first one after that does", async () => {
      await opened();
      const view = document.querySelector("[data-slot=message-scroller-viewport]")!;
      view.setAttribute("data-autoscrolling", "");
      fireEvent.scroll(view);
      await finger();
      expect(sent(), "sent again by a press while the list went to its end").toEqual([]);
      view.removeAttribute("data-autoscrolling");
      await pass(OWN_PRESS_MS + FRAME_MS);
      await finger();
      expect(sent()).toHaveLength(1);
    });

    it("a list that the person scrolls: the press goes", async () => {
      await opened();
      fireEvent.scroll(document.querySelector("[data-slot=message-scroller-viewport]")!);
      await finger();
      expect(sent(), "held by a scroll of the person").toHaveLength(1);
    });

    it("a list that grew for long, stood still and grows again: held anew", async () => {
      const grows = await opened();
      for (let ms = 0; ms < 3_000; ms += 200) {
        grows();
        await pass(200);
      }
      await pass(OWN_PRESS_MS);
      grows();
      await finger();
      expect(sent(), "sent again by a press on its way to what stood there").toEqual([]);
    });

    it("the frame around a list that never stops growing gets lower: held as ever", async () => {
      const grows = await opened();
      for (let ms = 0; ms < 3_000; ms += 200) {
        grows();
        await pass(200);
      }
      lowers();
      await finger();
      expect(sent(), "sent again by a press on its way to another message").toEqual([]);
    });

    it("a list that never stops growing does not keep it from being pressed", async () => {
      const grows = await opened();
      for (let ms = 0; ms < 3_000; ms += 200) {
        grows();
        await pass(200);
      }
      grows();
      await finger();
      expect(sent(), "no press gets through any more").toHaveLength(1);
    });
  });

  // SP-3: what becomes of one message moves the button of the next under the finger; each goes by a press of its own.
  describe("two messages that did not go", () => {
    const failed = (seq: number) => went(seq, "not-sent", { why: "refused", text: `tin ${seq}` });
    const resends = () => screen.getAllByRole("button", { name: INBOX_COPY.resend });
    /** Each beside the last one where `x` says so: there only the lock of the list holds it. */
    const point = async (on: Element, detail = 1, x = 0) => {
      fireEvent.pointerDown(on, { clientX: x });
      fireEvent.click(on, { detail });
      await pass();
    };
    const POST = "POST /conversations/t-a/messages";
    const sent = () =>
      asked("POST", "/conversations/t-a/messages").map((c) => c.body?.text as string);
    beforeEach(() => {
      answers["GET /inbox/a"] = talk("a", { entries: [failed(1), failed(2)] });
    });
    /** The first goes, and its button with it. */
    const firstGoes = () => {
      const gone = went(3, "sending", { text: "tin 1" });
      answers["GET /inbox/a"] = talk("a", { entries: [failed(1), failed(2), gone] });
      return gone;
    };

    it("the press that opened the conversation sends neither", async () => {
      await open("/inbox/a");
      await point(resends()[0]!, 2);
      expect(sent(), "sent by the press that opened it").toEqual([]);
    });
    it("the first is pressed twice: the second message waits for a press of its own", async () => {
      answers[POST] = firstGoes;
      await open("/inbox/a");
      await pass(1_000);
      await point(resends()[0]!);
      expect(resends(), "the scene: the first is still offered").toHaveLength(1);
      await point(resends()[0]!, 2);
      expect(sent(), "the second went by the press on the first").toEqual(["tin 1"]);
      await pass(1_000);
      await point(resends()[0]!);
      expect(sent()).toEqual(["tin 1", "tin 2"]);
    });
    it("while the first is on its way, the second is not under the same press", async () => {
      answers[POST] = new Promise<object>(() => {});
      await open("/inbox/a");
      await pass(1_000);
      await point(resends()[0]!);
      await point(resends().at(-1)!, 2, 100);
      expect(sent(), "the second went by the press on the first").toEqual(["tin 1"]);
    });
    it("a message fails while a finger is down: its button moved under it, and nothing goes", async () => {
      answers["GET /inbox/a"] = talk("a", { entries: [went(1, "sending"), failed(2)] });
      await open("/inbox/a");
      await pass(1_000);
      expect(resends(), "the scene: one to send again").toHaveLength(1);
      fireEvent.pointerDown(resends()[0]!);
      answers["GET /inbox/a"] = talk("a", { entries: [failed(1), failed(2)] });
      await pass(3_000);
      expect(resends(), "the scene: the list was not read again").toHaveLength(2);
      fireEvent.click(resends()[0]!, { detail: 1 });
      await pass();
      expect(sent(), "a message went that was not the one pressed").toEqual([]);
    });
    it("the answer comes after two seconds, with a finger already down: nothing goes", async () => {
      let done!: (entry: object) => void;
      answers[POST] = new Promise<object>((r) => (done = r));
      await open("/inbox/a");
      await pass(1_000);
      await point(resends()[0]!);
      await pass(2_000);
      const below = resends().at(-1)!;
      fireEvent.pointerDown(below);
      done(firstGoes());
      await pass(80);
      fireEvent.click(resends().at(-1)!, { detail: 1 });
      await pass();
      expect(sent(), "the lines moved under a finger that was down").toEqual(["tin 1"]);
      await point(resends().at(-1)!);
      expect(sent(), "pressed just as they moved").toEqual(["tin 1"]);
      await pass(1_000);
      await point(resends().at(-1)!);
      expect(sent()).toEqual(["tin 1", "tin 2"]);
    });
  });

  it("«Gửi lại» without an answer: nobody knows, and a press more is the same message", async () => {
    answers["GET /inbox/a"] = talk("a", { entries: [went(1, "unclear")] });
    answers["POST /conversations/t-a/messages"] = 500;
    await open("/inbox/a");
    await pass(OWN_PRESS_MS + FRAME_MS);
    await press(INBOX_COPY.resend);
    expect(told).toHaveBeenLastCalledWith({ message: INBOX_COPY.resentUnsure });
    await press(INBOX_COPY.resend);
    const sent = asked("POST", "/conversations/t-a/messages").map((c) => c.body?.requestId);
    expect([sent.length, new Set(sent).size]).toEqual([2, 1]);
  });

  it.each(["leaves the inbox and comes back", "writes a note in between"])(
    "the answer was lost, the person %s and presses again: one message",
    async (between) => {
      const post = "POST /conversations/t-a/messages";
      answers[post] = "broken";
      const app = (on: boolean) => (
        <InboxDrafts owner="a">{on ? <InboxScreen me="la" /> : <p>màn khác</p>}</InboxDrafts>
      );
      address.path = "/inbox/a";
      const { rerender } = render(app(true));
      await pass();
      write("Còn anh nhé");
      await press(INBOX_COPY.send);
      await pass(2_000);
      expect(text()).toContain(INBOX_COPY.unsure);
      if (between === "writes a note in between") {
        pick(LABELS.InternalNote.pref);
        fireEvent.change(noteBox(), { target: { value: "gọi lại sau" } });
        pick(INBOX_COPY.reply);
      } else {
        rerender(app(false));
        await pass();
        rerender(app(true));
        await pass();
      }
      expect(box().value).toBe("Còn anh nhé");
      answers[post] = went(2, "sending", { text: "Còn anh nhé" });
      await press(INBOX_COPY.send);
      const sent = asked("POST", "/conversations/t-a/messages").map((c) => c.body?.requestId);
      expect(sent.length).toBeGreaterThan(1);
      expect(new Set(sent).size).toBe(1);
      expect(box().value).toBe("");
    },
  );

  it("the contact is merged into another while its conversation is open: it goes on under the one that was kept", async () => {
    await open("/inbox/a");
    write("viết dở");
    const kept = talk("k", { id: "t-a", entries: [came(1), came(2)] });
    answers["GET /inbox/a"] = 404;
    answers["GET /inbox/a?conversation=t-a"] = kept;
    answers["GET /inbox"] = list({ conversations: [row("k", { id: "t-a" })], owners: [] });
    await pass(3_000);
    await pass(15_000);
    expect(text()).not.toContain(INBOX_COPY.noLongerMine);
    expect(text()).toContain("tin 2");
    expect(screen.getAllByText("[Tên] k").length).toBeGreaterThan(0);
    expect(box().value).toBe("viết dở");
    // And when it is really gone after that, it says so.
    answers["GET /inbox/a?conversation=t-a"] = 404;
    await pass(3_000);
    expect(text()).toContain(INBOX_COPY.noLongerMine);
  });

  it("opened by an address from before the merge, then gone: it says the unit is no longer theirs", async () => {
    answers["GET /inbox/old?conversation=t-a"] = talk("a");
    await open("/inbox/old?conversation=t-a");
    expect(text()).toContain("tin 1");
    answers["GET /inbox/old?conversation=t-a"] = 404;
    await pass(3_000);
    expect(text()).toContain(INBOX_COPY.noLongerMine);
  });

  it("goes back to the row it came from", async () => {
    await open("/inbox/b");
    fireEvent.click(screen.getByRole("button", { name: INBOX_COPY.back }));
    await pass();
    expect(address.path).toBe("/inbox");
    expect(document.activeElement?.getAttribute("data-conversation")).toBe("t-b");
  });

  it("an address with nobody behind it says so, and leads back", async () => {
    await open("/inbox/zz");
    expect(text()).toContain(INBOX_COPY.noSuch);
    expect(screen.getAllByRole("button", { name: INBOX_COPY.back }).length).toBeGreaterThan(0);
  });
});

describe("what a person hears and is told", () => {
  it("a new message and a changed state are read out", async () => {
    answers["GET /inbox/a"] = talk("a", { entries: [went(1, "sending")] });
    await open("/inbox/a");
    const log = screen.getByRole("log");
    expect(log.getAttribute("aria-relevant")).toBe("additions text");
    answers["GET /inbox/a"] = talk("a", { entries: [went(1, "delivered"), came(2, "vâng em")] });
    await pass(3_000);
    expect(screen.getByRole("log")).toBe(log);
    expect(log.textContent).toContain(INBOX_COPY.delivered);
    expect(log.textContent).toContain("vâng em");
  });

  it("days stand between the messages of two days", async () => {
    answers["GET /inbox/a"] = talk("a", {
      entries: [{ ...came(1), wroteAt: "2026-12-23T01:00:00.000Z" } as EntryView, came(2)],
    });
    await open("/inbox/a");
    expect(screen.getByRole("log").textContent).toMatch(
      new RegExp(`Hôm qua.*tin 1.*${LABELS.Today.pref}.*tin 2`),
    );
  });

  it("the session ended while the list alone is open: no name, and what was begun before is there to copy", async () => {
    await open("/inbox/a");
    write("viết dở cho a");
    act(() => goTo("/inbox"));
    await pass();
    answers["GET /inbox"] = 401;
    await pass(15_000);
    nothingRead();
    expect(leftBoxes()).toEqual([["viết dở cho a", true]]);
  });

  it("the list is there again and the conversation not yet: signed out is all that is told", async () => {
    await open("/inbox/a");
    answers["GET /inbox/a"] = 401;
    await pass(12_000);
    answers["GET /inbox/a"] = new Promise<object>(() => {});
    await pass(3_000);
    expect(text()).toContain(FRAME_COPY.sessionExpired.title);
    expect(text()).not.toContain(INBOX_COPY.notFresh.title);
  });

  it("no list agent any more, then the doors fail: nothing that was read comes back", async () => {
    await open("/inbox/a");
    write("viết dở");
    answers["GET /inbox/a"] = 403;
    await pass(3_000);
    expect(text()).toContain(FRAME_COPY.forbidden.title);
    for (const door of Object.keys(answers)) answers[door] = 500;
    await pass(15_000);
    nothingRead();
    expect(screen.queryAllByRole("textbox")).toHaveLength(0);
  });

  it("signed out in another tab: the words begun here are gone, and nothing that was read is shown", async () => {
    await open("/inbox/a");
    write("viết dở");
    for (const door of Object.keys(answers)) answers[door] = 401;
    act(() => heard.forEach((hear) => hear()));
    nothingRead();
    await pass();
    expect(text()).toContain(FRAME_COPY.sessionExpired.title);
    expect(leftBoxes()).toEqual([]);
  });

  it("the title is one heading from the wait on", async () => {
    let come!: (list: object) => void;
    answers["GET /inbox"] = new Promise<object>((done) => (come = done));
    await open();
    const title = screen.getByRole("heading", { level: 1 });
    come(list());
    await pass();
    expect(document.querySelector("[data-slot=pane-waiting]")).toBeNull();
    expect(screen.getByRole("heading", { level: 1 })).toBe(title);
  });

  it("the session ended with nothing begun: only the way to sign in", async () => {
    await open("/inbox/a");
    answers["GET /inbox/a"] = 401;
    await pass(3_000);
    nothingRead();
    expect(leftBoxes()).toEqual([]);
    expect(text()).not.toContain(INBOX_COPY.copyFirst);
  });

  it.each(["/inbox/a", "/inbox/a?conversation=t-a"])(
    "signed in again on another tab: %s comes back by itself, with what was being written",
    async (path) => {
      await open(path);
      write("viết dở");
      const good = { ...answers };
      for (const door of Object.keys(good)) answers[door] = 401;
      await pass(3_000);
      nothingRead();
      answers = good;
      await pass(15_000);
      expect(text()).not.toContain(FRAME_COPY.sessionExpired.title);
      expect(screen.getByRole("log").textContent).toContain("tin 1");
      expect(document.querySelectorAll("[data-conversation]")).toHaveLength(2);
      expect([box().value, box().readOnly]).toEqual(["viết dở", false]);
    },
  );

  it("an answer was lost and the session ended: no promise that pressing again after signing in is safe", async () => {
    await open("/inbox/a");
    write("Còn anh nhé");
    let n = 0;
    answers["POST /conversations/t-a/messages"] = () => ((n += 1) === 1 ? "broken" : 401);
    answers["GET /inbox/a"] = 401;
    answers["GET /inbox"] = 401;
    await press(INBOX_COPY.send);
    await pass(2_000);
    nothingRead();
    expect(text()).toContain(INBOX_COPY.unsureSignedOut);
    expect(text()).not.toContain(INBOX_COPY.unsure);
    expect(leftBoxes()).toEqual([["Còn anh nhé", true]]);
  });

  it("a door that fails leaves what was read, and says it may be old", async () => {
    await open("/inbox/a");
    answers["GET /inbox/a"] = 500;
    await pass(3_000);
    expect(screen.getByRole("alert").textContent).toContain(INBOX_COPY.notFresh.title);
    expect(text()).toContain("tin 1");
    answers["GET /inbox/a"] = talk("a");
    await pass(3_000);
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("a list that never came is told and can be asked again, though the conversation beside it answers", async () => {
    answers["GET /inbox"] = 500;
    await open("/inbox/a");
    await pass(9_000);
    expect(text()).toContain(FRAME_COPY.error.title);
    answers["GET /inbox"] = list();
    await press(FRAME_COPY.retry);
    expect(text()).toContain("tin 1");
  });

  it("a list that stops coming is told until it comes, though the conversation beside it answers", async () => {
    await open("/inbox/a");
    answers["GET /inbox"] = 500;
    await pass(15_000);
    await pass(9_000);
    expect(screen.getByRole("alert").textContent).toContain(INBOX_COPY.notFresh.title);
  });

  it("a number of the owner is gone between two lookups: the next press asks for one that is there", async () => {
    answers["GET /inbox"] = list({ owners: [owner("v", { phones: 2 })] });
    answers["POST /find"] = { taskId: "t1" };
    answers["GET /tasks/t1"] = { state: "done", why: "not-found" };
    await open();
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "S2 03.11" } });
    await pass();
    await press(INBOX_COPY.find);
    expect(text()).toContain("sẽ tìm bằng số thứ 2.");
    answers["GET /inbox"] = list({ owners: [owner("v", { phones: 1 })] });
    await pass(15_000);
    await press(INBOX_COPY.find);
    expect(asked("POST", "/find").map((c) => c.body?.["phone"])).toEqual([0, 0]);
  });

  it("a link cut short in the conversation is an old link: said, not waited for", async () => {
    answers["GET /inbox/a?conversation=0000"] = 404;
    await open("/inbox/a?conversation=0000");
    expect(text()).toContain(INBOX_COPY.noSuch);
  });

  it("«Xong» on a conversation the owner has just written in is not done, and says so", async () => {
    answers["PATCH /conversations/t-a"] = 409;
    await open("/inbox/a");
    await press(INBOX_COPY.done);
    expect(asked("PATCH", "/conversations/t-a")[0]?.body).toEqual({ status: "done", seenSeq: 1 });
    expect(screen.getByRole("button", { name: INBOX_COPY.done })).toBeTruthy();
    expect(told).toHaveBeenCalledExactlyOnceWith({ message: INBOX_COPY.wroteMeanwhile });
  });

  it("older messages come with one press", async () => {
    answers["GET /inbox/a"] = talk("a", { entries: [came(5)], more: true });
    answers["GET /inbox/a?conversation=t-a&before=5"] = talk("a", { entries: [came(4)] });
    await open("/inbox/a");
    await press(INBOX_COPY.older);
    expect(screen.getByRole("log").textContent).toMatch(/tin 4.*tin 5/);
    expect(screen.queryByRole("button", { name: INBOX_COPY.older })).toBeNull();
  });
});

it.each(["old-account", "number-changed"] as const)(
  "%s, and the owner has written in the new conversation: the old one says only why it is closed",
  async (closed) => {
    for (const said of await foundElsewhere(closed, true)) expect(text()).toContain(said);
  },
);

// Row ZL-7: the photos of the owner stand as one group, and a card goes with the words, each for whoever keeps a unit here.
describe("photos and cards in a conversation", () => {
  const UNIT = {
    listingId: "00000000-0000-4000-8000-000000000001",
    unitCode: "S1.01-0905",
    status: "Active" as const,
    listPrice: 3_250_000_000,
    lastConfirmedAt: AT,
  };
  const photo = (seq: number): EntryView => ({
    id: `e${seq}`,
    seq,
    kind: "in",
    body: "photo",
    wroteAt: AT,
    photo: { units: [] },
  });
  const said = [came(1), photo(2), photo(3), photo(4), went(5, "delivered"), photo(6)];
  const groups = () => document.querySelectorAll("[data-kind=photos]");
  it("three together and one after an answer: two groups, in their places among the words", async () => {
    answers["GET /inbox/a"] = talk("a", { entries: said, myUnits: [UNIT] });
    await open("/inbox/a");
    expect(groups()).toHaveLength(2);
    expect(within(groups()[0] as HTMLElement).getAllByRole("listitem")).toHaveLength(3);
    const order = [...document.querySelectorAll("[data-kind]")].map((e) =>
      e.getAttribute("data-kind"),
    );
    expect(order).toEqual(["in", "photos", "out", "photos"]);
    expect(screen.getByRole("button", { name: PHOTO_WORDS.addAll(3, UNIT.unitCode) })).toBeTruthy();
    expect(asked("GET", "/photos/e2/small")).toHaveLength(1);
  });
  it("who reads and keeps no unit of this owner: the photos, and no way to add or attach", async () => {
    answers["GET /inbox/a"] = talk("a", { entries: said, myUnits: [] });
    await open("/inbox/a");
    expect(groups()).toHaveLength(2);
    expect(screen.queryByRole("button", { name: /^Thêm / })).toBeNull();
    expect(screen.queryByRole("button", { name: CARD_WORDS.attach })).toBeNull();
  });
  it("a photo from before stays the sentence it was", async () => {
    answers["GET /inbox/a"] = talk("a", {
      entries: [{ id: "old", seq: 1, kind: "in", body: "photo", wroteAt: AT }],
      myUnits: [UNIT],
    });
    await open("/inbox/a");
    expect(groups()).toHaveLength(0);
    expect(text()).toContain("trên điện thoại để xem");
  });
  it("a card is read, shown and sent; in another conversation it is not there, and here it still is", async () => {
    answers["GET /inbox/a"] = talk("a", { myUnits: [UNIT] });
    answers["GET /inbox/b"] = talk("b", { myUnits: [UNIT] });
    const card = { listingId: UNIT.listingId, code: UNIT.unitCode, text: "[Thẻ]", digest: "d" };
    answers[`GET /conversations/t-a/cards/${UNIT.listingId}`] = card;
    await open("/inbox/a");
    await press(CARD_WORDS.attach);
    fireEvent.click(screen.getByRole("menuitem"));
    await pass();
    expect(text()).toContain("[Thẻ]");
    act(() => goTo("/inbox/b"));
    await pass();
    expect(text()).not.toContain("[Thẻ]");
    act(() => goTo("/inbox/a"));
    await pass();
    expect(text()).toContain("[Thẻ]");
    answers["POST /conversations/t-a/messages"] = went(2, "sending", { text: "[Thẻ]" });
    await press(INBOX_COPY.send);
    expect(asked("POST", "/conversations/t-a/messages")[0]!.body).toMatchObject({
      text: "",
      card: { listingId: UNIT.listingId, digest: "d" },
    });
    expect(document.querySelector("[data-slot=card-on-box]")).toBeNull();
  });
  it("«Gửi lại» about a unit that has changed: the words and the card chosen since stay on the box", async () => {
    answers["GET /inbox/a"] = talk("a", {
      entries: [went(1, "unclear", { card: {} })],
      myUnits: [UNIT],
    });
    const card = { listingId: UNIT.listingId, code: UNIT.unitCode, text: "[Thẻ]", digest: "d" };
    answers[`GET /conversations/t-a/cards/${UNIT.listingId}`] = card;
    answers["POST /conversations/t-a/messages"] = conflict("card-moved");
    await open("/inbox/a");
    await press(CARD_WORDS.attach);
    fireEvent.click(screen.getByRole("menuitem"));
    await pass();
    write("đang viết dở");
    await press(INBOX_COPY.resend);
    expect(asked("POST", "/conversations/t-a/messages")).toHaveLength(1);
    expect(screen.getByRole("log").textContent).toContain(CARD_WORDS.stale);
    expect(box().value).toBe("đang viết dở");
    expect(document.querySelector("[data-slot=card-on-box]")?.textContent).toContain("[Thẻ]");
  });
});
