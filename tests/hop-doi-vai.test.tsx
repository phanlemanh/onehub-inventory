// @vitest-environment jsdom
// The roles dialog when the save does not reach the server, or is refused for a reason it does not know
// (doi-vai-khong-de-len-nhau). The refusal «changed meanwhile» is in tests/e2e-db/doi-vai-khong-de.spec.ts.
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { toast } from "sonner";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { FRAME_COPY } from "@/components/templates/frame-copy";
import {
  clearScreenBanner,
  ConnectionWatcher,
  saveWithBanner,
  ScreenBanner,
  setStandingBanner,
  showScreenBanner,
} from "@/components/templates/screen-banner";
import { label } from "@/modules/company-config";

import { MEMBERS_COPY } from "@/app/(app)/settings/members/copy";
import { RolesDialog, UnlockAction } from "@/app/(app)/settings/members/member-dialogs";
import type { Member, MembersLabels } from "@/app/(app)/settings/members/members-screen";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: () => {} }) }));
vi.mock("sonner", () => ({ toast: vi.fn() }));
const told = () => vi.mocked(toast).mock.calls.map(([words]) => String(words));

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
  vi.restoreAllMocks();
  vi.mocked(toast).mockClear();
  act(clearScreenBanner);
  act(() => setStandingBanner(null));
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

const banner = () =>
  document.querySelector('[data-slot="screen-banner"]')?.textContent?.trim() ?? null;

/** The refusal reached the person, in the banner or in a toast. */
const said = (words: string) =>
  waitFor(() =>
    expect(`${banner() ?? ""} ${told().join()}`, "lời từ chối mất hẳn").toContain(words),
  );

/** A change of other work that was not saved: the banner's «Thử lại» is the only place that still holds it. */
async function otherWorkUnsaved() {
  const save = vi.fn(async () => {}).mockRejectedValueOnce(new TypeError("offline"));
  const line = vi.spyOn(navigator, "onLine", "get").mockReturnValue(false);
  await act(async () => void (await saveWithBanner(save)));
  line.mockReturnValue(true);
  act(() => void window.dispatchEvent(new Event("online")));
  expect(banner()).toContain(FRAME_COPY.saveFailedOffline.title);
  return save;
}

