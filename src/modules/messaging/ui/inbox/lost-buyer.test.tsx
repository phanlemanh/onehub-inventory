// @vitest-environment jsdom
// Row ZL-8a (AC-7): a buyer goes to somebody else, or is taken out of the book, while whoever looks after them has the
// conversation open. What was read leaves the screen, the words being written stay, and the sentence is the buyers' own.
import { useSyncExternalStore } from "react";

import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { FRAME_COPY } from "@/components/templates/frame-copy";
import { LABELS } from "@/generated/labels";
import type { Role } from "@/generated/ontology";
import { SessionRoles } from "@/modules/identity/ui";

import { BUYER_COPY } from "../../buyer-copy";
import type { InCharge } from "../../places";
import { INBOX_COPY } from "./copy";
import { InboxDrafts } from "./drafts";
import { InboxScreen } from "./inbox-screen";

const { address } = vi.hoisted(() => ({
  address: { path: "/inbox/m", listeners: new Set<() => void>() },
}));
vi.mock("next/navigation", () => {
  const useUrl = <T,>(of: (url: URL) => T) =>
    useSyncExternalStore(
      (changed) => {
        address.listeners.add(changed);
        return () => void address.listeners.delete(changed);
      },
      () => of(new URL(address.path, "http://localhost")),
    );
  return {
    // The record beside the conversations is read again through it (row ZL-6).
    useRouter: () => ({ refresh: vi.fn(), replace: vi.fn(), push: vi.fn() }),
    usePathname: () => useUrl((url) => url.pathname),
    useSearchParams: () => new URLSearchParams(useUrl((url) => url.search)),
  };
});
vi.mock("@/components/templates/notify", () => ({ notifyResult: vi.fn() }));

const NOW = new Date("2026-12-25T05:00:00.000Z");
const AT = "2026-12-25T01:12:00.000Z";
const K: InCharge = { userId: "k", name: "[Tên] K", how: "contact" };
const said = (of: string) => `[lời ${of}]`;
const came = (of: string) => ({
  id: of,
  seq: 1,
  kind: "in",
  body: "text",
  text: said(of),
  wroteAt: AT,
});
const about = (of: string) => ({
  id: `t-${of}`,
  contactId: of,
  name: `[Tên] ${of}`,
  units: [],
  status: "open",
  waiting: true,
  inCharge: [K],
});
const row = (of: string) => ({ ...about(of), last: came(of), lastAt: AT });
const list = (...of: string[]) => ({
  channel: { state: "connected" },
  held: false,
  dayHasRoom: true,
  conversations: of.map(row),
  owners: [],
});

/** A number is the status of a refusal; «lost» never answers. */
let answers: Record<string, object | number | "lost">;
beforeEach(() => {
  vi.useFakeTimers({ now: NOW });
  answers = {
    "/inbox": list("m", "n"),
    "/inbox/m": {
      ...about("m"),
      ...{ block: null, entries: [came("m")], more: false, keptUnits: [] },
      ...{ recorded: [], unkept: [] },
      ...{ assignedTo: null, assignment: null },
    },
  };
  vi.stubGlobal("matchMedia", () => ({
    matches: false,
    addEventListener() {},
    removeEventListener() {},
  }));
  vi.stubGlobal("fetch", async (path: string) => {
    const door = path.slice("/api/v1/messaging".length).replace(/\?.*$/, "");
    if (door.endsWith("/here")) return Response.json({ others: [] });
    const answer = answers[door] ?? 404;
    if (answer === "lost") throw new TypeError("offline");
    return typeof answer === "number"
      ? Response.json({ error: "x" }, { status: answer })
      : Response.json(answer);
  });
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});
const pass = (ms = 0) => act(async () => void (await vi.advanceTimersByTimeAsync(ms)));
const text = () => document.body.textContent ?? "";
async function writing(role: Role = "BuyerAgent") {
  address.path = "/inbox/m";
  render(
    <SessionRoles roles={[role]}>
      <InboxDrafts owner="k">
        <InboxScreen me="k" />
      </InboxDrafts>
    </SessionRoles>,
  );
  await pass();
  expect(text()).toContain(said("m"));
  fireEvent.change(screen.getByRole("textbox", { name: INBOX_COPY.message }), {
    target: { value: "viết dở" },
  });
}

