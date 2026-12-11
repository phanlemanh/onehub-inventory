// @vitest-environment jsdom
// Row 16a (chep-cho-khach), the «Gửi cho khách» panel in layout B′ as Inventory wires it
// (src/modules/sharing/ui/inventory-send.tsx, copy-panel.tsx). Suites by eval:
// «chép» (E4) — what is copied is what the boxes show, in the order ticked, and only the unit pressed is marked;
// «không link» (E6) — no link control, and no request writes a link or a send while copying, sharing, removing, closing;
// «không gửi được» (E10) — a unit in a transaction or not ready to list is named once at the top and reaches neither the
// boxes, the clipboard nor the share sheet; «ảnh gửi kèm» (E12) — each unit's photos, from the listings module's one
// photo door, sit in its box in the rule's order, go down on a computer by place, and a unit without them says so.
// Each measure returns its problems in words, and a break case shows it red.
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useRowPick } from "../src/components/candidate/row-pick";
import { SessionRoles } from "../src/modules/identity/ui";
import { InventorySend, SEND_COPY, type InventorySendProps } from "../src/modules/sharing/ui";
import { COPY_COPY, copyAllText, defaultCopyMessage } from "../src/modules/sharing/ui/copy-text";
import type { Listing } from "../src/generated/ontology";
import { pageSend, ruleText, sendListing } from "./support/send-units";

const u = "căn";
// Round 3 t9: the panel is fed what the page's door builds (tests/support/send-units.ts), never strings typed in the
// panel's shape. T is the rule's text for each listing, computed apart from the page.
const LISTINGS: Listing[] = [
  sendListing("u1", "0703", "[Tòa A]", { bedroomsTotal: 2, livingArea: 70, floor: "12" }),
  sendListing("u2", "1304", "[Tòa B]", {
    bedroomsTotal: 1,
    livingArea: 48,
    floor: "25",
    listPrice: 2_100_000_000,
  }),
  sendListing("u3", "0601", "[Tòa A]", {
    bedroomsTotal: 3,
    livingArea: 98,
    floor: "6",
    listPrice: 5_000_000_000,
  }),
  sendListing("x1", "0905", "[Tòa A]", { standardStatus: "Pending" }),
  sendListing("x2", "1210", "[Tòa B]", { legalStatus: "" }),
];
const PAGE = pageSend(LISTINGS);
const UNITS: InventorySendProps["units"] = PAGE.units;
const NOT_SENDABLE: InventorySendProps["notSendable"] = PAGE.notSendable;
const T = { u1: ruleText(LISTINGS[0]!), u2: ruleText(LISTINGS[1]!), u3: ruleText(LISTINGS[2]!) };

function Grid() {
  const pick = useRowPick()!;
  return (
    <>
      {Object.values(UNITS).map((x) => (
        <input
          key={x.id}
          type="checkbox"
          aria-label={pick.label(x.code)}
          checked={pick.ticked(x.id)}
          onChange={() => pick.toggle(x.id)}
        />
      ))}
      {pick.strip}
      {pick.draft ? (
        <section data-slot="panel">
          {pick.draft.body}
          {pick.draft.footer}
        </section>
      ) : null}
    </>
  );
}

function Page() {
  return (
    <SessionRoles roles={["BuyerAgent"]}>
      <InventorySend units={UNITS} notSendable={NOT_SENDABLE} unitWord={u} live>
        <Grid />
      </InventorySend>
    </SessionRoles>
  );
}

let fetchSpy: ReturnType<typeof vi.fn>;
let copied: string[];
let shared: { text?: string; files?: File[] }[];
/** A computer: a clipboard, no share sheet. A phone: both, and the share sheet takes files. */
function device(kind: "computer" | "phone") {
  vi.stubGlobal("navigator", {
    ...navigator,
    clipboard: { writeText: async (t: string) => void copied.push(t) },
    share:
      kind === "phone"
        ? async (d: { text?: string; files?: File[] }) => void shared.push(d)
        : undefined,
    canShare: kind === "phone" ? () => true : undefined,
  });
}
beforeEach(() => {
  // The only request the panel may make: each unit's photos, read only (none here).
  fetchSpy = vi.fn(async () => new Response(JSON.stringify({ photos: [] }), { status: 200 }));
  vi.stubGlobal("fetch", fetchSpy);
  copied = [];
  shared = [];
  device("computer");
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  window.history.replaceState(null, "", "/");
});

