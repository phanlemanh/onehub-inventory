// @vitest-environment jsdom
// Row 16 (gui-link) on Inventory: the units ticked on the grid, the strip, and the send panel in the record panel's
// draft slot, as the page wires them (src/modules/sharing/ui/inventory-send.tsx). Review Focus 4: the panel opened
// again after a link was made starts afresh at «Tạo link». Review Focus 5: the sample company makes a sample link and
// sends no request. A ticked unit that cannot go is named and left out of the link's listings. A company admin (no
// createShareLink) gets the grid alone: no tick, no strip. A break pair: a send that writes through /api/v1 on the sample
// company is named. AC-3 (S4 round 1, t4): the panel stays, with the line saying why, when its last unit leaves it.
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useRowPick } from "../src/components/candidate/row-pick";
import type { Role } from "../src/generated/ontology";
import { SessionRoles } from "../src/modules/identity/ui";
import {
  InventorySend,
  SEND_COPY,
  sampleLinkUrl,
  type InventorySendProps,
} from "../src/modules/sharing/ui";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: () => {} }) }));

const u = "căn";
const UNITS: InventorySendProps["units"] = {
  a: { id: "a", code: "1101", building: "[Tòa A]", bedrooms: "2 phòng ngủ", price: "3,2 tỷ" },
  b: { id: "b", code: "0905", building: "[Tòa A]", bedrooms: "1 phòng ngủ", price: "2,1 tỷ" },
  c: { id: "c", code: "1202", building: "[Tòa B]", bedrooms: "3 phòng ngủ", price: "5 tỷ" },
};
const NOT_SENDABLE: InventorySendProps["notSendable"] = {
  b: { why: "not-active", words: "đang giao dịch" },
};

