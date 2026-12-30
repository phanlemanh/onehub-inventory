// @vitest-environment jsdom
// Row ZL-4: a page of owners in a tab whose session became another person's, or another company's. The door and the news
// are those of the inbox (row ZL-2); these cases hold what the block does with them.
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { LABELS } from "@/generated/labels";
import { usePersonSlots } from "@/modules/contacts/ui";

import { InboxDrafts } from "../inbox/drafts";
import { doors, NOW, OFFER, refusal, view, type Answers } from "./fixture";
import { ZaloPeople } from "./people";

vi.mock("@/components/templates/notify", () => ({ notifyResult: vi.fn() }));

const LOOK = `Tìm trên ${LABELS.LeadSourceSocialZalo.pref}`;
const INVITE = LABELS.SendFriendInvitation.pref;
const SEND = LABELS.SendInvite.pref;
const ANOTHER = refusal("another-owner");
const reload = vi.fn();
let answers: Answers;
let door: ReturnType<typeof doors>;
const pass = (ms = 0) => act(() => vi.advanceTimersByTimeAsync(ms));
const press = async (name: string) => {
  fireEvent.click(screen.getByRole("button", { name }));
  await pass(20);
};
const text = () => document.body.textContent;

beforeEach(() => {
  vi.useFakeTimers({ now: new Date(NOW) });
  reload.mockReset();
  answers = {
    "POST /lookups/contact": { taskId: "t1" },
    "GET /lookups/t1": {
      state: "found",
      relation: "none",
      name: "[Tên] Z",
      conversationId: "talk-x",
    },
    "GET /relations/a": { offer: OFFER, relation: view() },
    "POST /invitations": { taskId: "t2" },
    "GET /tasks/t2": { state: "done", now: "asked", at: NOW },
  };
  door = doors(answers);
  vi.stubGlobal("location", { reload, search: "", pathname: "/contacts" });
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

function Slots() {
  const slots = usePersonSlots();
  const person = { contactId: "a", name: "[Tên] A", hasPhone: true };
  return (
    <>
      {slots?.beside(person)}
      {slots?.under(person)}
    </>
  );
}
const page = (owner: string) => (
  <InboxDrafts owner={owner}>
    <ZaloPeople people={{ offer: OFFER, relations: { a: view() } }}>
      <Slots />
    </ZaloPeople>
  </InboxDrafts>
);

it("every call says for whom the page was drawn", async () => {
  render(page("me c"));
  await press(LOOK);
  await press(INVITE);
  await press(SEND);
  await pass(1_000);
  const asked = new Set(door.calls.map((c) => `${c.method} ${c.path}`));
  expect([...asked].sort()).toEqual(Object.keys(answers).sort());
  expect(new Set(door.owners)).toEqual(new Set(["me c"]));
});

it.each([
  ["a look", "POST /lookups/contact", [LOOK]],
  ["the wait for what it found", "GET /lookups/t1", [LOOK]],
  ["reading how it stands", "GET /relations/a", [LOOK]],
  ["an invitation", "POST /invitations", [LOOK, INVITE, SEND]],
  ["the wait for the invitation", "GET /tasks/t2", [LOOK, INVITE, SEND]],
])(
  "%s answered for another session: nothing stays, nothing more is asked, one reload",
  async (...of) => {
    const [, at, presses] = of;
    answers[at] = ANOTHER;
    render(page("me c"));
    for (const name of presses) await press(name);
    await pass(1_000);
    expect(text(), "still there for another person").toBe("");
    expect(reload).toHaveBeenCalledOnce();
    door.calls.length = 0;
    await pass(120_000);
    expect(door.calls, "asked on for another person").toEqual([]);
  },
);

it("another tab ended the session: the card, the greeting and a late answer are gone", async () => {
  render(page("me c"));
  await press(LOOK);
  await press(INVITE);
  expect(text()).toContain("[Tên] Z");
  let late = (_: object) => {};
  answers["GET /relations/a"] = () => new Promise<object>((done) => (late = done));
  vi.useRealTimers();
  const other = new BroadcastChannel("session-changed");
  other.postMessage(null);
  await act(() => new Promise((done) => setTimeout(done, 50)));
  other.close();
  expect(text(), "still there after another tab signed out").not.toContain("[Tên] Z");
  expect(screen.queryByRole("textbox")).toBeNull();
  await act(async () => late({ offer: { ...OFFER, greeting: "late" }, relation: view() }));
  expect(text()).not.toContain("late");
});
