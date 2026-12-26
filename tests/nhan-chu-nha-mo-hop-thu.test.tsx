// @vitest-environment jsdom
// Row ZL-5 (nhan-chu-nha-tu-hom-nay), Task 7: the way to the inbox at an owner of a unit and in the record of a contact, over the real
// owner part. It stands only where there is a conversation, opens that very one, and asks before it drops what is typed around it.
import { act, cleanup, createEvent, fireEvent, render, screen } from "@testing-library/react";
import { useState, type ReactNode } from "react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { useRecordLeave } from "@/components/candidate/data-region";
import { OWN_PRESS_MS } from "@/components/candidate/own-press";
import { RecordPanel } from "@/components/candidate/record-panel";
import { FRAME_COPY } from "@/components/templates/frame-copy";
import { Input } from "@/components/ui/input";
import { LABELS, type ConceptCode } from "@/generated/labels";
import type { OwnerRow } from "@/modules/contacts";
import {
  OwnerDoorProvider,
  useOwnerPart,
  type OwnerDoor,
  type OwnerWords,
} from "@/modules/contacts/ui";
import { SessionRoles } from "@/modules/identity/ui";

import type { ZaloPeople as Read } from "@/modules/messaging/relation";
import { InboxDrafts } from "@/modules/messaging/ui/inbox/drafts";
import { doors, NEVER, OFFER, view, type Answers } from "@/modules/messaging/ui/person/fixture";
import { ZaloPeople } from "@/modules/messaging/ui/person/people";

import { clockAhead, secondPress } from "./support/second-press";

const { push } = vi.hoisted(() => ({ push: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push, refresh: () => {} }) }));
vi.mock("@/components/templates/notify", () => ({ notifyResult: vi.fn() }));

