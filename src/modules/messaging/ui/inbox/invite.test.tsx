// @vitest-environment jsdom
// Row ZL-4: inviting an owner from the inbox, one case for every row of the approved table, then what
// must not move while a greeting is written.
import { useSyncExternalStore } from "react";

import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { FRAME_COPY } from "@/components/templates/frame-copy";
import { LABELS } from "@/generated/labels";

import type { ConversationRow, ConversationView, EntryView, InboxView } from "../../conversation";
import type { InCharge } from "../../places";
import type { RelationView } from "../../relation";
import {
  doors,
  GREETING,
  invited,
  NEVER,
  NOW,
  OFFER,
  refusal,
  view,
  type Answer,
  type Answers,
} from "../person/fixture";
import { INBOX_COPY, lookupSentence } from "./copy";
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

const Z = LABELS.LeadSourceSocialZalo.pref;
const OURS = `${Z} của sàn`;
const LOOK = `Tìm trên ${Z}`;
const INVITE = LABELS.SendFriendInvitation.pref;
const SEND = LABELS.SendInvite.pref;
const NONE = `Chưa kết bạn với ${OURS}.`;
const MIDDLE = INBOX_COPY.willWrite;
const ENTER = INBOX_COPY.enter;

const owner = (relation: RelationView | undefined, more = {}): InboxView["owners"][number] => ({
  contactId: "a",
  name: "[Tên] A",
  units: ["S2 03.11"],
  phones: 1,
  version: 1,
  found: relation?.known === "person",
  ...(relation && { relation }),
  ...more,
});
const list = (
  relation: RelationView | undefined,
  more: Partial<InboxView> = {},
  of: object = {},
): InboxView => ({
  channel: { state: "connected" },
  held: false,
  dayHasRoom: true,
  offer: OFFER,
  conversations: [],
  owners: [owner(relation, of)],
  ...more,
});
const KEEPER: InCharge = { userId: "d", name: "[Tên] D", how: "unit" };
const talk = (id: string, entries: EntryView[] = []): ConversationView => ({
  id,
  contactId: "a",
  name: "[Tên] A",
  units: ["S2 03.11"],
  status: "open",
  waiting: entries.length > 0,
  block: entries.length > 0 ? null : "never-wrote",
  entries,
  more: false,
  keptUnits: [],
  recorded: [],
  unkept: [],
  inCharge: [KEEPER],
  assignedTo: null,
  assignment: null,
});
const CAME: EntryView = {
  id: "e1",
  seq: 1,
  kind: "in",
  body: "text",
  text: "Chị bán rồi em ạ",
  wroteAt: NOW,
};
const ROW: ConversationRow = {
  id: "talk-x",
  contactId: "a",
  name: "[Tên] A",
  units: ["S2 03.11"],
  status: "open",
  waiting: true,
  last: CAME,
  lastAt: NOW,
  inCharge: [KEEPER],
};

let answers: Answers;
let door: ReturnType<typeof doors>;
const pass = (ms = 0) => act(() => vi.advanceTimersByTimeAsync(ms));
const goTo = (path: string) => {
  address.path = path;
  for (const changed of address.listeners) changed();
};
beforeEach(() => {
  vi.useFakeTimers({ now: new Date(NOW) });
  told.mockReset();
  address.path = "/inbox";
  answers = {
    "GET /inbox": list(view()),
    "GET /inbox/a": talk("talk-x"),
    "GET /inbox/a?conversation=talk-x": talk("talk-x"),
    "GET /inbox/a?conversation=talk-y": talk("talk-y"),
    "GET /relations/a": { offer: OFFER, relation: view() },
    "POST /invitations": { taskId: "t2" },
    "GET /tasks/t2": { state: "done", now: "asked", at: NOW },
  };
  door = doors(answers);
  vi.stubGlobal("matchMedia", () => ({
    matches: false,
    addEventListener() {},
    removeEventListener() {},
  }));
  vi.spyOn(window.history, "back").mockImplementation(() => goTo("/inbox"));
  vi.spyOn(window.history, "pushState").mockImplementation((_, __, url) => goTo(String(url)));
});
afterEach(() => {
  cleanup();
  sessionStorage.clear();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});
