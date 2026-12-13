// @vitest-environment jsdom
// Row 14 (hom-nay), AC-7 and the phone half of AC-11, without a server: one tap on «Gọi» reveals the first owner's
// number once through row 13's door and dials it, the result panel opens and stays open across a reload of the tab, the
// tab keeps only the unit's id and the choice, a unit with no owner's number says so before the tap, offline the button
// is off, and a number revealed from a card moves that card down when its panel closes. The database half is
// tests/e2e-db/hom-nay.spec.ts. Test data only: «[Tên]» and 0900 000 0xx.
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { Listing } from "@/generated/ontology";
import { OwnerDoorProvider, type OwnerDoor, type OwnerWords } from "@/modules/contacts/ui";
import { SessionRoles } from "@/modules/identity/ui";
import type { TodayQueue } from "@/modules/listings";
import { CALL_KEY, keepCall, keptCall } from "@/modules/workspace/ui/call-session";
import { startCall } from "@/modules/workspace/ui/today-phone";
import { TodayScreen } from "@/modules/workspace/ui/today-screen";
import { afterReveal } from "@/modules/workspace/ui/today-state";

import { setWidth } from "./hom-nay-kho";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }));
vi.mock("@/components/templates/notify", () => ({ notify: vi.fn(), notifyResult: vi.fn() }));

const DIGITS = "0900000012";

function listing(n: number, extra: Partial<Listing> = {}): Listing {
  return {
    id: `l-00${n}`,
    companyId: "co-a",
    buildingName: "[Toà]",
    unitNumber: `A-0${n}`,
    standardStatus: "Active",
    listPrice: 3_000_000_000,
    listAgentKey: "agent-a",
    version: 1,
    ...extra,
  };
}

const QUEUE: TodayQueue = {
  held: 4,
  due: 3,
  items: [
    { listing: listing(1), heldDays: null, reason: "never-confirmed", revealedAt: null },
    { listing: listing(2), heldDays: null, reason: "never-confirmed", revealedAt: null },
    { listing: listing(3), heldDays: null, reason: "never-confirmed", revealedAt: null },
  ],
};

const WORDS: OwnerWords = {
  title: "Chủ nhà",
  add: "Thêm chủ nhà",
  reveal: "Hiện số",
  remove: "Bỏ chủ nhà",
  name: "Tên chủ nhà",
  phone: "Số chủ nhà",
  seller: "Bên bán",
  landlord: "Bên cho thuê",
  unit: "Căn",
  erased: "Đã xoá theo yêu cầu",
};

/** A door where l-001 and l-003 have one owner with DIGITS, and l-002 none; it counts what it was asked. */
function fakeDoor(): OwnerDoor & { calls: string[] } {
  const calls: string[] = [];
  const owned = new Set(["l-001", "l-003"]);
  return {
    calls,
    async list(id) {
      calls.push(`list ${id}`);
      return {
        mine: true,
        owners: owned.has(id)
          ? [
              {
                id: `o-${id}`,
                contactId: "c-1",
                fullName: "[Tên]",
                contactType: "Seller",
                phoneTail: "012",
              },
            ]
          : [],
      };
    },
    async reveal(id, ownerId) {
      calls.push(`reveal ${id} ${ownerId}`);
      return { kind: "shown", phones: ["0900 000 012"] };
    },
    add: async () => ({ kind: "refused", why: "fault" }),
    remove: async () => ({ kind: "refused", why: "fault" }),
  };
}

function show(door: OwnerDoor, dial = vi.fn()) {
  render(
    <SessionRoles roles={["ListAgent"]}>
      <OwnerDoorProvider live={false} door={door} words={WORDS}>
        <TodayScreen state={{ kind: "ready", data: { queue: QUEUE } }} dial={dial} />
      </OwnerDoorProvider>
    </SessionRoles>,
  );
  return dial;
}

// `hidden`: while the panel is open, the dialog hides the page behind it from the accessibility tree.
const list = () => screen.getByRole("list", { name: "Gọi chỉnh giá", hidden: true });
const card = (n: number) =>
  list().querySelector<HTMLElement>(`[data-listing="l-00${n}"]`) ?? (null as never);
const order = () =>
  [...list().querySelectorAll<HTMLElement>("[data-listing]")].map((e) => e.dataset["listing"]);

function setOnline(on: boolean) {
  Object.defineProperty(navigator, "onLine", { configurable: true, get: () => on });
  window.dispatchEvent(new Event(on ? "online" : "offline"));
}

beforeEach(() => {
  setWidth(true);
  setOnline(true);
  sessionStorage.clear();
});
afterEach(cleanup);

