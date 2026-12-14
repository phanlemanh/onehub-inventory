// @vitest-environment jsdom
// Row 18a (khoa-nguoi-ban-giao, AC-6, E9/E16): the handover screen lists the locked members with what they keep or whom
// it went to, and covers the states of design/states.md — empty, error with a retry, forbidden. The dialog's preview,
// its fields and the body it sends are measured here too; where its button sits waits on the owner.
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { label } from "@/modules/company-config";
import type { ListedHandover } from "@/modules/identity/ui";

import { handoverRefusal, HANDOVER_COPY } from "./copy";
import { handoverBody, HandoverDialog } from "./handover-dialog";
import { HandoverScreen, type HandoverLabels, type Recipient } from "./handover-screen";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: () => {} }) }));
vi.mock("sonner", () => ({ toast: vi.fn() }));

const LABELS: HandoverLabels = {
  screen: label("Settings"),
  title: label("HandOverMember"),
  handOver: label("HandOverMember"),
  undo: label("UndoHandover"),
  confirmHandOver: label("ConfirmHandover"),
  confirmUndo: label("ConfirmUndoHandover"),
  locked: label("MemberLocked"),
  listingsTo: label("ListingsReceiver"),
  contactsTo: label("ContactsReceiver"),
  listAgent: label("ListAgent"),
  company: "[Công ty A]",
};

const WAITING: ListedHandover = {
  userId: "00000000-0000-4000-8000-0000000000a1",
  name: "[Tên] X",
  listings: 3,
  contacts: 4,
  last: null,
};
const DONE: ListedHandover = {
  userId: "00000000-0000-4000-8000-0000000000a2",
  name: "[Tên] Z",
  listings: 0,
  contacts: 0,
  last: {
    id: "00000000-0000-4000-8000-0000000018a1",
    at: "2026-12-13T13:05:00.000Z",
    listingsTo: "[Tên] A",
    contactsTo: "[Tên] A",
    undone: false,
  },
};
// Undone: the member keeps their things again and waits for a handover like anyone else.
const UNDONE: ListedHandover = {
  ...DONE,
  userId: "00000000-0000-4000-8000-0000000000a3",
  name: "[Tên] Y",
  listings: 2,
  contacts: 0,
  last: { ...DONE.last!, undone: true },
};
// Handed over, then unlocked, given one more unit and locked again (AC-6, round 1): the earlier handover still stands and
// the member keeps something again, so the row waits for a handover; its two buttons are measured in the browser
// (tests/e2e-db/khoa-ban-giao.spec.ts, khoa-lai-ban-giao-lai).
const AGAIN: ListedHandover = {
  ...DONE,
  userId: "00000000-0000-4000-8000-0000000000a4",
  name: "[Tên] W",
  listings: 1,
  contacts: 0,
};
const PEOPLE: Recipient[] = [
  { userId: "00000000-0000-4000-8000-0000000000b1", name: "[Tên] A", listAgent: true },
  { userId: "00000000-0000-4000-8000-0000000000b2", name: "[Tên] B", listAgent: false },
];

