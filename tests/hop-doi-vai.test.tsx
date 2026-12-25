// @vitest-environment jsdom
// The roles dialog when the save does not reach the server, or is refused for a reason it does not know
// (doi-vai-khong-de-len-nhau). The refusal «changed meanwhile» is in tests/e2e-db/doi-vai-khong-de.spec.ts.
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { FRAME_COPY } from "@/components/templates/frame-copy";
import {
  clearScreenBanner,
  ConnectionWatcher,
  ScreenBanner,
  showScreenBanner,
} from "@/components/templates/screen-banner";
import { label } from "@/modules/company-config";

import { MEMBERS_COPY } from "@/app/(app)/settings/members/copy";
import { RolesDialog } from "@/app/(app)/settings/members/member-dialogs";
import type { Member, MembersLabels } from "@/app/(app)/settings/members/members-screen";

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
  act(clearScreenBanner);
});

function open(answer: () => Promise<Response>) {
  const fetch = vi.fn((_url: string, _init: RequestInit) => answer());
  vi.stubGlobal("fetch", fetch);
  const onRoles = vi.fn();
  const onSaved = vi.fn();
  // The real banner, as the frame draws it: what the person reads, and when it goes.
  render(
    <>
      <ConnectionWatcher />
      <ScreenBanner />
      <RolesDialog member={MEMBER} labels={LABELS} onRoles={onRoles} onSaved={onSaved} />
    </>,
  );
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

  /** «Lưu», then Esc before the answer comes. */
  async function closedWhileSaving() {
    const answers: { ok: (r: Response) => void; lost: (e: Error) => void }[] = [];
    const seen = open(() => new Promise((ok, lost) => answers.push({ ok, lost })));
    fireEvent.click(seen.box("BuyerAgent"));
    seen.save();
    fireEvent.keyDown(seen.dialog, { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    return { ...seen, answers };
  }
  const banner = () =>
    document.querySelector('[data-slot="screen-banner"]')?.textContent?.trim() ?? null;
  const reopen = () =>
    fireEvent.click(screen.getByRole("button", { name: `${LABELS.changeRoles} · ${MEMBER.name}` }));

  it("closed before the answer, roles changed meanwhile: said in the banner until the dialog is open again", async () => {
    const { answers, onRoles, onSaved } = await closedWhileSaving();
    answers[0]!.ok(Response.json({ error: "conflict", roles: ["TeamLead"] }, { status: 409 }));
    await waitFor(() =>
      expect(banner()).toBe(
        `Chưa đổi được vai của ${MEMBER.name}. Mở lại «${LABELS.changeRoles}» để xem vai đang có rồi chọn lại.`,
      ),
    );
    expect(onRoles).toHaveBeenCalledWith(["TeamLead"]);
    expect(onSaved).not.toHaveBeenCalled();
    reopen();
    expect(banner(), "dải báo còn đứng sau khi mở lại hộp").toBeNull();
  });

  it.each([
    ["the last admin", 409, "last-admin", MEMBERS_COPY.lastAdmin(ADMIN)],
    ["no right any more", 403, "forbidden", FRAME_COPY.refusedAction],
    [
      "the session is over",
      401,
      "unauthenticated",
      `${FRAME_COPY.sessionExpired.title}. ${FRAME_COPY.sessionExpired.next}`,
    ],
    ["the server failed", 500, "server-error", MEMBERS_COPY.rolesServerFailed],
  ])(
    "closed before the answer, %s: its own sentences, each with one full stop",
    async (_, status, error, words) => {
      const { answers, onRoles } = await closedWhileSaving();
      answers[0]!.ok(Response.json({ error }, { status }));
      await waitFor(() => expect(banner()).toBe(words));
      expect(onRoles).not.toHaveBeenCalled();
      cleanup();
      render(<ScreenBanner />);
      expect(banner(), "dải báo đi theo sang màn khác").toBeNull();
    },
  );

  it("closed before the answer, the network was lost: says only that, and goes when the network is back", async () => {
    const { answers, onRoles } = await closedWhileSaving();
    answers[0]!.lost(new TypeError("offline"));
    await waitFor(() => expect(banner()).toBe(`${FRAME_COPY.offline.title}.`));
    expect(banner(), "says it was not saved, which nobody knows").not.toMatch(/[Cc]hưa/);
    expect(onRoles).not.toHaveBeenCalled();
    act(() => void window.dispatchEvent(new Event("online")));
    expect(banner(), "dải báo còn đứng khi mạng đã về").toBeNull();
  });

  it("a banner of someone else stays when the dialog is opened again", async () => {
    const { answers } = await closedWhileSaving();
    answers[0]!.ok(Response.json({ error: "server-error" }, { status: 500 }));
    await waitFor(() => expect(banner()).toBe(MEMBERS_COPY.rolesServerFailed));
    act(() => showScreenBanner({ title: "Việc khác", detail: "" }));
    reopen();
    expect(banner()).toBe("Việc khác.");
  });

  it("the dialog of another member leaves the banner of this one; the next save of this one ends without it", async () => {
    const { answers, onSaved } = await closedWhileSaving();
    answers[0]!.ok(Response.json({ error: "conflict", roles: ["TeamLead"] }, { status: 409 }));
    await waitFor(() => expect(banner()).toContain(MEMBER.name));
    const other = { ...MEMBER, userId: "00000000-0000-4000-8000-0000000000b2", name: "[Tên] B" };
    render(<RolesDialog member={other} labels={LABELS} onRoles={vi.fn()} onSaved={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: `${LABELS.changeRoles} · ${other.name}` }));
    expect(banner(), "hộp của người khác tắt mất dải báo").toContain(MEMBER.name);
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());

    reopen();
    const again = within(screen.getByRole("dialog"));
    fireEvent.click(again.getByRole("checkbox", { name: LABELS.roles.BuyerAgent }));
    fireEvent.click(again.getByRole("button", { name: MEMBERS_COPY.save }));
    await waitFor(() => expect(answers).toHaveLength(2));
    answers[1]!.ok(Response.json({ ok: true }));
    await waitFor(() => expect(onSaved).toHaveBeenCalledTimes(1));
    expect(banner(), "đã lưu xong mà còn dải báo chưa đổi được").toBeNull();
  });

  it("the boxes take no choice while a save is on its way, and take one again after a refusal", async () => {
    const answers: ((r: Response) => void)[] = [];
    const { dialog, box, save, sent, onRoles, onSaved } = open(
      () => new Promise((ok) => answers.push(ok)),
    );
    fireEvent.click(box("BuyerAgent"));
    const space = (role: "ListAgent" | "TeamLead") => {
      fireEvent.keyDown(box(role), { key: " " });
      fireEvent.keyUp(box(role), { key: " " });
    };
    // The key works before the save, so what follows is the lock and not a key nobody hears.
    space("TeamLead");
    expect(box("TeamLead").getAttribute("aria-checked")).toBe("true");
    space("TeamLead");
    box("ListAgent").focus();
    save();
    expect(document.activeElement, "khoá ô thì mất con trỏ").toBe(box("ListAgent"));
    expect(box("ListAgent").tabIndex, "ô khoá không tới được bằng Tab").toBe(0);
    fireEvent.click(box("ListAgent"));
    expect(box("ListAgent").getAttribute("aria-checked"), "bỏ được vai bằng chuột").toBe("true");
    space("ListAgent");
    expect(box("ListAgent").getAttribute("aria-checked"), "bỏ được vai bằng phím").toBe("true");
    answers[0]!(Response.json({ error: "server-error" }, { status: 500 }));
    await waitFor(() => expect(within(dialog).getByText(MEMBERS_COPY.failed)).toBeTruthy());
    expect(box("BuyerAgent").getAttribute("aria-checked"), "lưu hỏng thì mất lựa chọn").toBe(
      "true",
    );
    space("ListAgent");
    expect(box("ListAgent").getAttribute("aria-checked")).toBe("false");
    save("Thử lại");
    answers[1]!(Response.json({ ok: true }));
    await waitFor(() => expect(onSaved).toHaveBeenCalledTimes(1));
    expect(sent().at(-1)).toEqual({ seen: ["ListAgent"], roles: ["BuyerAgent"] });
    expect(onRoles).toHaveBeenCalledWith(["BuyerAgent"]);
  });

  it("opened again while the first save is on its way: a second one is not sent until the answer comes", async () => {
    const { answers } = await closedWhileSaving();
    reopen();
    const again = within(screen.getByRole("dialog"));
    const lead = again.getByRole("checkbox", { name: LABELS.roles.TeamLead });
    fireEvent.click(lead);
    expect(lead.getAttribute("aria-checked"), "nhận lần bấm sẽ mất khi lưu xong").toBe("false");
    const button = again.getByRole<HTMLButtonElement>("button", { name: MEMBERS_COPY.saving });
    expect(button.disabled).toBe(true);
    fireEvent.submit(button.form!);
    expect(answers).toHaveLength(1);
    answers[0]!.ok(Response.json({ error: "conflict", roles: ["TeamLead"] }, { status: 409 }));
    await waitFor(() => expect(again.getByText(MEMBERS_COPY.rolesStale)).toBeTruthy());
    expect(banner(), "hộp đang mở mà lại nói ở dải báo").toBeNull();
  });

  it.each([
    ["the frame says the network is lost", { kind: "offline", ...FRAME_COPY.offline }],
    ["other work is not saved yet", { kind: "save-failed", ...FRAME_COPY.saveFailedOffline }],
  ] as const)(
    "network lost while %s: that banner stays, also when the dialog is opened again",
    async (_, theirs) => {
      const { answers } = await closedWhileSaving();
      act(() => showScreenBanner(theirs));
      const words = `${theirs.title}. ${theirs.detail}`;
      await act(async () => answers[0]!.lost(new TypeError("offline")));
      expect(banner()).toBe(words);
      reopen();
      expect(screen.getByRole("button", { name: MEMBERS_COPY.save })).toBeTruthy();
      expect(banner()).toBe(words);
    },
  );

  it("an answer that cannot be read is a server error, not a lost network", async () => {
    const { answers } = await closedWhileSaving();
    answers[0]!.ok(new Response("<html>", { status: 409 }));
    await waitFor(() => expect(banner()).toBe(MEMBERS_COPY.rolesServerFailed));
  });

  it("changed meanwhile: the sentence goes with the first new choice, and comes back when nothing is chosen", async () => {
    const { dialog, box, save, sent } = open(async () =>
      Response.json({ error: "conflict", roles: ["TeamLead"] }, { status: 409 }),
    );
    fireEvent.click(box("BuyerAgent"));
    save();
    await waitFor(() => expect(within(dialog).getByText(MEMBERS_COPY.rolesStale)).toBeTruthy());
    expect(banner()).toBeNull();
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
