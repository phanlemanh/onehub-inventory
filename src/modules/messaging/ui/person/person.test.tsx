// @vitest-environment jsdom
// Row ZL-4: the block of an owner and the greeting of an invitation, sentence by sentence as they were approved.
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useLayoutEffect, type ComponentProps, type ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { OWN_PRESS_MS } from "@/components/candidate/own-press";
import { FRAME_COPY } from "@/components/templates/frame-copy";
import { Input } from "@/components/ui/input";
import { LABELS } from "@/generated/labels";
import { PersonSlotsProvider, usePersonSlots, type SlotPerson } from "@/modules/contacts/ui";

import {
  THINGS,
  WHO_MAY,
  type Page,
  type Thing,
} from "../../../../../tests/support/ket-ban-ai-lam-gi";
import type { RelationView, ZaloOffer } from "../../relation";
import { InboxDrafts } from "../inbox/drafts";
import type { LookupReason } from "../inbox/use-inbox";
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
} from "./fixture";
import { ZaloPeople } from "./people";
import { ZaloPerson } from "./person";
import { usePeople } from "./use-people";
import { FRAME_MS, pressesKeepTime } from "../../../../../tests/event-clock";

const notifyResult = vi.hoisted(() => vi.fn());
vi.mock("@/components/templates/notify", () => ({ notifyResult }));

const Z = LABELS.LeadSourceSocialZalo.pref;
const OURS = `${Z} của sàn`;
const LOOK = `Tìm trên ${Z}`;
const INVITE = LABELS.SendFriendInvitation.pref;
const SEND = LABELS.SendInvite.pref;
const CANCEL = "Thôi";
const TODAY = LABELS.Today.pref;
const FROM = `Gửi từ ${OURS}, chủ nhà không thấy tên bạn.`;
const EXPIRED = `${OURS} đã hết phiên. Nhờ ${LABELS.CompanyAdmin.pref} [Tên] Q quét lại mã ở ${LABELS.Settings.pref} › ${OURS}.`;
const HELD = `Số này đã gắn với một người ${Z} khác. Gọi để kiểm.`;
const NOT_OWNER = "Chỉ kết bạn được với chủ nhà của căn bạn giữ.";

let answers: Answers;
let door: ReturnType<typeof doors>;
const pass = (ms = 0) => act(() => vi.advanceTimersByTimeAsync(ms));
/** What a browser does in the frame after a press. */
const frame = () => pass(20);