const open = async (path = "/inbox") => {
  address.path = path;
  render(
    <InboxDrafts owner="me">
      <InboxScreen me="d" />
    </InboxDrafts>,
  );
  await pass(20);
};
const search = async () => {
  fireEvent.change(screen.getByRole("searchbox"), { target: { value: "A" } });
  await pass();
};
const rowText = () => screen.getByText("[Tên] A").closest("li")!.textContent;
/** The conversation; what was said in it carries the same name. */
const foot = () => within(screen.getAllByRole("region", { name: /\[Tên\] A/ })[0]!);
const press = async (name: string, inside: Pick<typeof screen, "getByRole"> = screen) => {
  fireEvent.click(inside.getByRole("button", { name }));
  await pass(20);
};
const greeting = () => screen.queryByRole<HTMLTextAreaElement>("textbox", { name: "Lời chào" });
const buttons = (inside = screen as Pick<typeof screen, "queryAllByRole">) =>
  inside.queryAllByRole("button").map((b) => b.textContent);
/** The list is asked again, by itself. */
const again = () => pass(15_000);

describe("in the row of the list", () => {
  it.each<[string, RelationView, string[]]>([
    [NONE, view(), [INVITE]],
    [`Đã là bạn với ${OURS}.`, view({ relation: "friend" }), []],
    [`Người này đã mời kết bạn với ${OURS}.`, view({ relation: "asked-us" }), [INVITE]],
    [`Đã thấy trên ${Z}, chưa rõ đã kết bạn chưa.`, view({ relation: "unknown" }), [INVITE]],
    ["Đã mời kết bạn 24/12 · [Tên] B", invited(), []],
    [
      `Chưa rõ lời mời đã đi chưa. ${LOOK} để biết trước khi mời lại.`,
      invited({ state: "unclear" }),
      [LOOK],
    ],
  ])("%s", async (sentence, relation, has) => {
    answers["GET /inbox"] = list(relation);
    await open();
    await search();
    expect(rowText()).toContain(sentence);
    expect(rowText()).not.toContain(INBOX_COPY.foundSilent);
    expect(buttons(within(screen.getByText("[Tên] A").closest("li")!))).toEqual(has);
  });

  it.each<[string, RelationView, string[]]>([
    ["unclear", invited({ state: "unclear" }), [LOOK]],
    ["past day 30", invited({ held: false }), [LOOK]],
    ["found before", view(), [LOOK, INVITE]],
  ])("another number and someone unknown wrote, %s: never two looks", async (_, relation, has) => {
    answers["GET /inbox"] = list(relation, { held: true }, { phones: 2 });
    await open();
    await search();
    expect(buttons(within(screen.getByText("[Tên] A").closest("li")!))).toEqual(has);
  });

  it.each([
    ["not-found", `Số này không có ${Z}, hoặc người ấy chặn tìm bằng số.`],
    ["attached", "Người này đang gắn với một liên hệ khác của sàn."],
  ] as const)("looked up in another place, %s: said at once", async (known, sentence) => {
    answers["GET /inbox"] = list({ ...NEVER, known });
    await open();
    await search();
    expect(rowText()).toContain(sentence);
    expect(buttons(within(screen.getByText("[Tên] A").closest("li")!))).toEqual([LOOK]);
    expect(door.calls.every((c) => c.method === "GET")).toBe(true);
  });

  // Found by the first number and never spoken with, while someone nobody recognised wrote: the other number is looked up.
  const PLACED = { taskId: "t1" };
  const ENDS: [string, Answer, Answer, string][] = [
    ["not on the network", PLACED, { state: "done", why: "not-found" }, "Số này không có"],
    [
      "tied to another contact",
      PLACED,
      { state: "done", why: "attached" },
      `Người này đang gắn với một liên hệ khác của sàn. Nhờ ${LABELS.TeamLead.pref} gộp hai liên hệ.`,
    ],
    ["refused", PLACED, { state: "not-done", why: "refused" }, `${Z} từ chối lần tìm này.`],
    ["offline", PLACED, { state: "not-done", why: "offline" }, lookupSentence("offline")!],
    ["waited too long", PLACED, { state: "not-done", why: "waited" }, lookupSentence("waited")!],
    ["no answer", PLACED, { state: "unclear" }, `Chưa tìm được: ${Z} không trả lời.`],
    ["our server fails", 500, 500, "Chưa tìm được. Bạn thử lại."],
    ["the day is full", refusal("day-full"), 500, INBOX_COPY.dayFull],
  ];
  describe.each<[string, RelationView | undefined]>([
    ["what is known of them was read", view()],
    ["it could not be read", undefined],
  ])("the other number, %s", (_what, relation) => {
    it.each(ENDS)("%s: said", async (_end, placed, task, sentence) => {
      answers["GET /inbox"] = list(relation, { held: true }, { phones: 2, found: true });
      answers["POST /find"] = placed;
      answers["GET /tasks/t1"] = task;
      await open();
      await search();
      await press(LOOK);
      await pass(3_000);
      expect(door.to("POST /find")).toHaveLength(1);
      expect(rowText(), "the last lookup is hidden").toContain(sentence);
      expect(rowText()).not.toContain(INBOX_COPY.foundSilent);
      if (relation) expect(rowText(), "how they stand is still said").toContain(NONE);
    });
  });

  it.each<[string, RelationView, RelationView]>([
    ["nobody was found", { ...NEVER, known: "not-found" }, NEVER],
    ["somebody was known by their first number", view(), { ...NEVER, known: "number-changed" }],
  ])(
    "%s, then the number changed: what the lookup came to goes with it",
    async (_what, relation, now) => {
      const twice = { phones: 2, found: relation.known === "person" };
      answers["GET /inbox"] = list(relation, { held: true }, twice);
      answers["POST /find"] = PLACED;
      answers["GET /tasks/t1"] = { state: "done", why: "not-found" };
      await open();
      await search();
      await press(LOOK);
      await pass(3_000);
      expect(rowText()).toContain("Số này không có");
      await again();
      expect(rowText(), "it stays while the number does").toContain("Số này không có");
      answers["GET /inbox"] = list(now, { held: true }, { phones: 2 });
      await again();
      expect(rowText(), "the old number's answer").not.toContain("Số này không có");
      expect(buttons(), "the new number can be looked up").toContain(LOOK);
    },
  );

  it("unclear: looking again asks the door of this row, for the owner's first number", async () => {
    answers["GET /inbox"] = list(invited({ state: "unclear" }));
    answers["POST /lookups/contact"] = { taskId: "t1" };
    answers["GET /lookups/t1"] = { state: "found", relation: "none", conversationId: "talk-x" };
    await open();
    await search();
    await press(LOOK);
    expect(door.to("POST /lookups/contact")).toHaveLength(1);
    expect(door.to("POST /find")).toEqual([]);
  });
});

