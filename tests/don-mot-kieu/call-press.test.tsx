// @vitest-environment jsdom
// Row NQ-C, AC-6: the press that brings a sentence or a question up does not answer it. A double click, a double tap or
// Enter held down on «Lưu» ran through «look at the history first» and kept a second call; the button that confirms a
// price far from the one before stood where «Lưu» had just been pressed, with the focus on it.
// jsdom presses no button from a key and counts no clicks: `hold` and `twice` send what a browser sends.
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { LABELS, type ConceptCode } from "@/generated/labels";
import { defaultFeeSchedule } from "@/modules/company-config";
import { SessionRoles } from "@/modules/identity/ui";
import type { ListingSaveDoor, SaveOutcome } from "@/modules/listings/save-door";
import { CALL_COPY as C, callFailed } from "@/modules/listings/ui/record-parts/call-copy";
import { LostCallMemory } from "@/modules/listings/ui/record-parts/call-lost";
import { CallMode } from "@/modules/listings/ui/record-parts/call-mode";
import { CallResultPanel } from "@/modules/listings/ui/record-parts/call-result";
import { OWN_PRESS_MS } from "@/modules/listings/ui/record-parts/own-press";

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
  vi.unstubAllGlobals();
});

type Place = "the call mode" | "the result sheet";
const PLACES: Place[] = ["the call mode", "the result sheet"];
const q = <T extends Element = HTMLElement>(selector: string) =>
  document.querySelector<T>(selector)!;
const button = (place: Place) =>
  place === "the call mode"
    ? q("[data-slot=call-save]")
    : screen.getByRole("button", { name: C.save });
const priceBox = () =>
  q<HTMLInputElement>('[data-call-field="price"], [data-slot=call-result] input');
const says = () => q("[data-slot=call-problem], [data-slot=call-failed]")?.textContent ?? "";
const wait = (ms: number) => act(() => new Promise<void>((done) => setTimeout(done, ms)));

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
}

/** Two clicks at once: `counted` as a mouse counts them; a finger's taps each count one. */
async function twice(place: Place, counted: boolean) {
  for (const detail of counted ? [1, 2] : [1, 1])
    await act(async () => void fireEvent.click(button(place), { detail }));
}
/** Enter held down on `el`, for longer than the pause of a second press; a button is pressed by each one not stopped. */
async function hold(el: () => HTMLElement, keys: object = {}) {
  for (let i = 0; i < 4; i += 1) {
    if (i > 0) await wait(OWN_PRESS_MS / 3 + 20);
    await act(async () => {
      const on = el();
      const goes = fireEvent.keyDown(on, { key: "Enter", repeat: i > 0, ...keys });
      if (goes && on.tagName === "BUTTON" && Object.keys(keys).length === 0)
        fireEvent.click(on, { detail: 0 });
    });
  }
}
const PRESSES: Record<
  string,
  { places: Place[]; pick?: string; go: (place: Place) => Promise<void> }
> = {
  "a double click": { places: PLACES, go: (place) => twice(place, true) },
  "a double tap": { places: PLACES, go: (place) => twice(place, false) },
  "Enter held on the button": { places: PLACES, go: (place) => hold(() => button(place)) },
  "Enter pressed twice at once": {
    places: PLACES,
    go: async (place) => {
      for (let i = 0; i < 2; i += 1)
        await act(async () => {
          if (fireEvent.keyDown(button(place), { key: "Enter" }))
            fireEvent.click(button(place), { detail: 0 });
        });
    },
  },
  "Enter held in the price": {
    places: ["the result sheet"],
    pick: "lower",
    go: () => hold(priceBox),
  },
  "Ctrl and Enter held": {
    places: ["the call mode"],
    go: () => hold(() => q("[data-slot=call-result]"), { ctrlKey: true }),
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

describe("a price far from the one before", () => {
  async function asked() {
    const save = vi.fn<ListingSaveDoor["save"]>(async () => ({ kind: "conflict" }));
    render(
      <SessionRoles roles={["ListAgent"]}>
        <CallResultPanel
          listing={listing(4)}
          unitName="[Toà] · A-01"
          words={w}
          door={{ save }}
          open
          onClose={() => {}}
          onDone={() => {}}
        />
      </SessionRoles>,
    );
    await act(async () => void fireEvent.click(q('[data-call-choice="lower"]')));
    await act(async () => void fireEvent.change(priceBox(), { target: { value: "1 tỷ" } }));
    const pressed = screen.getByRole("button", { name: C.save });
    pressed.focus();
    await act(async () => void fireEvent.click(pressed, { detail: 1 }));
    return { save, pressed, confirm: screen.getByRole("button", { name: C.confirmPrice }) };
  }

  it("the button that confirms is another one: «Lưu» stays where it was pressed, and keeps the focus", async () => {
    const { pressed, confirm } = await asked();
    expect(confirm, "the pressed button turned into the one that confirms").not.toBe(pressed);
    expect(pressed.isConnected).toBe(true);
    expect(pressed.textContent).toBe(C.save);
    expect(q('[data-slot="sheet-footer"]').contains(confirm), "it stands in the row of «Lưu»").toBe(
      false,
    );
    expect(document.activeElement).toBe(pressed);
  });

  it("the second click of a double click, on the same spot, does not confirm", async () => {
    const { save, pressed } = await asked();
    await act(async () => void fireEvent.click(pressed, { detail: 2 }));
    expect(save).not.toHaveBeenCalled();
  });

  it("control: the button that confirms sends", async () => {
    const { save, confirm } = await asked();
    await act(async () => void fireEvent.click(confirm, { detail: 1 }));
    expect(save).toHaveBeenCalledTimes(1);
  });
});
