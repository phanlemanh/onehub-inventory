// @vitest-environment jsdom
// Row 16 (gui-link) on Inventory, after row 16a (chep-cho-khach, no link): the units ticked on the grid, the strip, and
// the copy panel in the record panel's draft slot, as the page wires them (src/modules/sharing/ui/inventory-send.tsx).
// Review Focus 4: the panel opened again after a copy starts afresh. Review Focus 5: the sample company sends no request.
// A ticked unit that cannot go is named and left out of what is copied. A company admin (no createShareLink) gets the
// grid alone: no tick, no strip. A break pair: the sample measure names a page that asks the server for photos. AC-3:
// the panel stays, with the line saying why, when its last unit leaves it.
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useRowPick } from "../src/components/candidate/row-pick";
import type { Role } from "../src/generated/ontology";
import { SessionRoles } from "../src/modules/identity/ui";
import { InventorySend, SEND_COPY } from "../src/modules/sharing/ui";
import { COPY_COPY, copyAllText, defaultCopyMessage } from "../src/modules/sharing/ui/copy-text";

import { pageSend, ruleText, sendListing } from "./support/send-units";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: () => {} }) }));

const u = "căn";
// Round 3 t9: the panel gets what the page's door builds from listings, not strings in the panel's shape.
const LISTINGS = [
  sendListing("a", "1101", "[Tòa A]", { bedroomsTotal: 2, livingArea: 70 }),
  sendListing("b", "0905", "[Tòa A]", { standardStatus: "Pending" }),
  sendListing("c", "1202", "[Tòa B]", { bedroomsTotal: 3, livingArea: 98 }),
];
const { units: UNITS, notSendable: NOT_SENDABLE } = pageSend(LISTINGS);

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
      <InventorySend units={UNITS} notSendable={NOT_SENDABLE} unitWord={u} live={live}>
        <Grid />
      </InventorySend>
    </SessionRoles>
  );
}

let fetchSpy: ReturnType<typeof vi.fn>;
let copied: string[];
beforeEach(() => {
  // A real company asks the server for each unit's photos; this one has none.
  fetchSpy = vi.fn(async () => new Response(JSON.stringify({ photos: [] }), { status: 200 }));
  vi.stubGlobal("fetch", fetchSpy);
  copied = [];
  vi.stubGlobal("navigator", {
    ...navigator,
    share: undefined,
    clipboard: { writeText: async (t: string) => void copied.push(t) },
  });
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
const doneMarks = () => document.querySelectorAll("[data-slot=copy-unit-done]").length;

/** Ticks 1101 and 0905 (0905 cannot go), opens the panel and copies everything. */
async function copyAll(): Promise<void> {
  tick("1101");
  tick("0905");
  await pressStrip(SEND_COPY.sendToCustomer(1));
  await press(COPY_COPY.copyAll);
}

/** What is wrong with the panel opened again after a copy; empty when it starts afresh. */
async function reopenProblems(): Promise<string[]> {
  const problems: string[] = [];
  await copyAll();
  if (doneMarks() === 0) return ["nothing was copied"];
  // Closed by the browser's back (the address leaves the panel), then opened again from the strip.
  await act(async () => {
    window.history.replaceState(null, "", "/inventory");
    window.dispatchEvent(new PopStateEvent("popstate"));
  });
  if (document.querySelector("[data-slot=panel]")) problems.push("the panel did not close");
  await pressStrip(SEND_COPY.sendToCustomer(1));
  if (doneMarks() > 0) problems.push("reopened panel still marks units copied");
  if (document.querySelector("[data-slot=copy-notice]"))
    problems.push("reopened panel keeps the notice");
  return problems;
}

/** What is wrong with a send on the sample company; empty when it copied without any request. */
async function sampleProblems(): Promise<string[]> {
  const problems: string[] = [];
  await copyAll();
  if (fetchSpy.mock.calls.length > 0) problems.push("sample company asked the server");
  if (copied.length !== 1) problems.push("nothing was copied");
  return problems;
}

describe("«Gửi cho khách» on Inventory", () => {
  it("a ticked unit that cannot go is named and left out of what is copied", async () => {
    render(<Page live />);
    tick("1101");
    tick("0905");
    tick("1202");
    expect(strip().getByRole("status").textContent).toBe("3 căn đã chọn1 căn không gửi được");
    await pressStrip(SEND_COPY.sendToCustomer(2));
    expect(document.querySelector("[data-slot=send-excluded]")?.textContent).toBe(
      "Đã bỏ 0905 (đang giao dịch) — không gửi được.",
    );
    await press(COPY_COPY.copyAll);
    expect(copied).toHaveLength(1);
    // Round 3 t10: equality, not «does not contain the code» — an unsendable unit has no text and would leak as an
    // empty entry, never as its code.
    expect(copied[0]).toBe(
      copyAllText(
        (document.getElementById("copy-message") as HTMLTextAreaElement | null)?.value ??
          defaultCopyMessage(2, u),
        [ruleText(LISTINGS[0]!), ruleText(LISTINGS[2]!)],
      ),
    );
  });

  it("reopen starts fresh (Review Focus 4)", async () => {
    render(<Page live />);
    expect(await reopenProblems()).toEqual([]);
  });

  it("sample company sends no request (Review Focus 5)", async () => {
    render(<Page live={false} />);
    expect(await sampleProblems()).toEqual([]);
  });

  it("copied: the panel stays and says to paste it, the ticks stay (ST-inventory-copy-done)", async () => {
    render(<Page live />);
    await copyAll();
    expect(document.querySelector("[data-slot=panel]")).not.toBeNull();
    expect(document.querySelector("[data-slot=copy-notice]")?.textContent).toBe(COPY_COPY.copied);
    expect(strip().getByRole("status").textContent).toContain("2 căn đã chọn");
  });

  it("the person takes the last unit out: the panel stays until they close it (AC-3)", async () => {
    render(<Page live />);
    tick("1101");
    await pressStrip(SEND_COPY.sendToCustomer(1));
    await press(COPY_COPY.removeLabel("1101", u));
    expect(
      document.querySelector("[data-slot=panel]"),
      "the panel left with its last unit",
    ).not.toBeNull();
    expect(screen.getByRole("button", { name: COPY_COPY.copyAll })).toHaveProperty(
      "disabled",
      true,
    );
  });

  it("a company admin gets the grid alone: no tick, no strip", () => {
    render(<Page role="CompanyAdmin" live />);
    expect(document.querySelector("[data-slot=no-pick]")).not.toBeNull();
    expect(screen.queryAllByRole("checkbox")).toHaveLength(0);
    expect(document.querySelector("[data-slot=send-strip]")).toBeNull();
  });

  it("break: a page that asks the server on the sample company is named", async () => {
    // The page told the sample company is live: the measure of the sample case must say so.
    render(<Page live />);
    expect(await sampleProblems()).toEqual(["sample company asked the server"]);
  });
});
