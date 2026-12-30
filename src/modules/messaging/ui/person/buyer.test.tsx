// @vitest-environment jsdom
// Row ZL-8a (AC-2, AC-3, AC-4, AC-8): the block of a person on the network when that person is a buyer. The rest of the block is
// person.test.tsx: here stand the sentences that are the buyers' own, their greeting, and their share of the day.
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { LABELS } from "@/generated/labels";
import type { Role } from "@/generated/ontology";
import { usePersonSlots, type SlotPerson } from "@/modules/contacts/ui";
import { SessionRoles } from "@/modules/identity/ui";

import { BUYER_COPY } from "../../buyer-copy";
import type { RelationView, ZaloOffer } from "../../relation";
import { InboxDrafts } from "../inbox/drafts";
import { PERSON_COPY } from "./copy";
import {
  doors,
  GREETING,
  invited,
  NEVER,
  NOW,
  OFFER,
  refusal,
  view,
  type Answers,
} from "./fixture";
import { ZaloPeople } from "./people";

vi.mock("@/components/templates/notify", () => ({ notifyResult: vi.fn() }));

const LOOK = PERSON_COPY.look;
const INVITE = LABELS.SendFriendInvitation.pref;
const HELLO =
  "Chào anh chị, em ở sàn [Tên sàn]. Em xin kết bạn để tiện gửi căn phù hợp cho anh chị ạ.";
const BUYERS = { lookRoom: true, inviteRoom: true, greeting: HELLO };
const buyer = (relation: RelationView): RelationView => ({ ...relation, buyer: true });
const M: SlotPerson = { contactId: "m", name: "[Tên] M", hasPhone: true };

let answers: Answers;
let door: ReturnType<typeof doors>;
const pass = (ms = 20) => act(() => vi.advanceTimersByTimeAsync(ms));
beforeEach(() => {
  vi.useFakeTimers({ now: new Date(NOW) });
  answers = {
    "GET /relations/m": { offer: { ...OFFER, buyers: BUYERS }, relation: buyer(view()) },
    "POST /invitations": { taskId: "t2" },
    "GET /tasks/t2": { state: "done", now: "asked", at: NOW },
  };
  door = doors(answers);
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});
function Editing({ person }: { person: SlotPerson }) {
  return usePersonSlots()?.underEdit?.(person);
}
function Slots({ person }: { person: SlotPerson }) {
  const slots = usePersonSlots();
  return (
    <>
      {slots?.beside(person)}
      {slots?.under(person)}
    </>
  );
}
function show(relations: Record<string, RelationView>, offer: Partial<ZaloOffer> = {}, who = M) {
  render(
    <InboxDrafts owner="me">
      <ZaloPeople people={{ offer: { ...OFFER, buyers: BUYERS, ...offer }, relations }}>
        <Slots person={who} />
      </ZaloPeople>
    </InboxDrafts>,
  );
}
const text = () => document.body.textContent ?? "";
const buttons = () => screen.queryAllByRole("button").map((b) => b.textContent);
const press = async (name: string) => {
  fireEvent.click(screen.getByRole("button", { name }));
  await pass();
};
const box = () => screen.getByRole<HTMLTextAreaElement>("textbox", { name: "Lời chào" });

it("the greeting is the buyers' own, under it stands that they do not see the name, and it goes as it is written", async () => {
  show({ m: buyer(view()) });
  await press(INVITE);
  expect(box().value, "a buyer is greeted as an owner").toBe(HELLO);
  expect(text()).toContain(`Gửi từ ${LABELS.MessagingChannel.pref}, khách không thấy tên bạn.`);
  const words = `${HELLO.slice(0, 20)}\n [chữ sửa] `;
  fireEvent.change(box(), { target: { value: words } });
  fireEvent.keyDown(box(), { key: "Enter" });
  await pass();
  expect(door.to("POST /invitations"), "Enter sent it").toHaveLength(0);
  fireEvent.click(screen.getByRole("button", { name: LABELS.SendInvite.pref }));
  fireEvent.click(screen.queryByRole("button", { name: /gửi/i }) ?? document.body);
  await pass(2_000);
  expect(door.to("POST /invitations").map((c) => c.body?.greeting)).toEqual([words]);
});

it.each<[string, RelationView, string]>([
  ["the number changed", view({ known: "number-changed" }), BUYER_COPY["number-changed"]],
  ["a second person", view({ known: "attached" }), BUYER_COPY["second-person"]],
])("%s: the approved sentence, and no word of an owner", (_, relation, says) => {
  show({ m: buyer(relation) });
  expect(text()).toContain(says);
  expect(text().toLowerCase(), "a buyer is called an owner").not.toContain("chủ nhà");
});