/** What the grid does with the pick: ticks units, shows the strip and, while the address opens it, the panel. */
function Grid() {
  const pick = useRowPick();
  if (!pick) return <p data-slot="no-pick">grid</p>;
  return (
    <>
      {Object.values(UNITS).map((x) => (
        <label key={x.id}>
          <input
            type="checkbox"
            aria-label={pick.label(x.code)}
            checked={pick.ticked(x.id)}
            onChange={() => pick.toggle(x.id)}
          />
        </label>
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

function Page({ role = "BuyerAgent", live }: { role?: Role; live: boolean }) {
  return (
    <SessionRoles roles={[role]}>
      <InventorySend
        units={UNITS}
        notSendable={NOT_SENDABLE}
        unitWord={u}
        sentWord="Đã gửi"
        sentHref="/sent"
        reasons={{
          listing_not_found: "không còn trong Bảng hàng",
          listing_not_active: "không còn đang bán",
          listing_not_ready: "chưa sẵn sàng bán",
        }}
        live={live}
      >
        <Grid />
      </InventorySend>
    </SessionRoles>
  );
}

let fetchSpy: ReturnType<typeof vi.fn>;
beforeEach(() => {
  fetchSpy = vi.fn(
    async () =>
      new Response(JSON.stringify({ id: "x", code: "c", url: "https://x.test/s/REAL" }), {
        status: 201,
      }),
  );
  vi.stubGlobal("fetch", fetchSpy);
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
/** The strip under the toolbar (the phone's bar carries the same words below it). */
const strip = () => within(document.querySelector<HTMLElement>('[data-place="strip"]')!);
const press = async (name: string) =>
  act(async () => {
    fireEvent.click(screen.getByRole("button", { name }));
  });
const pressStrip = async (name: string) =>
  act(async () => {
    fireEvent.click(strip().getByRole("button", { name }));
  });
const linkShown = () =>
  (document.querySelector("[data-slot=send-link]") as HTMLInputElement | null)?.value ?? null;

/** Ticks 1101 and 0905 (0905 cannot go), opens the panel and makes a link. */
async function makeLink(): Promise<void> {
  tick("1101");
  tick("0905");
  await pressStrip(SEND_COPY.sendToCustomer(1));
  await press(SEND_COPY.create);
}

/** What is wrong with the panel opened again after a link was made; empty when it starts afresh. */
async function reopenProblems(): Promise<string[]> {
  const problems: string[] = [];
  await makeLink();
  if (!linkShown()) return ["no link was made"];
  // Closed by the browser's back (the address leaves the panel), then opened again from the strip.
  await act(async () => {
    window.history.replaceState(null, "", "/inventory");
    window.dispatchEvent(new PopStateEvent("popstate"));
  });
  if (document.querySelector("[data-slot=panel]")) problems.push("the panel did not close");
  await pressStrip(SEND_COPY.sendToCustomer(1));
  if (linkShown()) problems.push("reopened panel shows the old link");
  if (!screen.queryByRole("button", { name: SEND_COPY.create }))
    problems.push("reopened panel does not start at «Tạo link»");
  return problems;
}

/** What is wrong with a send on the sample company; empty when it made a sample link without any request. */
async function sampleProblems(): Promise<string[]> {
  const problems: string[] = [];
  await makeLink();
  if (fetchSpy.mock.calls.length > 0) problems.push("sample company wrote through /api/v1");
  if (!/\/s\/MAU[A-Za-z0-9]{19}$/.test(linkShown() ?? ""))
    problems.push("the link is not a sample link");
  return problems;
}

describe("«Gửi cho khách» on Inventory", () => {
  it("a ticked unit that cannot go is named and left out of the link", async () => {
    render(<Page live />);
    tick("1101");
    tick("0905");
    tick("1202");
    expect(strip().getByRole("status").textContent).toBe("3 căn đã chọn1 căn không gửi được");
    await pressStrip(SEND_COPY.sendToCustomer(2));
    expect(document.querySelector("[data-slot=send-excluded]")?.textContent).toBe(
      "0905 không gửi được vì đang giao dịch.",
    );
    await press(SEND_COPY.create);
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    const [path, init] = fetchSpy.mock.calls[0] as [string, RequestInit];
    expect(path).toBe("/api/v1/share-links");
    expect(JSON.parse(String(init.body))).toEqual({ listingIds: ["a", "c"], recipientName: "" });
    expect(linkShown()).toBe("https://x.test/s/REAL");
  });

  it("reopen starts fresh (Review Focus 4)", async () => {
    render(<Page live />);
    expect(await reopenProblems()).toEqual([]);
    // The link made before stays made: one request in all.
    expect(fetchSpy).toHaveBeenCalledTimes(1);
  });

  it("sample company uses sample link (Review Focus 5)", async () => {
    render(<Page live={false} />);
    expect(await sampleProblems()).toEqual([]);
  });

  it("copied with no share sheet: the panel stays and says to paste it, the ticks stay (ST-send-copied)", async () => {
    const copied: string[] = [];
    vi.stubGlobal("navigator", {
      ...navigator,
      share: undefined,
      clipboard: { writeText: async (t: string) => void copied.push(t) },
    });
    render(<Page live />);
    await makeLink();
    await press(SEND_COPY.send);
    expect(copied).toHaveLength(1);
    expect(copied[0]).toContain("https://x.test/s/REAL");
    expect(document.querySelector("[data-slot=panel]")).not.toBeNull();
    expect(document.querySelector("[data-slot=send-notice]")?.textContent).toBe(SEND_COPY.copied);
    expect(strip().getByRole("status").textContent).toContain("2 căn đã chọn");
  });

  it("the server refuses the last unit: the panel stays and says why (AC-3, S4 round 1 finding t4)", async () => {
    fetchSpy.mockImplementation(
      async () =>
        new Response(JSON.stringify({ refused: [{ id: "a", why: "listing_not_ready" }] }), {
          status: 422,
        }),
    );
    render(<Page live />);
    tick("1101");
    await pressStrip(SEND_COPY.sendToCustomer(1));
    await press(SEND_COPY.create);
    expect(
      document.querySelector("[data-slot=panel]"),
      "the panel left with its last unit",
    ).not.toBeNull();
    expect(document.querySelector("[data-slot=send-refused]")?.textContent ?? "").toContain("1101");
    expect(screen.getByRole("button", { name: SEND_COPY.create })).toHaveProperty("disabled", true);
  });

  it("the person takes the last unit out: the panel stays until they close it (AC-3)", async () => {
    render(<Page live />);
    tick("1101");
    await pressStrip(SEND_COPY.sendToCustomer(1));
    await press(SEND_COPY.removeLabel("1101", u));
    expect(
      document.querySelector("[data-slot=panel]"),
      "the panel left with its last unit",
    ).not.toBeNull();
    expect(screen.getByRole("button", { name: SEND_COPY.create })).toHaveProperty("disabled", true);
  });

  it("a company admin gets the grid alone: no tick, no strip", () => {
    render(<Page role="CompanyAdmin" live />);
    expect(document.querySelector("[data-slot=no-pick]")).not.toBeNull();
    expect(screen.queryAllByRole("checkbox")).toHaveLength(0);
    expect(document.querySelector("[data-slot=send-strip]")).toBeNull();
  });

  it("the sample link has the shape of a real code", () => {
    const url = sampleLinkUrl("https://x.test", (n) => new Uint8Array(n).fill(7));
    expect(url).toBe(`https://x.test/s/MAU${"H".repeat(19)}`);
  });

  it("break: a sample company that writes through /api/v1 is named", async () => {
    // The page told the sample company is live: the measure of the sample case must say so.
    render(<Page live />);
    expect(await sampleProblems()).toEqual([
      "sample company wrote through /api/v1",
      "the link is not a sample link",
    ]);
  });
});
