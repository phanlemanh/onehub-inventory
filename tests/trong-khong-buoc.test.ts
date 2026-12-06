// Row VP13: a region the screen register declares without a next step (`trong_khong_buoc`) must cite a line of the
// design decisions ledger. Held here, in `make check`, so the browser suite never reads the ledger (it is not an input
// of e2e-db; tests/ci-yml-patch.test.ts, AC-3).
// decision:empty-state-actions
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { loadRegister, REPO_ROOT, type Screen } from "../tools/e2e_templates/register";

/** The ids of the design decisions ledger, read the way tools/design_check.py reads it: one `  - id:` per line. */
function decisionIds(text: string): Set<string> {
  return new Set([...text.matchAll(/^ {2}- id: (\S+)$/gm)].map((m) => m[1]!));
}

/** Every declared region whose decision id is not a line of the ledger. */
function unknownDecisions(screens: readonly Screen[], ids: ReadonlySet<string>): string[] {
  return screens.flatMap((s) =>
    (s.trong_khong_buoc ?? [])
      .filter((d) => !ids.has(d.so))
      .map((d) => `${s.id}: trong_khong_buoc dan dong so khong co: ${d.so}`),
  );
}

const LEDGER = readFileSync(join(REPO_ROOT, "design/decisions.yaml"), "utf8");

describe("vùng trống khai không bước tiếp dẫn một dòng sổ có thật (hàng VP13)", () => {
  const screens = loadRegister().screens;

  it("every declared region cites a decision the ledger holds, and there is at least one", () => {
    expect(screens.flatMap((s) => s.trong_khong_buoc ?? []).length).toBeGreaterThan(0);
    expect(unknownDecisions(screens, decisionIds(LEDGER))).toEqual([]);
  });

  it("break: the cited line taken out of the ledger is named", () => {
    const ids = decisionIds(LEDGER);
    expect(ids.has("empty-state-actions")).toBe(true);
    ids.delete("empty-state-actions");
    expect(unknownDecisions(screens, ids)).toContain(
      "company-layer: trong_khong_buoc dan dong so khong co: empty-state-actions",
    );
  });
});
