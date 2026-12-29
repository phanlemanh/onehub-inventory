// @vitest-environment jsdom
// Row NQ-C, AC-6: the press that brings a sentence or a question up does not answer it. A double click, a double tap or
// Enter held down on «Lưu» ran through «look at the history first» and kept a second call, or confirmed a price far from
// the one before: the button that confirms comes up where «Lưu» was pressed.
// jsdom presses no button from a key and counts no clicks: the helpers send what a browser sends, in its order.
// tests/e2e/nut-luu-dung-cho.spec.ts presses the real keys.
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { OWN_PRESS_MS } from "@/components/candidate/own-press";
import { LABELS, type ConceptCode } from "@/generated/labels";
import { defaultFeeSchedule } from "@/modules/company-config";
import { SessionRoles } from "@/modules/identity/ui";
import type { ListingSaveDoor, SaveOutcome } from "@/modules/listings/save-door";
import { CALL_COPY as C, callFailed } from "@/modules/listings/ui/record-parts/call-copy";
import { LostCallMemory } from "@/modules/listings/ui/record-parts/call-lost";
import { CallMode } from "@/modules/listings/ui/record-parts/call-mode";
import { CallResultPanel } from "@/modules/listings/ui/record-parts/call-result";

import { pressesKeepTime } from "../event-clock";

pressesKeepTime();
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: () => {} }) }));
vi.mock("@/components/templates/notify", () => ({ notify: vi.fn(), notifyResult: vi.fn() }));

const w = (code: ConceptCode) => (LABELS[code] as { pref: string }).pref;
const LOOK = callFailed("offline", w, true);
const listing = (version: number) => ({
  id: "l-001",
  version,
  listPrice: 3_000_000_000,
  standardStatus: "Active" as const,
});

