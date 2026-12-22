// @vitest-environment jsdom
// Row DT-9 (ma-can-khong-co-day) carries the lock of row NT-D: while an import of the company has its units, adding one and matching the
// waiting ones can take a while. The two screens that said nothing of it say so in words (rule (e), owner 27/11), take no
// second press, and leave the keyboard where it stands.
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { label } from "@/modules/company-config";
import { LAYER_COPY } from "@/modules/company-config/ui/copy";
import { CompanyLayerScreen } from "@/modules/company-config/ui/layer-screen";
import { SessionRoles } from "@/modules/identity/ui";
import { AddRow } from "@/modules/listings/ui/add-row";
import { ADD_ROW_COPY } from "@/modules/listings/ui/add-row-copy";
import { RECORD_COPY } from "@/modules/listings/ui/record-copy";

import { tallGridViewport } from "./virtual-viewport";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: () => {}, push: () => {} }) }));

/** A server whose write at `door` answers only when it is let go. */
function slowDoor(door: string, reads: (url: string) => unknown, answer: () => Response) {
  let presses = 0;
  let letGo!: () => void;
  const held = new Promise<void>((r) => (letGo = r));
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init?: RequestInit) => {
      if ((init?.method ?? "GET") !== "POST" || !url.endsWith(door))
        return Response.json(reads(url));
      presses += 1;
      await held;
      return answer();
    }),
  );
  return { presses: () => presses, letGo: () => act(async () => letGo()) };
}

beforeAll(() => {
  window.matchMedia ??= ((query: string) => ({
    matches: false,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  })) as unknown as typeof window.matchMedia;
  tallGridViewport();
  Element.prototype.getAnimations ??= () => [];
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const live = (words: string) => screen.getByText(words).closest("[aria-live=polite]");

describe("khoa khop · a press that has to wait says so", () => {
  it("adding a unit: the row reads «Đang lưu…» until the answer, and a second Enter sends nothing", async () => {
    const code = "KG1-10";
    const door = slowDoor(
      "/api/v1/listings",
      () => ({ code, units: [{ kind: "pending", pendingId: "p1", rawCode: code }], near: [] }),
      () => Response.json({ id: "l1", code }, { status: 201 }),
    );
    render(
      <SessionRoles roles={["ListAgent"]}>
        <AddRow
          ctx={{ rowIds: new Set(), shownIds: new Set() } as never}
          draftOnly={false}
          onAdded={() => {}}
          onPasteBlock={() => {}}
        />
      </SessionRoles>,
    );
    const input = screen.getByRole("combobox", { name: ADD_ROW_COPY.rowName() });
    act(() => input.focus());
    fireEvent.change(input, { target: { value: code } });
    await waitFor(() => expect(screen.getByRole("option")).toBeTruthy());
    const enter = () => act(async () => void fireEvent.keyDown(input, { key: "Enter" }));
    await enter();
    expect(live(RECORD_COPY.saving), "nothing says the add is waiting").toBeTruthy();
    expect(document.activeElement).toBe(input);
    await enter();
    expect(door.presses(), "a second press was sent").toBe(1);
    await door.letGo();
    expect(screen.queryByText(RECORD_COPY.saving)).toBeNull();
    expect(live(ADD_ROW_COPY.added(code))).toBeTruthy();
    expect(document.activeElement).toBe(input);
  });

  it("matching the waiting units: the button reads «Đang khớp…», is off, and keeps the focus", async () => {
    const door = slowDoor(
      "/pending-units/match",
      () => ({
        labels: [],
        fields: [],
        aliases: [],
        templates: [],
        projects: [],
        pendingUnits: [
          {
            id: "p1",
            rawCode: "S1.01-0501",
            unitKey: null,
            matchedAt: null,
            subdivisionKey: null,
            pendingSubdivisionId: null,
            subdivisionName: null,
          },
        ],
      }),
      () => Response.json({ matched: 1, waiting: 0 }),
    );
    render(
      <SessionRoles roles={["CompanyAdmin"]}>
        <CompanyLayerScreen part="pending-units" concepts={["Unit"]} />
      </SessionRoles>,
    );
    const button = await screen.findByRole("button", { name: label("MatchPendingUnits") });
    act(() => button.focus());
    const press = () => act(async () => void fireEvent.click(button));
    await press();
    expect(button.textContent, "nothing says the match is waiting").toBe(LAYER_COPY.matching);
    expect(live(LAYER_COPY.matching)).toBeTruthy();
    expect(button.getAttribute("aria-disabled")).toBe("true");
    // A button turned off for good loses the focus in a browser; one marked off keeps it.
    expect(button.hasAttribute("disabled"), "the focus is lost while it waits").toBe(false);
    await press();
    for (const key of ["Enter", " "])
      await act(async () => {
        fireEvent.keyDown(button, { key });
        fireEvent.keyUp(button, { key });
      });
    expect(door.presses(), "a second press was sent").toBe(1);
    await door.letGo();
    await waitFor(() => expect(button.textContent).toBe(label("MatchPendingUnits")));
    expect(button.getAttribute("aria-disabled")).not.toBe("true");
    expect(document.activeElement).toBe(button);
  });
});
