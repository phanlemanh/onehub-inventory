// @vitest-environment jsdom
// Row ZL-6 (AC-6, AC-11): four states of the suggestion as the drawer of Today shows them, where the block of the inbox is joined to
// it: while it is read, when reading or recording fails, when the session has ended, and with no network. The block alone is held by
// goi-y-tra-loi-khoi.test.tsx; what stands here is that the drawer hands each state down, and keeps the rest of itself.
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { Listing } from "@/generated/ontology";
import { SessionRoles } from "@/modules/identity/ui";
import type { TodayQueue } from "@/modules/listings";
import type { AsksView, AskView, EntryView } from "@/modules/messaging";
import type { ReplyAnswer, ShownOffer } from "@/modules/messaging/reply/view";
import { InboxDrafts } from "@/modules/messaging/ui";
import { TodayScreen } from "@/modules/workspace/ui/today-screen";

import { pressesKeepTime } from "./event-clock";
import { setWidth } from "./hom-nay-kho";
import { pageBrowser } from "./support/inventory-page";

pressesKeepTime();

const { refresh } = vi.hoisted(() => ({ refresh: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh }) }));
vi.mock("@/components/templates/notify", () => ({ notify: vi.fn(), notifyResult: vi.fn() }));

const NOW = new Date("2026-12-25T10:00:00+07:00");
const AT = "2026-12-25T09:30:00+07:00";
const ty = (billions: number) => Math.round(billions * 1_000_000_000);
const CODE = "S1.01-0901";

const listing = (n: number): Listing => ({
  id: `l-00${n}`,
  companyId: "co-a",
  buildingName: "[Tên]",
  unitNumber: `S1.01-090${n}`,
  standardStatus: "Active",
  listPrice: ty(4.2),
  listAgentKey: "agent-a",
  version: 1,
});
const queueOf = (...units: number[]): TodayQueue => ({
  held: 3,
  due: units.length,
  items: units.map((n) => ({
    listing: listing(n),
    heldDays: 31,
    reason: "price-held" as const,
    revealedAt: null,
  })),
});
const ASKS: AsksView = { zalo: "connected", reach: ["l-001", "l-002"], marks: {} };

const went = (seq: number): EntryView => ({
  ...{ id: `e-${seq}`, seq, kind: "out", at: AT, author: "[Tên] D" },
  ...{ text: "Căn mình còn bán không ạ?", delivery: "delivered" },
});
const came = (seq: number, text: string): EntryView => ({
  ...{ id: `e-${seq}`, seq, kind: "in", body: "text", text, wroteAt: AT },
});
const beside = {
  ...{ listingId: "l-001", unitCode: CODE, status: "Active" as const, listPrice: ty(4.2) },
  ...{ lastConfirmedAt: AT, keeper: "me" as const },
};
const view = (talk: Partial<AskView["talk"]> = {}): AskView => ({
  owners: [{ contactId: "c-a", name: "[Tên] A" }],
  contactId: "c-a",
  channel: { state: "connected" },
  shared: false,
  zalo: null,
  talk: {
    conversationId: "v-a",
    block: null,
    entries: [went(1), came(2, "Chào em."), came(3, "Để 4 tỷ 1 nhé em.")],
    replies: { keptUnits: [beside], recorded: [], unkept: [] },
    ...talk,
  },
});
const offer: ShownOffer = {
  ...{ listingId: "l-001", unitCode: CODE, transaction: "sale", version: 3 },
  ...{ outcome: "PriceLowered", from: ty(4.2), to: ty(4.1), press: "save" },
};
const suggests: ReplyAnswer = {
  suggestion: { id: "s-1", under: 3, offers: { kind: "one", offer } },
};
const recorded = {
  recorded: {
    ...{ listingId: "l-001", unitCode: CODE, transaction: "sale", outcome: "PriceLowered" },
    ...{ price: ty(4.1), by: "[Tên] D", at: AT, under: 3 },
  },
};

type Said = () => Response | Promise<Response>;
type Call = { call: string; body?: Record<string, unknown> };
let calls: Call[];
let answers: Record<string, Said>;
const says =
  (body: unknown, status = 200): Said =>
  () =>
    Response.json(body, { status });
