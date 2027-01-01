// @vitest-environment jsdom
// Row ZL-8 (gui-can-qua-zalo-cua-san, E5): where the keyboard is once the block that saves a buyer is gone. On the way, where the person
// was; and never taken from somebody who went on to write the message while the save was still on its way. Nor from a drawer that only
// opens again: nobody pressed anything there, and its name is what is read first.
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useRowPick } from "@/components/candidate/row-pick";
import { LABELS } from "@/generated/labels";
import type { ContactsDoor } from "@/modules/contacts/ui";
import { SessionRoles } from "@/modules/identity/ui";
import { SendToCustomers } from "@/modules/messaging/ui";
import { InboxDrafts } from "@/modules/messaging/ui/inbox/drafts";
import { doors, OFFER, view } from "@/modules/messaging/ui/person/fixture";
import { ZaloPeople } from "@/modules/messaging/ui/person/people";
import { BuyerPicker, type ChosenBuyer } from "@/modules/messaging/ui/send/buyer-picker";
import { SEND_COPY } from "@/modules/sharing/ui";

import { pressesKeepTime } from "./event-clock";
import { pageSend, sendListing } from "./support/send-units";
import { digestsMade } from "./support/gui-can-zalo-ma-bam";

pressesKeepTime();

vi.mock("@/components/templates/notify", () => ({ notifyResult: vi.fn() }));

type Written = Awaited<ReturnType<ContactsDoor["add"]>>;
const SAVED = { kind: "saved", row: { id: "p", fullName: "[Tên] P" } } as Written;
let answer: (of: Written) => void;
beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
  Element.prototype.getAnimations ??= () => [];
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  window.history.replaceState(null, "", "/");
});

function Form() {
  const [chosen, choose] = useState<ChosenBuyer | null>(null);
  return (
    <>
      <BuyerPicker
        chosen={chosen}
        everybody={false}
        find={async () => ({ buyers: [] })}
        contacts={{ add: () => new Promise<Written>((done) => (answer = done)) }}
        onChoose={choose}
      />
      <textarea aria-label="words" />
    </>
  );
}
const wait = (ms = 400) => act(async () => void (await vi.advanceTimersByTimeAsync(ms)));
const button = (name: string) => screen.getByRole("button", { name });
/** By the keyboard: the button has the focus as it is pressed. */
const press = async (name: string) => {
  act(() => button(name).focus());
  await act(async () => void fireEvent.click(button(name)));
};
async function opened() {
  render(
    <InboxDrafts owner="g A">
      <Form />
    </InboxDrafts>,
  );
  await wait();
  await press("Lưu khách mới");
}
async function saving() {
  await opened();
  const type = (label: string, value: string) =>
    fireEvent.change(screen.getByLabelText(label), { target: { value } });
  type(LABELS.ContactFullName.pref, "[Tên] P");
  type(LABELS.ContactPhones.pref, "0900 000 021");
  fireEvent.click(screen.getByRole("radio", { name: LABELS.Buyer.pref }));
  await press("Lưu");
}
const ends = async () => {
  await act(async () => answer(SAVED));
  await wait();
  expect(screen.getByRole<HTMLInputElement>("combobox").value, "the scene: nobody is chosen").toBe(
    "[Tên] P",
  );
};

it("the block opens: the name is written next", async () => {
  await opened();
  expect(document.activeElement, "the keyboard lost its place").toBe(
    screen.getByLabelText(LABELS.ContactFullName.pref),
  );
});
it("saved, and the person waited: the field of the buyer", async () => {
  await saving();
  await ends();
  expect(document.activeElement, "the keyboard lost its place").toBe(screen.getByRole("combobox"));
});
it("saved while the person writes the message: they go on writing", async () => {
  await saving();
  const words = screen.getByLabelText("words");
  act(() => words.focus());
  await ends();
  expect(document.activeElement, "the keyboard was taken away").toBe(words);
});
it("left without saving: the button that opened it", async () => {
  await opened();
  await press("Thôi");
  await wait();
  expect(document.activeElement, "the keyboard lost its place").toBe(button("Lưu khách mới"));
});
it("left with something typed, and it is let go: the button that opened it", async () => {
  await opened();
  fireEvent.change(screen.getByLabelText(LABELS.ContactFullName.pref), {
    target: { value: "[Tên] P" },
  });
  await press("Thôi");
  await wait();
  await press("Bỏ thay đổi");
  await wait(1_500);
  expect(screen.queryByLabelText(LABELS.ContactFullName.pref), "the scene: it is open").toBeNull();
  expect(document.activeElement, "the keyboard lost its place").toBe(button("Lưu khách mới"));
});

