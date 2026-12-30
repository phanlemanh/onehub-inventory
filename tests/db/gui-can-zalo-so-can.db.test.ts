// Row ZL-8 (gui-can-qua-zalo-cua-san, eval E3): every column a unit has, changed one at a time after the person saw the message. What
// the buyer would read, and whether the unit may go, stop the press; nothing else does. A column added later is in neither list and
// turns this red. Then the same walk while the message waits for the service, which looks at the listing's own row and no further: what
// comes from the catalog and changes in that minute goes with the words that were seen (the owner, 2026-12-26).
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { seedSampleInventory } from "./can-mau";
import { sendDoors } from "./gui-can-zalo-doors";
import { dropSendWorld, sendWorld, type SendWorld } from "./gui-can-zalo-world";
import { ABLE, code, entry, one, poll, rows } from "./hop-thu-world";
import { PERSON } from "./khach-world";

vi.mock("server-only", () => ({}));

let w: SendWorld;
let d: ReturnType<typeof sendDoors>;
/** In the middle of the message, on a unit of the catalog that has every value the text can show. */
let listing: string;
let unit: { unit_key: string; subdivision_key: string; building_key: string };
let other: { upi: string };
let units: string[];
let seen: string[];
beforeAll(async () => {
  w = await sendWorld("so_can");
  d = sendDoors(w);
  await seedSampleInventory(w.db.owner, w.A, { id: w.id[PERSON.D], name: "[Tên] D" });
  const free = await rows<{
    unit_key: string;
    upi: string;
    subdivision_key: string;
    building_key: string;
  }>(
    w,
    `select u.unit_key, u.upi, u.subdivision_key, u.building_key from catalog_units u
      where not exists (select from listing_units l where l.upi = u.upi) and u.building_name is not null
        and u.living_area is not null and u.direction_faces is not null and u.bedrooms_total is not null and u.floor ~ '^[0-9]+$'
      order by u.unit_key limit 2`,
  );
  [unit, other] = [free[0]!, free[1]!];
  listing = w.ready[1]!;
  await rows(w, "delete from listing_pending_units where listing_id = $1", [listing]);
  await rows(
    w,
    "insert into listing_units (listing_id, company_id, upi, open) values ($1, $2, $3, true)",
    [listing, w.A, free[0]!.upi],
  );
  await rows(w, "update catalog_units set floor = '12' where unit_key = $1", [unit.unit_key]);
  await rows(
    w,
    `insert into import_runs (id, company_id, imported_by, list_agent_user_id, file_name, signature, row_count)
     values (gen_random_uuid(), $1, $2, $2, 'bang.xlsx', '{ma can}', 1)`,
    [w.A, w.id[PERSON.D]],
  );
  units = [w.ready[0]!, listing, w.ready[2]!];
  seen = await d.shown(PERSON.K, units);
  expect(seen).toHaveLength(3);
});
afterAll(() => dropSendWorld(w));

const columnsOf = async (table: string) =>
  (
    await rows<{ c: string }>(
      w,
      "select column_name as c from information_schema.columns where table_schema = 'public' and table_name = $1",
      [table],
    )
  ).map(({ c }) => c);
/** The row as it is: what every case that changes something is compared with. */
const AS_IT_IS = "version = version";
/** Runs `during` with this row changed by `sql`, then puts the row back. A change that leaves the row as it was measures nothing. */
async function changed<T>(
  table: string,
  key: string,
  id: string,
  sql: string,
  during: () => Promise<T>,
): Promise<T> {
  const kept = await one<{ row: object }>(
    w,
    `select to_jsonb(t) as row from ${table} t where ${key} = $1`,
    [id],
  );
  const free = `alter table ${table} disable trigger user`;
  await rows(w, free);
  try {
    await rows(w, `update ${table} set ${sql} where ${key} = $1`, [id]);
    const { same } = await one<{ same: boolean }>(
      w,
      `select to_jsonb(t) = $2::jsonb as same from ${table} t where ${key} = $1`,
      [id, JSON.stringify(kept.row)],
    );
    expect(same && sql !== AS_IT_IS, `nothing changed: ${table} set ${sql}`).toBe(false);
    return await during();
  } finally {
    const names = (
      await rows<{ c: string }>(
        w,
        "select column_name as c from information_schema.columns where table_name = $1 and table_schema = 'public' and is_generated = 'NEVER'",
        [table],
      )
    ).map(({ c }) => c);
    await rows(
      w,
      `update ${table} t set (${names.join(", ")}) = (select ${names.map((c) => `r.${c}`).join(", ")}
         from jsonb_populate_record(null::${table}, $2) r) where ${key} = $1`,
      [id, JSON.stringify(kept.row)],
    );
    await rows(w, `alter table ${table} enable trigger user`);
  }
}

