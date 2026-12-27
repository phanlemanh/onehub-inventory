// @vitest-environment jsdom
// Record canh-mot-khoi-mot-kieu (row NQ-B), E2 on Today: the call left while it saves and opened again on the same unit
// sends after that call, over the version it leaves; an answer that comes late takes only its own unit off the list as it
// stands then, and moves the cursor for nobody. Both places a call from Today is recorded in (0110): a phone's sheet, and
// the unit's own record beside the list.
import { act, cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { Listing } from "@/generated/ontology";
import { SessionRoles } from "@/modules/identity/ui";
import type { ListingSaveDoor, TodayQueue } from "@/modules/listings";
import { CALL_COPY } from "@/modules/listings/ui/record-parts/call-copy";
import { CALL_MODE_COPY } from "@/modules/listings/ui/record-parts/call-mode-copy";
import { leaveCallMode } from "@/modules/listings/ui/record-parts/call-mode-store";
import { TodayScreen } from "@/modules/workspace/ui/today-screen";

import { setWidth } from "../hom-nay-kho";
import * as P from "../support/inventory-page";
import { unitsFor } from "../support/today-units";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }));
vi.mock("@/components/templates/notify", () => ({ notify: vi.fn(), notifyResult: vi.fn() }));
vi.mock("server-only", () => ({}));
// What the page's reading of its units brings in beside the pure rules used here.
vi.mock("../../src/modules/company-config/server", () => ({ myFeeSchedule: async () => null }));
vi.mock("../../src/modules/identity/server", () => ({ currentSession: async () => null }));
vi.mock("../../src/modules/sharing/server", () => ({ sentListingIds: async () => [] }));
vi.mock("../../src/app/(app)/inventory-source", () => ({
  inventorySource: async () => ({ kind: "unreadable" }),
}));

const PLACES = [
  {
    at: "in a phone's sheet",
    phone: true,
    holds: '[data-slot="sheet-content"][data-side="bottom"]',
    save: CALL_COPY.save,
    close: async () => {},
  },
  {
    at: "in the unit's record beside the list",
    phone: false,
    holds: '[data-slot="record-panel"]',
    save: CALL_MODE_COPY.save,
    // «Thôi» leaves the record to be read; it is closed next.
    close: () => P.closeRecord(),
  },
];

beforeEach(() => {
  P.pageBrowser();
  sessionStorage.clear();
});
afterEach(() => {
  cleanup();
  leaveCallMode();
  vi.unstubAllGlobals();
  window.history.replaceState(null, "", "/");
});