it.each<[Role, keyof typeof BUYER_COPY]>([
  ["BuyerAgent", "number-after-merge"],
  ["TeamLead", "number-after-merge-lead"],
])("%s edits a buyer two records were merged into: where a new number goes first", (role, says) => {
  const edit = (relation: RelationView, offer: Partial<ZaloOffer> = {}) => {
    render(
      <SessionRoles roles={[role]}>
        <InboxDrafts owner="me">
          <ZaloPeople
            people={{ offer: { ...OFFER, buyers: BUYERS, ...offer }, relations: { m: relation } }}
          >
            <Editing person={M} />
          </ZaloPeople>
        </InboxDrafts>
      </SessionRoles>,
    );
    const said = text();
    cleanup();
    return said;
  };
  expect(edit({ ...buyer(view()), merged: true })).toBe(BUYER_COPY[says]);
  expect(edit(buyer(view())), "said of a contact never merged").toBe("");
  expect(edit({ ...view(), merged: true }), "said of an owner").toBe("");
});

// Row ZL-4 gave this refusal words of its own, which name the owner.
it.each<[Role, string]>([
  ["BuyerAgent", BUYER_COPY.locked],
  [
    "TeamLead",
    `${LABELS.Contact.pref} này đã được gộp. Tìm lại trên ${LABELS.LeadSourceSocialZalo.pref} hoặc gọi khách trước khi mời.`,
  ],
])(
  "%s invites a buyer whose conversation a merge locked: what to do, no word of an owner",
  async (role, says) => {
    answers["POST /invitations"] = refusal("locked");
    render(
      <SessionRoles roles={[role]}>
        <InboxDrafts owner="me">
          <ZaloPeople
            people={{ offer: { ...OFFER, buyers: BUYERS }, relations: { m: buyer(view()) } }}
          >
            <Slots person={M} />
          </ZaloPeople>
        </InboxDrafts>
      </SessionRoles>,
    );
    await press(INVITE);
    await press(LABELS.SendInvite.pref);
    expect(text()).toContain(says);
    expect(text().toLowerCase()).not.toContain("chủ nhà");
  },
);

// Row ZL-4 says of an owner that the brokerage changed its account; the approved table has a sentence for a buyer, in both screens.
it.each<[string, boolean, string]>([
  ["a buyer", true, BUYER_COPY["earlier-channel"]],
  ["an owner", false, `${LABELS.Company.pref} đã đổi số ${LABELS.LeadSourceSocialZalo.pref}.`],
])(
  "%s found on the earlier account is invited: what to do, in their own words",
  async (_, buys, says) => {
    answers["POST /invitations"] = refusal("old-account");
    show({ m: buys ? buyer(view()) : view() });
    await press(INVITE);
    await press(LABELS.SendInvite.pref);
    await pass(1_000);
    expect(text(), "the sentence for the earlier account is another one").toContain(says);
  },
);

it("while a number is looked up, the screen says which by its last three digits; of an owner it does not", async () => {
  const never = view({ known: "never", relation: "unknown" });
  answers["POST /lookups/contact"] = { taskId: "t1", tail: "012" };
  answers["GET /lookups/t1"] = { state: "going" };
  show({ m: buyer(never) });
  await press(LOOK);
  expect(text()).toContain("Đang tìm số đuôi 012…");
  cleanup();
  show({ m: never });
  await press(LOOK);
  expect(text()).toContain(PERSON_COPY.looking);
  expect(text(), "said of an owner").not.toContain("012");
});

it("no state calls a buyer an owner", () => {
  const known = (["never", "number-changed", "not-found", "attached"] as const).map((k) =>
    view({ known: k }),
  );
  const relation = (["friend", "asked", "asked-us", "none", "unknown"] as const).map((r) =>
    view({ relation: r }),
  );
  const states = (["asked", "going", "unclear"] as const).flatMap((state) => [
    invited({ state }),
    invited({ state, held: false }),
    invited({ state, mine: true }),
  ]);
  const rooms = [{}, { lookRoom: false }, { inviteRoom: false }];
  for (const one of [NEVER, ...known, ...relation, ...states])
    for (const room of rooms) {
      show({ m: buyer(one) }, { buyers: { ...BUYERS, ...room } });
      expect(text().toLowerCase(), JSON.stringify([one, room])).not.toContain("chủ nhà");
      cleanup();
    }
});

it("invited and never wrote: what comes next stands under it; for whoever wrote already, and for an owner, it does not", () => {
  const NEXT = "Khách đồng ý thì nhắn được.";
  show({ m: buyer(invited()) });
  expect(text()).toContain("Đã mời kết bạn 24/12");
  expect(text()).toContain(NEXT);
  for (const other of [buyer({ ...invited(), talked: true }), invited(), buyer(view())]) {
    cleanup();
    show({ m: other });
    expect(text(), JSON.stringify(other)).not.toContain(NEXT);
  }
});

it("invited by somebody whose name is not told: the day alone", () => {
  show({ m: buyer(invited({ by: undefined as never })) });
  expect(text()).toContain("Đã mời kết bạn 24/12");
  expect(text()).not.toContain("·");
});

