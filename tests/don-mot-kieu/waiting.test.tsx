// @vitest-environment jsdom
// Record don-mot-khoi-mot-kieu (row NQ-C), E9: the log reads again on «Thử lại»; Members and Fees wait in the frame their
// rows will stand in; the menu of a fee is the shared «…» with everything it offered; the role dialog says whose roles.
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { startTransition, Suspense, use, useEffect, useState, type ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { MembersScreen, type MembersLabels } from "@/app/(app)/settings/members/members-screen";
import { FRAME_COPY } from "@/components/templates/frame-copy";
import type { Role } from "@/generated/ontology";
import { label } from "@/modules/company-config";
import type { FeeItemView, FeeScheduleView } from "@/modules/company-config/fee-types";
import { FeePart } from "@/modules/company-config/ui";
import { FEE_COPY } from "@/modules/company-config/ui/fee-copy";
import { SessionRoles } from "@/modules/identity/ui";

import LogPage from "../../src/app/(app)/settings/admin-log/page";

const log = vi.hoisted(() => ({
  /** What each read of the log does, in order: throws, waits for a hand, or gives the entries. */
  reads: [] as (() => Promise<unknown>)[],
  count: 0,
  refresh: () => {},
}));
vi.mock("server-only", () => ({}));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: () => log.refresh(), push: () => {}, replace: () => {} }),
  usePathname: () => "/settings/admin-log",
  redirect: () => {},
}));
vi.mock("sonner", () => ({
  toast: Object.assign(vi.fn(), { error: vi.fn(), success: vi.fn() }),
}));
vi.mock("../../src/modules/listings/server", () => ({ listingUnitCodes: async () => new Map() }));
vi.mock("../../src/modules/identity/server", () => ({
  currentSession: async () => ({ roles: ["CompanyAdmin"], company: { id: "c1", name: "[Sàn]" } }),
  sessionDoor: async () => ({ pool: {}, ctx: {} }),
  withCompany: async () => {
    const read = log.reads[log.count];
    log.count += 1;
    if (!read) throw new Error("read more often than the test knows");
    return read();
  },
  readAdminLog: async () => null,
}));

