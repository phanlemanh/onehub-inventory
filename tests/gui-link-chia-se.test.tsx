// @vitest-environment jsdom
// Row 16 (gui-link) E2, E7: the «Gửi cho khách» panel. «Tạo link» writes the send once; «Gửi» opens the share sheet
// inside the press, before any await, with the message and the link; a closed share sheet leaves «Gửi lại», which
// shares the same link without a second write; a changed pick needs a new link and the old one is never shared; with
// no share sheet the message and link are copied, and with neither the link stays on screen to copy by hand.
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import {
  openShare,
  type ShareDevice,
  type ShareMessage,
  type ShareOutcome,
} from "../src/lib/share";
import {
  SEND_FLOW_START,
  linkFor,
  nextStep,
  pickKey,
  sendFlow,
  type SendEvent,
  type SendFlow,
} from "../src/modules/sharing/ui/send-flow";
import {
  SEND_COPY,
  useSendPanel,
  type CreateLinkResult,
  type SendPanelProps,
  type SendUnit,
} from "../src/modules/sharing/ui";

beforeAll(() => {
  window.matchMedia ??= ((query: string) => ({
    matches: false,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    onchange: null,
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
});
afterEach(cleanup);

const u = "căn";
const UNITS: SendUnit[] = [3, 1, 2].map((n) => ({
  id: `id-${n}`,
  code: `090${n}`,
  building: "S1",
  bedrooms: "2 PN · 70 m²",
  price: "3,25 tỷ",
}));

// ── The steps, measured without a screen ──────────────────────────────────────────────────────────────────────────

interface Flow {
  reduce: (s: SendFlow, e: SendEvent) => SendFlow;
  linkFor: (s: SendFlow, key: string) => string | null;
  nextStep: (s: SendFlow, key: string) => "create" | "send" | "resend";
}

/** What is wrong with a set of steps: a second write on resend, or the old link after the pick changed. */
function flowProblems(f: Flow): string[] {
  const problems: string[] = [];
  const a = pickKey(["id-3", "id-1", "id-2"]);
  let s = f.reduce(SEND_FLOW_START, { type: "create-start" });
  s = f.reduce(s, { type: "create-ok", url: "L1", key: a });
  if (f.nextStep(s, a) !== "send") problems.push("no «Gửi» after the link was made");
  s = f.reduce(s, { type: "shared", outcome: "huy" });
  if (f.nextStep(s, a) === "create") problems.push("resend created a second share link");
  else if (f.nextStep(s, a) !== "resend" || f.linkFor(s, a) !== "L1")
    problems.push("resend lost the link");
  const b = pickKey(["id-3", "id-1"]);
  if (f.nextStep(s, b) !== "create" || f.linkFor(s, b) !== null)
    problems.push("old link shared after the pick changed");
  return problems;
}

const REAL: Flow = { reduce: sendFlow, linkFor, nextStep };

describe("send steps (E2)", () => {
  it("write once, share, share again, and a new link for a new pick", () => {
    expect(flowProblems(REAL)).toEqual([]);
  });

  it("break: steps that forget the link when the share sheet is closed are named", () => {
    const forgets: Flow = {
      ...REAL,
      reduce: (s, e) =>
        e.type === "shared" && e.outcome === "huy" ? { ...SEND_FLOW_START } : sendFlow(s, e),
    };
    expect(flowProblems(forgets)).toContain("resend created a second share link");
  });

  it("break: steps that keep the link after the pick changed are named", () => {
    const keeps: Flow = {
      reduce: sendFlow,
      linkFor: (s) => s.link?.url ?? null,
      nextStep: (s) => (s.link ? (s.outcome === "huy" ? "resend" : "send") : "create"),
    };
    expect(flowProblems(keeps)).toEqual(["old link shared after the pick changed"]);
  });
});

// ── The panel on a screen ──────────────────────────────────────────────────────────────────────────────────────

/** A page around the panel: the units it may remove, and what it heard. */
function Harness(props: Partial<SendPanelProps> & { start?: SendUnit[] }) {
  const [units, setUnits] = useState<SendUnit[]>(props.start ?? UNITS);
  const view = useSendPanel({
    units,
    excluded: [],
    unitWord: u,
    sentWord: "Đã gửi",
    reasons: {
      listing_not_found: "không còn trong bảng",
      listing_not_active: "không còn chào",
      listing_not_ready: "chưa đủ thông tin",
    },
    onRemove: (id) => setUnits((list) => list.filter((x) => x.id !== id)),
    createLink: async () => ({ ok: true, url: "https://x.test/s/L1" }),
    onShared: () => {},
    ...props,
  });
  return (
    <div>
      <h2>{view.title}</h2>
      {view.body}
      {view.footer}
    </div>
  );
}

function device(share: "ok" | "abort" | "none", clipboard: boolean) {
  const shared: ShareMessage[] = [];
  const copied: string[] = [];
  const d: ShareDevice = {};
  if (share === "ok")
    d.share = vi.fn(
      async (m: { text?: string; url?: string }) => void shared.push({ text: m.text!, url: m.url }),
    );
  if (share === "abort")
    d.share = vi.fn(async () =>
      Promise.reject(Object.assign(new Error("x"), { name: "AbortError" })),
    );
  if (clipboard) d.clipboard = { writeText: vi.fn(async (t: string) => void copied.push(t)) };
  return { d, shared, copied };
}

const button = (name: string) => screen.getByRole("button", { name });
const flush = () => act(async () => {});

/** What is wrong with «Gửi»: the share sheet must be asked inside the press, before any await. */
async function shareProblems(
  share?: (m: ShareMessage, d: ShareDevice) => Promise<ShareOutcome>,
): Promise<string[]> {
  const dev = device("ok", true);
  render(<Harness device={dev.d} {...(share ? { share } : {})} />);
  fireEvent.click(button(SEND_COPY.create));
  await flush();
  fireEvent.click(button(SEND_COPY.send));
  // Nothing awaited since the press: a share sheet asked later has lost the person's gesture.
  const problems =
    (dev.d.share as ReturnType<typeof vi.fn>).mock.calls.length === 1
      ? []
      : ["share called after an await"];
  await flush();
  cleanup();
  return problems;
}

describe("the send panel (E2, E7)", () => {
  it("«Tạo link» writes once with the picked order and the name; the link shows; «Gửi» shares message and link", async () => {
    const createLink = vi.fn(async (): Promise<CreateLinkResult> => ({
      ok: true,
      url: "https://x.test/s/L1",
    }));
    const onShared = vi.fn();
    const dev = device("ok", true);
    render(<Harness createLink={createLink} onShared={onShared} device={dev.d} />);
    expect(screen.getByRole("heading", { name: SEND_COPY.panelTitle(3, u) })).toBeTruthy();
    fireEvent.change(screen.getByLabelText(SEND_COPY.recipient), { target: { value: " [Tên] " } });
    // A double press on the same button writes one link (Review Focus 2).
    const create = button(SEND_COPY.create);
    fireEvent.click(create);
    fireEvent.click(create);
    await flush();
    expect(createLink).toHaveBeenCalledTimes(1);
    expect(createLink).toHaveBeenCalledWith({
      listingIds: ["id-3", "id-1", "id-2"],
      recipientName: "[Tên]",
    });
    expect((screen.getByLabelText(SEND_COPY.linkLabel) as HTMLInputElement).value).toBe(
      "https://x.test/s/L1",
    );
    fireEvent.click(button(SEND_COPY.send));
    await flush();
    expect(dev.shared).toEqual([
      {
        text: `Em gửi [Tên] 3 ${u} đang bán, [Tên] xem ở link dưới ạ.`,
        url: "https://x.test/s/L1",
      },
    ]);
    expect(onShared).toHaveBeenCalledWith({ how: "chia-se", recipientName: "[Tên]", count: 3 });
  });

  it("asks the share sheet inside the press", async () => {
    expect(await shareProblems()).toEqual([]);
  });

  it("break: a share asked after an await is named", async () => {
    const late = async (m: ShareMessage, d: ShareDevice) => {
      await Promise.resolve();
      return openShare(m, d);
    };
    expect(await shareProblems(late)).toEqual(["share called after an await"]);
  });

  it("a closed share sheet leaves «Gửi lại», which shares the same link and writes nothing", async () => {
    const createLink = vi.fn(async (): Promise<CreateLinkResult> => ({
      ok: true,
      url: "https://x.test/s/L1",
    }));
    const dev = device("abort", false);
    render(<Harness createLink={createLink} device={dev.d} />);
    fireEvent.click(button(SEND_COPY.create));
    await flush();
    fireEvent.click(button(SEND_COPY.send));
    await flush();
    fireEvent.click(button(SEND_COPY.resend));
    await flush();
    expect(dev.d.share).toHaveBeenCalledTimes(2);
    expect((dev.d.share as ReturnType<typeof vi.fn>).mock.calls[1]![0].url).toBe(
      "https://x.test/s/L1",
    );
    expect(createLink).toHaveBeenCalledTimes(1);
  });

  it("with no share sheet the message and link are copied, and the panel says so", async () => {
    const onShared = vi.fn();
    const dev = device("none", true);
    render(<Harness onShared={onShared} device={dev.d} />);
    fireEvent.click(button(SEND_COPY.create));
    await flush();
    fireEvent.click(button(SEND_COPY.send));
    await flush();
    expect(dev.copied).toEqual([
      `Em gửi anh/chị 3 ${u} đang bán, anh/chị xem ở link dưới ạ.\nhttps://x.test/s/L1`,
    ]);
    expect(screen.getByText(SEND_COPY.copied)).toBeTruthy();
    expect(onShared).toHaveBeenCalledWith({ how: "da-chep", recipientName: "", count: 3 });
  });

  it("with neither the link stays on screen to copy by hand", async () => {
    render(<Harness device={device("none", false).d} />);
    fireEvent.click(button(SEND_COPY.create));
    await flush();
    fireEvent.click(button(SEND_COPY.send));
    await flush();
    expect(screen.getByText(SEND_COPY.shareFailed)).toBeTruthy();
    expect(document.querySelector('[data-slot="send-manual"]')?.textContent).toContain(
      "https://x.test/s/L1",
    );
  });

  it("removing a unit after the link brings «Tạo link» back; the new link is shared, never the old", async () => {
    let n = 0;
    const createLink = vi.fn(async (): Promise<CreateLinkResult> => ({
      ok: true,
      url: `https://x.test/s/L${++n}`,
    }));
    const dev = device("ok", false);
    render(<Harness createLink={createLink} device={dev.d} />);
    fireEvent.click(button(SEND_COPY.create));
    await flush();
    fireEvent.click(button(SEND_COPY.removeLabel("0902", u)));
    expect(button(SEND_COPY.create)).toBeTruthy();
    fireEvent.click(button(SEND_COPY.create));
    await flush();
    expect(createLink).toHaveBeenLastCalledWith({
      listingIds: ["id-3", "id-1"],
      recipientName: "",
    });
    fireEvent.click(button(SEND_COPY.send));
    await flush();
    expect(dev.shared.map((m) => m.url)).toEqual(["https://x.test/s/L2"]);
  });

  it("a listing the server refuses leaves the panel, named with why", async () => {
    const createLink = async (): Promise<CreateLinkResult> => ({
      ok: false,
      refused: [{ id: "id-1", why: "listing_not_ready" }],
    });
    render(<Harness createLink={createLink} />);
    fireEvent.click(button(SEND_COPY.create));
    await flush();
    expect(screen.getByText(SEND_COPY.excludedOne("0901", "chưa đủ thông tin"))).toBeTruthy();
    expect(screen.queryByText(/0901 · S1/)).toBeNull();
    expect(screen.getByRole("heading", { name: SEND_COPY.panelTitle(2, u) })).toBeTruthy();
  });

  it("a failed write says so and keeps «Tạo link»", async () => {
    render(<Harness createLink={async () => ({ ok: false, error: true })} />);
    fireEvent.click(button(SEND_COPY.create));
    await flush();
    expect(screen.getByText(SEND_COPY.createError)).toBeTruthy();
    expect(button(SEND_COPY.create)).toBeTruthy();
  });

  it("the network lost while writing says so and keeps «Tạo link» (Mất mạng khi lưu)", async () => {
    render(
      <Harness
        createLink={async () => {
          throw new TypeError("Failed to fetch");
        }}
      />,
    );
    fireEvent.click(button(SEND_COPY.create));
    await flush();
    expect(screen.getByText(SEND_COPY.createError)).toBeTruthy();
    expect(button(SEND_COPY.create)).toBeTruthy();
  });

  it("over 30 units names how many to drop and does not write", async () => {
    const many = Array.from({ length: 32 }, (_, i) => ({
      ...UNITS[0]!,
      id: `m-${i}`,
      code: `M${i}`,
    }));
    const createLink = vi.fn();
    render(<Harness start={many} createLink={createLink} />);
    expect(screen.getByText(SEND_COPY.limit(30, 2, u))).toBeTruthy();
    expect((button(SEND_COPY.create) as HTMLButtonElement).disabled).toBe(true);
    expect(createLink).not.toHaveBeenCalled();
  });
});
