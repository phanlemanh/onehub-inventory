// @vitest-environment jsdom
// VP10-4 (_acceptance/khuon-tao-moi-va-luat-truong), AC-3 and AC-4 on the components: «Thêm căn» at the head once the
// draft's save slot is filled (the showcase's stand-in), the draft in the record panel with its parts from the draft
// slots and one primary button at its foot, and closing it: at once when nothing was typed, focus back on «Thêm căn»;
// after typing, «Bỏ bản nháp này?» with «Bỏ bản nháp» and «Ở lại». Each check is a function run on the real screen;
// its break case runs it on a copy and pins the message (evals.yaml, E4).
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useState, type ReactNode } from "react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { GRID_COPY } from "../src/components/candidate/grid-copy";
import {
  RecordPanel,
  useRecordLeave,
  type RecordView,
} from "../src/components/candidate/record-panel";
import { FRAME_COPY } from "../src/components/templates/frame-copy";
import { label } from "../src/modules/company-config";
import { SessionRoles } from "../src/modules/identity/ui";
import {
  InventoryHeadAction,
  RecordStandInProvider,
  type RecordLabels,
  type RecordStandIns,
} from "../src/modules/listings/ui";
import { listingDraftView } from "../src/modules/listings/ui/listing-record-draft";
import { typeCode } from "../src/modules/listings/ui/record-parts/draft-rules";
import { resetDraft, updateDraft } from "../src/modules/listings/ui/record-parts/draft-state";
import { RECORD_DRAFT_SAVE } from "../src/modules/listings/ui/record-parts/order";

vi.mock("next/navigation", () => ({
  usePathname: () => "/proto/ho-so-can",
  useSearchParams: () => new URLSearchParams("role=ListAgent"),
  useRouter: () => ({ refresh: () => {} }),
}));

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
afterEach(() => {
  cleanup();
  act(() => resetDraft());
});

const LABELS = {
  unit: label("Unit"),
  currentListing: label("CurrentListing"),
  listingsOfUnit: label("ListingsOfUnit"),
  listPrice: label("ListPrice"),
} as RecordLabels;
const WORDS = {
  title: label("NewListing"),
  badge: label("DraftBadge"),
  question: label("DiscardDraftQuestion"),
  discard: label("DiscardDraft"),
};

/** Stand-ins like the showcase's: a unit code input, nothing in the offer and reuse slots, and a save button. */
const STAND_INS: RecordStandIns = {
  draftParts: {
    // Like the real slot, it keeps its text in the draft itself: that is what closing asks about (row NQ-C, AC-7).
    "draft-unit": () => (
      <input
        aria-label="code"
        data-testid="code"
        onInput={(e) => {
          const { value } = e.currentTarget;
          updateDraft((s) => typeCode(s, value));
        }}
      />
    ),
    "draft-offer": () => null,
    "record-reuse": () => null,
  },
  draftSave: () => ({
    key: "save",
    label: label("SaveListing"),
    permission: "createListing",
    onSelect: () => {},
  }),
};

/** The inventory head and the record panel with the draft, as the page and the grid wire them. */
function Page({ standIns = STAND_INS, body }: { standIns?: RecordStandIns; body?: ReactNode }) {
  const [open, setOpen] = useState(true);
  const view = listingDraftView(LABELS, WORDS);
  return (
    <SessionRoles roles={["ListAgent"]}>
      <RecordStandInProvider value={standIns}>
        <InventoryHeadAction
          importHref="/nhap-tep"
          importWord="x"
          createWord={label("CreateListing")}
        />
        <RecordPanel
          ids={[]}
          openId={null}
          onNavigate={() => {}}
          render={() => view}
          draft={{
            open,
            onClose: () => setOpen(false),
            render: () => (body ? { ...view, body } : view),
          }}
        />
      </RecordStandInProvider>
    </SessionRoles>
  );
}

const panel = () => document.querySelector('[data-slot="record-panel"]');
// The phone panel is a modal dialog that hides the page from the accessibility tree while it is open, so the head
// button is found by its slot, not its role.
const createButton = () =>
  document.querySelector<HTMLAnchorElement>('[data-slot="create-listing"]');
const asking = () => document.querySelector('[data-slot="record-leave"]');
const close = () =>
  act(async () => fireEvent.click(document.querySelector('[data-slot="record-panel-close"]')!));

