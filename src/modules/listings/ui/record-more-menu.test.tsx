// @vitest-environment jsdom
// Row 18b (sua-go-xoa-du-lieu, AC-7, AC-9): the record head's «…» judges each item with its own scope. the remove-unit item (RemoveListing) is own
// for a list agent (the unit they keep) and company for a team lead; it is the last item, a removal in red. The move and
// add items of row 12 keep showing as before.
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  ActionPermissionProvider,
  type ActionPermission,
} from "@/components/candidate/action-permission";
import { label } from "@/modules/company-config";

import { RecordMoreMenu } from "./record-more-menu";
import { moveToOtherUnitWords } from "./record-parts/more";
import type { RecordPartProps } from "./record-parts/types";

vi.mock("server-only", () => ({}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: () => {} }) }));

afterEach(() => cleanup());

const listing = {
  id: "x2",
  standardStatus: "Incomplete",
  version: 3,
} as RecordPartProps["listing"];
const props = (keeper: "viewer" | "other"): RecordPartProps =>
  ({
    view: { id: "x2", unitNumber: "S1.05-1260" },
    data: { listings: [listing] },
    listing,
    isNewest: true,
    open: true,
    keeper: { kind: keeper },
  }) as unknown as RecordPartProps;

/** A list agent: own scope on removeListing and updateListing, company on createListing. */
const listAgent: ActionPermission = (action, mine) => (action === "createListing" ? true : mine);
const teamLead: ActionPermission = () => true;

async function items(permitted: ActionPermission, keeper: "viewer" | "other"): Promise<string[]> {
  render(
    <ActionPermissionProvider permitted={permitted}>
      <RecordMoreMenu props={props(keeper)} unitWord={label("Unit")} />
    </ActionPermissionProvider>,
  );
  const trigger = screen
    .getAllByRole("button")
    .find((b) => /S1\.05-1260/.test(b.getAttribute("aria-label") ?? ""))!;
  await act(async () => {
    fireEvent.click(trigger);
  });
  const found = await screen.findAllByRole("menuitem");
  return found.map((el) => el.textContent ?? "");
}

describe("record head «…» · RemoveListing", () => {
  it("a list agent sees the remove-unit item (RemoveListing) last on the unit they keep, not on another's", async () => {
    const own = await items(listAgent, "viewer");
    expect(own.at(-1)).toBe(label("RemoveListing"));
    cleanup();
    const other = await items(listAgent, "other");
    expect(other).not.toContain(label("RemoveListing"));
    // The other items keep their own scope: «Gắn sang căn khác» of row 12 stays as before beside a refused removal.
    expect(other).toContain(moveToOtherUnitWords(label("Unit")));
  });

  it("a team lead sees it on any unit, in red behind the line", async () => {
    const all = await items(teamLead, "other");
    expect(all.at(-1)).toBe(label("RemoveListing"));
    const item = screen.getAllByRole("menuitem").at(-1)!;
    expect(item.getAttribute("data-variant")).toBe("destructive");
    // Behind the line: the element before it in the menu is the separator.
    const parts = [...document.querySelectorAll('[role="menuitem"], [role="separator"]')];
    expect(parts.at(-2)?.getAttribute("role")).toBe("separator");
  });
});