describe.each(PLACES)("a call from Today, $at", ({ phone, holds, save, close }) => {
  beforeEach(() => setWidth(phone));

  /** The one place the call is recorded in, while it is recorded. */
  const place = () => {
    const results = document.querySelectorAll<HTMLElement>("[data-slot=call-result]");
    expect(results.length, "two places of a call at once").toBeLessThan(2);
    if (results[0] === undefined) return null;
    const its = results[0].closest<HTMLElement>(holds);
    expect(its, "the call stands somewhere else").not.toBeNull();
    return its;
  };
  const say = (text: string) =>
    [...document.querySelectorAll('[role="dialog"] button')].find((b) => b.textContent === text);
  const quit = async () => {
    await P.press(say(CALL_COPY.cancel), "«Thôi»");
    await close();
    await P.frame();
    expect(document.querySelector('[role="dialog"]')).toBeNull();
  };

  it("sent again while the first one saves, it waits its turn, and is saved", async () => {
    const server = P.keepServer();
    const items = P.DATA.current.slice(0, 3).map((listing) => ({
      listing,
      heldDays: null,
      reason: "never-confirmed" as const,
      revealedAt: null,
    }));
    const queue: TodayQueue = { held: 3, due: 3, items };
    render(
      <SessionRoles roles={["ListAgent"]}>
        <TodayScreen
          state={{ kind: "ready", data: { queue } }}
          units={unitsFor(queue)}
          dial={vi.fn()}
        />
      </SessionRoles>,
    );
    await P.settle();
    const keep = async () => {
      await P.press(document.querySelector(`[data-listing="${P.HERE}"] button`), "the call button");
      await P.press(place()!.querySelector('[data-call-choice="keep"]'));
      await P.press(say(save), "«Lưu»");
    };
    await keep();
    await quit();
    expect(place()).toBeNull();
    await keep();
    expect(server.sent, "two saves of one listing at once").toHaveLength(1);
    await server.answer();
    await server.answer();
    expect(server.sent.map((s) => s.version)).toEqual([
      server.sent[0]!.version,
      server.sent[0]!.version + 1,
    ]);
    expect(place(), "refused as someone else's change").toBeNull();
  });

  describe("answered after its place was left", () => {
    const PENDING = "Pending" as const;
    const listing = (n: number, waiting: boolean): Listing => ({
      id: `l-${n}`,
      companyId: "co-a",
      buildingName: "[Toà]",
      unitNumber: `A-0${n}`,
      standardStatus: waiting ? PENDING : "Active",
      listPrice: 3_000_000_000,
      listAgentKey: "agent-a",
      version: 1,
    });
    /** The page as the server reads it: the units to call, or the ones asked about again (`waiting`). */
    const page = (shown: number[], waiting: boolean, door: ListingSaveDoor) => {
      const items = shown.map((n) => ({ listing: listing(n, waiting), revealedAt: null }));
      const queue: TodayQueue = waiting
        ? {
            held: 0,
            due: 0,
            items: [],
            reminders: {
              items: items.map((i) => ({ ...i, status: PENDING, days: 9 })),
              kept: items.length,
              asked: 0,
            },
          }
        : {
            held: items.length,
            due: items.length,
            items: items.map((i) => ({ ...i, heldDays: null, reason: "never-confirmed" })),
          };
      return (
        <SessionRoles roles={["ListAgent"]}>
          <TodayScreen
            state={{ kind: "ready", data: { queue } }}
            units={unitsFor(queue)}
            door={door}
            dial={vi.fn()}
          />
        </SessionRoles>
      );
    };
    const on = () =>
      [...document.querySelectorAll<HTMLElement>("[data-listing]")].map((el) =>
        Number(el.dataset.listing!.slice(2)),
      );
    const button = (n: number) =>
      document.querySelector<HTMLElement>(`[data-listing="l-${n}"] button`);
    const start = async (waiting: boolean) => {
      const answers: (() => Promise<void>)[] = [];
      const door: ListingSaveDoor = {
        save: ({ id }) =>
          new Promise((ok) =>
            answers.push(async () => {
              const now = listing(Number(id.slice(2)), waiting);
              const lastConfirmedAt = new Date().toISOString();
              await act(async () =>
                ok({ kind: "saved", listing: { ...now, version: 2, lastConfirmedAt } }),
              );
              await P.settle();
              await P.frame();
            }),
          ),
      };
      const view = render(page([0, 1, 2], waiting, door));
      await P.settle();
      const send = async (n: number) => {
        await P.press(button(n), "the call button");
        const choice = waiting ? '[data-call-outcome="Talked"]' : '[data-call-choice="keep"]';
        await P.press(place()!.querySelector(choice), "the outcome");
        await P.press(say(save), "«Lưu»");
      };
      return {
        answers,
        send,
        again: (shown: number[]) => view.rerender(page(shown, waiting, door)),
      };
    };
    for (const waiting of [false, true])
      describe(waiting ? "the units asked about again" : "the units to call", () => {
        it("another one saved first: that one stays off the list", async () => {
          const { answers, send } = await start(waiting);
          await send(0);
          await quit();
          await send(1);
          expect(answers).toHaveLength(2);
          await answers[1]!();
          expect(on()).toEqual([0, 2]);
          await answers[0]!();
          expect(on(), "the unit saved first is on the list again").toEqual([2]);
        });
        it("the page read again since: a unit that is new on the list stays", async () => {
          const { answers, send, again } = await start(waiting);
          await send(0);
          await quit();
          again([0, 1, 2, 3]);
          await answers[0]!();
          expect(on()).toEqual([1, 2, 3]);
        });
        it("another call open since: the cursor goes back to that unit once it is closed", async () => {
          const { answers, send } = await start(waiting);
          await send(0);
          await quit();
          await P.press(button(2), "the call button");
          await answers[0]!();
          expect(place(), "the call open now").not.toBeNull();
          await quit();
          expect(document.activeElement).toBe(button(2));
        });
        it("nothing open since: the cursor stays where the person put it", async () => {
          const { answers, send } = await start(waiting);
          await send(0);
          await quit();
          button(2)!.focus();
          await answers[0]!();
          expect(document.activeElement).toBe(button(2));
        });
        it("still open: the cursor goes on to the next unit", async () => {
          const { answers, send } = await start(waiting);
          await send(0);
          await answers[0]!();
          expect(on()).toEqual([1, 2]);
          expect(document.activeElement).toBe(button(1));
        });
      });
  });
});
