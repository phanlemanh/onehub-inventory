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

const u = "căn";
const T = {
  u1: "Căn hộ · 2 phòng ngủ · 70 m²\n[Tòa A] · [Dự án]\nTầng trung\nGiá 3,2 tỷ",
  u2: "Căn hộ · 1 phòng ngủ · 48 m²\n[Tòa B] · [Dự án]\nTầng cao\nGiá 2,1 tỷ",
  u3: "Căn hộ · 3 phòng ngủ · 98 m²\n[Tòa A] · [Dự án]\nTầng thấp\nGiá 5 tỷ",
};
const UNITS: InventorySendProps["units"] = {
  u1: { id: "u1", code: "0703", building: "[Tòa A]", copyText: T.u1 },
  u2: { id: "u2", code: "1304", building: "[Tòa B]", copyText: T.u2 },
  u3: { id: "u3", code: "0601", building: "[Tòa A]", copyText: T.u3 },
  x1: { id: "x1", code: "0905", building: "[Tòa A]" },
  x2: { id: "x2", code: "1210", building: "[Tòa B]" },
};
const NOT_SENDABLE: InventorySendProps["notSendable"] = {
  x1: { why: "not-active", words: "đang giao dịch" },
  x2: { why: "not-ready", words: "chưa sẵn sàng bán" },
};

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

/** What of an unsendable unit reached the boxes, the clipboard or the share sheet. */
function unsendableProblems(): string[] {
  const reached = [...boxTexts(), ...copied, ...shared.map((s) => s.text ?? "")].join("\n");
  return ["0905", "1210"]
    .filter((code) => reached.includes(code))
    .map((code) => `unsendable unit reached the copy: ${code}`);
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
    await click(within(card("0703")).getByRole("button", { name: COPY_COPY.share }));
    await click(within(card("1304")).getByRole("button", { name: COPY_COPY.share }));
    expect(shared.map((s) => s.text)).toEqual([T.u1, T.u2]);
    expect(unsendableProblems()).toEqual([]);
  });

  it("break: an unsendable unit in the copy is named", async () => {
    render(<Page />);
    tick("0703");
    await open(1);
    copied.push(`1. ${T.u1}\n\n2. 0905`);
    expect(unsendableProblems()).toEqual(["unsendable unit reached the copy: 0905"]);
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
