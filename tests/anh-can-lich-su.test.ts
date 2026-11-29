// What a photo change tells the listing's history (row 15 and row 3c): only changes anyone who sees the listing may see —
// Sendable added or removed, the cover, a move into or out of Sendable; nothing that stays inside Internal.
import { describe, expect, it } from "vitest";

import { photoEventDrafts } from "@/modules/listings/photos/photo-events";

describe("anh-can-lich-su", () => {
  it("drafts Sendable changes and the cover, never a change inside Internal", () => {
    const CASES: [Parameters<typeof photoEventDrafts>[0], string[]][] = [
      [{ kind: "added", drawer: "Sendable" }, ["added"]],
      [{ kind: "added", drawer: "Internal" }, []],
      [{ kind: "removed", drawer: "Sendable" }, ["removed"]],
      [{ kind: "removed", drawer: "Internal" }, []],
      [{ kind: "cover" }, ["cover"]],
      [{ kind: "moved", from: "Internal", to: "Sendable" }, ["moved-in"]],
      [{ kind: "moved", from: "Sendable", to: "Internal" }, ["moved-out"]],
    ];
    expect(CASES).toHaveLength(7);
    for (const [change, want] of CASES)
      expect(
        photoEventDrafts(change).map((d) => d.what),
        `anh-can-lich-su: ${JSON.stringify(change)}`,
      ).toEqual(want);
  });
});