type Answer = { ok: (r: Response) => void; lost: (e: Error) => void };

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
    const answers: Answer[] = [];
    const seen = open(() => new Promise((ok, lost) => answers.push({ ok, lost })));
    fireEvent.click(seen.box("BuyerAgent"));
    seen.save();
    fireEvent.keyDown(seen.dialog, { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    return { ...seen, answers };
  }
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
    ["the server failed", 500, "server-error", MEMBERS_COPY.rolesServerFailed(MEMBER.name)],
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

  const CONFLICT = () => Response.json({ error: "conflict", roles: ["TeamLead"] }, { status: 409 });
  const NOT_CHANGED = `Chưa đổi được vai của ${MEMBER.name}`;

  it.each([
    ["roles changed meanwhile", CONFLICT, NOT_CHANGED],
    [
      "the last admin",
      () => Response.json({ error: "last-admin" }, { status: 409 }),
      MEMBERS_COPY.lastAdmin(ADMIN).split(". ")[0]!,
    ],
    [
      "no right any more",
      () => Response.json({ error: "forbidden" }, { status: 403 }),
      FRAME_COPY.refusedAction.split(". ")[0]!,
    ],
    [
      "the session is over",
      () => Response.json({ error: "unauthenticated" }, { status: 401 }),
      FRAME_COPY.sessionExpired.title,
    ],
    [
      "the server failed",
      () => Response.json({ error: "server-error" }, { status: 500 }),
      MEMBERS_COPY.rolesServerFailed(MEMBER.name).split(". ")[0]!,
    ],
  ])(
    "closed before the answer, %s: other work not saved keeps its banner and its «Thử lại»",
    async (_, answer, words) => {
      const { answers } = await closedWhileSaving();
      const save = await otherWorkUnsaved();
      answers[0]!.ok(answer());
      await said(words);
      expect(banner(), "đè mất lời nhắc chưa lưu").toContain(FRAME_COPY.saveFailedOffline.title);
      fireEvent.click(screen.getByRole("button", { name: FRAME_COPY.retry }));
      await waitFor(() => expect(save, "thay đổi chưa lưu bị bỏ").toHaveBeenCalledTimes(2));
      await waitFor(() => expect(banner()).toBeNull());
    },
  );

  it.each([
    ["roles changed meanwhile", (a: Answer) => a.ok(CONFLICT()), NOT_CHANGED],
    [
      "the network was lost",
      (a: Answer) => a.lost(new TypeError("offline")),
      MEMBERS_COPY.rolesUnknown(MEMBER.name, LABELS.changeRoles).message,
    ],
  ])(
    "the answer comes after the person left the screen, %s: told once, and no banner stays on the other screen",
    async (_, give, words) => {
      const { answers } = await closedWhileSaving();
      cleanup();
      render(
        <>
          <ConnectionWatcher />
          <ScreenBanner />
        </>,
      );
      await act(async () => give(answers[0]!));
      await said(words);
      expect(banner(), "dải báo đứng lại ở màn khác").toBeNull();
      expect(told()).toHaveLength(1);
    },
  );

  it("the network was lost beside other work not saved: named in a toast, so «Thử lại» is not taken for this change", async () => {
    const { answers } = await closedWhileSaving();
    await otherWorkUnsaved();
    await act(async () => answers[0]!.lost(new TypeError("offline")));
    await said(MEMBERS_COPY.rolesUnknown(MEMBER.name, LABELS.changeRoles).message);
    expect(banner()).toContain(FRAME_COPY.saveFailedOffline.title);
  });

  it("other work's banner stays when this dialog, told in a toast, is opened again or leaves", async () => {
    const { answers } = await closedWhileSaving();
    await otherWorkUnsaved();
    await act(async () => answers[0]!.ok(CONFLICT()));
    await said(NOT_CHANGED);
    reopen();
    expect(banner(), "gỡ mất lời nhắc chưa lưu").toContain(FRAME_COPY.saveFailedOffline.title);
    cleanup();
    render(<ScreenBanner />);
    expect(banner(), "gỡ mất lời nhắc chưa lưu").toContain(FRAME_COPY.saveFailedOffline.title);
  });

  it.each([
    [
      "the page's own standing notice",
      () => setStandingBanner({ title: "Việc của trang", detail: "Chi tiết." }),
    ],
    [
      "the frame's «no network»",
      () => showScreenBanner({ kind: "offline", ...FRAME_COPY.offline }),
    ],
  ])(
    "closed before the answer, %s gives way: told in the banner, not in a toast",
    async (_, up) => {
      const { answers } = await closedWhileSaving();
      act(up);
      await act(async () => answers[0]!.ok(CONFLICT()));
      await said(NOT_CHANGED);
      expect(banner(), "lời từ chối không lên dải").toContain(NOT_CHANGED);
      expect(told()).toEqual([]);
    },
  );

  it("two people refused one after the other: both are told", async () => {
    const { answers } = await closedWhileSaving();
    const other = { ...MEMBER, userId: "00000000-0000-4000-8000-0000000000b2", name: "[Tên] B" };
    render(<RolesDialog member={other} labels={LABELS} onRoles={vi.fn()} onSaved={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: `${LABELS.changeRoles} · ${other.name}` }));
    const dialog = within(screen.getByRole("dialog"));
    fireEvent.click(dialog.getByRole("checkbox", { name: LABELS.roles.BuyerAgent }));
    fireEvent.click(dialog.getByRole("button", { name: MEMBERS_COPY.save }));
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    await waitFor(() => expect(answers).toHaveLength(2));
    await act(async () => answers[0]!.ok(CONFLICT()));
    await act(async () => answers[1]!.ok(CONFLICT()));
    await said(`Chưa đổi được vai của ${other.name}`);
    await said(NOT_CHANGED);
  });

  it("the person left the screen with the dialog open: the refusal is still told, in a toast", async () => {
    const answers: Answer[] = [];
    const seen = open(() => new Promise((ok, lost) => answers.push({ ok, lost })));
    fireEvent.click(seen.box("BuyerAgent"));
    seen.save();
    cleanup();
    render(<ScreenBanner />);
    await act(async () => answers[0]!.ok(CONFLICT()));
    await said(NOT_CHANGED);
    expect(banner(), "dải báo đứng lại ở màn khác").toBeNull();
  });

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
    await waitFor(() => expect(banner()).toBe(MEMBERS_COPY.rolesServerFailed(MEMBER.name)));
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
    await waitFor(() => expect(banner()).toBe(MEMBERS_COPY.rolesServerFailed(MEMBER.name)));
  });

  it.each([
    ["the last admin", 409, "last-admin", MEMBERS_COPY.lastAdmin(ADMIN)],
    ["no right any more", 403, "forbidden", FRAME_COPY.refusedAction],
  ])(
    "still open, %s: the dialog says its own reason and no other",
    async (_, status, error, why) => {
      const { dialog, box, save, onRoles } = open(async () => Response.json({ error }, { status }));
      fireEvent.click(box("BuyerAgent"));
      save();
      const reasons = [
        MEMBERS_COPY.lastAdmin(ADMIN),
        FRAME_COPY.refusedAction,
        MEMBERS_COPY.rolesStale,
        MEMBERS_COPY.failed,
      ];
      await waitFor(() =>
        expect(
          reasons.filter((r) => dialog.textContent?.includes(r)),
          "hộp nói sai lý do bị từ chối",
        ).toEqual([why]),
      );
      expect(banner()).toBeNull();
      expect(onRoles).not.toHaveBeenCalled();
    },
  );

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

