// @vitest-environment jsdom
// Row ZL-6 (AC-4, AC-5, AC-11) on the shared record frame (decision 0024): beside the list «Sửa» turns the frame to the unit's own
// record in its call mode, filled in with what the machine understood. The question it was opened from stays behind it, with what
// is typed there, and is back once the call is saved or left. On a phone the sheet takes the call (goi-y-tra-loi-ngan.test.tsx).
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { Listing } from "@/generated/ontology";
import { SessionRoles } from "@/modules/identity/ui";
import type { TodayQueue } from "@/modules/listings";
import type { ShownOffer } from "@/modules/messaging/reply/view";
import { InboxDrafts } from "@/modules/messaging/ui";
import { TodayScreen } from "@/modules/workspace/ui/today-screen";

import { listedOn, unitsOf } from "../src/app/(app)/list-units";
import { pressesKeepTime } from "./event-clock";
import * as P from "./support/inventory-page";

pressesKeepTime();

const { refresh } = vi.hoisted(() => ({ refresh: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh, replace: vi.fn(), push: vi.fn() }),
  usePathname: () => "/",
  useSearchParams: () => new URLSearchParams(),
}));
vi.mock("next/cache", () => ({ refresh: vi.fn(), revalidatePath: vi.fn() }));
vi.mock("@/components/templates/notify", () => ({ notify: vi.fn(), notifyResult: vi.fn() }));

const NOW = new Date("2026-12-25T10:00:00+07:00");
const AT = "2026-12-25T09:30:00+07:00";
const ty = (billions: number) => Math.round(billions * 1_000_000_000);
const [ONE, TWO] = P.DATA.current.map((l) => l.id) as [string, string];
const DATA = {
  ...P.DATA,
  current: P.DATA.current.map((l): Listing => ({ ...l, listPrice: ty(4.2), version: 1 })),
};
const CODE = DATA.current[0]!.unitNumber!;
const QUEUE: TodayQueue = {
  held: 3,
  due: 2,
  items: DATA.current.slice(0, 2).map((listing) => ({
    ...{ listing, heldDays: 31, reason: "price-held" as const, revealedAt: null },
  })),
};
const GIVEN = {
  ...{ owner: "u co-a", viewer: "u", overrides: {}, fees: null, sent: [] },
  ...{ activate: "own" as const, live: true, now: NOW },
};
const UNITS = unitsOf(DATA, listedOn(QUEUE), GIVEN);
const NONE_READ = unitsOf(null, [], GIVEN);

const OFFER: ShownOffer = {
  ...{ listingId: ONE, unitCode: CODE, transaction: "sale", version: 3 },
  ...{ outcome: "PriceLowered", from: ty(4.2), to: ty(4.1), press: "save" },
};
const LINE = {
  ...{ listingId: ONE, unitCode: CODE, transaction: "sale", outcome: "PriceLowered" },
  ...{ price: ty(4.15), by: "[Tên] D", at: AT, under: 1 },
};
const VIEW = {
  owners: [{ contactId: "c-a", name: "[Tên] A" }],
  ...{ contactId: "c-a", channel: { state: "connected" }, shared: false, zalo: null },
  talk: {
    ...{ conversationId: "v-a", block: null },
    entries: [
      { id: "e-1", seq: 1, kind: "in", body: "text", text: "Để 4 tỷ 1 nhé em.", wroteAt: AT },
    ],
    replies: {
      keptUnits: [
        {
          ...{ listingId: ONE, unitCode: CODE, status: "Active", listPrice: ty(4.2) },
          ...{ lastConfirmedAt: AT, keeper: "me" },
        },
      ],
      ...{ recorded: [], unkept: [] },
    },
  },
};

type Answer = [body: unknown, status?: number];
let answers: Record<string, Answer | Promise<Answer>>;
let sent: { change: Record<string, unknown>; as: string; version: number }[];
const pass = (ms = 50) => act(() => vi.advanceTimersByTimeAsync(ms));
const offers = (offer: Partial<ShownOffer>): Answer => [
  { suggestion: { id: "s-1", under: 1, offers: { kind: "one", offer: { ...OFFER, ...offer } } } },
];

