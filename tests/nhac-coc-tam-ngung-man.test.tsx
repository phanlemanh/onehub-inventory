// @vitest-environment jsdom
// DT-3 (hom-nay-nhac-coc-va-tam-ngung), E4 on the screen: the reminder frame has its own slot apart from «Gọi chỉnh giá»,
// each item reads its reason, the measure line counts asked of kept, a call nobody answered keeps the unit in the frame
// and an answered one takes it out. The outcome set of each status comes with DT-2 (record plan, task 7). Test data only.
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { Listing } from "@/generated/ontology";
import { SessionRoles } from "@/modules/identity/ui";
import type { ListingSaveDoor, SaveOutcome, TodayQueue } from "@/modules/listings";
import { CALL_COPY } from "@/modules/listings/ui/record-parts/call-copy";
import { TodayScreen, type TodayScreenProps } from "@/modules/workspace/ui/today-screen";

import { setWidth } from "./hom-nay-kho";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }));
vi.mock("@/components/templates/notify", () => ({ notify: vi.fn(), notifyResult: vi.fn() }));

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

const PENDING = listing(4, { standardStatus: "Pending" });
const HOLD = listing(5, { standardStatus: "Hold" });

const QUEUE: TodayQueue = {
  held: 2,
  due: 1,
  items: [{ listing: listing(1), heldDays: null, reason: "never-confirmed", revealedAt: null }],
  reminders: {
    kept: 3,
    asked: 1,
    items: [
      { listing: HOLD, status: "Hold", days: 45, revealedAt: null },
      { listing: PENDING, status: "Pending", days: 9, revealedAt: null },
    ],
  },
};

const ready = (queue: TodayQueue) => ({ kind: "ready" as const, data: { queue } });
const frame = () => document.querySelector("[data-slot=today-reminders]") as HTMLElement | null;
const measure = () => document.querySelector("[data-slot=today-waiting-result]");

/** A save door that gives back the listing as it was sent, one version on. */
const door: ListingSaveDoor = {
  save: async (r): Promise<SaveOutcome> => {
    const l = [PENDING, HOLD, listing(1)].find((x) => x.id === r.id)!;
    return { kind: "saved", listing: { ...l, version: l.version + 1 } };
  },
};

function show(props: TodayScreenProps) {
  return render(
    <SessionRoles roles={["ListAgent"]}>
      <TodayScreen {...props} />
    </SessionRoles>,
  );
}

const choice = (c: keyof typeof CALL_COPY.choice) =>
  screen.getByRole("button", { name: new RegExp(CALL_COPY.choice[c].replace("/", "\\/")) });

async function saveFromFrame(unit: string, c: keyof typeof CALL_COPY.choice) {
  const row = within(frame()!).getByText(unit).closest("[data-listing]") as HTMLElement;
  fireEvent.click(within(row).getByRole("button"));
  fireEvent.click(choice(c));
  // «Không nghe máy» saves on the choice itself; the others wait for «Lưu».
  const save = screen.queryByRole("button", { name: CALL_COPY.save });
  if (save) fireEvent.click(save);
}

beforeEach(() => setWidth(false));
afterEach(cleanup);

describe("the reminder frame on Today (DT-3)", () => {
  it("khung-rieng: its own slot, apart from «Gọi chỉnh giá», each item with its reason", () => {
    show({ state: ready(QUEUE) });
    const own = frame();
    expect(own, "reminder frame has no slot of its own").not.toBeNull();
    const list = document.querySelector("[data-slot=today-list]")!;
    expect(list.contains(own!) || own!.contains(list)).toBe(false);
    expect(within(own!).getByText("Tạm ngừng 45 ngày")).toBeTruthy();
    expect(within(own!).getByText("Đang giao dịch 9 ngày")).toBeTruthy();
    expect(within(list as HTMLElement).queryByText(/Tạm ngừng|Đang giao dịch/)).toBeNull();
    expect(measure()?.textContent).toBe("Hàng chờ đã hỏi 1/3 căn");
  });

  it("khung-an: no unit due, no frame; the measure line stays", () => {
    show({ state: ready({ ...QUEUE, reminders: { kept: 2, asked: 2, items: [] } }) });
    expect(frame()).toBeNull();
    expect(measure()?.textContent).toBe("Hàng chờ đã hỏi 2/2 căn");
  });

  it("khong-nghe: a call nobody answered keeps the unit in the frame", async () => {
    show({ state: ready(QUEUE), door });
    await saveFromFrame("[Toà] · A-05", "no-answer");
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(within(frame()!).getByText("[Toà] · A-05")).toBeTruthy();
    expect(measure()?.textContent).toBe("Hàng chờ đã hỏi 1/3 căn");
  });

  it("co-nghe: an answered call takes the unit out and the measure moves, without a reload", async () => {
    show({ state: ready(QUEUE), door });
    await saveFromFrame("[Toà] · A-05", "keep");
    await waitFor(() => expect(measure()?.textContent).toBe("Hàng chờ đã hỏi 2/3 căn"));
    expect(within(frame()!).queryByText("[Toà] · A-05")).toBeNull();
    expect(document.querySelector("[data-slot=today-result]")?.textContent).toBe(
      "Hàng tươi 1/2 căn · còn 1 căn nên gọi",
    );
  });
});
