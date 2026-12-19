// DT-3 (hom-nay-nhac-coc-va-tam-ngung), E10: the price of reading the reminder marks. One list agent keeps 300 units in
// Pending or Hold and the event log holds 5,000 events for them: Today reads under the application's role in under 300 ms
// (median of five), and the status-event read uses listing_events_listing_idx. Above the line the row needs a migration
// (contract, Notes). Test data only.
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import type { DbClient } from "@/modules/identity/server";
import { readToday } from "@/modules/listings/today-read";

import { asPerson, dropWorld, world, type World } from "./bang-quyen-world";

vi.mock("server-only", () => ({}));

const UNITS = 300;
const EVENTS = 5_000;
const CEILING_MS = 300;
const RUNS = 5;

let w: World;

beforeAll(async () => {
  w = await world(`nhac_coc_gia_${process.pid}`);
  const o = w.db.owner;
  await o.query(
    "insert into catalog_nodes (slug, node_type, name) values ('mau-nhac', 'project', '[MAU] Nhắc')",
  );
  await o.query(
    "insert into catalog_buildings (building_key, subdivision_key, building_name, upi) values ('bld_00000000000000000000009977', 'mau-nhac', '[MAU] Toà nhắc', 'upi-nhac')",
  );
  await o.query(
    `insert into catalog_units (unit_key, upi, subdivision_key, building_key, building_name, unit_number, property_type,
                                property_sub_type, living_area, bedrooms_total)
     select 'unt_' || lpad(g::text, 26, '0'), 'upi-nhac-' || g, 'mau-nhac', 'bld_00000000000000000000009977',
            '[MAU] Toà nhắc', 'N-' || g, 'Residential', 'Condominium', 70, 2
       from generate_series(1, $1::int) g`,
    [UNITS],
  );
  await o.query(
    `insert into listings (id, company_id, standard_status, list_price, list_agent_user_id, list_agent_full_name,
                           original_entry_timestamp)
     select ('00000000-0000-4000-8000-' || lpad(g::text, 12, '0'))::uuid, $1,
            case when g % 2 = 0 then 'Pending' else 'Hold' end, 3000000000, $2, '[Tên] LA',
            now() - make_interval(days => 400)
       from generate_series(1, $3::int) g`,
    [w.A, w.id.LA, UNITS],
  );
  await o.query(
    `insert into listing_units (listing_id, company_id, upi, open)
     select ('00000000-0000-4000-8000-' || lpad(g::text, 12, '0'))::uuid, $1, 'upi-nhac-' || g, true
       from generate_series(1, $2::int) g`,
    [w.A, UNITS],
  );
  // 5,000 events spread over the 300 units: status changes back and forth, and price-only events.
  await o.query(
    `insert into listing_events (company_id, listing_id, kind, change, actor_user_id, actor_roles, occurred_at)
     select $1, ('00000000-0000-4000-8000-' || lpad((1 + g % $3::int)::text, 12, '0'))::uuid,
            case when g % 3 = 0 then 'PriceChanged' else 'StatusChanged' end,
            case when g % 3 = 0 then '{}'::jsonb
                 else jsonb_build_object('standardStatus', jsonb_build_object('from', 'Active',
                        'to', case when g % 2 = 0 then 'Pending' else 'Hold' end)) end,
            $2, '{ListAgent}', now() - make_interval(days => g % 90)
       from generate_series(1, $4::int) g`,
    [w.A, w.id.LA, UNITS, EVENTS],
  );
  await o.query("analyze listing_events");
  await o.query("analyze owner_calls");
}, 180_000);

afterAll(async () => {
  if (w) await dropWorld(w);
});

describe("price of the reminder read (DT-3, E10)", () => {
  it("gia: 300 units and 5,000 events read under 300 ms, on the event index", async () => {
    const times: number[] = [];
    let statusSql: { text: string; params: unknown[] } | undefined;
    for (let i = 0; i < RUNS; i++) {
      await asPerson(w, "LA", w.A, async (c) => {
        const spy: DbClient = {
          release: () => c.release(),
          query: (text, params) => {
            if (/from listing_events/.test(text)) statusSql = { text, params: params ?? [] };
            return c.query(text, params);
          },
        };
        const started = performance.now();
        const today = await readToday(spy, w.id.LA, new Date());
        times.push(performance.now() - started);
        expect(today.queue.reminders?.kept).toBe(UNITS);
      });
    }
    const median = [...times].sort((a, b) => a - b)[Math.floor(RUNS / 2)]!;
    console.log(`gia: ${UNITS} căn, ${EVENTS} việc, trung vị ${Math.round(median)} ms`);
    expect(median, "reminder clock read per listing").toBeLessThan(CEILING_MS);

    expect(statusSql, "gia: the status events were not read").toBeDefined();
    const plan = await asPerson(w, "LA", w.A, async (c) => {
      const { rows } = await c.query(`explain ${statusSql!.text}`, statusSql!.params);
      return (rows as { "QUERY PLAN": string }[]).map((r) => r["QUERY PLAN"]).join("\n");
    });
    expect(plan, "gia: the status-event read does not use listing_events_listing_idx").toContain(
      "listing_events_listing_idx",
    );
  });
});
