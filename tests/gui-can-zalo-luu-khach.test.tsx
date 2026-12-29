// @vitest-environment jsdom
// Row ZL-8 (gui-can-qua-zalo-cua-san, AC-5): saving a buyer from another screen. One press or two make one contact; what is wrong
// is said with the Contacts screen's own sentences; a number of my own buyer offers that buyer, and a number of anybody else says
// what that screen says and nothing more.
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { OWN_PRESS_MS } from "@/components/candidate/own-press";
import { FRAME_COPY } from "@/components/templates/frame-copy";
import { LABELS } from "@/generated/labels";
import type { ContactInput, ContactRow } from "@/modules/contacts";
import { CONTACTS_COPY, SaveBuyer, type ContactsDoor } from "@/modules/contacts/ui";

import { pressesKeepTime } from "./event-clock";

pressesKeepTime();
const notified: string[] = [];

type Written = Awaited<ReturnType<ContactsDoor["add"]>>;

const BUYER = LABELS.Buyer.pref;
const TENANT = LABELS.Tenant.pref;
const MINE = { id: "contact-m", fullName: "[Tên] M" };

const saved = (input: ContactInput): Written => ({
  kind: "saved",
  row: { id: "contact-new", fullName: input.fullName.trim() } as ContactRow,
});
const taken = (who: { id: string; fullName: string }): Written => ({
  kind: "refused",
  why: "number-taken",
  taken: { ...who, index: 0 },
});

function draw(answer: (input: ContactInput) => Written | Promise<Written> = saved) {
  const add = vi.fn(async (input: ContactInput) => answer(input));
  const on = { onSaved: vi.fn(), onChoose: vi.fn(), onCancel: vi.fn() };
  const tell = ({ message }: { message: string }) => void notified.push(message);
  const mine = (id: string) => (id === MINE.id ? MINE.fullName : undefined);
  const drawn = render(<SaveBuyer door={{ add }} mine={mine} tell={tell} {...on} />);
  return { ...drawn, ...on, add };
}

const name = () => screen.getByLabelText(LABELS.ContactFullName.pref);
const phone = () => screen.getByLabelText(LABELS.ContactPhones.pref);
const button = (text: string) => screen.getByRole("button", { name: text });
const save = () => button("Lưu");
const press = (what: HTMLElement) => act(async () => void fireEvent.click(what));
const type = (field: HTMLElement, value: string) => fireEvent.change(field, { target: { value } });
const alerts = () => screen.queryAllByRole("alert").map((a) => a.textContent);

function fill({ who = "[Tên] N", number = "0900 000 021", kind = BUYER as string } = {}) {
  type(name(), who);
  type(phone(), number);
  if (kind) fireEvent.click(screen.getByRole("radio", { name: kind }));
}

afterEach(() => {
  cleanup();
  notified.length = 0;
});

describe("a new buyer saved in place", () => {
  it.each([
    [BUYER, "Buyer"],
    [TENANT, "Tenant"],
  ])(
    "%s: the name, the number and the type go once, and the contact is handed back",
    async (kind, code) => {
      const { add, onSaved, onChoose, onCancel } = draw();
      fill({ who: "  [Tên] N ", kind });
      await press(save());
      expect(add.mock.calls).toEqual([
        [{ fullName: "[Tên] N", phones: ["0900 000 021"], contactTypes: [code] }],
      ]);
      expect(onSaved.mock.calls).toEqual([[{ id: "contact-new", name: "[Tên] N" }]]);
      expect(onChoose).not.toHaveBeenCalled();
      expect(onCancel).not.toHaveBeenCalled();
    },
  );

  it("two presses in one moment save once", async () => {
    let answer = (_: Written) => {};
    const { add, onSaved } = draw(() => new Promise<Written>((done) => (answer = done)));
    fill();
    act(() => {
      save().click();
      save().click();
    });
    expect(add, "one buyer was saved twice").toHaveBeenCalledTimes(1);
    expect(
      screen.getByRole<HTMLButtonElement>("button", { name: CONTACTS_COPY.saving }).disabled,
    ).toBe(true);
    await act(async () => answer(saved({ fullName: "[Tên] N", phones: [], contactTypes: [] })));
    expect(onSaved).toHaveBeenCalledTimes(1);
  });

  it("offers a buyer and a tenant, and no owner", () => {
    draw();
    expect(screen.getAllByRole("radio").map((r) => r.textContent)).toEqual([BUYER, TENANT]);
  });
});