let sent: number;
beforeEach(() => {
  // The pause counts from when the sentence is drawn: on a real clock a busy machine draws it late, or presses late.
  vi.useFakeTimers();
  sent = 0;
  vi.stubGlobal("matchMedia", (media: string) => ({
    matches: false,
    media,
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
  vi.stubGlobal("fetch", async (url: unknown) =>
    Response.json(String(url).includes("fee-schedule") ? { items: defaultFeeSchedule() } : {}),
  );
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

type Place = "the call mode" | "the result sheet";
const PLACES: Place[] = ["the call mode", "the result sheet"];
const q = <T extends Element = HTMLElement>(selector: string) =>
  document.querySelector<T>(selector)!;
/** What stands where «Lưu» was pressed: in the sheet the button that confirms a price, or the save under way. */
const button = (place: Place) =>
  place === "the call mode"
    ? q("[data-slot=call-save]")
    : screen.getByRole("button", {
        name: (name) => [C.save, C.confirmPrice, C.busy].some((words) => words === name),
      });
const priceBox = () =>
  q<HTMLInputElement>('[data-call-field="price"], [data-slot=call-result] input');
const says = () => q("[data-slot=call-problem], [data-slot=call-failed]")?.textContent ?? "";
/** What has come up is drawn first, however late: the pause counts from there. */
const wait = (ms: number) =>
  act(async () => {
    let drawn = false;
    requestAnimationFrame(() => (drawn = true));
    while (!drawn) await vi.advanceTimersByTimeAsync(1);
    await vi.advanceTimersByTimeAsync(ms);
  });

/** The first save is lost, and the unit is then read again at a newer version: the next press brings «look first» up. */
async function afterLost(place: Place, pick = "keep") {
  const answers: SaveOutcome[] = [{ kind: "offline" }];
  const door: ListingSaveDoor = {
    save: async () => {
      sent += 1;
      return answers.shift() ?? { kind: "conflict" };
    },
  };
  const at = (version: number) => (
    <SessionRoles roles={["ListAgent"]}>
      <LostCallMemory>
        {place === "the call mode" ? (
          <CallMode
            listing={listing(version)}
            unitName="[Toà] · A-01"
            w={w}
            many={false}
            door={door}
            readsHistory={false}
          />
        ) : (
          <CallResultPanel
            listing={listing(version)}
            unitName="[Toà] · A-01"
            words={w}
            door={door}
            open
            onClose={() => {}}
            onDone={() => {}}
          />
        )}
      </LostCallMemory>
    </SessionRoles>
  );
  const view = render(at(4));
  await act(async () => {});
  await act(async () => void fireEvent.click(q(`[data-call-choice="${pick}"]`)));
  if (pick === "lower")
    await act(async () => void fireEvent.change(priceBox(), { target: { value: "2,9 tỷ" } }));
  await act(async () => void fireEvent.click(button(place)));
  expect(sent).toBe(1);
  await wait(OWN_PRESS_MS + 50);
  await act(async () => view.rerender(at(5)));
  // The very call pressed again goes under its press (row mot-lan-luu-mot-dong); other words are told to look first.
  if (place === "the call mode")
    await act(
      async () =>
        void fireEvent.change(q("[data-call-field=note]"), { target: { value: "[Ghi chú]" } }),
    );
  else if (pick === "lower")
    await act(async () => void fireEvent.change(priceBox(), { target: { value: "2,85 tỷ" } }));
  else await act(async () => void fireEvent.click(q('[data-call-choice="no-answer"]')));
}

const act1 = (does: () => void) => act(async () => does());
/** A mouse or a finger on the button: down, held for `ms`, up, and the click a browser makes of it. */
async function point(place: Place, detail: number, ms = 0) {
  await act1(() => fireEvent.pointerDown(button(place)));
  if (ms > 0) await wait(ms);
  await act1(() => {
    fireEvent.pointerUp(button(place));
    fireEvent.click(button(place), { detail });
  });
}
/** Two clicks at once: `counted` as a mouse counts them; a finger's taps each count one. */
async function twice(place: Place, counted: boolean) {
  for (const detail of counted ? [1, 2] : [1, 1]) await point(place, detail);
}
/** Space on the button: a browser presses it as the key comes up, once, however long it was held. */
async function space(place: Place, ms = 0) {
  let goes = true;
  await act1(() => void (goes = fireEvent.keyDown(button(place), { key: " " })));
  for (let left = ms; left > 0; left -= 100) {
    await wait(100);
    await act1(() => void fireEvent.keyDown(button(place), { key: " ", repeat: true }));
  }
  await act1(() => {
    if (fireEvent.keyUp(button(place), { key: " " }) && goes)
      fireEvent.click(button(place), { detail: 0 });
  });
}
/** Enter on `el` presses a button as the key goes down, again at each repeat that is not stopped. */
async function enter(el: () => HTMLElement, keys: object = {}) {
  await act1(() => {
    const on = el();
    const goes = fireEvent.keyDown(on, { key: "Enter", ...keys });
    if (goes && on.tagName === "BUTTON" && !("ctrlKey" in keys)) fireEvent.click(on, { detail: 0 });
  });
}
/** Held for longer than the pause of a second press. */
async function hold(el: () => HTMLElement, keys: object = {}) {
  for (let i = 0; i < 4; i += 1) {
    if (i > 0) await wait(OWN_PRESS_MS / 3 + 20);
    await enter(el, { ...keys, repeat: i > 0 });
  }
}
async function enterTwice(el: () => HTMLElement, keys: object = {}) {
  for (let i = 0; i < 2; i += 1) {
    await enter(el, keys);
    await act1(() => void fireEvent.keyUp(el(), { key: "Enter", ...keys }));
  }
}
const LONG = OWN_PRESS_MS + 100;
const CTRL = { ctrlKey: true };
const callBox = () => q("[data-slot=call-result]");
/** Every way to press «Lưu» × twice at once, held × both places: a way that is missing here is a way through. */
const PRESSES: Record<
  string,
  { places: Place[]; pick?: string; go: (place: Place) => Promise<void> }
> = {
  "a double click": { places: PLACES, go: (place) => twice(place, true) },
  "a second click held, then let go": {
    places: PLACES,
    go: async (place) => {
      await point(place, 1);
      await point(place, 2, LONG);
    },
  },
  "a double tap": { places: PLACES, go: (place) => twice(place, false) },
  "a second tap held, then let go": {
    places: PLACES,
    go: async (place) => {
      await point(place, 1);
      await point(place, 1, LONG);
    },
  },
  "Enter held on the button": { places: PLACES, go: (place) => hold(() => button(place)) },
  "Enter pressed twice at once": {
    places: PLACES,
    go: (place) => enterTwice(() => button(place)),
  },
  "Space pressed twice at once": {
    places: PLACES,
    go: async (place) => {
      await space(place);
      await space(place);
    },
  },
  "a second Space held, then let go": {
    places: PLACES,
    go: async (place) => {
      await space(place);
      await space(place, LONG);
    },
  },
  "Enter held in the price": {
    places: ["the result sheet"],
    pick: "lower",
    go: () => hold(priceBox),
  },
  "Enter pressed twice in the price": {
    places: ["the result sheet"],
    pick: "lower",
    go: () => enterTwice(priceBox),
  },
  // The sheet has no such key: there it is Enter in the price, as a browser sends it.
  "Ctrl and Enter held": {
    places: PLACES,
    pick: "lower",
    go: (place) => hold(place === "the call mode" ? callBox : priceBox, CTRL),
  },
  "Ctrl and Enter pressed twice": {
    places: PLACES,
    pick: "lower",
    go: (place) => enterTwice(place === "the call mode" ? callBox : priceBox, CTRL),
  },
};
const cells = Object.entries(PRESSES).flatMap(([press, { places }]) =>
  places.map((place) => ({ place, press })),
);

describe("the press that brings «look first» up does not answer it", () => {
  it.each(cells)("$place: $press sends nothing", async ({ place, press }) => {
    const { pick, go } = PRESSES[press]!;
    await afterLost(place, pick);
    await go(place);
    expect(says()).toContain(LOOK);
    expect(sent, "one press brought the sentence up and went past it").toBe(1);
  });

  it.each(PLACES)("control: %s, a press made after reading it sends", async (place) => {
    await afterLost(place);
    await twice(place, true);
    await wait(OWN_PRESS_MS + 50);
    await act(async () => void fireEvent.click(button(place), { detail: 1 }));
    expect(sent).toBe(2);
  });
});

describe("once something typed took the sentence away, the next press is a new one", () => {
  it.each(PLACES)("%s: another price, saved at once", async (place) => {
    await afterLost(place, "lower");
    await point(place, 1);
    expect(says()).toContain(LOOK);
    await act1(() => void fireEvent.change(priceBox(), { target: { value: "2,8 tỷ" } }));
    expect(says()).toBe("");
    await point(place, 1);
    expect(sent, "a press after a new price was held back").toBe(2);
  });
});

describe("pressed twice at once, a save is written once", () => {
  /** A price is typed and nothing has gone wrong yet; `slow`: the answer comes after the second press. */
  async function ready(place: Place, slow: boolean) {
    const door: ListingSaveDoor = {
      save: () => {
        sent += 1;
        return slow ? new Promise(() => {}) : Promise.resolve({ kind: "conflict" });
      },
    };
    render(
      <SessionRoles roles={["ListAgent"]}>
        {place === "the call mode" ? (
          <CallMode
            listing={listing(4)}
            unitName="[Toà] · A-01"
            w={w}
            many={false}
            door={door}
            readsHistory={false}
          />
        ) : (
          <CallResultPanel
            listing={listing(4)}
            unitName="[Toà] · A-01"
            words={w}
            door={door}
            open
            onClose={() => {}}
            onDone={() => {}}
          />
        )}
      </SessionRoles>,
    );
    await act(async () => {});
    await act1(() => void fireEvent.click(q('[data-call-choice="lower"]')));
    await act1(() => void fireEvent.change(priceBox(), { target: { value: "2,9 tỷ" } }));
  }
  const retype = (price: string) =>
    act1(() => void fireEvent.change(priceBox(), { target: { value: price } }));
  const ways = PLACES.flatMap((place) =>
    [true, false].flatMap((slow) => [true, false].map((mouse) => ({ place, slow, mouse }))),
  );

  it.each(ways)("$place, nothing typed again (slow $slow, mouse $mouse)", async (way) => {
    await ready(way.place, way.slow);
    await twice(way.place, way.mouse);
    expect(sent, "a double press wrote the call twice").toBe(1);
  });

  it.each(ways)("$place, after another price (slow $slow, mouse $mouse)", async (way) => {
    await ready(way.place, way.slow);
    // The question about a far price is up, then a new price takes it away: the pause is over, the double press is not.
    await retype("1 tỷ");
    await point(way.place, 1);
    expect(sent).toBe(0);
    await retype("2,8 tỷ");
    await twice(way.place, way.mouse);
    expect(sent, "a double press after a new price wrote the call twice").toBe(1);
  });
});

describe("an ordinary press of Space still saves", () => {
  it.each(PLACES.flatMap((place) => [0, LONG].map((ms) => ({ place, ms }))))(
    "$place, held $ms ms, after reading",
    async ({ place, ms }) => {
      await afterLost(place);
      await space(place, ms);
      expect(says()).toContain(LOOK);
      expect(sent).toBe(1);
      await wait(OWN_PRESS_MS + 50);
      await space(place, ms);
      expect(sent, "a press of its own was held back").toBe(2);
    },
  );
});

describe("the press that asks about a price far from the one before does not confirm it", () => {
  /** A price far from the one before is typed, nothing is pressed yet. */
  async function typed(place: Place) {
    const door: ListingSaveDoor = {
      save: async () => {
        sent += 1;
        return { kind: "conflict" };
      },
    };
    render(
      <SessionRoles roles={["ListAgent"]}>
        {place === "the call mode" ? (
          <CallMode
            listing={listing(4)}
            unitName="[Toà] · A-01"
            w={w}
            many={false}
            door={door}
            readsHistory={false}
          />
        ) : (
          <CallResultPanel
            listing={listing(4)}
            unitName="[Toà] · A-01"
            words={w}
            door={door}
            open
            onClose={() => {}}
            onDone={() => {}}
          />
        )}
      </SessionRoles>,
    );
    await act(async () => {});
    await act(async () => void fireEvent.click(q('[data-call-choice="lower"]')));
    await act(async () => void fireEvent.change(priceBox(), { target: { value: "1 tỷ" } }));
  }
  const confirm = () => screen.getByRole("button", { name: C.confirmPrice });

  it.each(cells)("$place: $press sends nothing", async ({ place, press }) => {
    await typed(place);
    await PRESSES[press]!.go(place);
    expect(sent, "the press that asked about the price confirmed it").toBe(0);
    expect(confirm()).toBeTruthy();
  });

  it.each(PLACES)("control: %s, the button that confirms sends", async (place) => {
    await typed(place);
    await act(async () => void fireEvent.click(button(place), { detail: 1 }));
    await wait(OWN_PRESS_MS + 50);
    await act(async () => void fireEvent.click(confirm(), { detail: 1 }));
    expect(sent).toBe(1);
  });

  // The second layer: whatever the pause, «Lưu» in the call mode and Enter in the price of the sheet only ask again. With
  // the guard of own-press.ts gone these ways still confirm nothing, and the cells above stay green; with both gone, red.
  it("the result sheet: Enter in the price after the pause asks again, only the button confirms", async () => {
    await typed("the result sheet");
    await enterTwice(priceBox);
    await wait(OWN_PRESS_MS + 50);
    await enter(priceBox);
    expect(sent, "Enter in the price confirmed what was asked").toBe(0);
    expect(confirm()).toBeTruthy();
  });

  it("the call mode: «Lưu» pressed again after the pause asks again, the button that confirms is another one", async () => {
    await typed("the call mode");
    await act(async () => void fireEvent.click(button("the call mode"), { detail: 1 }));
    await wait(OWN_PRESS_MS + 50);
    await act(async () => void fireEvent.click(button("the call mode"), { detail: 1 }));
    expect(sent).toBe(0);
    expect(button("the call mode")).not.toBe(confirm());
  });
});