// Row ZL-3 (AC-2): the server lends a relation and the offer to whoever may invite, and to nobody else.
describe("who has the button", () => {
  const SPOKEN = { ...ROW, last: { ...CAME, id: "e2" } };
  it.each<[string, Partial<InboxView>, string[]]>([
    ["whoever keeps the unit", {}, [INVITE]],
    ["a team lead who keeps none of theirs", { owners: [owner(view(), { units: [] })] }, [INVITE]],
    ["the one it was given to", { owners: [owner(undefined)], conversations: [SPOKEN] }, []],
    ["a buyer's agent it was given to", { owners: [], conversations: [SPOKEN] }, []],
    ["the company admin", { owners: [], conversations: [SPOKEN], offer: undefined }, []],
  ])("%s", async (_who, more, has) => {
    answers["GET /inbox"] = list(view(), more);
    await open();
    await search();
    expect(screen.getAllByText("[Tên] A").length, "the person is on the screen").toBeGreaterThan(0);
    expect(buttons().filter((name) => name === INVITE)).toEqual(has);
  });
});

describe("in the conversation", () => {
  // Row ZL-3 writes lines in a conversation that are no message.
  it("nobody spoke yet, and it was given to somebody: the greeting can still be written", async () => {
    const line: EntryView = {
      id: "x1",
      seq: 1,
      kind: "assign",
      author: "[Tên] G",
      to: "[Tên] D",
      at: NOW,
    };
    for (const at of ["", "?conversation=talk-x"])
      answers[`GET /inbox/a${at}`] = {
        ...talk("talk-x", [line]),
        waiting: false,
        block: "never-wrote",
      };
    await open("/inbox/a?conversation=talk-x");
    expect(foot().getByText(NONE)).toBeTruthy();
    await press(INVITE);
    expect(greeting()!.value).toBe(GREETING);
  });

  it("the invitation opens the conversation, and its box is the box of the greeting", async () => {
    await open();
    await search();
    await press(INVITE);
    expect(address.path).toBe("/inbox/a?conversation=talk-x");
    expect(greeting()!.value).toBe(GREETING);
    expect(screen.getAllByRole("textbox"), "two boxes to write in").toHaveLength(1);
    expect(foot().getByText(NONE)).toBeTruthy();
    expect(foot().getByText(MIDDLE)).toBeTruthy();
    expect(document.body.textContent).not.toContain(ENTER);
    fireEvent.change(greeting()!, { target: { value: "Chào chị" } });
    await press(SEND);
    expect(door.to("POST /invitations").map((c) => c.body)).toEqual([
      { requestId: expect.any(String), conversationId: "talk-x", greeting: "Chào chị" },
    ]);
    answers["GET /relations/a"] = { offer: OFFER, relation: invited({ mine: true }) };
    answers["GET /inbox"] = list(invited({ mine: true }));
    await pass(1_000);
    await again();
    expect(greeting()).toBeNull();
    expect(foot().getByText("Đã mời kết bạn 24/12 · [Tên] B")).toBeTruthy();
    expect(told).toHaveBeenCalledOnce();
  });

  it("on its way, then not gone: nothing is written over meanwhile, and the words stay with the reason", async () => {
    answers["GET /tasks/t2"] = { state: "going" };
    await open("/inbox/a");
    await press(INVITE, foot());
    fireEvent.change(greeting()!, { target: { value: "Chào chị" } });
    await press(SEND);
    expect(greeting()).toHaveProperty("readOnly", true);
    expect(
      foot()
        .queryAllByRole("button")
        .filter((b) => !(b as HTMLButtonElement).disabled)
        .map((b) => b.textContent),
    ).not.toContain(SEND);
    answers["GET /tasks/t2"] = { state: "not-done", why: "refused" };
    await pass(2_000);
    expect(foot().getByRole("alert").textContent).toBe(`Chưa đi: ${Z} từ chối lời mời này.`);
    expect(greeting()!.value).toBe("Chào chị");
    expect(greeting()).toHaveProperty("readOnly", false);
    expect(door.to("POST /invitations")).toHaveLength(1);
  });

  it("the connection is lost, then back: a line in place of the button, the words whole", async () => {
    await open("/inbox/a");
    await press(INVITE, foot());
    fireEvent.change(greeting()!, { target: { value: "Chào chị" } });
    for (const [state, line] of [
      ["lost", `Chưa mời được: ${OURS} đang mất kết nối.`],
      ["expired", `Chưa mời được: ${OURS} đã hết phiên.`],
    ] as const) {
      answers["GET /inbox"] = list(view(), { offer: { ...OFFER, state }, channel: { state } });
      await again();
      expect(document.body.textContent).toContain(line);
      expect(screen.queryByRole("button", { name: SEND })).toBeNull();
      expect(greeting()!.value).toBe("Chào chị");
    }
    answers["GET /inbox"] = list(view());
    await again();
    expect(screen.getByRole("button", { name: SEND })).toBeTruthy();
    expect(greeting()!.value).toBe("Chào chị");
  });

  it("a colleague finds the owner's other person meanwhile: the box and the send are still the first one's", async () => {
    await open("/inbox/a");
    await press(INVITE, foot());
    fireEvent.change(greeting()!, { target: { value: "Chào chị X" } });
    answers["GET /inbox"] = list(view({ conversationId: "talk-y", relation: "asked-us" }));
    answers["GET /inbox/a"] = talk("talk-y");
    await again();
    await again();
    // Then the other person writes: the talk is about them, the box is not.
    answers["GET /inbox/a"] = talk("talk-y", [CAME]);
    await again();
    expect(greeting()!.value, "receiver changed while writing").toBe("Chào chị X");
    expect(foot().getByText(NONE), "receiver changed while writing").toBeTruthy();
    await press(SEND);
    expect(door.to("POST /invitations")[0]!.body).toMatchObject({
      conversationId: "talk-x",
      greeting: "Chào chị X",
    });
  });

  it("the owner writes while the greeting is written: their conversation, and the words to copy", async () => {
    await open("/inbox/a?conversation=talk-x");
    await press(INVITE, foot());
    fireEvent.change(greeting()!, { target: { value: "Chào chị" } });
    answers["GET /inbox"] = list(undefined, { conversations: [ROW] });
    answers["GET /inbox/a?conversation=talk-x"] = talk("talk-x", [CAME]);
    await again();
    expect(foot().getByText("Chị bán rồi em ạ")).toBeTruthy();
    expect(screen.queryByRole("button", { name: SEND })).toBeNull();
    expect(screen.getByRole("textbox", { name: INBOX_COPY.message })).toBeTruthy();
    expect(screen.getByDisplayValue("Chào chị")).toHaveProperty("readOnly", true);
    expect(door.to("POST /invitations")).toEqual([]);
  });

  it("the owner writes while the greeting is as it opened: nobody's words, nothing to copy", async () => {
    await open("/inbox/a?conversation=talk-x");
    await press(INVITE, foot());
    answers["GET /inbox"] = list(undefined, { conversations: [ROW] });
    answers["GET /inbox/a?conversation=talk-x"] = talk("talk-x", [CAME]);
    await again();
    expect(greeting()).toBeNull();
  });

  it.each(["", "Chào chị"])(
    "the answer of the invitation was lost, then the owner writes: nobody is told that «%s» did not go",
    async (own) => {
      await open("/inbox/a?conversation=talk-x");
      await press(INVITE, foot());
      if (own) fireEvent.change(greeting()!, { target: { value: own } });
      answers["POST /invitations"] = 500;
      await press(SEND, foot());
      answers["GET /inbox"] = list(undefined, { conversations: [ROW] });
      answers["GET /inbox/a?conversation=talk-x"] = talk("talk-x", [CAME]);
      await again();
      expect(greeting()?.value).toBe(own || GREETING);
      const shown = document.body.textContent;
      expect(shown, "told that an invitation nobody knows of did not go").not.toContain(
        INBOX_COPY.leftWords,
      );
      expect(shown).toContain(INBOX_COPY.leftUnsure);
    },
  );

  it.each([
    ["signed out", 401],
    ["no longer this person's", 404],
  ])(
    "%s while the greeting is written: the words to copy, and only one's own",
    async (_, status) => {
      for (const own of ["", "Chào chị"]) {
        answers["GET /inbox"] = list(view());
        answers["GET /inbox/a?conversation=talk-x"] = talk("talk-x");
        await open("/inbox/a?conversation=talk-x");
        await press(INVITE, foot());
        if (own) fireEvent.change(greeting()!, { target: { value: own } });
        if (status === 401) answers["GET /inbox"] = status;
        else answers["GET /inbox"] = list(undefined, { owners: [] });
        answers["GET /inbox/a?conversation=talk-x"] = status;
        await again();
        expect(screen.queryByRole("button", { name: SEND })).toBeNull();
        expect(greeting()?.value ?? "", "what is left to copy").toBe(own);
        cleanup();
      }
    },
  );

  it("back to the list: the keyboard is at the owner whose conversation was open", async () => {
    await open();
    await search();
    await press(INVITE);
    await press(FRAME_COPY.confirm.cancel, foot());
    await press(INBOX_COPY.back, foot());
    expect(document.activeElement?.closest("[data-owner]")).toHaveProperty("dataset.owner", "a");
  });

  it("a conversation with messages: nothing of an invitation", async () => {
    answers["GET /inbox"] = list(undefined, { conversations: [ROW] });
    answers["GET /inbox/a"] = talk("talk-x", [CAME]);
    await open("/inbox/a");
    expect(buttons()).not.toContain(INVITE);
    expect(document.body.textContent).not.toContain(NONE);
  });

  it("the sentence of another person of the same owner is never beside this one", async () => {
    answers["GET /inbox"] = list(view({ conversationId: "talk-y" }));
    await open("/inbox/a?conversation=talk-x");
    expect(
      foot().queryByRole("button", { name: INVITE }),
      "invited from another person's conversation",
    ).toBeNull();
    expect(foot().getByText(INBOX_COPY.foundSilent)).toBeTruthy();
  });
});
