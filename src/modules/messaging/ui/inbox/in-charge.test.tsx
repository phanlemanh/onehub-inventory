// @vitest-environment jsdom
// Row ZL-3 (AC-4): who looks after a conversation, and giving it to somebody. Choosing is giving; one press is one assignment.
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { Role } from "@/generated/ontology";
import { LABELS } from "@/generated/labels";
import { SessionRoles } from "@/modules/identity/ui";

import type { InCharge } from "../../places";
import { Drafts } from "./drafts";
import { givenTo, InChargeBox, inChargeNames } from "./in-charge";
import { askFor } from "./press";

const notifyResult = vi.fn<(said: { message: string; undo?: () => void }) => void>();
vi.mock("@/components/templates/notify", () => ({
  notifyResult: (said: { message: string; undo?: () => void }) => notifyResult(said),
}));

const D: InCharge = { userId: "d", name: "[Tên] D", how: "unit" };
const F: InCharge = { userId: "f", name: "[Tên] F", how: "assigned" };
const PEOPLE = [
  { userId: "e", name: "[Tên] E" },
  { userId: "f", name: "[Tên] F" },
  { userId: "d", name: "[Tên] D" },
];
const NOBODY = "Không giao cho ai";
const ASK = askFor(new Drafts("g A"), () => {});
const UNASSIGNED = LABELS.UnassignedConversations.pref;

type Call = {
  by: string | null;
  path: string;
  body: { requestId: string; to: string | null; seen: string | null };
};
let given: Call[] = [];
let lists = 0;
let list: () => Promise<Response>;
let answers: (() => Promise<Response>)[] = [];
const onChanged = vi.fn<() => Promise<void>>();
const ok = (assignment: string) => async () => Response.json({ assignment });
const refused =
  (why: string, more = {}) =>
  async () =>
    Response.json({ error: "conflict", why, ...more }, { status: 409 });
const lost = () => Promise.reject(new TypeError("offline"));

