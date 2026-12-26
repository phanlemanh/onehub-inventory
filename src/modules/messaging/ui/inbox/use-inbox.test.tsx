// @vitest-environment jsdom
// Row ZL-2: how the inbox stays up to date, and what a press becomes when the network is slow, broken or asks again.
import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { ConversationView, EntryView, InboxView } from "../../conversation";
import { InboxDrafts, useDraft } from "./drafts";
import { useInbox, type Lookup, type LookupReason } from "./use-inbox";

const entry = (seq: number, text = `tin ${seq}`): EntryView => ({
  id: `e${seq}`,
  seq,
  kind: "in",
  body: "text",
  text,
  wroteAt: "2026-12-24T02:00:00.000Z",
});
const listed = (contactId: string): InboxView["conversations"][number] => ({
  id: `talk-${contactId}`,
  contactId,
  name: `[Tên] ${contactId}`,
  units: [],
  status: "open",
  waiting: true,
  last: entry(1),
  lastAt: "2026-12-24T02:00:00.000Z",
  inCharge: [],
});
const LIST: InboxView = {
  channel: { state: "connected" },
  held: false,
  dayHasRoom: true,
  conversations: [listed("a"), listed("b")],
  owners: [],
};
const talk = (contactId: string, entries: EntryView[], more = false): ConversationView => ({
  id: `talk-${contactId}`,
  contactId,
  name: `[Tên] ${contactId}`,
  units: [],
  status: "open",
  waiting: true,
  block: null,
  entries,
  more,
  keptUnits: [],
  recorded: [],
  unkept: [],
  inCharge: [],
  assignedTo: null,
  assignment: null,
});

type Call = {
  method: string;
  path: string;
  body: Record<string, unknown> | undefined;
  owner: string | null;
};
let calls: Call[];
/** What the doors answer now: a value, a status, a broken network, or an answer that comes later. */
type Answer = object | number | "broken" | Promise<object>;
let answers: Record<string, Answer | (() => Answer)>;
let hidden: boolean;

const API = "/api/v1/messaging";
/** The conversation that is open is asked for by its id; which one that was matters only where the path says so. */
const plain = (path: string) => path.replace(/\?conversation=[^&]*$/, "");
const asked = (path: string, method = "GET") =>
  calls.filter(
    (c) => (path.includes("?") ? c.path : plain(c.path)) === API + path && c.method === method,
  );

beforeEach(() => {
  vi.useFakeTimers();
  calls = [];
  hidden = false;
  answers = {
    "GET /inbox": LIST,
    "GET /inbox/a": talk("a", [entry(1)]),
    "GET /inbox/b": talk("b", [entry(9)]),
  };
  vi.spyOn(document, "visibilityState", "get").mockImplementation(() =>
    hidden ? "hidden" : "visible",
  );
  vi.stubGlobal("fetch", async (path: string, init: RequestInit = {}) => {
    const method = init.method ?? "GET";
    const owner = new Headers(init.headers).get("x-tab-owner");
    calls.push({
      method,
      path,
      body: init.body ? JSON.parse(String(init.body)) : undefined,
      owner,
    });
    const door = `${method} ${path.slice(API.length)}`;
    const known = answers[door] ?? answers[plain(door)] ?? 404;
    const answer = await (typeof known === "function" ? known() : known);
    if (answer === "broken") throw new TypeError("Failed to fetch");
    if (typeof answer !== "number") {
      const { status = 200, ...body } = answer as { status?: unknown };
      return typeof status === "number" ? Response.json(body, { status }) : Response.json(answer);
    }
    return Response.json({ error: "x" }, { status: answer });
  });
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const pass = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms));
async function open(contact: string | null = "a", conversation: string | null = null) {
  const hook = renderHook(
    ({ c, v }) => {
      const [draft, write] = useDraft(`talk-${c}`, "reply");
      return {
        ...useInbox(c, v),
        draft,
        typing: () => write((now) => `${now}.`),
        empty: () => write(""),
      };
    },
    {
      initialProps: { c: contact, v: conversation },
      wrapper: ({ children }) => <InboxDrafts owner="me">{children}</InboxDrafts>,
    },
  );
  await pass(0);
  return {
    get now() {
      return hook.result.current;
    },
    move: async (c: string | null) => {
      hook.rerender({ c, v: null });
      await pass(0);
    },
    unmount: hook.unmount,
  };
}
const show = async (visible: boolean) => {
  hidden = !visible;
  act(() => void document.dispatchEvent(new Event("visibilitychange")));
  await pass(0);
};
const texts = (view: ConversationView | null) =>
  view?.entries.map((e) => ("text" in e ? e.text : e.kind));

