// @vitest-environment jsdom
// Row hom-nay-dung-khung-chung, beside row hop-hoi-mot-cach-tra-loi: on Today a box of the record that was left while it saved,
// and whose save failed, is told in one notice. Only the Inventory screen keeps the words of such a box, so on Today the notice
// may carry no «Mở lại», no other button, and no word that says the box can be had again. The last cases put that keeper
// around Today: there the button does come, so its absence above is seen and not missed.
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { toast } from "sonner";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { dropWaysBack } from "@/components/candidate/way-back";
import { FRAME_COPY } from "@/components/templates/frame-copy";
import { NoticeRegions } from "@/components/templates/notice-regions";
import { label } from "@/modules/company-config";
import { SessionRoles } from "@/modules/identity/ui";
import { InventoryWaysBack } from "@/modules/listings/ui";
import { DRAFT_COPY } from "@/modules/listings/ui/record-parts/draft-copy";
import { KEEPER_COPY } from "@/modules/listings/ui/record-parts/keeper-copy";
import type { FoundUnit } from "@/modules/listings/unit-search-types";
import type { ListingSaveDoor, SaveOutcome } from "@/modules/listings/save-door";
import { TodayScreen } from "@/modules/workspace/ui/today-screen";

import * as P from "../support/inventory-page";
import * as T from "./today-list";

