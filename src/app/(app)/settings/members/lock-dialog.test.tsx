// @vitest-environment jsdom
// Row 18a (khoa-nguoi-ban-giao, AC-4, E7b): the lock dialog says its three points with no count, posts to the member's
// lock door, and shows the copy's sentence for each refusal of the server — never the raw code.
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { label } from "@/modules/company-config";
import { MEMBERS_BASE_PATH } from "@/modules/identity";

import { lockRefusal, MEMBERS_COPY } from "./copy";
import { LockDialog } from "./member-dialogs";
import type { LockLabels, Member, MembersLabels } from "./members-screen";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: () => {} }) }));
vi.mock("sonner", () => ({ toast: vi.fn() }));

const ADMIN = label("CompanyAdmin");
const LABELS: MembersLabels = {
  screen: label("Settings"),
  title: label("Member"),
  company: "[Công ty A]",
  invite: label("Invite"),
  sendInvite: label("SendInvite"),
  changeRoles: label("ChangeRoles"),
  companyAdmin: ADMIN,
  roles: {
    ListAgent: label("ListAgent"),
    BuyerAgent: label("BuyerAgent"),
    TeamLead: label("TeamLead"),
    CompanyAdmin: ADMIN,
  },
};
const LOCK: LockLabels = {
  lock: label("LockMember"),
  confirmLock: label("ConfirmLock"),
  unlock: label("UnlockMember"),
  locked: label("MemberLocked"),
  teamLead: label("TeamLead"),
  handOver: label("HandOverMember"),
};
const MEMBER: Member = {
  userId: "00000000-0000-4000-8000-0000000000a1",
  name: "[Tên] A",
  email: "a@example.test",
  roles: ["ListAgent"],
  invitedByName: null,
  invitedAt: null,
  locked: false,
};

beforeAll(() => {
  Element.prototype.getAnimations ??= () => [];
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function open(answer: { status: number; body: unknown }) {
  const fetch = vi.fn(async () => Response.json(answer.body, { status: answer.status }));
  vi.stubGlobal("fetch", fetch);
  const onLocked = vi.fn();
  render(<LockDialog member={MEMBER} labels={LABELS} lock={LOCK} onLocked={onLocked} />);
  fireEvent.click(screen.getByRole("button", { name: `${LOCK.lock} · ${MEMBER.name}` }));
  const dialog = screen.getByRole("dialog");
  const submit = within(dialog).getByRole("button", { name: LOCK.confirmLock });
  return { dialog, submit, fetch, onLocked };
}

describe("hộp khoá — the lock dialog (E7b)", () => {
  it("says the three points, with the company and no number", () => {
    const { dialog } = open({ status: 200, body: { ok: true } });
    const points = within(dialog)
      .getAllByRole("listitem")
      .map((li) => li.textContent ?? "");
    expect(points).toEqual([
      ...MEMBERS_COPY.lockPoints(MEMBER.name, LABELS.company, LOCK.teamLead, LOCK.handOver),
    ]);
    expect(points).toHaveLength(3);
    expect(points.join(" "), "the dialog names no count").not.toMatch(/\d/);
  });

  it("posts to the member's lock door and closes on success", async () => {
    const { submit, fetch, onLocked } = open({ status: 200, body: { ok: true } });
    fireEvent.click(submit);
    await waitFor(() => expect(onLocked).toHaveBeenCalledTimes(1));
    expect(fetch).toHaveBeenCalledWith(`${MEMBERS_BASE_PATH}/${MEMBER.userId}/lock`, {
      method: "POST",
    });
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("shows the sentence of each refusal, never the code", async () => {
    for (const code of ["self", "last-admin", "already-locked", "not-member"]) {
      const { dialog, submit, onLocked } = open({ status: 409, body: { error: code } });
      fireEvent.click(submit);
      const want = lockRefusal(code, ADMIN);
      await waitFor(() => expect(within(dialog).getByText(want)).toBeTruthy());
      expect(dialog.textContent, code).not.toContain(code);
      expect(onLocked).not.toHaveBeenCalled();
      cleanup();
    }
  });

  it("maps the two named refusals to two different sentences", () => {
    expect(lockRefusal("self", ADMIN)).toBe(MEMBERS_COPY.lockSelf);
    expect(lockRefusal("last-admin", ADMIN)).toContain(ADMIN);
    expect(lockRefusal("self", ADMIN)).not.toBe(lockRefusal("last-admin", ADMIN));
    expect(lockRefusal("server-error", ADMIN)).toBe(MEMBERS_COPY.failed);
  });
});