describe("asking", () => {
  it("asks the open conversation every 3 seconds and the list every 15", async () => {
    await open("a");
    expect([asked("/inbox/a").length, asked("/inbox").length]).toEqual([1, 1]);
    await pass(2_999);
    expect(asked("/inbox/a")).toHaveLength(1);
    await pass(1);
    expect(asked("/inbox/a")).toHaveLength(2);
    expect(asked("/inbox")).toHaveLength(1);
    await pass(12_000);
    expect(asked("/inbox")).toHaveLength(2);
  });

  it("with the list alone it asks every 15 seconds and never for a conversation", async () => {
    await open(null);
    await pass(30_000);
    expect(asked("/inbox")).toHaveLength(3);
    expect(calls).toHaveLength(3);
  });

  it("not while the tab is hidden, at once when it shows again, and never after the page is left", async () => {
    const screen = await open("a");
    await show(false);
    await pass(60_000);
    expect(calls).toHaveLength(2);
    await show(true);
    expect([asked("/inbox/a").length, asked("/inbox").length]).toEqual([2, 2]);
    screen.unmount();
    await pass(60_000);
    expect(calls).toHaveLength(4);
  });

  it("a slow answer is waited for, not asked again beside itself", async () => {
    answers["GET /inbox/a"] = () => new Promise<object>(() => {});
    await open("a");
    await pass(9_000);
    expect(asked("/inbox/a")).toHaveLength(1);
  });

  it("a message that came into the open conversation shows in the list without waiting", async () => {
    const screen = await open("a");
    answers["GET /inbox/a"] = talk("a", [entry(1), entry(2)]);
    await pass(3_000);
    expect(asked("/inbox")).toHaveLength(2);
    expect(texts(screen.now.conversation)).toEqual(["tin 1", "tin 2"]);
  });

  it("an older answer that comes late never replaces a newer one", async () => {
    let late!: (view: object) => void;
    const screen = await open("a");
    answers["GET /inbox/a"] = () => new Promise<object>((done) => (late = done));
    await pass(3_000);
    const first = late;
    answers["GET /inbox/a"] = talk("a", [entry(1), entry(2)]);
    answers["PATCH /conversations/talk-a"] = { status: "open" };
    await act(async () => void (await screen.now.reopen()));
    expect(texts(screen.now.conversation)).toEqual(["tin 1", "tin 2"]);
    first(talk("a", [entry(1)]));
    await pass(0);
    expect(texts(screen.now.conversation)).toEqual(["tin 1", "tin 2"]);
  });

  it("another contact shows nothing of the one before, not even for a moment", async () => {
    const screen = await open("a");
    answers["GET /inbox/b"] = () => new Promise<object>(() => {});
    await screen.move("b");
    expect(screen.now.conversation).toBeNull();
  });

  it("opening a conversation while the list is on its way does not lose the list", async () => {
    let list!: (view: object) => void;
    answers["GET /inbox"] = () => new Promise<object>((done) => (list = done));
    const screen = await open(null);
    await screen.move("a");
    list(LIST);
    await pass(0);
    expect(screen.now.inbox).toEqual(LIST);
  });

  it("asks for the conversation that was named", async () => {
    answers["GET /inbox/a?conversation=talk-2"] = { ...talk("a", []), id: "talk-2" };
    const screen = await open("a", "talk-2");
    expect(screen.now.conversation?.id).toBe("talk-2");
  });

  it("the open conversation stays when someone else's becomes the newest of this contact", async () => {
    const screen = await open("a");
    // Two contacts merged by mistake: another person of the chat app now stands under this contact, and writes.
    answers["GET /inbox/a"] = { ...talk("a", [entry(7, "người khác")]), id: "talk-x" };
    answers["GET /inbox/a?conversation=talk-a"] = talk("a", [entry(1), entry(2)]);
    answers["POST /conversations/talk-a/messages"] = OUT;
    await pass(3_000);
    expect(screen.now.conversation?.id).toBe("talk-a");
    await act(async () => void (await screen.now.send("Còn anh nhé")));
    expect(ids()).toHaveLength(1);
    expect(asked("/conversations/talk-x/messages", "POST")).toHaveLength(0);
    // Gone for a moment, as when the unit changes hands: nobody else's takes its place either.
    answers["GET /inbox/a?conversation=talk-a"] = 404;
    await pass(6_000);
    expect(screen.now.conversation).toBeNull();
    expect(screen.now.gone).toBe(true);
  });

  it("two first answers on their way: the later one, about someone else, does not take the place of the first", async () => {
    const come: ((view: object) => void)[] = [];
    answers["GET /inbox/a"] = () => new Promise<object>((done) => come.push(done));
    const screen = await open("a");
    await show(false);
    await show(true);
    expect(come).toHaveLength(2);
    come[0]!(talk("a", [entry(1)]));
    await pass(0);
    expect(screen.now.conversation?.id).toBe("talk-a");
    come[1]!({ ...talk("a", [entry(7, "người khác")]), id: "talk-x" });
    await pass(0);
    expect(screen.now.conversation?.id).toBe("talk-a");
    // It goes on asking, by the id of the one that is open.
    answers["GET /inbox/a"] = talk("a", [entry(1), entry(2)]);
    await pass(3_000);
    expect(texts(screen.now.conversation)).toEqual(["tin 1", "tin 2"]);
  });

  it("the open conversation went to the contact that was kept in a merge: it stays, and says whose it is now", async () => {
    const screen = await open("a");
    answers["GET /inbox/a?conversation=talk-a"] = {
      ...talk("kept", [entry(1), entry(2)]),
      id: "talk-a",
    };
    await pass(3_000);
    expect(texts(screen.now.conversation)).toEqual(["tin 1", "tin 2"]);
    expect(screen.now.conversation?.contactId).toBe("kept");
    expect(screen.now.gone).toBe(false);
  });

  it("older messages stay when the newest page is read again", async () => {
    answers["GET /inbox/a"] = talk("a", [entry(5), entry(6)], true);
    answers["GET /inbox/a?conversation=talk-a&before=5"] = talk("a", [entry(3), entry(4)]);
    const screen = await open("a");
    await act(() => screen.now.older());
    expect(texts(screen.now.conversation)).toEqual(["tin 3", "tin 4", "tin 5", "tin 6"]);
    expect(screen.now.conversation?.more).toBe(false);
    answers["GET /inbox/a"] = talk("a", [entry(6), entry(7)], true);
    await pass(3_000);
    expect(texts(screen.now.conversation)).toEqual(["tin 3", "tin 4", "tin 5", "tin 6", "tin 7"]);
    expect(screen.now.conversation?.more).toBe(false);
  });
});