/** An answer that comes when it is let go. */
function late(body: unknown): { said: Said; comes: () => Promise<void> } {
  let goes: (answer: Response) => void = () => {};
  const waiting = new Promise<Response>((done) => (goes = done));
  return {
    said: () => waiting,
    comes: async () => {
      goes(Response.json(body));
      await pass(50);
    },
  };
}
const REPLY = "POST /conversations/v-a/reply";
const to = (call: string) => calls.filter((one) => one.call === call);
const pass = (ms = 0) => act(() => vi.advanceTimersByTimeAsync(ms));

const page = (queue: TodayQueue, owner = "u co-a") => (
  <InboxDrafts owner={owner}>
    <SessionRoles roles={["ListAgent"]}>
      <TodayScreen
        state={{ kind: "ready", data: { queue } }}
        asks={ASKS}
        company="[Tên sàn]"
        door={{ save: async () => ({ kind: "failed" }) } as never}
      />
    </SessionRoles>
  </InboxDrafts>
);
function show(phone = false) {
  setWidth(phone);
  return render(page(queueOf(1, 2)));
}
const messageOf = (id: string) =>
  within(document.querySelector<HTMLElement>(`[data-listing="${id}"]`)!).getByRole("button", {
    name: /^Nhắn · /,
    hidden: true,
  });
async function open(id = "l-001") {
  messageOf(id).focus();
  fireEvent.click(messageOf(id));
  await pass(50);
}
const drawer = () => document.querySelector<HTMLElement>('[data-slot="ask-panel"]');
const block = () => document.querySelector<HTMLElement>('[data-slot="reply-block"]');
const panel = () => screen.queryByRole("dialog", { name: new RegExp(`Kết quả.*${CODE}`) });
const priceBox = () => within(panel()!).getByRole<HTMLInputElement>("textbox");
/** The box to ask the owner in: it stands under a panel that is open over the drawer too. */
const askBox = () => drawer()!.querySelector("textarea")!;
async function press(name: string) {
  fireEvent.click(screen.getByRole("button", { name }));
  // The record frame fades for 150 ms as it closes, with what stood in it.
  await pass(name === "Đóng" ? 200 : 50);
}

beforeEach(() => {
  pageBrowser();
  vi.useFakeTimers({ now: NOW });
  calls = [];
  answers = {
    "GET /asks": says(ASKS),
    "GET /asks/l-001": says(view()),
    "GET /asks/l-002": says(view()),
    [REPLY]: says(suggests),
    [`${REPLY}/record`]: says(recorded),
    [`${REPLY}/dismiss`]: says({}),
    "POST /asks/l-001": says({ entry: went(4), taskId: "t-1" }),
  };
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init?: RequestInit) => {
      // A reading names the conversation it stays with once one is on the screen.
      const path = url.replace("/api/v1/messaging", "").replace(/[?&]talk=[^&]*/, "");
      const call = `${init?.method ?? "GET"} ${path}`;
      calls.push({ call, ...(init?.body ? { body: JSON.parse(String(init.body)) } : {}) });
      const answer = answers[call] ?? answers[call.replace(/\?owner=c-a$/, "")];
      return answer ? answer() : Response.json({ why: `no answer for ${call}` }, { status: 500 });
    }),
  );
  refresh.mockReset();
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

/** The live line of the box to write in, which is always there: bare, with no word, no name and nothing inside it. */
const isSilentVoice = (sign: Element) =>
  sign.matches('[data-slot="input-group"] [role="status"]:not([aria-label], [aria-labelledby])') &&
  sign.childNodes.length === 0;

/** Nothing is said of the machine: no sign of waiting, no alarm, no suggestion; what was said and the box stand as ever. */
function onlyTheTalk() {
  expect(block(), "something is said of the machine").toBeNull();
  const signs = [
    ...drawer()!.querySelectorAll('[role="alert"], [role="status"], [data-slot="skeleton"]'),
  ];
  expect(
    signs.filter((sign) => !isSilentVoice(sign)).map((sign) => sign.outerHTML),
    "a sign of waiting or an alarm",
  ).toEqual([]);
  expect(drawer()!.textContent, "the messages wait for the machine").toContain("Để 4 tỷ 1 nhé em.");
  expect(askBox().disabled, "the box waits for the machine").toBe(false);
}
const offered = () => block()?.textContent ?? "";
const recordings = () => to(`${REPLY}/record`);
const noNetwork: Said = () => {
  throw new TypeError("Failed to fetch");
};
const type = (box: HTMLElement, value: string) => fireEvent.change(box, { target: { value } });
/** A button that has just come up takes no press for a moment. */
const settled = () => pass(1_000);

