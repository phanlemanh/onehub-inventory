// @vitest-environment jsdom
// The roles dialog when the save does not reach the server, or is refused for a reason it does not know
// (doi-vai-khong-de-len-nhau). The refusal «changed meanwhile» is in tests/e2e-db/doi-vai-khong-de.spec.ts.
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { notify } from "@/components/templates/notify";
import { label } from "@/modules/company-config";

import { MEMBERS_COPY } from "./copy";
import { RolesDialog } from "./member-dialogs";
import type { Member, MembersLabels } from "./members-screen";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: () => {} }) }));
vi.mock("sonner", () => ({ toast: vi.fn() }));
vi.mock("@/components/templates/notify", () => ({ notify: vi.fn(), notifyResult: vi.fn() }));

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
  vi.mocked(notify).mockClear();
});

function open(answer: () => Promise<Response>) {
  const fetch = vi.fn((_url: string, _init: RequestInit) => answer());
  vi.stubGlobal("fetch", fetch);
  const onRoles = vi.fn();
  const onSaved = vi.fn();
  render(<RolesDialog member={MEMBER} labels={LABELS} onRoles={onRoles} onSaved={onSaved} />);
  fireEvent.click(screen.getByRole("button", { name: `${LABELS.changeRoles} · ${MEMBER.name}` }));
  const dialog = screen.getByRole("dialog");
  const box = (role: keyof MembersLabels["roles"]) =>
    within(dialog).getByRole("checkbox", { name: LABELS.roles[role] });
  // After a failure the frame calls the same button «Thử lại».
  const save = (name: string = MEMBERS_COPY.save) =>
    fireEvent.click(within(dialog).getByRole("button", { name }));
  const sent = () => fetch.mock.calls.map(([, init]) => JSON.parse(String(init.body)) as unknown);
  return { dialog, box, save, sent, onRoles, onSaved };
}

describe("hộp đổi vai — a save that did not go through", () => {
  it("network lost: stays open with the person's choice, and the next save sends the same request", async () => {
    let lost = true;
    const { dialog, box, save, sent, onRoles, onSaved } = open(async () => {
      if (lost) throw new TypeError("offline");
      return Response.json({ ok: true });
    });
    fireEvent.click(box("BuyerAgent"));
    save();
    await waitFor(() => expect(within(dialog).getByText(MEMBERS_COPY.failed)).toBeTruthy());
    expect(box("BuyerAgent").getAttribute("aria-checked")).toBe("true");
    expect(onRoles).not.toHaveBeenCalled();
    expect(onSaved).not.toHaveBeenCalled();
    lost = false;
    save("Thử lại");
    await waitFor(() => expect(onSaved).toHaveBeenCalledTimes(1));
    const request = { seen: ["ListAgent"], roles: ["ListAgent", "BuyerAgent"] };
    expect(sent()).toEqual([request, request]);
    expect(onRoles).toHaveBeenCalledWith(["ListAgent", "BuyerAgent"]);
  });

  it("refused after the dialog was closed: said outside it, and the row still gets the roles held now", async () => {
    let answer = (_: Response) => {};
    const { dialog, box, save, onRoles, onSaved } = open(() => new Promise((r) => (answer = r)));
    fireEvent.click(box("BuyerAgent"));
    save();
    fireEvent.keyDown(dialog, { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    answer(Response.json({ error: "conflict", roles: ["TeamLead"] }, { status: 409 }));
    await waitFor(() => expect(notify).toHaveBeenCalledTimes(1));
    expect(notify).toHaveBeenCalledWith("screen", {
      message: MEMBERS_COPY.rolesNotSaved(MEMBER.name),
    });
    expect(onRoles).toHaveBeenCalledWith(["TeamLead"]);
    expect(onSaved).not.toHaveBeenCalled();
  });

  it("changed meanwhile: the sentence goes with the first new choice, and comes back when nothing is chosen", async () => {
    const { dialog, box, save, sent } = open(async () =>
      Response.json({ error: "conflict", roles: ["TeamLead"] }, { status: 409 }),
    );
    fireEvent.click(box("BuyerAgent"));
    save();
    await waitFor(() => expect(within(dialog).getByText(MEMBERS_COPY.rolesStale)).toBeTruthy());
    expect(notify).not.toHaveBeenCalled();
    fireEvent.click(box("BuyerAgent"));
    expect(within(dialog).queryByText(MEMBERS_COPY.rolesStale)).toBeNull();
    fireEvent.click(box("BuyerAgent"));
    save();
    expect(within(dialog).getByText(MEMBERS_COPY.rolesStale)).toBeTruthy();
    expect(sent()).toHaveLength(1);
  });

  it("a refusal it does not know says the save failed, not that an admin is needed", async () => {
    for (const body of [{ error: "conflict" }, { error: "khac" }]) {
      const { dialog, box, save, onRoles } = open(async () => Response.json(body, { status: 409 }));
      fireEvent.click(box("BuyerAgent"));
      save();
      await waitFor(() => expect(within(dialog).getByText(MEMBERS_COPY.failed)).toBeTruthy());
      expect(within(dialog).queryByText(MEMBERS_COPY.lastAdmin(ADMIN))).toBeNull();
      expect(within(dialog).queryByText(MEMBERS_COPY.rolesStale)).toBeNull();
      expect(onRoles).not.toHaveBeenCalled();
      cleanup();
    }
  });
});