describe("what goes wrong", () => {
  it.each([
    [500, "error"],
    ["broken", "offline"],
  ] as const)(
    "%s keeps everything on screen and says %s, until an answer comes",
    async (bad, problem) => {
      const screen = await open("a");
      const good = { ...answers };
      answers["GET /inbox"] = bad;
      answers["GET /inbox/a"] = bad;
      await pass(15_000);
      expect(screen.now.problem).toBe(problem);
      expect(texts(screen.now.conversation)).toEqual(["tin 1"]);
      expect(screen.now.inbox).toEqual(LIST);
      answers = good;
      await pass(15_000);
      expect(screen.now.problem).toBeNull();
    },
  );

  it("the list fails from the start and the conversation answers: the failure stays told until the list answers", async () => {
    answers["GET /inbox"] = 500;
    const screen = await open("a");
    for (const ms of [0, 3_000, 9_000]) {
      await pass(ms);
      expect([screen.now.inbox, screen.now.problem]).toEqual([null, "error"]);
    }
    answers["GET /inbox"] = LIST;
    await pass(15_000);
    expect([screen.now.inbox, screen.now.problem]).toEqual([LIST, null]);
  });

  it("the conversation fails and the list answers: the failure stays told, until it answers or another place is open", async () => {
    const screen = await open("a");
    answers["GET /inbox/a"] = 500;
    await pass(3_000);
    expect(screen.now.problem).toBe("error");
    await act(async () => void (await screen.now.refresh()));
    expect(screen.now.problem).toBe("error");
    await screen.move(null);
    expect(screen.now.problem).toBeNull();
  });

  it("the two fail in two ways: the one that asks most of the person is told", async () => {
    const screen = await open("a");
    answers["GET /inbox"] = 401;
    answers["GET /inbox/a"] = 500;
    await pass(15_000);
    expect(screen.now.problem).toBe("signed-out");
  });

  // 401 is also what a person gets who was locked out of the company; 403, one who is no list agent any more.
  it.each([
    [401, "signed-out", 500],
    [401, "signed-out", "broken"],
    [403, "forbidden", 500],
    [403, "forbidden", "broken"],
  ] as const)("%i, and then %s %s: nothing that was read comes back", async (bad, why, next) => {
    const screen = await open("b");
    await screen.move("a");
    answers["GET /inbox/a"] = bad;
    await pass(3_000);
    expect([screen.now.inbox, screen.now.conversation, screen.now.problem]).toEqual([
      null,
      null,
      why,
    ]);
    answers["GET /inbox/a"] = next;
    answers["GET /inbox"] = next;
    await pass(15_000);
    expect([screen.now.inbox, screen.now.conversation]).toEqual([null, null]);
    // Nor on the way back to another one, before the door answers.
    answers["GET /inbox/b"] = new Promise<object>(() => {});
    await screen.move("b");
    expect(screen.now.conversation).toBeNull();
  });

  it.each([401, 403])("older messages answered with %i: the same", async (bad) => {
    answers["GET /inbox/a"] = talk("a", [entry(5)], true);
    const screen = await open("a");
    answers["GET /inbox/a?conversation=talk-a&before=5"] = bad;
    await act(async () => void (await screen.now.older()));
    expect([screen.now.inbox, screen.now.conversation]).toEqual([null, null]);
  });

  it("401, and the conversation answers before the list does: told until the list is there", async () => {
    const screen = await open("a");
    answers["GET /inbox/a"] = 401;
    await pass(3_000);
    answers["GET /inbox/a"] = talk("a", [entry(1)]);
    await pass(3_000);
    expect(screen.now.problem).toBe("signed-out");
    await pass(9_000);
    expect([screen.now.inbox, screen.now.problem]).toEqual([LIST, null]);
  });

  it("the open conversation stays whole when the list does not have it", async () => {
    answers["GET /inbox/a"] = talk("a", [entry(5)], true);
    answers["GET /inbox"] = { ...LIST, conversations: [listed("b")] };
    const screen = await open("a");
    answers["GET /inbox/a"] = new Promise<object>(() => {});
    await pass(15_000);
    answers["GET /inbox/a?conversation=talk-a&before=5"] = talk("a", [entry(4)]);
    await act(async () => void (await screen.now.older()));
    expect(texts(screen.now.conversation)).toEqual(["tin 4", "tin 5"]);
  });

  // The session is another person's now, or another company's: the door did nothing.
  describe("this tab was drawn for someone else", () => {
    const reload = vi.fn();
    beforeEach(() => {
      reload.mockReset();
      vi.stubGlobal("location", { reload });
    });
    const other = { status: 409, error: "conflict", why: "another-owner" };

    it("every call says for whom the tab was drawn", async () => {
      const screen = await open("a");
      await act(async () => void (await screen.now.send("Còn anh nhé")));
      await act(async () => void (await screen.now.finish()));
      await act(async () => void (await screen.now.find("a", 0)));
      expect(calls.length).toBeGreaterThan(5);
      expect(calls.map((call) => call.owner)).toEqual(calls.map(() => "me"));
    });

    it.each([
      ["the conversation", "GET /inbox/a", 3_000],
      ["the list", "GET /inbox", 15_000],
    ])(
      "%s says so: everything goes, the drafts too, and the page is loaded anew",
      async (_, door, ms) => {
        const screen = await open("a");
        act(() => screen.now.typing());
        expect(screen.now.draft).toBe(".");
        answers[door] = other;
        await pass(ms);
        const { inbox, conversation, problem, draft } = screen.now;
        expect({ inbox, conversation, problem, draft }).toEqual({
          inbox: null,
          conversation: null,
          problem: null,
          draft: "",
        });
        expect(reload).toHaveBeenCalledOnce();
        const before = calls.length;
        await pass(60_000);
        expect(calls).toHaveLength(before);
      },
    );

    it("«Gửi» pressed before the tab asked: refused, not repeated, and the words are gone", async () => {
      const screen = await open("a");
      act(() => screen.now.typing());
      answers[`POST ${SEND}`] = other;
      await act(async () => void (await screen.now.send(".")));
      await pass(10_000);
      expect(asked(SEND, "POST")).toHaveLength(1);
      expect([screen.now.conversation, screen.now.draft]).toEqual([null, ""]);
      expect(reload).toHaveBeenCalledOnce();
    });
  });

  it.each([
    ["the conversation", "a", "GET /inbox/a", 3_000],
    ["the list alone", null, "GET /inbox", 15_000],
  ])("401 of %s: nothing that was read stays, until an answer comes", async (_, at, door, ms) => {
    const screen = await open("b");
    await screen.move(at);
    const good = { ...answers };
    answers[door] = 401;
    await pass(ms);
    const { inbox, conversation, problem, gone } = screen.now;
    expect({ inbox, conversation, problem, gone }).toEqual({
      inbox: null,
      conversation: null,
      problem: "signed-out",
      gone: false,
    });
    // Not even the one that was open before it.
    answers = Object.fromEntries(Object.keys(good).map((one) => [one, 401]));
    await screen.move("b");
    expect(screen.now.conversation).toBeNull();
    answers = good;
    await pass(15_000);
    expect(screen.now.problem).toBeNull();
    expect(screen.now.inbox).toEqual(LIST);
    expect(texts(screen.now.conversation)).toEqual(["tin 9"]);
  });

  it("401, then an answer that was on its way before it: that one is not shown", async () => {
    const screen = await open("a");
    let late!: (list: object) => void;
    answers["GET /inbox"] = new Promise<object>((done) => (late = done));
    answers["GET /inbox/a"] = 401;
    await pass(15_000);
    late(LIST);
    await pass(0);
    expect([screen.now.inbox, screen.now.problem]).toEqual([null, "signed-out"]);
  });

  it("a conversation the list no longer has is not shown again on the way back to it", async () => {
    const screen = await open("b");
    await screen.move("a");
    answers["GET /inbox"] = { ...LIST, conversations: [listed("a")] };
    await pass(15_000);
    answers["GET /inbox/b"] = new Promise<object>(() => {});
    await screen.move("b");
    expect(screen.now.conversation).toBeNull();
    await screen.move("a");
    expect(texts(screen.now.conversation)).toEqual(["tin 1"]);
  });

  it("404 asks for the list at once, and once: its row goes with the conversation", async () => {
    const screen = await open("a");
    answers["GET /inbox/a"] = 404;
    const before = asked("/inbox").length;
    await pass(3_000);
    expect(asked("/inbox")).toHaveLength(before + 1);
    await pass(6_000);
    expect(asked("/inbox")).toHaveLength(before + 1);
    expect(screen.now.gone).toBe(true);
  });

  it("404 while the list cannot be read: the row and the owner are gone all the same, the others stay", async () => {
    const owner = (contactId: string) => ({
      contactId,
      name: `[Tên] ${contactId}`,
      units: [],
      phones: 2,
      found: true,
    });
    answers["GET /inbox"] = { ...LIST, owners: [owner("a"), owner("b")] };
    const screen = await open("a");
    answers["GET /inbox"] = "broken";
    answers["GET /inbox/a"] = 404;
    await pass(3_000);
    const { conversations, owners } = screen.now.inbox!;
    expect(conversations.map((c) => c.contactId)).toEqual(["b"]);
    expect(owners.map((o) => o.contactId)).toEqual(["b"]);
  });

  it("404 while a list asked for before it is on its way: that one does not bring the row back", async () => {
    let late!: (list: object) => void;
    const screen = await open("a");
    answers["GET /inbox"] = new Promise<object>((done) => (late = done));
    await pass(15_000);
    answers["GET /inbox"] = new Promise<object>(() => {});
    answers["GET /inbox/a"] = 404;
    await pass(3_000);
    await act(async () => late(LIST));
    expect(screen.now.inbox!.conversations.map((c) => c.contactId)).toEqual(["b"]);
  });

  it("404 to the first question about a row that was opened: the row goes too", async () => {
    answers["GET /inbox/a"] = 404;
    let n = 0;
    answers["GET /inbox"] = () => ((n += 1) === 1 ? LIST : "broken");
    const screen = await open("a", "talk-a");
    await pass(3_000);
    expect(screen.now.inbox!.conversations.map((c) => c.contactId)).toEqual(["b"]);
  });

  it("404 clears the name, the entries and the units, and says it was there before", async () => {
    const screen = await open("a");
    expect(screen.now.gone).toBe(false);
    answers["GET /inbox/a"] = 404;
    await pass(3_000);
    expect(screen.now.conversation).toBeNull();
    expect(screen.now.gone).toBe(true);
    expect(screen.now.missing).toBe(true);
  });

  it("404 forgets what was read of the others too: maybe they are gone with it", async () => {
    const screen = await open("b");
    await screen.move("a");
    answers["GET /inbox/a"] = 404;
    answers["GET /inbox"] = new Promise<object>(() => {});
    await pass(3_000);
    answers["GET /inbox/b"] = new Promise<object>(() => {});
    await screen.move("b");
    expect(screen.now.conversation).toBeNull();
  });

  it("404 from the start is a conversation that was never there", async () => {
    const screen = await open("z");
    expect([screen.now.gone, screen.now.missing]).toEqual([false, true]);
  });
});

