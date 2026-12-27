// @vitest-environment jsdom
// Row ZL-2: the tab that ends the session, or moves it to another company, tells the other tabs; when the server did not do it,
// nobody is told.
import { renderHook } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { useSwitchCompany } from "@/app/(app)/company-switch";
import { signOut } from "@/app/login/sign-out";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }));
vi.mock("@/components/templates/notify", () => ({ notify: vi.fn() }));

let otherTab: BroadcastChannel;
const heard = vi.fn();
beforeEach(() => {
  heard.mockReset();
  otherTab = new BroadcastChannel("session-changed");
  otherTab.onmessage = heard;
});
afterEach(() => {
  otherTab.close();
  vi.unstubAllGlobals();
});
const server = (status: number) =>
  vi.stubGlobal("fetch", async () => new Response(null, { status }));

const CHANGES: [string, () => Promise<unknown>][] = [
  ["signing out", () => signOut("Đăng xuất")],
  [
    "moving to another company",
    () => renderHook(() => useSwitchCompany("a")).result.current.switchTo("b"),
  ],
];
it.each(CHANGES)("%s is told to the other tabs, and only when it was done", async (_, change) => {
  server(500);
  await change();
  await new Promise((done) => setTimeout(done, 50));
  expect(heard).not.toHaveBeenCalled();
  server(200);
  await change();
  await vi.waitFor(() => expect(heard).toHaveBeenCalledOnce());
});
