// @vitest-environment jsdom
// Row ZL-6 (AC-1, AC-4, AC-5, AC-11) in the drawer of Today: the very block of the inbox under the very message, its result panel
// over the drawer, and the row that leaves Today once the drawer is closed. The block itself is held by goi-y-tra-loi-khoi.test.tsx.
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

describe("the suggestion in the drawer", () => {
  it("stands under the very message, and is asked for about the unit of the row", async () => {
    show();
    await open();
    expect(block(), "nothing was suggested").not.toBeNull();
    expect(block()!.textContent).toContain(`Máy đoán từ tin này · ${CODE}`);
    expect(block()!.parentElement!.textContent).toContain("Để 4 tỷ 1 nhé em.");
    expect(block()!.parentElement!.textContent, "under another message").not.toContain("Chào em.");
    expect(to(REPLY).map(({ body }) => body)).toEqual([{ about: "l-001" }]);
  });

  it("the drawer of another unit asks about that one", async () => {
    show();
    await open("l-002");
    expect(to(REPLY).map(({ body }) => body)).toEqual([{ about: "l-002" }]);
  });

  it("whoever keeps none of the units there asks for nothing and sees nothing", async () => {
    const replies = {
      ...{ keptUnits: [{ ...beside, keeper: "other" as const }], recorded: [], unkept: [] },
    };
    answers["GET /asks/l-001"] = says(view({ replies }));
    show();
    await open();
    await pass(60_000);
    expect(to(REPLY), "the machine was asked").toEqual([]);
    expect(block()).toBeNull();
  });

  it("nobody was written to yet: nothing is asked for", async () => {
    const nobody = { conversationId: null, entries: [], replies: undefined };
    answers["GET /asks/l-001"] = says(view({ ...nobody, block: "never-wrote" }));
    show();
    await open();
    expect(drawer()).not.toBeNull();
    expect(calls.filter(({ call }) => call.includes("/reply"))).toEqual([]);
  });

  it("what was recorded before is said under its message", async () => {
    const replies = { keptUnits: [beside], recorded: [recorded.recorded as never], unkept: [] };
    answers["GET /asks/l-001"] = says(view({ replies }));
    answers[REPLY] = says({ suggestion: null });
    show();
    await open();
    expect(block()?.textContent).toContain(`Đã ghi cho ${CODE}`);
  });
});

describe("recording from it", () => {
  it("nothing is recorded without a press; the drawer stays on what was recorded, and Today is read again once it closes", async () => {
    show();
    await open();
    await pass(30_000);
    expect(to(`${REPLY}/record`), "recorded without a press").toEqual([]);
    await press("Ghi kết quả");
    expect(to(`${REPLY}/record`)).toHaveLength(1);
    expect(drawer(), "the drawer closed on what was recorded").not.toBeNull();
    expect(block()!.textContent).toContain(`Đã ghi cho ${CODE}`);
    expect(refresh, "read again under the open drawer").not.toHaveBeenCalled();
    await press("Đóng");
    expect(drawer()).toBeNull();
    expect(refresh, "the row stays on Today").toHaveBeenCalledTimes(1);
  });

  it("nothing was pressed: closing reads nothing again", async () => {
    show();
    await open();
    await press("Đóng");
    expect(refresh).not.toHaveBeenCalled();
  });

  it("the answer comes once the drawer is closed: Today is read again then", async () => {
    const answer = late(recorded);
    answers[`${REPLY}/record`] = answer.said;
    show();
    await open();
    await press("Ghi kết quả");
    await press("Đóng");
    refresh.mockClear();
    await answer.comes();
    expect(refresh, "the row stays on Today").toHaveBeenCalledTimes(1);
  });

  it("the answer comes once the page is another company's: nothing is read again for the press", async () => {
    const answer = late(recorded);
    answers[`${REPLY}/record`] = answer.said;
    const shown = show();
    await open();
    await press("Ghi kết quả");
    shown.rerender(page(queueOf(1, 2), "u co-b"));
    await pass(50);
    refresh.mockClear();
    await answer.comes();
    expect(refresh, "read again for a press of the company before").not.toHaveBeenCalled();
  });

  it("the row leaves the list: the focus goes to the one that took its place", async () => {
    const { rerender } = show();
    await open();
    await press("Ghi kết quả");
    await press("Đóng");
    expect(document.activeElement).toBe(messageOf("l-001"));
    rerender(page(queueOf(2)));
    await pass(50);
    expect(document.activeElement, "focus lost").toBe(messageOf("l-002"));
  });

  it("an answer about the unit before does not touch the drawer opened since", async () => {
    const answer = late(recorded);
    answers[`${REPLY}/record`] = answer.said;
    const { rerender } = show();
    await open();
    await press("Ghi kết quả");
    await press("Đóng");
    await open("l-002");
    const box = within(drawer()!).getByRole<HTMLTextAreaElement>("textbox");
    fireEvent.change(box, { target: { value: "Căn này sao rồi ạ?" } });
    box.focus();
    await answer.comes();
    rerender(page(queueOf(2)));
    await pass(50);
    expect(box.isConnected, "the drawer opened since was closed").toBe(true);
    expect(box.value).toBe("Căn này sao rồi ạ?");
    expect(document.activeElement, "focus taken").toBe(box);
    expect(drawer()!.textContent).not.toContain("Đã ghi");
  });
});