const tick = (code: string) =>
  act(() => {
    fireEvent.click(screen.getByRole("checkbox", { name: SEND_COPY.pickLabel(code, u) }));
  });
const strip = () => within(document.querySelector<HTMLElement>('[data-place="strip"]')!);
const open = async (m: number) =>
  act(async () => {
    fireEvent.click(strip().getByRole("button", { name: SEND_COPY.sendToCustomer(m) }));
  });
const click = async (el: HTMLElement) =>
  act(async () => {
    fireEvent.click(el);
  });
const cards = () => [...document.querySelectorAll<HTMLElement>("[data-slot=copy-unit]")];
const card = (code: string) => cards().find((c) => c.textContent?.startsWith(code))!;
const boxTexts = () =>
  [...document.querySelectorAll("[data-slot=copy-unit-text]")].map((p) => p.textContent ?? "");
const message = () => (document.getElementById("copy-message") as HTMLTextAreaElement).value;
/** The message as the panel holds it: the box when shown, the default greeting while a phone folds it. */
const greeting = (n: number) =>
  (document.getElementById("copy-message") as HTMLTextAreaElement | null)?.value ??
  defaultCopyMessage(n, u);
const copyAllButton = () => screen.getByRole("button", { name: COPY_COPY.copyAll });

/** What is wrong with «Chép tất cả»: the clipboard must hold the message, then each box's text, numbered as shown. */
function copyAllProblems(): string[] {
  const shown = copyAllText(message(), boxTexts());
  return copied.at(-1) === shown ? [] : ["clipboard differs from preview"];
}

/** What is wrong with the requests of a visit: no link and no send is written, nothing is posted. */
function linkProblems(calls: readonly unknown[][]): string[] {
  const problems: string[] = [];
  for (const [path, init] of calls) {
    const where = String(path);
    if (/\/share-links|\/sends/.test(where)) problems.push("panel wrote a share link");
    else if ((init as RequestInit | undefined)?.method?.toUpperCase() === "POST")
      problems.push(`panel posted to ${where}`);
  }
  return problems;
}

/**
 * What of an unsendable unit reached the boxes, the clipboard or the share sheet (round 3 t10). An unsendable unit has
 * no public text, so a leak shows as an extra or empty entry, never as its code: each place must EQUAL the texts of the
 * units that may go, in order.
 */
function unsendableProblems(go: readonly string[] = [T.u1, T.u2]): string[] {
  const problems: string[] = [];
  if (JSON.stringify(boxTexts()) !== JSON.stringify(go))
    problems.push("unsendable unit reached the boxes");
  if (copied.length > 0 && copied.at(-1) !== copyAllText(greeting(go.length), go))
    problems.push("unsendable unit reached the clipboard");
  if (shared.length > 0 && JSON.stringify(shared.map((x) => x.text)) !== JSON.stringify(go))
    problems.push("unsendable unit reached the share sheet");
  return problems;
}