beforeAll(() => {
  Element.prototype.getAnimations ??= () => [];
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function serve(...answers: { status: number; body: unknown }[]) {
  const fetch = vi.fn(async () => {
    const a = answers.length > 1 ? answers.shift()! : answers[0]!;
    return Response.json(a.body, { status: a.status });
  });
  vi.stubGlobal("fetch", fetch);
  return fetch;
}

const stateOf = () => document.querySelector("[data-state]")?.getAttribute("data-state");

describe("màn bàn giao — the screen (E9, E16)", () => {
  it("a member who keeps something again after a handover waits again", async () => {
    serve({ status: 200, body: { rows: [AGAIN, DONE], recipients: PEOPLE } });
    render(<HandoverScreen labels={LABELS} />);
    await waitFor(() => expect(stateOf()).toBe("ready"));
    const again = document.querySelector<HTMLElement>(`[data-handover="${AGAIN.name}"]`)!;
    const done = document.querySelector<HTMLElement>(`[data-handover="${DONE.name}"]`)!;
    expect(within(again).getByText(HANDOVER_COPY.keeps(1, 0))).toBeTruthy();
    expect(again.hasAttribute("data-done")).toBe(false);
    expect(done.hasAttribute("data-done")).toBe(true);
    expect(screen.getByText(HANDOVER_COPY.count(1))).toBeTruthy();
  });

  it("lists what a waiting member keeps and whom a handed-over member's things went to", async () => {
    serve({ status: 200, body: { rows: [WAITING, DONE, UNDONE], recipients: PEOPLE } });
    render(<HandoverScreen labels={LABELS} />);
    await waitFor(() => expect(stateOf()).toBe("ready"));
    const waiting = document.querySelector<HTMLElement>(`[data-handover="${WAITING.name}"]`)!;
    const done = document.querySelector<HTMLElement>(`[data-handover="${DONE.name}"]`)!;
    expect(within(waiting).getByText(HANDOVER_COPY.keeps(3, 4))).toBeTruthy();
    expect(HANDOVER_COPY.keeps(3, 4)).toMatch(/^3 .+ · 4 .+$/);
    expect(waiting.hasAttribute("data-done")).toBe(false);
    expect(done.hasAttribute("data-done")).toBe(true);
    expect(done.textContent).toContain("[Tên] A");
    expect(within(waiting).getByText(LABELS.locked)).toBeTruthy();
    const undone = document.querySelector<HTMLElement>(`[data-handover="${UNDONE.name}"]`)!;
    expect(undone.hasAttribute("data-done")).toBe(false);
    expect(within(undone).getByText(HANDOVER_COPY.keeps(2, 0))).toBeTruthy();
    // Only the members still waiting are counted at the head of the frame.
    expect(screen.getByText(HANDOVER_COPY.count(2))).toBeTruthy();
  });

  it("says why the list is empty, with no button", async () => {
    serve({ status: 200, body: { rows: [], recipients: PEOPLE } });
    render(<HandoverScreen labels={LABELS} />);
    await waitFor(() => expect(stateOf()).toBe("empty"));
    expect(screen.getByText(HANDOVER_COPY.emptyTitle)).toBeTruthy();
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("shows the error with a retry that reads again, and «not allowed» on a 403", async () => {
    const fetch = serve(
      { status: 500, body: { error: "server-error" } },
      { status: 200, body: { rows: [WAITING], recipients: PEOPLE } },
    );
    render(<HandoverScreen labels={LABELS} />);
    await waitFor(() => expect(stateOf()).toBe("error"));
    fireEvent.click(screen.getByRole("button"));
    await waitFor(() => expect(stateOf()).toBe("ready"));
    expect(fetch).toHaveBeenCalledTimes(2);
    cleanup();

    serve({ status: 403, body: { error: "forbidden" } });
    render(<HandoverScreen labels={LABELS} />);
    await waitFor(() => expect(stateOf()).toBe("forbidden"));
  });
});

describe("hộp bàn giao — the dialog (E9, E10b)", () => {
  function open(row: ListedHandover, people: Recipient[] = PEOPLE) {
    render(<HandoverDialog row={row} recipients={people} labels={LABELS} onDone={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: `${LABELS.handOver} · ${row.name}` }));
    return screen.getByRole("dialog");
  }

  it("shows one field per kind the member keeps, and a preview that waits for both", () => {
    const dialog = open(WAITING);
    expect(within(dialog).getByText(LABELS.listingsTo)).toBeTruthy();
    expect(within(dialog).getByText(LABELS.contactsTo)).toBeTruthy();
    expect(dialog.querySelector('[data-slot="handover-preview"]')?.textContent).toBe(
      HANDOVER_COPY.previewWaiting(3, 4),
    );
    cleanup();
    const onlyContacts = open({ ...WAITING, listings: 0 });
    expect(within(onlyContacts).queryByText(LABELS.listingsTo)).toBeNull();
    expect(within(onlyContacts).getByText(LABELS.contactsTo)).toBeTruthy();
  });

  it("says the company has no working list agent instead of an empty field", () => {
    const dialog = open(WAITING, [PEOPLE[1]!]);
    expect(within(dialog).queryByText(LABELS.listingsTo)).toBeNull();
    expect(
      within(dialog).getByText(HANDOVER_COPY.noListAgent(LABELS.company, LABELS.listAgent)),
    ).toBeTruthy();
  });

  it("the preview names both receivers with their counts", () => {
    expect(HANDOVER_COPY.preview(3, "[Tên A]", 4, "[Tên B]")).toBe(
      "Sẽ chuyển 3 căn cho [Tên A] và 4 khách cho [Tên B].",
    );
    expect(HANDOVER_COPY.preview(0, "…", 5, "[Tên B]")).toBe("Sẽ chuyển 5 khách cho [Tên B].");
  });

  it("sends null for a kind the member keeps none of", () => {
    expect(handoverBody(WAITING, "a", "b")).toEqual({
      from: WAITING.userId,
      listingsTo: "a",
      contactsTo: "b",
    });
    expect(handoverBody({ ...WAITING, listings: 0 }, "a", "b")).toEqual({
      from: WAITING.userId,
      listingsTo: null,
      contactsTo: "b",
    });
  });

  it("maps each refusal of the server to its own sentence, never the code", () => {
    const words = { listingsTo: LABELS.listingsTo, listAgent: LABELS.listAgent };
    const codes = [
      "not-locked",
      "recipient-locked",
      "recipient-not-list-agent",
      "not-member",
      "not-handed-over",
      "nothing-to-hand-over",
    ];
    const said = codes.map((c) => handoverRefusal(c, words));
    expect(new Set(said).size).toBe(codes.length);
    for (const [i, c] of codes.entries()) expect(said[i], c).not.toContain(c);
    expect(handoverRefusal("recipient-not-list-agent", words)).toContain(LABELS.listAgent);
    expect(handoverRefusal("server-error", words)).toBe(HANDOVER_COPY.failed);
  });
});
