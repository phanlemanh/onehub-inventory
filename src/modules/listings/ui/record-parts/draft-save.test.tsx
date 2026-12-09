// @vitest-environment jsdom
// Row 12 (them-can), the draft's foot button: label SaveListing (owner, A-2, 06/12), permission createListing, busy while
// the draft saves; pressing it sends the draft through submitDraft with the browser's fetch, its network state, the record
// to open after and whether the session must choose the keeper, then puts the cursor on the first refused line (A-7).
import { cleanup, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { label } from "@/modules/company-config";

const m = vi.hoisted(() => ({
  submit: vi.fn((_: unknown) => Promise.resolve()),
  open: vi.fn(),
  focus: vi.fn(),
  refresh: vi.fn(),
  saving: false,
  required: true,
}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: m.refresh }) }));
vi.mock("./draft-submit", () => ({ submitDraft: m.submit }));
vi.mock("./draft-state", () => ({
  openSavedRecord: m.open,
  useDraft: () => ({ saving: m.saving }),
}));
vi.mock("./draft-keeper", () => ({ useKeeperRequired: () => m.required }));
vi.mock("./draft-focus", () => ({ focusFirstInvalid: m.focus }));

import { submitInBrowser, useDraftSave } from "./draft-save";

interface Sent {
  fetch: (input: string, init?: RequestInit) => Promise<Response>;
  online: () => boolean;
  open: (id: string) => void;
  keeperRequired: boolean;
}

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  vi.unstubAllGlobals();
  document.body.innerHTML = "";
});

describe("draft save button (them-can AC-1, AC-6, A-7)", () => {
  it("is the record's SaveListing button for createListing, busy while saving", () => {
    m.saving = true;
    const { result } = renderHook(() => useDraftSave());
    expect(result.current).toMatchObject({
      key: "save-listing",
      label: label("SaveListing"),
      permission: "createListing",
      busy: true,
    });
    m.saving = false;
  });

  it("sends the draft with the browser's fetch, network and keeper rule, then focuses the refused line", async () => {
    const fetch = vi.fn(() => Promise.resolve(new Response("{}")));
    vi.stubGlobal("fetch", fetch);
    vi.stubGlobal("requestAnimationFrame", (run: FrameRequestCallback) => {
      run(0);
      return 0;
    });
    document.body.innerHTML = '<div data-slot="record-panel" data-record-mode="draft"></div>';
    const { result } = renderHook(() => useDraftSave());
    result.current!.onSelect();
    await vi.waitFor(() => expect(m.focus).toHaveBeenCalledTimes(1));
    const sent = m.submit.mock.calls[0]![0] as Sent;
    expect(sent.keeperRequired).toBe(true);
    expect(sent.online()).toBe(navigator.onLine);
    await sent.fetch("/api/v1/listings", { method: "POST" });
    expect(fetch).toHaveBeenCalledWith("/api/v1/listings", { method: "POST" });
    sent.open("l-1");
    expect(m.open).toHaveBeenCalledWith("l-1", m.refresh);
    expect(m.focus).toHaveBeenCalledWith(document.querySelector('[data-slot="record-panel"]'));
  });

  it("a saved draft has left draft mode: nothing to focus", async () => {
    vi.stubGlobal("requestAnimationFrame", (run: FrameRequestCallback) => {
      run(0);
      return 0;
    });
    await submitInBrowser(() => {}, false);
    expect((m.submit.mock.calls[0]![0] as Sent).keeperRequired).toBe(false);
    expect(m.focus).not.toHaveBeenCalled();
  });
});