describe("chép", () => {
  it("the boxes follow the order ticked, and «Chép tất cả» copies the message and the boxes, numbered", async () => {
    render(<Page />);
    tick("0601");
    tick("0703");
    tick("1304");
    await open(3);
    expect(boxTexts()).toEqual([T.u3, T.u1, T.u2]);
    await click(copyAllButton());
    expect(copyAllProblems()).toEqual([]);
    expect(copied).toEqual([
      `${defaultCopyMessage(3, u)}\n\n1. ${T.u3}\n\n2. ${T.u1}\n\n3. ${T.u2}`,
    ]);
    expect(document.querySelector("[data-slot=copy-notice]")?.textContent).toBe(
      "Đã chép — dán vào Zalo để gửi.",
    );
    expect(document.querySelector("[data-slot=panel]")).not.toBeNull();
  });

  it("«Chép chữ» of one unit copies that unit only and marks only it", async () => {
    render(<Page />);
    tick("0703");
    tick("1304");
    await open(2);
    await click(within(card("0703")).getByRole("button", { name: COPY_COPY.copyText }));
    expect(copied).toEqual([T.u1]);
    expect(within(card("0703")).queryByText(COPY_COPY.done)).not.toBeNull();
    expect(within(card("1304")).queryByText(COPY_COPY.done)).toBeNull();
    expect(document.querySelector("[data-slot=copy-notice]")?.textContent).toBe(COPY_COPY.copied);
  });

  it("a computer copies the text and offers no share; a phone offers «Gửi» and folds the message", async () => {
    render(<Page />);
    tick("0703");
    await open(1);
    expect(within(card("0703")).queryByRole("button", { name: COPY_COPY.share })).toBeNull();
    expect(screen.getByLabelText(COPY_COPY.messageWithAll)).toBeTruthy();
    cleanup();
    device("phone");
    render(<Page />);
    tick("0703");
    await open(1);
    expect(within(card("0703")).getByRole("button", { name: COPY_COPY.share })).toBeTruthy();
    expect(within(card("0703")).getByRole("button", { name: COPY_COPY.copyOne })).toBeTruthy();
    expect(screen.queryByLabelText(COPY_COPY.messageWithAll)).toBeNull();
    await click(screen.getByRole("button", { name: COPY_COPY.addMessage }));
    expect(screen.getByLabelText(COPY_COPY.messageWithAll)).toBeTruthy();
  });

  it("break: a copy that leaves out the units is named", async () => {
    render(<Page />);
    tick("0703");
    await open(1);
    copied.push(defaultCopyMessage(1, u));
    expect(copyAllProblems()).toEqual(["clipboard differs from preview"]);
  });
});

describe("không link", () => {
  it("the panel has no link control and writes nothing while copying, sharing, removing and closing", async () => {
    device("phone");
    render(<Page />);
    tick("0703");
    tick("1304");
    await open(2);
    expect(document.querySelector("[data-slot=send-link], [data-slot=send-create]")).toBeNull();
    expect(screen.queryByRole("button", { name: /Tạo link|Chép link/ })).toBeNull();
    expect(screen.queryByText(/link/i)).toBeNull();
    await click(copyAllButton());
    await click(within(card("0703")).getByRole("button", { name: COPY_COPY.copyOne }));
    await click(within(card("0703")).getByRole("button", { name: COPY_COPY.share }));
    await click(
      within(card("1304")).getByRole("button", { name: COPY_COPY.removeLabel("1304", u) }),
    );
    await act(async () => {
      window.history.replaceState(null, "", "/inventory");
      window.dispatchEvent(new PopStateEvent("popstate"));
    });
    expect(shared).toHaveLength(1);
    expect(linkProblems(fetchSpy.mock.calls)).toEqual([]);
  });

  it("break: a panel that writes a link is named", () => {
    expect(
      linkProblems([
        ["/api/v1/share-links", { method: "POST" }],
        ["/api/v1/listings/u1/photos?for=share"],
      ]),
    ).toEqual(["panel wrote a share link"]);
  });
});