describe("the result panel over the drawer, on a phone", () => {
  it("it opens filled in, records nothing before «Lưu», and closes back onto the drawer", async () => {
    show(true);
    await open();
    await press("Sửa");
    expect(panel(), "the result panel never opened").not.toBeNull();
    expect(priceBox().value, "the price is not filled in").toBe("4,1 tỷ");
    expect(drawer(), "the drawer gave way").not.toBeNull();
    expect(to(`${REPLY}/record`)).toEqual([]);
    fireEvent.change(priceBox(), { target: { value: "4,15 tỷ" } });
    await press("Lưu");
    expect(to(`${REPLY}/record`)).toHaveLength(1);
    expect(to(`${REPLY}/record`)[0]!.body).toMatchObject({
      as: "edited",
      change: { outcome: "PriceLowered", listPrice: ty(4.15) },
    });
    expect(panel()).toBeNull();
    expect(drawer()).not.toBeNull();
  });

  it("a tap beside it has a backdrop of its own to land on", async () => {
    show(true);
    await open();
    expect(document.querySelectorAll('[data-slot="bottom-sheet-backdrop"]')).toHaveLength(0);
    await press("Sửa");
    expect(document.querySelectorAll('[data-slot="bottom-sheet-backdrop"]')).toHaveLength(1);
  });

  it("the message pressed before goes: the drawer stays while a result is being changed over it", async () => {
    const answer = late({ entry: went(4), taskId: "t-1" });
    answers["POST /asks/l-001"] = answer.said;
    show(true);
    await open();
    await press("Gửi");
    await press("Sửa");
    fireEvent.change(priceBox(), { target: { value: "4,15 tỷ" } });
    await answer.comes();
    expect(panel(), "the drawer closed under the result panel").not.toBeNull();
    expect(priceBox().value).toBe("4,15 tỷ");
  });

  it("the owner cannot be asked any more: what was changed is there to copy", async () => {
    show(true);
    await open();
    await press("Sửa");
    fireEvent.change(priceBox(), { target: { value: "4,15 tỷ" } });
    answers["GET /asks/l-001"] = says({ error: "conflict", why: "not-owner", owners: [] }, 409);
    await pass(4_000);
    expect(panel()).toBeNull();
    const kept = within(drawer()!)
      .getAllByRole<HTMLTextAreaElement>("textbox")
      .map(({ value }) => value);
    expect(
      kept.some((value) => value.includes("4,15")),
      "the price was lost",
    ).toBe(true);
  });
});
