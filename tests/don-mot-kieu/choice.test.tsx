// @vitest-environment jsdom
// Record don-mot-khoi-mot-kieu (row NQ-C), E1: the nine groups of «choose one» answers show the chosen one the same way
// (decision:one-answer-one-look): a soft fill and a ✓, never the look of the save button. Each group is drawn for real,
// each of its answers is chosen in turn, and the keys and the second press work as before.
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { LABELS, type ConceptCode } from "@/generated/labels";
import { defaultFeeSchedule, fold } from "@/modules/company-config";
import { SessionRoles } from "@/modules/identity/ui";
import { markTable, type Choices } from "@/modules/imports";
import { ImportWizard } from "@/modules/imports/ui";
import { IMPORT_COPY } from "@/modules/imports/ui/copy";
import { cellEditLabels } from "@/modules/listings/ui/cell-edit-copy";
import { StatusNeedsDialog } from "@/modules/listings/ui/listing-cell-edit";
import { CALL_COPY } from "@/modules/listings/ui/record-parts/call-copy";
import type { CallModeListing } from "@/modules/listings/ui/record-parts/call-mode";
import { CALL_MODE_COPY } from "@/modules/listings/ui/record-parts/call-mode-copy";
import { enterCallMode, leaveCallMode } from "@/modules/listings/ui/record-parts/call-mode-store";
import { CallResultPanel } from "@/modules/listings/ui/record-parts/call-result";
import { RECORD_CALL_MODE } from "@/modules/listings/ui/record-parts/order";

vi.mock("server-only", () => ({}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: () => {} }) }));
vi.mock("@/components/templates/notify", () => ({ notify: vi.fn(), notifyResult: vi.fn() }));

beforeAll(() => {
  Element.prototype.getAnimations ??= () => [];
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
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

/** One server for every group: the fee schedule, an empty history, and the import's preview by the real rules. */
beforeEach(() => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      if (url.endsWith("/preview")) {
        const body = JSON.parse(String(init?.body)) as {
          headers: string[];
          rows: string[][];
          choices: Choices;
        };
        const layer = { labels: [], fields: [], aliases: [], templates: [] };
        const units = new Map(
          body.rows.map(([code]) => {
            const unit = { kind: "catalog" as const, via: "catalog" as const };
            return [fold(code!), { ...unit, unitKeys: [`k-${fold(code!)}`] }];
          }),
        );
        const read = { layer, today: "2026-12-22", units, listed: new Set<string>() };
        return Response.json(markTable(body, read, body.choices));
      }
      if (url.includes("fee-schedule")) return Response.json({ items: defaultFeeSchedule() });
      if (url.includes("/imports")) return Response.json([]);
      return Response.json({ events: [], calls: [], startedOn: "02/11/2026", truncated: false });
    }),
  );
});
afterEach(() => {
  cleanup();
  leaveCallMode();
  vi.unstubAllGlobals();
});

const w = (code: ConceptCode) => (LABELS[code] as { pref: string }).pref;
const PARTS = "src/modules/listings/ui/record-parts";
const LISTING: CallModeListing = {
  id: "l-001",
  version: 4,
  listPrice: 3_000_000_000,
  feeInclusion: "Included",
  standardStatus: "Active",
  originalEntryTimestamp: "2026-11-02T03:00:00Z",
};

const all = (selector: string, from: ParentNode = document) => [
  ...from.querySelectorAll<HTMLElement>(selector),
];
const one = (selector: string) => {
  const found = all(selector)[0];
  if (!found) throw new Error(`not drawn: ${selector}`);
  return found;
};
const click = (el: HTMLElement) =>
  act(async () => {
    fireEvent.click(el);
  });
const key = (from: HTMLElement | Window, init: KeyboardEventInit) =>
  act(async () => {
    fireEvent.keyDown(from, init);
  });