it("the buyer is not theirs any more: what was read goes, the words stay, and the sentence is the approved one", async () => {
  await writing();
  answers["/inbox/m"] = 404;
  await pass(3_000);
  expect(text()).toContain(BUYER_COPY["no-longer-read"]);
  for (const other of [INBOX_COPY.noLongerMine, "Cuộc này không còn là của bạn."])
    expect(text()).not.toContain(other);
  const left = screen.getByRole<HTMLTextAreaElement>("textbox", { name: INBOX_COPY.message });
  expect([left.value, left.readOnly]).toEqual(["viết dở", true]);
});

it.each([
  ["their session ended", 401, FRAME_COPY.sessionExpired.title, ["viết dở", true]],
  ["they may not open the inbox any more", 403, FRAME_COPY.forbidden.title, [undefined, undefined]],
] as const)(
  "%s: what was read of the buyer goes and does not come back when the network fails, it says why, and the words being written stay for whoever can sign in again",
  async (_, status, sentence, words) => {
    const stays = (when: string) => {
      expect(text(), when).toContain(sentence);
      const left = screen.queryByRole<HTMLTextAreaElement>("textbox", { name: INBOX_COPY.message });
      expect([left?.value, left?.readOnly], when).toEqual(words);
    };
    await writing();
    answers["/inbox/m"] = status;
    answers["/inbox"] = status;
    await pass(20_000);
    expect(text(), `read after ${status}`).not.toContain(said("m"));
    stays(`after ${status}`);
    answers["/inbox/m"] = "lost";
    answers["/inbox"] = "lost";
    await pass(20_000);
    expect(text(), "words came back").not.toContain(said("m"));
    stays("after the network failed");
  },
);

it("the role is given back: the inbox opens again, with the words where they were", async () => {
  await writing();
  const open = answers["/inbox/m"]!;
  answers["/inbox/m"] = 403;
  answers["/inbox"] = 403;
  await pass(20_000);
  answers["/inbox/m"] = open;
  answers["/inbox"] = list("m", "n");
  await pass(20_000);
  expect(text()).toContain(said("m"));
  expect(text()).not.toContain(FRAME_COPY.forbidden.title);
  const box = screen.getByRole<HTMLTextAreaElement>("textbox", { name: INBOX_COPY.message });
  expect([box.value, box.readOnly]).toEqual(["viết dở", false]);
});

it("the row of the list goes with the conversation, whatever the next answers are", async () => {
  await writing();
  answers["/inbox/m"] = 404;
  answers["/inbox"] = "lost";
  await pass(3_000);
  for (const gone of [said("m"), "[Tên] m"])
    expect(text(), "words of a buyer who is gone").not.toContain(gone);
  expect(text(), "the other buyers stay").toContain(said("n"));
  for (const next of ["lost", 500] as const) {
    answers["/inbox/m"] = next;
    await pass(20_000);
    expect(text(), `words came back after ${next}`).not.toContain(said("m"));
  }
});

it("nothing about an owner stands beside a buyer, for whoever looks after them and for the team lead", async () => {
  const owners = `${LABELS.Seller.alt[0]} này`;
  await writing();
  expect(text(), "a buyer is called an owner").not.toContain(owners);
  cleanup();
  // Whoever looked after them is locked, so nobody is in charge.
  const nobody = { inCharge: [], isBuyer: true };
  answers["/inbox"] = { ...list(), conversations: [{ ...row("m"), ...nobody }] };
  answers["/inbox/m"] = { ...(answers["/inbox/m"] as object), ...nobody };
  await writing("TeamLead");
  expect(text(), "a buyer is called an owner").not.toContain(owners);
});
