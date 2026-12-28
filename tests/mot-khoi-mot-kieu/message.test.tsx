// @vitest-environment jsdom
// Record canh-mot-khoi-mot-kieu (row NQ-B), E3: the «Gửi cho khách» panel, in the app's real record panel, asks
// «Bỏ thay đổi?» before it drops an edited message that «Chép tất cả» has not taken. The buttons that open a new unit
// are stand-ins here that call the same openers; the real buttons are pressed in page.test.tsx.
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { typedColumn } from "@/components/candidate/column-kind";
import {
  DataRegion,
  openDraftAddress,
  openSeededDraftAddress,
  type GridRow,
} from "@/components/candidate/data-region";
import { useRowPick } from "@/components/candidate/row-pick";
import { FRAME_COPY } from "@/components/templates/frame-copy";
import { SessionRoles } from "@/modules/identity/ui";
import { InventorySend, SEND_COPY } from "@/modules/sharing/ui";
import { COPY_COPY, defaultCopyMessage } from "@/modules/sharing/ui/copy-text";

import { pageSend, sendListing } from "../support/send-units";
import { tallGridViewport } from "../virtual-viewport";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: () => {}, refresh: () => {}, replace: () => {} }),
  usePathname: () => "/inventory",
  useSearchParams: () => new URLSearchParams(""),
}));
vi.mock("sonner", () => ({
  toast: Object.assign(vi.fn(), { error: vi.fn(), success: vi.fn() }),
}));

