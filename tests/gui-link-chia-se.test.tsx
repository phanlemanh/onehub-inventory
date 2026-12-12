// @vitest-environment jsdom
// This file was E2 of row 16 (gui-link: sharing a link). Decision 0078 dropped the link, and row 16a rewrote the file
// to measure the same thing for «chép cho khách»: the phone's share sheet of the send panel. It keeps its old path
// because row 16's signed record still points here (owner, 2026-12-11T08:12:53Z: «Cho, ghi rõ trên thẻ»).
// Row 16a (chep-cho-khach) E5: the phone's share sheet, as Inventory wires the «Gửi cho khách» panel
// (src/modules/sharing/ui/copy-panel.tsx). The share sheet only opens inside the person's press, so «Gửi» must call
// `navigator.share` in the click itself, with the unit's text and the photos prepared when the panel opened. Five cases
// with a fake device: files shared; the sheet closed (AbortError); photos that failed to load; no file sharing; neither
// share nor clipboard. The measure names a share called after an await, and a break case shows it red.
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useRowPick } from "../src/components/candidate/row-pick";
import { SessionRoles } from "../src/modules/identity/ui";
import { InventorySend, SEND_COPY, type InventorySendProps } from "../src/modules/sharing/ui";
import { COPY_COPY } from "../src/modules/sharing/ui/copy-text";

import { pageSend, ruleText, sendListing } from "./support/send-units";

const u = "căn";
// Round 3 t9: the text is what the page's door builds for the listing, not a string in the panel's shape.
const LISTING = sendListing("u1", "0703", "[Tòa A]", {
  bedroomsTotal: 2,
  livingArea: 70,
  floor: "12",
});
const UNITS: InventorySendProps["units"] = pageSend([LISTING]).units;
const TEXT = ruleText(LISTING);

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
      <InventorySend units={UNITS} notSendable={{}} unitWord={u} live>
        <Grid />
      </InventorySend>
    </SessionRoles>
  );
}

type ShareCall = { text?: string; files?: File[]; inPress: boolean };
let calls: ShareCall[];
let inPress = false;
let shareResult: () => Promise<void>;

/** A device: `files` says whether its share sheet takes files; `share` and `clipboard` whether it has them at all. */
function device({
  files = true,
  share = true,
  clipboard = true,
}: { files?: boolean; share?: boolean; clipboard?: boolean } = {}) {
  vi.stubGlobal("navigator", {
    ...navigator,
    share: share
      ? (d: { text?: string; files?: File[] }) => {
          calls.push({ ...d, inPress });
          return shareResult();
        }
      : undefined,
    canShare: share ? () => files : undefined,
    clipboard: clipboard ? { writeText: async () => {} } : undefined,
  });
}

/** Photos of 0703: two that load, or a door that fails. */
function photos(ok: boolean) {
  vi.stubGlobal(
    "fetch",
    vi.fn(async (path: string) => {
      if (path.includes("/photos?for=share"))
        return ok
          ? Response.json({
              photos: [
                { order: 0, href: "/p/1" },
                { order: 1, href: "/p/2" },
              ],
            })
          : new Response("{}", { status: 500 });
      return new Response(new Blob([path], { type: "image/jpeg" }));
    }),
  );
  vi.stubGlobal("URL", Object.assign(URL, { createObjectURL: () => "blob:x" }));
}

beforeEach(() => {
  calls = [];
  shareResult = async () => {};
  photos(true);
  device();
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  window.history.replaceState(null, "", "/");
});

async function openPanel() {
  render(<Page />);
  act(() => {
    fireEvent.click(screen.getByRole("checkbox", { name: SEND_COPY.pickLabel("0703", u) }));
  });
  const strip = within(document.querySelector<HTMLElement>('[data-place="strip"]')!);
  await act(async () => {
    fireEvent.click(strip.getByRole("button", { name: SEND_COPY.sendToCustomer(1) }));
  });
  // The photos load when the panel opens.
  await act(async () => {
    await new Promise((r) => setTimeout(r, 0));
  });
}

