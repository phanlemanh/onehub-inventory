// @vitest-environment jsdom
// Row ZL-3 (AC-4): who looks after a conversation, and giving it to somebody. Choosing is giving; one press is one assignment.
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { Role } from "@/generated/ontology";
import { LABELS } from "@/generated/labels";
import { SessionRoles } from "@/modules/identity/ui";

import { BUYER_COPY } from "../../buyer-copy";
import type { InCharge } from "../../places";
import { Drafts, InboxDrafts } from "./drafts";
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
const ui = (of: Talk, role: Role = "TeamLead", ask = ASK, owner = "g A") => (
  <SessionRoles roles={[role]}>
    <InboxDrafts owner={owner}>
      <InChargeBox talk={of} ask={ask} onChanged={onChanged} />
    </InboxDrafts>
  </SessionRoles>
);
const box = () => screen.getByRole("combobox", { name: LABELS.ContactOwnerMember.pref });
const open = () => act(async () => void fireEvent.click(box()));
const search = () => screen.getByRole<HTMLInputElement>("combobox", { name: "Tìm người" });
/** Opens the list and waits until the keyboard stands in its own search box. */
const openByKeys = async () => {
  await open();
  await waitFor(() =>
    expect(document.activeElement, "the keyboard is not in the list").toBe(search()),
  );
};
/** One letter after another into whatever has the keyboard, as a browser does it: the key, then the text of a box to write in. */
const type = async (text: string) => {
  for (const key of text)
    await act(async () => {
      const at = document.activeElement!;
      const goesOn = fireEvent.keyDown(at, { key });
      if (goesOn && at instanceof HTMLInputElement)
        fireEvent.input(at, { target: { value: at.value + key }, inputType: "insertText" });
      fireEvent.keyUp(at, { key });
    });
};
const key = (name: string, more = {}) =>
  act(async () => void fireEvent.keyDown(document.activeElement!, { key: name, ...more }));
/** The mouse over a name, gone this far since the last time; 0 when the list went and not the mouse. */
const mouseOver = (name: string, movementY: number) =>
  act(async () => {
    const event = new MouseEvent("mousemove", { bubbles: true, cancelable: true });
    Object.defineProperties(event, { movementX: { value: 0 }, movementY: { value: movementY } });
    fireEvent(screen.getByRole("option", { name }), event);
  });
