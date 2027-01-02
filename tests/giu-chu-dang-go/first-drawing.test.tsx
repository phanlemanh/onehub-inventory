// @vitest-environment jsdom
// Row NQ-E: a record keeps its frame while a sheet stands over it, and the width of the screen is read after the first
// drawing only. A sheet open by then must not keep a phone in the wide frame, and nothing of it may wait for a frame of
// the browser: the person would see the wrong one, and a press that soon would be lost. No frame ever comes here.
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { RecordPanel } from "@/components/candidate/record-panel";
import { FRAME_COPY } from "@/components/templates/frame-copy";
import type { Listing } from "@/generated/ontology";
import { label } from "@/modules/company-config";
import { CALL_COPY } from "@/modules/listings/ui/record-parts/call-copy";
import { CallResultPanel } from "@/modules/listings/ui/record-parts/call-result";

vi.mock("server-only", () => ({}));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: () => {}, push: () => {}, replace: () => {} }),
  usePathname: () => "/inventory",
  useSearchParams: () => new URLSearchParams(),
}));

const LISTING: Listing = {
  id: "l-001",
  companyId: "co-a",
  buildingName: "[Toà]",
  unitNumber: "A-01",
  standardStatus: "Active",
  listPrice: 3_000_000_000,
  listAgentKey: "agent-a",
  version: 4,
};
const wide = window.innerWidth;
const frames = vi.fn(() => 1);

beforeEach(() => {
  Element.prototype.getAnimations ??= () => [];
  Element.prototype.scrollIntoView ??= () => {};
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
  vi.stubGlobal("matchMedia", (q: string) => ({
    matches: q.includes("max-width"),
    media: q,
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
  vi.stubGlobal("requestAnimationFrame", frames);
  window.innerWidth = 360;
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  window.innerWidth = wide;
});

it("a phone's record with its sheet already open has its own frame, and asks, before any frame is drawn", async () => {
  const onClose = vi.fn();
  const footer = (
    <CallResultPanel
      listing={LISTING}
      unitName="[Toà] · A-01"
      words={label}
      open
      onClose={onClose}
      onDone={() => {}}
    />
  );
  render(
    <RecordPanel
      ids={["a"]}
      openId="a"
      onNavigate={() => {}}
      render={(id) => ({ title: id, body: null, footer })}
    />,
  );
  const layout = () =>
    document.querySelector('[data-slot="record-panel"]')?.getAttribute("data-record-layout");
  expect(layout(), "the phone has the wide frame").toBe("screen");
  const backdrop = document.querySelector<HTMLElement>('[data-slot="bottom-sheet-backdrop"]');
  expect(backdrop, "no backdrop takes the press outside").not.toBeNull();
  await act(async () => document.querySelector<HTMLElement>('[data-call-choice="lower"]')!.click());
  fireEvent.change(screen.getByLabelText(CALL_COPY.newPrice), { target: { value: "2,9 tỷ" } });
  await act(async () => {
    fireEvent.pointerDown(backdrop!);
    fireEvent.mouseDown(backdrop!);
    fireEvent.click(backdrop!);
  });
  expect(
    screen.queryByRole("alertdialog", { name: FRAME_COPY.discard.title }),
    "the press was lost",
  ).not.toBeNull();
  expect(onClose, "left without asking").not.toHaveBeenCalled();
  expect(layout(), "the frame changed under the sheet").toBe("screen");
  expect(frames, "control: a frame was waited for somewhere").toHaveBeenCalled();
});
