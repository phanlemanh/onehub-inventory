// @vitest-environment jsdom
// Record don-mot-khoi-mot-kieu (row NQ-C), E7: three days the screens cut out of a string now go through formatDate, in
// Vietnam time. The shapes below are what the server sends; tests/db/don-mot-kieu.db.test.ts reads them from Postgres.
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { CONTACTS_COPY } from "@/modules/contacts/ui/contacts-copy";
import { logView } from "@/modules/identity";
import { SessionRoles } from "@/modules/identity/ui";
import { IMPORT_COPY } from "@/modules/imports/ui/copy";
import { ImportWizard } from "@/modules/imports/ui/import-wizard";

import { MOMENTS, sameDay } from "./moments";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: () => {}, refresh: () => {}, replace: () => {} }),
  usePathname: () => "/import",
  useSearchParams: () => new URLSearchParams(),
}));
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("days in Vietnam time, one way of writing (AC-8)", () => {
  it.each(MOMENTS)("the recent imports: %s reads %s", async (createdAt, wanted) => {
    const run = { id: "r1", fileName: "tep.csv", status: "done", createdCount: 3, keptCount: 0 };
    vi.stubGlobal("fetch", async () => Response.json([{ ...run, createdAt }]));
    render(
      <SessionRoles roles={["ListAgent"]}>
        <ImportWizard />
      </SessionRoles>,
    );
    const line = (await screen.findByText("tep.csv")).closest("li")!;
    sameDay(line.textContent, wanted);
  });

  it("an import taken back says so in place of its day", async () => {
    const run = { id: "r1", fileName: "tep.csv", status: "undone", createdCount: 3, keptCount: 0 };
    vi.stubGlobal("fetch", async () => Response.json([{ ...run, createdAt: MOMENTS[0][0] }]));
    render(
      <SessionRoles roles={["ListAgent"]}>
        <ImportWizard />
      </SessionRoles>,
    );
    const line = (await screen.findByText("tep.csv")).closest("li")!;
    expect(line.textContent).toContain(IMPORT_COPY.undoneShort);
    expect(line.textContent).not.toMatch(/\d{2}\/\d{2}\/\d{4}/);
  });

  it("the log: the day a fee schedule was set", () => {
    const entry = {
      id: 1,
      at: MOMENTS[0][0],
      actor: null,
      actorRoles: null,
      kind: "config",
      subjectUser: null,
      rolesBefore: null,
      rolesAfter: null,
      part: "fees",
      change: "set",
      item: "2026-12-24",
      revealFrom: null,
      unitCode: null,
    } as const;
    sameDay(JSON.stringify(logView(entry, new Map()).sentence), "24/12/2026");
  });

  it("the reminder of an erase request", () => {
    const said = CONTACTS_COPY.erase.unfinished({ left: 1, more: false, since: "2026-12-24" });
    sameDay(said, "24/12/2026");
    expect(CONTACTS_COPY.erase.unfinished({ left: 1, more: false })).not.toMatch(/ngày|—/);
  });
});