const router = vi.hoisted(() => ({ push: vi.fn(), refresh: vi.fn(), replace: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("next/navigation", () => ({ useRouter: () => router }));
vi.mock("../../src/modules/company-config/server", () => ({ myFeeSchedule: async () => null }));
vi.mock("../../src/modules/identity/server", () => ({ currentSession: async () => null }));
vi.mock("../../src/modules/sharing/server", () => ({ sentListingIds: async () => [] }));
vi.mock("../../src/app/(app)/inventory-source", () => ({
  inventorySource: async () => ({ kind: "unreadable" }),
}));

const PEOPLE = [
  { userId: "b1", name: "[Tên] A" },
  { userId: "b2", name: "[Tên] B" },
];
const FREE = {
  kind: "unit",
  unitKey: "k-1260",
  upi: "upi-1260",
  unitNumber: "S1.05-1260",
  buildingName: "S1.05",
  subdivisionName: "[MAU] Khu A",
  propertySubType: "Condominium",
} satisfies FoundUnit;

/** The one save on its way: a listing at the door, or a keeper over HTTP. */
let answer: ((now: unknown) => void) | null = null;
const held = <A,>() => new Promise<A>((ok) => (answer = ok as (now: unknown) => void));
const door: ListingSaveDoor = { save: () => held<SaveOutcome>() };

beforeEach(() => {
  T.browser();
  P.doors.units = [FREE];
  answer = null;
  const page = globalThis.fetch;
  vi.stubGlobal(
    "fetch",
    vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const { pathname } = new URL(String(input), "http://x");
      if (pathname.endsWith("/imports/list-agents")) return Response.json(PEOPLE);
      if (!pathname.endsWith("/list-agent")) return page(input, init);
      if (init?.method !== "PATCH") return Response.json({ keeper: PEOPLE[1] });
      const now = await held<Response | "cut">();
      if (now === "cut") throw new TypeError("Failed to fetch");
      return now;
    }),
  );
});
afterEach(() => {
  act(() => {
    dropWaysBack();
    toast.dismiss();
  });
  cleanup();
  vi.unstubAllGlobals();
  window.history.replaceState(null, "", "/");
});

/** Today with the record of its first unit open, for a person who may do both. */
async function today(kept: boolean) {
  window.history.replaceState(null, "", `/?record=${T.ONE}`);
  const queue = T.queueOf(T.ONE, T.TWO, T.THREE);
  const page = (
    <TodayScreen
      state={{ kind: "ready", data: { queue } }}
      units={T.unitsFor(queue, T.ONE)}
      door={door}
      dial={() => {}}
      asks={T.ASKS}
      company="[Tên sàn]"
    />
  );
  render(
    <>
      <SessionRoles roles={["ListAgent", "TeamLead"]}>
        {kept ? (
          <InventoryWaysBack
            savedViews={null}
            viewLabels={{} as Parameters<typeof InventoryWaysBack>[0]["viewLabels"]}
            rows={T.DATA.current}
          >
            {page}
          </InventoryWaysBack>
        ) : (
          page
        )}
      </SessionRoles>
      <NoticeRegions label="Thông báo" />
    </>,
  );
  await P.settle();
  expect(P.recordShown()).toBe(T.ONE);
}
const box = () =>
  document.querySelector<HTMLElement>('[role="dialog"]:not([data-closed], [aria-modal="false"])');
const notices = () => [
  ...document.querySelectorAll<HTMLElement>('[data-sonner-toast]:not([data-removed="true"])'),
];
async function item(name: string) {
  await P.press(P.slot("record-more")?.querySelector("button"), "«…» of the record");
  await P.press(await screen.findByRole("menuitem", { name }));
}

const UNIT = T.codeOf(T.ONE);
const BOXES = {
  "Đổi người giữ căn": {
    fill: async () => {
      await item(KEEPER_COPY.changeItem());
      const field = await waitFor(() => {
        const at = box()?.querySelector<HTMLElement>('[id="keeper-change-agent"]');
        expect(at).toBeTruthy();
        return at!;
      });
      await P.press(field, "the select");
      const option = await screen.findByRole("option", { name: "[Tên] A" });
      await act(() => new Promise((r) => setTimeout(r, 400)));
      // The whole press of a mouse: the list chooses by it, not by a click alone.
      await act(async () => {
        fireEvent.pointerDown(option, { pointerType: "mouse" });
        fireEvent.mouseDown(option);
        fireEvent.pointerUp(option, { pointerType: "mouse" });
        fireEvent.mouseUp(option);
        fireEvent.click(option);
      });
      await P.settle();
    },
    about: UNIT,
    fails: {
      "người nhận bị khoá": () => Response.json({ error: "recipient-locked" }, { status: 409 }),
      "người khác vừa đổi": () =>
        Response.json({ error: "changed", keeper: { name: "[Tên] B" } }, { status: 409 }),
      "máy chủ lỗi": () => Response.json({}, { status: 500 }),
      "mất mạng": () => "cut",
      "thiếu quyền": () => Response.json({}, { status: 403 }),
      "hết phiên": () => Response.json({}, { status: 401 }),
    },
  },
  "Gắn sang căn khác": {
    fill: async () => {
      await item(DRAFT_COPY.moveToOtherUnit(label("Unit")));
      await P.typeIn(document.getElementById("move-unit-code"), FREE.unitNumber);
      await waitFor(() => expect(P.slot("draft-place-text", box()!)).toBeTruthy(), {
        timeout: 3000,
      });
    },
    about: FREE.unitNumber,
    fails: {
      "căn đã có tin": () => ({
        kind: "invalid",
        why: { rule: "unit-open", unitNumber: FREE.unitNumber },
      }),
      "người khác vừa đổi": () => ({ kind: "conflict" }),
      "máy chủ lỗi": () => ({ kind: "fault" }),
      "mất mạng": () => ({ kind: "offline" }),
      "thiếu quyền": () => ({ kind: "refused" }),
      "hết phiên": () => ({ kind: "expired" }),
    },
  },
} as const;

async function leftAndFailed(name: keyof typeof BOXES, give: () => unknown, kept = false) {
  await today(kept);
  await BOXES[name].fill();
  await P.press(box()?.querySelector('[type="submit"]'), "the button that saves");
  expect(answer, "the save is on its way").not.toBeNull();
  await P.press(
    [...box()!.querySelectorAll("button")].find((b) => b.textContent === FRAME_COPY.confirm.cancel),
    "«Thôi»",
  );
  await waitFor(() => expect(box(), "the box left").toBeNull());
  expect(P.questions(), "asked while it saves").toHaveLength(0);
  await act(async () => answer!(give()));
  await P.settle();
  await P.frame();
  await P.settle();
}

/** What each notice says of the save: a notice of any other outcome, a save that went through above all, is not taken for it. */
const SAYS: Record<keyof typeof BOXES, Record<string, RegExp>> = {
  "Đổi người giữ căn": {
    "người nhận bị khoá": /\[Tên\] A vừa bị khoá — chọn người khác/,
    "người khác vừa đổi": /vừa được đổi cho \[Tên\] B/,
    "máy chủ lỗi": /Chưa đổi được người giữ/,
    "mất mạng": /Chưa gửi được/,
    "thiếu quyền": /Không đủ quyền làm việc này/,
    "hết phiên": /Chưa đổi được người giữ/,
  },
  "Gắn sang căn khác": {
    "căn đã có tin": /đã có tin đang mở/,
    "người khác vừa đổi": /Chưa lưu .*vừa đổi từ chỗ khác/,
    "máy chủ lỗi": /Chưa lưu được .*máy chủ báo lỗi/,
    "mất mạng": /Chưa lưu được .*mất kết nối mạng/,
    "thiếu quyền": /Không đủ quyền làm việc này/,
    "hết phiên": /Chưa lưu được .*phiên đăng nhập đã hết/,
  },
};

/** Words that say what was typed is still there, or that a button of the box can be pressed. */
const PROMISES = /mở lại|còn nguyên|giữ lại|bấm «|bấm lại/i;

const CASES = Object.entries(BOXES).flatMap(([name, { fails }]) =>
  Object.entries(fails).map(([why, give]) => [name as keyof typeof BOXES, why, give] as const),
);

/** All but the one save whose notice is known to be wrong: it has a case of its own, «KNOWN FAULT» (decision d-20261228T160236Z-59). */
const ASKED = CASES.filter(([name, why]) => !(name === "Đổi người giữ căn" && why === "mất mạng"));

describe("a box left while it saves, on Today", () => {
  it.each(CASES)("%s, %s: told once, with no button", async (name, why, give) => {
    await leftAndFailed(name, give);
    expect(notices(), "told once").toHaveLength(1);
    const said = notices()[0]!;
    expect(screen.queryAllByRole("button", { name: FRAME_COPY.reopen })).toHaveLength(0);
    expect(said.querySelectorAll("button, a"), "a button in the notice").toHaveLength(0);
    if (why !== "thiếu quyền") expect(said.textContent).toContain(BOXES[name].about);
    expect(said.textContent, "does not say why it was not saved").toMatch(SAYS[name][why]!);
  });
  it.each(ASKED)("%s, %s: no word of having the box again", async (name, _why, give) => {
    await leftAndFailed(name, give);
    expect(notices()[0]!.textContent).not.toMatch(PROMISES);
  });
  /**
   * A known fault, and not how it should be: the box is gone, and the notice says to press again. It should say that the change
   * was not saved, with no word of pressing again, as the cases above ask. Red once the words are mended: take this case out then,
   * and ask all of `CASES` above. Red too when the box or the notice does not come.
   */
  it("KNOWN FAULT, Đổi người giữ căn, mất mạng: the notice still says to press again, and should not", async () => {
    await leftAndFailed("Đổi người giữ căn", BOXES["Đổi người giữ căn"].fails["mất mạng"]);
    expect(notices(), "told once").toHaveLength(1);
    expect(notices()[0]!.textContent).toContain("kiểm tra mạng rồi bấm lại");
  });
  it.each(Object.keys(BOXES) as (keyof typeof BOXES)[])(
    "%s: the button would be seen, were the words kept",
    async (name) => {
      await leftAndFailed(name, BOXES[name].fails["máy chủ lỗi"], true);
      expect(screen.queryAllByRole("button", { name: FRAME_COPY.reopen })).toHaveLength(1);
    },
  );
});
