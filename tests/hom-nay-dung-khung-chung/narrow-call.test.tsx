// @vitest-environment jsdom
// Row hom-nay-dung-khung-chung, on the inventory page: a call beside a narrow list is recorded in the record frame, where it had
// a sheet of its own. The 22 cases of tests/mot-khoi-mot-kieu/page.test.tsx that measured that sheet measure a phone's now;
// what they ask of a call is asked here of the frame, in the same words, so that a narrow list keeps its measure. Only the
// first cannot be asked in the same words, and says why.
import { act, cleanup, fireEvent } from "@testing-library/react";
import { toast } from "sonner";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { CALL_COPY } from "@/modules/listings/ui/record-parts/call-copy";
import { CALL_MODE_COPY } from "@/modules/listings/ui/record-parts/call-mode-copy";
import { leaveCallMode } from "@/modules/listings/ui/record-parts/call-mode-store";

import Page from "../../src/app/(app)/inventory/page";
import * as P from "../support/inventory-page";

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ headers: async () => new Headers() }));
const refresh = vi.hoisted(() => vi.fn());
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: () => {}, refresh, replace: () => {} }),
  usePathname: () => "/inventory",
  useSearchParams: () => new URLSearchParams(window.location.search),
  redirect: () => {},
}));
vi.mock("sonner", () => ({
  toast: Object.assign(vi.fn(), { error: vi.fn(), success: vi.fn() }),
}));
vi.mock("../../src/modules/listings/server", () => ({
  mySavedViews: async () => null,
  mySavedView: async () => null,
}));
vi.mock("../../src/modules/company-config/server", () => ({
  myCompanyLayer: async () => null,
  myFeeSchedule: async () => null,
}));
vi.mock("../../src/app/(app)/inventory-source", async () => {
  const { DATA } = await import("../support/inventory-page");
  return {
    inventorySource: async () => ({ kind: "ready", data: DATA, live: true }),
    standInRole: () => null,
  };
});
vi.mock("../../src/modules/identity/server", () => ({
  currentSession: async () => ({ roles: ["ListAgent", "BuyerAgent"] }),
  sessionDoor: async () => "forbidden",
}));
vi.mock("../../src/modules/sharing/server", () => ({ sentListingIds: async () => [] }));

beforeEach(() => {
  P.pageBrowser();
  P.narrow();
  refresh.mockImplementation(P.refreshPage);
  vi.mocked(toast).mockClear();
});
afterEach(() => {
  cleanup();
  leaveCallMode();
  vi.unstubAllGlobals();
  window.history.replaceState(null, "", "/");
});

const open = () => P.openPage(Page as never);
const mode = () => P.slot("call-mode");
const box = () => mode()?.querySelector<HTMLInputElement>('[data-call-field="price"]') ?? null;
const begin = async (choice: "lower" | "keep" | "deal") => {
  await P.press(P.slot("record-call-open"));
  expect(P.slot("sheet-content"), "một ngăn thứ hai cạnh danh sách").toBeNull();
  await P.press(mode()!.querySelector(`[data-call-choice="${choice}"]`));
};
const type = async (price: number) => {
  await begin("lower");
  await P.typeIn(box(), String(price));
};
const save = () => P.press(P.slot("call-save"), "«Lưu» of the call");
/** «Thôi», and yes to dropping what stands in the call: its words are on their way to the server. */
const leave = async () => {
  await P.press(P.slot("call-cancel"), "«Thôi» of the call");
  if (P.questions().length > 0) await P.drop();
  await P.frame();
  expect(mode()).toBeNull();
};
const listed = () => P.DATA.current.find((l) => l.id === P.HERE)!.listPrice!;
const near = (price: number, share: number) => Math.round((price * share) / 1e6) * 1e6;

/** The boxes of the record a person can type in now, and those that are there at all. */
const boxes = () =>
  [
    ...P.slot("record-panel")!.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>(
      "input, textarea",
    ),
  ].filter(
    (el) =>
      !el.disabled &&
      !["hidden", "file", "checkbox"].includes(el.type) &&
      el.getAttribute("aria-hidden") !== "true",
  );
const takes = () =>
  boxes()
    .filter((el) => !el.readOnly)
    .map((el) => el.dataset.callField ?? el.id);
const LOST = "takes keys while it saves: what is typed there now is lost when it is answered";