beforeEach(() => {
  given = [];
  lists = 0;
  list = async () => Response.json({ people: PEOPLE });
  answers = [ok("a1")];
  notifyResult.mockReset();
  onChanged.mockReset().mockResolvedValue(undefined);
  vi.stubGlobal("fetch", (path: string, init: RequestInit) => {
    if (path.endsWith("/conversations/assignees")) {
      lists += 1;
      return list();
    }
    given.push({
      by: new Headers(init.headers).get("x-tab-owner"),
      path,
      body: JSON.parse(String(init.body)),
    });
    return (answers.length > 1 ? answers.shift()! : answers[0]!)();
  });
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

type Talk = Parameters<typeof InChargeBox>[0]["talk"];
const talk = (more: Partial<Talk> = {}): Talk => ({
  id: "x",
  inCharge: [D],
  assignedTo: null,
  assignment: null,
  ...more,
});
const ui = (of: Talk, role: Role = "TeamLead", ask = ASK) => (
  <SessionRoles roles={[role]}>
    <InChargeBox talk={of} ask={ask} onChanged={onChanged} />
  </SessionRoles>
);
const box = () => screen.getByRole("combobox", { name: LABELS.ContactOwnerMember.pref });
const open = () => act(async () => void fireEvent.click(box()));
const names = () => screen.getAllByRole("option").map((option) => option.textContent);
const choose = async (name: string) => {
  await open();
  const option = await screen.findByRole("option", { name });
  await act(async () => {
    fireEvent.pointerDown(option, { pointerType: "mouse" });
    fireEvent.mouseDown(option);
    fireEvent.pointerUp(option, { pointerType: "mouse" });
    fireEvent.mouseUp(option);
    fireEvent.click(option);
  });
};
const told = () => notifyResult.mock.calls.map(([said]) => said.message);

describe("who is in charge, in words", () => {
  it("names everybody, keepers first; nobody is said as it is", () => {
    expect(inChargeNames([F, D])).toBe("[Tên] D, [Tên] F");
    expect(inChargeNames([])).toBe(UNASSIGNED);
    expect(givenTo("[Tên] G")).toBe("[Tên] G giao cho bạn");
  });

  it("whoever may not assign reads the names and gets no box, nor the list of people", async () => {
    await act(async () => void render(ui(talk({ inCharge: [D, F] }), "ListAgent")));
    expect(screen.queryByRole("combobox")).toBeNull();
    expect(screen.getByText("[Tên] D, [Tên] F")).toBeTruthy();
    expect(lists).toBe(0);
  });
});

describe("the people to choose from", () => {
  it("the keeper first and marked, the rest as the door gives them, then nobody", async () => {
    render(ui(talk()));
    expect(box().querySelector("[data-slot=select-value]")!.textContent).toBe("[Tên] D");
    await open();
    expect(names()).toEqual(["[Tên] D (đang giữ căn)", "[Tên] E", "[Tên] F", NOBODY]);
    expect(screen.getByRole("option", { selected: true }).textContent).toBe(NOBODY);
  });

  it("whom it is given to is the chosen one, also when that person keeps a unit too", async () => {
    render(ui(talk({ assignedTo: "d", assignment: "a0" })));
    await open();
    expect(screen.getByRole("option", { selected: true }).textContent).toContain("[Tên] D");
  });

  it("somebody it was given to and who is not in charge any more is not the chosen one", async () => {
    render(ui(talk({ assignedTo: "gone", assignment: "a0" })));
    await open();
    expect(screen.getByRole("option", { selected: true }).textContent).toBe(NOBODY);
  });

  it("a list that could not be read is said, and asked for again at the next opening", async () => {
    list = async () => Response.json({}, { status: 500 });
    render(ui(talk({ inCharge: [] })));
    await open();
    expect(screen.getByText("Chưa đọc được danh sách người. Đóng ô này rồi mở lại.")).toBeTruthy();
    list = async () => Response.json({ people: PEOPLE });
    await act(async () => void fireEvent.keyDown(document.activeElement!, { key: "Escape" }));
    await open();
    expect(names()).toContain("[Tên] E");
  });
});

describe("choosing", () => {
  it("gives at once, with the version on the screen, tells it, and reads the conversation again", async () => {
    render(ui(talk({ assignedTo: "f", assignment: "a0", inCharge: [D, F] })));
    await choose("[Tên] E");
    expect(given).toHaveLength(1);
    expect(given[0]!.path).toBe("/api/v1/messaging/conversations/x/assignment");
    expect(given[0]!.body).toMatchObject({ to: "e", seen: "a0" });
    expect(told()).toEqual(["Đã giao cuộc này cho [Tên] E."]);
    expect(onChanged).toHaveBeenCalledTimes(1);
  });

  it("nobody takes it back, and choosing who has it already gives nothing", async () => {
    render(ui(talk({ assignedTo: "f", assignment: "a0", inCharge: [D, F] })));
    await choose("[Tên] F");
    expect(given).toEqual([]);
    await choose(NOBODY);
    expect(given[0]!.body).toMatchObject({ to: null, seen: "a0" });
    expect(told()).toEqual(["Đã bỏ giao cuộc này."]);
  });

  it("«Hoàn tác» gives it back to the one before, and only over this very assignment", async () => {
    render(ui(talk({ assignedTo: "f", assignment: "a0", inCharge: [D, F] })));
    await choose("[Tên] E");
    answers = [ok("a2")];
    await act(async () => notifyResult.mock.calls[0]![0].undo!());
    expect(given[1]!.body).toMatchObject({ to: "f", seen: "a1" });
    expect(given[1]!.body.requestId).not.toBe(given[0]!.body.requestId);
    expect(told().at(-1)).toBe("Đã giao cuộc này cho [Tên] F.");
    expect(notifyResult.mock.calls.at(-1)![0].undo).toBeUndefined();
    expect(onChanged).toHaveBeenCalledTimes(2);
  });

  it("«Hoàn tác» pressed after somebody else signed in still says who gave it: the door refuses it", async () => {
    const of = talk({ assignedTo: "f", assignment: "a0", inCharge: [D, F] });
    const { rerender } = render(
      ui(
        of,
        "TeamLead",
        askFor(new Drafts("g A"), () => {}),
      ),
    );
    await choose("[Tên] E");
    rerender(
      ui(
        talk(),
        "TeamLead",
        askFor(new Drafts("h A"), () => {}),
      ),
    );
    answers = [refused("another-owner")];
    vi.stubGlobal("location", { reload: vi.fn() });
    await act(async () => notifyResult.mock.calls[0]![0].undo!());
    expect(given.map((call) => call.by)).toEqual(["g A", "g A"]);
  });

  it("an undo that came too late changes nothing and names who has it now", async () => {
    render(ui(talk()));
    await choose("[Tên] E");
    answers = [refused("changed", { by: "[Tên] H", to: "[Tên] F" })];
    await act(async () => notifyResult.mock.calls[0]![0].undo!());
    expect(told().at(-1)).toBe("[Tên] H vừa giao cuộc này cho [Tên] F.");
    expect(given).toHaveLength(2);
  });

  it("is locked while it is written, and keeps the keyboard where it was", async () => {
    let done!: (response: Response) => void;
    answers = [() => new Promise((resolve) => (done = resolve))];
    render(ui(talk()));
    await choose("[Tên] E");
    expect(box().getAttribute("aria-busy")).toBe("true");
    await open();
    expect(screen.queryByRole("option")).toBeNull();
    expect(box().hasAttribute("disabled")).toBe(false);
    await act(async () => done(Response.json({ assignment: "a1" })));
    expect(box().getAttribute("aria-busy")).toBeNull();
  });
});

describe("when it could not be given", () => {
  it.each([
    [{ by: "[Tên] H", to: "[Tên] E" }, "[Tên] H vừa giao cuộc này cho [Tên] E."],
    [{ by: "[Tên] H", to: null }, "[Tên] H vừa bỏ giao cuộc này."],
    [{ by: null, to: "[Tên] E" }, "Cuộc này vừa được giao cho [Tên] E."],
    [{ by: null, to: null }, "Cuộc này vừa được bỏ giao."],
  ])("somebody was faster: %j", async (more, says) => {
    answers = [refused("changed", more)];
    render(ui(talk()));
    await choose("[Tên] F");
    expect(told()).toEqual([says]);
    expect(notifyResult.mock.calls[0]![0].undo).toBeUndefined();
    expect(onChanged).toHaveBeenCalledTimes(1);
  });

  it("the person was locked meanwhile: says so and reads the people again", async () => {
    answers = [refused("not-a-member")];
    render(ui(talk()));
    await choose("[Tên] E");
    expect(told()).toEqual(["[Tên] E không còn nhận cuộc được. Chọn người khác."]);
    const before = lists;
    list = async () => Response.json({ people: PEOPLE.slice(1) });
    await open();
    expect(lists).toBeGreaterThan(before);
    expect(names()).not.toContain("[Tên] E");
  });

  it.each([
    [403, "Bạn không còn quyền giao cuộc này."],
    [404, "Bạn không còn quyền giao cuộc này."],
    [401, "Phiên đăng nhập đã hết, nên chưa giao được."],
  ])("%i", async (status, says) => {
    answers = [async () => Response.json({ error: "x" }, { status })];
    render(ui(talk()));
    await choose("[Tên] E");
    expect(told()).toEqual([says]);
    expect(given).toHaveLength(1);
  });

  it("an answer lost on its way: the same press again, never a second assignment", async () => {
    answers = [lost, ok("a1")];
    vi.useFakeTimers({ shouldAdvanceTime: true });
    render(ui(talk()));
    await choose("[Tên] E");
    await act(async () => void (await vi.advanceTimersByTimeAsync(1_000)));
    expect(given).toHaveLength(2);
    expect(given[1]!.body).toEqual(given[0]!.body);
    expect(told()).toEqual(["Đã giao cuộc này cho [Tên] E."]);
  });

  it("nobody knows whether it was given: says so, and reads the conversation again", async () => {
    answers = [lost];
    vi.useFakeTimers({ shouldAdvanceTime: true });
    render(ui(talk()));
    await choose("[Tên] E");
    await act(async () => void (await vi.advanceTimersByTimeAsync(5_000)));
    expect(new Set(given.map((call) => call.body.requestId)).size).toBe(1);
    expect(told()).toEqual([
      "Chưa rõ đã giao chưa. Xem người phụ trách ở đầu cuộc rồi hãy chọn lại.",
    ]);
    expect(onChanged).toHaveBeenCalledTimes(1);
  });
});
