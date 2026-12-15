// @vitest-environment jsdom
// Row 18a (khoa-nguoi-ban-giao, AC-2): a locked member keeps their row on the members list, which says so with one tag
// before their roles; a member who is not locked carries no such tag. Labels are passed in, as the page passes them.
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { MembersList, type ListedMember } from "./ui";

afterEach(() => cleanup());

const ROLE_LABELS = { ListAgent: "LA", BuyerAgent: "BA", TeamLead: "TL", CompanyAdmin: "CA" };
const LOCKED = "LOCKED";

const people: ListedMember[] = [
  {
    userId: "a",
    name: "[Tên] A",
    email: "a@example.test",
    roles: ["ListAgent"],
    locked: true,
  },
  { userId: "b", name: "[Tên] B", email: "b@example.test", roles: ["TeamLead"], locked: false },
];

function draw(lockedLabel?: string) {
  render(
    <MembersList
      members={people}
      title="T"
      count="2"
      invited={() => "—"}
      roleLabels={ROLE_LABELS}
      lockedLabel={lockedLabel}
      action={() => null}
    />,
  );
  const row = (email: string) => document.querySelector<HTMLElement>(`[data-member="${email}"]`)!;
  return { a: row("a@example.test"), b: row("b@example.test") };
}

describe("members list — the locked tag", () => {
  it("marks the locked member only, before their roles", () => {
    const { a, b } = draw(LOCKED);
    expect(a.hasAttribute("data-locked")).toBe(true);
    expect(b.hasAttribute("data-locked")).toBe(false);
    const tags = within(a)
      .getAllByText(/^(LOCKED|LA)$/)
      .map((n) => n.textContent);
    expect(tags).toEqual([LOCKED, "LA"]);
    expect(within(b).queryByText(LOCKED)).toBeNull();
    expect(screen.getAllByText(LOCKED)).toHaveLength(1);
  });

  it("marks nothing when the screen passes no label for a lock", () => {
    draw();
    expect(screen.queryByText(LOCKED)).toBeNull();
  });
});
