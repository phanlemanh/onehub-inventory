// @vitest-environment jsdom
// Row ZL-5 (nhan-chu-nha-tu-hom-nay), Task 7: the way to the inbox at an owner of a unit and in the record of a contact, over the real
// owner part. It stands only where there is a conversation, opens that very one, and asks about what is typed first.
import { act, cleanup, createEvent, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { LABELS, type ConceptCode } from "@/generated/labels";
import type { OwnerRow } from "@/modules/contacts";
import {
  OwnerDoorProvider,
  useOwnerPart,
  type OwnerDoor,
  type OwnerWords,
} from "@/modules/contacts/ui";
import { SessionRoles } from "@/modules/identity/ui";

import type { ZaloPeople as Read } from "../../relation";
import { InboxDrafts } from "../inbox/drafts";
import { doors, NEVER, OFFER, view, type Answers } from "./fixture";
import { ZaloPeople } from "./people";

const { push, leave } = vi.hoisted(() => ({ push: vi.fn(), leave: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push, refresh: () => {} }) }));
vi.mock("@/components/templates/notify", () => ({ notifyResult: vi.fn() }));
vi.mock("@/components/candidate/data-region", async (whole) => ({
  ...(await whole<object>()),
  leaveOpenRecord: leave,
}));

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
let answers: Answers;
beforeEach(() => {
  push.mockReset();
  leave.mockReset();
  answers = {};
  doors(answers);
  Element.prototype.scrollIntoView ??= () => {};
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function Part() {
  return useOwnerPart({ listingId: "unit" })?.body ?? null;
}
async function show(people: Read | null, owners: OwnerRow[]) {
  const door = { list: async () => ({ mine: true, owners }) } as unknown as OwnerDoor;
  render(
    <SessionRoles roles={["ListAgent"]}>
      <InboxDrafts owner="me">
        <ZaloPeople people={people}>
          <OwnerDoorProvider live={false} door={door} words={WORDS}>
            <Part />
          </OwnerDoorProvider>
        </ZaloPeople>
      </InboxDrafts>
    </SessionRoles>,
  );
  await act(async () => {});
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

it("a press goes through the question of the open record, then to the inbox", async () => {
  await show(known({ a: "t-1" }, "a"), [owner("a")]);
  fireEvent.click(buttons()[0]!);
  expect(push, "left the record unasked").not.toHaveBeenCalled();
  act(() => leave.mock.calls[0]![0]());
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
  expect(leave).not.toHaveBeenCalled();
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