/**
 * What closing a typed draft did, as the names of what is wrong: it must ask «Bỏ bản nháp này?» with «Bỏ bản nháp» and
 * «Ở lại» and keep the draft open until the person answers.
 */
function typedCloseWrong(): string | null {
  if (!panel()) return "typed draft closed without asking";
  const dialog = asking();
  if (!dialog) return "typed draft closed without asking";
  if (!dialog.textContent?.includes(WORDS.question)) return "draft question missing";
  const names = [...dialog.querySelectorAll("button")].map((b) => b.textContent);
  if (!names.includes(WORDS.discard) || !names.includes(FRAME_COPY.discard.stay))
    return "draft question without its two answers";
  return null;
}

describe("AC-1 · the head on the showcase", () => {
  it("one primary «Thêm căn», a link to the same page with the draft open, no import button", () => {
    render(<Page />);
    const create = createButton()!;
    expect(create.tagName).toBe("A");
    expect(create.textContent).toBe(label("CreateListing"));
    expect(create.getAttribute("href")).toBe("/proto/ho-so-can?role=ListAgent&them=1");
    expect(create.hasAttribute("data-record-new")).toBe(true);
    expect(document.querySelector('a[href="/nhap-tep"]')).toBeNull();
  });

  it("without the save slot filled the head keeps the import button only", () => {
    // Row 12 fills the save slot; the frame's own rule is checked with it held empty for this case only.
    const filled = RECORD_DRAFT_SAVE.filled;
    RECORD_DRAFT_SAVE.filled = false;
    try {
      render(<Page standIns={{}} />);
      expect(document.querySelector('a[href="/nhap-tep"]')?.textContent).toBe("x");
      expect(createButton()).toBeNull();
    } finally {
      RECORD_DRAFT_SAVE.filled = filled;
    }
  });
});

describe("AC-3 · the draft in the record panel", () => {
  it("the summary in the read record's shape, the unit part from its slot, empty slots leave no part, one primary foot button", () => {
    render(<Page />);
    const body = document.querySelector('[data-slot="listing-record"]')!;
    expect(body.getAttribute("data-record-mode")).toBe("draft");
    const status = body.querySelector('[data-slot="record-status"]')!;
    const price = body.querySelector('[data-slot="record-price"]')!;
    expect(status.parentElement).toBe(price.parentElement);
    expect(status.textContent).toBe(label("StatusIncomplete"));
    expect(
      body.querySelector('[data-slot="listing-unit"] [data-slot="draft-unit"] input'),
    ).not.toBeNull();
    expect(body.querySelector('[data-slot="listing-offer"]')).toBeNull();
    expect(body.querySelector('[data-slot="listings-of-unit"]')).toBeNull();
    const foot = [...document.querySelectorAll('[data-slot="record-panel-foot"] button')];
    expect(foot.map((b) => b.textContent)).toEqual([label("SaveListing")]);
    expect(foot[0]!.getAttribute("data-slot")).toBe("draft-save");
    // Opening the draft puts focus on its first field.
    expect(document.activeElement).toBe(screen.getByTestId("code"));
  });
});