describe("what the drawer shows of a suggestion that is not there, or not recorded", () => {
  it("while the machine reads: the messages stand there with no sign of waiting, and the suggestion comes under them", async () => {
    const answer = late(suggests);
    answers[REPLY] = answer.said;
    show();
    await open();
    onlyTheTalk();
    await pass(5_000);
    onlyTheTalk();
    await answer.comes();
    expect(offered(), "the suggestion never came into the drawer").toContain("Máy đoán từ tin này");
  });

  it("the machine fails to read: nothing is said; recording fails: the drawer says so, and the same press goes again", async () => {
    answers[REPLY] = says({ error: "error" }, 500);
    show();
    await open();
    await settled();
    expect(to(REPLY), "nothing was asked for").not.toEqual([]);
    onlyTheTalk();
    await press("Đóng");

    answers[REPLY] = says(suggests);
    answers[`${REPLY}/record`] = says({ error: "server-error", why: "server-error" }, 500);
    await open();
    await settled();
    await press("Ghi kết quả");
    await settled();
    expect(within(drawer()!).queryByRole("alert")?.textContent, "the failure is not said").toBe(
      "Chưa ghi: sản phẩm đang lỗi.",
    );
    answers[`${REPLY}/record`] = says(recorded);
    await press("Ghi lại");
    expect(offered()).toContain(`Đã ghi cho ${CODE}`);
    const [first, second] = recordings();
    expect(second!.body, "another press went").toEqual(first!.body);
  });

  it("the session has ended: the drawer says so, claims nothing, and keeps every word that was typed", async () => {
    show(true);
    await open();
    type(askBox(), "Em ghi lại giúp anh nhé.");
    await settled();
    await press("Sửa");
    type(priceBox(), "4,15 tỷ");
    const out = says({ error: "signed-out" }, 401);
    answers = { "GET /asks": out, "GET /asks/l-001": out, [REPLY]: out, [`${REPLY}/record`]: out };
    await press("Lưu");
    expect(recordings(), "nothing was pressed").toHaveLength(1);
    expect(drawer()!.textContent, "nobody says that the session has ended").toContain(
      "Phiên đăng nhập đã hết hạn",
    );
    expect(document.body.textContent, "claims what did not happen").not.toMatch(
      /Đã ghi|Chưa ghi|Chưa rõ/,
    );
    expect(panel(), "the panel closed on what was typed").not.toBeNull();
    expect(priceBox().value, "the price was lost").toBe("4,15 tỷ");
    expect(askBox().value, "the message was lost").toBe("Em ghi lại giúp anh nhé.");
  });

  it("no network: the drawer says that nobody knows, keeps what was typed, and the same press goes again", async () => {
    show();
    await open();
    type(askBox(), "Em ghi lại giúp anh nhé.");
    await settled();
    const before = answers;
    answers = Object.fromEntries(Object.keys(before).map((call) => [call, noNetwork]));
    await press("Ghi kết quả");
    // The press is tried twice more, a second apart, before anybody says anything.
    await pass(5_000);
    expect(within(drawer()!).queryByRole("alert")?.textContent, "nobody says it is not known").toBe(
      "Chưa rõ đã ghi chưa vì mất mạng. Bấm lại không ghi thành hai lần.",
    );
    expect(offered(), "claims what nobody knows").not.toMatch(/Đã ghi cho|Chưa ghi/);
    expect(askBox().value, "the message was lost").toBe("Em ghi lại giúp anh nhé.");
    answers = before;
    await press("Ghi lại");
    expect(offered()).toContain(`Đã ghi cho ${CODE}`);
    const ids = new Set(recordings().map(({ body }) => body!.requestId));
    expect(ids.size, "another press went").toBe(1);
    expect(recordings().length).toBeGreaterThan(1);
  });
});
