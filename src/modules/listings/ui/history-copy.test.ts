// Row 18d, eval E10 (AC-6): a KeeperChanged line of the unit's history reads as the action that made it, claim or
// change, from the page's words table; under it the role and the moment, never a person's name or id (Hỏi-3).
import { describe, expect, it } from "vitest";

import { LABELS } from "@/generated/labels";
import { formatDateTime } from "@/lib/format";

import { HISTORY_COPY } from "./history-copy";
import { historyLines, wordsOf, type HistoryBody } from "./record-parts/history";

/** The sample words table a page would pass (the preferred labels), so the test reads no company-config. */
const WORDS: Record<string, string> = Object.fromEntries(
  Object.entries(LABELS).map(([code, l]) => [code, (l as { pref: string }).pref]),
);
const w = wordsOf(WORDS);

const P = "00000000-0000-4000-8000-0000000000a1";
const Q = "00000000-0000-4000-8000-0000000000a2";
const AT = "2026-12-18T09:30:00Z";

const body = (via: string, from: string | null, to: string | null): HistoryBody => ({
  events: [
    {
      kind: "KeeperChanged",
      change: { from, to, via, name: "[Tên] Q" },
      actorRoles: ["TeamLead"],
      isMe: false,
      occurredAt: AT,
      listingNumber: 1,
    },
  ],
  calls: [],
  startedOn: null,
  truncated: false,
});

describe("KeeperChanged", () => {
  it("via claim reads as the claim action's word", () => {
    expect(HISTORY_COPY.keeper("claim", w)).toBe(WORDS.ClaimListing);
  });

  it("via change reads as the change action's word, and so does an unknown via", () => {
    expect(HISTORY_COPY.keeper("change", w)).toBe(WORDS.ChangeListAgent);
    expect(HISTORY_COPY.keeper(undefined, w)).toBe(WORDS.ChangeListAgent);
  });

  it("the two words differ, so a claim line never reads as a change line", () => {
    expect(WORDS.ClaimListing).not.toBe(WORDS.ChangeListAgent);
    expect(WORDS.ClaimListing).toBeTruthy();
    expect(WORDS.ChangeListAgent).toBeTruthy();
  });

  it("a history line carries the action as its title, the role and moment under it, and no name or id", () => {
    for (const [via, from, to, word] of [
      ["claim", null, P, WORDS.ClaimListing],
      ["change", P, Q, WORDS.ChangeListAgent],
    ] as const) {
      const [line] = historyLines(body(via, from, to), w, false);
      expect(line!.title).toBe(word);
      expect(line!.meta).toBe(`${WORDS.TeamLead} · ${formatDateTime(AT)}`);
      expect(line).not.toHaveProperty("detail");
      const text = JSON.stringify({ title: line!.title, meta: line!.meta });
      for (const leak of ["[Tên]", P, Q]) expect(text).not.toContain(leak);
    }
  });
});
