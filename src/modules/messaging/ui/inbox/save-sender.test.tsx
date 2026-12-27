// @vitest-environment jsdom
// Row ZL-3 (AC-7): keeping somebody unknown as a contact, and correcting the number they gave. What the number turns out to be is
// the door's to say; the dialog never says more than the door did.
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { FRAME_COPY } from "@/components/templates/frame-copy";
import type { Role } from "@/generated/ontology";
import { LABELS } from "@/generated/labels";
import { CONTACTS_COPY } from "@/modules/contacts/ui";
import { SessionRoles } from "@/modules/identity/ui";

import { SENDER_COPY } from "./assign-copy";
import { INBOX_COPY } from "./copy";
import { Drafts, InboxDrafts } from "./drafts";
import { askFor } from "./press";
import { CorrectNumber, SaveSender } from "./save-sender";

const notifyResult = vi.fn<(said: { message: string }) => void>();
vi.mock("@/components/templates/notify", () => ({
  notifyResult: (said: { message: string }) => notifyResult(said),
}));

const ASK = askFor(new Drafts("g A"), () => {});
const SAVE = LABELS.SaveSenderAsContact.pref;
const CORRECT = `${LABELS.Edit.pref} số tự khai`;
const NAME = LABELS.ContactFullName.pref;
const PHONE = LABELS.ContactPhones.pref;
const KIND = LABELS.ContactTypes.pref;

let calls: { path: string; method: string; body: Record<string, unknown> }[] = [];
let answer: () => Promise<Response>;
const onSaved = vi.fn();
const says =
  (body: object, status = 200) =>
  async () =>
    Response.json(body, { status });