const label = (code: ConceptCode) => LABELS[code].pref;
const WORDS: OwnerWords = {
  title: label("OwnersOfListing"),
  add: label("AddListingOwner"),
  reveal: label("RevealOwnerPhone"),
  remove: label("RemoveListingOwner"),
  name: label("OwnerName"),
  phone: label("OwnerPhone"),
  seller: label("Seller"),
  landlord: label("Landlord"),
  erased: label("ErasedOnRequest"),
  edit: label("Edit"),
  unit: label("Unit"),
};
const owner = (contactId: string, more: Partial<OwnerRow> = {}): OwnerRow => ({
  ...{ id: `o-${contactId}`, contactId, fullName: "[Tên] A", contactType: "Seller" },
  phoneTail: "001",
  ...more,
});
beforeAll(() => {
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
  Element.prototype.getAnimations ??= () => [];
  window.matchMedia ??= ((q: string) => ({
    matches: false,
    media: q,
    addEventListener: () => {},
    removeEventListener: () => {},
  })) as unknown as typeof window.matchMedia;
});
let answers: Answers;
beforeEach(() => {
  push.mockReset();
  answers = {};
  doors(answers);
  Element.prototype.scrollIntoView ??= () => {};
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

function Part() {
  const part = useOwnerPart({ listingId: "unit" });
  return part ? (
    <>
      {part.head}
      {part.body}
    </>
  ) : null;
}
function pageOf(session: string, people: Read | null, owners: OwnerRow[], inside?: ReactNode) {
  const door = {
    list: async () => ({ mine: true, owners }),
    contactPhones: async () => ({ kind: "shown", phones: ["0900000001"] }),
    edit: async () => ({ kind: "refused", why: "forbidden" }),
  } as unknown as OwnerDoor;
  return (
    <SessionRoles roles={["ListAgent"]}>
      <InboxDrafts owner={session}>
        <ZaloPeople people={people}>
          <OwnerDoorProvider live={false} door={door} words={WORDS}>
            {inside ?? <Part />}
          </OwnerDoorProvider>
        </ZaloPeople>
      </InboxDrafts>
    </SessionRoles>
  );
}
async function show(people: Read | null, owners: OwnerRow[]) {
  const page = render(pageOf("me", people, owners));
  await act(async () => {});
  return page;
}
const buttons = () => screen.queryAllByRole("link", { name: new RegExp(`^Mở ${label("Inbox")}`) });
const hrefs = () => buttons().map((at) => at.getAttribute("href"));
const known = (talks: Record<string, string>, ...ids: string[]): Read => ({
  offer: OFFER,
  relations: Object.fromEntries(ids.map((id) => [id, view({ relation: "friend" })])),
  talks,
});

it("two owners of one name: each opens their own conversation; one without any has no button", async () => {
  await show(known({ a: "t-1", b: "t-2" }, "a", "b", "c"), [owner("a"), owner("b"), owner("c")]);
  expect(hrefs()).toEqual(["/inbox/a?conversation=t-1", "/inbox/b?conversation=t-2"]);
});

it("another session: a conversation of the one before is not named", async () => {
  const page = await show(known({ a: "t-1" }, "a"), [owner("a")]);
  expect(buttons()).toHaveLength(1);
  page.rerender(pageOf("somebody else", known({}, "a"), [owner("a")]));
  await act(async () => {});
  expect(buttons()).toHaveLength(0);
});

it("a press goes to the inbox", async () => {
  await show(known({ a: "t-1" }, "a"), [owner("a")]);
  fireEvent.click(buttons()[0]!);
  expect(push.mock.calls).toEqual([["/inbox/a?conversation=t-1"]]);
});

it("a press with a key held is the browser's", async () => {
  await show(known({ a: "t-1" }, "a"), [owner("a")]);
  const event = createEvent.click(buttons()[0]!, { metaKey: true });
  // The page of the test goes nowhere.
  const stop = (e: Event) => e.preventDefault();
  window.addEventListener("click", stop);
  fireEvent(buttons()[0]!, event);
  window.removeEventListener("click", stop);
  expect(push).not.toHaveBeenCalled();
});

it("nothing to say of how they stand: the button is still drawn", async () => {
  await show({ offer: OFFER, relations: { a: NEVER }, talks: { a: "t-1" } }, [
    owner("a", { phoneTail: null }),
  ]);
  expect(buttons()).toHaveLength(1);
  expect(buttons()[0]!.closest(".hidden")).toBeNull();
});

it("an owner written since the page was read: our own server names the conversation", async () => {
  answers["GET /relations/n"] = { offer: OFFER, relation: view(), talk: "t-9" };
  await show(known({}), [owner("n")]);
  expect(hrefs()).toEqual(["/inbox/n?conversation=t-9"]);
});

it("an erased owner, and a page without the network: no button", async () => {
  await show(known({ a: "t-1" }, "a"), [owner("a", { erased: true })]);
  expect(buttons()).toHaveLength(0);
  cleanup();
  await show(null, [owner("a")]);
  expect(buttons()).toHaveLength(0);
});

describe("something is typed around the button", () => {
  const { discard } = FRAME_COPY;
  const press = async (name: string) => {
    fireEvent.click(screen.getByRole("button", { name }));
    await act(async () => {});
  };
  const way = async () => {
    fireEvent.click(buttons()[0]!);
    await act(async () => {});
  };
  const field = (name: string) => screen.getByRole<HTMLInputElement>("textbox", { name });
  const type = (name: string, value: string) =>
    fireEvent.change(field(name), { target: { value } });
  /** Asked, stays with every letter, asked again, and gone once they say so. */
  async function asked(name: string, value: string) {
    await way();
    expect(push, "left the record unasked").not.toHaveBeenCalled();
    expect(screen.getByText(discard.title)).toBeTruthy();
    await press(discard.stay);
    expect(push, "left the record unasked").not.toHaveBeenCalled();
    expect(field(name).value, "the words are gone").toBe(value);
    await way();
    await press(discard.discard);
    expect(push.mock.calls).toEqual([["/inbox/a?conversation=t-1"]]);
  }
  const unasked = async () => {
    await way();
    expect(screen.queryByText(discard.title), "asked about nothing").toBeNull();
    expect(push.mock.calls).toEqual([["/inbox/a?conversation=t-1"]]);
  };

  it("a new owner being written", async () => {
    await show(known({ a: "t-1" }, "a"), [owner("a")]);
    await press(WORDS.add);
    type(WORDS.name, "[Tên] B");
    await asked(WORDS.name, "[Tên] B");
  });

  // The question comes up under the finger, and its answer loses what was typed: the press that brought it up is not that answer.
  it("a double press on the way there drops nothing: the question takes a press of its own", async () => {
    const pass = clockAhead();
    await show(known({ a: "t-1" }, "a"), [owner("a")]);
    await press(WORDS.add);
    type(WORDS.name, "[Tên] B");
    await way();
    const drop = () => screen.queryByRole("button", { name: discard.discard });
    await secondPress(drop());
    expect(push, "a double press dropped the words").not.toHaveBeenCalled();
    expect(drop(), "the question went away").not.toBeNull();
    await pass(OWN_PRESS_MS);
    await secondPress(drop());
    expect(push.mock.calls, "a press of its own is lost").toEqual([["/inbox/a?conversation=t-1"]]);
  });

  it("the box of a new owner, still empty: nothing is asked", async () => {
    await show(known({ a: "t-1" }, "a"), [owner("a")]);
    await press(WORDS.add);
    await unasked();
  });

  const edited = async () => {
    await show(known({ a: "t-1" }, "a"), [owner("a", { contactVersion: 1, inCharge: true })]);
    fireEvent.click(document.querySelector('[data-slot="owner-line"] [aria-haspopup="menu"]')!);
    fireEvent.click(await screen.findByRole("menuitem", { name: WORDS.edit! }));
    await act(async () => {});
  };
  it("an owner being edited", async () => {
    await edited();
    type(WORDS.name, "[Tên] A mới");
    await asked(WORDS.name, "[Tên] A mới");
  });

  it("an edit that changed nothing: nothing is asked", async () => {
    await edited();
    await unasked();
  });

  // What the rest of the record keeps: the edit of the unit, the words of a call. They tell the frame around them.
  function Rest() {
    const [words, setWords] = useState("");
    useRecordLeave({
      dirty: words !== "",
      question: discard.title,
      why: discard.why,
      confirm: discard.discard,
      stay: discard.stay,
      settle: true,
    });
    return <Input aria-label="note" value={words} onChange={(e) => setWords(e.target.value)} />;
  }
  const inFrame = async () => {
    const body = (
      <>
        <Rest />
        <Part />
      </>
    );
    const frame = (
      <RecordPanel
        ids={["unit"]}
        openId="unit"
        onNavigate={() => {}}
        render={() => ({ title: "A", body })}
      />
    );
    render(pageOf("me", known({ a: "t-1" }, "a"), [owner("a")], frame));
    await act(async () => {});
  };
  it("another part of the same record", async () => {
    await inFrame();
    type("note", "chưa lưu");
    await asked("note", "chưa lưu");
  });

  it("nothing typed anywhere in the record: nothing is asked", async () => {
    await inFrame();
    await unasked();
  });
});
