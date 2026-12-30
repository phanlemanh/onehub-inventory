// @vitest-environment jsdom
// Row 3d (_acceptance/sua-nhanh-tren-dien-thoai): the unit record's quick edit on a phone, on the component. The record
// slot's hook turns the summary's price and status into buttons for a person who may edit, and opens a bottom sheet that
// edits them by row 4's rules, words, save door and undo. The group names are the filters of rang/chay.sh (E2, E3, E4,
// E6, E7); the browser checks at five widths are tests/e2e/sua-nhanh-tren-dien-thoai.spec.ts.
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useMemo, useReducer, type ReactNode } from "react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import type { WriteOutcome } from "../src/components/candidate/use-change";
import { FRAME_COPY } from "../src/components/templates/frame-copy";
import type { DbClient } from "../src/modules/identity/server";
import { ACTIONS, can, type Listing, type ListingStandardStatus } from "../src/generated/ontology";
import { formatMoney, statusLabel } from "../src/lib/format";
import { label } from "../src/modules/company-config";
import { ROLES } from "../src/modules/identity";
import { SessionRoles } from "../src/modules/identity/ui";
import {
  nextStatuses,
  priceAsksAgain,
  PRICE_SWING_ASK,
  statusLocked,
  WITHDRAWN_REASONS,
} from "../src/modules/listings";
import type { ListingChange } from "../src/modules/listings/save-door";
import { createListingsHandlers } from "../src/modules/listings/server";
import { DetailsEditProvider, type DetailsEditApi } from "../src/modules/listings/ui";
import {
  CELL_EDIT_COPY as COPY,
  cellEditLabels,
  exactNumber,
  word,
} from "../src/modules/listings/ui/cell-edit-copy";
import { httpSaveDoor } from "../src/modules/listings/ui/http-save-door";
import { useListingPrice, useListingStatus } from "../src/modules/listings/ui/listing-details-edit";
import { useQuickEdit } from "../src/modules/listings/ui/record-parts/quick-edit";
import type { RecordPartProps } from "../src/modules/listings/ui/record-parts/types";
import { RECORD_COPY } from "../src/modules/listings/ui/record-copy";

vi.mock("server-only", () => ({}));
const toastMock = vi.hoisted(() => vi.fn());
const toastErrorMock = vi.hoisted(() => vi.fn());
vi.mock("sonner", () => ({
  toast: Object.assign(toastMock, { error: toastErrorMock, success: vi.fn() }),
}));