const OUT: Extract<EntryView, { kind: "out" }> = {
  id: "e2",
  seq: 2,
  kind: "out",
  text: "Còn anh nhé",
  author: "[Tên]",
  at: "2026-12-24T02:01:00.000Z",
  delivery: "sending",
};
const SEND = "/conversations/talk-a/messages";
const ids = (path = SEND) => asked(path, "POST").map((c) => c.body!.requestId);

describe("sending", () => {
  it("one press is one request, shown at once", async () => {
    answers[`POST ${SEND}`] = OUT;
    const screen = await open("a");
    answers["GET /inbox/a"] = () => new Promise<object>(() => {});
    let result: unknown;
    await act(async () => void (result = await screen.now.send("Còn anh nhé")));
    expect(result).toEqual({ ok: true });
    expect(asked(SEND, "POST")).toHaveLength(1);
    expect(asked(SEND, "POST")[0]!.body).toEqual({
      requestId: expect.any(String),
      text: "Còn anh nhé",
    });
    expect(texts(screen.now.conversation)).toContain("Còn anh nhé");
  });

  it("an answer asked for before the press and come after it does not take the message away", async () => {
    let late!: (view: object) => void;
    answers[`POST ${SEND}`] = OUT;
    const screen = await open("a");
    answers["GET /inbox/a"] = () => new Promise<object>((done) => (late = done));
    await pass(3_000);
    const before = late;
    await act(async () => void (await screen.now.send("Còn anh nhé")));
    before(talk("a", [entry(1)]));
    await pass(0);
    expect(texts(screen.now.conversation)).toEqual(["tin 1", "Còn anh nhé"]);
  });

  it("a broken call is made again with the same id", async () => {
    let n = 0;
    answers[`POST ${SEND}`] = () => ((n += 1) === 1 ? "broken" : OUT);
    const screen = await open("a");
    const sent = screen.now.send("Còn anh nhé");
    await pass(2_000);
    expect(await sent).toEqual({ ok: true });
    expect(ids()).toHaveLength(2);
    expect(new Set(ids()).size).toBe(1);
  });

  it.each(["broken", 500] as const)(
    "nobody knows whether it was stored (%s): the next press of the same text keeps the id, the one after it does not",
    async (bad) => {
      answers[`POST ${SEND}`] = bad;
      const screen = await open("a");
      const first = screen.now.send("Còn anh nhé");
      await pass(5_000);
      expect(await first).toEqual({ ok: false, why: bad === "broken" ? "offline" : "error" });
      const before = new Set(ids());
      expect(before.size).toBe(1);
      answers[`POST ${SEND}`] = OUT;
      await act(async () => void (await screen.now.send("Còn anh nhé")));
      expect(before.has(ids().at(-1))).toBe(true);
      await act(async () => void (await screen.now.send("Còn anh nhé")));
      expect(before.has(ids().at(-1))).toBe(false);
    },
  );

  it.each([
    [401, "signed-out-unsure"],
    [403, "error"],
    [404, "error"],
  ])(
    "an answer was lost once and the next one is %i: still nobody knows, in this press and in the one after it",
    async (refused, why) => {
      let n = 0;
      answers[`POST ${SEND}`] = () => ((n += 1) === 1 ? "broken" : refused);
      const screen = await open("a");
      const first = screen.now.send("Còn anh nhé");
      await pass(5_000);
      expect(await first).toEqual({ ok: false, why });
      let second: unknown;
      await act(async () => void (second = await screen.now.send("Còn anh nhé")));
      expect(second).toEqual({ ok: false, why });
      expect(ids().length).toBeGreaterThanOrEqual(3);
      expect(new Set(ids()).size).toBe(1);
    },
  );

  it("an answer was lost once and the next one says why it was not stored: that is known, the next press is new", async () => {
    let n = 0;
    answers[`POST ${SEND}`] = () =>
      (n += 1) === 1 ? "broken" : { status: 409, why: "number-changed" };
    const screen = await open("a");
    const first = screen.now.send("Còn anh nhé");
    await pass(5_000);
    expect(await first).toEqual({ ok: false, why: "number-changed" });
    await act(async () => void (await screen.now.send("Còn anh nhé")));
    expect(new Set(ids()).size).toBe(2);
  });

  it("refused at once, with nothing lost before, is known", async () => {
    answers[`POST ${SEND}`] = 401;
    const screen = await open("a");
    let result: unknown;
    await act(async () => void (result = await screen.now.send("Còn anh nhé")));
    expect(result).toEqual({ ok: false, why: "signed-out" });
  });

  it("other words are another message", async () => {
    answers[`POST ${SEND}`] = 500;
    const screen = await open("a");
    await act(async () => void (await screen.now.send("Còn anh nhé")));
    await act(async () => void (await screen.now.send("Tin thứ hai")));
    expect(new Set(ids()).size).toBe(2);
  });

  it.each([
    ["more was typed and taken away again", "typing", true],
    ["the box was emptied, and they are written anew", "empty", false],
  ] as const)("nobody knows of the words sent, then %s", async (_, change, same) => {
    answers[`POST ${SEND}`] = "broken";
    const screen = await open("a");
    act(() => screen.now.typing());
    const first = screen.now.send("Dạ");
    // Also while the answer is still waited for.
    act(() => screen.now.typing());
    await pass(5_000);
    expect(await first).toEqual({ ok: false, why: "offline" });
    const before = new Set(ids());
    expect(before.size).toBe(1);
    answers[`POST ${SEND}`] = OUT;
    act(() => screen.now[change]());
    await act(async () => void (await screen.now.send("Dạ")));
    expect(before.has(ids().at(-1)), "the same message").toBe(same);
  });

  it("other words sent meanwhile: the first ones are still the same message", async () => {
    answers[`POST ${SEND}`] = "broken";
    const screen = await open("a");
    for (const words of ["một", "hai"]) {
      const sent = screen.now.send(words);
      await pass(5_000);
      await sent;
    }
    const [first] = ids();
    answers[`POST ${SEND}`] = OUT;
    await act(async () => void (await screen.now.send("một")));
    expect(ids().at(-1)).toBe(first);
  });

  it("«Gửi lại» never takes the id of the message it stands for, and keeps its own while nobody knows", async () => {
    answers[`POST ${SEND}`] = 500;
    const screen = await open("a");
    await act(async () => void (await screen.now.send("Dạ")));
    await act(async () => void (await screen.now.resend("e7", "Dạ")));
    await act(async () => void (await screen.now.resend("e7", "Dạ")));
    const [sent, again, retried] = ids();
    expect(again).not.toBe(sent);
    expect(retried).toBe(again);
  });

  it("a refusal says why and is not repeated", async () => {
    answers[`POST ${SEND}`] = { status: 409, why: "number-changed" };
    const screen = await open("a");
    let result: unknown;
    await act(async () => void (result = await screen.now.send("a")));
    expect(result).toEqual({ ok: false, why: "number-changed" });
    expect(ids()).toHaveLength(1);
  });

  it("the answer lands in the conversation it was sent from after the person moved on", async () => {
    let done!: (view: object) => void;
    answers[`POST ${SEND}`] = () => new Promise<object>((resolve) => (done = resolve));
    const screen = await open("a");
    const sent = screen.now.send("Còn anh nhé");
    await screen.move("b");
    done(OUT);
    await act(async () => void (await sent));
    expect(texts(screen.now.conversation)).toEqual(["tin 9"]);
    answers["GET /inbox/a"] = () => new Promise<object>(() => {});
    await screen.move("a");
    expect(texts(screen.now.conversation)).toEqual(["tin 1", "Còn anh nhé"]);
  });

  it("a note goes to the door of notes", async () => {
    answers["POST /conversations/talk-a/notes"] = { ...OUT, kind: "note" };
    const screen = await open("a");
    await act(async () => void (await screen.now.saveNote("gọi lại")));
    expect(asked("/conversations/talk-a/notes", "POST")).toHaveLength(1);
    expect(asked(SEND, "POST")).toHaveLength(0);
  });
});