beforeEach(() => {
  Element.prototype.getAnimations ??= () => [];
  Element.prototype.scrollIntoView ??= () => {};
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
  log.reads = [];
  log.count = 0;
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

// ── The log ───────────────────────────────────────────────────────────────────────────────────────────────────────
const fails = async () => {
  throw new Error("the database is away");
};
const works = async () => ({ entries: [], next: null });
const readPage = () => LogPage({ searchParams: Promise.resolve({}) }) as Promise<ReactNode>;

/** The page as Next.js keeps it: `router.refresh()` reads the server again and changes the tree in a transition. */
function Route({ first }: { first: Promise<ReactNode> }) {
  const [tree, setTree] = useState(first);
  useEffect(() => {
    log.refresh = () => startTransition(() => setTree(readPage()));
  }, []);
  return use(tree);
}
async function openLog() {
  const first = readPage();
  await act(async () => {
    render(
      <Suspense>
        <Route first={first} />
      </Suspense>,
    );
    await first;
  });
}
const retry = () => screen.queryByRole("button", { name: FRAME_COPY.retry });
const pressRetry = async () => {
  if (!retry()) throw new Error("retry did not read again: there is no button to press");
  await act(async () => fireEvent.click(retry()!));
};
const logError = () => document.querySelector('[data-slot="page-state"][data-kind="error"]');

describe("the log that could not be read (AC-10)", () => {
  it("«Thử lại» reads the log again and shows it", async () => {
    log.reads = [fails, works];
    await openLog();
    expect(logError()).not.toBeNull();
    await pressRetry();
    expect(log.count, "retry did not read again").toBe(2);
    expect(logError()).toBeNull();
  });

  it("fails twice: the same words, and the button works once more", async () => {
    log.reads = [fails, fails, works];
    await openLog();
    await pressRetry();
    expect(log.count, "retry did not read again").toBe(2);
    expect(logError()).not.toBeNull();
    await pressRetry();
    expect(log.count, "retry did not read again").toBe(3);
    expect(logError()).toBeNull();
  });

  it("is busy while it reads, and a second press then reads nothing more", async () => {
    let let_go = () => {};
    log.reads = [
      fails,
      () => new Promise((done) => (let_go = () => done({ entries: [], next: null }))),
    ];
    await openLog();
    await pressRetry();
    expect(retry()!.getAttribute("aria-busy")).toBe("true");
    // Off, and still the place the keyboard stands on: a button truly disabled would drop it.
    expect(retry()!.getAttribute("aria-disabled")).toBe("true");
    expect(retry()!.hasAttribute("disabled"), "the keyboard is dropped while it reads").toBe(false);
    await act(async () => fireEvent.click(retry()!));
    expect(log.count).toBe(2);
    await act(async () => let_go());
    await waitFor(() => expect(logError()).toBeNull());
  });
});

// ── Members and Fees waiting ──────────────────────────────────────────────────────────────────────────────────────
const LABELS: MembersLabels = {
  screen: label("Settings"),
  title: label("Member"),
  company: "[Sàn thử]",
  invite: label("Invite"),
  sendInvite: label("SendInvite"),
  changeRoles: label("ChangeRoles"),
  companyAdmin: label("CompanyAdmin"),
  roles: {
    ListAgent: label("ListAgent"),
    BuyerAgent: label("BuyerAgent"),
    TeamLead: label("TeamLead"),
    CompanyAdmin: label("CompanyAdmin"),
  },
};
const membersScreen = () => (
  <SessionRoles roles={["CompanyAdmin"]}>
    <MembersScreen labels={LABELS} />
  </SessionRoles>
);
const feeScreen = (role: Role = "CompanyAdmin") => (
  <SessionRoles roles={[role]}>
    <FeePart screenTitle={label("Settings")} />
  </SessionRoles>
);

/** The waiting frame, which shows only after a second. */
function waitingFrame(title: string) {
  const late = document.querySelector(".onehub-reveal-after-1s");
  const list = late?.querySelector(`[role="list"][aria-busy="true"][aria-label="${title}"]`);
  if (!list) throw new Error(`waits without the frame of «${title}»`);
  expect(list.querySelectorAll('[data-part="waiting"]')).toHaveLength(4);
  expect(late?.getAttribute("aria-hidden"), "grey rows read aloud").toBe("true");
  return late as HTMLElement;
}

describe("waiting for the rows (AC-10)", () => {
  beforeEach(() => vi.stubGlobal("fetch", () => new Promise(() => {})));

  it("Members wait in their own frame", () => {
    render(membersScreen());
    expect(within(waitingFrame(label("Member"))).getByText(label("Member"))).toBeTruthy();
  });

  it("Fees wait in their own frame, under the sentence that opens the screen", () => {
    render(feeScreen());
    const frame = waitingFrame(label("FeeSchedule"));
    const lead = screen.getByText(FEE_COPY.why);
    expect(lead.closest(".onehub-reveal-after-1s"), "the lead sentence waits too").toBeNull();
    expect(lead.compareDocumentPosition(frame) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
});

// ── The menu of a fee ─────────────────────────────────────────────────────────────────────────────────────────────
const AT = "2026-11-14T03:00:00.000Z";
const CHANGED = { kind: "changed" as const, by: "[Tên]", at: AT };
const FEES: FeeItemView[] = [
  {
    code: "pit",
    kind: "Law",
    name: "Thuế",
    rateBasisPoints: 200,
    included: true,
    defaults: null,
    source: CHANGED,
  },
  {
    code: "registration",
    kind: "Law",
    name: "Lệ phí",
    rateBasisPoints: 50,
    included: true,
    defaults: null,
    source: CHANGED,
  },
  {
    code: "brokerage",
    kind: "Own",
    name: "Phí thử",
    rateBasisPoints: 200,
    included: true,
    defaults: { name: "Phí môi giới", rateBasisPoints: 100, included: true },
    source: CHANGED,
  },
  {
    code: "untouched",
    kind: "Own",
    name: "Phí gốc",
    rateBasisPoints: 100,
    included: true,
    defaults: { name: "Phí gốc", rateBasisPoints: 100, included: true },
    source: { kind: "default" },
  },
  {
    code: "added",
    kind: "Own",
    name: "Phí hồ sơ",
    rateBasisPoints: 30,
    included: true,
    defaults: null,
    source: { kind: "added", by: "[Tên]", at: AT },
  },
];
const [RENAME, RESET, REMOVE] = [
  label("RenameFeeItem"),
  label("ResetFeeItem"),
  label("RemoveFeeItem"),
];
const OFFERED: Record<string, string[]> = {
  pit: [],
  registration: [],
  brokerage: [RENAME, RESET, REMOVE],
  untouched: [RENAME, REMOVE],
  added: [RENAME, REMOVE],
};

const feeRow = (code: string) => document.querySelector<HTMLElement>(`[data-fee="${code}"]`)!;
const feeMenu = (code: string) =>
  feeRow(code).querySelector<HTMLElement>('[data-slot="row-actions"]');
const calls: string[] = [];
async function openFees(role: Role = "CompanyAdmin") {
  calls.length = 0;
  vi.stubGlobal("fetch", async (_url: string, init?: RequestInit) => {
    calls.push(init?.method ?? "GET");
    return new Response(JSON.stringify({ items: FEES } satisfies FeeScheduleView), {
      status: 200,
    });
  });
  render(feeScreen(role));
  await waitFor(() => expect(document.querySelector('[data-state="ready"]')).not.toBeNull());
}
async function openMenu(code: string) {
  await act(async () => fireEvent.click(feeMenu(code)!));
  return screen.findAllByRole("menuitem");
}
const pick = async (code: string, name: string) => {
  const items = await openMenu(code);
  await act(async () => fireEvent.click(items.find((i) => i.textContent === name)!));
};

describe("the menu of a fee (AC-10)", () => {
  it("is the shared «…» and offers each fee what it offered before, removing last in red", async () => {
    const said = vi.spyOn(console, "error");
    await openFees();
    for (const [code, wanted] of Object.entries(OFFERED)) {
      const button = feeMenu(code);
      if (wanted.length === 0) {
        expect(button, `a menu on ${code}`).toBeNull();
        continue;
      }
      if (!button) throw new Error(`fee menu lost ${wanted.join(", ")}: ${code}`);
      const name = FEES.find((f) => f.code === code)!.name;
      expect(button.getAttribute("aria-label")).toBe(FEE_COPY.more(name));
      expect(button.getAttribute("title")).toBe(FEE_COPY.more(name));
      expect(button.closest('[data-slot="touch-target"]'), "a finger's target").not.toBeNull();
      const items = await openMenu(code);
      const names = items.map((i) => i.textContent);
      for (const want of wanted) expect(names, `fee menu lost ${want}`).toContain(want);
      expect(names).toEqual(wanted);
      expect(items.map((i) => i.getAttribute("data-variant") === "destructive")).toEqual(
        wanted.map((w) => w === REMOVE),
      );
      await act(async () => fireEvent.keyDown(items[0]!, { key: "Escape" }));
      await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
    }
    // The three things fall under one row of the permission table: each still has a key of its own.
    expect(said.mock.calls.filter((c) => String(c[0]).includes("same key"))).toEqual([]);
    said.mockRestore();
  });

  it("without the right to change fees there is no menu at all", async () => {
    await openFees();
    expect(document.querySelectorAll('[data-slot="row-actions"]').length).toBe(3);
    cleanup();
    await openFees("ListAgent");
    expect(document.querySelectorAll('[data-slot="row-actions"]').length).toBe(0);
  });

  it("rename opens the name; reset puts the default back", async () => {
    await openFees();
    await pick("added", RENAME);
    expect(feeRow("added").querySelector('[data-slot="fee-name"]')).not.toBeNull();
    await pick("brokerage", RENAME);
    const included = () => feeRow("brokerage").querySelector('[data-slot="fee-include"]')!;
    await act(async () => fireEvent.click(included()));
    expect(included().getAttribute("aria-checked")).toBe("false");
    await pick("brokerage", RESET);
    expect(feeRow("brokerage").querySelector('[data-slot="fee-name"]'), "still naming").toBeNull();
    expect(included().getAttribute("aria-checked")).toBe("true");
    expect(feeRow("brokerage").textContent).toContain("Phí môi giới");
    expect(
      feeRow("brokerage").querySelector<HTMLInputElement>('[data-slot="fee-rate"]')!.value,
    ).toBe("1");
  });

  it("remove leaves the list at once, without a question, and only «Lưu» writes it", async () => {
    await openFees();
    await pick("untouched", REMOVE);
    expect(screen.queryByRole("alertdialog")).toBeNull();
    expect(screen.queryByRole("dialog")).toBeNull();
    await waitFor(() => expect(feeRow("untouched")).toBeNull());
    await waitFor(() => expect(document.activeElement).toBe(feeMenu("added")));
    expect(calls).toEqual(["GET"]);
    await act(async () =>
      fireEvent.click(document.querySelector<HTMLElement>('[data-slot="fee-save"]')!),
    );
    expect(calls).toEqual(["GET", "PUT"]);
  });
});

describe("what the server refused (AC-10)", () => {
  it("goes with the fee it was about once a fee is removed, never onto the next one", async () => {
    await openFees();
    await pick("added", RENAME);
    const name = () => feeRow("added").querySelector<HTMLInputElement>('[data-slot="fee-name"]')!;
    await act(async () => fireEvent.change(name(), { target: { value: "Phí khác" } }));
    // The third fee is the one refused; the one after it takes its place in the list when it is removed.
    vi.stubGlobal("fetch", async () =>
      Response.json({ problems: [{ index: 2, problem: "name-duplicate" }] }, { status: 400 }),
    );
    await act(async () =>
      fireEvent.click(document.querySelector<HTMLElement>('[data-slot="fee-save"]')!),
    );
    const notes = () => [...document.querySelectorAll('[id^="fee-note-"]')].length;
    await waitFor(() => expect(notes()).toBe(1));
    await pick("brokerage", REMOVE);
    await waitFor(() => expect(feeRow("brokerage")).toBeNull());
    expect(notes(), "the refusal moved to another fee").toBe(0);
  });
});

// ── The role dialog ───────────────────────────────────────────────────────────────────────────────────────────────
describe("the role dialog (AC-10)", () => {
  it("says whose roles it changes, as the lock and remove dialogs do", async () => {
    vi.stubGlobal(
      "fetch",
      async () =>
        new Response(
          JSON.stringify({
            members: [
              {
                userId: "u1",
                name: "[Tên] Một",
                email: "mot@example.test",
                roles: ["ListAgent"],
                invitedByName: null,
                invitedAt: null,
                locked: false,
              },
            ],
          }),
          { status: 200 },
        ),
    );
    render(membersScreen());
    const more = await waitFor(() => {
      const at = document.querySelector<HTMLElement>('[data-slot="row-actions"]');
      if (!at) throw new Error("no «…» yet");
      return at;
    });
    await act(async () => fireEvent.click(more));
    await act(async () =>
      fireEvent.click(screen.getByRole("menuitem", { name: label("ChangeRoles") })),
    );
    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByRole("heading").textContent).toBe(
      `${label("ChangeRoles")} · [Tên] Một`,
    );
  });
});