/** Whether the test's screen is a phone (below 768 px): usePhoneLayout reads it through matchMedia. */
let phone = true;
beforeAll(() => {
  Element.prototype.getAnimations ??= () => [];
  Element.prototype.scrollIntoView ??= () => {};
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
  window.matchMedia = ((query: string) => ({
    matches: phone,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    onchange: null,
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
});
beforeEach(() => {
  phone = true;
});
afterEach(() => {
  cleanup();
  toastMock.mockReset();
  toastErrorMock.mockReset();
});

const ID = "22222222-2222-4222-8222-222222222222";
const UNIT = "1101";
const LABELS = cellEditLabels((concept, transaction) => label(concept, { transaction }));
type Tx = "sale" | "lease";

function props(
  over: {
    status?: ListingStandardStatus;
    price?: number | null;
    tx?: Tx;
    newest?: boolean;
    keeper?: RecordPartProps["keeper"];
  } = {},
): RecordPartProps {
  return {
    view: {},
    data: { unit: { unitNumber: UNIT }, listings: [] },
    listing: {
      id: ID,
      standardStatus: over.status ?? "Active",
      listPrice: over.price === undefined ? 3_200_000_000 : over.price,
      transaction: over.tx ?? "sale",
    },
    isNewest: over.newest ?? true,
    open: true,
    ...(over.keeper === undefined ? {} : { keeper: over.keeper }),
  } as unknown as RecordPartProps;
}

/** The grid's write as the record borrows it, answering the outcomes given in turn (then «saved»). */
function fakeApi(outcomes: WriteOutcome[] = []) {
  const writes: ListingChange[] = [];
  const api = {
    write: vi.fn(async (_id: string, change: ListingChange) => {
      writes.push(change);
      return outcomes.shift() ?? "saved";
    }),
    saved: () => undefined,
    changed: vi.fn(),
    tick: 0,
    editLabels: LABELS,
  } as DetailsEditApi;
  return { api, writes };
}

function Harness({ p }: { p: RecordPartProps }): ReactNode {
  const quick = useQuickEdit(p);
  return (
    <div>
      <span data-slot="record-status">{quick.status(<span>STATUS</span>)}</span>
      <span data-slot="record-price">{quick.price(<span>PRICE</span>)}</span>
      {quick.layer}
    </div>
  );
}

function mount(p: RecordPartProps, api: DetailsEditApi | null, role = "ListAgent") {
  return render(
    <SessionRoles roles={[role as "ListAgent"]}>
      <DetailsEditProvider api={api}>
        <Harness p={p} />
      </DetailsEditProvider>
    </SessionRoles>,
  );
}

/**
 * The record as listing-record-full.tsx builds it: the listing's price and status read back through the grid's
 * `saved`, and `changed` re-renders it, as the record's detailsTick does.
 */
function SavedRecord({ door }: { door: DetailsEditApi }): ReactNode {
  const [tick, bump] = useReducer((n: number) => n + 1, 0);
  const api = useMemo<DetailsEditApi>(
    () => ({ ...door, changed: () => bump(), tick }),
    [door, tick],
  );
  return (
    <SessionRoles roles={["ListAgent"]}>
      <DetailsEditProvider api={api}>
        <Picked />
      </DetailsEditProvider>
    </SessionRoles>
  );
}

function Picked(): ReactNode {
  const base = props();
  const listPrice = useListingPrice(ID, base.listing.listPrice);
  const standardStatus = useListingStatus(ID, base.listing.standardStatus);
  return <Harness p={{ ...base, listing: { ...base.listing, listPrice, standardStatus } }} />;
}

const mountSaved = (door: DetailsEditApi) => render(<SavedRecord door={door} />);

const priceButton = () => screen.queryByRole("button", { name: /^Đổi giá/ });
const statusButton = () => screen.queryByRole("button", { name: /^Đổi trạng thái/ });
const slot = (name: string) => document.querySelector<HTMLElement>(`[data-slot="${name}"]`);
const priceInput = () => slot("quick-edit-price-input") as HTMLInputElement;
/** The words each step of the status sheet reads, in order. */
const optionWords = () =>
  [...document.querySelectorAll<HTMLElement>("[data-status-option]")].map((b) => b.textContent);

const options = () =>
  [...document.querySelectorAll<HTMLElement>("[data-status-option]")].map(
    (b) => b.dataset["statusOption"],
  );

async function click(el: Element | null) {
  expect(el, "the element to press").not.toBeNull();
  await act(async () => {
    fireEvent.click(el!);
  });
}
async function type(text: string) {
  await act(async () => {
    fireEvent.change(priceInput(), { target: { value: text } });
  });
}
const flush = () => act(async () => {});

/** What the toast and the error name, as the grid says it (row 4): «Giá bán căn 1101: 3,3 tỷ». */
const whatPrice = (value: number, tx: Tx = "sale") =>
  `${word(LABELS, "ListPrice", tx)} ${word(LABELS, "Unit", tx).toLocaleLowerCase("vi")} ${UNIT}: ${formatMoney(value)}`;
const whatStatus = (to: ListingStandardStatus, tx: Tx = "sale") =>
  `${word(LABELS, "StandardStatus", tx)} ${word(LABELS, "Unit", tx).toLocaleLowerCase("vi")} ${UNIT}: ${statusLabel(to, tx)}`;

describe("price asks again", () => {
  // Pairs on both sides of row 4's threshold, written before the run. The threshold comes from the rule itself, never
  // as a number here; the expected answer of each pair is the rule's, so the sheet is measured against row 4.
  const SALE = 1_000_000_000;
  const LEASE = 20_000_000;
  const up = (old: number) => Math.round(old * (1 + PRICE_SWING_ASK));
  const down = (old: number) => Math.round(old * (1 - PRICE_SWING_ASK));
  const PAIRS: readonly { name: string; tx: Tx; old: number; next: number }[] = [
    { name: "up to the threshold", tx: "sale", old: SALE, next: up(SALE) },
    { name: "threshold + 1 đồng", tx: "sale", old: SALE, next: up(SALE) + 1 },
    { name: "down to the threshold", tx: "sale", old: SALE, next: down(SALE) },
    { name: "down past the threshold", tx: "sale", old: SALE, next: down(SALE) - 1 },
    { name: "a rent up to the threshold", tx: "lease", old: LEASE, next: up(LEASE) },
    { name: "a rent past the threshold", tx: "lease", old: LEASE, next: up(LEASE) + 1 },
  ];

  it("AC-2 · each written pair asks again exactly when row 4's rule does", async () => {
    let ran = 0;
    const asked = { yes: 0, no: 0 };
    for (const pair of PAIRS) {
      const { api } = fakeApi(["saved"]);
      mount(props({ price: pair.old, tx: pair.tx }), api);
      await click(priceButton());
      await type(exactNumber(pair.next));
      await click(slot("quick-edit-save"));
      await flush();
      const sheetAsked = slot("quick-edit-ask") !== null;
      const rule = priceAsksAgain(pair.old, pair.next);
      expect(
        sheetAsked,
        `pair ${pair.old}→${pair.next} (${pair.name}): sheet asked ${sheetAsked}, row 4 rule says ${rule}`,
      ).toBe(rule);
      asked[rule ? "yes" : "no"] += 1;
      ran += 1;
      cleanup();
    }
    expect(ran, "every written pair ran").toBe(PAIRS.length);
    expect(asked.yes, "pairs on the asking side").toBeGreaterThan(0);
    expect(asked.no, "pairs on the quiet side").toBeGreaterThan(0);
  });

  it("AC-1 · the sheet opens with the price to the đồng and reads the typed price back", async () => {
    const { api, writes } = fakeApi();
    mount(props(), api);
    await click(priceButton());
    expect(slot("quick-edit-price")).not.toBeNull();
    expect(priceInput().value).toBe(exactNumber(3_200_000_000));
    expect(document.activeElement).toBe(priceInput());
    await type("3,3 tỷ");
    expect(slot("quick-edit-price-read")?.textContent).toBe(COPY.readAs(3_300_000_000));
    await click(slot("quick-edit-save"));
    await flush();
    expect(writes).toEqual([{ field: "listPrice", listPrice: 3_300_000_000 }]);
    expect(slot("quick-edit-price")).toBeNull();
    expect(toastMock).toHaveBeenCalledWith(COPY.done(whatPrice(3_300_000_000), true), {
      action: expect.objectContaining({ label: FRAME_COPY.undo }),
    });
    expect(api.changed).toHaveBeenCalled();
  });

  it("AC-2 · a change over row 4's swing asks old → new first; «Thôi» keeps the typed words", async () => {
    const { api, writes } = fakeApi();
    mount(props(), api);
    await click(priceButton());
    await type("5 tỷ");
    await click(slot("quick-edit-save"));
    expect(writes, "no write before the person answers").toEqual([]);
    expect(slot("quick-edit-ask")?.textContent).toContain(
      COPY.askFromTo(3_200_000_000, 5_000_000_000),
    );
    await click(slot("quick-edit-ask-cancel"));
    expect(priceInput().value).toBe("5 tỷ");
    expect(writes).toEqual([]);
    await click(slot("quick-edit-save"));
    await click(slot("quick-edit-ask-confirm"));
    await flush();
    expect(writes).toEqual([{ field: "listPrice", listPrice: 5_000_000_000 }]);
  });

  it("AC-2 · words that are no price say row 4's sentence and send nothing", async () => {
    const { api, writes } = fakeApi();
    mount(props(), api);
    await click(priceButton());
    await type("abc");
    expect(slot("quick-edit-price-read")?.textContent).toBe(COPY.notUnderstood("abc"));
    await click(slot("quick-edit-save"));
    expect(writes).toEqual([]);
    expect(slot("quick-edit-ask")).toBeNull();
  });

  it("AC-2 · an unchanged price closes the sheet without a write", async () => {
    const { api, writes } = fakeApi();
    mount(props(), api);
    await click(priceButton());
    await click(slot("quick-edit-save"));
    expect(writes).toEqual([]);
    expect(slot("quick-edit-price")).toBeNull();
  });

  it("AC-5 · a sold listing's price sheet says row 4's lock and holds no input and no save", async () => {
    const { api, writes } = fakeApi();
    mount(props({ status: "Closed" }), api);
    await click(priceButton());
    expect(slot("quick-edit-locked")?.textContent).toBe(
      COPY.lockedClosed(statusLabel("Closed", "sale")),
    );
    expect(slot("quick-edit-price-input")).toBeNull();
    expect(slot("quick-edit-save")).toBeNull();
    expect(writes).toEqual([]);
  });
});

const STATUSES: readonly ListingStandardStatus[] = [
  "Incomplete",
  "Active",
  "Pending",
  "Hold",
  "Closed",
  "Withdrawn",
];

describe("status steps", () => {
  for (const from of STATUSES)
    for (const role of ["ListAgent", "BuyerAgent"] as const)
      for (const tx of ["sale", "lease"] as const)
        it(`AC-3 · ${from} × ${role} × ${tx}: the sheet lists row 4's next steps, Active only with activateListing`, async () => {
          const { api } = fakeApi();
          mount(props({ status: from, tx }), api, role);
          await click(statusButton());
          if (statusLocked(from)) {
            expect(slot("quick-edit-locked")?.textContent).toBe(
              COPY.lockedFinal(statusLabel(from, tx)),
            );
            expect(options()).toEqual([]);
            return;
          }
          const expected = nextStatuses(from).filter((s) => role === "ListAgent" || s !== "Active");
          expect(options()).toEqual(expected);
          expect(optionWords(), `${from} × ${tx}: the steps read in ${tx}'s words`).toEqual(
            expected.map((s) => statusLabel(s, tx)),
          );
          expect(options()).not.toContain(from);
        });

  // activateListing is own for ListAgent and company for TeamLead (ontology/actions.yaml): «Đang bán» follows who keeps
  // the unit, as the grid's status cell does. Written before the run: role × keeper → whether Active is offered.
  const KEPT = [
    ["ListAgent", { kind: "viewer" }, true],
    ["ListAgent", null, true],
    ["ListAgent", { kind: "other", name: "[Tên] 01" }, false],
    ["TeamLead", { kind: "other", name: "[Tên] 01" }, true],
    ["BuyerAgent", { kind: "viewer" }, false],
  ] as const;
  for (const [role, keeper, offered] of KEPT)
    it(`AC-3 · ${role}, unit kept by ${keeper?.kind ?? "nobody"}: «Đang bán» ${offered ? "offered" : "not offered"}`, async () => {
      mount(props({ status: "Hold", keeper }), fakeApi().api, role);
      await click(statusButton());
      expect(
        options().includes("Active"),
        `role ${role} on a unit kept by ${keeper?.kind ?? "nobody"}: Active ${options().includes("Active")}, own scope says ${offered}`,
      ).toBe(offered);
    });

  it("AC-3 · the sale/lease axis is not idle: a step row 4 names per side reads differently on each", () => {
    const named = STATUSES.filter((s) => statusLabel(s, "sale") !== statusLabel(s, "lease"));
    expect(named.length, "steps whose words differ between a sale and a lease").toBeGreaterThan(0);
  });

  it("AC-3 · a step that needs nothing saves at once, with «Hoàn tác»", async () => {
    const { api, writes } = fakeApi();
    mount(props({ status: "Active" }), api);
    await click(statusButton());
    await click(document.querySelector('[data-status-option="Hold"]'));
    await flush();
    expect(writes).toEqual([{ field: "standardStatus", standardStatus: "Hold" }]);
    expect(slot("quick-edit-status")).toBeNull();
    expect(toastMock).toHaveBeenCalledWith(expect.stringContaining(statusLabel("Hold", "sale")), {
      action: expect.objectContaining({ label: FRAME_COPY.undo }),
    });
  });
});

/** The real PATCH handler of /api/v1/listings/[id] over a fake database holding one Active listing (row 3g's harness). */
/**
 * The real PATCH handler behind the real save door. `elsewhere` is what a second session saved first: the server's row
 * then has a later version than the one this session edited, and the handler answers 409 with the row as it is now.
 */
function realDoor(elsewhere: Record<string, unknown> = {}) {
  const answers: number[] = [];
  const bodies: Record<string, unknown>[] = [];
  const stored: unknown[][] = [];
  const client: DbClient = {
    query: async (text, values?: unknown[]) =>
      /^\s*select/.test(text) || !(stored.push(values ?? []) > 0)
        ? {
            rows: [
              {
                id: ID,
                company_id: "c",
                standard_status: "Active",
                list_price: "3200000000",
                close_price: null,
                close_date: null,
                withdrawn_reason: null,
                fee_inclusion: "Included",
                furnished: null,
                occupant_type: null,
                legal_status: null,
                financing: null,
                custom_fields: {},
                list_agent_user_id: "me",
                list_agent_full_name: "[Tên] 01",
                original_entry_timestamp: new Date("2026-11-01T00:00:00.000Z"),
                last_confirmed_at: null,
                version: 1,
                upi: "u",
                ...elsewhere,
              },
            ],
            rowCount: 1,
          }
        : { rows: [], rowCount: 1 },
    release: () => {},
  };
  const h = createListingsHandlers({
    door: async () => ({
      pool: { connect: async () => client },
      ctx: { userId: "me", companyId: "c" },
      scope: "company",
    }),
    withCompany: async (_pool, _ctx, fn) => fn(client),
    now: () => new Date("2026-12-08T03:00:00.000Z"),
  });
  const door = httpSaveDoor({
    online: () => true,
    fetch: async (url, init) => {
      const res = await h.change(
        new Request(`http://x${String(url)}`, {
          method: "PATCH",
          headers: { "content-type": "application/json" },
          body: String(init?.body),
        }),
        ID,
        { customCheck: async () => () => ({ ok: true }) },
      );
      answers.push(res.status);
      bodies.push(JSON.parse(String(init?.body)) as Record<string, unknown>);
      return res;
    },
  });
  const { api, writes } = fakeApi();
  // As the grid's write keeps it (use-listing-cell-edit.tsx): a conflict holds the listing as the server keeps it now.
  const saved = new Map<string, Listing>();
  api.saved = (id) => saved.get(id);
  api.write = vi.fn(async (id: string, change: ListingChange, at: string) => {
    writes.push(change);
    const outcome = await door.save({ id, version: 1, change, at });
    if (outcome.kind === "conflict" && outcome.current) saved.set(id, outcome.current);
    return outcome.kind === "saved" ? "saved" : outcome.kind === "invalid" ? "fault" : outcome.kind;
  });
  return { api, writes, answers, bodies, stored };
}

describe("status needs", () => {
  it("AC-4 · Đã bán opens row 4's dialog; missing price says `missing`; filled, one write the real PATCH takes", async () => {
    const { api, writes, answers, bodies, stored } = realDoor();
    mount(props({ status: "Active" }), api);
    await click(statusButton());
    await click(document.querySelector('[data-status-option="Closed"]'));
    expect(slot("quick-edit-status"), "the sheet closes for the dialog").toBeNull();
    const dialog = slot("status-dialog");
    expect(dialog).not.toBeNull();
    const [closePrice] = [...dialog!.querySelectorAll<HTMLInputElement>("input")];
    const closeDate = dialog!.querySelector<HTMLInputElement>('input[type="date"]');
    expect(closeDate, "row 4's dialog asks the close date").not.toBeNull();
    await act(async () => {
      fireEvent.change(closePrice!, { target: { value: "" } });
    });
    await click(dialog!.querySelector('button[type="submit"]'));
    expect(slot("status-dialog")?.textContent).toContain(
      COPY.missing([word(LABELS, "ClosePrice", "sale").toLocaleLowerCase("vi")]),
    );
    expect(writes).toEqual([]);
    await act(async () => {
      fireEvent.change(closePrice!, { target: { value: "3,1 tỷ" } });
      fireEvent.change(closeDate!, { target: { value: "2026-11-30" } });
    });
    await click(slot("status-dialog")!.querySelector('button[type="submit"]'));
    await flush();
    expect(writes).toHaveLength(1);
    expect(writes[0]).toMatchObject({
      field: "standardStatus",
      standardStatus: "Closed",
      closePrice: 3_100_000_000,
    });
    expect((writes[0] as { closeDate?: string }).closeDate, "the date typed, not today").toBe(
      "2026-11-30",
    );
    expect(answers, "the real handler took the body").toEqual([200]);
    expect(bodies[0]?.["change"], "the PATCH carries what was typed").toMatchObject({
      standardStatus: "Closed",
      closePrice: 3_100_000_000,
      closeDate: "2026-11-30",
    });
    const written = JSON.stringify(stored);
    expect(written, "the handler hands the database the typed price").toContain("3100000000");
    expect(written, "the handler hands the database the typed date").toContain("2026-11-30");
  });

  it("AC-4 · Ngừng hẳn asks a reason from row 4's list; with one, one write the real PATCH takes", async () => {
    const { api, writes, answers, bodies, stored } = realDoor();
    mount(props({ status: "Active" }), api);
    await click(statusButton());
    await click(document.querySelector('[data-status-option="Withdrawn"]'));
    const dialog = slot("status-dialog")!;
    await click(dialog.querySelector('button[type="submit"]'));
    expect(writes).toEqual([]);
    const radios = [...dialog.querySelectorAll<HTMLElement>('[role="radio"]')];
    const offered = radios.map((r) =>
      WITHDRAWN_REASONS.find((w) => COPY.reason(LABELS, w, "sale") === r.textContent),
    );
    expect(offered, "every choice is a reason of row 4's list").not.toContain(undefined);
    expect([...offered].sort(), "and the list is row 4's, whole").toEqual(
      [...WITHDRAWN_REASONS].sort(),
    );
    const pick = radios.length - 1;
    await click(radios[pick]!);
    await click(slot("status-dialog")!.querySelector('button[type="submit"]'));
    await flush();
    expect(writes).toHaveLength(1);
    expect(writes[0]).toMatchObject({ field: "standardStatus", standardStatus: "Withdrawn" });
    expect((writes[0] as { withdrawnReason?: string }).withdrawnReason, "the reason picked").toBe(
      offered[pick],
    );
    expect(answers).toEqual([200]);
    expect(bodies[0]?.["change"], "the PATCH carries the reason picked").toMatchObject({
      standardStatus: "Withdrawn",
      withdrawnReason: offered[pick],
    });
    expect(JSON.stringify(stored), "the handler hands the database the reason picked").toContain(
      String(offered[pick]),
    );
  });
});

const SOURCE = readFileSync(
  join(__dirname, "../src/modules/listings/ui/record-parts/quick-edit.tsx"),
  "utf8",
);
const DOOR = readFileSync(join(__dirname, "../src/components/candidate/use-change.tsx"), "utf8");

/** The pinned messages of E6: what the slot must never hold, since row 4's files hold it. */
const OWN = {
  threshold: "quick-edit.tsx carries a price threshold",
  steps: "quick-edit.tsx carries a table of status steps",
  words: (s: string) => `quick-edit.tsx carries its own sentence «${s}»`,
};
const STATUS_NAMES = ["Incomplete", "Active", "Pending", "Hold", "Closed", "Withdrawn"];

/** The first rule of row 4 a copy of the slot holds itself, or null. Comments are not code. */
function ownRule(source: string): string | null {
  const code = source.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/.*$/gm, "$1");
  if (/\b0?\.2\b|\b20\s*%/.test(code)) return OWN.threshold;
  for (const array of code.match(/\[[^[\]]*\]/g) ?? []) {
    const named = STATUS_NAMES.filter((s) => array.includes(`"${s}"`));
    if (named.length >= 2) return OWN.steps;
  }
  for (const literal of code.match(/"[^"\n]*"|`[^`]*`|'[^'\n]*'/g) ?? []) {
    const text = literal.slice(1, -1);
    if (/[À-ỹĐđ]/.test(text) && text.length > 3) return OWN.words(text);
  }
  return null;
}

/** The save door's outcomes that do not save, read from its type (use-change.tsx), not listed here. */
const FAILURES = (DOOR.match(/export type WriteOutcome = ([^;]+);/)?.[1] ?? "")
  .split("|")
  .map((s) => s.trim().replace(/"/g, ""))
  .filter((s) => s !== "saved") as Exclude<WriteOutcome, "saved">[];

const failedSentence = (what: string, why: Exclude<WriteOutcome, "saved">) =>
  why === "refused" ? FRAME_COPY.refusedAction : COPY.saveFailed(what.toLocaleLowerCase("vi"), why);

describe("row 4 rules", () => {
  it("AC-6 · the slot's code holds no threshold, no table of steps and no sentence of its own", () => {
    expect(ownRule(SOURCE)).toBeNull();
    expect(SOURCE).toMatch(/from "\.\.\/\.\.\/edit-rules"/);
    expect(SOURCE).toMatch(/from "\.\.\/cell-edit-copy"/);
  });

  it("AC-6 · break: a copy with a threshold, a step table or a sentence of its own is named", () => {
    expect(ownRule(`${SOURCE}\nconst SWING = 0.2;`)).toBe(OWN.threshold);
    expect(ownRule(`${SOURCE}\nconst NEXT = ["Active", "Pending"];`)).toBe(OWN.steps);
    expect(ownRule(`${SOURCE}\nconst SAY = "Đã đổi giá";`)).toBe(OWN.words("Đã đổi giá"));
  });

  it("AC-6 · the door has exactly five outcomes that do not save", () => {
    expect(FAILURES).toEqual(["refused", "offline", "conflict", "expired", "fault"]);
  });

  for (const why of FAILURES) {
    it(`AC-6 · price: a save that answers «${why}» keeps the sheet and the typed price and says row 4's sentence`, async () => {
      const { api, writes } = fakeApi([why]);
      mount(props(), api);
      await click(priceButton());
      await type("3,3 tỷ");
      await click(slot("quick-edit-save"));
      await flush();
      expect(writes).toHaveLength(1);
      expect(priceInput().value).toBe("3,3 tỷ");
      expect(slot("quick-edit-error")?.textContent).toBe(
        failedSentence(whatPrice(3_300_000_000), why),
      );
      expect(toastMock).not.toHaveBeenCalled();
    });

    it(`AC-6 · status: a save that answers «${why}» keeps the sheet and the step and says row 4's sentence`, async () => {
      const { api, writes } = fakeApi([why]);
      mount(props(), api);
      await click(statusButton());
      await click(document.querySelector('[data-status-option="Hold"]'));
      await flush();
      expect(writes).toHaveLength(1);
      expect(slot("quick-edit-status")).not.toBeNull();
      expect(
        document.querySelector('[data-status-option="Hold"]')?.getAttribute("aria-pressed"),
      ).toBe("true");
      expect(slot("quick-edit-error")?.textContent).toBe(failedSentence(whatStatus("Hold"), why));
    });

    it(`AC-6 · Đã bán through row 4's dialog: a save that answers «${why}» says row 4's sentence though the sheet is gone`, async () => {
      const { api, writes } = fakeApi([why]);
      mount(props({ status: "Active" }), api);
      await click(statusButton());
      await click(document.querySelector('[data-status-option="Closed"]'));
      const dialog = slot("status-dialog");
      const [closePrice] = [...dialog!.querySelectorAll<HTMLInputElement>("input")];
      await act(async () => {
        fireEvent.change(closePrice!, { target: { value: "3,1 tỷ" } });
      });
      await click(dialog!.querySelector('button[type="submit"]'));
      await flush();
      expect(writes).toHaveLength(1);
      expect(slot("quick-edit-status"), "the sheet stays closed").toBeNull();
      expect(toastErrorMock).toHaveBeenCalledWith(failedSentence(whatStatus("Closed"), why));
      expect(toastMock, "no «Đã đổi» for a save that failed").not.toHaveBeenCalled();
    });
  }

  // Two sessions on one listing: the second saved first, so this save is a conflict through the real PATCH handler.
  // The record reads the price and the status back from the grid's `saved` (listing-record-full.tsx `picked`), so the
  // listing the sheet is given changes under it; the person must still see the sentence and what they typed.
  describe("a second session saved first", () => {
    const ELSEWHERE = {
      price: { version: 2, list_price: "3250000000" },
      sold: {
        version: 2,
        standard_status: "Closed",
        close_price: "3150000000",
        close_date: new Date("2026-12-07T00:00:00.000Z"),
      },
      held: { version: 2, standard_status: "Pending" },
    } as const;

    for (const [name, row] of [
      ["a new price", ELSEWHERE.price],
      ["a sale", ELSEWHERE.sold],
    ] as const) {
      it(`AC-6 · price: after ${name} elsewhere, the sheet keeps the typed price and says the conflict`, async () => {
        const { api, writes, answers } = realDoor(row);
        mountSaved(api);
        await click(priceButton());
        await type("3,3 tỷ");
        await click(slot("quick-edit-save"));
        await flush();
        expect(writes, "one write went to the door").toHaveLength(1);
        expect(answers, "the real handler answered a conflict").toEqual([409]);
        expect(api.saved(ID)?.version, "the record now reads the server's row").toBe(2);
        expect(
          slot("quick-edit-error")?.textContent,
          "the conflict sentence stays in the sheet",
        ).toBe(failedSentence(whatPrice(3_300_000_000), "conflict"));
        if (name === "a new price")
          expect(priceInput().value, "the typed price stays").toBe("3,3 tỷ");
        expect(toastMock, "no «Đã đổi» for a save that failed").not.toHaveBeenCalled();
      });
    }

    it("AC-6 · status: after a move elsewhere, the sheet says the conflict and offers the steps from the status now", async () => {
      const { api, writes, answers } = realDoor(ELSEWHERE.held);
      mountSaved(api);
      await click(statusButton());
      await click(document.querySelector('[data-status-option="Hold"]'));
      await flush();
      expect(writes).toHaveLength(1);
      expect(answers).toEqual([409]);
      expect(slot("quick-edit-status"), "the sheet stays open").not.toBeNull();
      expect(
        slot("quick-edit-error")?.textContent,
        "the conflict sentence stays in the sheet",
      ).toBe(failedSentence(whatStatus("Hold"), "conflict"));
      expect(options(), "the steps are the server's status's now").toEqual([
        ...nextStatuses("Pending"),
      ]);
    });
  });

  describe("one save at a time", () => {
    /** A door that holds every write until `release` answers it, so a second press lands while the first is in flight. */
    function heldApi() {
      const { api, writes } = fakeApi();
      const pending: ((o: WriteOutcome) => void)[] = [];
      api.write = vi.fn(async (_id: string, change: ListingChange) => {
        writes.push(change);
        return new Promise<WriteOutcome>((answer) => pending.push(answer));
      });
      const release = () => act(async () => pending.splice(0).forEach((answer) => answer("saved")));
      return { api, writes, release };
    }

    it("AC-6 · price: Enter pressed again while the save is in flight sends nothing more", async () => {
      const { api, writes, release } = heldApi();
      mount(props(), api);
      await click(priceButton());
      await type("3,3 tỷ");
      for (let press = 0; press < 2; press++)
        await act(async () => {
          fireEvent.keyDown(priceInput(), { key: "Enter" });
        });
      expect(writes, "two Enters while saving, one write").toHaveLength(1);
      await release();
      expect(writes).toHaveLength(1);
      expect(toastMock).toHaveBeenCalledTimes(1);
    });

    it("AC-6 · status: a second tap while the move is in flight sends nothing more", async () => {
      const { api, writes, release } = heldApi();
      mount(props(), api);
      await click(statusButton());
      await click(document.querySelector('[data-status-option="Hold"]'));
      await click(document.querySelector('[data-status-option="Pending"]'));
      expect(writes, "two taps while saving, one write").toHaveLength(1);
      await release();
      expect(writes).toHaveLength(1);
    });
  });

  describe("a write that throws", () => {
    it("AC-6 · a thrown network failure reads as the door's own failure, not as a fault", async () => {
      const { api, writes } = fakeApi();
      api.write = vi.fn(async (_id: string, change: ListingChange) => {
        writes.push(change);
        throw new TypeError("network down");
      });
      mount(props(), api);
      await click(priceButton());
      await type("3,3 tỷ");
      await click(slot("quick-edit-save"));
      await flush();
      expect(slot("quick-edit-error")?.textContent).toBe(
        failedSentence(whatPrice(3_300_000_000), "offline"),
      );
    });

    it("AC-6 · a thrown bug is said as a fault and logged, never swallowed", async () => {
      const bug = new Error("a bug in the write");
      const logged = vi.spyOn(console, "error").mockImplementation(() => {});
      try {
        const { api } = fakeApi();
        api.write = vi.fn(async () => {
          throw bug;
        });
        mount(props(), api);
        await click(priceButton());
        await type("3,3 tỷ");
        await click(slot("quick-edit-save"));
        await flush();
        expect(slot("quick-edit-error")?.textContent).toBe(
          failedSentence(whatPrice(3_300_000_000), "fault"),
        );
        expect(
          logged.mock.calls.some((call) => call.includes(bug)),
          "the thrown failure reaches the log",
        ).toBe(true);
      } finally {
        logged.mockRestore();
      }
    });
  });

  it("AC-6 · «Hoàn tác» writes the old price back through the same door and says `undone`", async () => {
    const { api, writes } = fakeApi(["saved", "saved"]);
    mount(props(), api);
    await click(priceButton());
    await type("3,3 tỷ");
    await click(slot("quick-edit-save"));
    await flush();
    const undo = (toastMock.mock.calls[0]![1] as { action: { onClick: () => void } }).action;
    await act(async () => {
      undo.onClick();
    });
    await flush();
    expect(writes[1]).toEqual({ field: "listPrice", listPrice: 3_200_000_000 });
    expect(toastMock).toHaveBeenLastCalledWith(COPY.undone(whatPrice(3_200_000_000)));
  });

  it("AC-6 · a failed undo says `undoFailed`", async () => {
    const { api, writes } = fakeApi(["saved", "offline"]);
    mount(props(), api);
    await click(priceButton());
    await type("3,3 tỷ");
    await click(slot("quick-edit-save"));
    await flush();
    const undo = (toastMock.mock.calls[0]![1] as { action: { onClick: () => void } }).action;
    await act(async () => {
      undo.onClick();
    });
    await flush();
    expect(writes[1]).toEqual({ field: "listPrice", listPrice: 3_200_000_000 });
    const { toast } = await import("sonner");
    expect(toast.error).toHaveBeenCalledWith(
      COPY.undoFailed(LABELS, UNIT, formatMoney(3_300_000_000), "offline"),
      expect.anything(),
    );
  });

  it("AC-6 · the sheet's save button is the record's «Lưu», its way out row 4's «Thôi»", async () => {
    const { api, writes } = fakeApi();
    mount(props(), api);
    await click(priceButton());
    expect(slot("quick-edit-save")?.textContent).toBe(RECORD_COPY.detailsSubmit);
    expect(slot("quick-edit-cancel")?.textContent).toBe(COPY.cancel);
    await type("3,3 tỷ");
    await click(slot("quick-edit-cancel"));
    // Row NQ-B: a typed price is asked about first (decision:leave-unsaved-asks).
    expect(slot("quick-edit-price"), "the sheet waits for the answer").not.toBeNull();
    await click(screen.getByRole("button", { name: FRAME_COPY.discard.discard }));
    expect(slot("quick-edit-price")).toBeNull();
    expect(writes).toEqual([]);
  });
});

describe("permitted roles", () => {
  // Hand-written on purpose: the slot reads the permission table, the test says what the table must give (E7).
  const TABLE = [
    ["ListAgent", true],
    ["BuyerAgent", true],
    ["TeamLead", true],
    ["CompanyAdmin", false],
  ] as const;
  for (const [role, may] of TABLE)
    it(`AC-7 · ${role}: price and status ${may ? "are buttons" : "stay read-only words"} on a phone`, async () => {
      mount(props(), fakeApi().api, role);
      expect(Boolean(priceButton())).toBe(may);
      expect(Boolean(statusButton())).toBe(may);
      if (may) {
        expect(priceButton()?.getAttribute("aria-label")).toMatch(/^Đổi giá /);
        expect(statusButton()?.getAttribute("aria-label")).toBe(
          `${COPY.changeStatus} ${statusLabel("Active", "sale")}`,
        );
        return;
      }
      expect(slot("record-price")?.textContent).toBe("PRICE");
      expect(slot("record-price")?.querySelector("button, svg")).toBeNull();
    });

  // The other half of E7: every role the ontology has, read from the repository's role list, and the answer from the
  // generated permission table — no list written here. A new role lands in this loop by itself.
  const UPDATE = ACTIONS.find((a) => a.name === "updateListing");
  it("AC-7 · the role list and the action are the ontology's", () => {
    expect(UPDATE, "updateListing in the generated table").toBeDefined();
    expect(ROLES.length, "roles read from the ontology").toBeGreaterThan(0);
    expect([...ROLES].sort(), "the hand table names every role of the ontology").toEqual(
      TABLE.map(([r]) => r).sort(),
    );
  });
  for (const role of ROLES)
    it(`AC-7 · ${role} from the ontology: buttons exactly when the table gives updateListing`, async () => {
      const may = can(role, UPDATE!);
      mount(props(), fakeApi().api, role);
      expect(
        Boolean(priceButton()),
        `role ${role}: buttons ${Boolean(priceButton())}, table says ${may}`,
      ).toBe(may);
      expect(
        Boolean(statusButton()),
        `role ${role}: buttons ${Boolean(statusButton())}, table says ${may}`,
      ).toBe(may);
      if (may) return;
      expect(document.querySelector('[role="button"], button'), "no button at all").toBeNull();
      expect(slot("record-price")?.querySelector("svg"), "no «chạm để sửa» mark").toBeNull();
      await click(slot("record-price"));
      await click(slot("record-status"));
      expect(slot("quick-edit-price"), "a tap opens no price sheet").toBeNull();
      expect(slot("quick-edit-status"), "a tap opens no status sheet").toBeNull();
    });

  it("AC-9 · from 768 px nobody gets the buttons: the grid's cell is the one way to edit there", () => {
    phone = false;
    mount(props(), fakeApi().api, "ListAgent");
    expect(priceButton()).toBeNull();
    expect(statusButton()).toBeNull();
  });

  it("AC-7 · without the grid's write (a record opened elsewhere) nothing is a button", () => {
    mount(props(), null, "ListAgent");
    expect(priceButton()).toBeNull();
    expect(statusButton()).toBeNull();
  });

  it("AC-7 · an earlier listing of the unit is read-only", () => {
    mount(props({ newest: false }), fakeApi().api, "ListAgent");
    expect(priceButton()).toBeNull();
  });
});