describe("«Gọi» on a phone (row 14, AC-7)", () => {
  it("goi-3-o: có số — one reveal, the tel: link, the panel opens", async () => {
    const door = fakeDoor();
    const dial = show(door);
    fireEvent.click(within(card(1)).getByRole("button", { name: /^Gọi · / }));
    await screen.findByRole("dialog");
    expect(door.calls.filter((c) => c.startsWith("reveal"))).toEqual(["reveal l-001 o-l-001"]);
    expect(dial).toHaveBeenCalledExactlyOnceWith(`tel:${DIGITS}`);
    expect(screen.getByRole("dialog").textContent).toContain("[Toà] · A-01");
  });

  it("goi-3-o: chưa có số — the card says so before the tap, nothing is revealed, the result can still be recorded", async () => {
    const door = fakeDoor();
    const dial = show(door);
    const button = await within(card(2)).findByRole("button", { name: /^Chưa có số chủ nhà · / });
    fireEvent.click(button);
    await screen.findByRole("dialog");
    expect(door.calls.some((c) => c.startsWith("reveal"))).toBe(false);
    expect(dial).not.toHaveBeenCalled();
    expect(
      within(screen.getByRole("dialog")).getByRole("button", { name: /Giữ giá/ }),
    ).toBeTruthy();
  });

  it("goi-3-o: mất mạng — the button is off and says why, nothing is asked", async () => {
    const door = fakeDoor();
    show(door);
    act(() => setOnline(false));
    const buttons = within(list()).getAllByRole("button", { name: /^Cần mạng để mở số · / });
    expect(buttons).toHaveLength(3);
    for (const b of buttons) expect((b as HTMLButtonElement).disabled).toBe(true);
    expect(door.calls.some((c) => c.startsWith("reveal"))).toBe(false);
  });

  it("goi-tai-lai-giu-ngan: the panel of a kept call opens again after a reload, with its choice", async () => {
    keepCall({ listingId: "l-003", choice: "keep" });
    show(fakeDoor());
    const dialog = await screen.findByRole("dialog");
    expect(dialog.textContent).toContain("[Toà] · A-03");
    expect(
      within(dialog)
        .getByRole("button", { name: /Giữ giá/ })
        .getAttribute("aria-pressed"),
    ).toBe("true");
  });

  it("goi-luu-phien-chi-id: the tab keeps the unit's id and the choice, never a number, a name or a price", async () => {
    show(fakeDoor());
    fireEvent.click(within(card(1)).getByRole("button", { name: /^Gọi · / }));
    const dialog = await screen.findByRole("dialog");
    fireEvent.click(within(dialog).getByRole("button", { name: /Giữ giá/ }));
    const kept = sessionStorage.getItem(CALL_KEY) ?? "";
    expect(JSON.parse(kept)).toEqual({ listingId: "l-001", choice: "keep" });
    for (const k of Object.keys(sessionStorage)) {
      const v = sessionStorage.getItem(k) ?? "";
      expect(v.replace(/\D/g, ""), "goi-luu-phien-chi-id: có số trong phiên").not.toContain(DIGITS);
      expect(v).not.toContain("[Tên]");
      expect(v).not.toContain("3000000000");
    }
  });

  it("da-mo-so-doi-cho-360: a revealed card takes its mark and moves below the others as its panel closes", async () => {
    show(fakeDoor());
    fireEvent.click(within(card(1)).getByRole("button", { name: /^Gọi · / }));
    await screen.findByRole("dialog");
    expect(order()).toEqual(["l-001", "l-002", "l-003"]);
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    await waitFor(() => expect(order()).toEqual(["l-002", "l-003", "l-001"]));
    expect(card(1).textContent).toMatch(/Đã mở số hôm nay · \d\d:\d\d/);
    expect(keptCall()).toBeNull();
  });
});

describe("the call's steps (today-phone.ts)", () => {
  const deps = (door: OwnerDoor | null, online = true) => ({
    door,
    online: () => online,
    dial: vi.fn(),
    now: () => new Date("2026-12-09T02:30:00.000Z"),
  });

  it("offline: nothing is asked", async () => {
    const door = fakeDoor();
    expect(await startCall("l-001", deps(door, false))).toEqual({ kind: "offline" });
    expect(door.calls).toEqual([]);
  });

  it("a refused reveal dials nothing", async () => {
    const door = {
      ...fakeDoor(),
      reveal: async () => ({ kind: "refused" as const, why: "forbidden" as const }),
    };
    const d = deps(door);
    expect(await startCall("l-001", d)).toEqual({ kind: "failed" });
    expect(d.dial).not.toHaveBeenCalled();
  });

  it("a list that failed or is forbidden dials nothing", async () => {
    const door = { ...fakeDoor(), list: async () => "forbidden" as const };
    expect(await startCall("l-001", deps(door))).toEqual({ kind: "failed" });
  });

  it("the number is dialled as digits only", async () => {
    const d = deps(fakeDoor());
    expect(await startCall("l-001", d)).toEqual({
      kind: "dialled",
      at: "2026-12-09T02:30:00.000Z",
    });
    expect(d.dial).toHaveBeenCalledWith(`tel:${DIGITS}`);
  });
});

describe("the tab's kept call (call-session.ts)", () => {
  it("anything that is not a kept call reads as none", () => {
    for (const raw of ["", "{", "null", '{"listingId":""}', '{"choice":"keep"}']) {
      sessionStorage.setItem(CALL_KEY, raw);
      expect(keptCall(), raw).toBeNull();
    }
    sessionStorage.setItem(CALL_KEY, '{"listingId":"l-001","choice":"call-the-owner"}');
    expect(keptCall()).toEqual({ listingId: "l-001", choice: null });
  });

  it("keeps only the two fields, whatever it is given", () => {
    keepCall({ listingId: "l-001", choice: "lower", phone: DIGITS } as never);
    expect(JSON.parse(sessionStorage.getItem(CALL_KEY)!)).toEqual({
      listingId: "l-001",
      choice: "lower",
    });
  });
});

describe("afterReveal (today-state.ts)", () => {
  it("the revealed unit moves below every unit not revealed; the counts stay", () => {
    const next = afterReveal(QUEUE, "l-001", "2026-12-09T02:30:00.000Z", "2026-12-09");
    expect(next.items.map((i) => i.listing.id)).toEqual(["l-002", "l-003", "l-001"]);
    expect(next.items.at(-1)!.revealedAt).toBe("2026-12-09T02:30:00.000Z");
    expect([next.held, next.due]).toEqual([QUEUE.held, QUEUE.due]);
    expect(afterReveal(QUEUE, "l-009", "2026-12-09T02:30:00.000Z", "2026-12-09")).toBe(QUEUE);
  });
});