beforeEach(() => {
  P.pageBrowser();
  vi.useFakeTimers({ now: NOW });
  sent = [];
  refresh.mockReset();
  window.history.replaceState(null, "", "/");
  answers = {
    [`GET /asks/${ONE}`]: [VIEW],
    "POST /conversations/v-a/reply": offers({}),
    "POST /conversations/v-a/reply/record": [{ recorded: LINE }],
  };
  const pageServer = globalThis.fetch;
  vi.stubGlobal(
    "fetch",
    vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const { pathname } = new URL(String(input), "http://x");
      if (!pathname.startsWith("/api/v1/messaging")) return pageServer(input, init);
      const call = `${init?.method ?? "GET"} ${pathname.replace("/api/v1/messaging", "")}`;
      if (call.endsWith("/record")) sent.push(JSON.parse(String(init?.body)));
      const [body, status = 200] = (await answers[call]) ?? [{}, 500];
      return Response.json(body, { status });
    }),
  );
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

async function open(units = UNITS) {
  render(
    <InboxDrafts owner="u co-a">
      <SessionRoles roles={["ListAgent"]}>
        <main>
          <TodayScreen
            state={{ kind: "ready", data: { queue: QUEUE } }}
            units={units}
            asks={{ zalo: "connected", reach: [ONE, TWO], marks: {} }}
            company="[Tên sàn]"
          />
        </main>
      </SessionRoles>
    </InboxDrafts>,
  );
  await pass();
  await press(/^Nhắn · /, document.querySelector<HTMLElement>(`[data-listing="${ONE}"]`)!);
}
async function press(name: string | RegExp, inside: HTMLElement = document.body) {
  const button = within(inside).getByRole("button", { name });
  button.focus();
  fireEvent.click(button);
  await pass();
}
const frames = () => document.querySelectorAll('[data-slot="record-panel"]');
const question = () => document.querySelector<HTMLElement>('[data-slot="ask-panel"]');
const seen = (el: HTMLElement | null) => el !== null && el.closest(".hidden") === null;
const call = () => document.querySelector<HTMLElement>('[data-slot="call-mode"]');
const field = (name: string) =>
  document.querySelector<HTMLInputElement>(`[data-call-field="${name}"]`)!;
const type = (box: HTMLElement, value: string) => fireEvent.change(box, { target: { value } });
const message = () =>
  within(question()!).getByRole<HTMLTextAreaElement>("textbox", { hidden: true });
const save = () => press(/^Lưu/, document.querySelector<HTMLElement>('[data-slot="call-foot"]')!);

