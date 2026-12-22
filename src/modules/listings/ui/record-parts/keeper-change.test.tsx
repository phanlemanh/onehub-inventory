// @vitest-environment jsdom
// Row 18d (nhan-can-va-doi-nguoi-giu, AC-3, AC-4): the change-keeper box, without a browser or a database — what it
// reads as it opens, what one send carries, and the line each answer leaves in the box (design.md §3,
// ST-inventory-doi-nguoi-giu*). In a browser over a real database: tests/e2e-db/nhan-can-doi-nguoi-giu.spec.ts.
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  type ChangeOutcome,
  type KeeperChoices,
  ChangeKeeperDialog,
  NOBODY,
  changeListAgentAction,
  changeOverHttp,
  changeWords,
  keeperItems,
  openChangeKeeper,
} from "./keeper-change";
import { FRAME_COPY } from "@/components/templates/frame-copy";
import { SessionRoles } from "@/modules/identity/ui";

import { KEEPER_COPY } from "./keeper-copy";

const readAgain = vi.fn();
vi.mock("./claim", async (load) => ({
  ...(await load<typeof import("./claim")>()),
  useReadAgain: () => readAgain,
}));

const notifyResult = vi.fn();
vi.mock("@/components/templates/notify", () => ({
  notifyResult: (n: unknown) => notifyResult(n),
}));

const X = "55555555-5555-4555-8555-555555555555";
const P = { userId: "00000000-0000-4000-8000-0000000000a2", name: "[Tên] P" };
const Q = { userId: "00000000-0000-4000-8000-0000000000a3", name: "[Tên] Q" };
const R = { userId: "00000000-0000-4000-8000-0000000000a4", name: "[Tên] R" };

beforeEach(() => {
  notifyResult.mockReset();
  readAgain.mockReset();
});
afterEach(() => {
  act(() => openChangeKeeper(null as never));
  cleanup();
});

describe("keeperItems", () => {
  it("marks the keeper, offers every list agent and nobody", () => {
    expect(keeperItems({ keeper: P, agents: [P, Q] })).toEqual([
      { value: P.userId, label: `[Tên] P (${KEEPER_COPY.keepingNow()})` },
      { value: Q.userId, label: "[Tên] Q" },
      { value: NOBODY, label: KEEPER_COPY.nobody() },
    ]);
  });

  it("a keeper no longer in the list (locked) still shows, marked; a unit nobody keeps marks nobody", () => {
    expect(keeperItems({ keeper: R, agents: [Q] }).map((i) => i.value)).toEqual([
      R.userId,
      Q.userId,
      NOBODY,
    ]);
    expect(keeperItems({ keeper: null, agents: [] })).toEqual([
      { value: NOBODY, label: `${KEEPER_COPY.nobody()} (${KEEPER_COPY.keepingNow()})` },
    ]);
  });
});

describe("changeOverHttp", () => {
  const answer = (status: number, body: unknown) => async () =>
    new Response(JSON.stringify(body), { status });

  it("patches the keeper read and the one chosen", async () => {
    const send = vi.fn(answer(200, { keeper: null }));
    expect(await changeOverHttp(X, P.userId, null, send)).toEqual({ kind: "ok" });
    expect(send).toHaveBeenCalledWith(`/api/v1/listings/${X}/list-agent`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ from: P.userId, to: null }),
    });
  });

  it("reads each answer of the door into one outcome", async () => {
    const TABLE: [number, unknown, ChangeOutcome][] = [
      [
        409,
        { error: "changed", keeper: { name: "[Tên] Q" } },
        { kind: "changed", name: "[Tên] Q" },
      ],
      [409, { error: "recipient-locked" }, { kind: "recipient-locked" }],
      [409, { error: "recipient-not-list-agent" }, { kind: "recipient-not-list-agent" }],
      [409, { error: "closed" }, { kind: "closed" }],
      [409, { error: "not-member" }, { kind: "failed" }],
      [404, { error: "not-found" }, { kind: "gone" }],
      [403, { error: "forbidden" }, { kind: "refused" }],
      [401, { error: "unauthenticated" }, { kind: "expired" }],
      [500, { error: "server-error" }, { kind: "failed" }],
    ];
    for (const [status, body, outcome] of TABLE)
      expect([status, await changeOverHttp(X, P.userId, Q.userId, answer(status, body))]).toEqual([
        status,
        outcome,
      ]);
  });
});

