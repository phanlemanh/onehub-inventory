// @vitest-environment jsdom
// Row 14 (hom-nay), E8: the «Ghi cuộc gọi» button at the foot of the unit record. Four roles × keeps the unit or not ×
// six statuses = 48 cells, and only the list agent keeping an «Đang bán» unit sees exactly one button, which opens the
// call result panel; nobody else sees one.
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { Listing, ListingStandardStatus, Role } from "@/generated/ontology";
import { label } from "@/modules/company-config";
import { ROLES } from "@/modules/identity";
import { SessionRoles } from "@/modules/identity/ui";
import type { Keeper } from "@/modules/listings";
import type { ListingSaveDoor, SaveRequest } from "@/modules/listings/save-door";
import { CALL_COPY } from "@/modules/listings/ui/record-parts/call-copy";
import { RECORD_CALL_FOOTER } from "@/modules/listings/ui/record-parts/order";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }));
vi.mock("@/components/templates/notify", () => ({ notify: vi.fn(), notifyResult: vi.fn() }));

const STATUSES: readonly ListingStandardStatus[] = [
  "Incomplete",
  "Active",
  "Pending",
  "Hold",
  "Closed",
  "Withdrawn",
];
const KEEPERS: readonly Keeper[] = [{ kind: "viewer" }, { kind: "other", name: "[Tên] 02" }];

const listingIn = (standardStatus: ListingStandardStatus): Listing => ({
  id: "l-001",
  companyId: "co-a",
  buildingName: "[Toà]",
  unitNumber: "A-01",
  standardStatus,
  listPrice: 3_000_000_000,
  version: 1,
});

function footer(
  role: Role,
  keeper: Keeper,
  status: ListingStandardStatus,
  door?: ListingSaveDoor,
  version = 1,
) {
  const { Component } = RECORD_CALL_FOOTER;
  return render(
    <SessionRoles roles={[role]}>
      <Component
        listing={{ ...listingIn(status), version }}
        keeper={keeper}
        unitName="[Toà] · A-01"
        {...(door ? { door } : {})}
      />
    </SessionRoles>,
  );
}

const buttons = () => screen.queryAllByRole("button", { name: "Ghi cuộc gọi" });

afterEach(cleanup);

describe("record footer (row 14)", () => {
  it("khe-day-48-o", () => {
    let cells = 0;
    for (const role of ROLES)
      for (const keeper of KEEPERS)
        for (const status of STATUSES) {
          footer(role, keeper, status);
          const shows = role === "ListAgent" && keeper?.kind === "viewer" && status === "Active";
          if (!shows && keeper?.kind !== "viewer")
            expect(buttons(), "khe-day-48-o: người không giữ thấy nút").toHaveLength(0);
          if (!shows && status !== "Active")
            expect(buttons(), "khe-day-48-o: căn không Đang bán có nút").toHaveLength(0);
          expect(buttons(), `khe-day-48-o: ${role} · ${keeper?.kind} · ${status}`).toHaveLength(
            shows ? 1 : 0,
          );
          cleanup();
          cells += 1;
        }
    expect(cells).toBe(48);
  });

  it("khe-day-mo-ngan", () => {
    footer("ListAgent", { kind: "viewer" }, "Active");
    expect(document.querySelector("[data-slot=record-footer]")).not.toBeNull();
    fireEvent.click(buttons()[0]!);
    expect(screen.getByRole("dialog").textContent).toContain("[Toà] · A-01");
  });

  it("khe-day-luu-dung-version", async () => {
    // G-0912-43: the record's listing carries its version, the save is checked against it, and a 409 keeps the panel.
    const saves: SaveRequest[] = [];
    const door: ListingSaveDoor = {
      save: async (r) => {
        saves.push(r);
        return { kind: "conflict" };
      },
    };
    footer("ListAgent", { kind: "viewer" }, "Active", door, 7);
    fireEvent.click(buttons()[0]!);
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "g" });
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: CALL_COPY.save }));
    });
    await waitFor(() => expect(saves).toHaveLength(1));
    expect(saves[0]!.version, "khe-day-luu-dung-version: gửi sai version").toBe(7);
    expect(saves[0]!.id).toBe("l-001");
    expect(
      await screen.findByText(CALL_COPY.failed("conflict", (code) => label(code))),
      "khe-day-luu-dung-version: 409 không báo",
    ).toBeTruthy();
    expect(screen.getByRole("dialog")).toBeTruthy();
  });

  it("khe-day-dang-ky", () => {
    expect(RECORD_CALL_FOOTER).toMatchObject({ slot: "record-footer", row: "14" });
  });
});