/** The row Enter takes. */
const lit = () =>
  screen
    .queryAllByRole("option")
    .filter((option) => option.hasAttribute("data-highlighted"))
    .map((option) => option.textContent)
    .join();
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
    expect(box().textContent).toBe("[Tên] D");
    await open();
    expect(names()).toEqual(["[Tên] D (đang giữ căn)", "[Tên] E", "[Tên] F", NOBODY]);
  });

  it("whom it is given to is the chosen one, also when that person keeps a unit too", async () => {
    render(ui(talk({ assignedTo: "d", assignment: "a0" })));
    await open();
    expect(screen.getByRole("option", { selected: true }).textContent).toContain("[Tên] D");
  });

  it("somebody it was given to and who is not in charge any more is not the chosen one", async () => {
    render(ui(talk({ assignedTo: "gone", assignment: "a0" })));
    await open();
    expect(screen.queryByRole("option", { selected: true })).toBeNull();
  });

  it("the names are read as soon as the keyboard comes to the box, so whoever types at once finds them", async () => {
    render(ui(talk()));
    await act(async () => box().focus());
    expect(lists).toBe(1);
    list = () => new Promise(() => {});
    await open();
    expect(names()).toEqual(["[Tên] D (đang giữ căn)", "[Tên] E", "[Tên] F", NOBODY]);
    await act(async () => box().blur());
    await act(async () => box().focus());
    expect(lists, "read again at an opening alone").toBe(2);
  });

  it.each([
    ["E", "gives it to somebody", talk()],
    ["K", "takes it back", talk({ inCharge: [D, F], assignedTo: "f", assignment: "a0" })],
  ])("a letter on the closed box chooses nobody: «%s» never %s", async (letter, _, of) => {
    list = async () => Response.json({ people: [{ userId: "e", name: "E [Tên]" }, ...PEOPLE] });
    render(ui(of));
    await act(async () => box().focus());
    await screen.findAllByRole("option", { hidden: true }).catch(() => []);
    await act(async () => void fireEvent.keyDown(box(), { key: letter }));
    await waitFor(() => expect(lists).toBe(1));
    expect(given, "given by a letter on a closed box").toEqual([]);
  });

  const TAKEN = talk({ inCharge: [D, F], assignedTo: "f", assignment: "a0" });

  it("a name typed before the names are there takes nothing back", async () => {
    list = () => new Promise(() => {});
    render(ui(TAKEN));
    await openByKeys();
    await type("K");
    await key("Enter");
    expect(given, "taken back by a letter").toEqual([]);
  });

  it("a whole name with its marks and its space stands in the search box, and typing alone gives nothing", async () => {
    render(ui(TAKEN));
    await openByKeys();
    await type("[Tên] E");
    expect(search().value).toBe("[Tên] E");
    expect(given, "given by typing").toEqual([]);
    expect(names()).toEqual(["[Tên] E"]);
    await key("Enter");
    expect(given.map(({ body }) => body.to)).toEqual(["e"]);
  });

  it("the space inside a name that is not in the list gives nothing, and it is said that nobody has it", async () => {
    render(ui(TAKEN));
    await openByKeys();
    await type("Khoa B");
    expect(search().value).toBe("Khoa B");
    expect(screen.queryByRole("option")).toBeNull();
    expect(screen.getByText("Không có ai tên như vậy.")).toBeTruthy();
    await key("Enter");
    expect(given, "given by the space of a name").toEqual([]);
  });

  it("the letters an input method puts together: its own Enter gives nothing, the next one gives", async () => {
    render(ui(TAKEN));
    await openByKeys();
    await act(async () => {
      fireEvent.compositionStart(search());
      fireEvent.change(search(), { target: { value: "[Tê" } });
    });
    await key("Enter", { keyCode: 229, which: 229, isComposing: true });
    expect(given, "given while a letter is put together").toEqual([]);
    await act(async () => {
      fireEvent.change(search(), { target: { value: "[Tên] E" } });
      fireEvent.compositionEnd(search());
    });
    expect(names()).toEqual(["[Tên] E"]);
    await key("Enter");
    expect(given.map(({ body }) => body.to)).toEqual(["e"]);
  });

  it("a name is found without its marks too, and taking back is not a name", async () => {
    render(ui(TAKEN));
    await openByKeys();
    await type("[ten] d");
    expect(names()).toEqual(["[Tên] D (đang giữ căn)"]);
    await act(async () => void fireEvent.change(search(), { target: { value: "không giao" } }));
    expect(screen.queryByRole("option"), "a search for a person finds taking back").toBeNull();
  });

  it("the names come in after it opened: Enter stands on whoever has it, never on who came in above", async () => {
    let come!: () => void;
    list = () => new Promise((done) => (come = () => done(Response.json({ people: PEOPLE }))));
    render(ui(TAKEN));
    await openByKeys();
    expect(screen.queryByRole("option"), "some are listed before all are read").toBeNull();
    await act(async () => come());
    expect(names()).toHaveLength(4);
    expect(lit(), "a row is lit that nobody went to").toBe("");
    await key("Enter");
    expect(given, "given to who came in above").toEqual([]);
  });

  it("somebody who came in meanwhile waits for the next opening: the list never moves under the keyboard", async () => {
    render(ui(TAKEN));
    await act(async () => box().focus());
    list = async () => Response.json({ people: [{ userId: "a", name: "[Tên] A" }, ...PEOPLE] });
    await openByKeys();
    await waitFor(() => expect(lists).toBe(2));
    expect(names(), "the list moved while it was open").not.toContain("[Tên] A");
    await key("Enter");
    expect(given, "given to who stood in that place before").toEqual([]);
    await openByKeys();
    expect(names()).toContain("[Tên] A");
  });

  const A = { userId: "a", name: "[Tên] A" };
  it.each([
    ["one more stands above", [A, ...PEOPLE], TAKEN],
    ["one less stands above", PEOPLE.filter((p) => p.userId !== "e"), TAKEN],
    ["one more, and it is given to nobody", [A, ...PEOPLE], talk()],
  ])("%s at the second opening: Enter at once changes nothing", async (_, next, of) => {
    render(ui(of));
    await act(async () => box().focus());
    list = async () => Response.json({ people: next });
    await openByKeys();
    await key("Escape");
    await openByKeys();
    expect(names()).toHaveLength(next.length + 1);
    expect(lit(), "a row is lit that nobody went to").toBe("");
    await key("Enter");
    expect(given, "given by Enter at the second opening").toEqual([]);
  });

  // The conversation is read again every few seconds, also while the list is open.
  it.each([
    ["given to somebody else", { inCharge: [D, { ...A, how: "assigned" }], assignedTo: "a" }],
    ["another keeper", { inCharge: [{ ...F, how: "unit" }], assignedTo: null }],
  ] as [string, Partial<Talk>][])(
    "read again while the list is open, %s: the row lit stays the same person, on the picture it opened with",
    async (_, now) => {
      answers = [refused("changed", { by: "[Tên] H", to: "[Tên] A" })];
      const { rerender } = render(ui(talk({ assignment: "a0" })));
      await act(async () => box().focus());
      await openByKeys();
      for (let i = 0; i < 3; i += 1) await key("ArrowDown");
      expect(lit()).toBe("[Tên] F");
      const before = names();
      await act(async () => rerender(ui(talk({ ...now, assignment: "a9" }))));
      expect(box().textContent, "the box does not say who has it now").toBe(
        inChargeNames(talk(now).inCharge),
      );
      expect(names(), "the list moved while it was open").toEqual(before);
      expect(lit(), "the list moved while it was open").toBe("[Tên] F");
      await key("Enter");
      expect(
        given.map(({ body }) => body),
        "over what nobody saw",
      ).toMatchObject([{ to: "f", seen: "a0" }]);
      expect(told()).toEqual(["[Tên] H vừa giao cuộc này cho [Tên] A."]);
    },
  );

  it("two reads on their way, and the first fails: the list does not move when the second comes", async () => {
    const come: ((answer: Response) => void)[] = [];
    list = () => new Promise((done) => void come.push(done));
    render(ui(TAKEN));
    await act(async () => box().focus());
    await openByKeys();
    await act(async () => come[0]!(Response.json({}, { status: 500 })));
    await key("ArrowDown");
    const [was, all] = [lit(), names()];
    await act(async () => come[1]!(Response.json({ people: PEOPLE })));
    expect([lit(), names()], "the list moved while it was open").toEqual([was, all]);
    await key("Escape");
    await openByKeys();
    expect(names()).toHaveLength(4);
  });

  it("letters marked with the mouse and let go over a name: only a press on the name itself gives", async () => {
    render(ui(TAKEN));
    await openByKeys();
    await type("[Tên]");
    const row = screen.getByRole("option", { name: "[Tên] E" });
    await act(async () => {
      fireEvent.pointerDown(search(), { pointerType: "mouse", isPrimary: true });
      fireEvent.mouseDown(search(), { button: 0 });
    });
    await act(async () => {
      fireEvent.pointerMove(row, { pointerType: "mouse", movementY: 9 });
      fireEvent.mouseMove(row, { movementY: 9 });
    });
    expect(lit()).toBe("[Tên] E");
    await act(async () => {
      fireEvent.pointerUp(row, { pointerType: "mouse" });
      fireEvent.mouseUp(row, { button: 0 });
    });
    expect(given, "given by letting go of the mouse").toEqual([]);
  });

  it("a name the browser fills in by itself gives nothing", async () => {
    render(ui(TAKEN));
    await act(async () => box().focus());
    const hidden = document.querySelector('input[aria-hidden="true"]')!;
    await act(async () => void fireEvent.change(hidden, { target: { value: "[Tên] E" } }));
    expect(given, "given by the browser").toEqual([]);
  });

  it("the arrow keys and Enter still choose without a letter typed", async () => {
    render(ui(TAKEN));
    await act(async () => box().focus());
    await openByKeys();
    for (let i = 0; i < 2; i += 1) await key("ArrowDown");
    expect(lit()).toBe("[Tên] E");
    await key("Enter");
    expect(given.map(({ body }) => body.to)).toEqual(["e"]);
  });

  it.each([
    ["given to somebody", TAKEN],
    ["given to nobody", talk()],
  ])(
    "%s: however it was opened, no row is lit, and Enter gives and takes back nothing",
    async (_, of) => {
      render(ui(of));
      await act(async () => box().focus());
      for (const how of ["click", "ArrowDown", "ArrowUp"]) {
        if (how === "click") await open();
        else await key(how);
        await waitFor(() => expect(document.activeElement, how).toBe(search()));
        expect(names()).toHaveLength(4);
        expect(lit(), `${how}: a row is lit that nobody went to`).toBe("");
        await key("Enter");
        expect(given, `${how}: given by Enter right after the list opened`).toEqual([]);
        await waitFor(() => expect(screen.queryByRole("option")).toBeNull());
        await act(async () => box().focus());
      }
    },
  );

  it("taking back is not said to be chosen when nobody has it", async () => {
    render(ui(talk()));
    await open();
    expect(screen.queryByRole("option", { selected: true })).toBeNull();
  });

  it("letters light a row only while they leave one person", async () => {
    render(ui(TAKEN));
    await openByKeys();
    await type("[Tên]");
    expect(names()).toHaveLength(3);
    expect(lit(), "one of several is lit").toBe("");
    await type(" E");
    expect(lit()).toBe("[Tên] E");
    const erase = (value: string) =>
      act(
        async () =>
          void fireEvent.input(search(), { target: { value }, inputType: "deleteContentBackward" }),
      );
    await erase("[Tên] ");
    expect(names()).toHaveLength(3);
    expect(lit(), "still lit with several left").toBe("");
    await key("Enter");
    expect(given, "one of several was given").toEqual([]);
  });

  it.each([
    ["one person", "[Tên] E", "[Tên] E"],
    ["several", "[Tên]", ""],
  ])("letters typed before the names came, and they leave %s", async (_, text, row) => {
    let come!: () => void;
    list = () => new Promise((done) => (come = () => done(Response.json({ people: PEOPLE }))));
    render(ui(TAKEN));
    await openByKeys();
    await type(text);
    await key("Enter");
    expect(given, "given before anybody was listed").toEqual([]);
    if (!screen.queryByRole("combobox", { name: "Tìm người" })) {
      await openByKeys();
      await type(text);
    }
    await act(async () => come());
    expect(lit()).toBe(row);
  });

  it("a row somebody went to is put out by the next letter", async () => {
    render(ui(TAKEN));
    await openByKeys();
    for (let i = 0; i < 2; i += 1) await key("ArrowDown");
    expect(lit()).toBe("[Tên] E");
    await type("[");
    expect(lit(), "still lit after a letter").toBe("");
    await key("Enter");
    expect(given, "one of several was given").toEqual([]);
  });

  it("the list moves under a mouse that lies still: no row is lit by it", async () => {
    render(ui(TAKEN));
    await openByKeys();
    await type("[Tên]");
    await mouseOver("[Tên] F", 0);
    expect(lit(), "lit by a mouse that lies still").toBe("");
    await key("Enter");
    expect(given, "given to who came under the mouse").toEqual([]);
  });

  it("the names are wheeled away under a mouse: whoever it lit first is not given by Enter", async () => {
    render(ui(TAKEN));
    await openByKeys();
    await mouseOver("[Tên] E", 4);
    expect(lit()).toBe("[Tên] E");
    await act(async () => void fireEvent.wheel(screen.getByRole("option", { name: "[Tên] E" })));
    await mouseOver("[Tên] F", 0);
    expect(lit(), "the light stays on a name that is wheeled away").toBe("[Tên] F");

    // Opened again, a mouse lying still lights nobody again.
    await key("Escape");
    await openByKeys();
    await mouseOver("[Tên] E", 0);
    expect(lit(), "lit by a mouse that lies still").toBe("");
  });

  it("the names are wheeled away, and the browser says only that the mouse is on another: that one is lit", async () => {
    render(ui(TAKEN));
    await openByKeys();
    await mouseOver("[Tên] E", 4);
    const under = () =>
      act(async () => void fireEvent.mouseEnter(screen.getByRole("option", { name: "[Tên] F" })));
    await under();
    expect(lit(), "lit by names that moved by themselves").toBe("[Tên] E");
    await act(async () => void fireEvent.wheel(screen.getByRole("option", { name: "[Tên] E" })));
    await under();
    expect(lit(), "the light stays on a name that is wheeled away").toBe("[Tên] F");
    await key("ArrowUp");
    await under();
    expect(lit(), "the mouse took the light from the keys").toBe("[Tên] E");
  });

  it("the wheel, then the arrow keys: Enter gives to whom the keys went, not to whoever lies under the mouse", async () => {
    render(ui(TAKEN));
    await openByKeys();
    await mouseOver("[Tên] F", 4);
    await act(async () => void fireEvent.wheel(screen.getByRole("option", { name: "[Tên] F" })));
    await key("ArrowUp");
    expect(lit()).toBe("[Tên] E");
    // The names roll for the key, and the browser says that a mouse lying still is on one of them.
    await mouseOver("[Tên] F", 0);
    expect(lit(), "the mouse took the light from the keys").toBe("[Tên] E");
    await key("Enter");
    expect(given.map(({ body }) => body.to)).toEqual(["e"]);
  });

  it("a lit name that is out of sight is not given by Enter; back in sight it is", async () => {
    render(ui(TAKEN));
    await openByKeys();
    await mouseOver("[Tên] E", 4);
    const row = screen.getByRole("option", { name: "[Tên] E" });
    const names = row.closest('[role="listbox"]')!;
    names.getBoundingClientRect = () => new DOMRect(0, 100, 190, 200);
    row.getBoundingClientRect = () => new DOMRect(0, 60, 190, 28);
    await key("Enter");
    expect(given, "given to a name nobody sees").toEqual([]);
    row.getBoundingClientRect = () => new DOMRect(0, 120, 190, 28);
    await key("Enter");
    expect(given.map(({ body }) => body.to)).toEqual(["e"]);
  });

  it("a mouse that moves over a name lights it, and Enter gives it", async () => {
    render(ui(TAKEN));
    await openByKeys();
    await mouseOver("[Tên] E", 4);
    expect(lit()).toBe("[Tên] E");
    await key("Enter");
    expect(given.map(({ body }) => body.to)).toEqual(["e"]);
  });

  it("pressed on one name and let go on another: neither is given", async () => {
    render(ui(TAKEN));
    await open();
    const [from, to] = [
      screen.getByRole("option", { name: "[Tên] F" }),
      screen.getByRole("option", { name: "[Tên] E" }),
    ];
    await act(async () => {
      fireEvent.pointerDown(from, { pointerType: "mouse", isPrimary: true });
      fireEvent.mouseDown(from, { button: 0 });
    });
    await act(async () => {
      fireEvent.pointerMove(to, { pointerType: "mouse", movementY: -9 });
      fireEvent.mouseMove(to, { movementY: -9 });
    });
    expect(lit()).toBe("[Tên] E");
    await act(async () => {
      fireEvent.pointerUp(to, { pointerType: "mouse" });
      fireEvent.mouseUp(to, { button: 0 });
      // Where both were, the browser says it was clicked: the list they stand in.
      fireEvent.click(to.parentElement!);
    });
    expect(given, "given by letting go of the mouse").toEqual([]);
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

  it("whoever it was given to may be locked and in charge no more: it is taken back from them too, with no undo", async () => {
    render(ui(talk({ assignedTo: "f", assignment: "a0" })));
    await choose(NOBODY);
    expect(given[0]?.body, "not taken back from somebody who is locked").toMatchObject({
      to: null,
      seen: "a0",
    });
    expect(told()).toEqual(["Đã bỏ giao cuộc này."]);
    // It cannot be given back to somebody who may not have it.
    expect(notifyResult.mock.calls[0]![0].undo).toBeUndefined();
  });

  it("it goes from somebody who is locked to somebody else, with no undo either", async () => {
    render(ui(talk({ assignedTo: "f", assignment: "a0" })));
    await choose("[Tên] E");
    expect(given[0]!.body).toMatchObject({ to: "e", seen: "a0" });
    expect(notifyResult.mock.calls[0]![0].undo).toBeUndefined();
  });

  it("whoever was removed and invited again is given it anew: the turn from before does not count, so it is no change of nothing", async () => {
    render(ui(talk({ assignedTo: "f", assignment: "a0" })));
    await choose("[Tên] F");
    expect(given[0]?.body, "not given again to somebody who is back").toMatchObject({
      to: "f",
      seen: "a0",
    });
    expect(told()).toEqual(["Đã giao cuộc này cho [Tên] F."]);
  });

  it.each([
    ["given", () => Response.json({ assignment: "a1" })],
    ["refused", () => Response.json({ error: "x" }, { status: 409 })],
  ])(
    "%s when the page is another company's by then: nothing is told, and nobody is named",
    async (_, it) => {
      let come = (_: Response) => {};
      answers = [() => new Promise((done) => (come = done))];
      const page = render(ui(talk()));
      await choose("[Tên] E");
      expect(given).toHaveLength(1);
      page.rerender(ui(talk(), "TeamLead", ASK, "g B"));
      await act(async () => come(it()));
      expect(told(), "a colleague of the company before is named").toEqual([]);
    },
  );

  it("given to nobody: taking it back gives nothing", async () => {
    render(ui(talk()));
    await choose(NOBODY);
    expect(given).toEqual([]);
    expect(notifyResult).not.toHaveBeenCalled();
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
  it("they turned out to be a buyer meanwhile: says where whoever looks after them is changed", async () => {
    answers = [refused("buyer")];
    render(ui(talk()));
    await choose("[Tên] E");
    expect(told()).toEqual([BUYER_COPY["buyer-not-assigned"]]);
    expect(onChanged).toHaveBeenCalledOnce();
  });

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
