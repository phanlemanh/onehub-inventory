// @vitest-environment jsdom
// Record canh-mot-khoi-mot-kieu (row NQ-B), E2, the half of the frame: the record panel remembers every part that is
// being typed in, asks once for all of them, and nothing opens over the record without that question. The record here
// is a plain one with two typed parts and a field at its foot, so the rules are read apart from any one screen.
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { typedColumn } from "@/components/candidate/column-kind";
import * as region from "@/components/candidate/data-region";
import {
  DataRegion,
  useDraftSeed,
  useRecordLeave,
  type GridRow,
} from "@/components/candidate/data-region";
import { FormDialog } from "@/components/candidate/form-dialog";
import { openSendAddress } from "@/components/candidate/record-panel";
import { FRAME_COPY } from "@/components/templates/frame-copy";

import { tallGridViewport } from "../virtual-viewport";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: () => {}, refresh: () => {}, replace: () => {} }),
  usePathname: () => "/inventory",
  useSearchParams: () => new URLSearchParams(""),
}));

beforeAll(() => {
  tallGridViewport();
  Element.prototype.getAnimations ??= () => [];
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
  window.matchMedia = ((query: string) => ({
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
const AT = "/inventory?record=b";
beforeEach(() => {
  Object.defineProperty(window, "innerWidth", { configurable: true, value: 1440 });
  window.history.replaceState(null, "", AT);
});
afterEach(() => {
  cleanup();
  window.history.replaceState(null, "", "/");
});

/** What happened, in order: a part left, or the action that was waiting. */
let log: string[] = [];
beforeEach(() => {
  log = [];
});

function Typed({ name }: { name: string }) {
  const [text, setText] = useState("");
  useRecordLeave({
    dirty: text !== "",
    question: `Bỏ ${name}?`,
    why: FRAME_COPY.discard.why,
    confirm: FRAME_COPY.discard.discard,
    stay: FRAME_COPY.discard.stay,
    settle: true,
    onLeave: () => {
      log.push(name);
      setText("");
    },
  });
  return <input aria-label={name} value={text} onChange={(e) => setText(e.target.value)} />;
}

const [UNIT, OWNER, FOOT, DRAFT] = ["căn", "chủ nhà", "chân", "bản nháp"];
const COLUMNS = [typedColumn({ field: "Listing.unitNumber", header: "Căn" })];
const ROWS: GridRow[] = ["a", "b", "c"].map((id) => ({ id, "Listing.unitNumber": id }));
/** The draft keeps its words in itself and shows the code it was opened with, as the unit draft does. */
function Draft() {
  const seed = useDraftSeed();
  return (
    <div data-testid="draft" data-seed={seed}>
      <Typed name={DRAFT} />
    </div>
  );
}

const settle = () => act(() => new Promise<void>((ok) => setTimeout(ok, 0)));
const frame = () => act(() => new Promise<void>((ok) => requestAnimationFrame(() => ok())));
async function show({ parts = [UNIT, OWNER], at = AT, width = 1440 } = {}) {
  Object.defineProperty(window, "innerWidth", { configurable: true, value: width });
  window.history.replaceState(null, "", at);
  render(
    <DataRegion
      title="Vùng"
      columns={COLUMNS}
      rows={ROWS}
      status="ready"
      record={{
        render: (row) => ({
          title: row.id,
          body: (
            <div key={row.id} data-testid="record" data-id={row.id}>
              {parts.map((name) => (
                <Typed key={name} name={name} />
              ))}
            </div>
          ),
          footer: <Typed name={FOOT} />,
        }),
        draft: () => ({ title: "Mới", mode: "draft", body: <Draft /> }),
      }}
    />,
  );
  await settle();
}
const field = (name: string) => screen.getByLabelText<HTMLInputElement>(name);
const type = (name: string, text = "vừa gõ") =>
  act(async () => {
    field(name).focus();
    fireEvent.change(field(name), { target: { value: text } });
  });
const run = async (what: () => void) => {
  await act(async () => what());
  await settle();
};
const press = (el: Element | null) => {
  expect(el, "the element to press").not.toBeNull();
  return run(() => fireEvent.click(el!));
};
const close = () => press(document.querySelector('[data-slot="record-panel-close"]'));
const boxes = () => screen.queryAllByRole("alertdialog");
const question = () => boxes()[0]?.querySelector('[data-slot="dialog-title"]')?.textContent;
const drop = async () => {
  await press(document.querySelector('[data-slot="record-leave-drop"]'));
  await frame();
};
const stay = async () => {
  await press(document.querySelector('[data-slot="record-leave-stay"]'));
  await frame();
};
const at = () => window.location.search;

const FORGOTTEN = "the owner's typing was forgotten by the record panel";

describe("frame · every part is remembered", () => {
  for (const parts of [
    [UNIT, OWNER],
    [OWNER, UNIT],
  ])
    it(`two parts typed, ${parts.join(" then ")}: one dialog, both onLeave once, then the action`, async () => {
      await show({ parts });
      await type(UNIT);
      await type(OWNER);
      await close();
      expect(boxes(), FORGOTTEN).toHaveLength(1);
      expect(question(), "the words of the first typed part").toBe(`Bỏ ${parts[0]}?`);
      expect(log, "nothing is left before the answer").toEqual([]);
      await drop();
      expect(log.filter((n) => n === UNIT)).toHaveLength(1);
      expect(log.filter((n) => n === OWNER)).toHaveLength(1);
      expect(at()).toBe("");
    });

  for (const typed of [UNIT, OWNER])
    it(`a clean part does not hide the typed one: ${typed}`, async () => {
      await show();
      await type(typed);
      // The other part speaks last, and has nothing to lose.
      const other = typed === UNIT ? OWNER : UNIT;
      await type(other);
      await type(other, "");
      await act(async () => field(typed).focus());
      await close();
      expect(boxes(), FORGOTTEN).toHaveLength(1);
      expect(question()).toBe(`Bỏ ${typed}?`);
      await stay();
      expect(field(typed).value).toBe("vừa gõ");
      expect(document.activeElement).toBe(field(typed));
      expect(at()).toBe("?record=b");
    });

  it("nothing typed: every part is left, no dialog", async () => {
    await show();
    await close();
    expect(boxes()).toHaveLength(0);
    expect([...log].sort()).toEqual([UNIT, OWNER, FOOT].sort());
    expect(at()).toBe("");
  });

  for (const width of [1440, 360])
    it(`${width}: stay gives focus back to a field in the foot`, async () => {
      await show({ width });
      await type(UNIT);
      await type(FOOT);
      // The close button takes the focus on the press, as in a browser.
      await act(async () =>
        document.querySelector<HTMLElement>('[data-slot="record-panel-close"]')!.focus(),
      );
      await close();
      await stay();
      expect(document.activeElement, "«Ở lại» goes back to the field at the foot").toBe(
        field(FOOT),
      );
    });
});

/** Whatever may open over the record; each moves the address when it goes. */
const OPENERS: Record<string, { open: () => void; then: string }> = {
  openDraftAddress: { open: () => region.openDraftAddress(), then: "them=1" },
  openSeededDraftAddress: {
    open: () => region.openSeededDraftAddress("1102", () => log.push("onOpen")),
    then: "1102",
  },
  openSendAddress: { open: () => openSendAddress(), then: "gui=1" },
  openRecordAddress: { open: () => region.openRecordAddress("c"), then: "record=c" },
  leaveOpenRecord: {
    open: () => region.leaveOpenRecord(() => region.closeRecordAddress("b")),
    then: "",
  },
};

describe("frame · nothing opens over typed words", () => {
  for (const [name, { open, then }] of Object.entries(OPENERS)) {
    it(`${name}: asks, moves nothing, then goes`, async () => {
      await show();
      await type(OWNER);
      await run(open);
      expect(boxes(), `typing lost when ${name} opened over the record`).toHaveLength(1);
      expect(at(), "the address waits for the answer").toBe("?record=b");
      expect(log).toEqual([]);
      await stay();
      expect(field(OWNER).value).toBe("vừa gõ");
      expect(at()).toBe("?record=b");
      expect(log, "staying runs nothing of the action").toEqual([]);
      await run(open);
      await drop();
      expect(at()).toContain(then);
      expect(at()).not.toBe("?record=b");
      if (name === "openSeededDraftAddress") expect(log.at(-1)).toBe("onOpen");
    });

    it(`${name}: no record open, or one closed a moment ago, goes at once`, async () => {
      await show({ at: "/inventory" });
      await run(open);
      expect(boxes()).toHaveLength(0);
      if (then) expect(at()).toContain(then);
      cleanup();
      // The draft has no onLeave of its own on the unit screen: its words are still there while it fades.
      await show();
      await type(OWNER);
      await run(() => region.closeRecordAddress("b"));
      await run(open);
      expect(boxes(), "asked about a record already closed").toHaveLength(0);
      if (then) expect(at()).toContain(then);
    });
  }

  it("closeRecordAddress: closes the record it names, and no other one open by then", async () => {
    await show();
    await type(OWNER);
    await run(() => region.closeRecordAddress("a"));
    expect(at(), "the end of one record closed another").toBe("?record=b");
    expect(field(OWNER).value).toBe("vừa gõ");
    await run(() => region.closeRecordAddress("b"));
    expect(at()).toBe("");
    expect(boxes()).toHaveLength(0);
  });

  it("an opener inside a dropped action does not ask again", async () => {
    await show();
    await type(OWNER);
    await run(() => region.leaveOpenRecord(() => region.openRecordAddress("c")));
    await drop();
    expect(boxes()).toHaveLength(0);
    expect(at()).toBe("?record=c");
  });

  it("a page whose panel is gone asks nothing", async () => {
    await show();
    await type(OWNER);
    cleanup();
    await run(() => region.openRecordAddress("c"));
    expect(at()).toBe("?record=c");
  });
});

describe("frame · three that go straight, no word lost", () => {
  const DRAFTING = "/inventory?them=1";
  it("openSavedRecordAddress over a typed draft opens the new record", async () => {
    await show({ at: DRAFTING });
    await type(DRAFT);
    await run(() => region.openSavedRecordAddress("c"));
    expect(boxes()).toHaveLength(0);
    expect(at()).toBe("?record=c");
  });
  it("openDraftAddress while the plain draft is open keeps the draft", async () => {
    await show({ at: DRAFTING });
    await type(DRAFT);
    await run(() => region.openDraftAddress());
    expect(boxes()).toHaveLength(0);
    expect(field(DRAFT).value).toBe("vừa gõ");
  });
  it("openSeededDraftAddress while the draft is open gives it the code", async () => {
    await show({ at: DRAFTING });
    await type(DRAFT);
    await run(() => region.openSeededDraftAddress("1102", () => log.push("onOpen")));
    expect(boxes()).toHaveLength(0);
    expect(field(DRAFT).value).toBe("vừa gõ");
    expect(screen.getByTestId("draft").dataset.seed).toBe("1102");
    expect(log).toEqual(["onOpen"]);
  });
  it("the draft of a new unit over a typed send panel asks", async () => {
    await show({ at: "/inventory?them=1&gui=1" });
    await type(DRAFT);
    await run(() => region.openDraftAddress());
    expect(boxes(), "typing lost when openDraftAddress opened over the send panel").toHaveLength(1);
  });
});

/** What the browser's Back does: the address is another one, and the page hears of it. A closed box leaves by a frame. */
const backTo = async (to: string) => {
  await run(() => {
    window.history.replaceState(null, "", to);
    window.dispatchEvent(new PopStateEvent("popstate"));
  });
  await frame();
};

describe("frame · a question left waiting goes with what it was about", () => {
  const PLACES: Record<string, { at: string; name: string }> = {
    "hồ sơ": { at: AT, name: OWNER },
    "bản nháp": { at: "/inventory?them=1", name: DRAFT },
    "ngăn gửi": { at: "/inventory?them=1&gui=1", name: DRAFT },
  };
  const WAITED = "a question about something closed waited, and came up over something else";
  for (const width of [1440, 390])
    for (const [place, { at: from, name }] of Object.entries(PLACES))
      it(`${width} · ${place}: asked, Back, another record opened: nothing is asked, it stays open`, async () => {
        await show({ at: from, width });
        await type(name);
        await close();
        expect(boxes()).toHaveLength(1);
        await backTo("/inventory");
        expect(boxes(), "the question outlived what it was about").toHaveLength(0);
        await run(() => region.openRecordAddress("c"));
        expect(boxes(), WAITED).toHaveLength(0);
        expect(at()).toBe("?record=c");
        expect(screen.getByTestId("record").dataset.id).toBe("c");
        // The record open now asks for itself, and staying keeps it.
        await type(OWNER);
        await close();
        expect(question()).toBe(`Bỏ ${OWNER}?`);
        await stay();
        expect(at()).toBe("?record=c");
        expect(field(OWNER).value).toBe("vừa gõ");
      });

  for (const [how, to] of [
    ["another record", "/inventory?record=c"],
    ["the draft", "/inventory?them=1"],
  ] as const)
    it(`Back goes straight from the record to ${how}: the question goes too`, async () => {
      await show();
      await type(OWNER);
      await close();
      expect(boxes()).toHaveLength(1);
      await backTo(to);
      expect(boxes(), WAITED).toHaveLength(0);
    });

  it("Back goes from the send panel to the draft that stands in the same place: the question goes too", async () => {
    await show({ at: "/inventory?them=1&gui=1" });
    await type(DRAFT);
    await close();
    expect(boxes()).toHaveLength(1);
    await backTo("/inventory?them=1");
    expect(boxes(), WAITED).toHaveLength(0);
  });

  it("the address moves and the same record stays open: the question waits for its answer", async () => {
    await show();
    await type(OWNER);
    await close();
    await backTo("/inventory?record=b&q=11");
    expect(boxes()).toHaveLength(1);
    await stay();
    expect(field(OWNER).value).toBe("vừa gõ");
  });

  it("a form dialog closed by its screen while it asks opens again without that question", async () => {
    const dialog = (open: boolean) => (
      <FormDialog
        title="Tiêu đề"
        description="Một câu."
        submitLabel="Gửi"
        busyLabel="Đang gửi"
        busy={false}
        open={open}
        onOpenChange={() => {}}
        onSubmit={() => {}}
      >
        <input aria-label={UNIT} />
      </FormDialog>
    );
    const view = render(dialog(true));
    await type(UNIT);
    await press(screen.getByRole("button", { name: FRAME_COPY.confirm.cancel }));
    expect(boxes()).toHaveLength(1);
    await run(() => view.rerender(dialog(false)));
    await frame();
    await run(() => view.rerender(dialog(true)));
    expect(boxes(), WAITED).toHaveLength(0);
  });
});
