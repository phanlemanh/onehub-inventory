// @vitest-environment jsdom
// Row BL-1, AC-10: long walks through the inventory's history, by chance but the same ones each time: what no list of
// orders thought of. What holds after each step is in history-page.tsx.
import { cleanup } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

import { DID, DOES, NAVIGATION, leaveOpenRecord, useShown, wrong } from "./history-page";

vi.mock("next/navigation", () => ({
  useSearchParams: () => useShown(),
}));
vi.mock("@/components/candidate/data-region", async () => ({
  onRecordAddress: (await import("@/components/candidate/record-panel")).onRecordAddress,
  leaveOpenRecord: (go: () => void) => leaveOpenRecord(go),
}));
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const LENGTH = 12;
const WALKS = 8_000;

/** The same numbers for the same seed (mulberry32). */
function chance(seed: number): () => number {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// An older browser does not say which step it is at, nor that it goes to another one before the router hears of it.
const BROWSERS = {
  "a newer browser": NAVIGATION,
  "an older browser": undefined,
};
it.each(Object.entries(BROWSERS))(
  `${WALKS} walks of up to ${LENGTH} steps, %s`,
  async (_, own) => {
    vi.stubGlobal("navigation", own);
    const names = Object.keys(DOES);
    const next = chance(20261227);
    DID.clear();
    const bad: string[] = [];
    let walked = 0;
    for (let i = 0; i < WALKS; i++) {
      const walk = Array.from({ length: LENGTH }, () => names[Math.floor(next() * names.length)]!);
      const what = await wrong(walk, true);
      walked++;
      if (what) bad.push(`${walk.join("; ")} → ${what}`);
    }
    const such = bad.slice(0, 2).join(" | ");
    expect(bad.length, `${bad.length} walks wrong, such as: ${such}`).toBe(0);
    // An older browser: what the frame asks at Forward or over two steps is not walked (`canAsk`), and few walks happen
    // on the grid's own question there: history.test.tsx has it.
    // In either, three steps in a row with one unit open and other filters do not come by chance: history.test.tsx too.
    const left = names.filter((name) =>
      (own ? /asked by the list/ : /asked at (Forward|Back twice)|asked by the list/).test(name),
    );
    expect(walked).toBe(WALKS);
    expect(names.filter((name) => !DID.has(name) && !left.includes(name))).toEqual([]);
  },
  // Only for a hung walk: beside the whole suite a case takes about ten times as long as alone.
  180_000,
);