beforeAll(() => {
  tallGridViewport();
  Element.prototype.getAnimations ??= () => [];
  Element.prototype.scrollIntoView ??= () => {};
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
  window.matchMedia = ((query: string) => ({
    matches: false,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    onchange: null,
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
  Object.defineProperty(window, "innerWidth", { configurable: true, value: 1440 });
});

const u = "căn";
const PAGE = pageSend([
  sendListing("a", "1101", "[Tòa A]", { bedroomsTotal: 2, livingArea: 70 }),
  sendListing("b", "1102", "[Tòa A]", { bedroomsTotal: 2, livingArea: 72 }),
]);
const COLUMNS = [typedColumn({ field: "Listing.unitNumber", header: "Căn" })];
const ROWS: GridRow[] = [
  { id: "a", "Listing.unitNumber": "1101" },
  { id: "b", "Listing.unitNumber": "1102" },
];

let copied: string[];
let shared: string[];
let clipboard: "takes" | "blocked";
beforeEach(() => {
  copied = [];
  shared = [];
  clipboard = "takes";
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => new Response(JSON.stringify({ photos: [] }), { status: 200 })),
  );
  vi.stubGlobal("navigator", {
    ...navigator,
    userAgent: navigator.userAgent,
    clipboard: {
      writeText: async (text: string) => {
        if (clipboard === "blocked") throw new Error("blocked");
        copied.push(text);
      },
    },
    share: async (data: { text?: string }) => void shared.push(data.text ?? ""),
    canShare: () => true,
  });
  window.history.replaceState(null, "", "/inventory");
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  window.history.replaceState(null, "", "/");
});

function Grid() {
  const pick = useRowPick()!;
  return (
    <>
      <button onClick={() => pick.toggle("a")}>tick</button>
      <button onClick={() => pick.toggle("b")}>tick another</button>
      <button onClick={() => openDraftAddress()}>add</button>
      <button onClick={() => openSeededDraftAddress("ZZ-9")}>add from the row</button>
      {pick.strip}
      <DataRegion
        title="Vùng"
        columns={COLUMNS}
        rows={ROWS}
        status="ready"
        record={{
          render: (row) => ({ title: row.id, body: <p data-testid="record">{row.id}</p> }),
          draft: () => pick.draft ?? { title: "", body: null },
        }}
      />
    </>
  );
}

const settle = () => act(() => new Promise<void>((ok) => setTimeout(ok, 0)));
const frame = () => act(() => new Promise<void>((ok) => requestAnimationFrame(() => ok())));
const press = async (el: Element | null | undefined) => {
  expect(el, "the element to press").toBeTruthy();
  await act(async () => {
    fireEvent.click(el!);
  });
  await settle();
};
const strip = () => within(document.querySelector<HTMLElement>('[data-place="strip"]')!);
const send = (n = 1) => press(strip().getByRole("button", { name: SEND_COPY.sendToCustomer(n) }));
const box = () => document.querySelector<HTMLTextAreaElement>("textarea#copy-message")!;
const panelOpen = () => document.querySelector('[data-slot="copy-panel"]') !== null;
const inAddress = () => new URLSearchParams(window.location.search).has("gui");
const type = (text: string) =>
  act(async () => {
    box().focus();
    fireEvent.change(box(), { target: { value: text } });
  });
const button = (name: string) => press(screen.getByRole("button", { name }));
const asks = () => screen.queryByRole("alertdialog", { name: FRAME_COPY.discard.title });
const stay = () => button(FRAME_COPY.discard.stay);
const drop = () => button(FRAME_COPY.discard.discard);

async function open() {
  render(
    <SessionRoles roles={["BuyerAgent"]}>
      <InventorySend units={PAGE.units} notSendable={PAGE.notSendable} unitWord={u} live>
        <Grid />
      </InventorySend>
    </SessionRoles>,
  );
  await settle();
  await press(screen.getByText("tick"));
  await reopen();
}
/** «Bỏ chọn» takes the tick away with the panel. */
const tickAgain = async () => {
  if (!document.querySelector('[data-place="strip"]')) await press(screen.getByText("tick"));
};
/** Opens the panel; this device shares files, so the message is folded until asked for. */
async function reopen() {
  await send();
  expect(panelOpen(), "the send panel is open").toBe(true);
  if (!box()) await button(COPY_COPY.addMessage);
}

const DEFAULT = defaultCopyMessage(1, u);
const TYPED = "Chào anh/chị [Tên], em gửi căn hôm trước:";

const inDraft = (code: string | null = null) => {
  const at = new URLSearchParams(window.location.search);
  return !inAddress() && at.get("them") === "1" && at.get("code") === code;
};
/** The message as the panel shows it while its field is folded: only one that was edited is shown. */
const shownMessage = () => screen.queryByText(TYPED);

const WAYS: Record<string, { go: () => Promise<void>; then: () => boolean }> = {
  "×": {
    go: () => press(document.querySelector('[data-slot="record-panel-close"]')),
    then: () => !inAddress(),
  },
  Esc: {
    go: async () => {
      await act(async () => {
        box().focus();
        fireEvent.keyDown(box(), { key: "Escape" });
      });
      await settle();
    },
    then: () => !inAddress(),
  },
  "mở hồ sơ căn khác": {
    go: () => press(document.querySelector('[data-record-open="b"]')),
    then: () => screen.queryByTestId("record")?.textContent === "b",
  },
  "Thêm căn": {
    go: () => press(screen.getByText("add")),
    then: () => inDraft(),
  },
  "dòng thêm ở cuối lưới": {
    go: () => press(screen.getByText("add from the row")),
    then: () => inDraft("ZZ-9"),
  },
  "Bỏ chọn": {
    go: () => press(strip().getByRole("button", { name: SEND_COPY.clear })),
    then: () => !inAddress() && document.querySelector('[data-place="strip"]') === null,
  },
  "Gửi cho khách lần nữa": {
    go: () => send(),
    then: () => panelOpen() && !box() && shownMessage() === null,
  },
};

const ASKING: Record<string, () => Promise<void>> = {
  "đã sửa": () => type(TYPED),
  "chép bị chặn": async () => {
    await type(TYPED);
    clipboard = "blocked";
    await button(COPY_COPY.copyAll);
    expect(copied).toEqual([]);
  },
  "chỉ chép một căn": async () => {
    await type(TYPED);
    await button(COPY_COPY.copyOne);
    expect(copied, "one unit was copied, without the message").toEqual([
      PAGE.units.a!.copyText ?? "",
    ]);
  },
  "chỉ gửi một căn": async () => {
    await type(TYPED);
    await button(COPY_COPY.share);
    expect(shared, "one unit was sent, without the message").toEqual([
      PAGE.units.a!.copyText ?? "",
    ]);
  },
};
const AT_ONCE: Record<string, () => Promise<void>> = {
  "chưa sửa": async () => {},
  "sửa rồi trả về": async () => {
    await type(TYPED);
    await type(DEFAULT);
  },
  "đã «Chép tất cả»": async () => {
    await type(TYPED);
    await button(COPY_COPY.copyAll);
    expect(copied.at(-1), "«Chép tất cả» takes the message").toContain(TYPED);
  },
};

describe("message · every way out of the send panel", () => {
  for (const [way, { go, then }] of Object.entries(WAYS)) {
    for (const [name, before] of Object.entries(ASKING))
      it(`${way} · ${name}: asks once, stays with the message, then goes`, async () => {
        await open();
        await before();
        await go();
        const lost = name.startsWith("chỉ")
          ? "the message was dropped though only a unit was copied"
          : `typed message lost on ${way} without asking`;
        const asked = asks();
        expect(asked, lost).not.toBeNull();
        expect(asked!.textContent).toContain(FRAME_COPY.discard.why);
        await stay();
        await frame();
        expect(box().value, "«Ở lại» keeps the message").toBe(TYPED);
        expect(document.activeElement, "«Ở lại» gives the focus back").toBe(box());

        await go();
        await drop();
        expect(then(), `«Bỏ thay đổi» goes on with ${way}`).toBe(true);

        await tickAgain();
        await reopen();
        expect(box().value, "the dropped message is back to the default").toBe(DEFAULT);
        await go();
        expect(asks(), "asked again about a dropped message").toBeNull();
        expect(then()).toBe(true);
      });
    for (const [name, before] of Object.entries(AT_ONCE))
      it(`${way} · ${name}: goes at once`, async () => {
        await open();
        await before();
        await go();
        expect(asks(), "asked though nothing would be lost").toBeNull();
        expect(then()).toBe(true);
      });
  }

  it("a dropped message does not come back with the browser's Back, and is not asked about again", async () => {
    await open();
    await type(TYPED);
    await WAYS["mở hồ sơ căn khác"]!.go();
    await drop();
    await frame();
    expect(inAddress()).toBe(false);
    // Back opens the panel by its address alone, without a new press on «Gửi cho khách».
    await act(async () => {
      const back = new Promise((ok) => window.addEventListener("popstate", ok, { once: true }));
      window.history.back();
      await back;
    });
    await settle();
    expect(panelOpen() && inAddress(), "Back is in the send panel").toBe(true);
    await WAYS["×"]!.go();
    expect(asks(), "asked again about a dropped message").toBeNull();
    expect(inAddress()).toBe(false);
  });

  it("asked, Back, a record opened: no question about the message comes up over it", async () => {
    await open();
    await type(TYPED);
    await WAYS["×"]!.go();
    expect(asks()).not.toBeNull();
    await act(async () => {
      const back = new Promise((ok) => window.addEventListener("popstate", ok, { once: true }));
      window.history.back();
      await back;
    });
    await settle();
    expect(inAddress(), "Back left the send panel").toBe(false);
    expect(asks()).toBeNull();
    await WAYS["mở hồ sơ căn khác"]!.go();
    expect(asks(), "the question about the message came up over a record").toBeNull();
    expect(WAYS["mở hồ sơ căn khác"]!.then()).toBe(true);
  });

  it("a message changed again after «Chép tất cả» is asked about again", async () => {
    await open();
    await type(TYPED);
    await button(COPY_COPY.copyAll);
    await type(`${TYPED} thêm`);
    await WAYS["×"]!.go();
    expect(asks(), "typed message lost on × without asking").not.toBeNull();
  });

  it("the message copied in one opening, typed again in the next, is asked about", async () => {
    await open();
    await type(TYPED);
    await button(COPY_COPY.copyAll);
    await WAYS["×"]!.go();
    expect(asks()).toBeNull();
    expect(inAddress()).toBe(false);
    await frame();
    await reopen();
    await type(TYPED);
    await WAYS["×"]!.go();
    expect(asks(), "a message of this opening was taken for one copied in the last").not.toBeNull();
  });

  it("a unit taken out changes the default sentence, not what counts as typed", async () => {
    for (const typed of [true, false]) {
      await open();
      await WAYS["×"]!.go();
      await press(screen.getByText("tick another"));
      await send(2);
      if (!box()) await button(COPY_COPY.addMessage);
      expect(box().value).toBe(defaultCopyMessage(2, u));
      if (typed) await type(TYPED);
      await button(COPY_COPY.removeLabel("1102", u));
      expect(box().value).toBe(typed ? TYPED : DEFAULT);
      await WAYS["×"]!.go();
      if (typed) expect(asks(), "typed message lost on × without asking").not.toBeNull();
      else expect(asks(), "asked though nothing would be lost").toBeNull();
      cleanup();
      window.history.replaceState(null, "", "/inventory");
    }
  });
});