it.each<[string, Partial<ZaloOffer>, string[]]>([
  [
    "the buyers' share is used up",
    { buyers: { ...BUYERS, lookRoom: false, inviteRoom: false } },
    [BUYER_COPY["no-lookups-left"], BUYER_COPY["no-invitations-left"]],
  ],
  [
    "the brokerage has none left, which is said first",
    {
      lookRoom: false,
      inviteRoom: false,
      buyers: { ...BUYERS, lookRoom: false, inviteRoom: false },
    },
    [PERSON_COPY.lookFull, PERSON_COPY.inviteFull],
  ],
])("%s: a sentence in place of each button", (_, offer, says) => {
  show({ m: buyer(view()) }, offer);
  expect(buttons()).toEqual([]);
  for (const sentence of says) expect(text()).toContain(sentence);
  for (const other of [
    BUYER_COPY["no-lookups-left"],
    BUYER_COPY["no-invitations-left"],
    PERSON_COPY.lookFull,
    PERSON_COPY.inviteFull,
  ])
    if (!says.includes(other)) expect(text()).not.toContain(other);
});

it("an owner is looked up and invited while the buyers have none left, with the owners' greeting", async () => {
  show({ m: view() }, { buyers: { ...BUYERS, lookRoom: false, inviteRoom: false } });
  expect(buttons(), "the buyers took the owners' share").toEqual([LOOK, INVITE]);
  await press(INVITE);
  expect(box().value).toBe(GREETING);
});

it("the last turn of the buyers was taken meanwhile: said where the button was, and the words stay", async () => {
  answers["POST /invitations"] = refusal("buyer-day-full");
  show({ m: buyer(view()) });
  await press(INVITE);
  await press(LABELS.SendInvite.pref);
  await pass(1_000);
  expect(text()).toContain(BUYER_COPY["no-invitations-left"]);
  expect(text()).not.toContain(PERSON_COPY.inviteFull);
  expect(box().value).toBe(HELLO);
  cleanup();
  answers["POST /lookups/contact"] = refusal("buyer-day-full");
  answers["GET /relations/m"] = {
    offer: { ...OFFER, buyers: { ...BUYERS, lookRoom: false } },
    relation: buyer(NEVER),
  };
  show({ m: buyer(NEVER) });
  await press(LOOK);
  await pass(1_000);
  expect(text()).toContain(BUYER_COPY["no-lookups-left"]);
});

it.each(["not-allowed", "number-changed", "attached", "refused", "unclear"])(
  "a lookup or an invitation that ended «%s» never calls a buyer an owner",
  async (why) => {
    answers["POST /lookups/contact"] = { taskId: "t1" };
    answers["GET /lookups/t1"] = { state: "ended", why };
    answers["GET /tasks/t2"] = { state: "not-done", why };
    show({ m: buyer(view()) });
    await press(LOOK);
    await pass(2_000);
    expect(text()).not.toBe("");
    expect(text().toLowerCase()).not.toContain("chủ nhà");
    cleanup();
    show({ m: buyer(view()) });
    await press(INVITE);
    await press(LABELS.SendInvite.pref);
    await pass(2_000);
    expect(text().toLowerCase()).not.toContain("chủ nhà");
  },
);

it("stopped because their contact changed while it waited, and they are still theirs: to try again", async () => {
  answers["POST /lookups/contact"] = { taskId: "t1" };
  answers["GET /lookups/t1"] = { state: "ended", why: "not-allowed" };
  answers["GET /tasks/t2"] = { state: "not-done", why: "not-allowed" };
  show({ m: buyer(view()) });
  await press(LOOK);
  await pass(2_000);
  expect(text()).toContain("Chưa tìm được. Bạn thử lại.");
  expect(text()).not.toContain(BUYER_COPY["no-longer-read"]);
  cleanup();
  show({ m: buyer(view()) });
  await press(INVITE);
  await press(LABELS.SendInvite.pref);
  await pass(2_000);
  expect(text()).toContain("Chưa gửi được. Bạn thử lại.");
  expect(text()).not.toContain(BUYER_COPY["no-longer-read"]);
});

it("refused at the press, since they are somebody else's by now: no word of an owner", async () => {
  answers["POST /lookups/contact"] = 403;
  show({ m: buyer(NEVER) });
  await press(LOOK);
  await pass(1_000);
  expect(text().toLowerCase()).not.toContain("chủ nhà");
});

it("somebody else's buyer, or one who owns now: one sentence that does not say which", () => {
  show({});
  expect(text()).toBe(BUYER_COPY["not-from-inbox"]);
  expect(buttons()).toEqual([]);
  cleanup();
  // Whoever looks up owners alone keeps the sentence of ZL-4.
  render(
    <InboxDrafts owner="me">
      <ZaloPeople people={{ offer: OFFER, relations: {} }}>
        <Slots person={M} />
      </ZaloPeople>
    </InboxDrafts>,
  );
  expect(text()).toBe(PERSON_COPY.notOwner);
});
