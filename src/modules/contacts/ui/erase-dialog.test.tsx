// @vitest-environment jsdom
// Row 18b (sua-go-xoa-du-lieu, AC-1): the dialog that erases a person's name and numbers at their request, without a
// server — what it says before anything is sent, the request day and its error under the field, one send however fast
// the button is pressed, and each refusal in one line with the day kept. The same dialog in a browser is
// tests/e2e/sua-go-xoa-du-lieu.spec.ts.
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { FRAME_COPY } from "@/components/templates/frame-copy";
import { LABELS } from "@/generated/labels";

import type { ContactRow } from "../contacts";
import { maskedPhone } from "../phone";

import { CONTACTS_COPY as C } from "./contacts-copy";
import type { ContactErased, ContactsDoor, ErasedCheck } from "./contacts-door";
import { EraseDialog, type EraseWords } from "./erase-dialog";
import type { Fate } from "./erase-steps";

const notified = vi.hoisted(() => [] as { message: string }[]);
vi.mock("@/components/templates/notify", () => ({
  notifyResult: (n: { message: string }) => notified.push(n),
}));

const WORDS: EraseWords = {
  erase: LABELS.EraseContactPersonalData.pref,
  requestedOn: LABELS.EraseRequestedOn.pref,
};
const TODAY = "2026-12-14";
const ROW = {
  id: "c-1",
  fullName: "[Tên] Chủ 01",
  phoneTail: "011",
  phoneCount: 1,
  version: 3,
  ownerOf: ["S1.05-1260"],
} as unknown as ContactRow;

/**
 * A door whose erase answers `answer`. Row 18f: after a lost answer (fault) the dialog asks the server; `check` is what
 * this server says — by default «not erased», the server that did nothing, as a refusal (fault) here means.
 */
function fakeDoor(
  answer: () => Promise<ContactErased>,
  check: () => Promise<ErasedCheck> = async () => "not-erased",
) {
  const calls: [string, number, string][] = [];
  const checks: string[] = [];
  const door = {
    erase: vi.fn(async (id: string, version: number, requestedOn: string) => {
      calls.push([id, version, requestedOn]);
      return answer();
    }),
    checkErased: vi.fn(async (id: string) => {
      checks.push(id);
      return check();
    }),
  } as unknown as ContactsDoor;
  return { door, calls, checks };
}

function show(door: ContactsDoor, onClose = vi.fn(), onErased = vi.fn()) {
  render(
    <EraseDialog
      words={WORDS}
      row={ROW}
      door={door}
      today={TODAY}
      onClose={onClose}
      onErased={onErased}
    />,
  );
  return { onClose, onErased };
}

const dateField = () => screen.getByLabelText(WORDS.requestedOn) as HTMLInputElement;
const send = () => screen.getByRole("button", { name: WORDS.erase });

afterEach(() => {
  cleanup();
  notified.length = 0;
});

