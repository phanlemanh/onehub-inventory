// @vitest-environment jsdom
// Row ZL-7: photos of an owner go on into a unit while older messages come in front of them. The inbox is the real one; the
// server and the drawing of a photo are stood in for.
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { ConversationView, EntryView, InboxView } from "../../conversation";
import { groupPhotos } from "../../photo-groups";
import { INBOX_COPY } from "./copy";
import { InboxDrafts } from "./drafts";
import { InboxScreen } from "./inbox-screen";
import { namesOf } from "./kept-names";
import { PHOTO_WORDS } from "./photo-copy";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: vi.fn(), replace: vi.fn(), push: vi.fn() }),
  usePathname: () => "/inbox/a",
  useSearchParams: () => new URLSearchParams(),
}));
vi.mock("@/components/templates/notify", () => ({ notifyResult: vi.fn() }));
vi.mock("@/modules/listings/ui", async (whole) => ({
  ...(await whole<typeof import("@/modules/listings/ui")>()),
  redraw: async () => ({ ok: true, full: new Blob(["f"]), thumb: new Blob(["t"]) }),
}));

const AT = "2026-12-24T01:12:00.000Z";
const UNIT = {
  listingId: "00000000-0000-4000-8000-000000000001",
  unitCode: "S1.01-0905",
  status: "Active" as const,
  listPrice: 3_250_000_000,
  lastConfirmedAt: AT,
};
const photo = (seq: number, side?: "list" | "buyer"): EntryView => ({
  id: `e${seq}`,
  seq,
  kind: "in",
  body: "photo",
  wroteAt: AT,
  photo: { units: [] },
  ...(side && { side }),
});
const talk = (entries: EntryView[], more: boolean): ConversationView => ({
  id: "t-a",
  contactId: "a",
  name: "[Tên] a",
  units: [UNIT.unitCode],
  status: "open",
  waiting: true,
  block: null,
  entries,
  more,
  keptUnits: [],
  recorded: [],
  unkept: [],
  inCharge: [{ userId: "la", name: "[Tên] LA", how: "unit" }],
  assignedTo: null,
  assignment: null,
  myUnits: [UNIT],
});
const LIST: InboxView = {
  channel: { state: "connected" },
  held: false,
  dayHasRoom: true,
  conversations: [],
  owners: [],
};

describe("older messages come while photos go into a unit", () => {
  /** The photos that were sent into the unit, and what lets each one go on. */
  let sent: string[];
  let goOn: (() => void)[];
  const answers: Record<string, () => object> = {
    "/inbox": () => LIST,
    "/inbox/a": () => talk([photo(5), photo(6), photo(7)], true),
    "/inbox/a?before=5": () => talk([photo(3), photo(4)], false),
  };
  beforeEach(() => {
    sent = [];
    goOn = [];
    vi.stubGlobal("matchMedia", () => ({
      matches: false,
      addEventListener() {},
      removeEventListener() {},
    }));
    vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:1");
    vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => {});
    vi.stubGlobal("fetch", async (address: string) => {
      const path = address.replace("/api/v1/messaging", "").replace(/conversation=[^&]*&?/, "");
      const [, id, part] = /^\/photos\/([^/]+)\/(\w+)$/.exec(path) ?? [];
      if (id && part === "listings") {
        sent.push(id);
        await new Promise<void>((done) => goOn.push(done));
        return Response.json({ units: [], elsewhere: false });
      }
      if (id) return new Response(new Blob(["p"]), { headers: { "content-type": "image/webp" } });
      const answer = answers[path.replace(/\?$/, "")];
      return answer ? Response.json(answer()) : Response.json({ error: "x" }, { status: 404 });
    });
  });
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });
  const press = (name: string) => fireEvent.click(screen.getByRole("button", { name }));
  const adding = (at: number) =>
    vi.waitFor(() => expect(document.body.textContent).toContain(PHOTO_WORDS.adding(at, 3)));

  it("every photo of the press goes in, and the screen goes on counting", async () => {
    render(
      <InboxDrafts owner="a">
        <InboxScreen me="la" />
      </InboxDrafts>,
    );
    await vi.waitFor(() => press(PHOTO_WORDS.addAll(3, UNIT.unitCode)));
    await vi.waitFor(() => expect(sent).toEqual(["e5"]));
    await adding(1);

    press(INBOX_COPY.older);
    // The two older photos stand in the same group now.
    await vi.waitFor(() => expect(screen.getAllByRole("listitem")).toHaveLength(5));
    expect(document.querySelectorAll("[data-kind=photos]")).toHaveLength(1);
    expect(
      document.body.textContent,
      "the add is gone from the screen once older messages came",
    ).toContain(PHOTO_WORDS.adding(1, 3));

    for (const [n, id] of ["e5", "e6", "e7"].entries()) {
      await vi.waitFor(() => expect(sent.at(-1)).toBe(id));
      await adding(n + 1);
      await act(async () => goOn[n]!());
    }
    await vi.waitFor(() => expect(document.body.textContent).not.toContain("Đang thêm"));
    expect(sent).toEqual(["e5", "e6", "e7"]);
  });
});

describe("the name of a group", () => {
  const names = (before: string[], ...entries: EntryView[]) =>
    namesOf(groupPhotos(entries), new Set(before));
  it("is its first message, until older ones come in front of it", () => {
    expect(names([], photo(5), photo(6))).toEqual(["e5"]);
    expect(names(["e5"], photo(3), photo(4), photo(5), photo(6))).toEqual(["e5"]);
  });
  it("a group that falls into two: the name stays with its photo, and the other gets its own", () => {
    expect(names(["e5"], photo(3, "buyer"), photo(5, "list"))).toEqual(["e3", "e5"]);
    expect(names(["e5"], photo(5, "buyer"), photo(6, "list"))).toEqual(["e5", "e6"]);
  });
  it("two that become one: the earlier name stays", () => {
    expect(names(["e3", "e5"], photo(3), photo(4), photo(5))).toEqual(["e3"]);
  });
});