const card = () => document.querySelector<HTMLElement>("[data-slot=copy-unit]")!;
const sendButton = () => within(card()).queryByRole("button", { name: COPY_COPY.share });

/** Presses «Gửi» the way a finger does: the share call must land inside this press, before any await. */
async function pressSend() {
  await act(async () => {
    inPress = true;
    fireEvent.click(sendButton()!);
    inPress = false;
  });
}

/** What is wrong with the share calls made so far: each must be made inside the press. */
const pressProblems = (made: readonly ShareCall[]) =>
  made.filter((c) => !c.inPress).map(() => "share called after an await");

describe("bảng chia sẻ trên điện thoại (E5)", () => {
  it("(a) «Gửi» opens the share sheet inside the press with the unit's text and its photos", async () => {
    await openPanel();
    await pressSend();
    expect(calls).toHaveLength(1);
    expect(pressProblems(calls)).toEqual([]);
    expect(calls[0]!.text).toBe(TEXT);
    expect(calls[0]!.files?.map((f) => f.name)).toEqual(["can-1-anh-1.jpg", "can-1-anh-2.jpg"]);
    expect(within(card()).getByText(COPY_COPY.done)).toBeTruthy();
  });

  it("(b) the sheet closed without sending leaves the panel as before, and «Gửi» shares again", async () => {
    shareResult = async () => {
      throw new DOMException("closed", "AbortError");
    };
    await openPanel();
    await pressSend();
    expect(within(card()).queryByText(COPY_COPY.done)).toBeNull();
    expect(document.querySelector("[data-slot=copy-notice]")).toBeNull();
    await pressSend();
    expect(calls).toHaveLength(2);
    expect(pressProblems(calls)).toEqual([]);
  });

  it("(c) photos that failed to load: the text goes alone, and the panel says so", async () => {
    photos(false);
    await openPanel();
    expect(within(card()).getByText(COPY_COPY.noPhotos)).toBeTruthy();
    await pressSend();
    expect(calls).toEqual([{ text: TEXT, inPress: true }]);
    expect(document.querySelector("[data-slot=copy-notice]")?.textContent).toBe(
      "Chưa tải được ảnh — gửi chữ trước.",
    );
  });

  it("(c′) photos still loading: «Gửi» waits, saying so", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() => new Promise<Response>(() => {})),
    );
    await openPanel();
    const waiting = within(card()).getByRole("button", { name: COPY_COPY.preparingPhotos });
    expect(waiting).toHaveProperty("disabled", true);
  });

  it("(d) a share sheet that takes no files: no «Gửi», only «Chép chữ»", async () => {
    device({ files: false });
    await openPanel();
    expect(sendButton()).toBeNull();
    expect(within(card()).getByRole("button", { name: COPY_COPY.copyText })).toBeTruthy();
  });

  it("(e) neither share nor clipboard: «Chép chữ» leaves the text selected to copy by hand", async () => {
    device({ share: false, clipboard: false });
    await openPanel();
    expect(sendButton()).toBeNull();
    await act(async () => {
      fireEvent.click(within(card()).getByRole("button", { name: COPY_COPY.copyText }));
    });
    const manual = document.querySelector("[data-slot=copy-manual]");
    expect(manual?.textContent).toBe(TEXT);
    expect(manual?.className).toContain("select-all");
    expect(document.querySelector("[data-slot=copy-notice]")?.textContent).toBe(
      COPY_COPY.copyBlocked,
    );
  });

  it("break: a share made after an await is named", async () => {
    await openPanel();
    await act(async () => {
      inPress = true;
      const late = Promise.resolve().then(() => navigator.share({ text: TEXT }));
      inPress = false;
      await late;
    });
    expect(pressProblems(calls)).toEqual(["share called after an await"]);
  });
});
