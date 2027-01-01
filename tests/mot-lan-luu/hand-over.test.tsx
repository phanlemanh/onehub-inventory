// @vitest-environment jsdom
// Row mot-lan-luu-mot-dong (E3): the press of a call reaches the save door through the grid's one write, which carries
// nothing but the change. On the inventory page itself, over the real save door: whose save leaves with which press.
import { cleanup } from "@testing-library/react";
import { toast } from "sonner";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { httpSaveDoor } from "@/modules/listings/ui/http-save-door";
import { CALL_COPY as C } from "@/modules/listings/ui/record-parts/call-copy";
import { leaveCallMode } from "@/modules/listings/ui/record-parts/call-mode-store";
import { CALL_MODE_COPY as M } from "@/modules/listings/ui/record-parts/call-mode-copy";
import { handPress } from "@/modules/listings/ui/record-parts/call-press-key";

import Page from "../../src/app/(app)/inventory/page";
import * as P from "../support/inventory-page";

import { PressServer } from "./press-server";

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ headers: async () => new Headers() }));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: () => {}, refresh: () => {}, replace: () => {} }),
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

let server: PressServer;
beforeEach(() => {
  P.pageBrowser();
  vi.mocked(toast).mockClear();
  server = new PressServer(new Map(P.DATA.current.map((l) => [l.id, l])));
  const rest = globalThis.fetch;
  vi.stubGlobal("fetch", (input: RequestInfo | URL, init?: RequestInit) =>
    init?.method === "PATCH" ? server.patch(String(input), init) : rest(input, init),
  );
});
afterEach(() => {
  cleanup();
  leaveCallMode();
  vi.unstubAllGlobals();
  window.history.replaceState(null, "", "/");
});

const area = () => document.getElementById("record-edit-livingArea") as HTMLInputElement;
const save = async () => {
  await P.press(P.slot("call-save"));
  await P.frame();
};
async function openCall(pick = "no-answer") {
  await P.press(P.slot("record-call-open"));
  await P.press(P.slot("call-mode")!.querySelector(`[data-call-choice="${pick}"]`));
}
const goTo = async (id: string) => {
  await P.backTo(`/inventory?record=${id}`);
  expect(P.recordShown()).toBe(id);
};
const LEFT = "the press of one save left with another";

describe("the inventory page", () => {
  it("a call, then a box of the same unit, then a call of the next unit: each its own", async () => {
    await P.openPage(Page as never);
    await openCall();
    await save();
    expect(P.slot("call-mode"), "the call is saved").toBeNull();
    await P.press(P.slot("record-edit"));
    await P.typeIn(area(), "77");
    await P.press(P.slot("record-edit-save"));
    await goTo(P.AFTER);
    await openCall();
    await save();
    expect(server.sent.map((s) => s.id)).toEqual([P.HERE, P.HERE, P.AFTER]);
    const [call, box, next] = server.sent;
    expect(call!.key).toMatch(/^[0-9a-f-]{36}$/);
    expect([box!.key, box!.ask], LEFT).toEqual([null, null]);
    expect(next!.key).toMatch(/^[0-9a-f-]{36}$/);
    expect(next!.key, LEFT).not.toBe(call!.key);
  });

  it("pressed again after someone else changed the unit: saved, and an edit behind it does not go over theirs", async () => {
    await P.openPage(Page as never);
    await openCall("keep");
    server.fates = ["lost"];
    await save();
    expect(P.slot("call-failed")?.textContent).toBe(C.pressAgain("offline", M.save));
    server.elsewhere(P.HERE);
    const theirs = server.listings.get(P.HERE);
    server.holds = true;
    await save();
    expect(server.sent[1]!.key, "sent again as another call").toBe(server.sent[0]!.key);
    // The mode is left while the second press is on its way, and a box of the same unit saved behind it.
    await P.press(P.slot("call-cancel"));
    await P.press(P.slot("record-edit"));
    await P.typeIn(area(), "77");
    await P.press(P.slot("record-edit-save"));
    expect(server.sent, "the edit did not wait for the call").toHaveLength(2);
    server.release("answered");
    await P.settle();
    await P.frame();
    const said = vi.mocked(toast).mock.calls.map(([what]) => String(what));
    expect(said.filter((what) => what.startsWith("Đã lưu cuộc gọi"))).toHaveLength(1);
    expect(server.sent, "the edit went over someone else's change").toHaveLength(2);
    expect(server.listings.get(P.HERE)).toBe(theirs);
    expect(server.calls).toHaveLength(1);
  });
});

describe("the save door", () => {
  const sent: RequestInit[] = [];
  const door = httpSaveDoor({
    online: () => true,
    fetch: async (_, init) => {
      sent.push(init!);
      return Response.json({ listing: { id: "l-001", version: 5 } });
    },
  });
  const call = { field: "call", outcome: "NoAnswer", note: "gọi lại sau" } as const;
  const send = (id: string, change: Parameters<typeof door.save>[0]["change"]) =>
    door.save({ id, version: 4, change, at: "2026-12-29T07:05:00Z" });
  const keyOf = (init: RequestInit) => new Headers(init.headers).get("Idempotency-Key");
  beforeEach(() => void (sent.length = 0));

  it("a press is taken once, by a save of its own unit", async () => {
    handPress("l-001", { key: "press-1", ask: "another", unheard: 0 });
    await send("l-002", call);
    await send("l-001", call);
    await send("l-001", call);
    expect(sent.map(keyOf), LEFT).toEqual([null, "press-1", null]);
  });
  it("one that was not used by a call is not kept for the next one", async () => {
    handPress("l-001", { key: "press-1", ask: false, unheard: 0 });
    await send("l-001", { field: "listPrice", listPrice: 2_900_000_000 });
    await send("l-001", call);
    expect(sent.map(keyOf), LEFT).toEqual([null, null]);
  });
  it("the body is what a server of before this row takes, whatever the press says", async () => {
    await send("l-001", call);
    handPress("l-001", { key: "press-1", ask: "yes", unheard: 0 });
    await send("l-001", call);
    expect(sent[1]!.body).toBe(sent[0]!.body);
    expect(Object.keys(JSON.parse(String(sent[1]!.body)) as object).sort()).toEqual([
      "change",
      "version",
    ]);
  });
});