/** So that the day's share of messages is never what answers. */
const forget = async ({ taskId, entryId }: { taskId?: string; entryId?: string }) => {
  await rows(w, "delete from messaging_tasks where id = $1", [taskId]);
  await rows(w, "delete from conversation_entries where id = $1", [entryId]);
};
/** Presses while the row is changed; «goes», or what the unit is told to be. */
const after = (table: string, key: string, id: string, sql: string) =>
  changed(table, key, id, sql, async () => {
    const { status, body } = await d.press("K", w.conversations.M, units, { seen });
    if (status === 200) {
      await forget(body);
      return "goes";
    }
    expect([status, body.why], sql).toEqual([409, "units-moved"]);
    const moved = body.units!.filter((of, i) => of.gone || of.copyText !== seen[i]);
    expect(
      moved.map((of) => of.listingId),
      `another unit is said to have changed: ${sql}`,
    ).toEqual([listing]);
    return moved[0]!.gone ?? "changed";
  });

const typed = (column: string, value: string) => `${column} = ${value}, ${column}_source = 'Typed'`;
type Walk = Record<string, [change: string, says: string]>;
/** What a buyer reads of a listing, and what makes it fit to go. */
const LISTING_COUNTS: Walk = {
  standard_status: ["standard_status = 'Hold'", "not-active"],
  occupant_type: ["occupant_type = null", "not-ready"],
  legal_status: ["legal_status = null", "not-ready"],
  removed_at: ["removed_at = now(), removed_by = list_agent_user_id", "removed"],
  list_price: ["list_price = 4100000000", "changed"],
  furnished: ["furnished = 'Furnished'", "changed"],
  living_area: [typed("living_area", "191.5"), "changed"],
  floor: [typed("floor", "'2'"), "changed"],
  bedrooms_total: [typed("bedrooms_total", "9"), "changed"],
  direction_faces: [typed("direction_faces", "'Đông Bắc'"), "changed"],
  property_sub_type: [typed("property_sub_type", "'Townhouse'"), "changed"],
};
const LISTING_SILENT: Record<string, string> = {
  close_price: "close_price = 1",
  close_date: "close_date = current_date",
  withdrawn_reason: "withdrawn_reason = 'unreachable'",
  fee_inclusion: "fee_inclusion = 'Included'",
  financing: "financing = 'x'",
  custom_fields: `custom_fields = '{"x": "y"}'`,
  list_agent_user_id:
    "list_agent_user_id = (select user_id from company_members where company_id = listings.company_id and user_id <> listings.list_agent_user_id limit 1)",
  list_agent_full_name: "list_agent_full_name = '[Tên] khác'",
  original_entry_timestamp: "original_entry_timestamp = now() - interval '9 days'",
  last_confirmed_at: "last_confirmed_at = now()",
  version: "version = version + 1",
  created_at: "created_at = now() - interval '9 days'",
  updated_at: "updated_at = now()",
  price_set_at: "price_set_at = now()",
  import_run_id:
    "import_run_id = (select id from import_runs where company_id = listings.company_id limit 1)",
  lot_size_area: typed("lot_size_area", "100"),
  building_area_total: typed("building_area_total", "100"),
  lot_width: typed("lot_width", "5"),
  lot_depth: typed("lot_depth", "20"),
  lot_shape: typed("lot_shape", "'Irregular'"),
  road_frontage_type: typed("road_frontage_type", "'Car Alley'"),
  road_width: typed("road_width", "6"),
  open_sides: typed("open_sides", "2"),
  stories: typed("stories", "3"),
};
/** Never another value of the same unit; `removed_by` changes with `removed_at` only, so that case above is its own too. */
const LISTING_ITSELF = ["id", "company_id", "removed_by"];
const CATALOG_COUNTS: Walk = {
  living_area: ["living_area = 191.5", "changed"],
  floor: ["floor = '2'", "changed"],
  bedrooms_total: ["bedrooms_total = 9", "changed"],
  direction_faces: ["direction_faces = 'Đông Bắc'", "changed"],
  property_sub_type: ["property_sub_type = 'Townhouse'", "changed"],
};
const CATALOG_SILENT: Record<string, string> = {
  unit_number: "unit_number = '9999'",
  stories: "stories = 3",
  finish_level: "finish_level = case when finish_level = 'Shell' then 'Finished' else 'Shell' end",
  lot_position:
    "lot_position = case when lot_position = 'Corner' then 'Interior' else 'Corner' end",
  low_rise_type: "low_rise_type = case when low_rise_type = 'Quad' then 'Detached' else 'Quad' end",
  lot_size_area: "lot_size_area = 100",
  building_area_total: "building_area_total = 100",
  lot_width: "lot_width = 5",
  lot_depth: "lot_depth = 20",
  lot_shape: "lot_shape = 'Irregular'",
  street_name: "street_name = 'Đường khác'",
  road_frontage_type: "road_frontage_type = 'Car Alley'",
  road_width: "road_width = 6",
  open_sides: "open_sides = 2",
  street_number: "street_number = '9'",
};
/** Where the unit stands in the catalog: another one is another unit, and its project's name is asked below. */
/** The name of the building comes from its own row, asked below with that of the project. */
const CATALOG_ITSELF = [
  "building_name",
  "unit_key",
  "upi",
  "subdivision_key",
  "complex_key",
  "building_key",
  "stack_key",
  "stack",
  "property_type",
];
const sources = (columns: readonly string[]) => columns.filter((c) => c.endsWith("_source"));