beforeEach(() => {
  vi.useFakeTimers({ now: new Date(NOW) });
  notifyResult.mockClear();
  answers = {
    "POST /lookups/contact": { taskId: "t1" },
    "POST /lookups/number": { taskId: "t1" },
    "GET /lookups/t1": {
      state: "found",
      relation: "none",
      name: "[Tên] Z",
      conversationId: "talk-x",
    },
    "GET /relations/a": { offer: OFFER, relation: view() },
    "POST /invitations": { taskId: "t2" },
    "GET /tasks/t2": { state: "done", now: "asked", at: NOW },
  };
  door = doors(answers);
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const A: SlotPerson = { contactId: "a", name: "[Tên] A", hasPhone: true };
/** As a record draws it: the button beside the number, the block under it. */
function Slots({ person }: { person: SlotPerson }) {
  const slots = usePersonSlots();
  return (
    <>
      <div data-testid="beside">{slots?.beside(person)}</div>
      {slots?.under(person)}
    </>
  );
}
/** Hands the slots of the page to a test. */
function Lend({ to }: { to: (slots: ReturnType<typeof usePersonSlots>) => void }) {
  const slots = usePersonSlots();
  useLayoutEffect(() => void to(slots));
  return null;
}
function show(
  relation: RelationView | null | undefined,
  offer: Partial<ZaloOffer> = {},
  body: ReactNode = <Slots person={A} />,
) {
  const people: ComponentProps<typeof ZaloPeople>["people"] = {
    offer: { ...OFFER, ...offer },
    relations: relation === null ? null : relation ? { a: relation, b: view() } : {},
  };
  const tree = (inside: ReactNode) => (
    <InboxDrafts owner="me">
      <ZaloPeople people={people}>{inside}</ZaloPeople>
    </InboxDrafts>
  );
  const drawn = render(tree(body));
  return { ...drawn, now: (inside: ReactNode) => drawn.rerender(tree(inside)) };
}
const block = () => document.querySelector('[data-slot="zalo-result"]');
const buttons = () => screen.queryAllByRole("button").map((b) => b.textContent);
const press = async (name: string) => {
  fireEvent.click(screen.getByRole("button", { name }));
  await frame();
};
const box = () => screen.queryByRole<HTMLTextAreaElement>("textbox", { name: "Lời chào" });
const write = (words: string) => fireEvent.change(box()!, { target: { value: words } });
const question = () => screen.queryByRole("alertdialog") ?? screen.queryByRole("dialog");

describe("what the screen gives each of the eight", () => {
  /** What the page of each is given, as tests/db/ket-ban-ai-lam-gi.db.test.ts reads it from the database. */
  const PAGE: Record<Page, ComponentProps<typeof ZaloPeople>["people"]> = {
    theirs: { offer: OFFER, relations: { a: view(), b: view() } },
    "not theirs": { offer: OFFER, relations: { b: view() } },
    nothing: null,
  };
  const has = (name: string) => screen.queryByRole("button", { name }) !== null;
  const text = () => document.body.textContent;
  it.each(Object.entries(WHO_MAY))("%s: six things", async (_, { page, screen: cells }) => {
    let slots: ReturnType<typeof usePersonSlots> = null;
    render(
      <InboxDrafts owner="me">
        <ZaloPeople people={PAGE[page]}>
          <Slots person={A} />
          <Lend to={(lent) => void (slots = lent)} />
        </ZaloPeople>
      </InboxDrafts>,
    );
    const column = slots && usable(slots);
    const may: Record<Thing, boolean> = {
      look: has(LOOK),
      invite: has(INVITE),
      mark: text().includes(`Chưa kết bạn với ${OURS}.`),
      column: column !== null,
      // Somebody of the brokerage found them already: how it stands is known, who it was is not said.
      "a colleague's result": text().includes("[Tên] Z"),
      "own result": false,
    };
    if (may.look) await press(LOOK);
    may["own result"] = text().includes("[Tên] Z");
    expect(THINGS.map((thing) => (may[thing] ? "y" : "-")).join("")).toBe(cells);
  });
  const usable = (slots: NonNullable<ReturnType<typeof usePersonSlots>>) =>
    slots.column?.valueOf("a") ?? null;
  it("the table is whole: eight people, six things, three layers", () => {
    const cells = Object.values(WHO_MAY).flatMap((who) => [who.screen, who.door, who.table]);
    expect(cells.join("")).toHaveLength(144);
  });
});

describe("how things stand", () => {
  it.each<[string, RelationView, string, string[]]>([
    ["nobody looked", NEVER, "", [LOOK]],
    ["found", view(), `Chưa kết bạn với ${OURS}.`, [LOOK, INVITE]],
    ["friends", view({ relation: "friend" }), `Đã là bạn với ${OURS}.`, [LOOK]],
    [
      "they asked us",
      view({ relation: "asked-us" }),
      `Người này đã mời kết bạn với ${OURS}.`,
      [LOOK, INVITE],
    ],
    [
      "asked, says the network",
      view({ relation: "asked" }),
      `${OURS} đã mời, đang chờ trả lời.`,
      [LOOK],
    ],
    [
      "nobody knows how they stand",
      view({ relation: "unknown" }),
      `Đã thấy trên ${Z}, chưa rõ đã kết bạn chưa.`,
      [LOOK, INVITE],
    ],
    ["invited", invited(), "Đã mời kết bạn 24/12 · [Tên] B", [LOOK]],
    [
      "invited long ago",
      invited({ at: "2026-11-20T03:00:00Z", held: false }),
      "Đã mời kết bạn 20/11 · [Tên] B",
      [LOOK],
    ],
    [
      "invited in another year",
      invited({ at: "2025-12-20T03:00:00Z", held: false }),
      "Đã mời kết bạn 20/12/2025 · [Tên] B",
      [LOOK],
    ],
    ["a colleague invites", invited({ state: "going" }), "[Tên] B đang gửi lời mời…", [LOOK]],
    [
      "unclear",
      invited({ state: "unclear" }),
      `Chưa rõ lời mời đã đi chưa. Tìm trên ${Z} để biết trước khi mời lại.`,
      [LOOK],
    ],
    [
      "still unclear",
      invited({ state: "unclear", lookedSince: true }, { relation: "unknown" }),
      `${Z} không cho biết lời mời trước đã đi chưa.`,
      [LOOK, INVITE],
    ],
    [
      "not found",
      { ...NEVER, known: "not-found" },
      `Số này không có ${Z}, hoặc người ấy chặn tìm bằng số.`,
      [LOOK],
    ],
    [
      "another contact's",
      { ...NEVER, known: "attached" },
      `Người này đang gắn với một liên hệ khác của sàn. Nhờ ${LABELS.TeamLead.pref} gộp hai liên hệ.`,
      [LOOK],
    ],
    [
      "the number changed",
      { ...NEVER, known: "number-changed" },
      `Số của chủ nhà đã đổi. Tìm lại trên ${Z} trước khi mời.`,
      [LOOK],
    ],
  ])("%s", async (_, relation, sentence, actions) => {
    show(relation);
    await pass();
    expect(block()!.textContent!.replaceAll(LOOK, "").replaceAll(INVITE, "").trim()).toBe(
      sentence.replaceAll(LOOK, "").trim(),
    );
    // One button to look, wherever it stands; none is dimmed.
    expect(buttons()).toEqual(actions);
    expect(document.querySelector("button[disabled],[aria-disabled=true]")).toBeNull();
    expect(door.calls).toEqual([]);
  });

  it("not an owner of a unit one keeps: a locked line, and nothing to press", () => {
    show(undefined);
    expect(block()!.textContent).toBe(NOT_OWNER);
    expect(buttons()).toEqual([]);
  });
  it("nothing could be read: no word of it", () => {
    show(null);
    expect(block()).toBeNull();
    expect(buttons()).toEqual([]);
  });
  it("no number: nothing to look up", () => {
    show(NEVER, {}, <Slots person={{ ...A, hasPhone: false }} />);
    expect(buttons()).toEqual([]);
    expect(block()!.textContent).toBe("");
  });
  it("not connected: no slot at all", () => {
    render(
      <InboxDrafts owner="me">
        <ZaloPeople people={null}>
          <Slots person={A} />
        </ZaloPeople>
      </InboxDrafts>,
    );
    expect(block()).toBeNull();
    expect(screen.getByTestId("beside").innerHTML).toBe("");
  });

  it("the session is over: one locked line, and what is known stays", () => {
    show(view(), { state: "expired", admins: ["[Tên] Q"] });
    expect(block()!.textContent).toBe(`Chưa kết bạn với ${OURS}.${EXPIRED}`);
    expect(buttons()).toEqual([]);
    cleanup();
    show(view(), { state: "expired" }, <Slots person={{ ...A, later: true }} />);
    expect(block()!.textContent).toBe(`Chưa kết bạn với ${OURS}.`);
  });
  it("the session is over: no button to look or to invite, whatever is known", () => {
    show(NEVER, { state: "expired", admins: ["[Tên] Q"] });
    expect(buttons()).toEqual([]);
    expect(block()!.textContent).toBe(EXPIRED);
    cleanup();
    show(invited({ state: "unclear" }), { state: "expired" });
    expect(buttons()).toEqual([]);
  });
  it("no number any more: no button under what was known of the old one", () => {
    show(invited({ state: "unclear" }), {}, <Slots person={{ ...A, hasPhone: false }} />);
    expect(buttons()).toEqual([]);
  });
  it("no number and the day is full: no word of a lookup nobody could ask for", () => {
    show(view(), { lookRoom: false }, <Slots person={{ ...A, hasPhone: false }} />);
    expect(block()!.textContent).toBe(`Chưa kết bạn với ${OURS}.${INVITE}`);
  });
  it("the day is full: a locked line in place of each button", () => {
    show(view(), { lookRoom: false, inviteRoom: false });
    expect(buttons()).toEqual([]);
    expect(screen.getAllByRole("status").map((s) => s.textContent)).toEqual([
      `${LABELS.Today.pref} sàn đã hết lượt mời kết bạn.`,
      `${LABELS.Today.pref} sàn đã hết lượt tìm trên ${Z}.`,
    ]);
  });
});

describe("an invitation on its way", () => {
  const reads = () => door.to("GET /relations/a").length;
  const DONE = "Đã mời kết bạn 24/12 · [Tên] B";

  it.each<[string, () => unknown]>([
    ["the network is away for a moment", () => "broken"],
    ["the server fails once", () => 500],
  ])("%s: the page goes on reading, and says how it ended", async (_what, broken) => {
    let n = 0;
    answers["GET /relations/a"] = () =>
      ++n === 1 ? broken() : { offer: OFFER, relation: invited() };
    show(invited({ state: "going" }));
    await pass(3_000);
    expect(block()!.textContent).toBe("[Tên] B đang gửi lời mời…");
    await pass(3_000);
    expect(block()!.textContent).toBe(DONE);
  });

  it("ended, or left: nothing is read any more", async () => {
    answers["GET /relations/a"] = { offer: OFFER, relation: invited() };
    show(invited({ state: "going" }));
    await pass(3_000);
    expect(block()!.textContent).toBe(DONE);
    await pass(30_000);
    expect(reads()).toBe(1);
  });

  it("signed out: nothing is read any more", async () => {
    answers["GET /relations/a"] = 401;
    show(invited({ state: "going" }));
    await pass(30_000);
    expect(reads(), "asked on after 401").toBe(1);
  });

  it("left while an answer is awaited: nothing is read after it", async () => {
    let answer = (_: object) => {};
    answers["GET /relations/a"] = () => new Promise<object>((done) => (answer = done));
    const { unmount } = show(invited({ state: "going" }));
    await pass(3_000);
    unmount();
    answer({ offer: OFFER, relation: invited({ state: "going" }) });
    await pass(30_000);
    expect(reads()).toBe(1);
  });
});

describe("looking up", () => {
  it("shows the picture and the name to the one who pressed, then forgets them", async () => {
    const page = show(NEVER);
    let answer = (_: object) => {};
    answers["GET /lookups/t1"] = () => new Promise<object>((done) => (answer = done));
    await press(LOOK);
    expect(block()!.textContent).toBe("Đang tìm…");
    expect(buttons()).toEqual([]);
    answer({ state: "found", relation: "none", name: "[Tên] Z", conversationId: "talk-x" });
    await pass();
    expect(document.querySelector('[data-slot="zalo-person"]')!.textContent).toContain("[Tên] Z");
    page.now(<Slots key="b" person={{ ...A, contactId: "b" }} />);
    await pass();
    page.now(<Slots key="a" person={A} />);
    await pass();
    expect(block()!.textContent).toBe(`Chưa kết bạn với ${OURS}.${INVITE}`);
  });

  it("another person of the same owner was invited", async () => {
    show(NEVER);
    answers["GET /lookups/t1"] = {
      state: "found",
      relation: "none",
      name: "[Tên] Y",
      conversationId: "talk-y",
    };
    answers["GET /relations/a"] = { offer: OFFER, relation: invited() };
    await press(LOOK);
    expect(block()!.textContent).toContain(
      "Đã mời kết bạn 24/12 · [Tên] B, ở số khác của chủ nhà này.",
    );
    expect(buttons()).not.toContain(INVITE);
  });

  it("another person of the same owner was invited, and the server does not say: the same words", async () => {
    show(invited());
    answers["GET /lookups/t1"] = {
      state: "found",
      relation: "none",
      name: "[Tên] Y",
      conversationId: "talk-y",
    };
    answers["GET /relations/a"] = 500;
    await press(LOOK);
    expect(block()!.textContent).toContain(
      "Đã mời kết bạn 24/12 · [Tên] B, ở số khác của chủ nhà này.",
    );
    expect(buttons()).not.toContain(INVITE);
  });

  it("found before, not now: the old line and its button stay under the answer", async () => {
    show(view());
    answers["GET /lookups/t1"] = { state: "ended", why: "not-found" };
    answers["GET /relations/a"] = { offer: OFFER, relation: view({ missed: true }) };
    await press(LOOK);
    expect(block()!.textContent).toBe(
      `Số này không có ${Z}, hoặc người ấy chặn tìm bằng số.Chưa kết bạn với ${OURS}.${INVITE}`,
    );
  });

  // Row ZL-3 (AC-7): never «gộp hai liên hệ» of somebody nobody knows, and looking again would say the same.
  it("somebody unknown who wrote before: to call, and the old line and its button stay", async () => {
    show(view());
    answers["GET /lookups/t1"] = { state: "ended", why: "held" };
    await press(LOOK);
    expect(block()!.textContent).toBe(`${HELD}Chưa kết bạn với ${OURS}.${INVITE}`);
  });

  it("failed: the button to look again stands beside the reason, and nowhere else", async () => {
    show(view());
    answers["GET /lookups/t1"] = { state: "ended", why: "offline" };
    await press(LOOK);
    expect(screen.getByTestId("beside").textContent).toBe("");
    expect(block()!.textContent).toBe(
      `Chưa tìm được: ${OURS} đang mất kết nối.${LOOK}Chưa kết bạn với ${OURS}.${INVITE}`,
    );
    await press(LOOK);
    expect(door.to("POST /lookups/contact")).toHaveLength(2);
  });
  it("failed where looking again is the next step already: still one button", async () => {
    show(invited({ state: "unclear" }));
    answers["GET /relations/a"] = { offer: OFFER, relation: invited({ state: "unclear" }) };
    answers["GET /lookups/t1"] = { state: "ended", why: "offline" };
    await press(LOOK);
    expect(block()!.textContent).toContain("Chưa tìm được:");
    expect(buttons()).toEqual([LOOK]);
  });
  it("failed on the last lookup of the day: the locked line, no button", async () => {
    show(view());
    answers["GET /relations/a"] = { offer: { ...OFFER, lookRoom: false }, relation: view() };
    answers["GET /lookups/t1"] = { state: "ended", why: "refused" };
    await press(LOOK);
    expect(block()!.textContent).toContain("Chưa tìm được:");
    expect(buttons()).toEqual([INVITE]);
  });

  it("the greeting opens inside the card of who was just found, and is not read out letter by letter", async () => {
    show(view());
    await press(LOOK);
    await press(INVITE);
    const card = document.querySelector('[data-slot="zalo-person"]')!;
    expect(card.contains(box())).toBe(true);
    expect(box()!.closest("[aria-live]")!.getAttribute("aria-live")).toBe("off");
    write("Chào anh chị");
    expect(card.contains(box())).toBe(true);
    expect(box()!.value).toBe("Chào anh chị");
  });

  it("where the place has its own face, there is no second one", async () => {
    show(
      view(),
      {},
      <>
        <Slots person={{ ...A, contactId: "b" }} />
        <ZaloPerson contactId="b" name="[Tên] B" photo={false} />
      </>,
    );
    await press(LOOK);
    expect(document.querySelectorAll('[data-slot="zalo-person"]').length).toBeLessThan(2);
  });
});

const WHY: [LookupReason, string, string][] = [
  ["refused", `${Z} từ chối lần tìm này.`, `${Z} từ chối lời mời này.`],
  ["offline", `${OURS} đang mất kết nối.`, `${OURS} đang mất kết nối.`],
  ["waited", "Các việc trước chưa xong.", "Các việc trước chưa xong."],
  [
    "not-allowed",
    "Bạn không còn giữ căn của chủ nhà này.",
    "Bạn không còn giữ căn của chủ nhà này.",
  ],
  [
    "wrong-account",
    `${LABELS.Company.pref} đã đổi số ${Z}.`,
    `${LABELS.Company.pref} đã đổi số ${Z}.`,
  ],
  ["unsupported", `${OURS} chưa làm được việc này.`, `${OURS} chưa làm được việc này.`],
];
describe("who the card is about", () => {
  const PERSON = { state: "found", relation: "none", name: "[Tên] Z" };
  it.each<[string, object, RelationView, boolean]>([
    ["the one the sentence speaks of", { conversationId: "talk-x" }, view(), true],
    ["somebody else, and nobody was invited", { conversationId: "talk-y" }, view(), false],
    [
      "somebody else, while another of the same owner was invited",
      { conversationId: "talk-y" },
      invited(),
      true,
    ],
    [
      "one tied to another contact, as the sentence says",
      { attached: true },
      { ...NEVER, known: "attached" },
      true,
    ],
    [
      "one tied to another contact, under another sentence",
      { attached: true },
      { ...NEVER, known: "number-changed" },
      false,
    ],
    [
      "nobody a conversation is known of, under a sentence about the number",
      {},
      { ...NEVER, known: "number-changed" },
      false,
    ],
  ])("%s", async (_, found, then, drawn) => {
    answers["GET /lookups/t1"] = { ...PERSON, ...found };
    answers["GET /relations/a"] = { offer: OFFER, relation: then };
    show(NEVER);
    await press(LOOK);
    expect(block()!.textContent!.includes("[Tên] Z")).toBe(drawn);
  });
  it.each<[string, RelationView, string]>([
    ["not a friend", view(), `Chưa kết bạn với ${OURS}.`],
    ["a friend", view({ relation: "friend" }), `Đã là bạn với ${OURS}.`],
    ["invited", invited(), "Đã mời kết bạn 24/12"],
    ["invited, past day 30", invited({ held: false }), "Đã mời kết bạn 24/12"],
    ["nobody knows whether it went", invited({ state: "unclear" }), "Chưa rõ lời mời đã đi chưa."],
  ])(
    "one tied to another contact, while the owner's other person is %s: both are said",
    async (_, then, sentence) => {
      answers["GET /lookups/t1"] = { ...PERSON, attached: true };
      answers["GET /relations/a"] = { offer: OFFER, relation: then };
      show(then);
      await press(LOOK);
      expect(block()!.textContent, "the last lookup is hidden").toContain(
        "Người này đang gắn với một liên hệ khác của sàn.",
      );
      expect(block()!.textContent).toContain(sentence);
      expect(block()!.textContent, "a name under the sentence of somebody else").not.toContain(
        "[Tên] Z",
      );
      expect(buttons().filter((name) => name === LOOK).length).toBeLessThan(2);
    },
  );
  it("one tied to another contact, as our own server says too: said once", async () => {
    answers["GET /lookups/t1"] = { ...PERSON, attached: true };
    answers["GET /relations/a"] = { offer: OFFER, relation: { ...NEVER, known: "attached" } };
    show(NEVER);
    await press(LOOK);
    expect(block()!.textContent!.split("đang gắn với một liên hệ khác")).toHaveLength(2);
  });
  it.each([
    ["our own server does not answer either", 500],
    ["the owner is not theirs any more", 403],
  ])("the lookup came to nothing and %s: why is still said", async (_, then) => {
    answers["GET /lookups/t1"] = { state: "ended", why: "refused" };
    answers["GET /relations/a"] = then;
    show(undefined, {}, <Slots person={{ ...A, kept: true }} />);
    await press(LOOK);
    expect(block()!.textContent, "silent").toContain("từ chối");
  });
  it("not found: said once", async () => {
    answers["GET /lookups/t1"] = { state: "ended", why: "not-found" };
    answers["GET /relations/a"] = { offer: OFFER, relation: { ...NEVER, known: "not-found" } };
    show(NEVER);
    await press(LOOK);
    expect(block()!.textContent!.split("hoặc người ấy chặn")).toHaveLength(2);
  });
  it("what the last lookup said gives way to the greeting", async () => {
    answers["GET /lookups/t1"] = { state: "ended", why: "refused" };
    show(view());
    await press(LOOK);
    const said = block()!.textContent;
    expect(said).toContain("từ chối");
    await press(INVITE);
    expect(block()!.textContent).not.toContain("từ chối");
  });
});

describe("where the keyboard goes", () => {
  it("looked up: from the button that is gone to what took its place", async () => {
    answers["GET /lookups/t1"] = { state: "going" };
    show({ ...NEVER, known: "not-found" });
    screen.getByRole("button", { name: LOOK }).focus();
    await press(LOOK);
    expect(document.activeElement).toBe(block());
  });
  it("sent: from the greeting that is gone to what is known now", async () => {
    show(view());
    await press(INVITE);
    screen.getByRole("button", { name: SEND }).focus();
    answers["GET /relations/a"] = { offer: OFFER, relation: invited() };
    await press(SEND);
    expect(box()).toBeNull();
    expect(document.activeElement).toBe(block());
  });
});

describe("why it did not go", () => {
  it("no reason, and the owner is no longer theirs: the box closes, and only that is said", async () => {
    show(view());
    answers["GET /tasks/t2"] = { state: "not-done" };
    await press(INVITE);
    answers["GET /relations/a"] = 403;
    await press(SEND);
    expect(box()).toBeNull();
    expect(block()!.textContent).toBe(NOT_OWNER);
    expect(buttons()).toEqual([]);
  });
  it("refused at the press: the words and the reason stay until the box is left, then only that is said", async () => {
    show(view());
    await press(LOOK);
    expect(block()!.textContent).toContain("[Tên] Z");
    answers["POST /invitations"] = 403;
    await press(INVITE);
    await press(SEND);
    expect(screen.getByRole("alert").textContent).toBe(
      "Chưa đi: Bạn không còn giữ căn của chủ nhà này.",
    );
    expect(box()!.value).toBe(GREETING);
    expect(block()!.textContent, "a name stays after 403").not.toContain("[Tên] Z");
    await press(CANCEL);
    expect(block()!.textContent).toBe(NOT_OWNER);
  });
  it("refused at the press, in the record of the unit: the reason is not read away", async () => {
    show(view(), {}, <Slots person={{ ...A, kept: true }} />);
    await press(INVITE);
    answers["POST /invitations"] = 403;
    answers["GET /relations/a"] = 403;
    await press(SEND);
    await pass(1_000);
    expect(screen.getByRole("alert").textContent).toContain("không còn giữ căn");
    expect(box()!.value).toBe(GREETING);
  });
  it.each(WHY)("%s", async (why, look, invite) => {
    show(view());
    answers["GET /lookups/t1"] = { state: "ended", why };
    await press(LOOK);
    expect(block()!.textContent).toContain(`Chưa tìm được: ${look}`);
    expect(screen.getByRole("button", { name: LOOK }), "no way to look again").toBeTruthy();
    answers["GET /tasks/t2"] = { state: "not-done", why };
    await press(INVITE);
    await press(SEND);
    expect(screen.getByRole("alert").textContent).toBe(`Chưa đi: ${invite}`);
    expect(box()!.value).toBe(GREETING);
    expect(box()!.getAttribute("aria-invalid")).toBe("true");
  });
  // A reason added to the type and not here does not compile. Only a lookup the chat app left without an answer says so.
  const SILENT = `Chưa tìm được: ${Z} không trả lời.`;
  const AGAIN = "Chưa tìm được. Bạn thử lại.";
  const REASONS: Record<LookupReason, true> = {
    refused: true,
    offline: true,
    waited: true,
    "not-allowed": true,
    "wrong-account": true,
    unsupported: true,
    "not-found": true,
    attached: true,
    held: true,
    "number-changed": true,
    forbidden: true,
  };
  it.each(Object.keys(REASONS))("a lookup that ended with %s was answered", async (why) => {
    show(view());
    answers["GET /lookups/t1"] = { state: "ended", why };
    await press(LOOK);
    expect(block()!.textContent).toMatch(
      /Chưa tìm được|Số này không có|Người này đang gắn|Gọi để kiểm|không còn/,
    );
    expect(block()!.textContent, "a known reason called a silence").not.toContain(SILENT);
  });
  it.each<[string, Answer, string]>([
    ["no reason: the answer could not be kept", { state: "ended" }, AGAIN],
    ["a reason of a later version", { state: "ended", why: "tired" }, AGAIN],
    ["a lookup nobody finds any more", { state: "missing" }, AGAIN],
    ["our own server fails", 500, AGAIN],
    ["the person's own connection falls", "broken", AGAIN],
    ["the chat app never answers", { state: "going" }, SILENT],
  ])("%s", async (_what, answer, said) => {
    show(view());
    answers["GET /lookups/t1"] = answer;
    await press(LOOK);
    await pass(100_000);
    expect(block()!.textContent).toContain(said);
    expect(screen.getByRole("button", { name: LOOK })).toBeTruthy();
  });
  it("nobody answered: a lookup failed, an invitation is unclear", async () => {
    show(view());
    answers["GET /lookups/t1"] = { state: "ended", why: "unclear" };
    await press(LOOK);
    expect(block()!.textContent).toContain(`Chưa tìm được: ${Z} không trả lời.`);
    answers["GET /tasks/t2"] = { state: "unclear" };
    answers["GET /relations/a"] = { offer: OFFER, relation: invited({ state: "unclear" }) };
    await press(INVITE);
    await press(SEND);
    expect(block()!.textContent).toContain("Chưa rõ lời mời đã đi chưa.");
    expect(box()).toBeNull();
  });
  it("the number changed meanwhile", async () => {
    show(view());
    answers["GET /tasks/t2"] = { state: "not-done", why: "number-changed" };
    answers["GET /relations/a"] = {
      offer: OFFER,
      relation: { ...NEVER, known: "number-changed" },
    };
    await press(INVITE);
    await press(SEND);
    expect(box()).toBeNull();
    expect(block()!.textContent).toBe(
      `Số của chủ nhà đã đổi. Tìm lại trên ${Z} trước khi mời.${LOOK}`,
    );
  });
});

pressesKeepTime();
/** A mouse or a finger on a button: down, held for `ms`, up, and the click a browser makes of it. */
async function point(on: () => HTMLElement, detail: number, ms = 0) {
  fireEvent.pointerDown(on());
  await pass(ms);
  fireEvent.pointerUp(on());
  fireEvent.click(on(), { detail });
  await pass();
}
/** A key on a button, as a browser makes a press of it: Enter as it goes down, Space as it comes up. */
async function key(on: () => HTMLElement, name: "Enter" | " ", repeat = false) {
  const goes = fireEvent.keyDown(on(), { key: name, repeat });
  if (goes && name === "Enter") fireEvent.click(on(), { detail: 0 });
  if (fireEvent.keyUp(on(), { key: name }) && goes && name === " ")
    fireEvent.click(on(), { detail: 0 });
  await pass();
}

// AC-3: the button that opens the box sends nothing, pressed twice either. The box may open with its send right under the finger, for the record
// scrolls to show all of it: where the button stands decides nothing here, the press that opened the box does.
describe("the second press of the one that opened the box", () => {
  const READ = FRAME_MS + OWN_PRESS_MS;
  const send = () => screen.getByRole("button", { name: SEND });
  const sent = () => door.to("POST /invitations").map((c) => c.body);
  const AS_IT_IS = [expect.objectContaining({ greeting: GREETING })];
  const SECONDS: [string, () => Promise<void>][] = [
    ["a double click", () => point(send, 2)],
    ["a double tap, where each tap counts one", () => point(send, 1)],
    ["a second press held, then let go", () => point(send, 2, OWN_PRESS_MS + 100)],
    ["Enter pressed again", () => key(send, "Enter")],
    ["Enter still held", () => key(send, "Enter", true)],
    ["Space pressed again", () => key(send, " ")],
  ];
  it.each(SECONDS)("%s sends nothing: the box and its words stay", async (_, second) => {
    show(view());
    await point(() => screen.getByRole("button", { name: INVITE }), 1);
    await pass(80);
    await second();
    expect(sent(), "sent by the press that opened the box").toEqual([]);
    expect(box()?.value).toBe(GREETING);
    expect(screen.queryByRole("alert")).toBeNull();
    await pass(READ);
    await point(send, 1);
    expect(sent(), "a press after reading it").toEqual(AS_IT_IS);
  });
  it("just before the time is over it is held back, just after it is not", async () => {
    show(view());
    await point(() => screen.getByRole("button", { name: INVITE }), 1);
    await pass(READ - 20);
    await point(send, 2);
    expect(sent()).toEqual([]);
    await pass(20);
    await point(send, 1);
    expect(sent()).toEqual(AS_IT_IS);
  });
  it("words of one's own are ready at once: the press on send is a new one", async () => {
    show(view());
    await point(() => screen.getByRole("button", { name: INVITE }), 1);
    write("Chào chị");
    await point(send, 1);
    expect(sent(), "a press after writing was held back").toEqual([
      expect.objectContaining({ greeting: "Chào chị" }),
    ]);
  });
  it("«Thôi» is never held back", async () => {
    show(view());
    await point(() => screen.getByRole("button", { name: INVITE }), 1);
    await point(() => screen.getByRole("button", { name: CANCEL }), 1);
    expect(box()).toBeNull();
  });
  it("«Thôi» pressed twice does not drop what was written: the second press is no answer to the question", async () => {
    show(view());
    await press(INVITE);
    write("Chào chị");
    await point(() => screen.getByRole("button", { name: CANCEL }), 1);
    const drop = () => screen.getByRole("button", { name: FRAME_COPY.discard.discard });
    await point(drop, 2);
    expect(box()?.value, "dropped by the press that asked").toBe("Chào chị");
    await pass(READ);
    await point(drop, 1);
    expect(box(), "an answer after reading").toBeNull();
  });
  it("Enter held on the button that opens it writes no line into the greeting", async () => {
    show(view());
    await point(() => screen.getByRole("button", { name: INVITE }), 0);
    expect(fireEvent.keyDown(box()!, { key: "Enter", repeat: true })).toBe(false);
    expect(fireEvent.keyDown(box()!, { key: "Enter" }), "pressed twice").toBe(false);
    await pass(READ);
    expect(fireEvent.keyDown(box()!, { key: "Enter" }), "a line of one's own").toBe(true);
    write("Chào chị\n");
    expect(fireEvent.keyDown(box()!, { key: "Enter", repeat: true }), "and more of them").toBe(
      true,
    );
  });
  it("it did not go and send comes back under the finger: the second press does not send again", async () => {
    answers["GET /tasks/t2"] = { state: "not-done", why: "refused" };
    show(view());
    await press(INVITE);
    await pass(READ);
    await point(send, 1);
    expect(screen.getByRole("alert").textContent).toContain("Chưa đi:");
    await point(send, 2);
    expect(sent()).toHaveLength(1);
    await pass(READ);
    await point(send, 1);
    expect(sent()).toHaveLength(2);
  });
});

describe("the greeting", () => {
  const sent = () => door.to("POST /invitations");

  it("opens with the greeting and the cursor in it; the other buttons are gone", async () => {
    show(view());
    await press(INVITE);
    expect(box()!.value).toBe(GREETING);
    expect(document.activeElement).toBe(box());
    expect(block()!.textContent).toContain(`${GREETING.length}/150`);
    expect(block()!.textContent).toContain(FROM);
    expect(buttons()).toEqual([CANCEL, SEND]);
    // Enter breaks the line, once it is not the Enter that opened the box.
    await pass(OWN_PRESS_MS + FRAME_MS);
    expect(fireEvent.keyDown(box()!, { key: "Enter" })).toBe(true);
    expect(sent(), "sent by Enter").toHaveLength(0);
  });

  it("goes with one press, says so and leaves the mark", async () => {
    show(view());
    await press(INVITE);
    let answer = (_: object) => {};
    answers["GET /tasks/t2"] = () => new Promise<object>((done) => (answer = done));
    answers["GET /relations/a"] = { offer: OFFER, relation: invited({ mine: true }) };
    fireEvent.click(screen.getByRole("button", { name: SEND }));
    fireEvent.click(screen.getByRole("button", { name: "Đang gửi…" }));
    await pass();
    expect(box()!.readOnly).toBe(true);
    fireEvent.keyDown(box()!, { key: "Escape" });
    expect(box()).not.toBeNull();
    expect(question()).toBeNull();
    answer({ state: "done", now: "asked", at: NOW });
    await frame();
    expect(sent().map((c) => c.body)).toEqual([
      { requestId: expect.any(String) as string, conversationId: "talk-x", greeting: GREETING },
    ]);
    expect(block()!.textContent).toBe("Đã mời kết bạn 24/12 · [Tên] B");
    expect(notifyResult.mock.calls).toEqual([
      [{ message: `${LABELS.Sent.pref} lời mời kết bạn tới [Tên] A.` }],
    ]);
  });

  it.each([
    ["  \n ", "Viết lời chào trước khi gửi."],
    ["a".repeat(151), "Lời chào dài quá 150 ký tự."],
  ])("something is wrong with the words: nothing goes", async (words, sentence) => {
    show(view());
    await press(INVITE);
    write(words);
    expect(screen.queryByRole("alert")).toBeNull();
    screen.getByRole("button", { name: SEND }).focus();
    await press(SEND);
    expect(screen.getByRole("alert").textContent).toBe(sentence);
    expect(document.activeElement).toBe(box());
    expect(sent()).toHaveLength(0);
    write("Chào chị");
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("emptied: it stays empty, and does not fill itself again", async () => {
    show(view());
    await press(INVITE);
    write("");
    expect(box()!.value).toBe("");
    await press(SEND);
    expect(screen.getByRole("alert").textContent).toBe("Viết lời chào trước khi gửi.");
  });

  it("the last place of the day is taken meanwhile: a line in place of the button", async () => {
    show(view());
    await press(INVITE);
    write("Chào chị");
    answers["POST /invitations"] = refusal("day-full");
    await press(SEND);
    expect(buttons()).toEqual([CANCEL]);
    expect(block()!.textContent).toContain(`${LABELS.Today.pref} sàn đã hết lượt mời kết bạn.`);
    expect(box()!.value).toBe("Chào chị");
  });

  it("the session with the chat app ends meanwhile: a line in place of the button, the words stay", async () => {
    show(view(), { admins: ["[Tên] Q"] });
    await press(INVITE);
    write("Chào chị");
    answers["POST /invitations"] = refusal("expired");
    await press(SEND);
    expect(block()!.textContent).toContain(EXPIRED);
    expect(buttons()).not.toContain(SEND);
    expect(box()!.value).toBe("Chào chị");
  });
  it("did not go: the reason goes with the first letter, and stands again for the next press", async () => {
    answers["GET /tasks/t2"] = { state: "not-done", why: "refused" };
    show(view());
    await press(INVITE);
    await press(SEND);
    expect(screen.getByRole("alert").textContent).toContain("Chưa đi:");
    write("Chào chị");
    expect(screen.queryByRole("alert")).toBeNull();
    await press(SEND);
    expect(screen.getByRole("alert").textContent).toContain("Chưa đi:");
  });
  it("another person is read behind the same owner: the sentence and the words wait for the box", async () => {
    let slots: ReturnType<typeof usePersonSlots>;
    show(
      view(),
      {},
      <>
        <Lend to={(now) => (slots = now)} />
        <Slots person={A} />
      </>,
    );
    await press(INVITE);
    write("Lời cho X");
    const other = view({ conversationId: "talk-y", relation: "asked-us" });
    act(() => slots!.onList({ offer: OFFER, relations: { a: other } }));
    expect(block()!.textContent, "receiver changed while writing").toContain(
      `Chưa kết bạn với ${OURS}.`,
    );
    expect(box()!.value, "receiver changed while writing").toBe("Lời cho X");
    await press(CANCEL);
    fireEvent.click(screen.getByRole("button", { name: FRAME_COPY.discard.discard }));
    await pass(500);
    expect(block()!.textContent).toContain(`Người này đã mời kết bạn với ${OURS}.`);
  });

  it("each owner keeps their own words, and the send carries the one on the screen", async () => {
    const both = (id: "a" | "b") => <ZaloPerson key={id} contactId={id} name={`[Tên] ${id}`} />;
    const people = {
      offer: OFFER,
      relations: { a: view(), b: view({ conversationId: "talk-b" }) },
    };
    const tree = (id: "a" | "b") => (
      <InboxDrafts owner="me">
        <ZaloPeople people={people}>{both(id)}</ZaloPeople>
      </InboxDrafts>
    );
    const page = render(tree("a"));
    await press(INVITE);
    write("Lời cho A");
    page.rerender(tree("b"));
    expect(box()).toBeNull();
    await press(INVITE);
    expect(box()!.value).toBe(GREETING);
    page.rerender(tree("a"));
    await pass();
    expect(box()!.value).toBe("Lời cho A");
    expect(question()).toBeNull();
    await press(SEND);
    expect(sent().map((c) => c.body)).toMatchObject([
      { conversationId: "talk-x", greeting: "Lời cho A" },
    ]);
  });
});

describe("leaving the greeting", () => {
  const out = vi.fn();
  const leave: [string, () => void][] = [
    [CANCEL, () => fireEvent.click(screen.getByRole("button", { name: CANCEL }))],
    ["Escape", () => fireEvent.keyDown(box()!, { key: "Escape" })],
  ];
  const open = async () => {
    out.mockClear();
    show(
      view(),
      {},
      <div onKeyDown={(e) => e.key === "Escape" && out()}>
        <Slots person={A} />
      </div>,
    );
    await press(INVITE);
  };

  it.each(leave)("%s with the words it opened with asks nothing", async (_, go) => {
    await open();
    write("khác");
    write(GREETING);
    go();
    await frame();
    expect(question()).toBeNull();
    expect(box()).toBeNull();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: INVITE }));
    // The record around it hears nothing.
    expect(out).not.toHaveBeenCalled();
  });

  it.each(leave)("%s with other words asks once", async (_, go) => {
    await open();
    write("Chào chị");
    go();
    await frame();
    expect(question()).not.toBeNull();
    fireEvent.click(screen.getByRole("button", { name: FRAME_COPY.discard.stay }));
    await pass(500);
    expect(question()).toBeNull();
    expect(box()!.value).toBe("Chào chị");
    expect(document.activeElement).toBe(box());
    go();
    await frame();
    fireEvent.click(screen.getByRole("button", { name: FRAME_COPY.discard.discard }));
    await pass(500);
    expect(box()).toBeNull();
    await press(INVITE);
    expect(box()!.value).toBe(GREETING);
    expect(door.to("POST /invitations")).toHaveLength(0);
    expect(out).not.toHaveBeenCalled();
  });

  it("Escape that ends a composed word leaves the box alone", async () => {
    await open();
    write("Chào chi");
    fireEvent.keyDown(box()!, { key: "Escape", isComposing: true });
    await frame();
    expect(question()).toBeNull();
    expect(box()).not.toBeNull();
  });
});

describe("what a press brought is on the screen", () => {
  // A browser may answer this with a promise; jsdom has none of it.
  const scrolled = vi.fn(function (this: Element, _to?: unknown) {
    return Promise.resolve();
  });
  const at = () => scrolled.mock.contexts.map((el) => (el as HTMLElement).dataset["slot"]);
  beforeEach(() => {
    scrolled.mockClear();
    Object.assign(Element.prototype, { scrollIntoView: scrolled });
  });
  afterEach(() => {
    cleanup();
    Reflect.deleteProperty(Element.prototype, "scrollIntoView");
  });

  it("the lookup and its answer; nothing moves when a record only opens", async () => {
    show(NEVER);
    await pass();
    expect(at()).toEqual([]);
    await press(LOOK);
    expect(new Set(at())).toEqual(new Set(["zalo-result"]));
    expect(scrolled).toHaveBeenCalledWith({ block: "nearest" });
  });

  it("the greeting, then why it did not go", async () => {
    show(view());
    await press(INVITE);
    expect(at()).toEqual(["zalo-greeting"]);
    answers["GET /tasks/t2"] = { state: "not-done", why: "refused" };
    await press(SEND);
    expect(screen.getByRole("alert").textContent).toContain("Chưa đi:");
    expect(at()).toEqual(["zalo-greeting", "zalo-greeting"]);
  });
});

describe("under the number of a new owner", () => {
  const incomplete = vi.fn();
  function Draft({ phone }: { phone: string }) {
    return usePersonSlots()?.underDraft({ listingId: "u", phone, onIncomplete: incomplete });
  }
  const typed = () => document.querySelector('[data-slot="zalo-typed"]')!.textContent;

  it("too short: the field says what is missing", async () => {
    show(NEVER, {}, <Draft phone="0900" />);
    await press(LOOK);
    expect(incomplete).toHaveBeenCalledOnce();
    expect(door.calls).toEqual([]);
  });

  it("found: who it is, and to save first; another number clears it", async () => {
    const page = show(NEVER, {}, <Draft phone="0900 000 001" />);
    await press(LOOK);
    expect(typed()).toContain("[Tên] Z");
    expect(typed()).toContain(`Lưu chủ nhà rồi bấm «${INVITE}».`);
    expect(buttons()).toEqual([]);
    page.now(<Draft phone="0900 000 002" />);
    await pass();
    expect(typed()).toBe(LOOK);
    expect(door.to("POST /lookups/number").map((c) => c.body)).toMatchObject([
      { listingId: "u", phone: "0900000001" },
    ]);
  });

  it("found, but the day has no invitation left: that is said, not to save first", async () => {
    show(NEVER, { inviteRoom: false }, <Draft phone="0900 000 001" />);
    await press(LOOK);
    expect(typed()).toContain(`${LABELS.Today.pref} sàn đã hết lượt mời kết bạn.`);
    expect(typed()).not.toContain("Lưu chủ nhà rồi");
  });
  it("not found: no button to look the same number up again", async () => {
    answers["GET /lookups/t1"] = { state: "ended", why: "not-found" };
    show(NEVER, {}, <Draft phone="0900 000 001" />);
    await press(LOOK);
    expect(typed()).toContain("hoặc người ấy chặn");
    expect(buttons()).toEqual([]);
  });

  it("drawn again with the same number while looking: it goes on looking, and says who it is", async () => {
    answers["GET /lookups/t1"] = { state: "going" };
    const page = show(NEVER, {}, <Draft phone="0900 000 001" />);
    await press(LOOK);
    page.now(<p />);
    await pass();
    page.now(<Draft phone="0900 000 001" />);
    expect(typed(), "a press was swallowed").toBe("Đang tìm…");
    answers["GET /lookups/t1"] = { state: "found", relation: "none", name: "[Tên] Z" };
    await pass(1_000);
    expect(typed(), "a press was swallowed").toContain("[Tên] Z");
    expect(door.to("POST /lookups/number")).toHaveLength(1);
  });

  it("found, then drawn again: how things stand, and the button to see who it was", async () => {
    const page = show(NEVER, {}, <Draft phone="0900 000 001" />);
    await press(LOOK);
    expect(typed()).toContain("[Tên] Z");
    page.now(<p />);
    await pass();
    page.now(<Draft phone="0900 000 001" />);
    expect(typed()).not.toContain("[Tên] Z");
    expect(typed()).toContain("Chưa kết bạn");
    expect(buttons(), "no way to see the name again").toEqual([LOOK]);
    await press(LOOK);
    expect(typed()).toContain("[Tên] Z");
    expect(buttons()).toEqual([]);
    expect(door.to("POST /lookups/number")).toHaveLength(2);
  });

  it("found, and two minutes gone: the button to see who it was", async () => {
    show(NEVER, {}, <Draft phone="0900 000 001" />);
    await press(LOOK);
    await pass(126_000);
    expect(typed()).not.toContain("[Tên] Z");
    expect(buttons(), "no way to see the name again").toEqual([LOOK]);
  });

  it("the same number written another way keeps its answer", async () => {
    const page = show(NEVER, {}, <Draft phone="0900 000 001" />);
    await press(LOOK);
    page.now(<Draft phone="0900000001" />);
    await pass();
    expect(typed()).toContain("[Tên] Z");
  });
});

describe("another person, or another company, on the same page", () => {
  const as = (owner: string, greeting: string, relations: Record<string, RelationView>) => (
    <InboxDrafts owner={owner}>
      <ZaloPeople people={{ offer: { ...OFFER, greeting }, relations }}>
        <Slots person={A} />
        <Input aria-label="x" defaultValue="" />
      </ZaloPeople>
    </InboxDrafts>
  );
  it("nothing of the page before stays: the card, the greeting, or what the page itself held", async () => {
    const { rerender } = render(as("me a", GREETING, { a: view() }));
    await press(LOOK);
    await press(INVITE);
    write("viết dở");
    fireEvent.change(screen.getByLabelText("x"), { target: { value: "sàn trước" } });
    rerender(as("me b", "Lời của sàn B", { a: view() }));
    await frame();
    expect(box(), "the greeting of the company before").toBeNull();
    expect(block()!.textContent, "the card of the company before").not.toContain("[Tên] Z");
    expect(screen.getByLabelText<HTMLInputElement>("x").value).toBe("");
    await press(INVITE);
    expect(box()!.value).toBe("Lời của sàn B");
  });
  it("an answer of the company before, come late, changes nothing here", async () => {
    let answer = (_: object) => {};
    answers["GET /relations/a"] = () => new Promise<object>((done) => (answer = done));
    const { rerender } = render(as("me a", GREETING, { a: invited({ state: "going" }) }));
    await pass(3_000);
    rerender(as("me b", "Lời của sàn B", { a: view() }));
    answer({ offer: { ...OFFER, greeting: GREETING }, relation: invited() });
    await frame();
    expect(block()!.textContent).toContain("Chưa kết bạn");
    await press(INVITE);
    expect(box()!.value, "the greeting names the company before").toBe("Lời của sàn B");
  });
  it("read again for the same person: what is being written stays", async () => {
    const { rerender } = render(as("me a", GREETING, { a: view() }));
    await press(INVITE);
    write("viết dở");
    rerender(as("me a", GREETING, { a: view({ relation: "friend" }) }));
    await frame();
    expect(box()!.value).toBe("viết dở");
    fireEvent.click(screen.getByRole("button", { name: CANCEL }));
    await frame();
    fireEvent.click(screen.getByRole("button", { name: FRAME_COPY.discard.discard }));
    await pass(500);
    expect(block()!.textContent, "what the page read now").toContain("Đã là bạn");
  });
});

describe("the places a page lends", () => {
  let slots: ReturnType<typeof usePersonSlots>;
  const Take = () => <Lend to={(now) => (slots = now)} />;
  it("the item of the «…» stands only where one may look", () => {
    show(view(), {}, <Take />);
    const names = (p: Partial<SlotPerson>) => slots!.actionsOf({ ...A, ...p }).map((x) => x.label);
    expect(names({})).toEqual([LOOK]);
    expect(names({ hasPhone: false })).toEqual([]);
    expect(names({ contactId: "stranger" })).toEqual([]);
    expect(names({ contactId: "stranger", kept: true })).toEqual([LOOK]);
  });
  it("the column says six words, a dash for a stranger, and that it could not be read", async () => {
    show(invited(), {}, <Take />);
    const value = (id: string) => slots!.column!.valueOf(id);
    const { valueLabels } = slots!.column!.column;
    expect(valueLabels![value("a")!]).toBe("Đã mời");
    expect(valueLabels![value("b")!]).toBe("Chưa kết bạn");
    expect(value("stranger")).toBeNull();
    expect(Object.values(valueLabels!)).toEqual([
      "Chưa tìm",
      "Chưa kết bạn",
      "Đã mời",
      "Đã là bạn",
      `Không thấy ${Z}`,
      "Chưa rõ đã mời",
    ]);
    act(() => slots!.onList({ offer: OFFER, relations: { a: view() } }));
    expect(valueLabels![value("a")!]).toBe("Chưa kết bạn");
    act(() => slots!.onList({ offer: OFFER, relations: null }));
    expect(slots!.column!.column.valueLabels![value("a")!]).toBe("Chưa đọc được");
    // A page that lent nothing has none.
    cleanup();
    render(
      <PersonSlotsProvider slots={null}>
        <Take />
      </PersonSlotsProvider>,
    );
    expect(slots).toBeNull();
  });
});

describe("in the inbox, which asks by itself how the connection stands", () => {
  const LOST = `Chưa mời được: ${OURS} đang mất kết nối.`;
  const at = (more: Partial<ComponentProps<typeof ZaloPerson>> = {}) => (
    <ZaloPerson contactId="a" name="[Tên] A" photo={false} live {...more} />
  );
  const text = () => block()?.textContent;
  /** The store of the page, beside the block of the list. */
  let people: NonNullable<ReturnType<typeof usePeople>>[0];
  function Store() {
    const here = usePeople();
    useLayoutEffect(() => void (people = here![0]));
    return null;
  }
  const inList = (onInvite: (id: string) => void) => (
    <>
      {at({ onInvite })}
      <Store />
    </>
  );

  it.each<[string, Partial<ZaloOffer>, string]>([
    ["lost", { state: "lost" }, LOST],
    ["over", { state: "expired", admins: ["[Tên] Q"] }, `Chưa mời được: ${EXPIRED}`],
    ["full for today", { inviteRoom: false }, `${TODAY} sàn đã hết lượt mời kết bạn.`],
  ])("the connection is %s: that stands in place of the button", (_, offer, line) => {
    show(view(), offer, at());
    expect(text()).toBe(`Chưa kết bạn với ${OURS}.${line}`);
    expect(buttons()).toEqual([]);
  });

  it("nothing of an invitation where none is offered: a friend, one invited already", () => {
    show(view({ relation: "friend" }), { state: "lost" }, at());
    expect(text()).toBe(`Đã là bạn với ${OURS}.`);
    cleanup();
    show(invited(), { state: "lost", inviteRoom: false, lookRoom: false }, at());
    expect(text()).toBe("Đã mời kết bạn 24/12 · [Tên] B");
  });

  it("to look again first: its own reason when nobody can, and none where the list has said it", () => {
    const unclear = invited({ state: "unclear" });
    const said = `Chưa rõ lời mời đã đi chưa. ${LOOK} để biết trước khi mời lại.`;
    show(unclear, {}, at());
    expect([text(), buttons()]).toEqual([said + LOOK, [LOOK]]);
    cleanup();
    show(unclear, { state: "lost" }, at());
    expect(text()).toBe(`${said}Chưa tìm được: ${OURS} đang mất kết nối.`);
    cleanup();
    show(unclear, { lookRoom: false }, at());
    expect(text()).toBe(`${said}${TODAY} sàn đã hết lượt tìm trên ${Z}.`);
    cleanup();
    show(unclear, { state: "lost" }, at({ later: true }));
    expect(text()).toBe(said);
  });

  it("the connection is lost while the greeting is written: the words stay, and the button comes back", async () => {
    const people = (state: ZaloOffer["state"]) => ({
      offer: { ...OFFER, state },
      relations: { a: view() },
    });
    const tree = (state: ZaloOffer["state"]) => (
      <InboxDrafts owner="me">
        <ZaloPeople people={people(state)}>{at()}</ZaloPeople>
      </InboxDrafts>
    );
    const { rerender } = render(tree("connected"));
    await press(INVITE);
    write("Chào chị");
    rerender(tree("lost"));
    expect(box()!.value).toBe("Chào chị");
    expect(text()).toContain(LOST);
    expect(buttons()).toEqual([CANCEL]);
    rerender(tree("connected"));
    expect(buttons()).toEqual([CANCEL, SEND]);
    expect(box()!.value).toBe("Chào chị");
    // «Thôi» stood till now where the button that sends comes back.
    const send = () => screen.getByRole("button", { name: SEND });
    await pass(80);
    await point(send, 1);
    const sent = () => door.to("POST /invitations");
    expect(sent(), "sent by the press that was for «Thôi»").toEqual([]);
    write("Chào chị ạ");
    await pass(FRAME_MS + OWN_PRESS_MS - 80);
    await point(send, 1);
    expect(sent(), "a press after it came back is lost").toHaveLength(1);
  });

  it("in the list, the press opens the greeting elsewhere: nothing to write here", async () => {
    const onInvite = vi.fn();
    show(view(), {}, at({ onInvite }));
    await press(INVITE);
    expect(onInvite).toHaveBeenCalledExactlyOnceWith("talk-x");
    expect([box(), text()]).toEqual([null, `Chưa kết bạn với ${OURS}.${INVITE}`]);
  });

  it("in the list, a greeting begun and left: the button goes back to it, to the same person, and begins nothing anew", async () => {
    const onInvite = vi.fn();
    show(view(), {}, inList(onInvite));
    await press(INVITE);
    const begun = people.snapshot().boxes["a"];
    expect(buttons(), "no way back to the words being written").toEqual([INVITE]);
    // A lookup of a colleague found another number of the owner's meanwhile: the words are still for the first person.
    act(() => people.list({ offer: OFFER, relations: { a: view({ conversationId: "talk-y" }) } }));
    await press(INVITE);
    expect(onInvite.mock.calls, "the words go to another person").toEqual([["talk-x"], ["talk-x"]]);
    expect(people.snapshot().boxes["a"], "began anew").toBe(begun);
    expect(door.calls).toEqual([]);
  });

  it("in the list, while the invitation is being sent: no button", async () => {
    show(view(), {}, inList(vi.fn()));
    await press(INVITE);
    act(() => void people.invite("a", "[Tên] A", "Chào chị"));
    expect(buttons()).toEqual([]);
  });

  it("an owner nothing is known of: the words are the list's own; it asks nothing by itself", async () => {
    show(undefined, {}, at());
    expect(text()).toBe("");
    cleanup();
    show(invited({ state: "going" }), {}, at());
    expect(text()).toBe("[Tên] B đang gửi lời mời…");
    await pass(30_000);
    expect(door.calls).toEqual([]);
  });

  it("the send is the main button of the conversation; in a record it is not", async () => {
    show(view(), {}, at());
    await press(INVITE);
    const main = screen.getByRole("button", { name: SEND }).className;
    cleanup();
    show(view(), {}, <ZaloPerson contactId="a" name="[Tên] A" photo={false} />);
    await press(INVITE);
    expect(screen.getByRole("button", { name: SEND }).className).not.toBe(main);
  });
});
