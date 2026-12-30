// @vitest-environment jsdom
// Row ZL-8a: the frame of the invitation in the inbox (row ZL-4), for a buyer: their own greeting, their own words, and the
// buyers' share of the day, which closes nothing for the owners beside them.
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { LABELS } from "@/generated/labels";

import { BUYER_COPY } from "../../buyer-copy";
import type { ConversationView, InboxView } from "../../conversation";
import type { RelationView } from "../../relation";
import { doors, invited, NEVER, NOW, OFFER, view, type Answers } from "../person/fixture";
import { InboxDrafts } from "./drafts";
import { InboxScreen } from "./inbox-screen";

const { address } = vi.hoisted(() => ({ address: { path: "/inbox" } }));
vi.mock("next/navigation", () => ({
  // The record beside the conversations is read again through it (row ZL-6).
  useRouter: () => ({ refresh: vi.fn(), replace: vi.fn(), push: vi.fn() }),
  usePathname: () => address.path.split("?")[0],
  useSearchParams: () => new URLSearchParams(address.path.split("?")[1]),
}));
vi.mock("@/components/templates/notify", () => ({ notifyResult: vi.fn() }));

const Z = LABELS.LeadSourceSocialZalo.pref;
const LOOK = `Tìm trên ${Z}`;
const INVITE = LABELS.SendFriendInvitation.pref;
const TO_BUYERS = "Chào anh/chị, em gửi căn anh/chị hỏi.";
const M = "[Tên] M";
const A = "[Tên] A";

type Rooms = { lookRoom?: boolean; inviteRoom?: boolean };
const offer = (rooms: Rooms = {}) => ({
  ...OFFER,
  buyers: { greeting: TO_BUYERS, lookRoom: true, inviteRoom: true, ...rooms },
});
/** M is a buyer, A an owner; both are looked for by the same words. */
const list = (ofM: RelationView, ofA: RelationView, rooms?: Rooms): InboxView => ({
  channel: { state: "connected" },
  held: false,
  dayHasRoom: true,
  offer: offer(rooms),
  buyers: { dayHasRoom: rooms?.lookRoom !== false, mine: "beside" },
  conversations: [],
  owners: [
    {
      ...{ contactId: "a", name: A, units: ["S2 03.11"], phones: 1, relation: ofA },
      found: ofA.known === "person",
    },
    {
      ...{ contactId: "m", name: M, units: [], phones: 1, buyer: true },
      found: ofM.known === "person",
      relation: { ...ofM, buyer: true },
    },
  ],
});
const talk: ConversationView = {
  id: "talk-x",
  contactId: "m",
  name: M,
  units: [],
  status: "open",
  waiting: false,
  block: "never-wrote",
  entries: [],
  more: false,
  keptUnits: [],
  recorded: [],
  unkept: [],
  inCharge: [{ userId: "k", name: "[Tên] K", how: "contact" }],
  assignedTo: null,
  assignment: null,
};

let answers: Answers;
const pass = (ms = 20) => act(() => vi.advanceTimersByTimeAsync(ms));
beforeEach(() => {
  vi.useFakeTimers({ now: new Date(NOW) });
  address.path = "/inbox";
  answers = {
    "GET /inbox/m": talk,
    "POST /invitations": { taskId: "t2" },
    "GET /tasks/t2": { state: "done", now: "asked", at: NOW },
  };
  doors(answers);
  vi.stubGlobal("matchMedia", () => ({
    matches: false,
    addEventListener() {},
    removeEventListener() {},
  }));
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});
const open = async (inbox: InboxView, path = "/inbox") => {
  answers["GET /inbox"] = inbox;
  address.path = path;
  render(
    <InboxDrafts owner="me">
      <InboxScreen me="k" />
    </InboxDrafts>,
  );
  await pass();
  fireEvent.change(screen.getByRole("searchbox"), { target: { value: "[Tên]" } });
  await pass();
};
const row = (name: string) => screen.getByText(name).closest("li")!;
const buttons = (name: string) =>
  within(row(name))
    .queryAllByRole("button")
    .map((button) => button.textContent);
const press = async (name: string) => {
  const region = within(screen.getAllByRole("region", { name: /\[Tên\] M/ })[0]!);
  fireEvent.click(region.getByRole("button", { name }));
  await pass();
};
const said = () => document.body.textContent!;

it("the greeting to a buyer is the one for buyers, and says that they may be written to once they agree", async () => {
  await open(list(view(), view()), "/inbox/m");
  expect(said()).toContain(`Khách nhắn tới ${Z} của sàn thì tin hiện ở đây.`);
  expect(said()).not.toContain(`${LABELS.Seller.alt[0]} nhắn tới`);
  await press(INVITE);
  expect(screen.getByRole<HTMLTextAreaElement>("textbox", { name: "Lời chào" }).value).toBe(
    TO_BUYERS,
  );
  answers["GET /relations/m"] = {
    offer: offer(),
    relation: invited({ mine: true }, { buyer: true }),
  };
  answers["GET /inbox"] = list(invited({ mine: true }), view());
  await press(LABELS.SendInvite.pref);
  await pass(1_000);
  expect(said()).toContain(BUYER_COPY["invited-next"]);
});

it("no invitations left for buyers: said in the row of the buyer, and the owner beside them is invited as before", async () => {
  await open(list(view(), view(), { inviteRoom: false }));
  expect(row(M).textContent).toContain(BUYER_COPY["no-invitations-left"]);
  expect(buttons(M)).toEqual([]);
  expect(row(A).textContent).not.toContain(BUYER_COPY["no-invitations-left"]);
  expect(buttons(A)).toEqual([INVITE]);
});

it("no lookups left for buyers: said once, over the buyers, and the owner beside them is looked up as before", async () => {
  await open(list(NEVER, NEVER, { lookRoom: false }));
  expect(said().split(BUYER_COPY["no-lookups-left"])).toHaveLength(2);
  expect(said().indexOf(BUYER_COPY["no-lookups-left"])).toBeGreaterThan(said().indexOf(A));
  expect(buttons(M)).toEqual([]);
  expect(buttons(A)).toEqual([LOOK]);
});

it("the day of the whole brokerage is over: one sentence for owners and buyers", async () => {
  const inbox = list(NEVER, NEVER);
  await open({ ...inbox, dayHasRoom: false, offer: { ...inbox.offer!, lookRoom: false } });
  expect(said().split("sàn đã hết lượt tìm")).toHaveLength(2);
  expect([...buttons(M), ...buttons(A)]).toEqual([]);
});
