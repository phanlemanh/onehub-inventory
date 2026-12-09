// @vitest-environment jsdom
// Row VP13, AC-5 (E5): the invite dialog of Thành viên. Its opening button keeps «Mời người», its submit reads «Gửi lời
// mời», both from ontology/labels.yaml; an empty email and a malformed one get two different sentences, and the email
// field points at its sentence. decision:error-copy decision:labels
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { InviteDialog } from "@/app/(app)/settings/members/member-dialogs";
import type { MembersLabels } from "@/app/(app)/settings/members/members-screen";
import { label } from "@/modules/company-config";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: () => {} }) }));

const LABELS: MembersLabels = {
  screen: label("Settings"),
  title: label("Member"),
  company: "[Sàn thử]",
  invite: label("Invite"),
  sendInvite: label("SendInvite"),
  changeRoles: label("ChangeRoles"),
  companyAdmin: label("CompanyAdmin"),
  roles: {
    ListAgent: label("ListAgent"),
    BuyerAgent: label("BuyerAgent"),
    TeamLead: label("TeamLead"),
    CompanyAdmin: label("CompanyAdmin"),
  },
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

function open() {
  vi.stubGlobal("fetch", vi.fn());
  render(<InviteDialog labels={LABELS} onInvited={() => {}} />);
  fireEvent.click(screen.getByRole("button", { name: label("Invite") }));
  const dialog = screen.getByRole("dialog");
  const submit = within(dialog).getByRole("button", { name: label("SendInvite") });
  const email = within(dialog).getByLabelText("Email");
  return { dialog, submit, email };
}

/** The sentence the email field points at, or null. */
function emailError(email: HTMLElement): string | null {
  const id = email.getAttribute("aria-describedby");
  return id ? (document.getElementById(id)?.textContent ?? null) : null;
}

describe("hộp mời — the invite dialog (E5)", () => {
  it("the labels: «Mời người» opens, «Gửi lời mời» sends", () => {
    expect(label("Invite")).toBe("Mời người");
    expect(label("SendInvite")).toBe("Gửi lời mời");
  });

  it("the submit does not start with the opener's first word", () => {
    const { submit } = open();
    expect(submit.textContent, "submit starts with Mời").not.toMatch(/^Mời/);
  });

  it("an empty email says «Chưa gõ email», a malformed one says it is malformed", () => {
    const { submit, email } = open();
    fireEvent.click(submit);
    const empty = emailError(email);
    expect(empty, "empty email reads as malformed").toMatch(/^Chưa gõ email/);
    expect(email.getAttribute("aria-invalid")).toBe("true");

    fireEvent.change(email, { target: { value: "abc" } });
    fireEvent.click(submit);
    const malformed = emailError(email);
    expect(malformed).toBe("Email chưa đúng khuôn, ví dụ ten@congty.vn.");
    expect(malformed).not.toBe(empty);
  });
});
