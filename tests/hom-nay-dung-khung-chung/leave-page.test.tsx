// @vitest-environment jsdom
// Row hom-nay-dung-khung-chung, on the inventory page itself: the record frame asks before its page is left with words
// typed in it, as on Today (list-record.test.tsx has every way out of a list). Pinned red message: «chữ đang gõ mất».
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { UnitJump } from "@/modules/listings/ui";
import { leaveCallMode } from "@/modules/listings/ui/record-parts/call-mode-store";

import Page from "../../src/app/(app)/inventory/page";
import { withRouter } from "../support/browser-moves";
import * as P from "../support/inventory-page";

vi.mock("server-only", () => ({}));
const site = vi.hoisted(() => ({ push: (_: string) => {} }));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: (to: string) => site.push(to), refresh: () => {}, replace: () => {} }),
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

/** Where the page was sent, in order: by a link of the shell, or by the search box. */
let went: string[] = [];
/** The moves of the browser that the router heard of: it draws the page anew with each, and the typed words go. */
let heard: string[] = [];
withRouter(() => void heard.push(window.location.search));
beforeEach(() => {
  went = [];
  heard = [];
  site.push = (to) => void went.push(to);
  P.pageBrowser();
});
afterEach(() => {
  cleanup();
  leaveCallMode();
  vi.unstubAllGlobals();
  window.history.replaceState(null, "", "/");
});

const LOST = "chữ đang gõ mất";
const SAID = "[Tên] hẹn chiều";
const noteField = () => document.querySelector<HTMLTextAreaElement>('[data-call-field="note"]');
const priceField = (id: string) => document.getElementById(id) as HTMLInputElement | null;

/** What a person types in on the frame, and where the words are then. */
const TYPED: Record<string, { type: () => Promise<void>; words: () => string | undefined }> = {
  "ghi cuộc gọi": {
    type: async () => {
      await P.press(P.slot("record-call-open"));
      await P.typeIn(noteField(), SAID);
    },
    words: () => noteField()?.value,
  },
  "sửa căn": {
    type: async () => {
      await P.press(P.slot("record-edit"));
      await P.typeIn(priceField("record-edit-listPrice"), "7,77");
    },
    words: () => priceField("record-edit-listPrice")?.value,
  },
  "nháp căn": {
    type: async () => {
      await P.press(P.slot("create-listing"));
      await P.typeIn(priceField("draft-list-price"), "7,77");
    },
    words: () => priceField("draft-list-price")?.value,
  },
};

/** Beside the page: a link that also does something of its own when pressed, as those of the second column do. */
function Shell() {
  return (
    <a
      href="/contacts"
      onClick={(event) => {
        event.preventDefault();
        went.push("/contacts");
      }}
    >
      Người liên hệ
    </a>
  );
}

const search = async () => {
  await act(async () => void fireEvent.keyDown(document.body, { key: "k", metaKey: true }));
  const box = document.querySelector<HTMLInputElement>('[data-slot="command-input"]')!;
  await act(async () => void fireEvent.change(box, { target: { value: "Z-99" } }));
  await act(async () => void fireEvent.keyDown(box, { key: "Enter" }));
  await P.settle();
};
const back = async () => {
  await act(async () => {
    window.history.back();
    for (let i = 0; i < 6; i++) await new Promise((done) => setTimeout(done, 0));
  });
  await P.settle();
};

/** `gone`: the page went where it was sent. Back from the draft goes to the record it was opened over. */
const WAYS: Record<string, { go: () => Promise<void>; gone: (from: string) => boolean }> = {
  "một liên kết của khung": {
    go: () => P.press(screen.getByText("Người liên hệ")),
    gone: () => went.join() === "/contacts",
  },
  "ô tìm trên thanh đầu": {
    go: search,
    gone: () => went.join() === "/inventory?unit=Z-99",
  },
  "Lùi của trình duyệt": {
    go: back,
    gone: (from) => P.recordShown() === (from === "nháp căn" ? P.HERE : null) && !P.draftShown(),
  },
};

async function open() {
  // The entry under the page, which Back would go to.
  window.history.replaceState(null, "", "/inventory");
  window.history.pushState(null, "", `/inventory?record=${P.HERE}`);
  await P.openPage(Page as never);
  render(
    <>
      <Shell />
      <UnitJump
        rows={[]}
        words={{ unit: "Căn", building: "Toà", subdivision: "Dự án", inventory: "Bảng hàng" }}
      />
    </>,
  );
}

describe("the inventory page · leaving it with words typed in the open record", () => {
  for (const [place, { type, words }] of Object.entries(TYPED))
    for (const [way, { go, gone }] of Object.entries(WAYS))
      it(`${place} · ${way}: asks, keeps the words, and goes once the person agreed`, async () => {
        await open();
        await type();
        const typed = words();
        const at = window.location.search;
        expect(typed).toBeTruthy();
        await go();
        expect(P.questions(), LOST).toHaveLength(1);
        expect([went, heard], LOST).toEqual([[], []]);
        expect(window.location.search).toBe(at);
        await P.stay();
        expect(words(), LOST).toBe(typed);
        await go();
        expect(P.questions(), "lần sau không hỏi nữa").toHaveLength(1);
        await P.drop();
        await act(() => new Promise<void>((done) => setTimeout(done, 20)));
        expect(gone(place), "đồng ý rồi mà không đi").toBe(true);
      });

  for (const [way, { go, gone }] of Object.entries(WAYS))
    it(`nothing typed · ${way}: goes at once`, async () => {
      await open();
      await go();
      expect(P.questions()).toHaveLength(0);
      expect(gone("hồ sơ")).toBe(true);
    });

  it("an item of a menu: the menu closes, the question stands alone, and the link is still followed", async () => {
    await open();
    await TYPED["ghi cuộc gọi"]!.type();
    render(
      <DropdownMenu>
        <DropdownMenuTrigger>Tài khoản</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem render={<a href="/login" />}>Đăng nhập</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>,
    );
    await act(async () => void fireEvent.click(screen.getByRole("button", { name: "Tài khoản" })));
    const link = screen.getByRole("menuitem", { name: "Đăng nhập" });
    // jsdom follows no link to another page: a press nobody held back is one the browser follows.
    link.addEventListener("click", (event) => {
      if (!event.defaultPrevented) went.push("/login");
      event.preventDefault();
    });
    await P.press(link);
    await P.frame();
    expect(P.questions(), LOST).toHaveLength(1);
    expect(screen.queryByRole("menuitem"), "bảng chọn còn mở dưới câu hỏi").toBeNull();
    expect(went, LOST).toEqual([]);
    await P.drop();
    expect(went, "đồng ý rồi mà không đi").toEqual(["/login"]);
  });
});