// The sheet opened over the record, so its words could stay unasked. The frame holds one thing at a time (decision 0024):
// the call takes the record's place, and asks about its words first, as everything else that does.
it("a call over an owner being added: asked about once, stays with every word, then takes the record's place", async () => {
  const owner = () => P.slot("owner-form")?.querySelector<HTMLInputElement>("input") ?? null;
  await open();
  await P.press(document.querySelector('[data-action="addListingOwner"]'));
  await P.typeIn(owner(), "[Tên] vừa gõ");
  await P.press(P.slot("record-call-open"));
  expect(P.slot("sheet-content"), "một ngăn thứ hai cạnh danh sách").toBeNull();
  expect(P.questions()).toHaveLength(1);
  await P.stay();
  expect(owner()?.value, "chữ đang gõ mất").toBe("[Tên] vừa gõ");
  expect(mode()).toBeNull();
  await P.press(P.slot("record-call-open"));
  await P.drop();
  expect(mode()).not.toBeNull();
  expect(P.slot("sheet-content"), "một ngăn thứ hai cạnh danh sách").toBeNull();
});

for (const [how, status] of [
  ["the server fails", 500],
  ["the line is cut", 0],
] as const)
  it(`a call: locked for as long as it takes; ${how}: open at once with its words; saved: open the next time`, async () => {
    const answer = P.holdChanges();
    await open();
    await begin("lower");
    await P.typeIn(box(), "4,4 tỷ");
    const all = takes();
    expect(all.length).toBeGreaterThan(0);
    const locked = async (writes: number) => {
      await save();
      expect(P.calls.writes).toHaveLength(writes);
      for (let slow = 0; slow < 5; slow++) {
        await P.frame();
        expect(takes(), LOST).toEqual([]);
        expect(document.activeElement, "the cursor left the box").toBe(box());
      }
    };
    await locked(1);
    await answer(status);
    expect(takes(), "still locked after the save failed").toEqual(all);
    expect(box()!.value).toBe("4,4 tỷ");
    expect(document.activeElement, "the cursor left the box").toBe(box());
    await P.typeIn(box(), "4,4 tỷ ");
    await P.typeIn(box(), "4,4 tỷ");
    await locked(2);
    await answer(200);
    expect(box(), "the place closes once it is saved").toBeNull();
    await begin("lower");
    await P.typeIn(box(), "4,4 tỷ");
    expect(box()!.value, "locked by a save that is over").toBe("4,4 tỷ");
    expect(takes()).toHaveLength(all.length);
  });

describe("two calls on their way: the third is judged by the last price sent", () => {
  const problem = () => P.slot("call-problem")?.textContent;
  /** In the frame's own words: the sheet says «lưu» where the frame says «đổi». */
  const UNCHANGED = CALL_MODE_COPY.problem("unchanged", P.word, "");
  it("a lower price, then the price kept", async () => {
    P.keepServer();
    await open();
    await type(near(listed(), 0.98));
    await save();
    await leave();
    await begin("keep");
    await save();
    await leave();
    await type(near(listed(), 0.98));
    await save();
    expect(problem(), "judged by a price that is being replaced").toBe(UNCHANGED);
  });
  it("two lower prices, the first one saved", async () => {
    const server = P.keepServer();
    await open();
    for (const share of [0.98, 0.96]) {
      await type(near(listed(), share));
      await save();
      await leave();
    }
    await server.answer();
    await type(near(listed(), 0.96));
    await save();
    expect(problem(), "judged by a price that is being replaced").toBe(UNCHANGED);
  });
});

it("a call sent again while the first one saves waits its turn, and is saved", async () => {
  const server = P.keepServer();
  await open();
  await begin("keep");
  await save();
  await leave();
  await begin("keep");
  await save();
  expect(server.sent, "two saves of one listing at once").toHaveLength(1);
  await server.answer();
  await server.answer();
  expect(server.sent.map((s) => s.version)).toEqual([
    server.sent[0]!.version,
    server.sent[0]!.version + 1,
  ]);
  expect(mode(), "refused as someone else's change").toBeNull();
});

for (const [what, choice] of [
  ["a price kept", "keep"],
  ["a deal", "deal"],
] as const)
  it(`${what}: no button and no key changes what was sent, and the next save sends the same`, async () => {
    const server = P.keepServer();
    await open();
    await begin(choice);
    if (choice === "deal")
      await P.press(mode()!.querySelector("[data-call-deal]"), "the first way a deal ends");
    const pressed = () => [...mode()!.querySelectorAll<HTMLElement>("[aria-pressed]")];
    const state = () => [
      ...pressed().map((el) => `${el.textContent}: ${el.getAttribute("aria-pressed")}`),
      boxes().length,
    ];
    const was = state();
    await save();
    expect(pressed().length).toBeGreaterThan(3);
    for (const button of pressed()) if (button.isConnected) await P.press(button);
    const inside = mode()!.querySelector<HTMLElement>("[data-call-choice]")!;
    for (const key of ["h", "g", "b", "k", "1", "2", "3", "4"])
      for (const at of [document.body, inside])
        await act(async () => void fireEvent.keyDown(at, { key }));
    expect(state(), "the call sent and the call shown are two").toEqual(was);
    await server.answer(500);
    expect(state()).toEqual(was);
    await save();
    expect(server.sent[1]!.change, "the save sent again is another one").toEqual(
      server.sent[0]!.change,
    );
    await server.answer(500);
    await P.press(mode()!.querySelector('[data-call-choice="lower"]'));
    expect(state(), "still locked after the save failed").not.toEqual(was);
  });