describe("erase dialog (row 18b, AC-1)", () => {
  it("says whom, the last three digits, that it cannot be undone, and the call-notes reminder; the day is today", async () => {
    const { door } = fakeDoor(async () => ({ kind: "erased" }));
    show(door);
    const dialog = await screen.findByRole("dialog");
    expect(dialog.textContent).toContain(C.erase.title(WORDS.erase));
    expect(dialog.textContent).toContain(ROW.fullName);
    expect(dialog.textContent).toContain(maskedPhone("011"));
    expect(dialog.textContent).toContain("Việc này không hoàn tác được.");
    expect(dialog.textContent).toContain(C.erase.notesReminder);
    expect(dateField().value).toBe(TODAY);
    expect(dateField().max).toBe(TODAY);
  });

  it("an earlier day is sent once with the version, however fast the send button is pressed; the grid hears it and a note says so", async () => {
    let answer: (a: ContactErased) => void = () => {};
    const { door, calls } = fakeDoor(() => new Promise((r) => (answer = r)));
    const { onErased } = show(door);
    await screen.findByRole("dialog");
    fireEvent.change(dateField(), { target: { value: "2026-12-13" } });
    const button = send();
    fireEvent.click(button);
    fireEvent.click(button);
    await act(async () => answer({ kind: "erased" }));
    expect(calls).toEqual([["c-1", 3, "2026-12-13"]]);
    await waitFor(() => expect(onErased).toHaveBeenCalledWith("c-1"));
    expect(notified.map((n) => n.message)).toEqual([C.erase.done(WORDS.erase)]);
  });

  it("a day after today shows its error under the field and sends nothing", async () => {
    const { door, calls } = fakeDoor(async () => ({ kind: "erased" }));
    show(door);
    await screen.findByRole("dialog");
    fireEvent.change(dateField(), { target: { value: "2026-12-15" } });
    fireEvent.click(send());
    await screen.findByText(C.erase.dateAfterToday);
    expect(calls).toEqual([]);
  });

  it("opens with focus on «Thôi», so Enter on opening erases nothing (E10)", async () => {
    const { door, calls } = fakeDoor(async () => ({ kind: "erased" }));
    const { onClose } = show(door);
    const cancel = await screen.findByRole("button", { name: "Thôi" });
    await waitFor(() => expect(document.activeElement).toBe(cancel));
    // Enter as a browser does it: the key, then the focused button's click unless the key was taken (S4-r6 t13).
    await act(async () => {
      if (fireEvent.keyDown(document.activeElement!, { key: "Enter" }))
        fireEvent.click(document.activeElement!);
    });
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(calls).toEqual([]);
  });

  it("«Thôi» sends nothing and closes", async () => {
    const { door, calls } = fakeDoor(async () => ({ kind: "erased" }));
    const { onClose } = show(door);
    await screen.findByRole("dialog");
    fireEvent.click(screen.getByRole("button", { name: "Thôi" }));
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(calls).toEqual([]);
  });

  for (const [why, sentence] of [
    ["offline", C.erase.offline],
    ["erased", C.erase.already(WORDS.erase)],
    // S4-r7 t9: an ended session is said as one, not as a server in trouble.
    ["expired", C.erase.expired],
    ["fault", C.erase.failed],
  ] as const)
    it(`a refusal (${why}) says why in one line, keeps the chosen day and erases nothing`, async () => {
      const { door } = fakeDoor(async () => ({ kind: "refused", why }));
      const { onErased } = show(door);
      await screen.findByRole("dialog");
      fireEvent.change(dateField(), { target: { value: "2026-12-12" } });
      fireEvent.click(send());
      await screen.findByText(sentence);
      expect(dateField().value).toBe("2026-12-12");
      expect(onErased).not.toHaveBeenCalled();
      expect(notified).toEqual([]);
    });

  it("a save meanwhile names who saved, as the edit's conflict does", async () => {
    const { door } = fakeDoor(async () => ({
      kind: "refused",
      why: "conflict",
      by: "[Tên] Đồng nghiệp 02",
    }));
    show(door);
    await screen.findByRole("dialog");
    fireEvent.click(send());
    await screen.findByText(C.erase.unread("[Tên] Đồng nghiệp 02"));
  });

  it("merged meanwhile: the line sends the team lead to the contact kept", async () => {
    const { door } = fakeDoor(async () => ({
      kind: "refused",
      why: "conflict",
      by: "[Tên] Đồng nghiệp 02",
      latest: null,
      gone: "merged",
    }));
    show(door);
    await screen.findByRole("dialog");
    fireEvent.click(send());
    await screen.findByText(C.erase.gone.merged("[Tên] Đồng nghiệp 02"));
  });

  it("the call-notes reminder says the notes cannot be changed, and sends nobody to change them (S4-r7 t1)", () => {
    expect(C.erase.notesReminder).toContain("không sửa hay xoá được");
    expect(C.erase.notesReminder).not.toContain("sửa tay");
  });

  // S4-r1 t4, then S4-r8 (the sweep of t1): an erase cannot be undone, so the next press sends the newer version only
  // once the box shows the name and the number that version holds.
  const BY = "[Tên] Đồng nghiệp 02";
  const again = () => fireEvent.click(screen.getByRole("button", { name: FRAME_COPY.retry }));
  const pressTwice = async (first: ContactErased, line: string) => {
    const answers: ContactErased[] = [first, { kind: "erased" }];
    const { door, calls } = fakeDoor(async () => answers.shift()!);
    const { onErased } = show(door);
    await screen.findByRole("dialog");
    fireEvent.click(send());
    await screen.findByText(line);
    const box = screen.getByRole("dialog").textContent!;
    again();
    await waitFor(() => expect(onErased).toHaveBeenCalledWith(ROW.id));
    return { box, versions: calls.map((c) => c[1]) };
  };

  it("after a conflict: the box shows the name and number as saved meanwhile, and pressing again sends that version", async () => {
    const now = { ...ROW, fullName: "[Tên] Chủ 01 Mới", phoneTail: "014", version: 7 };
    const { box, versions } = await pressTwice(
      { kind: "refused", why: "conflict", by: BY, latest: 7, row: now },
      C.erase.changed(BY),
    );
    expect(box).toContain(C.erase.what("[Tên] Chủ 01 Mới", maskedPhone("014")));
    expect(box).not.toContain(C.erase.what(ROW.fullName, maskedPhone(ROW.phoneTail)));
    expect(versions).toEqual([ROW.version, 7]);
  });

  // Review after S4-r9: a colleague merged someone into this contact. The name and the first number stay, the version and
  // the count of numbers move, and the next press erases the merged person too: the box says how many numbers there are.
  it("after a conflict that added numbers (a merge), the box shows how many more there are now", async () => {
    const merged = { ...ROW, phoneCount: 3, version: 7 };
    const { box, versions } = await pressTwice(
      { kind: "refused", why: "conflict", by: BY, latest: 7, row: merged },
      C.erase.changed(BY),
    );
    expect(box).toContain(
      C.erase.what(ROW.fullName, `${maskedPhone(ROW.phoneTail)} ${C.morePhones(2)}`),
    );
    expect(versions).toEqual([ROW.version, 7]);
  });

  it("after a conflict whose save could not be read, pressing again sends the version the box shows", async () => {
    const { versions } = await pressTwice(
      { kind: "refused", why: "conflict", by: BY, latest: 7 },
      C.erase.unread(BY),
    );
    expect(versions).toEqual([ROW.version, ROW.version]);
  });

  // Row ZL-4 (migration 073): the person's conversation moved while the erasure was being saved, so it went back whole.
  // Nobody saved anything, so nobody is named, and the same press sent again finds who has to be told.
  it("the erasure went back by itself: it says not erased, names nobody, and pressing again sends the same version", async () => {
    const { versions } = await pressTwice(
      { kind: "refused", why: "not-erased" },
      C.erase.notErased(WORDS.erase),
    );
    expect(versions).toEqual([ROW.version, ROW.version]);
  });

  it("after a conflict with a removal alone, the name and number are the ones shown: pressing again erases", async () => {
    const { versions } = await pressTwice(
      { kind: "refused", why: "conflict", by: BY, latest: ROW.version + 1, gone: "removed" },
      C.erase.gone.removed(BY),
    );
    expect(versions).toEqual([ROW.version, ROW.version + 1]);
  });

  it("after a conflict with an edit and a removal, the line asks to check the number first and no newer version is sent", async () => {
    const { versions } = await pressTwice(
      { kind: "refused", why: "conflict", by: BY, latest: ROW.version + 2, gone: "removed" },
      C.erase.gone.editedThenRemoved(BY),
    );
    expect(versions).toEqual([ROW.version, ROW.version]);
  });
});