describe("the drawer opens again on the buyer it had", () => {
  const PAGE = {
    ...pageSend([sendListing("u1", "0703", "[Tòa A]")]),
    ...{ unitWord: "căn", live: false },
  };
  const SEND = "POST /conversations/talk-x/listings";
  function Grid() {
    const pick = useRowPick()!;
    return (
      <>
        <input
          type="checkbox"
          aria-label="unit"
          checked={pick.ticked("u1")}
          onChange={() => pick.toggle("u1")}
        />
        {pick.strip}
        {pick.draft ? (
          <section>
            {pick.draft.body}
            {pick.draft.footer}
          </section>
        ) : null}
      </>
    );
  }
  const pass = async (ms = 1_000) => {
    // The digest is made outside the clock of the test.
    for (let n = 0; n < 4; n += 1)
      await act(async () => {
        await digestsMade();
        await vi.advanceTimersByTimeAsync(ms / 4);
      });
  };
  const click = async (what: HTMLElement, ms?: number) => {
    fireEvent.pointerDown(what);
    fireEvent.click(what);
    await pass(ms);
  };
  const openDrawer = () =>
    click(
      within(document.querySelector<HTMLElement>('[data-place="strip"]')!).getByRole("button", {
        name: SEND_COPY.sendToCustomer(1),
      }),
    );
  /** M is chosen in the drawer. */
  async function drawer(other: object = {}) {
    vi.useRealTimers();
    vi.useFakeTimers({
      toFake: [
        "setTimeout",
        "clearTimeout",
        "performance",
        "requestAnimationFrame",
        "cancelAnimationFrame",
      ],
    });
    doors({
      "POST /buyers": { buyers: [{ contactId: "m", name: "[Tên] M", tails: ["021"] }] },
      "GET /relations/m": {
        offer: OFFER,
        relation: { ...view({ relation: "friend" }), buyer: true },
      },
      [SEND]: { httpStatus: 201, taskId: "t", entryId: "e" },
      "GET /tasks/t": { state: "done" },
      ...other,
    } as Parameters<typeof doors>[0]);
    render(
      <InboxDrafts owner="me">
        <SessionRoles roles={["BuyerAgent"]}>
          <ZaloPeople people={{ offer: OFFER, relations: {} }}>
            <SendToCustomers {...PAGE}>
              <Grid />
            </SendToCustomers>
          </ZaloPeople>
        </SessionRoles>
      </InboxDrafts>,
    );
    await pass();
    await click(screen.getByLabelText("unit"));
    await openDrawer();
    const input = screen.getByRole("combobox");
    fireEvent.mouseDown(input);
    fireEvent.click(input);
    await pass();
    await click(screen.getByRole("option", { name: /M ·/ }));
  }
  const again = async () => {
    act(() => window.history.back());
    await pass();
    expect(screen.queryByRole("combobox"), "the scene: the drawer did not close").toBeNull();
    act(() => (document.activeElement as HTMLElement | null)?.blur());
    await openDrawer();
    expect(screen.getByRole<HTMLInputElement>("combobox").value, "the scene: no buyer").toBe(
      "[Tên] M",
    );
  };

  it("the line of how they stand does not take the keyboard", async () => {
    await drawer();
    await again();
    expect(screen.getByText("Đã là bạn với Zalo của sàn.")).toBeTruthy();
    expect(document.activeElement, "the opening of the drawer moved the keyboard").toBe(
      document.body,
    );
  });
  it.each([
    [
      "a unit changed on the way",
      {
        httpStatus: 409,
        why: "units-moved",
        units: [{ listingId: "u1", copyText: "0703 · giá mới" }],
      },
      "Căn 0703 vừa đổi.",
    ],
    ["the answer was lost", { httpStatus: 500 }, "Chưa rõ đã gửi chưa"],
  ])("pressed by the keyboard, and %s: it goes on from the sentence", async (_, answer, said) => {
    await drawer({ [SEND]: answer });
    const send = screen.getByRole("button", { name: "Gửi 1 căn cho [Tên] M" });
    act(() => send.focus());
    await click(send, 5_000);
    expect(screen.getByText(said, { exact: false }), "the scene: it is not said").toBeTruthy();
    const at = document.activeElement;
    expect(at?.getAttribute("role"), "the keyboard lost its place").toBe("status");
    expect(at?.textContent, "the keyboard is on another sentence").toContain(said);
  });
  // One that did not go is told where the button would stand, though nobody pressed anything in this opening.
  it("nor does a message that turned out not to go while the drawer was closed", async () => {
    const task = { state: "going" };
    await drawer({ "GET /tasks/t": task });
    await click(screen.getByRole("button", { name: "Gửi 1 căn cho [Tên] M" }), 1_000);
    expect(screen.getByText("Đang gửi…"), "the scene: it is not on its way").toBeTruthy();
    act(() => window.history.back());
    await pass();
    expect(screen.queryByRole("combobox"), "the scene: the drawer did not close").toBeNull();
    Object.assign(task, { state: "not-done", why: "refused" });
    await pass(5_000);
    act(() => (document.activeElement as HTMLElement | null)?.blur());
    await openDrawer();
    expect(screen.getByText("Chưa đi: Zalo từ chối tin này.", { exact: false })).toBeTruthy();
    expect(
      screen.queryByRole("button", { name: "Gửi 1 căn cho [Tên] M" }),
      "the scene: it does not stand in place of the button",
    ).toBeNull();
    expect(document.activeElement, "the opening of the drawer moved the keyboard").toBe(
      document.body,
    );
  });
  it("nor does what came of the press before", async () => {
    await drawer();
    await click(screen.getByRole("button", { name: "Gửi 1 căn cho [Tên] M" }), 5_000);
    const gone = "Đã chuyển 1 căn cho [Tên] M.";
    expect(screen.getByText(gone)).toBeTruthy();
    await again();
    expect(screen.getByText(gone)).toBeTruthy();
    expect(document.activeElement, "the opening of the drawer moved the keyboard").toBe(
      document.body,
    );
  });
});