describe("changeWords", () => {
  it("says the sentences of the state table", () => {
    expect(changeWords({ kind: "ok" }, "A-12.05", Q)).toBe(
      "Đã đổi người giữ A-12.05 sang [Tên] Q.",
    );
    expect(changeWords({ kind: "changed", name: "[Tên] Q" }, "A-12.05", R)).toBe(
      "A-12.05 vừa được đổi cho [Tên] Q.",
    );
    expect(changeWords({ kind: "recipient-locked" }, "A-12.05", R)).toBe(
      "[Tên] R vừa bị khoá — chọn người khác.",
    );
    expect(changeWords({ kind: "closed" }, "A-12.05", Q)).toBe(
      "A-12.05 đã đóng, không đổi người giữ được.",
    );
    expect(changeWords({ kind: "gone" }, "A-12.05", Q)).toBe("A-12.05 không còn trong kho.");
    expect(changeWords({ kind: "failed" }, "A-12.05", Q)).toBe(
      "Chưa đổi được người giữ A-12.05. Bạn thử lại sau.",
    );
  });
});

describe("changeListAgentAction", () => {
  const view = { unitNumber: "A-12.05" };
  it("is offered on an open listing in view, and opens the box on it", () => {
    const open = vi.fn();
    const item = changeListAgentAction(
      { listing: { id: X, standardStatus: "Active" }, open: true, view },
      open,
    );
    expect(item?.permission).toBe("changeListAgent");
    item?.onSelect();
    expect(open).toHaveBeenCalledWith({ listingId: X, unitNumber: "A-12.05" });
  });

  it("is not offered on a sold, withdrawn or closed listing", () => {
    for (const standardStatus of ["Closed", "Withdrawn"])
      expect(
        changeListAgentAction({ listing: { id: X, standardStatus }, open: true, view }),
        standardStatus,
      ).toBeNull();
    expect(
      changeListAgentAction({ listing: { id: X, standardStatus: "Active" }, open: false, view }),
    ).toBeNull();
  });
});