// Row 18f (dong-hop-xoa-ca-lop, AC-1, AC-3, AC-5, AC-8): a lost answer is not «not sent». The dialog asks the server and
// hands the grid one fate however it closes.
describe("erase dialog, a lost answer (row 18f)", () => {
  const lost = async (): Promise<ContactErased> => ({ kind: "refused", why: "fault" });
  /** What the grid hears when the box closes: a fate, or the promise of one. */
  const fateHeard = async (onClose: ReturnType<typeof vi.fn>): Promise<Fate> => {
    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1));
    return await (onClose.mock.calls[0]![0] as Fate | Promise<Fate>);
  };

  it("mất câu trả lời rồi hỏi ra đã xoá: the box hands over as erased, says done, never «Chưa gửi được»", async () => {
    const { door, checks } = fakeDoor(lost, async () => "erased");
    const { onErased } = show(door);
    await screen.findByRole("dialog");
    fireEvent.click(send());
    await waitFor(() => expect(onErased).toHaveBeenCalledWith("c-1"));
    expect(checks).toEqual(["c-1"]);
    expect(notified.map((n) => n.message)).toEqual([C.erase.done(WORDS.erase)]);
    expect(screen.queryByText(C.erase.failed)).toBeNull();
  });

  it("hỏi ra chưa xoá: the line is «Chưa gửi được», «Thôi» hands over refused and shown", async () => {
    const { door } = fakeDoor(lost, async () => "not-erased");
    const { onClose, onErased } = show(door);
    await screen.findByRole("dialog");
    fireEvent.click(send());
    await screen.findByText(C.erase.failed);
    fireEvent.click(screen.getByRole("button", { name: "Thôi" }));
    expect(await fateHeard(onClose)).toEqual({ kind: "refused", shown: true });
    expect(onErased).not.toHaveBeenCalled();
  });

  it("hỏi không được: the box says «Chưa rõ…», and closing hands over unknown", async () => {
    const { door } = fakeDoor(lost, async () => "unknown");
    const { onClose } = show(door);
    await screen.findByRole("dialog");
    fireEvent.click(send());
    await screen.findByText(C.erase.unknown);
    expect(screen.queryByText(C.erase.failed)).toBeNull();
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    expect(await fateHeard(onClose)).toEqual({ kind: "unknown" });
  });

  it("một lần gửi khi đang hỏi: pressing again while the server is asked sends nothing more", async () => {
    let answer: (c: ErasedCheck) => void = () => {};
    const { door, calls, checks } = fakeDoor(lost, () => new Promise((r) => (answer = r)));
    show(door);
    await screen.findByRole("dialog");
    fireEvent.click(send());
    await waitFor(() => expect(checks).toEqual(["c-1"]));
    const busy = screen.getByRole("button", { name: C.erase.busy });
    fireEvent.click(busy);
    fireEvent.click(busy);
    expect(calls).toHaveLength(1);
    await act(async () => answer("not-erased"));
    await screen.findByText(C.erase.failed);
  });

  it("hỏi nói chưa xoá rồi Thử lại: a second erase is sent, and its answer is the one that counts", async () => {
    let n = 0;
    const { door, calls } = fakeDoor(async () =>
      (n += 1) === 1 ? { kind: "refused", why: "fault" } : { kind: "erased" },
    );
    const { onErased } = show(door);
    await screen.findByRole("dialog");
    fireEvent.click(send());
    await screen.findByText(C.erase.failed);
    fireEvent.click(screen.getByRole("button", { name: FRAME_COPY.retry }));
    await waitFor(() => expect(onErased).toHaveBeenCalledWith("c-1"));
    expect(calls).toHaveLength(2);
    expect(notified.map((x) => x.message)).toEqual([C.erase.done(WORDS.erase)]);
  });

  it("đóng lúc đang hỏi: the box hands over the promise, which settles with what the server said", async () => {
    let answer: (c: ErasedCheck) => void = () => {};
    const { door, checks } = fakeDoor(lost, () => new Promise((r) => (answer = r)));
    const { onClose } = show(door);
    await screen.findByRole("dialog");
    fireEvent.click(send());
    await waitFor(() => expect(checks).toEqual(["c-1"]));
    fireEvent.click(screen.getByRole("button", { name: "Thôi" }));
    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1));
    const handed = onClose.mock.calls[0]![0] as Promise<Fate>;
    expect(handed).toBeInstanceOf(Promise);
    await act(async () => answer("erased"));
    expect(await handed).toEqual({ kind: "erased" });
    expect(notified, "a closed box says nothing itself").toEqual([]);
  });

  it("đóng lúc còn treo rồi bị từ chối: the promise settles refused, not shown", async () => {
    let answer: (a: ContactErased) => void = () => {};
    const { door } = fakeDoor(() => new Promise((r) => (answer = r)));
    const { onClose } = show(door);
    await screen.findByRole("dialog");
    fireEvent.click(send());
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1));
    await act(async () => answer({ kind: "refused", why: "conflict", by: "[Tên] Đồng nghiệp 02" }));
    expect(await (onClose.mock.calls[0]![0] as Promise<Fate>)).toEqual({
      kind: "refused",
      shown: false,
    });
  });
});