describe("done", () => {
  const PATCH = "/conversations/talk-a";
  it("sends the last place on screen", async () => {
    answers["GET /inbox/a"] = talk("a", [entry(1), entry(4)]);
    answers[`PATCH ${PATCH}`] = { status: 200 };
    const screen = await open("a");
    await act(async () => void (await screen.now.finish()));
    expect(asked(PATCH, "PATCH")[0]!.body).toEqual({ status: "done", seenSeq: 4 });
  });

  // The owner's message has place 2 and is not on screen yet; what the person wrote after it has place 3.
  it.each([
    ["an answer", "messages", "out"],
    ["a note", "notes", "note"],
  ] as const)(
    "%s of one's own says nothing about a message that came before it",
    async (_, at, kind) => {
      const mine = { ...OUT, id: "mine", seq: 3, kind };
      answers[`POST /conversations/talk-a/${at}`] = mine;
      answers[`PATCH ${PATCH}`] = 409;
      const screen = await open("a");
      answers["GET /inbox/a"] = () => new Promise<object>(() => {});
      await act(async () => {
        await (kind === "note" ? screen.now.saveNote(OUT.text) : screen.now.send(OUT.text));
      });
      expect(texts(screen.now.conversation)).toEqual(["tin 1", "Còn anh nhé"]);
      void screen.now.finish();
      await pass(0);
      const seen = asked(PATCH, "PATCH")[0]!.body!["seenSeq"];
      expect(seen, "done over a message nobody saw").toBe(1);
    },
  );

  it.each([
    ["an answer", "messages", "out"],
    ["a note", "notes", "note"],
  ] as const)("%s of one's own says no more when reading again fails", async (_, at, kind) => {
    answers[`POST /conversations/talk-a/${at}`] = { ...OUT, id: "mine", seq: 3, kind };
    answers[`PATCH ${PATCH}`] = 409;
    const screen = await open("a");
    answers["GET /inbox/a"] = "broken";
    await act(async () => {
      await (kind === "note" ? screen.now.saveNote(OUT.text) : screen.now.send(OUT.text));
    });
    await pass(3_000);
    expect(texts(screen.now.conversation)).toEqual(["tin 1", "Còn anh nhé"]);
    await act(async () => void (await screen.now.finish()));
    const seen = asked(PATCH, "PATCH")[0]!.body!["seenSeq"];
    expect(seen, "done over a message nobody saw").toBe(1);
  });

  it("one's own words count once they are read back with all that came before them", async () => {
    answers[`POST ${SEND}`] = { ...OUT, seq: 3 };
    answers[`PATCH ${PATCH}`] = { status: 200 };
    const screen = await open("a");
    answers["GET /inbox/a"] = talk("a", [entry(1), entry(2), { ...OUT, id: "mine", seq: 3 }]);
    await act(async () => void (await screen.now.send(OUT.text)));
    await pass(0);
    await act(async () => void (await screen.now.finish()));
    expect(asked(PATCH, "PATCH")[0]!.body).toEqual({ status: "done", seenSeq: 3 });
  });

  it("a message that came meanwhile: stays open and shows it", async () => {
    answers[`PATCH ${PATCH}`] = 409;
    const screen = await open("a");
    answers["GET /inbox/a"] = talk("a", [entry(1), entry(2)]);
    let result: unknown;
    await act(async () => void (result = await screen.now.finish()));
    expect(result).toEqual({ ok: false, why: "conflict" });
    expect(screen.now.conversation?.status).toBe("open");
    expect(texts(screen.now.conversation)).toEqual(["tin 1", "tin 2"]);
  });
});

