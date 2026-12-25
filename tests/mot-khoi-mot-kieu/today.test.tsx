// @vitest-environment jsdom
// Record canh-mot-khoi-mot-kieu (row NQ-B), E2 on Today: the call sheet left while its call saves and opened again on
// the same unit sends after that call, over the version it leaves.
import { cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { SessionRoles } from "@/modules/identity/ui";
import { CALL_COPY } from "@/modules/listings/ui/record-parts/call-copy";
import { TodayScreen } from "@/modules/workspace/ui/today-screen";

import * as P from "../support/inventory-page";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }));
vi.mock("@/components/templates/notify", () => ({ notify: vi.fn(), notifyResult: vi.fn() }));

beforeEach(() => {
  P.pageBrowser();
  sessionStorage.clear();
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it("a call sent again from Today while the first one saves waits its turn, and is saved", async () => {
  const server = P.keepServer();
  const items = P.DATA.current.slice(0, 3).map((listing) => ({
    listing,
    heldDays: null,
    reason: "never-confirmed" as const,
    revealedAt: null,
  }));
  render(
    <SessionRoles roles={["ListAgent"]}>
      <TodayScreen
        state={{ kind: "ready", data: { queue: { held: 3, due: 3, items } } }}
        dial={vi.fn()}
      />
    </SessionRoles>,
  );
  await P.settle();
  const sheet = () =>
    document.querySelector("[data-call-choice]")?.closest<HTMLElement>('[role="dialog"]') ?? null;
  const say = (text: string) =>
    [...sheet()!.querySelectorAll("button")].find((b) => b.textContent === text);
  const keep = async () => {
    await P.press(document.querySelector(`[data-listing="${P.HERE}"] button`), "the call button");
    await P.press(sheet()!.querySelector('[data-call-choice="keep"]'));
    await P.press(say(CALL_COPY.save), "«Lưu»");
  };
  await keep();
  await P.press(say(CALL_COPY.cancel), "«Thôi»");
  await P.frame();
  expect(sheet()).toBeNull();
  await keep();
  expect(server.sent, "two saves of one listing at once").toHaveLength(1);
  await server.answer();
  await server.answer();
  expect(server.sent.map((s) => s.version)).toEqual([
    server.sent[0]!.version,
    server.sent[0]!.version + 1,
  ]);
  expect(sheet(), "refused as someone else's change").toBeNull();
});
