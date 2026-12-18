// @vitest-environment jsdom
// Row 18c (go-thanh-vien): the row's «…» of the members screen and the remove dialog. The «…» offers what the row's
// state allows, in the menu's order, with the remove item (RemoveMember) last and red on a locked row only; the dialog says three
// points with no count, posts to the member's remove door once, and shows a sentence for each refusal — never the code.
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { useState } from "react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import {
  ActionPermissionProvider,
  type PermissionAction,
} from "@/components/candidate/action-permission";
import { FRAME_COPY } from "@/components/templates/frame-copy";
import type { Role } from "@/generated/ontology";
import { label } from "@/modules/company-config";
import { MEMBERS_BASE_PATH } from "@/modules/identity";
import { SessionRoles } from "@/modules/identity/ui";

import { MEMBERS_COPY, removeRefusal } from "./copy";
import { RemoveDialog } from "./member-dialogs";
import {
  MembersScreen,
  type LockLabels,
  type Member,
  type MembersLabels,
  type RemoveLabels,
} from "./members-screen";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: () => {} }) }));
vi.mock("sonner", () => ({ toast: vi.fn() }));

const ADMIN = label("CompanyAdmin");
const LOCK: LockLabels = {
  lock: label("LockMember"),
  confirmLock: label("ConfirmLock"),
  unlock: label("UnlockMember"),
  locked: label("MemberLocked"),
  teamLead: label("TeamLead"),
  handOver: label("HandOverMember"),
};
const REMOVE: RemoveLabels = {
  remove: label("RemoveMember"),
  confirmRemove: label("ConfirmRemoveMember"),
  stillHolds: MEMBERS_COPY.removeStillHolds(label("TeamLead")),
  adminLog: label("AdminLog"),
  unit: label("Unit"),
};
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
  lock: LOCK,
  remove: REMOVE,
};
const LOCKED: Member = {
  userId: "00000000-0000-4000-8000-0000000000a1",
  name: "[Tên] A",
  email: "a@example.test",
  roles: ["ListAgent"],
  invitedByName: null,
  invitedAt: null,
  locked: true,
};
const WORKING: Member = {
  ...LOCKED,
  userId: "00000000-0000-4000-8000-0000000000a2",
  name: "[Tên] B",
  email: "b@example.test",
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

function Opened({ onRemoved }: { onRemoved: () => void }) {
  const [open, setOpen] = useState(true);
  return (
    <RemoveDialog
      member={LOCKED}
      labels={LABELS}
      remove={REMOVE}
      open={open}
      onOpenChange={setOpen}
      onRemoved={onRemoved}
    />
  );
}

function open(answer: { status: number; body: unknown } | "network") {
  const fetch = vi.fn(async () => {
    if (answer === "network") throw new TypeError("offline");
    return Response.json(answer.body, { status: answer.status });
  });
  vi.stubGlobal("fetch", fetch);
  const onRemoved = vi.fn();
  render(<Opened onRemoved={onRemoved} />);
  const dialog = screen.getByRole("dialog");
  const submit = within(dialog).getByRole("button", { name: REMOVE.confirmRemove });
  return { dialog, submit, fetch, onRemoved };
}

describe("hộp gỡ — the remove dialog (row 18c)", () => {
  it("names the person and the company, says three points with no number", () => {
    const { dialog } = open({ status: 200, body: { ok: true } });
    expect(within(dialog).getByRole("heading").textContent).toBe(
      `${REMOVE.remove} · ${LOCKED.name}`,
    );
    expect(dialog.textContent).toContain(MEMBERS_COPY.removeLead(LOCKED.name, LABELS.company));
    const points = within(dialog)
      .getAllByRole("listitem")
      .map((li) => li.textContent ?? "");
    expect(points).toEqual([
      ...MEMBERS_COPY.removePoints(LOCKED.name, LABELS.title, REMOVE.adminLog, REMOVE.unit),
    ]);
    expect(points).toHaveLength(3);
    expect(points.join(" "), "the dialog names no count").not.toMatch(/\d/);
    // The submit word differs from the item that opens the dialog (button guard, rule AC-7).
    expect(REMOVE.confirmRemove).not.toBe(REMOVE.remove);
  });

  it("starts with focus on «Thôi», so Enter on opening sends nothing", async () => {
    const { dialog, fetch } = open({ status: 200, body: { ok: true } });
    const cancel = within(dialog).getByRole("button", { name: FRAME_COPY.confirm.cancel });
    await vi.waitFor(() => expect(document.activeElement).toBe(cancel));
    await act(async () => {
      if (fireEvent.keyDown(document.activeElement!, { key: "Enter" }))
        fireEvent.click(document.activeElement!);
    });
    await vi.waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(fetch).not.toHaveBeenCalled();
  });

  it("posts to the member's remove door once, even pressed twice, and closes on success", async () => {
    const { submit, fetch, onRemoved } = open({ status: 200, body: { ok: true } });
    fireEvent.click(submit);
    fireEvent.click(submit);
    await waitFor(() => expect(onRemoved).toHaveBeenCalledTimes(1));
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(fetch).toHaveBeenCalledWith(`${MEMBERS_BASE_PATH}/${LOCKED.userId}/remove`, {
      method: "POST",
    });
    await vi.waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });

  it("a person who still holds units or contacts: the labels' sentence and only «Thôi»", async () => {
    const { dialog, submit, onRemoved } = open({ status: 409, body: { error: "still-holds" } });
    fireEvent.click(submit);
    await waitFor(() => expect(within(dialog).getByText(REMOVE.stillHolds)).toBeTruthy());
    const buttons = within(dialog)
      .getAllByRole("button")
      .map((b) => b.textContent);
    expect(buttons).toContain(FRAME_COPY.confirm.cancel);
    expect(buttons).not.toContain(REMOVE.confirmRemove);
    expect(buttons).not.toContain(FRAME_COPY.retry);
    expect(dialog.textContent).not.toContain("still-holds");
    expect(onRemoved).not.toHaveBeenCalled();
  });

  it("a failed send keeps the dialog open and offers «Thử lại»", async () => {
    const { dialog, submit, onRemoved } = open("network");
    fireEvent.click(submit);
    await waitFor(() => expect(within(dialog).getByText(MEMBERS_COPY.failed)).toBeTruthy());
    expect(within(dialog).getByRole("button", { name: FRAME_COPY.retry })).toBeTruthy();
    expect(screen.getByRole("dialog")).toBe(dialog);
    expect(onRemoved).not.toHaveBeenCalled();
  });

  it("shows the sentence of each other refusal, never the code", async () => {
    for (const code of ["self", "not-locked", "not-member"]) {
      const { dialog, submit } = open({
        status: code === "not-member" ? 404 : 409,
        body: { error: code },
      });
      fireEvent.click(submit);
      const want = removeRefusal(code);
      await waitFor(() => expect(within(dialog).getByText(want)).toBeTruthy());
      expect(dialog.textContent, code).not.toContain(code);
      cleanup();
    }
    expect(removeRefusal("self")).not.toBe(removeRefusal("not-locked"));
    expect(removeRefusal("server-error")).toBe(MEMBERS_COPY.failed);
  });
});

function screenAs(roles: Role[], denied?: PermissionAction) {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => Response.json({ members: [WORKING, LOCKED] })),
  );
  const members = <MembersScreen labels={LABELS} />;
  render(
    <SessionRoles roles={roles}>
      {denied ? (
        // The row menus' permission rule with one action taken away, every other as the table gives the roles: the
        // remove item's own filter is then seen to act (E7), not hidden behind a screen the role cannot open.
        <ActionPermissionProvider
          permitted={(action) => action !== denied && roles.includes("CompanyAdmin")}
        >
          {members}
        </ActionPermissionProvider>
      ) : (
        members
      )}
    </SessionRoles>,
  );
}