describe("looking an owner up", () => {
  const find = async (screen: { now: ReturnType<typeof useInbox> }, ms = 3_000) => {
    const result = screen.now.find("a", 1);
    await pass(ms);
    return result;
  };
  // A reason added to the type and not here does not compile. Only a lookup the chat app left without an answer says so.
  const REASONS: Record<LookupReason, Lookup> = {
    refused: "refused",
    offline: "offline",
    waited: "waited",
    "not-allowed": "forbidden",
    "not-found": "not-found",
    attached: "attached",
    held: "held",
    "wrong-account": "error",
    unsupported: "error",
    "number-changed": "error",
  };
  const FOUND_BUT: string[] = ["not-found", "attached", "held"] satisfies LookupReason[];
  it.each<[outcome: { state: string; why?: string }, want: Lookup]>([
    [{ state: "done" }, "found"],
    ...Object.entries(REASONS).map(
      ([why, end]) =>
        [{ state: FOUND_BUT.includes(why) ? "done" : "not-done", why }, end] as [
          { state: string; why: string },
          Lookup,
        ],
    ),
    [{ state: "unclear" }, "unclear"],
    // The answer came and could not be kept.
    [{ state: "unclear", why: "unsupported" }, "error"],
    [{ state: "not-done" }, "error"],
    [{ state: "not-done", why: "a reason of a later version" }, "error"],
  ])("ends with %j: %s", async (outcome, want) => {
    answers["POST /find"] = { taskId: "t1" };
    let n = 0;
    answers["GET /tasks/t1"] = () => ((n += 1) < 3 ? { state: "going" } : outcome);
    expect(await find(await open("a"))).toBe(want);
    expect(asked("/find", "POST")).toHaveLength(1);
    expect(asked("/find", "POST")[0]!.body).toEqual({
      requestId: expect.any(String),
      contactId: "a",
      phone: 1,
    });
  });
  it.each<[answer: Answer, want: Lookup]>([
    [{ found: true }, "found"],
    [{ status: 409, why: "day-full" }, "day-full"],
    [403, "forbidden"],
    [500, "error"],
    // It is the person's own connection that fell, not the brokerage's.
    ["broken", "error"],
  ])("answered %j at once: %s", async (answer, want) => {
    answers["POST /find"] = answer;
    expect(await find(await open("a"), 5_000)).toBe(want);
    expect(calls.filter((c) => c.path.includes("/tasks/"))).toEqual([]);
  });
  it.each([
    [401, "signed-out"],
    [403, "error"],
    [404, "error"],
    [500, "error"],
    ["broken", "error"],
  ] as const)("the door answers %j instead of how it ended: %s", async (answer, want) => {
    answers["POST /find"] = { taskId: "t1" };
    answers["GET /tasks/t1"] = answer;
    expect(await find(await open("a"), 100_000)).toBe(want);
  });
  // Row ZL-3: the number a conversation still has to be checked by. The same table says how it ended.
  it.each(Object.entries(REASONS))("of a conversation, ends with %s: %s", async (why, want) => {
    answers["POST /find"] = { taskId: "t1" };
    answers["GET /tasks/t1"] = { state: FOUND_BUT.includes(why) ? "done" : "not-done", why };
    const screen = await open("a");
    const result = screen.now.findHere("talk-a");
    await pass(3_000);
    expect(await result, "a lookup of a conversation ends in other words").toBe(want);
    expect(asked("/find", "POST")[0]!.body).toEqual({
      requestId: expect.any(String),
      conversationId: "talk-a",
    });
  });
  it("of a conversation somebody else checked meanwhile: the conversation is read again", async () => {
    answers["POST /find"] = { status: 409, why: "nothing-to-look-up" };
    const screen = await open("a");
    answers["GET /inbox/a"] = talk("a", [entry(1), entry(2)]);
    let end: unknown;
    await act(async () => void (end = await screen.now.findHere("talk-a")));
    await pass(0);
    expect(end).toBe("found");
    expect(texts(screen.now.conversation)).toEqual(["tin 1", "tin 2"]);
  });
  /** The two doors say nothing yet. */
  const UNHEARD = {
    "GET /inbox": new Promise<object>(() => {}),
    "GET /inbox/a": new Promise<object>(() => {}),
  };
  it.each([
    ["the press", 401, { "POST /find": 401, ...UNHEARD }],
    ["the press", 403, { "POST /find": 403, "GET /inbox": 403, "GET /inbox/a": 403 }],
    ["how it ended", 401, { "POST /find": { taskId: "t1" }, "GET /tasks/t1": 401, ...UNHEARD }],
  ])("%s is answered %i: what was read is off the screen at once", async (_, __, doors) => {
    const screen = await open("a");
    Object.assign(answers, doors);
    await find(screen, 100);
    expect([screen.now.inbox, screen.now.conversation]).toEqual([null, null]);
  });
  it("a task that never ends is given up", async () => {
    answers["POST /find"] = { taskId: "t1" };
    answers["GET /tasks/t1"] = { state: "going" };
    expect(await find(await open("a"), 100_000)).toBe("unclear");
  });
});

describe("403 to something done", () => {
  it.each([
    ["looking an owner up", "POST /find", (now: ReturnType<typeof useInbox>) => now.find("a", 1)],
    ["sending", "POST /conversations/talk-a/messages", (now) => now.send("Dạ")],
    ["a note", "POST /conversations/talk-a/notes", (now) => now.saveNote("Dạ")],
  ] as [string, string, (now: ReturnType<typeof useInbox>) => Promise<unknown>][])(
    "%s: it was not done, what was read and written stays, and the doors are asked at once",
    async (_, door, act_) => {
      const screen = await open("a");
      act(() => screen.now.typing());
      answers[door] = 403;
      const before = [asked("/inbox").length, asked("/inbox/a").length];
      await act(async () => void (await act_(screen.now)));
      expect(texts(screen.now.conversation)).toEqual(["tin 1"]);
      expect(screen.now.inbox!.conversations).toHaveLength(2);
      expect(screen.now.draft).toBe(".");
      expect(screen.now.problem).toBeNull();
      expect([asked("/inbox").length, asked("/inbox/a").length]).toEqual(before.map((n) => n + 1));
    },
  );
});