describe("AC-4 · closing the draft", () => {
  it("nothing typed: «Đóng» closes at once, no question, focus back on «Thêm căn»", async () => {
    render(<Page />);
    await close();
    expect(asking()).toBeNull();
    expect(panel()).toBeNull();
    await waitFor(() => expect(document.activeElement).toBe(createButton()));
  });

  it("nothing typed: Esc closes at once", async () => {
    render(<Page />);
    await act(async () => fireEvent.keyDown(screen.getByTestId("code"), { key: "Escape" }));
    expect(asking()).toBeNull();
    expect(panel()).toBeNull();
  });

  it("typed: the question; «Ở lại» keeps the words and gives focus back to the field; «Bỏ bản nháp» closes", async () => {
    render(<Page />);
    const code = screen.getByTestId("code") as HTMLInputElement;
    await act(async () => fireEvent.input(code, { target: { value: "S1.05-1260" } }));
    await close();
    expect(typedCloseWrong()).toBeNull();
    await act(async () =>
      fireEvent.click(screen.getByRole("button", { name: FRAME_COPY.discard.stay })),
    );
    await waitFor(() => expect(asking()).toBeNull());
    expect(panel()).not.toBeNull();
    expect(code.value).toBe("S1.05-1260");
    await waitFor(() => expect(document.activeElement).toBe(code));
    // Esc asks the same question.
    await act(async () => fireEvent.keyDown(code, { key: "Escape" }));
    expect(typedCloseWrong()).toBeNull();
    await act(async () => fireEvent.click(screen.getByRole("button", { name: WORDS.discard })));
    expect(panel()).toBeNull();
  });

  it("break: a draft that does not tell the panel what was typed closes without asking", async () => {
    // A copy of the draft body that keeps its words to itself: no useRecordLeave.
    function Silent() {
      return <input aria-label="code" data-testid="code" />;
    }
    render(<Page body={<Silent />} />);
    await act(async () =>
      fireEvent.input(screen.getByTestId("code"), { target: { value: "S1.05-1260" } }),
    );
    await close();
    expect(typedCloseWrong()).toBe("typed draft closed without asking");
  });

  it("the question is the body's: a body that says it is dirty is asked about", async () => {
    function Dirty() {
      useRecordLeave({
        dirty: true,
        question: WORDS.question,
        why: FRAME_COPY.discard.why,
        confirm: WORDS.discard,
        stay: FRAME_COPY.discard.stay,
        settle: true,
      });
      return <input aria-label="code" />;
    }
    render(<Page body={<Dirty />} />);
    await close();
    expect(typedCloseWrong()).toBeNull();
  });
});

// ---- E3 (VP10-4) · the draft's head: «Căn mới», its badge and «Đóng» only

/** Says what the head of a draft holds besides «Đóng», or nothing when it holds «Đóng» alone and the badge. */
function draftHeadWrong(header: Element | null): string | null {
  if (!header) return "draft head missing";
  const names = [...header.querySelectorAll('[data-slot="record-panel-actions"] button')].map(
    (b) => b.getAttribute("aria-label") ?? b.textContent ?? "",
  );
  if (names.includes(GRID_COPY.record.pin) || names.includes(GRID_COPY.record.unpin))
    return "draft head shows Ghim";
  if (names.includes(GRID_COPY.record.previous) || names.includes(GRID_COPY.record.next))
    return "draft head shows Trước or Sau";
  if (names.length !== 1 || names[0] !== GRID_COPY.record.close)
    return `draft head holds ${names.length} buttons, wants Đóng only`;
  if (!header.querySelector('[data-slot="record-draft-badge"]'))
    return "draft head without its badge";
  return null;
}

const DRAFT_VIEW: RecordView = {
  title: label("NewListing"),
  badge: label("DraftBadge"),
  mode: "draft",
  body: null,
};

function drawDraft() {
  render(
    <RecordPanel
      ids={["a"]}
      openId={null}
      onNavigate={() => {}}
      render={() => ({ title: "a", body: null })}
      draft={{ open: true, onClose: () => {}, render: () => DRAFT_VIEW }}
    />,
  );
  return document.querySelector('[data-slot="record-panel-header"]');
}

describe("E3 · the draft head", () => {
  it("the draft's head holds «Đóng» only, after «Căn mới» and its badge", () => {
    const header = drawDraft();
    expect(draftHeadWrong(header)).toBeNull();
    expect(header?.querySelector("h2")?.textContent).toBe(
      `${label("NewListing")}${label("DraftBadge")}`,
    );
    const panel = document.querySelector('[data-slot="record-panel"]');
    expect(panel?.getAttribute("data-record-mode")).toBe("draft");
    expect(panel?.hasAttribute("data-record-id")).toBe(false);
  });

  it("break: a draft head that shows Ghim, or the walking buttons, is named", () => {
    const copy = drawDraft()!.cloneNode(true) as Element;
    const pin = document.createElement("button");
    pin.setAttribute("aria-label", GRID_COPY.record.pin);
    copy.querySelector('[data-slot="record-panel-actions"]')!.prepend(pin);
    expect(draftHeadWrong(copy)).toBe("draft head shows Ghim");
    cleanup();
    // The same view shown as a record keeps the walking buttons.
    render(<RecordPanel ids={["a"]} openId="a" onNavigate={() => {}} render={() => DRAFT_VIEW} />);
    expect(draftHeadWrong(document.querySelector('[data-slot="record-panel-header"]'))).toBe(
      "draft head shows Trước or Sau",
    );
  });
});
