// @vitest-environment jsdom
// Row NQ-C, AC-6, on the Today screen itself: the mark of a lost answer lives above the sheet, in the frame of the
// signed-in pages (call-memory.test.tsx holds the frame to it), so closing the sheet and opening it again on the same unit
// still says «look first». Both ways in: «Ghi cuộc gọi» on a wide screen, in the unit's record beside the list, and «Gọi»
// on a phone, which reveals the number, keeps the call for the tab and moves the card when the sheet closes.
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { Listing } from "@/generated/ontology";
import { LABELS, type ConceptCode } from "@/generated/labels";
import { OwnerDoorProvider, type OwnerDoor, type OwnerWords } from "@/modules/contacts/ui";
import type { ListingSaveDoor, SaveOutcome, TodayQueue } from "@/modules/listings";
import { SessionRoles } from "@/modules/identity/ui";
import { CALL_COPY as C } from "@/modules/listings/ui/record-parts/call-copy";
import { LostCallMemory } from "@/modules/listings/ui/record-parts/call-lost";
import { CALL_MODE_COPY } from "@/modules/listings/ui/record-parts/call-mode-copy";
import { TodayScreen } from "@/modules/workspace/ui/today-screen";

import { setWidth } from "../hom-nay-kho";
import { callIn, leaveRecord, quietServer, unitsFor } from "../support/today-units";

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

const w = (code: ConceptCode) => (LABELS[code] as { pref: string }).pref;
const unit = (n: number): Listing => ({
  id: `l-00${n}`,
  companyId: "co-a",
  buildingName: "[Toà]",
  unitNumber: `A-0${n}`,
  standardStatus: "Active",
  listPrice: 3_000_000_000,
  listAgentKey: "agent-a",
  version: 1,
});
const QUEUE: TodayQueue = {
  held: 2,
  due: 2,
  items: [1, 2].map((n) => ({
    listing: unit(n),
    heldDays: null,
    reason: "never-confirmed",
    revealedAt: null,
  })),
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
  erased: "Xoá theo yêu cầu",
};
/** Every unit has one owner with a number, so a phone reveals and dials it. */
const owners: OwnerDoor = {
  list: async (id) => ({
    mine: true,
    owners: [
      {
        id: `o-${id}`,
        contactId: "c-1",
        fullName: "[Tên]",
        contactType: "Seller",
        phoneTail: "012",
      },
    ],
  }),
  reveal: async () => ({ kind: "shown", phones: ["0900 000 012"] }),
  add: async () => ({ kind: "refused", why: "fault" }),
  remove: async () => ({ kind: "refused", why: "fault" }),
};

/** Where the call is recorded: a phone's sheet, or the unit's record beside the list. */
interface Way {
  button: RegExp;
  save: string;
  /** What holds the call open: the sheet itself, or the record in its call mode. */
  holds: (id: string) => string;
  /** How many Esc leave it: the record is read once its call mode is left. */
  leaves: number;
}

/** Opens the call of one unit, saves «keeps the price» unless told another result, reads what it says, and closes it. */
async function call(id: string, way: Way, pick: "keep" | "no-answer" = "keep"): Promise<string> {
  const card = document.querySelector<HTMLElement>(`[data-listing="${id}"]`)!;
  fireEvent.click(within(card).getByRole("button", { name: way.button }));
  const keep = await screen.findByRole("button", { name: new RegExp(C.choice[pick]) });
  expect(document.querySelectorAll(way.holds(id)), "the one place of the call").toHaveLength(1);
  if (keep.getAttribute("aria-pressed") !== "true") fireEvent.click(keep);
  fireEvent.click(screen.getByRole("button", { name: way.save }));
  const problem = () =>
    document.querySelector("[data-slot=call-problem], [data-slot=call-failed] > p")?.textContent;
  await waitFor(() => expect(problem()).toBeTruthy());
  const said = problem()!;
  // Where the person is: a key is heard by what has the focus.
  for (let i = 0; i < way.leaves; i += 1) {
    await waitFor(() =>
      expect(screen.getByRole("dialog").contains(document.activeElement)).toBe(true),
    );
    fireEvent.keyDown(document.activeElement!, { key: "Escape" });
  }
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  return said;
}

/** The Today screen whose door loses the first answer and refuses the second save. */
function show() {
  const answers: SaveOutcome[] = [{ kind: "offline" }, { kind: "conflict" }];
  const save = vi.fn<ListingSaveDoor["save"]>(async () => answers.shift()!);
  const dial = vi.fn();
  render(
    <SessionRoles roles={["ListAgent"]}>
      <OwnerDoorProvider live={false} door={owners} words={WORDS}>
        <LostCallMemory>
          <TodayScreen
            state={{ kind: "ready", data: { queue: QUEUE } }}
            units={unitsFor(QUEUE)}
            door={{ save }}
            dial={dial}
          />
        </LostCallMemory>
      </OwnerDoorProvider>
    </SessionRoles>,
  );
  return { dial, ids: () => save.mock.calls.map(([r]) => r.id) };
}

beforeEach(() => {
  sessionStorage.clear();
  quietServer();
});
afterEach(() => {
  cleanup();
  leaveRecord();
  vi.unstubAllGlobals();
});

const BESIDE: Way = {
  button: /^Ghi cuộc gọi · /,
  save: CALL_MODE_COPY.save,
  holds: callIn,
  leaves: 2,
};
const SHEET: Way = {
  button: /^Gọi · /,
  save: C.save,
  holds: () => '[data-slot="sheet-content"][data-side="bottom"]',
  leaves: 1,
};

describe.each([
  { at: "wide screen", phone: false, way: BESIDE, dials: 0 },
  { at: "phone", phone: true, way: SHEET, dials: 2 },
])("Today, $at", ({ phone, way, dials }) => {
  beforeEach(() => setWidth(phone));

  it("the same unit opened again after a lost answer, with another result: look at the history first, nothing sent", async () => {
    const today = show();
    await call("l-001", way);
    const said = await call("l-001", way, "no-answer");
    expect(said, "Today asked to save again a call that may be saved").toContain("Lịch sử");
    expect(today.ids()).toEqual(["l-001"]);
    expect(today.dial).toHaveBeenCalledTimes(dials);
  });

  // Row mot-lan-luu-mot-dong: the server looks for the very press first, so a refusal says that it never kept it.
  it("the same words saved again after a lost answer, and refused: says the unit changed elsewhere", async () => {
    const today = show();
    await call("l-001", way);
    const said = await call("l-001", way);
    expect(today.ids()).toEqual(["l-001", "l-001"]);
    expect(today.dial).toHaveBeenCalledTimes(dials);
    expect(said, "the server never kept it").toBe(C.failed("conflict", w));
  });

  it("control: another unit refused after a lost answer says it changed elsewhere", async () => {
    const today = show();
    await call("l-001", way);
    const said = await call("l-002", way);
    expect(today.ids()).toEqual(["l-001", "l-002"]);
    expect(said, "another unit told as a lost answer").toBe(C.failed("conflict", w));
  });
});
