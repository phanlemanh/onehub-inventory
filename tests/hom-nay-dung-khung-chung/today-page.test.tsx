// Row hom-nay-dung-khung-chung, AC-9: the page of Today reads the record of a unit for a person who has Today, and for nobody else,
// whatever the address names. The rule is the page's own: the frame beside the list is given only what the page has read. Run on the
// sample company, where ?role= stands in for the role of the person signed in.
import type { ReactElement, ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { TodayScreen } from "@/modules/workspace/ui";

import { sampleInventoryData } from "../../src/app/(app)/inventory-sample-data";
import Page from "../../src/app/(app)/page";

const units = vi.hoisted(() => ({ read: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("../../src/app/(app)/list-units", async (original) => ({
  ...(await original<typeof import("../../src/app/(app)/list-units")>()),
  listUnits: units.read,
}));

const READ = { read: "the records of the list's units" };
const NAMED = sampleInventoryData().current[0]!.id;

/** The screen's own element in what the page gives back, whatever stands around it. */
function screenIn(node: ReactNode): ReactElement<Record<string, unknown>> | null {
  if (Array.isArray(node)) return node.map(screenIn).find((found) => found !== null) ?? null;
  if (typeof node !== "object" || node === null || !("props" in node)) return null;
  const element = node as ReactElement<Record<string, unknown>>;
  return element.type === TodayScreen ? element : screenIn(element.props["children"] as ReactNode);
}
const openedAs = async (role: string) =>
  screenIn(await Page({ searchParams: Promise.resolve({ role, record: NAMED }) }))!;

beforeEach(() => {
  units.read.mockReset();
  units.read.mockResolvedValue(READ);
});

describe("the page of Today, opened on an address that names a unit", () => {
  it("reads that unit's record for a list agent, with those of the list", async () => {
    const screen = await openedAs("ListAgent");
    expect(units.read).toHaveBeenCalledTimes(1);
    const [listed, named] = units.read.mock.calls[0]!;
    expect(listed.length).toBeGreaterThan(0);
    expect(named).toBe(NAMED);
    expect(screen.props["units"]).toBe(READ);
  });

  it.each(["BuyerAgent", "TeamLead", "CompanyAdmin"])(
    "reads no record for a person who has no Today: %s",
    async (role) => {
      const screen = await openedAs(role);
      expect(units.read, "đọc hồ sơ căn cho người không có Hôm nay").not.toHaveBeenCalled();
      expect(screen.props["units"], "hồ sơ căn đi theo trang").toBeUndefined();
    },
  );
});