describe("before the press", () => {
  it("every column of a unit is in one of the two lists", async () => {
    const own = await columnsOf("listings");
    expect(
      [
        ...Object.keys(LISTING_COUNTS),
        ...Object.keys(LISTING_SILENT),
        ...LISTING_ITSELF,
        ...sources(own),
      ].sort(),
      "a column of listings is in no list",
    ).toEqual([...own].sort());
    expect(
      [...Object.keys(CATALOG_COUNTS), ...Object.keys(CATALOG_SILENT), ...CATALOG_ITSELF].sort(),
      "a column of the catalog's units is in no list",
    ).toEqual([...(await columnsOf("catalog_units"))].sort());
  });

  it("a change that changes nothing is named, so no column passes unmeasured", async () => {
    const twice = "fee_inclusion = fee_inclusion";
    await expect(after("listings", "id", listing, twice)).rejects.toThrow(
      `nothing changed: listings set ${twice}`,
    );
  });
  it("nothing changed: it goes", async () => {
    expect(await after("listings", "id", listing, AS_IT_IS)).toBe("goes");
  });
  it.each(Object.entries(LISTING_COUNTS))("the listing's %s stops it", async (_, [sql, says]) => {
    expect(await after("listings", "id", listing, sql)).toBe(says);
  });
  it.each(Object.entries(CATALOG_COUNTS))("the catalog's %s stops it", async (_, [sql, says]) => {
    expect(await after("catalog_units", "unit_key", unit.unit_key, sql)).toBe(says);
  });
  it("the name of its building or its project stops it, and being tied to another unit", async () => {
    const { subdivision_key: slug, building_key: building } = unit;
    expect(
      await after("catalog_buildings", "building_key", building, "building_name = 'Toà khác'"),
    ).toBe("changed");
    expect(await after("catalog_nodes", "slug", slug, "name = name || ' mới'")).toBe("changed");
    expect(await after("listing_units", "listing_id", listing, `upi = '${other.upi}'`)).toBe(
      "changed",
    );
  });
  it.each(Object.entries(LISTING_SILENT))("the listing's %s does not", async (what, sql) => {
    expect(await after("listings", "id", listing, sql), `${what} stopped the message`).toBe("goes");
  });
  it.each(Object.entries(CATALOG_SILENT))("the catalog's %s does not", async (what, sql) => {
    expect(
      await after("catalog_units", "unit_key", unit.unit_key, sql),
      `${what} stopped the message`,
    ).toBe("goes");
  });
  it.each([
    ["another floor of the same band", "catalog_units", "floor = '14'"],
    ["a price that reads the same", "listings", "list_price = list_price + 1"],
  ])("%s goes: the buyer reads the same words", async (_, table, sql) => {
    const [key, id] = table === "listings" ? ["id", listing] : ["unit_key", unit.unit_key];
    expect(await after(table!, key!, id!, sql!)).toBe("goes");
  });

  it("the first unit, one in the middle and the last are all looked at", async () => {
    for (const [i, id] of units.entries()) {
      await rows(w, "update listings set list_price = list_price + 900000000 where id = $1", [id]);
      const { status, body } = await d.press("K", w.conversations.M, units, { seen });
      expect(status, `sent a unit that changed: number ${i + 1}`).toBe(409);
      expect(body.units!.findIndex((of, n) => of.copyText !== seen[n])).toBe(i);
      await rows(w, "update listings set list_price = list_price - 900000000 where id = $1", [id]);
    }
  });
});

