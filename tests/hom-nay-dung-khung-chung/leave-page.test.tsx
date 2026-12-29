// @vitest-environment jsdom
// Row hom-nay-dung-khung-chung, on the inventory page itself: the record frame asks before its page is left with words
// typed in it, as on Today (list-record.test.tsx has every way out of a list). Pinned red message: «chữ đang gõ mất».
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { toast } from "sonner";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { openSeededDraftAddress } from "@/components/candidate/data-region";
import { UnitJump } from "@/modules/listings/ui";
import { CALL_COPY, callNotSaved } from "@/modules/listings/ui/record-parts/call-copy";
import { CALL_MODE_COPY } from "@/modules/listings/ui/record-parts/call-mode-copy";
import { leaveCallMode } from "@/modules/listings/ui/record-parts/call-mode-store";

import Page from "../../src/app/(app)/inventory/page";
import { withRouter } from "../support/browser-moves";
import * as P from "../support/inventory-page";

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ headers: async () => new Headers() }));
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
  vi.mocked(toast).mockClear();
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

  // The answer is told on whatever page the person is by then: «bỏ thì mất» would be said of words that are being saved.
  /** A call with words in it, sent; the server answers when the test says so. */
  const savingCall = async () => {
    const answer = P.holdChanges();
    await open();
    await TYPED["ghi cuộc gọi"]!.type();
    await P.press(document.querySelector('[data-call-choice="keep"]'), "«Giữ giá»");
    await P.press(P.slot("call-save"), "«Lưu»");
    return answer;
  };
  /** The server has said this role may not save it: the words still stand there, and no press can keep them. */
  const refusedCall = async () => {
    await (
      await savingCall()
    )(403);
    expect(P.slot("call-failed")?.textContent).toBe(CALL_COPY.failed("refused", P.word));
    expect(noteField()?.value).toBe(SAID);
  };

  /** «toà · mã căn», as what became of a call names it. */
  const called = () => {
    const { buildingName, unitNumber } = P.DATA.current.find((l) => l.id === P.HERE)!;
    return [buildingName, unitNumber].filter(Boolean).join(" · ");
  };
  const told = () => vi.mocked(toast).mock.calls.map(([words]) => words);

  for (const [way, { go, gone }] of Object.entries(WAYS)) {
    it(`a call being saved · ${way}: goes at once, and the saved call is told`, async () => {
      const answer = await savingCall();
      await go();
      expect(P.questions(), "hỏi bỏ chữ của cuộc gọi đang lưu").toHaveLength(0);
      expect(gone("ghi cuộc gọi"), "đang lưu mà không đi được").toBe(true);
      await answer();
      expect(told()).toEqual([CALL_MODE_COPY.saved(called())]);
    });

    it(`a call being saved · ${way}: goes at once, and that it was not is told`, async () => {
      const answer = await savingCall();
      await go();
      expect(P.questions(), "hỏi bỏ chữ của cuộc gọi đang lưu").toHaveLength(0);
      await answer(500);
      expect(told(), "lưu hỏng mà không ai nói").toEqual([
        callNotSaved({ why: "fault" }, called(), P.word),
      ]);
    });

    it(`a call this role may not save · ${way}: goes at once`, async () => {
      await refusedCall();
      await go();
      expect(P.questions(), "hỏi dù vai này không lưu được").toHaveLength(0);
      expect(gone("ghi cuộc gọi"), "bị từ chối vì vai mà không đi được").toBe(true);
    });
  }

  /** The ways out of the record itself, and what is open then: the record, and whether a call is noted in it. */
  const OUT: Record<string, { go: () => Promise<void>; at: [string | null, boolean] }> = {
    "«Đóng»": { go: () => P.closeRecord(), at: [null, false] },
    Esc: {
      go: async () => {
        await act(async () => void fireEvent.keyDown(noteField()!, { key: "Escape" }));
        await P.settle();
      },
      at: [P.HERE, false],
    },
    "một căn khác của bảng": {
      go: () => P.press(document.querySelector(`[data-record-open="${P.AFTER}"]`)),
      at: [P.AFTER, false],
    },
  };
  for (const [way, { go, at }] of Object.entries(OUT))
    it(`a call being saved · ${way}: leaves at once, and the saved call is told`, async () => {
      const answer = await savingCall();
      await go();
      expect(P.questions(), "hỏi bỏ chữ của cuộc gọi đang lưu").toHaveLength(0);
      expect([P.recordShown(), P.slot("call-mode") !== null]).toEqual(at);
      await answer();
      expect(told()).toEqual([CALL_MODE_COPY.saved(called())]);
    });

  it("a call this role may not save: the record closes at once", async () => {
    await refusedCall();
    await P.closeRecord();
    expect(P.questions(), "hỏi dù vai này không lưu được").toHaveLength(0);
    expect(P.recordShown()).toBeNull();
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
    // Not by its role: the question hides what is under it, and such a query passes it over.
    expect(document.querySelector('[role="menu"]'), "bảng chọn còn mở dưới câu hỏi").toBeNull();
    expect(went, LOST).toEqual([]);
    await P.drop();
    expect(went, "đồng ý rồi mà không đi").toEqual(["/login"]);
  });
});

// The browser is on its way back to the page's own entry for a moment, and shows another address meanwhile. What a browser
// draws then (React draws at once in a move of the browser) must be the page as it was. `act` holds every drawing until the
// browser is back, so these moves are made outside it.
describe("the inventory page · drawn while the browser is on its way back", () => {
  const backAtOnce = async () => {
    vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", false);
    window.history.back();
    await new Promise((done) => setTimeout(done, 50));
    vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
    await P.settle();
  };
  /** Back, and the browser is on the page's own entry again: the question still stands. */
  const backAsks = async () => {
    const at = window.location.href;
    await backAtOnce();
    expect(window.location.href, "địa chỉ không về chỗ cũ").toBe(at);
    expect(P.questions(), "câu hỏi tự biến mất").toHaveLength(1);
  };
  /** Another page lies under this one. */
  const openOver = async (under: string, query: string) => {
    window.history.replaceState(null, "", under);
    window.history.pushState(null, "", "/inventory");
    await P.openPage(Page as never, query);
  };

  it("a message typed in the send panel: asks, keeps the words, and goes once the person agreed", async () => {
    await openOver("/", "");
    await P.tick(P.HERE);
    await P.press(P.strip().querySelector("button"), "«Gửi cho khách»");
    const message = () => document.querySelector<HTMLTextAreaElement>("#copy-message");
    await P.typeIn(message(), SAID);
    await backAsks();
    await P.stay();
    expect(message()?.value, LOST).toBe(SAID);
    await backAsks();
    await P.drop();
    await act(() => new Promise<void>((done) => setTimeout(done, 20)));
    expect([message(), P.address().get("gui")], "đồng ý rồi mà không đi").toEqual([null, null]);
  });

  it("a draft opened with a code, and another code typed since: the typed one stays", async () => {
    await openOver("/", "");
    await act(async () => openSeededDraftAddress("ZZ-9"));
    await P.settle();
    const code = () => document.querySelector<HTMLInputElement>("#draft-unit-code");
    expect(code()?.value).toBe("ZZ-9");
    await P.typeIn(code(), "YY-1");
    await P.typeIn(priceField("draft-list-price"), "7,77");
    await backAsks();
    await P.stay();
    expect([code()?.value, priceField("draft-list-price")?.value], LOST).toEqual(["YY-1", "7,77"]);
  });
});