it("a call after one that was saved, the page not read again: over its version and its price", async () => {
  const server = P.keepServer();
  const lower = near(listed(), 0.98);
  refresh.mockImplementation(() => {});
  await open();
  await type(lower);
  await save();
  await server.answer();
  await type(lower);
  await save();
  expect(server.sent, "the price that is kept was sent again").toHaveLength(1);
  await P.press(mode()!.querySelector('[data-call-choice="keep"]'));
  await save();
  expect(server.sent[1]!.version, "refused as someone else's change").toBe(
    server.sent[0]!.version + 1,
  );
  expect(server.sent[1]!.change, "a price nobody typed was sent").not.toHaveProperty("listPrice");
  await server.answer();
  expect(mode()).toBeNull();
});

for (const [what, share, asksAgain] of [
  ["far from the price sent, near the old one", 1.1, true],
  ["near the price sent, far from the old one", 0.7, false],
] as const)
  it(`a call after a lower price, a price ${what} typed: ${asksAgain ? "asked about" : "not asked about"}`, async () => {
    const server = P.keepServer();
    const [lower, next] = [near(listed(), 0.85), near(listed(), share)];
    await open();
    await type(lower);
    await save();
    await server.answer();
    await type(next);
    await save();
    expect(document.body.textContent!.includes(CALL_COPY.askAgain(lower, next))).toBe(asksAgain);
    expect(server.sent, "judged against a price that was replaced").toHaveLength(asksAgain ? 1 : 2);
  });

for (const status of [0, 403, 500]) {
  it(`a lower price typed again before the first save ended in ${status}: it is sent`, async () => {
    const server = P.keepServer();
    const lower = near(listed(), 0.98);
    await open();
    await type(lower);
    await save();
    await leave();
    await type(lower);
    await server.answer(status);
    await save();
    expect(server.sent, "called unchanged beside a price that was never saved").toHaveLength(2);
    await server.answer();
    expect(server.listing(P.HERE).listPrice).toBe(lower);
  });
  for (const [what, share, asksAgain] of [
    ["near the price that was not saved, far from the one kept", 0.7, true],
    ["far from the price that was not saved, near the one kept", 1.1, false],
  ] as const)
    it(`a price ${what}, typed before the first save ended in ${status}: ${asksAgain ? "asked about" : "not asked about"}`, async () => {
      const server = P.keepServer();
      const [was, next] = [listed(), near(listed(), share)];
      await open();
      await type(near(was, 0.85));
      await save();
      await leave();
      await type(next);
      const said = () => P.slot("price-read", mode()!)!.textContent;
      expect(said()).toBe(CALL_COPY.readAs(next, near(was, 0.85)));
      await server.answer(status);
      expect(said(), "compared on screen with a price that was never saved").toBe(
        CALL_COPY.readAs(next, was),
      );
      await save();
      expect(document.body.textContent!.includes(CALL_COPY.askAgain(was, next))).toBe(asksAgain);
      expect(server.sent, "judged against a price that was never saved").toHaveLength(
        asksAgain ? 1 : 2,
      );
    });
}

it("a call after one saved and one that failed: over the version and the price of the saved one", async () => {
  const server = P.keepServer();
  const lower = near(listed(), 0.98);
  await open();
  await type(lower);
  await save();
  await server.answer();
  await type(near(listed(), 0.96));
  await save();
  await server.answer(500);
  await P.typeIn(box(), String(lower));
  await save();
  expect(server.sent, "the price that is kept was sent again").toHaveLength(2);
  await P.press(mode()!.querySelector('[data-call-choice="keep"]'));
  await save();
  await server.answer();
  expect(mode(), "refused as someone else's change").toBeNull();
  expect(server.listing(P.HERE).listPrice).toBe(lower);
});

it("a call behind a price kept, behind a lower price that failed: the lower price is no price of the unit", async () => {
  const server = P.keepServer();
  const lower = near(listed(), 0.98);
  await open();
  await type(lower);
  await save();
  await leave();
  await begin("keep");
  await save();
  await leave();
  await type(lower);
  await server.answer(500);
  await save();
  await server.answer();
  expect(server.sent, "called unchanged beside a price that was never saved").toHaveLength(3);
  await server.answer();
  expect(server.listing(P.HERE).listPrice).toBe(lower);
});