beforeEach(() => {
  calls = [];
  answer = says({ saved: true });
  onSaved.mockReset();
  notifyResult.mockReset();
  vi.stubGlobal("fetch", (path: string, init: RequestInit) => {
    calls.push({ path, method: init.method!, body: JSON.parse(String(init.body)) });
    return answer();
  });
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const drawn = (
  Dialog: typeof SaveSender,
  role: Role = "TeamLead",
  { offered = true, mine = true, owner = "g" } = {},
) => (
  <SessionRoles roles={[role]}>
    <InboxDrafts owner={owner}>
      <Dialog
        conversationId="x"
        offered={offered}
        mine={mine}
        onOpen={() => {}}
        ask={ASK}
        onSaved={onSaved}
      />
    </InboxDrafts>
  </SessionRoles>
);
const show = (Dialog: typeof SaveSender, role?: Role) => render(drawn(Dialog, role));
const press = (name: string) =>
  act(async () => void fireEvent.click(screen.getByRole("button", { name })));
const write = (label: string, value: string) =>
  fireEvent.change(screen.getByRole("textbox", { name: label }), { target: { value } });
const pick = async (name: string) => {
  await act(async () => void fireEvent.click(screen.getByRole("combobox", { name: KIND })));
  const option = await screen.findByRole("option", { name });
  await act(async () => {
    fireEvent.pointerDown(option, { pointerType: "mouse" });
    fireEvent.mouseDown(option);
    fireEvent.pointerUp(option, { pointerType: "mouse" });
    fireEvent.mouseUp(option);
    fireEvent.click(option);
  });
};
const submit = () =>
  act(async () => void fireEvent.submit(screen.getByRole("dialog").querySelector("form")!));
const fill = async () => {
  await press(SAVE);
  write(NAME, " [Tên] X ");
  write(PHONE, "0900 000 009");
  await pick(LABELS.Seller.pref);
};
const alerts = () => screen.queryAllByRole("alert").map((alert) => alert.textContent);
const told = () => notifyResult.mock.calls.map(([said]) => said.message);

describe("a colleague changes the conversation while a dialog is open", () => {
  it.each([
    ["saving", SaveSender, SAVE],
    ["correcting", CorrectNumber, CORRECT],
  ])("%s is over: it stays, says so, and only closes", async (_, Dialog, title) => {
    const page = show(Dialog);
    await press(title);
    write(PHONE, "0900 000 009");
    page.rerender(drawn(Dialog, "TeamLead", { offered: false }));
    expect(screen.queryByRole("dialog"), "gone without a word").not.toBeNull();
    expect(alerts()).toEqual([SENDER_COPY.changed]);
    expect(screen.getByRole<HTMLInputElement>("textbox", { name: PHONE }).value).toBe(
      "0900 000 009",
    );
    await submit();
    expect(calls).toEqual([]);
    await press(FRAME_COPY.confirm.cancel);
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.queryByRole("button"), "offered again after it was over").toBeNull();
    // What was typed for it does not come back as words nobody sent.
    page.rerender(drawn(Dialog));
    await press(title);
    expect(screen.getByRole<HTMLInputElement>("textbox", { name: PHONE }).value).toBe("");
  });

  it("given to somebody else meanwhile: said before it is pressed", async () => {
    const page = show(SaveSender, "ListAgent");
    await press(SAVE);
    page.rerender(drawn(SaveSender, "ListAgent", { mine: false }));
    expect(screen.queryByRole("dialog"), "gone without a word").not.toBeNull();
    expect(alerts()).toEqual([SENDER_COPY.gone]);
    await press(FRAME_COPY.confirm.cancel);
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("said of no save of one's own that is on its way", async () => {
    let come = (_: Response) => {};
    answer = () => new Promise((done) => (come = done));
    const page = show(SaveSender);
    await fill();
    await submit();
    page.rerender(drawn(SaveSender, "TeamLead", { offered: false }));
    expect(alerts(), "own save said to be a colleague's").toEqual([]);
    await act(async () => come(Response.json({ saved: true })));
    expect(told()).toEqual([`Đã lưu [Tên] X vào ${LABELS.Contact.pref}.`]);
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});

describe("saving", () => {
  it("on its way: nothing in it can be changed; refused, all of it can again and stands as it was", async () => {
    let come = (_: Response) => {};
    answer = () => new Promise((done) => (come = done));
    show(SaveSender);
    await fill();
    const box = (name: string) => screen.getByRole<HTMLInputElement>("textbox", { name });
    const kind = () => screen.getByRole("combobox", { name: KIND });
    const held = () => [
      box(NAME).readOnly,
      box(PHONE).readOnly,
      kind().getAttribute("aria-readonly") === "true",
    ];
    expect(held(), "held before anything was sent").toEqual([false, false, false]);
    await submit();
    expect(held(), "a field can be changed while it is saved").toEqual([true, true, true]);
    await act(async () => come(Response.json({ rule: "x" }, { status: 422 })));
    expect(alerts()).toHaveLength(1);
    expect(held(), "held after the answer").toEqual([false, false, false]);
    expect([box(NAME).value, box(PHONE).value]).toEqual([" [Tên] X ", "0900 000 009"]);
    expect(kind().textContent).toContain(LABELS.Seller.pref);
  });

  it("only for a role the permission table gives it", () => {
    show(SaveSender, "CompanyAdmin");
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("asks for three things and fills in none of them", async () => {
    show(SaveSender);
    await press(SAVE);
    for (const label of [NAME, PHONE])
      expect(screen.getByRole<HTMLInputElement>("textbox", { name: label }).value).toBe("");
    await submit();
    expect(alerts()).toEqual([
      CONTACTS_COPY.nameMissing,
      CONTACTS_COPY.phonesMissing,
      CONTACTS_COPY.typesMissing,
    ]);
    expect(calls).toEqual([]);
  });

  it("a number of another shape: what is wrong with it, and nothing is sent", async () => {
    show(SaveSender);
    await fill();
    write(PHONE, "09000 abc");
    await submit();
    expect(alerts()).toEqual([CONTACTS_COPY.phoneInvalid]);
    expect(calls).toEqual([]);
  });

  it("a new number: sent once, told, closed, and the conversation read again", async () => {
    show(SaveSender);
    await fill();
    await submit();
    expect(calls).toHaveLength(1);
    expect(calls[0]).toMatchObject({
      path: "/api/v1/messaging/conversations/x/contact",
      method: "POST",
      body: { name: "[Tên] X", phone: "0900 000 009", contactType: "Seller" },
    });
    expect(told()).toEqual([`Đã lưu [Tên] X vào ${LABELS.Contact.pref}.`]);
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(onSaved).toHaveBeenCalledTimes(1);
  });

  it.each([
    [{ known: "owner", name: "[Tên] A" }, "Số này đã có trong sàn, là của [Tên] A."],
    [{ known: "owner" }, `Số này đã có trong sàn. Nhờ ${LABELS.TeamLead.pref} gắn.`],
    [
      { known: "buyer", name: "[Tên] K" },
      "Số này là của một khách mua trong sàn. Bản này chưa gắn được cuộc trò chuyện với khách mua.",
    ],
    [{ known: "two" }, "Số này nằm ở hai liên hệ. Gọi để kiểm."],
  ])("a number the brokerage has: %j", async (known, sentence) => {
    answer = says(known);
    show(SaveSender);
    await fill();
    await submit();
    expect(told()).toEqual([sentence]);
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(onSaved).toHaveBeenCalledTimes(1);
  });
});

describe("the page is another person's or another company's when the answer comes", () => {
  it.each([
    ["the number is an owner's", { known: "owner", name: "[Tên] A" }],
    ["saved", { saved: true }],
  ])("%s: nothing is told, and nobody is named", async (_, body) => {
    let come = (_: Response) => {};
    answer = () => new Promise((done) => (come = done));
    const page = show(SaveSender);
    await fill();
    await submit();
    page.rerender(drawn(SaveSender, "TeamLead", { owner: "g B" }));
    await act(async () => come(Response.json(body)));
    expect(told(), "somebody of the company before is named").toEqual([]);
  });
});

describe("when it did not work", () => {
  it("an answer that got lost: everything typed stays, and the same press again is the same save", async () => {
    answer = () => Promise.reject(new TypeError("offline"));
    show(SaveSender);
    await fill();
    await submit();
    expect(alerts()).toEqual([INBOX_COPY.unsure]);
    expect(screen.getByRole<HTMLInputElement>("textbox", { name: NAME }).value).toBe(" [Tên] X ");
    await submit();
    expect(calls[1]!.body).toEqual(calls[0]!.body);
    write(NAME, "[Tên] Y");
    await submit();
    expect(calls[2]!.body.requestId).not.toBe(calls[0]!.body.requestId);
  });

  it("refused by a rule: not stored, said so", async () => {
    answer = says({ error: "bad-request", why: "phone" }, 422);
    show(SaveSender);
    await fill();
    await submit();
    expect(alerts()).toEqual([INBOX_COPY.notStored]);
  });

  it.each([403, 404])(
    "%i: nothing to press again, and the words are still there to copy",
    async (status) => {
      answer = says({ error: "x" }, status);
      show(SaveSender);
      await fill();
      await submit();
      expect(alerts()).toEqual(["Cuộc này không còn là của bạn."]);
      expect(screen.queryByRole("button", { name: SAVE })).toBeNull();
      expect(screen.getByRole<HTMLInputElement>("textbox", { name: PHONE }).value).not.toBe("");
    },
  );

  it("signed out: copy first", async () => {
    answer = says({ error: "x" }, 401);
    show(SaveSender);
    await fill();
    await submit();
    expect(alerts()).toEqual([INBOX_COPY.copyFirst]);
    expect(onSaved, "the inbox does not learn that the session ended").toHaveBeenCalledOnce();
  });

  describe.each([
    ["saving", SaveSender, SAVE, "Chưa lưu được liên hệ. Mở lại và ghi lại giúp."],
    ["correcting", CorrectNumber, CORRECT, "Chưa sửa được số tự khai. Mở lại và ghi lại giúp."],
  ])("%s, closed while it is on its way", (_, Dialog, title, notDone) => {
    const UNSURE = "Chưa rõ đã lưu chưa. Xem lại cuộc này trước khi ghi lại.";
    /** Sent, closed, and the answer still to come. */
    const leave = async () => {
      let come = (_: Response | Error) => {};
      answer = () =>
        new Promise((done, lost) => {
          come = (it) => (it instanceof Error ? lost(it) : done(it));
        });
      show(Dialog);
      if (Dialog === SaveSender) await fill();
      else {
        await press(title);
        write(PHONE, "0900 000 009");
      }
      await submit();
      await press(FRAME_COPY.confirm.cancel);
      expect(screen.queryByRole("dialog"), "it does not close").toBeNull();
      return (it: Response | Error) => act(async () => come(it));
    };
    const phone = () => screen.getByRole<HTMLInputElement>("textbox", { name: PHONE });

    it.each([
      ["refused by a rule", () => Response.json({ why: "phone" }, { status: 422 }), notDone, 0],
      ["signed out", () => Response.json({}, { status: 401 }), notDone, 1],
      ["lost", () => new TypeError("offline"), UNSURE, 1],
      ["not theirs any more", () => Response.json({}, { status: 403 }), SENDER_COPY.gone, 0],
    ])("%s: told once, and the box opened again says nothing of it", async (_, it, said, read) => {
      const come = await leave();
      await come(it());
      expect(told(), "failed without a word").toEqual([said]);
      expect(onSaved).toHaveBeenCalledTimes(read);
      await press(title);
      expect(alerts(), "an old error over empty fields").toEqual([]);
      expect(phone().value).toBe("");
    });

    it.each([
      ["saved", () => Response.json({ saved: true })],
      ["refused", () => Response.json({ why: "phone" }, { status: 422 })],
    ])("opened again before it is %s: what is typed there stays", async (_, it) => {
      const come = await leave();
      await press(title);
      write(PHONE, "0900 000 008");
      expect(phone().readOnly, "held by a save that is not its own").toBe(false);
      await come(it() as Response);
      expect(screen.queryByRole("dialog"), "closed by the answer to another").not.toBeNull();
      expect(phone().value).toBe("0900 000 008");
      expect(alerts()).toEqual([]);
      expect(told()).toHaveLength(1);
    });
  });

  it("closing with something typed asks first", async () => {
    show(SaveSender);
    await fill();
    await press(FRAME_COPY.confirm.cancel);
    expect(screen.getByText(FRAME_COPY.discard.title)).toBeTruthy();
  });
});

describe("correcting the number they gave", () => {
  it("asks for the number only, and changes it in this conversation", async () => {
    answer = says({ saved: true });
    show(CorrectNumber);
    await press(CORRECT);
    expect(screen.getAllByRole("textbox")).toHaveLength(1);
    expect(screen.queryByRole("combobox")).toBeNull();
    await submit();
    expect(alerts()).toEqual([CONTACTS_COPY.phonesMissing]);
    write(PHONE, "0900 000 010");
    await submit();
    expect(calls).toEqual([
      {
        path: "/api/v1/messaging/conversations/x/contact",
        method: "PATCH",
        body: { phone: "0900 000 010" },
      },
    ]);
    expect(told()).toEqual(["Đã sửa số tự khai."]);
    expect(onSaved).toHaveBeenCalledTimes(1);
  });
});

it("saves with the number they gave already, without asking for it again", async () => {
  render(
    <SessionRoles roles={["TeamLead"]}>
      <InboxDrafts owner="g">
        <SaveSender
          conversationId="x"
          offered
          onOpen={() => {}}
          mine
          ask={ASK}
          onSaved={onSaved}
          hasNumber
        />
      </InboxDrafts>
    </SessionRoles>,
  );
  await press(SAVE);
  expect(screen.queryByRole("textbox", { name: PHONE })).toBeNull();
  write(NAME, "[Tên] X");
  await pick(LABELS.Seller.pref);
  await submit();
  expect(calls[0]!.body).toEqual({
    requestId: expect.any(String),
    name: "[Tên] X",
    contactType: "Seller",
  });
  expect(onSaved).toHaveBeenCalledOnce();
});

it("a colleague writes their number down while the dialog is open: the one typed here is not dropped without a word", async () => {
  answer = says({ error: "conflict", why: "changed" }, 409);
  const at = (hasNumber: boolean) => (
    <SessionRoles roles={["TeamLead"]}>
      <InboxDrafts owner="g">
        <SaveSender
          conversationId="x"
          offered
          onOpen={() => {}}
          mine
          ask={ASK}
          onSaved={onSaved}
          hasNumber={hasNumber}
        />
      </InboxDrafts>
    </SessionRoles>
  );
  const { rerender } = render(at(false));
  await fill();
  rerender(at(true));
  expect(screen.getByRole<HTMLInputElement>("textbox", { name: PHONE }).value).toBe("0900 000 009");
  await submit();
  expect(calls[0]!.body, "the typed number was dropped").toMatchObject({ phone: "0900 000 009" });
  expect(alerts()).toEqual([INBOX_COPY.notStored]);
});
