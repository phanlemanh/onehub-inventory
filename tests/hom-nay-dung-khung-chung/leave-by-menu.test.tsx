// @vitest-environment jsdom
// Row hom-nay-dung-khung-chung (AC-4): signing out and changing the company take the person off the open record too, on Today and
// on the inventory alike. The question comes before the server is asked: who stays has the same session, company and words.
// The links of the shell, the search box and Back are in leave-page.test.tsx and list-record.test.tsx.
import { act, cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { AUTH_BASE_PATH } from "@/modules/identity";
import { leaveCallMode } from "@/modules/listings/ui/record-parts/call-mode-store";

import { AccountMenu } from "../../src/app/(app)/account-menu";
import { CompanySwitch } from "../../src/app/(app)/company-switch";
import Page from "../../src/app/(app)/inventory/page";
import { LOGIN_COPY } from "../../src/app/login/copy";
import * as P from "../support/inventory-page";
import * as T from "./today-list";

const router = vi.hoisted(() => ({ push: vi.fn(), refresh: vi.fn(), replace: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ headers: async () => new Headers() }));
vi.mock("next/navigation", () => ({
  useRouter: () => router,
  usePathname: () => window.location.pathname,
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
vi.mock("../../src/modules/identity/server", () => ({
  currentSession: async () => ({ roles: ["ListAgent", "BuyerAgent"] }),
  sessionDoor: async () => "forbidden",
}));
vi.mock("../../src/modules/sharing/server", () => ({ sentListingIds: async () => [] }));
vi.mock("../../src/app/(app)/inventory-source", async () => {
  const { DATA } = await import("../support/inventory-page");
  return {
    inventorySource: async () => ({ kind: "ready", data: DATA, live: true }),
    standInRole: () => null,
  };
});

const HERE = { id: "co-a", name: "[Tên sàn] A" };
const THERE = { id: "co-b", name: "[Tên sàn] B" };
const COMPANIES = [HERE, THERE];
const LOST = "chữ đang gõ mất";
const SAID = "[Tên] hẹn chiều";

/** What the server was asked to do to the session, in order; it does each. */
let session: string[] = [];
beforeEach(() => {
  T.browser();
  for (const door of Object.values(router)) door.mockClear();
  session = [];
  const pageServer = globalThis.fetch;
  vi.stubGlobal("fetch", (input: RequestInfo | URL, init?: RequestInit) => {
    const { pathname } = new URL(String(input), "http://x");
    if (!pathname.startsWith(AUTH_BASE_PATH)) return pageServer(input, init);
    const { companyId = "" } = JSON.parse(String(init?.body ?? "{}")) as { companyId?: string };
    session.push([init?.method, pathname.slice(AUTH_BASE_PATH.length), companyId].join(" ").trim());
    return Promise.resolve(Response.json({}));
  });
});
afterEach(() => {
  cleanup();
  leaveCallMode();
  vi.unstubAllGlobals();
  window.history.replaceState(null, "", "/");
});

const note = () => document.querySelector<HTMLTextAreaElement>('[data-call-field="note"]');

/** A unit's call, open for its words. */
const SCREENS: Record<string, () => Promise<void>> = {
  "Hôm nay": async () => {
    await T.open();
    await T.pressOn(T.ONE, P.word("RecordOwnerCall"));
  },
  "Bảng hàng": async () => {
    await P.openPage(Page as never);
    await P.press(P.slot("record-call-open"));
  },
};

/** The two places of the shell that change the session, over the screen as in the app. */
const shell = () =>
  render(
    <>
      <CompanySwitch company={HERE} companies={COMPANIES} />
      <AccountMenu
        account={{
          name: "[Tên] A",
          email: "a@example.test",
          company: HERE,
          companies: COMPANIES,
        }}
        labels={{ signIn: P.word("SignIn"), signOut: P.word("SignOut") }}
      />
    </>,
  );

const accountMenu = () => P.press(P.slot("account-menu"), "the account menu");
async function companyInAccountMenu(name: string) {
  await accountMenu();
  await P.press(screen.getByRole("menuitem", { name: LOGIN_COPY.switchCompany }));
  await P.press(await screen.findByRole("menuitemradio", { name }));
}
async function companyInTopBar(name: string) {
  await P.press(P.slot("company-name"), "the name of the company");
  await P.press(await screen.findByRole("menuitemradio", { name }));
}

const MOVED = [`PUT /session/company ${THERE.id}`];
/** Each way out, what it asks the server to do, and that the page then follows. */
const WAYS: Record<string, { go: () => Promise<void>; asked: string[]; follows: () => void }> = {
  "«Đăng xuất»": {
    go: async () => {
      await accountMenu();
      await P.press(screen.getByRole("menuitem", { name: P.word("SignOut") }));
    },
    asked: ["DELETE /session"],
    follows: () => expect(router.replace, "đồng ý rồi mà không đi").toHaveBeenCalledWith("/login"),
  },
  "«Đổi sàn» của menu tài khoản": {
    go: () => companyInAccountMenu(THERE.name),
    asked: MOVED,
    follows: () => expect(router.refresh, "đồng ý rồi mà không đi").toHaveBeenCalled(),
  },
  "tên sàn trên thanh đầu": {
    go: () => companyInTopBar(THERE.name),
    asked: MOVED,
    follows: () => expect(router.refresh, "đồng ý rồi mà không đi").toHaveBeenCalled(),
  },
};
/** Every menu that is drawn: the question hides the ones under it from a screen reader, and a query by role passes them over. */
const openMenus = () => document.querySelectorAll('[role="menu"]').length;

describe.each(Object.entries(SCREENS))(
  "%s · the session changes under an open record",
  (_, open) => {
    it.each(Object.entries(WAYS))(
      "%s: asks before the server is, keeps session and words, and goes once the person agreed",
      async (_way, { go, asked, follows }) => {
        await open();
        shell();
        await P.typeIn(note(), SAID);
        await go();
        expect(session, "đã gọi máy chủ khi chưa hỏi").toEqual([]);
        expect(P.questions(), LOST).toHaveLength(1);
        await waitFor(() => expect(openMenus(), "bảng chọn còn mở dưới câu hỏi").toBe(0));
        await P.stay();
        expect(openMenus(), "ở lại mà bảng chọn che màn").toBe(0);
        expect(session, "ở lại mà phiên vẫn đổi").toEqual([]);
        expect(router.replace).not.toHaveBeenCalled();
        expect(router.refresh).not.toHaveBeenCalled();
        expect(note()?.value, LOST).toBe(SAID);
        expect(document.activeElement, "phím không dùng tiếp được ngay").toBe(note());

        await go();
        expect(P.questions(), "lần sau không hỏi nữa").toHaveLength(1);
        await P.drop();
        expect(session, "đồng ý rồi mà không đi").toEqual(asked);
        await waitFor(follows);
        expect(note(), "bỏ rồi mà chữ còn").toBeNull();
      },
    );

    it.each(Object.entries(WAYS))(
      "%s: nothing typed, goes at once",
      async (_way, { go, asked }) => {
        await open();
        shell();
        await go();
        expect(P.questions(), "chưa gõ gì mà hỏi").toHaveLength(0);
        expect(session).toEqual(asked);
      },
    );

    it.each([
      ["menu tài khoản", companyInAccountMenu],
      ["thanh đầu", companyInTopBar],
    ])(
      "the company being worked in, from %s: nothing to ask, nothing to do",
      async (_place, choose) => {
        await open();
        shell();
        await P.typeIn(note(), SAID);
        await choose(HERE.name);
        await act(async () => {});
        expect(P.questions(), "hỏi khi không rời gì").toHaveLength(0);
        expect(session).toEqual([]);
        expect(note()?.value, LOST).toBe(SAID);
      },
    );
  },
);