describe("while the message waits for the service", () => {
  type Taken = { goes: boolean; why: string | null; moved: (string | null)[]; answer: string };
  /** The service asks to do this task; what came of it, unit by unit, and what the service itself was told. */
  async function take(pressed: { taskId?: string; entryId?: string }): Promise<Taken> {
    const { taskId, entryId } = pressed;
    const answer = await poll(w, { ...ABLE, claims: [taskId!] });
    const goes = answer.granted?.some((g) => g.taskId === taskId) ?? false;
    if (!goes) expect(answer.settled, "neither allowed nor ended").toContain(taskId);
    const line = await entry(w, entryId!);
    expect(line.delivery).toBe(goes ? "sending" : "not-sent");
    for (const text of seen) expect(line.text, "other words than were seen").toContain(text);
    const cards = await rows<{ moved: string | null }>(
      w,
      "select moved from conversation_cards where entry_id = $1 order by position",
      [entryId],
    );
    return {
      ...{ goes, why: line.why as string | null, moved: cards.map((c) => c.moved) },
      answer: JSON.stringify({ granted: answer.granted, settled: answer.settled }),
    };
  }
  const press = async () => {
    const { status, body } = await d.press("K", w.conversations.M, units, { seen });
    expect(status, JSON.stringify(body)).toBe(200);
    return body;
  };
  /** Pressed first, changed after; the row is as it was again at the end. */
  async function waiting(table: string, key: string, id: string, sql: string): Promise<Taken> {
    const pressed = await press();
    try {
      return await changed(table, key, id, sql, () => take(pressed));
    } finally {
      await forget(pressed);
    }
  }
  const GOES = { goes: true, why: null, moved: [null, null, null] };
  const stops = (why: string, at = 1) => ({
    ...{ goes: false, why, moved: [0, 1, 2].map((n) => (n === at ? why : null)) },
  });
  const WHY: Record<string, string> = {
    "not-active": "unit-not-active",
    // A unit in a message cannot be removed; were it gone all the same, nothing of it goes.
    removed: "unit-not-active",
    "not-ready": "unit-not-ready",
    changed: "unit-changed",
  };

  it("nothing changed: it goes", async () => {
    expect(await waiting("listings", "id", listing, AS_IT_IS)).toMatchObject(GOES);
  });
  it.each([
    ...Object.entries(LISTING_COUNTS),
    ["list_price, taken away", ["list_price = null", "not-ready"]] as const,
    ["list_price, by an amount nobody reads", ["list_price = list_price + 1", "changed"]] as const,
  ])("the listing's %s stops it, and is kept beside that unit alone", async (_, [sql, says]) => {
    const { answer: __, ...taken } = await waiting("listings", "id", listing, sql);
    expect(taken, "sent a unit that changed").toEqual(stops(WHY[says]!));
  });
  it.each(Object.entries(LISTING_SILENT))("the listing's %s does not", async (what, sql) => {
    expect(
      await waiting("listings", "id", listing, sql),
      `${what} stopped the message`,
    ).toMatchObject(GOES);
  });
  it("what the catalog says of it goes with the words that were seen", async () => {
    const counts = Object.entries(CATALOG_COUNTS).map(([column, [change]]) => [column, change]);
    const walk = [...counts, ...Object.entries(CATALOG_SILENT)] as [string, string][];
    expect(
      walk.map(([column]) => column).sort(),
      "a column of the catalog is not changed while the message waits",
    ).toEqual((await columnsOf("catalog_units")).filter((c) => !CATALOG_ITSELF.includes(c)).sort());
    for (const [, sql] of walk)
      expect(await waiting("catalog_units", "unit_key", unit.unit_key, sql), sql).toMatchObject(
        GOES,
      );
    for (const [table, key, id, sql] of [
      ["catalog_buildings", "building_key", unit.building_key, "building_name = 'Toà khác'"],
      ["catalog_nodes", "slug", unit.subdivision_key, "name = name || ' mới'"],
      ["listing_units", "listing_id", listing, `upi = '${other.upi}'`],
    ] as const)
      expect(await waiting(table, key, id, sql), sql).toMatchObject(GOES);
  });

  it("the first unit, one in the middle and the last; whoever reads the message reads which", async () => {
    for (const [at, id] of units.entries()) {
      const pressed = await press();
      await changed("listings", "id", id, "list_price = list_price + 900000000", async () => {
        const { answer: _, ...taken } = await take(pressed);
        expect(taken, `sent a unit that changed: number ${at + 1}`).toEqual(
          stops("unit-changed", at),
        );
      });
      const { body } = await d.one("K", pressed.entryId!);
      expect(body.cards.map((c) => c.moved ?? null)).toEqual(stops("unit-changed", at).moved);
      await forget(pressed);
    }
  });
  it("two of them: the message says the reason of the first, each unit its own", async () => {
    const pressed = await press();
    const taken = await changed("listings", "id", units[0]!, "legal_status = null", () =>
      changed("listings", "id", units[2]!, "standard_status = 'Hold'", () => take(pressed)),
    );
    expect(taken).toMatchObject({
      ...{ goes: false, why: "unit-not-ready" },
      moved: ["unit-not-ready", null, "unit-not-active"],
    });
    await forget(pressed);
  });
  it("a message that ends for another reason says nothing of its units", async () => {
    const pressed = await press();
    await changed("listings", "id", listing, "list_price = 4100000000", () =>
      rows(
        w,
        "update conversation_entries set delivery = 'not-sent', why = 'refused' where id = $1",
        [pressed.entryId],
      ),
    );
    const { body } = await d.one("K", pressed.entryId!);
    expect(body.cards.some((c) => c.moved)).toBe(false);
    await forget(pressed);
  });

  it("the service is told that it ended, with no reason, no unit, no number of units and no price", async () => {
    const pressed = await press();
    const { answer } = await changed("listings", "id", listing, "list_price = 4100000000", () =>
      take(pressed),
    );
    expect(JSON.parse(answer)).toEqual({ granted: [], settled: [pressed.taskId] });
    await forget(pressed);
  });
  it("the service's own role reads no listing, no unit of the catalog, no owner and no unit of a message", async () => {
    const c = w.writer;
    const read: string[] = [];
    for (const table of [
      ...["listings", "listing_units", "catalog_units", "catalog_nodes", "listing_owners"],
      ...["conversation_cards", "company_pending_units"],
    ]) {
      await c.query("begin");
      await c.query("set local role quy_hang_messaging");
      const said = await c.query(`select from ${table} limit 1`).then(() => "read", code);
      await c.query("rollback");
      if (said !== "42501") read.push(`${table}: ${said}`);
    }
    expect(read, "the service reads a table of the units").toEqual([]);
  });
});
