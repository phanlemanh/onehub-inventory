// @vitest-environment jsdom
// Row hop-hoi-mot-cach-tra-loi, AC-2 (E3) and AC-5 (E6, without the database): where the same words can never be saved
// again there is one notice, in today's sentence, and no way back; and a record that is gone by the time «Mở lại» is
// pressed is said to be gone, with no box.
import { screen } from "@testing-library/react";
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { CONFLICT_COPY } from "@/modules/company-config/ui/copy";
import { FRAME_COPY } from "@/components/templates/frame-copy";
import { label } from "@/modules/company-config";
import { CONTACTS_COPY } from "@/modules/contacts/ui/contacts-copy";

import * as P from "../support/inventory-page";
import { clockAhead } from "../support/second-press";
import {
  begin,
  box,
  BOXES,
  contacts,
  end,
  give,
  holds,
  leave,
  notices,
  reopen,
  saving,
  server,
  submit,
  wayBack,
  why,
} from "./boxes";
import { noticesDone } from "./notices-done";

vi.mock("server-only", () => ({}));
vi.mock("next/navigation", async () => {
  const { inventory } = await import("./inventory-server");
  return {
    useRouter: () => ({
      push: (to: string) => window.history.pushState(null, "", to),
      refresh: () => inventory.refresh(),
      replace: () => {},
    }),
    usePathname: () => window.location.pathname,
    useSearchParams: () => new URLSearchParams(window.location.search),
    redirect: () => {},
  };
});
// What only a server gives the Inventory page (P.DATA, and what the case holds in `inventory`).
vi.mock("@/modules/listings/server", async () => {
  const { inventory } = await import("./inventory-server");
  return {
    mySavedViews: async () => inventory.views,
    mySavedView: async () => inventory.open,
  };
});
vi.mock("@/modules/company-config/server", () => ({
  myCompanyLayer: async () => null,
  myFeeSchedule: async () => null,
}));
vi.mock("@/app/(app)/inventory-source", async () => {
  const { DATA } = await import("../support/inventory-page");
  return {
    inventorySource: async () => ({ kind: "ready", data: DATA, live: true }),
    standInRole: () => null,
  };
});
vi.mock("@/modules/identity/server", () => ({
  currentSession: async () => ({ roles: ["ListAgent", "TeamLead"] }),
  sessionDoor: async () => "forbidden",
}));
vi.mock("@/modules/sharing/server", () => ({ sentListingIds: async () => [] }));

beforeEach(begin);
afterEach(end);
afterAll(noticesDone);

describe.each(BOXES)("khong-mo-lai: $name", (at) => {
  it.each(Object.entries(at.never))("%s", async (reason, [answer, told]) => {
    await saving(at);
    await leave();
    await give(answer);
    expect(wayBack(), `a way back that cannot work: ${at.name}, ${reason}`).toHaveLength(0);
    expect(notices(), JSON.stringify(notices())).toHaveLength(1);
    expect(told, `the table does not say how it is told: ${at.name}, ${reason}`).not.toBe("");
    expect(notices()[0]).toContain(told);
    if (at.about && !at.unnamed?.includes(reason)) expect(notices()[0]).toContain(at.about());
    expect(box()).toBeNull();
  });
});

// Not a box of the table: nothing is typed in it but the day, and an erase is never sent again from a notice.
describe("khong-mo-lai: Xoá tên và số", () => {
  const VERB = label("EraseContactPersonalData");
  it.each([
    ["hết phiên", "expired"],
    ["thiếu quyền", "forbidden"],
    ["máy chủ lỗi", "fault"],
  ])("%s", async (reason, why) => {
    await contacts({ erases: true });
    await P.press(document.querySelectorAll("[data-record-open]")[0]);
    await P.press(
      P.slot("record-panel")!.querySelector('button[aria-haspopup="menu"]'),
      "«…» of the record",
    );
    await P.press(await screen.findByRole("menuitem", { name: VERB }));
    await submit();
    expect(server.sent, "the erase is on its way").toHaveLength(1);
    await leave();
    await give({ kind: "refused", why });
    expect(wayBack(), `a way back that cannot work: Xoá tên và số, ${reason}`).toHaveLength(0);
    expect(notices()).toEqual([CONTACTS_COPY.erase.notErased(VERB)]);
    expect(box()).toBeNull();
  });
});

describe.each(BOXES.filter((at) => at.gone))("ban-ghi-doi: $name", (at) => {
  it("gone meanwhile: one sentence says so, and no box", async () => {
    await saving(at);
    await leave();
    await give(at.fails.down);
    at.gone!();
    await P.press(wayBack()[0], "«Mở lại»");
    await P.settle();
    await P.frame();
    expect(box(), `an empty box for a record that is gone: ${at.name}`).toBeNull();
    await vi.waitFor(() => expect(wayBack()).toHaveLength(0));
    expect(notices().join(" ")).toContain(FRAME_COPY.reopenGone("").slice(2));
  });
  it("the server does not say: the box opens all the same", async () => {
    const typed = await saving(at);
    await leave();
    await give(at.fails.down);
    server.reads = 500;
    await reopen();
    expect(holds()).toEqual(typed);
  });
});

describe("ban-ghi-doi: someone else saved first", () => {
  // The two buttons of the note wait their 0.6 seconds, as anywhere.
  let later: ReturnType<typeof clockAhead>;
  beforeEach(() => void (later = clockAhead()));
  afterEach(() => void vi.restoreAllMocks());
  it("Trường riêng: the box asks whose list stays, and sends the list it was made over", async () => {
    const at = BOXES.find((b) => b.name === "Trường riêng: sửa")!;
    await saving(at);
    await leave();
    const theirs = { name: "Hướng cũ", options: ["Hồ", "Biển"] };
    Object.assign(server.layer.fields[0]!, theirs);
    await give(at.fails.down);
    await reopen();
    await submit();
    expect(server.sent[1], "overwrote another person").toEqual(server.sent[0]);
    await give({ status: 409, body: { error: "options-changed", field: theirs } });
    expect(box()!.textContent, "the box does not say that someone else saved").toContain(
      CONFLICT_COPY.options("Hướng cũ"),
    );
    await later(600);
    await P.press(screen.getByRole("button", { name: CONFLICT_COPY.useTheirs }));
    expect(holds(), "the other's list is there to take").toContain("Hồ\nBiển");
  });
  it("Trường riêng: told of the other's list only after it was left, it asks once it is opened again", async () => {
    const at = BOXES.find((b) => b.name === "Trường riêng: sửa")!;
    await saving(at);
    await leave();
    const theirs = { name: "Hướng cũ", options: ["Hồ", "Biển"] };
    Object.assign(server.layer.fields[0]!, theirs);
    await give({ status: 409, body: { error: "options-changed", field: theirs } });
    await reopen();
    expect(holds(), "the words typed are kept").toContain("Hồ\nPhố");
    expect(box()!.textContent, "the box does not say that someone else saved").toContain(
      CONFLICT_COPY.options("Hướng cũ"),
    );
    await later(600);
    await P.press(screen.getByRole("button", { name: CONFLICT_COPY.useTheirs }));
    expect(holds(), "the other's list is there to take").toContain("Hồ\nBiển");
  });
  it("Gộp liên hệ: the reason is in the box", async () => {
    const at = BOXES.find((b) => b.name === "Gộp liên hệ")!;
    await saving(at);
    await leave();
    await give({ kind: "refused", why: "conflict", by: "[Tên] Khác" });
    await reopen();
    expect(why()).toContain("[Tên] Khác");
  });
});