async function record() {
  enterCallMode(LISTING.id);
  const { Component } = RECORD_CALL_MODE;
  render(
    <Component
      listing={LISTING}
      unitName="[Toà] · A-01"
      w={w}
      many={false}
      now={() => new Date("2026-12-12T03:00:00Z")}
    />,
  );
  await waitFor(() => expect(all('[data-call-field="net"]')).toHaveLength(1));
}
async function sheet() {
  render(
    <CallResultPanel
      listing={LISTING}
      unitName="[Toà] · A-01"
      words={w}
      writes="call"
      open
      onClose={() => {}}
      onDone={() => {}}
    />,
  );
}
async function reason() {
  render(
    <StatusNeedsDialog
      ask={{
        row: {
          id: "l-001",
          "Listing.unitNumber": "A-01",
          "Listing.listPrice": 3_000_000_000,
          "Listing.standardStatus": "Active",
        },
        to: "Withdrawn",
      }}
      labels={cellEditLabels(w)}
      onClose={() => {}}
      onSave={async () => "saved"}
    />,
  );
}
/** A file whose status column says one unit is withdrawn, which asks why, opened on its step of values. */
async function file() {
  render(
    <SessionRoles roles={["ListAgent"]}>
      <ImportWizard />
    </SessionRoles>,
  );
  const text = ["Mã căn,Trạng thái", "A-1,Ngừng hẳn", "A-2,Đang bán"].join("\n");
  await act(async () => {
    fireEvent.change(screen.getByLabelText(IMPORT_COPY.drop), {
      target: { files: [new File([text], "tep.csv")] },
    });
  });
  await waitFor(() => expect(screen.getAllByRole("tab").length).toBeGreaterThan(2));
  await click(screen.getAllByRole("tab")[2]!);
  await waitFor(() => one('[data-slot="ly-do-ngung"]'));
}

interface Place {
  name: string;
  file: string;
  open: () => Promise<void>;
  /** The answers of the group as they stand now, in order. */
  answers: () => HTMLElement[];
  count: number;
  /** The group always has an answer: nothing is «not chosen yet», and a second press keeps it. */
  answered?: boolean;
  /** A second press takes the answer back. */
  unpicks: boolean;
  /** The keys that choose, one for each answer, when the group has keys. */
  keys?: { on: () => HTMLElement | Window; of: readonly KeyboardEventInit[] };
}

const choices = () => all("[data-call-choice]");
const outcomes = () => all("[data-slot=call-outcomes] button");
const missing = () => one('[data-call-detail="furnished"]');
const NUMBERS = [{ key: "1" }, { key: "2" }, { key: "3" }];
const LETTERS = [{ key: "h" }, { key: "g" }, { key: "b" }, { key: "k" }];
const dealt = async (open: () => Promise<void>) => {
  await open();
  await click(choices().find((b) => b.dataset["callChoice"] === "deal")!);
};
const results = () => one("[data-slot=call-result]");

const PLACES: readonly Place[] = [
  {
    name: "the record: the result",
    file: `${PARTS}/call-mode.tsx`,
    open: record,
    answers: choices,
    count: 4,
    unpicks: true,
    keys: { on: results, of: LETTERS },
  },
  {
    name: "the record: where the deal goes",
    file: `${PARTS}/call-mode.tsx`,
    open: () => dealt(record),
    answers: () => all("[data-call-deal]"),
    count: 3,
    unpicks: false,
    keys: { on: results, of: NUMBERS },
  },
  {
    name: "the sheet: the result",
    file: `${PARTS}/call-result.tsx`,
    open: sheet,
    answers: choices,
    count: 4,
    unpicks: false,
    keys: { on: () => window, of: LETTERS },
  },
  {
    name: "the sheet: where the deal goes",
    file: `${PARTS}/call-result.tsx`,
    open: () => dealt(sheet),
    answers: () => all("[data-slot=call-result] fieldset button"),
    count: 3,
    unpicks: false,
    keys: { on: () => window, of: NUMBERS },
  },
  {
    name: "the sheet: the outcomes by number",
    file: `${PARTS}/call-result.tsx`,
    open: sheet,
    answers: outcomes,
    count: 0,
    unpicks: false,
  },
  {
    name: "a missing detail",
    file: `${PARTS}/call-missing.tsx`,
    open: async () => {
      await record();
      await click(screen.getByRole("tab", { name: new RegExp(CALL_MODE_COPY.tabs.missing) }));
    },
    answers: () => all("button", missing()),
    count: 3,
    unpicks: true,
    keys: { on: missing, of: NUMBERS },
  },
  {
    name: "fees included or not",
    file: `${PARTS}/call-calc.tsx`,
    open: record,
    answers: () => all("[data-call-inclusion]"),
    count: 2,
    answered: true,
    unpicks: false,
    keys: {
      on: results,
      of: [
        { altKey: true, code: "Digit1" },
        { altKey: true, code: "Digit2" },
      ],
    },
  },
  {
    name: "why the unit is withdrawn",
    file: "src/modules/listings/ui/listing-cell-edit.tsx",
    open: reason,
    answers: () => all('[data-slot="status-dialog"] [role="radio"]'),
    count: 0,
    unpicks: false,
  },
  {
    name: "an answer of the import",
    file: "src/modules/imports/ui/value-questions.tsx",
    open: file,
    answers: () => all(':scope > div > button[type="button"]', one('[data-slot="ly-do-ngung"]')),
    count: 0,
    unpicks: false,
  },
];