describe("the box", () => {
  const openBox = (
    choices: KeeperChoices | null,
    change = vi.fn(async (): Promise<ChangeOutcome> => ({ kind: "ok" })),
  ) => {
    render(
      <SessionRoles roles={["TeamLead"]}>
        <ChangeKeeperDialog read={async () => choices} change={change} />
      </SessionRoles>,
    );
    act(() => openChangeKeeper({ listingId: X, unitNumber: "A-12.05" }));
    return change;
  };
  const send = () => fireEvent.click(screen.getByRole("button", { name: KEEPER_COPY.change() }));

  it("sending the keeper it read as the choice says who keeps it and sends nothing", async () => {
    const change = openBox({ keeper: P, agents: [P, Q] });
    await screen.findByText(`[Tên] P (${KEEPER_COPY.keepingNow()})`);
    send();
    expect(await screen.findByText(KEEPER_COPY.sameKeeper("[Tên] P", "A-12.05"))).toBeTruthy();
    expect(change).not.toHaveBeenCalled();
  });

  it("a keeper changed meanwhile is said in the box, which stays open", async () => {
    const change = vi.fn(async (): Promise<ChangeOutcome> => ({
      kind: "changed",
      name: "[Tên] Q",
    }));
    openBox({ keeper: null, agents: [P] }, change);
    await screen.findByText(`${KEEPER_COPY.nobody()} (${KEEPER_COPY.keepingNow()})`);
    // The chooser starts on nobody, the keeper now: choose P through the trigger's list.
    await act(async () => fireEvent.click(screen.getByRole("combobox")));
    const option = await screen.findByRole("option", { name: "[Tên] P" });
    // The list ignores a press in its first moment open (a guard against the opening press); wait it out.
    await act(() => new Promise((r) => setTimeout(r, 400)));
    await act(async () => {
      fireEvent.pointerDown(option, { pointerType: "mouse" });
      fireEvent.mouseDown(option);
      fireEvent.pointerUp(option, { pointerType: "mouse" });
      fireEvent.mouseUp(option);
      fireEvent.click(option);
    });
    send();
    await waitFor(() => expect(change).toHaveBeenCalledWith(X, null, P.userId));
    expect(await screen.findByText("A-12.05 vừa được đổi cho [Tên] Q.")).toBeTruthy();
    expect(notifyResult).not.toHaveBeenCalled();
  });

  it("closing a box nobody changed closes it at once, with no question", async () => {
    const change = openBox({ keeper: P, agents: [P, Q] });
    await screen.findByText(`[Tên] P (${KEEPER_COPY.keepingNow()})`);
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: FRAME_COPY.confirm.cancel }));
    });
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(screen.queryByRole("alertdialog")).toBeNull();
    expect(change).not.toHaveBeenCalled();
  });

  it("a unit removed meanwhile is said in the box, which stays open; the page reads again only when it closes", async () => {
    const change = vi.fn(async (): Promise<ChangeOutcome> => ({ kind: "gone" }));
    openBox({ keeper: P, agents: [P, Q] }, change);
    await screen.findByText(`[Tên] P (${KEEPER_COPY.keepingNow()})`);
    await act(async () => fireEvent.click(screen.getByRole("combobox")));
    const option = await screen.findByRole("option", { name: "[Tên] Q" });
    await act(() => new Promise((r) => setTimeout(r, 400)));
    await act(async () => {
      fireEvent.pointerDown(option, { pointerType: "mouse" });
      fireEvent.mouseDown(option);
      fireEvent.pointerUp(option, { pointerType: "mouse" });
      fireEvent.mouseUp(option);
      fireEvent.click(option);
    });
    send();
    expect(await screen.findByText(KEEPER_COPY.gone("A-12.05"))).toBeTruthy();
    expect(readAgain).not.toHaveBeenCalled();
    expect(screen.queryByRole("button", { name: KEEPER_COPY.change() })).toBeNull();
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: FRAME_COPY.confirm.cancel }));
    });
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(readAgain).toHaveBeenCalledTimes(1);
  });

  it("a unit closed, then removed, before the next press: the box says the removal and stays open", async () => {
    const outcomes: ChangeOutcome[] = [{ kind: "closed" }, { kind: "gone" }];
    const change = vi.fn(async (): Promise<ChangeOutcome> => outcomes.shift()!);
    openBox({ keeper: P, agents: [P, Q] }, change);
    await screen.findByText(`[Tên] P (${KEEPER_COPY.keepingNow()})`);
    await act(async () => fireEvent.click(screen.getByRole("combobox")));
    const option = await screen.findByRole("option", { name: "[Tên] Q" });
    await act(() => new Promise((r) => setTimeout(r, 400)));
    await act(async () => {
      fireEvent.pointerDown(option, { pointerType: "mouse" });
      fireEvent.mouseDown(option);
      fireEvent.pointerUp(option, { pointerType: "mouse" });
      fireEvent.mouseUp(option);
      fireEvent.click(option);
    });
    send();
    expect(await screen.findByText(KEEPER_COPY.closed("A-12.05"))).toBeTruthy();
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: FRAME_COPY.retry }));
    });
    expect(await screen.findByText(KEEPER_COPY.gone("A-12.05"))).toBeTruthy();
    expect(screen.queryByText(KEEPER_COPY.closed("A-12.05"))).toBeNull();
    expect(screen.getByRole("dialog")).toBeTruthy();
    expect(change).toHaveBeenCalledTimes(2);
  });

  it("sending nobody on a unit nobody keeps asks for a list agent and sends nothing", async () => {
    const change = openBox({ keeper: null, agents: [P] });
    await screen.findByText(`${KEEPER_COPY.nobody()} (${KEEPER_COPY.keepingNow()})`);
    send();
    expect(await screen.findByText(KEEPER_COPY.sameKeeper(null, "A-12.05"))).toBeTruthy();
    expect(change).not.toHaveBeenCalled();
  });

  it("with no list agent at work, only nobody is offered and one line says why", async () => {
    openBox({ keeper: P, agents: [] });
    expect(await screen.findByText(KEEPER_COPY.noListAgents())).toBeTruthy();
  });

  it("a box that cannot read the keeper says so and sends nothing", async () => {
    const change = openBox(null);
    expect(await screen.findByText(KEEPER_COPY.readFailed("A-12.05"))).toBeTruthy();
    expect(change).not.toHaveBeenCalled();
  });
});

describe("who sees the box", () => {
  it("a session without changeListAgent never sees it, even when the store is set", () => {
    render(
      <SessionRoles roles={["ListAgent"]}>
        <ChangeKeeperDialog read={async () => ({ keeper: P, agents: [P] })} />
      </SessionRoles>,
    );
    act(() => openChangeKeeper({ listingId: X, unitNumber: "A-12.05" }));
    expect(document.querySelector('[data-slot="keeper-change"]')).toBeNull();
  });
});