describe("what is wrong is said as on the Contacts screen", () => {
  it.each([
    ["no name", { who: " " }, CONTACTS_COPY.nameMissing],
    ["a name too long", { who: "N".repeat(101) }, CONTACTS_COPY.nameTooLong],
    ["no number", { number: "" }, CONTACTS_COPY.phonesMissing],
    ["a wrong number", { number: "0900 000" }, CONTACTS_COPY.phoneInvalid],
    ["no type", { kind: "" }, CONTACTS_COPY.typesMissing],
  ])("%s: its sentence alone, and nothing is sent", async (_, typed, sentence) => {
    const { add } = draw();
    fill(typed);
    await press(save());
    expect(alerts()).toEqual([sentence]);
    expect(add).not.toHaveBeenCalled();
  });

  it("what the server finds wrong stands under its field", async () => {
    draw(() => ({
      kind: "refused",
      why: "invalid",
      problems: [{ field: "phones", why: "invalid", index: 0 }],
    }));
    fill();
    await press(save());
    expect(alerts()).toEqual([CONTACTS_COPY.phoneInvalid]);
  });

  it.each([
    ["offline", FRAME_COPY.saveFailedOffline.title],
    ["forbidden", FRAME_COPY.refusedAction],
    ["expired", CONTACTS_COPY.editFailed],
    ["fault", CONTACTS_COPY.editFailed],
  ] as const)("%s: says so, keeps the words, and the next press saves", async (why, sentence) => {
    let first = true;
    const { onSaved } = draw((input) => {
      if (!first) return saved(input);
      first = false;
      return { kind: "refused", why };
    });
    fill();
    await press(save());
    expect(alerts()).toEqual([sentence]);
    expect((name() as HTMLInputElement).value).toBe("[Tên] N");
    expect(onSaved).not.toHaveBeenCalled();
    await press(save());
    expect(alerts()).toEqual([]);
    expect(onSaved).toHaveBeenCalledTimes(1);
  });
});

describe("a number that is somebody's already", () => {
  it("my own buyer: says whose, and offers that buyer", async () => {
    const { onChoose, onSaved } = draw(() => taken(MINE));
    fill();
    await press(save());
    expect(alerts()).toEqual(["Số này đã là của [Tên] M."]);
    await press(button("Chọn [Tên] M"));
    expect(onChoose.mock.calls).toEqual([["contact-m"]]);
    expect(onSaved).not.toHaveBeenCalled();
  });

  it("a colleague's buyer and an owner: the same sentence and the same page, with nobody to choose", async () => {
    const pages: string[] = [];
    for (const id of ["contact-q", "owner-c"]) {
      const { container } = draw(() => taken({ id, fullName: "[Tên] X" }));
      fill();
      await press(save());
      expect(alerts()).toEqual([CONTACTS_COPY.numberTaken("[Tên] X")]);
      expect(
        screen.queryByRole("button", { name: /^Chọn/ }),
        "somebody else's buyer was offered",
      ).toBeNull();
      pages.push(container.innerHTML.replace(/_r_\w+_|«r\w+»|base-ui-[\w:-]+/g, "id"));
      cleanup();
    }
    expect(pages[0]).toBe(pages[1]);
  });

  it("goes with the number it was about", async () => {
    draw(() => taken(MINE));
    fill();
    await press(save());
    type(phone(), "0900 000 022");
    expect(alerts()).toEqual([]);
    expect(screen.queryByRole("button", { name: "Chọn [Tên] M" })).toBeNull();
  });
});

describe("leaving it", () => {
  it("nothing typed: «Thôi» leaves at once", async () => {
    const { add, onCancel } = draw();
    await press(button(FRAME_COPY.confirm.cancel));
    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(add).not.toHaveBeenCalled();
  });

  it.each([
    ["a name", () => type(name(), "[Tên] N")],
    ["a number", () => type(phone(), "0900")],
    ["a type", () => void fireEvent.click(screen.getByRole("radio", { name: TENANT }))],
  ])("%s given: asks first, stays or leaves, and saves nothing", async (_, give) => {
    const { add, onCancel } = draw();
    give();
    await press(button(FRAME_COPY.confirm.cancel));
    expect(screen.getByRole("alertdialog").textContent).toContain(FRAME_COPY.discard.title);
    await press(button(FRAME_COPY.discard.stay));
    expect(onCancel).not.toHaveBeenCalled();
    await press(button(FRAME_COPY.confirm.cancel));
    // The second click of a double click on «Thôi» drops nothing: only a press after the question was there to read.
    await act(async () => void fireEvent.click(button(FRAME_COPY.discard.discard), { detail: 1 }));
    expect(onCancel, "typed words went with a double click").not.toHaveBeenCalled();
    await act(() => new Promise((read) => setTimeout(read, OWN_PRESS_MS + 50)));
    await press(button(FRAME_COPY.discard.discard));
    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(add).not.toHaveBeenCalled();
  });

  it("while it is being saved: «Thôi» leaves without asking about words that are on their way", async () => {
    const { onCancel } = draw(() => new Promise<Written>(() => {}));
    fill();
    await press(save());
    await press(button(FRAME_COPY.confirm.cancel));
    expect(screen.queryByRole("alertdialog")).toBeNull();
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it.each([
    ["saved", saved, CONTACTS_COPY.added("[Tên] N")],
    ["refused", () => taken(MINE), CONTACTS_COPY.numberTaken("[Tên] M")],
    [
      "lost",
      (): Written => ({ kind: "refused", why: "offline" }),
      FRAME_COPY.saveFailedOffline.title,
    ],
  ])(
    "closed while it was being %s: the result is told, and nobody is chosen",
    async (_, how, told) => {
      let answer = (_: Written) => {};
      const { onSaved, unmount } = draw(() => new Promise<Written>((done) => (answer = done)));
      fill();
      await press(save());
      unmount();
      await act(async () =>
        answer(how({ fullName: "[Tên] N", phones: ["0900 000 021"], contactTypes: ["Buyer"] })),
      );
      expect(notified).toEqual([told]);
      expect(onSaved).not.toHaveBeenCalled();
    },
  );
});