describe("không gửi được", () => {
  it("names both units once at the top and keeps them out of the boxes, the clipboard and the share sheet", async () => {
    device("phone");
    render(<Page />);
    tick("0703");
    tick("0905");
    tick("1304");
    tick("1210");
    await open(2);
    const notice = document.querySelector("[data-slot=copy-panel]")?.firstElementChild;
    expect(notice?.textContent).toBe(
      "Đã bỏ 0905 (đang giao dịch), 1210 (chưa sẵn sàng bán) — không gửi được.",
    );
    expect(document.querySelectorAll("[data-slot=send-excluded]")).toHaveLength(1);
    expect(screen.getByText(COPY_COPY.unitsHeading(2, u))).toBeTruthy();
    expect(boxTexts()).toEqual([T.u1, T.u2]);
    await click(copyAllButton());
    expect(copied.at(-1), "clipboard is not the two sendable units").toBe(
      copyAllText(greeting(2), [T.u1, T.u2]),
    );
    await click(within(card("0703")).getByRole("button", { name: COPY_COPY.share }));
    await click(within(card("1304")).getByRole("button", { name: COPY_COPY.share }));
    expect(shared.map((s) => s.text)).toEqual([T.u1, T.u2]);
    expect(unsendableProblems()).toEqual([]);
  });

  it("break: an unsendable unit in the copy is named", async () => {
    render(<Page />);
    tick("0703");
    await open(1);
    // What the real fault gives: the unsendable unit has no public text, so it leaks as an empty numbered entry.
    copied.push(copyAllText(greeting(1), [T.u1, ""]));
    expect(unsendableProblems([T.u1])).toEqual(["unsendable unit reached the clipboard"]);
  });
});