describe("mở khoá — a refusal shares the banner's one place too", () => {
  const LOCKED: Member = { ...MEMBER, locked: true };
  const line = (request: number) => (
    <>
      <ConnectionWatcher />
      <ScreenBanner />
      {request < 0 ? null : (
        <UnlockAction member={LOCKED} labels={LABELS} request={request} onUnlocked={vi.fn()} />
      )}
    </>
  );
  /** «Mở khoá» pressed once, its answer held back; a negative request is another screen, without the row. */
  function pressed() {
    let ok = (_: Response) => {};
    vi.stubGlobal("fetch", () => new Promise<Response>((give) => (ok = give)));
    const { rerender } = render(line(0));
    rerender(line(1));
    const refuse = () =>
      act(async () => ok(Response.json({ error: "last-admin" }, { status: 409 })));
    return { refuse, leave: () => rerender(line(-1)) };
  }
  const WHY = MEMBERS_COPY.lockLastAdmin(ADMIN);

  it("other work not saved keeps its banner and its «Thử lại»", async () => {
    const { refuse } = pressed();
    const save = await otherWorkUnsaved();
    await refuse();
    await said(WHY);
    expect(banner(), "đè mất lời nhắc chưa lưu").toContain(FRAME_COPY.saveFailedOffline.title);
    fireEvent.click(screen.getByRole("button", { name: FRAME_COPY.retry }));
    await waitFor(() => expect(save, "thay đổi chưa lưu bị bỏ").toHaveBeenCalledTimes(2));
  });

  it.each(["before", "after"])(
    "the person leaves the screen %s the answer: told, and no banner stays on the other screen",
    async (when) => {
      const { refuse, leave } = pressed();
      if (when === "before") leave();
      await refuse();
      await said(WHY);
      if (when === "after") leave();
      expect(banner(), "dải báo đứng lại ở màn khác").toBeNull();
    },
  );

  it("the server failed: says who, names no button of another work, and ends with one full stop", async () => {
    vi.stubGlobal("fetch", async () => Response.json({ error: "server-error" }, { status: 500 }));
    const { rerender } = render(line(0));
    rerender(line(1));
    await said(MEMBER.name);
    expect(banner()).toBe(MEMBERS_COPY.unlockFailed(MEMBER.name));
    expect(banner()).not.toContain("«");
  });

  it("the network was lost: says nobody knows, not that the server failed", async () => {
    vi.stubGlobal("fetch", async () => {
      throw new TypeError("offline");
    });
    const { rerender } = render(line(0));
    rerender(line(1));
    await said(MEMBER.name);
    expect(banner(), "mất mạng mà nói máy chủ lỗi").toBe(
      "Mất kết nối mạng, không rõ [Tên] A đã được mở khoá hay chưa. Xem lại danh sách Thành viên rồi hãy thử lại.",
    );
  });

  it("no right any more: says so, not that the server failed", async () => {
    vi.stubGlobal("fetch", async () => Response.json({ error: "forbidden" }, { status: 403 }));
    const { rerender } = render(line(0));
    rerender(line(1));
    await waitFor(() => expect(banner()).not.toBeNull());
    expect(banner(), "mất quyền mà nói máy chủ lỗi").toBe(FRAME_COPY.refusedAction);
  });

  it("the last admin: ends with one full stop", async () => {
    const { refuse } = pressed();
    await refuse();
    expect(banner()).toBe(WHY);
  });
});