describe("«Sửa» beside the list", () => {
  it("the unit's record takes the call in the one frame, filled in, and nothing is recorded yet", async () => {
    await open();
    await press("Sửa");
    expect(call(), "no call mode").not.toBeNull();
    expect(frames(), "a second panel").toHaveLength(1);
    expect(document.querySelector('[data-slot="sheet-content"]'), "a sheet over it").toBeNull();
    expect(call()!.querySelector('[aria-pressed="true"]')?.textContent).toContain("Hạ giá");
    expect(field("price").value).toBe("4,1 tỷ");
    expect(seen(question()), "the question is in the way").toBe(false);
    expect(document.activeElement?.getAttribute("data-slot"), "the focus").toBe("call-result");
    expect(sent).toEqual([]);
  });

  it("the inventory could not be read: the call opens all the same, and is recorded", async () => {
    await open(NONE_READ);
    await press("Sửa");
    expect(frames(), "no frame, or a second one").toHaveLength(1);
    expect(document.querySelector('[data-slot="sheet-content"]'), "a sheet over it").toBeNull();
    expect(document.querySelector('[data-slot="call-mode"]'), "no call mode").not.toBeNull();
    expect(field("price").value).toBe("4,1 tỷ");
    expect(document.querySelector('[data-slot="record-unread"]')?.textContent).toContain(
      "Bạn vẫn ghi và lưu cuộc gọi được.",
    );
    type(field("price"), "4,15 tỷ");
    await save();
    await pass(400);
    expect(sent).toHaveLength(1);
    expect(sent[0]).toMatchObject({ version: 3, change: { listPrice: ty(4.15) } });
    expect(seen(question()), "the question is not back").toBe(true);
  });

  it("«Lưu» sends what stands there as an edited press, and the question is back with what became of it", async () => {
    await open();
    type(message(), "Dạ em cảm ơn anh.");
    await press("Sửa");
    expect(screen.queryByRole("alertdialog"), "asked to drop the message").toBeNull();
    type(field("price"), "4,15 tỷ");
    type(field("note"), "[Ghi chú]");
    await save();
    expect(sent).toHaveLength(1);
    expect(sent[0]).toMatchObject({
      ...{ as: "edited", version: 3 },
      change: { outcome: "PriceLowered", listPrice: ty(4.15), note: "[Ghi chú]" },
    });
    expect(call(), "the call stays open").toBeNull();
    expect(seen(question()), "the question is gone").toBe(true);
    expect(question()!.textContent).toContain(`Đã ghi cho ${CODE}`);
    expect(message().value, "the message was lost").toBe("Dạ em cảm ơn anh.");
    expect(question()!.contains(document.activeElement), "the focus is lost").toBe(true);
  });

  it("«price raised» is a result there, and the price says which of the two it is", async () => {
    answers["POST /conversations/v-a/reply"] = offers({ outcome: "PriceRaised", to: ty(4.4) });
    await open();
    await press("Sửa");
    expect(call()!.querySelector('[aria-pressed="true"]')?.textContent).toContain("Tăng giá");
    expect(field("price").value).toBe("4,4 tỷ");
    type(field("price"), "4,1 tỷ");
    await save();
    expect(sent[0]!.change).toMatchObject({ outcome: "PriceLowered", listPrice: ty(4.1) });
  });

  it("leaving untouched asks nothing; leaving with something typed asks once, and drops only the call", async () => {
    await open();
    type(message(), "Dạ em cảm ơn anh.");
    await press("Sửa");
    await press("Thôi");
    expect(screen.queryByRole("alertdialog"), "asked about nothing").toBeNull();
    expect(call()).toBeNull();
    expect((document.activeElement as HTMLElement).textContent, "the focus").toBe("Sửa");
    await press("Sửa");
    type(field("price"), "4,15 tỷ");
    await press("Thôi");
    await pass(1_000);
    await press("Bỏ thay đổi", screen.getByRole("alertdialog"));
    expect(call()).toBeNull();
    expect(message().value).toBe("Dạ em cảm ơn anh.");
    expect(question()!.textContent, "dropped words are left to copy").not.toContain("4,15");
    expect(sent).toEqual([]);
  });

  it("the unit misses something: the call stays with what was typed, and says so", async () => {
    answers["POST /conversations/v-a/reply/record"] = [{ invalid: "call" }];
    await open();
    await press("Sửa");
    type(field("price"), "4,15 tỷ");
    await save();
    expect(call()).not.toBeNull();
    expect(field("price").value).toBe("4,15 tỷ");
    expect(document.querySelector('[data-slot="call-failed"]')).not.toBeNull();
  });

  it("the owner cannot be asked any more: the call goes, and what was changed is there to copy", async () => {
    await open();
    await press("Sửa");
    type(field("price"), "4,15 tỷ");
    type(field("note"), "[Ghi chú]");
    answers[`GET /asks/${ONE}`] = [{ error: "conflict", why: "not-owner", owners: [] }, 409];
    await pass(4_000);
    expect(call(), "a call with no place to go").toBeNull();
    const kept = within(question()!).getAllByRole<HTMLTextAreaElement>("textbox");
    const words = kept.map(({ value }) => value).join(" · ");
    expect(words).toContain("4,15");
    expect(words).toContain("[Ghi chú]");
  });

  it("the message sent before goes meanwhile: the call stays, with what is typed in it", async () => {
    let goes: (answer: Answer) => void = () => {};
    answers[`POST /asks/${ONE}`] = new Promise<Answer>((done) => (goes = done));
    await open();
    await press("Gửi");
    await press("Sửa");
    type(field("price"), "4,15 tỷ");
    goes([
      {
        entry: {
          id: "e-9",
          seq: 2,
          kind: "out",
          text: "x",
          author: "[Tên] D",
          at: AT,
          delivery: "delivered",
        },
        taskId: "t-1",
      },
    ]);
    await pass(400);
    expect(call(), "the call closed under the person").not.toBeNull();
    expect(field("price").value).toBe("4,15 tỷ");
  });

  it("another row's call takes the frame once the person agrees, and the first one records nothing", async () => {
    await open();
    await press("Sửa");
    type(field("price"), "4,15 tỷ");
    await press(
      /^Ghi cuộc gọi · /,
      document.querySelector<HTMLElement>(`[data-listing="${TWO}"]`)!,
    );
    await pass(1_000);
    await press("Bỏ thay đổi", screen.getByRole("alertdialog"));
    expect(frames()).toHaveLength(1);
    expect(question(), "the question is still there").toBeNull();
    expect(call()).not.toBeNull();
    expect(
      call()!.querySelector('[aria-pressed="true"]'),
      "filled in from the other unit",
    ).toBeNull();
    expect(sent).toEqual([]);
  });
});
