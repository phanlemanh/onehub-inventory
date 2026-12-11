// Row 14a (ghi-cuoc-goi) in the database: the table `owner_calls` (migration 034) and the server's one save of a call.
// Through the identity module's door, withCompany, under the API role, on this lane's Postgres. Company A holds LA, BA,
// TL, CA; B holds X and Y (CompanyAdmin).
import { afterEach, describe, expect, it, vi } from "vitest";

import { removeImportListings } from "@/modules/listings/create";

import { asPerson, dropWorld, world, type World } from "./bang-quyen-world";

// The handlers import server doors; outside Next.js their "server-only" guard has nothing to guard.
vi.mock("server-only", () => ({}));

const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});

async function callWorld(suffix: string) {
  const w = await world(`goi_${suffix}_${process.pid}`);
  worlds.push(w);
  return w;
}

describe("hoan-tac-giu-can-co-cuoc-goi (AC-8, Hỏi-8)", () => {
  it("undoing an import keeps a version-1 listing that has a call, names it, and keeps its calls", async () => {
    const w = await callWorld("hoan_tac");
    const runId = crypto.randomUUID();
    await w.db.owner.query(
      `insert into import_runs (id, company_id, imported_by, list_agent_user_id, file_name, signature, row_count)
       values ($1, $2, $3, $3, 'mau.xlsx', '{a}', 2)`,
      [runId, w.A, w.id.LA],
    );
    const [called, untouched] = [crypto.randomUUID(), crypto.randomUUID()];
    for (const id of [called, untouched])
      await w.db.owner.query(
        `insert into listings (id, company_id, standard_status, list_agent_user_id, list_agent_full_name, import_run_id)
         values ($1, $2, 'Active', $3, '[Tên]', $4)`,
        [id, w.A, w.id.LA, runId],
      );
    await w.db.owner.query(
      `insert into owner_calls (company_id, listing_id, outcome, caller_user_id, caller_roles)
       values ($1, $2, 'NoAnswer', $3, '{ListAgent}')`,
      [w.A, called, w.id.LA],
    );

    const out = await asPerson(w, "LA", w.A, async (c) => {
      const r = await removeImportListings(c, runId);
      const calls = await c.query(
        "select count(*)::int as n from owner_calls where listing_id = $1",
        [called],
      );
      return { ...r, calls: (calls.rows[0] as { n: number }).n };
    });

    expect(out.removed, "hoan-tac-giu-can-co-cuoc-goi: căn chưa ai đụng phải được gỡ").toEqual([
      untouched,
    ]);
    expect(out.kept, "hoan-tac-giu-can-co-cuoc-goi: căn đã có cuộc gọi bị gỡ").toEqual([called]);
    expect(out.calls, "hoan-tac-giu-can-co-cuoc-goi: cuộc gọi mất theo lần gỡ").toBe(1);
  });
});