const isOn = (b: HTMLElement) =>
  (b.getAttribute("aria-pressed") ?? b.getAttribute("aria-checked")) === "true";
/** The ✓ a person sees; a place kept free for it is no icon. */
const isMarked = (b: HTMLElement) => b.querySelector("svg.lucide-check[aria-hidden]") !== null;
const on = (p: Place) =>
  p
    .answers()
    .map((b, i) => (isOn(b) ? i : -1))
    .filter((i) => i >= 0);
/** The class only the save button's look has (src/components/ui/button.tsx, variant «default»). */
const isDark = (b: HTMLElement) => b.classList.contains("bg-primary");
const isSoft = (b: HTMLElement) => b.classList.contains("bg-secondary");

/** What a person sees of the group: answer `chosen` alone carries the soft fill and the ✓ (−1: none does). */
function expectOneLook(p: Place, chosen: number) {
  const answers = p.answers();
  expect(on(p), "the state a screen reader hears").toEqual(chosen < 0 ? [] : [chosen]);
  expect(answers.filter(isDark), `chosen answer dressed as the save button: ${p.file}`).toEqual([]);
  answers.forEach((b, i) => {
    const say = `${p.file}: answer ${i + 1} with ${chosen + 1} chosen`;
    expect(isMarked(b), `${say}: the ✓`).toBe(i === chosen);
    expect(isSoft(b), `${say}: the soft fill`).toBe(i === chosen);
  });
}

describe("one look for a chosen answer (AC-1)", () => {
  it("nine places", () => {
    expect(PLACES).toHaveLength(9);
  });

  it("three of them wrap", async () => {
    const wrapping: string[] = [];
    for (const p of PLACES) {
      await p.open();
      if (p.answers()[0]!.parentElement!.classList.contains("flex-wrap")) wrapping.push(p.name);
      cleanup();
    }
    expect(wrapping).toEqual([
      "a missing detail",
      "why the unit is withdrawn",
      "an answer of the import",
    ]);
  });

  for (const p of PLACES)
    describe(p.name, () => {
      it("nothing chosen has no ✓; each answer chosen is the only one with it", async () => {
        await p.open();
        const count = p.answers().length;
        if (p.count) expect(count).toBe(p.count);
        expect(count, "an empty group proves nothing").toBeGreaterThan(1);
        if (!p.answered) expectOneLook(p, -1);
        for (let i = 0; i < count; i++) {
          if (!on(p).includes(i)) await click(p.answers()[i]!);
          await waitFor(() => expect(on(p)).toEqual([i]));
          expectOneLook(p, i);
        }
      });

      it(`a second press ${p.unpicks ? "takes the answer back" : "keeps the answer"}`, async () => {
        await p.open();
        const last = p.answers().length - 1;
        await click(p.answers()[last]!);
        await waitFor(() => expect(on(p)).toEqual([last]));
        await click(p.answers()[last]!);
        expect(on(p)).toEqual(p.unpicks ? [] : [last]);
      });

      it("in a row that wraps, the place of the ✓ is there before it is chosen", async () => {
        await p.open();
        // A grid or a column gives each answer its width; a row that wraps would push the next answers along.
        const wraps = p.answers()[0]!.parentElement!.classList.contains("flex-wrap");
        for (const b of p.answers())
          expect(
            !wraps || isMarked(b) || b.querySelector("[data-slot=choice-place]") !== null,
            `answers move when one is chosen: ${p.file}`,
          ).toBe(true);
      });

      if (p.keys)
        it("its keys choose", async () => {
          await p.open();
          const { on: from, of } = p.keys!;
          expect(of).toHaveLength(p.answers().length);
          // From the last to the first, so the group that starts with an answer changes at every key.
          for (let i = of.length - 1; i >= 0; i--) {
            await key(from(), of[i]!);
            expectOneLook(p, i);
          }
        });
    });

  it("the outcome keys of the sheet choose too", async () => {
    await sheet();
    const count = outcomes().length;
    for (let i = 0; i < count; i++) {
      await key(window, { key: outcomes()[i]!.getAttribute("aria-keyshortcuts")! });
      expect(outcomes().map(isOn).indexOf(true)).toBe(i);
      expect(choices().filter(isOn), "one result at a time").toEqual([]);
    }
  });

  it("an answer keeps its words: the name and the key, nothing added for the ✓", async () => {
    await record();
    const words = () => choices().map((b) => b.textContent);
    const before = words();
    expect(before[0]).toBe(`${CALL_COPY.choice.lower}${CALL_COPY.key.lower}`);
    await click(choices()[0]!);
    expect(words()).toEqual(before);
  });
});