describe("ảnh gửi kèm", () => {
  /** Unit 0703 has three shareable photos; 1304's photos fail to load. Every byte path answers a small image. */
  function photoServer() {
    fetchSpy.mockImplementation(async (path: string) => {
      if (path === "/api/v1/listings/u1/photos?for=share")
        return Response.json({
          photos: [3, 1, 2].map((k) => ({ order: k - 1, href: `/p/u1-${k}` })),
        });
      if (path.includes("/photos?for=share")) return new Response("{}", { status: 500 });
      return new Response(new Blob([path], { type: "image/jpeg" }));
    });
    let n = 0;
    vi.stubGlobal("URL", Object.assign(URL, { createObjectURL: () => `blob:x/${++n}` }));
  }

  it("shows each unit's photos in the rule's order inside the box, takes them down on a computer, says when none came", async () => {
    photoServer();
    const downloads: string[] = [];
    const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (
      this: HTMLAnchorElement,
    ) {
      downloads.push(this.download);
    });
    render(<Page />);
    tick("0703");
    tick("1304");
    await open(2);
    await act(async () => {
      await new Promise((r) => setTimeout(r, 0));
    });
    const imgs = within(card("0703")).getAllByRole("img");
    expect(imgs.map((i) => i.getAttribute("alt"))).toEqual([
      "Ảnh 1 của căn 0703",
      "Ảnh 2 của căn 0703",
      "Ảnh 3 của căn 0703",
    ]);
    expect(
      imgs.every((i) =>
        i
          .closest("[data-slot=copy-unit-photos]")
          ?.parentElement?.textContent?.includes(COPY_COPY.preview),
      ),
    ).toBe(true);
    await act(async () => {
      fireEvent.click(within(card("0703")).getByRole("button", { name: COPY_COPY.downloadN(3) }));
    });
    expect(downloads).toEqual(["can-1-anh-1.jpg", "can-1-anh-2.jpg", "can-1-anh-3.jpg"]);
    expect(within(card("1304")).getByText(COPY_COPY.noPhotos)).toBeTruthy();
    expect(within(card("1304")).queryByRole("button", { name: /Tải/ })).toBeNull();
    click.mockRestore();
  });

  // Round 3 t5 (AC-3): files are named by the unit's place in the send, and the place moves up when a unit above is
  // taken out with «×». The files loaded at the old place must not leave under the old name.
  it("a unit that moves up after «×» takes its photos down and shares them under its new place", async () => {
    fetchSpy.mockImplementation(async (path: string) => {
      const m = /^\/api\/v1\/listings\/(u\d)\/photos\?for=share$/.exec(path);
      if (m)
        return Response.json({
          photos: [0, 1].map((k) => ({ order: k, href: `/p/${m[1]}-${k}` })),
        });
      return new Response(new Blob([path], { type: "image/jpeg" }));
    });
    let n = 0;
    vi.stubGlobal("URL", Object.assign(URL, { createObjectURL: () => `blob:x/${++n}` }));
    device("phone");
    render(<Page />);
    tick("0703");
    tick("1304");
    await open(2);
    await act(async () => {
      await new Promise((r) => setTimeout(r, 0));
    });
    await click(screen.getByRole("button", { name: COPY_COPY.removeLabel("0703", u) }));
    expect(cards().map((c) => c.textContent?.slice(0, 4))).toEqual(["1304"]);
    await click(within(card("1304")).getByRole("button", { name: COPY_COPY.share }));
    expect(
      (shared.at(-1)?.files ?? []).map((f) => f.name),
      "photo file kept the name of its old place",
    ).toEqual(["can-1-anh-1.jpg", "can-1-anh-2.jpg"]);
  });

  it("photo bytes the server refuses count as not loaded: no broken picture, the text goes alone", async () => {
    fetchSpy.mockImplementation(async (path: string) => {
      if (path.includes("/photos?for=share"))
        return Response.json({ photos: [{ order: 0, href: "/p/gone" }] });
      return Response.json({ error: "photo-not-found" }, { status: 404 });
    });
    render(<Page />);
    tick("0703");
    await open(1);
    await act(async () => {
      await new Promise((r) => setTimeout(r, 0));
    });
    expect(within(card("0703")).queryAllByRole("img")).toEqual([]);
    expect(within(card("0703")).getByText(COPY_COPY.noPhotos)).toBeTruthy();
  });

  it("each opening asks the photo rule again: a photo made Private since goes no more, a failed load is retried", async () => {
    // First opening: 0703 has three shareable photos and 1304's list fails. Between the two openings one photo of 0703
    // turns Private (the rule lists two) and 1304's list answers.
    let second = false;
    fetchSpy.mockImplementation(async (path: string) => {
      if (path === "/api/v1/listings/u1/photos?for=share")
        return Response.json({
          photos: (second ? [1, 2] : [1, 2, 3]).map((k) => ({ order: k - 1, href: `/p/u1-${k}` })),
        });
      if (path === "/api/v1/listings/u2/photos?for=share")
        return second
          ? Response.json({ photos: [{ order: 0, href: "/p/u2-1" }] })
          : new Response("{}", { status: 500 });
      return new Response(new Blob([path], { type: "image/jpeg" }));
    });
    let n = 0;
    vi.stubGlobal("URL", Object.assign(URL, { createObjectURL: () => `blob:x/${++n}` }));
    const settle = () =>
      act(async () => {
        await new Promise((r) => setTimeout(r, 0));
      });
    render(<Page />);
    tick("0703");
    tick("1304");
    await open(2);
    await settle();
    expect(within(card("0703")).getAllByRole("img")).toHaveLength(3);
    expect(within(card("1304")).getByText(COPY_COPY.noPhotos)).toBeTruthy();
    await act(async () => {
      window.history.replaceState(null, "", "/inventory");
      window.dispatchEvent(new PopStateEvent("popstate"));
    });
    second = true;
    await open(2);
    await settle();
    expect(
      within(card("0703")).getAllByRole("img"),
      "a photo made Private still goes",
    ).toHaveLength(2);
    expect(within(card("1304")).getAllByRole("img"), "a failed load is never retried").toHaveLength(
      1,
    );
    expect(within(card("1304")).queryByText(COPY_COPY.noPhotos)).toBeNull();
  });

  it("a unit with no shareable photo says it goes with text only", async () => {
    fetchSpy.mockImplementation(async () => Response.json({ photos: [] }));
    render(<Page />);
    tick("0703");
    await open(1);
    await act(async () => {
      await new Promise((r) => setTimeout(r, 0));
    });
    expect(within(card("0703")).getByText(COPY_COPY.noPhotosYet(u))).toBeTruthy();
    expect(within(card("0703")).queryAllByRole("img")).toHaveLength(0);
  });
});