async function menuOf(name: string): Promise<{ text: string; danger: boolean }[]> {
  const more = await screen.findByRole("button", { name: `Việc với ${name}` });
  fireEvent.click(more);
  const menu = await screen.findByRole("menu");
  return within(menu)
    .getAllByRole("menuitem")
    .map((i) => ({
      text: i.textContent ?? "",
      danger: i.getAttribute("data-variant") === "destructive",
    }));
}

describe("«…» của dòng thành viên — one menu per row (row 18c, option B)", () => {
  it("a working member: change roles, then lock; no remove", async () => {
    screenAs(["CompanyAdmin"]);
    expect(await menuOf(WORKING.name)).toEqual([
      { text: LABELS.changeRoles, danger: false },
      { text: LOCK.lock, danger: false },
    ]);
  });

  it("a locked member: change roles, unlock, then remove last and in red", async () => {
    screenAs(["CompanyAdmin"]);
    expect(await menuOf(LOCKED.name)).toEqual([
      { text: LABELS.changeRoles, danger: false },
      { text: LOCK.unlock, danger: false },
      { text: REMOVE.remove, danger: true },
    ]);
  });

  it("choosing the remove item opens the remove dialog of that member", async () => {
    screenAs(["CompanyAdmin"]);
    await menuOf(LOCKED.name);
    fireEvent.click(screen.getByRole("menuitem", { name: REMOVE.remove }));
    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByRole("heading").textContent).toBe(
      `${REMOVE.remove} · ${LOCKED.name}`,
    );
  });

  it("the rows show no text buttons: every action is in the «…»", async () => {
    screenAs(["CompanyAdmin"]);
    await screen.findByRole("button", { name: `Việc với ${LOCKED.name}` });
    for (const word of [LABELS.changeRoles, LOCK.lock, LOCK.unlock, REMOVE.remove])
      expect(screen.queryByRole("button", { name: new RegExp(word) }), word).toBeNull();
  });

  it("the remove item follows removeMember alone: taken from the table, it leaves a locked row's «…»", async () => {
    screenAs(["CompanyAdmin"]);
    expect((await menuOf(LOCKED.name)).map((i) => i.text)).toContain(REMOVE.remove);
    cleanup();
    screenAs(["CompanyAdmin"], "removeMember");
    expect((await menuOf(LOCKED.name)).map((i) => i.text)).toEqual([
      LABELS.changeRoles,
      LOCK.unlock,
    ]);
    expect(screen.queryByText(REMOVE.remove)).toBeNull();
  });

  it("the unlock item chosen twice while the first is on its way sends one unlock", async () => {
    let release: () => void = () => {};
    const unlocks: string[] = [];
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string, init?: RequestInit) => {
        if (init?.method === "POST") {
          unlocks.push(url);
          await new Promise<void>((r) => (release = r));
          return Response.json({});
        }
        return Response.json({ members: [WORKING, LOCKED] });
      }),
    );
    render(
      <SessionRoles roles={["CompanyAdmin"]}>
        <MembersScreen labels={LABELS} />
      </SessionRoles>,
    );
    for (let i = 0; i < 2; i++) {
      await menuOf(LOCKED.name);
      fireEvent.click(screen.getByRole("menuitem", { name: LOCK.unlock }));
    }
    await waitFor(() => expect(unlocks).toHaveLength(1));
    await act(async () => release());
    expect(unlocks).toHaveLength(1);
  });

  it.each(["ListAgent", "BuyerAgent", "TeamLead"] as const)(
    "%s, on the same rows the company admin sees remove on, gets no «…» and no remove item",
    async (role) => {
      screenAs(["CompanyAdmin"]);
      expect((await menuOf(LOCKED.name)).map((i) => i.text)).toContain(REMOVE.remove);
      cleanup();
      screenAs([role]);
      await screen.findByText(LOCKED.name);
      expect(screen.queryByRole("button", { name: /^Việc với / })).toBeNull();
      expect(screen.queryByText(REMOVE.remove)).toBeNull();
    },
  );
});
