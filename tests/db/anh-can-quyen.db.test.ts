// Row 15 (anh-va-san-sang-ban), evals E6 (AC-5, database side) and E7 (AC-6): who sees and changes a unit's photos,
// cell by cell of the written case table src/modules/listings/photos/bang-quyen-anh.json, read straight from the two
// tables under the API role through the door (withCompany); company isolation of both tables; and the photos of a
// pending unit following it when it is matched (migration 024). The API side of every cell is tests/db/anh-can.db.test.ts.
//   DB_LANE=n DB_PORT=5563 npx vitest run -c vitest.db.config.ts tests/db/anh-can-quyen.db.test.ts
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { sampleCatalog } from "@/modules/catalog";
import { catalogLoadStatements } from "@/modules/catalog/load-sql";
import type { DbClient } from "@/modules/identity/with-company";
import TABLE from "@/modules/listings/photos/bang-quyen-anh.json";

import { asPerson, dropWorld, world, type Person, type World } from "./bang-quyen-world";

vi.mock("server-only", () => ({}));

type Persona = keyof typeof TABLE.personas;
type State = (typeof TABLE.states)[number];
type Action = (typeof TABLE.actions)[number];
const ANSWERS = TABLE.answers as Record<string, Record<string, string>>;

/** The people of the permission-table world who play the case table's personas, all in company A. */
const PLAYS: Record<Persona, Person> = { A: "LA", B: "X", T: "TL", K: "BA", Q: "CA" };

let w: World;
const units: string[] = [];
/** Per state: its unit, and the photos on it (two Sendable, the first the cover; one Internal). */
const fixture = {} as Record<
  State,
  { upi: string; cover: string; second: string; internal: string }
>;

async function photo(
  company: string,
  unit: { upi?: string; pending?: string },
  drawer: "Sendable" | "Internal",
  cover = false,
): Promise<string> {
  const r = await w.db.owner.query<{ id: string }>(
    `insert into unit_photos (company_id, upi, pending_unit_id, drawer, is_cover, mime, width, height, bytes, uploaded_by)
     values ($1, $2, $3, $4, $5, 'image/jpeg', 800, 600, 3, $6) returning id`,
    [company, unit.upi ?? null, unit.pending ?? null, drawer, cover, w.id.TL],
  );
  const id = r.rows[0]!.id;
  for (const size of ["original", "thumb"])
    await w.db.owner.query(
      "insert into unit_photo_files (photo_id, company_id, size, data) values ($1, $2, $3, '\\xffd8ff')",
      [id, company, size],
    );
  return id;
}

async function listing(upi: string, keeper: Person | null, status = "Incomplete"): Promise<void> {
  const id = crypto.randomUUID();
  await w.db.owner.query(
    `insert into listings (id, company_id, standard_status, list_agent_user_id, list_agent_full_name,
                           close_price, close_date)
     values ($1, $2, $3, $4, $5, $6, $7)`,
    [
      id,
      w.A,
      status,
      keeper ? w.id[keeper] : null,
      keeper ? "[Tên]" : null,
      status === "Closed" ? 1_000_000_000 : null,
      status === "Closed" ? "2026-11-20" : null,
    ],
  );
  await w.db.owner.query(
    "insert into listing_units (listing_id, company_id, upi, open) values ($1, $2, $3, $4)",
    [id, w.A, upi, status !== "Closed"],
  );
}

beforeAll(async () => {
  // One database per run: a grading round runs the same file side by side, and a shared name drops the other run's.
  w = await world(`anh_can_quyen_${process.pid}`);
  for (const s of catalogLoadStatements(sampleCatalog())) await w.db.owner.query(s.text, s.values);
  units.push(
    ...(
      await w.db.owner.query<{ upi: string }>("select upi from catalog_units order by upi limit 12")
    ).rows.map((r) => r.upi),
  );
  const keeperOf: Record<State, [Person | null, string]> = {
    held: ["LA", "Incomplete"],
    unheld: [null, "Incomplete"],
    closed: ["LA", "Closed"],
    changed: ["X", "Incomplete"],
  };
  for (const [i, state] of (TABLE.states as State[]).entries()) {
    const upi = units[i]!;
    const [keeper, status] = keeperOf[state]!;
    await listing(upi, keeper, status);
    fixture[state] = {
      upi,
      cover: await photo(w.A, { upi }, "Sendable", true),
      second: await photo(w.A, { upi }, "Sendable"),
      internal: await photo(w.A, { upi }, "Internal"),
    };
  }
}, 120_000);

afterAll(async () => {
  if (w) await dropWorld(w);
});

/** Whether one statement as `who` touched a row (or, for a read, saw one); a refused statement counts as no. */
async function tries(who: Person, company: string, run: (c: DbClient) => Promise<number>) {
  try {
    return (await asPerson(w, who, company, run)) > 0;
  } catch {
    return false;
  }
}

function act(action: Action, f: (typeof fixture)[State], by: string) {
  const insert = (drawer: string) => (c: DbClient) =>
    c
      .query(
        `insert into unit_photos (company_id, upi, drawer, mime, width, height, bytes, uploaded_by)
         values (app.current_company_id(), $1, $2, 'image/png', 10, 10, 3, $3)`,
        [f.upi, drawer, by],
      )
      .then((r) => r.rowCount ?? 0);
  const update = (sql: string, id: string) => (c: DbClient) =>
    c.query(`update unit_photos set ${sql} where id = $1`, [id]).then((r) => r.rowCount ?? 0);
  const read = (id: string) => (c: DbClient) =>
    c
      .query(
        `select (select count(*) from unit_photos where id = $1)::int
              + (select count(*) from unit_photo_files where photo_id = $1)::int as n`,
        [id],
      )
      .then((r) => ((r.rows[0] as { n: number }).n === 3 ? 1 : 0));
  const remove = `removed_by = '${by}', removed_at = now(), is_cover = false`;
  const steps: Record<Action, (c: DbClient) => Promise<number>> = {
    viewSendable: read(f.second),
    viewInternal: read(f.internal),
    uploadSendable: insert("Sendable"),
    uploadInternal: insert("Internal"),
    removeSendable: update(remove, f.second),
    removeInternal: update(remove, f.internal),
    setCover: update("is_cover = true", f.cover),
    moveDrawer: update("drawer = 'Internal'", f.second),
  };
  return steps[action]!;
}

describe("anh-can-quyen (database)", () => {
  it("answers every cell of the written case table, read and written as the API role", async () => {
    const cells: string[] = [];
    for (const state of TABLE.states as State[])
      for (const p of Object.keys(TABLE.personas) as Persona[]) {
        const who = PLAYS[p];
        let got = "";
        for (const action of TABLE.actions as Action[])
          got += (await tries(who, w.A, act(action, fixture[state]!, w.id[who]))) ? "1" : "0";
        for (const [i, action] of (TABLE.actions as Action[]).entries())
          cells.push(`${state} ${p} ${action} ${got[i]}`);
        expect(got, `anh-can-quyen: ${p} ${state}`).toBe(ANSWERS[state]![p]);
      }
    // 4 holding states × 5 personas × 8 actions: upload and remove are written per drawer, because their answers differ
    // between the drawers (decision d-20261130T025116Z-69: the case table splits the contract's six actions into eight).
    expect(cells, "anh-can-quyen: số ô của bảng ca").toHaveLength(160);
  }, 120_000);

  it("break: a visibility function that says yes to the buyer agent shows the Internal drawer", async () => {
    const def = (
      await w.db.owner.query<{ d: string }>(
        "select pg_get_functiondef('app.can_see_unit_internal(uuid, text, uuid)'::regprocedure) as d",
      )
    ).rows[0]!.d;
    const internalRead = () =>
      asPerson(w, "BA", w.A, async (c) =>
        c
          .query("select count(*)::int as n from unit_photos where id = $1", [
            fixture.held!.internal,
          ])
          .then((r) => (r.rows[0] as { n: number }).n),
      );
    const said = async () =>
      (await internalRead()) > 0 ? ["buyer agent read internal photo"] : [];
    expect(await said()).toEqual([]);
    try {
      await w.db.owner.query(
        `create or replace function app.can_see_unit_internal(p_company uuid, p_upi text, p_pending uuid)
           returns boolean language sql stable as $$ select p_company = app.current_company_id() $$`,
      );
      expect(await said()).toContain("buyer agent read internal photo");
    } finally {
      await w.db.owner.query(def);
    }
    expect(await said(), "anh-can-quyen: hàm chưa được trả lại").toEqual([]);
  });

  it("gives a person who may not see the Internal drawer 0 rows and 0 bytes of it", async () => {
    const counted = await asPerson(w, "BA", w.A, async (c) => {
      const rows = await c.query(
        "select count(*)::int as n from unit_photos where drawer = 'Internal'",
      );
      const bytes = await c.query(
        `select count(*)::int as n from unit_photo_files f
          where f.photo_id in (${Object.values(fixture)
            .map((f) => `'${f.internal}'`)
            .join(", ")})`,
      );
      return [(rows.rows[0] as { n: number }).n, (bytes.rows[0] as { n: number }).n];
    });
    expect(counted, "anh-can-quyen: Đầu khách thấy Nội bộ").toEqual([0, 0]);
  });

  it("gives a list agent who does not keep the unit 0 rows and 0 bytes of its Internal drawer", async () => {
    const f = fixture.held!;
    const counted = await asPerson(w, "X", w.A, async (c) => [
      (
        (await c.query("select count(*)::int as n from unit_photos where id = $1", [f.internal]))
          .rows[0] as { n: number }
      ).n,
      (
        (
          await c.query("select count(*)::int as n from unit_photo_files where photo_id = $1", [
            f.internal,
          ])
        ).rows[0] as { n: number }
      ).n,
    ]);
    expect(counted, "anh-can-quyen: Đầu chủ khác thấy Nội bộ").toEqual([0, 0]);
  });
});

describe("anh-can cach-ly (company isolation, E7)", () => {
  it("company B reads, adds, removes and sets the cover of none of A's photos or bytes", async () => {
    const f = fixture.held!;
    const seen = await asPerson(w, "Y", w.B, async (c) => [
      (await c.query("select 1 from unit_photos")).rowCount,
      (await c.query("select 1 from unit_photo_files")).rowCount,
      (await c.query("update unit_photos set is_cover = true where id = $1", [f.cover])).rowCount,
      (
        await c.query("update unit_photos set removed_by = $2, removed_at = now() where id = $1", [
          f.second,
          w.id.Y,
        ])
      ).rowCount,
      (await c.query("delete from unit_photo_files where photo_id = $1", [f.second])).rowCount,
    ]);
    expect(seen, "anh-can-quyen: sàn Y đọc được").toEqual([0, 0, 0, 0, 0]);
    const added = await tries("Y", w.B, (c) =>
      c
        .query(
          `insert into unit_photos (company_id, upi, drawer, mime, width, height, bytes, uploaded_by)
           values ($1, $2, 'Sendable', 'image/png', 10, 10, 3, $3)`,
          [w.A, f.upi, w.id.Y],
        )
        .then((r) => r.rowCount ?? 0),
    );
    expect(added, "anh-can-quyen: sàn Y thêm ảnh vào căn của sàn X").toBe(false);
    const bytesAdded = await tries("Y", w.B, (c) =>
      c
        .query(
          "insert into unit_photo_files (photo_id, company_id, size, data) values ($1, $2, 'thumb', '\\xffd8ff')",
          [f.second, w.A],
        )
        .then((r) => r.rowCount ?? 0),
    );
    expect(bytesAdded, "anh-can-quyen: sàn Y ghi byte vào ảnh của sàn X").toBe(false);
    // A's team lead still sees all three of the unit's photos: the refusal above is the company rule, not a broken table.
    const own = await asPerson(w, "TL", w.A, (c) =>
      c.query("select 1 from unit_photos where upi = $1", [f.upi]).then((r) => r.rowCount),
    );
    expect(own).toBe(3);
  });
});

describe("photos follow the match (design §1)", () => {
  async function pending(company: string, code: string): Promise<string> {
    return (
      await w.db.owner.query<{ id: string }>(
        "insert into company_pending_units (company_id, raw_code) values ($1, $2) returning id",
        [company, code],
      )
    ).rows[0]!.id;
  }
  const keyOf = async (upi: string) =>
    (
      await w.db.owner.query<{ k: string }>(
        "select unit_key as k from catalog_units where upi = $1",
        [upi],
      )
    ).rows[0]!.k;
  const photosOf = async (upi: string) =>
    (
      await w.db.owner.query<{ id: string; drawer: string; is_cover: boolean }>(
        "select id, drawer, is_cover from unit_photos where upi = $1 and removed_at is null order by seq",
        [upi],
      )
    ).rows;
  /** Match `p` to the catalog unit `upi` the way matchPendingUnits does, as `who`. */
  const match = (who: Person, company: string, p: string, upi: string) =>
    keyOf(upi).then((k) =>
      withCommit(who, company, (c) =>
        c.query(
          "update company_pending_units set unit_key = $2, matched_at = now() where id = $1",
          [p, k],
        ),
      ),
    );
  async function withCommit(who: Person, company: string, fn: (c: DbClient) => Promise<unknown>) {
    const { withCompany } = await import("@/modules/identity/with-company");
    await withCompany(w.pool, { userId: w.id[who], companyId: company }, fn);
  }

  it("moves every photo of the pending unit after the target's own, the target keeping its cover", async () => {
    const target = units[4]!;
    const before = await photo(w.A, { upi: target }, "Sendable", true);
    const p = await pending(w.A, "P-1");
    const moved = [
      await photo(w.A, { pending: p }, "Sendable", true),
      await photo(w.A, { pending: p }, "Internal"),
      await photo(w.A, { pending: p }, "Sendable"),
    ];
    // A list agent who keeps neither unit matches: the Internal photo it cannot see moves too.
    await match("LA", w.A, p, target);
    const after = await photosOf(target);
    expect(
      after.map((x) => x.id),
      "anh-can-quyen: ảnh căn chờ không theo khi khớp",
    ).toEqual([before, ...moved]);
    expect(after.filter((x) => x.is_cover).map((x) => x.id)).toEqual([before]);
    const left = await w.db.owner.query("select 1 from unit_photos where pending_unit_id = $1", [
      p,
    ]);
    expect(left.rowCount).toBe(0);
  });

  it("gives the target its first cover when it had none, and keeps every photo past 30", async () => {
    const target = units[5]!;
    await w.db.owner.query(
      `insert into unit_photos (company_id, upi, drawer, mime, width, height, bytes, uploaded_by)
       select $1, $2, 'Internal', 'image/jpeg', 10, 10, 3, $3 from generate_series(1, 30)`,
      [w.A, target, w.id.TL],
    );
    const p = await pending(w.A, "P-2");
    const cover = await photo(w.A, { pending: p }, "Sendable", true);
    await photo(w.A, { pending: p }, "Sendable");
    await match("CA", w.A, p, target);
    const after = await photosOf(target);
    expect(after).toHaveLength(32);
    expect(after.filter((x) => x.is_cover).map((x) => x.id)).toEqual([cover]);
  });

  it("moves none of company B's photos when A matches, and photos stay after the pending unit is retired", async () => {
    const pb = await pending(w.B, "P-1");
    const bPhoto = await photo(w.B, { pending: pb }, "Sendable", true);
    const target = units[6]!;
    const p = await pending(w.A, "P-3");
    const aPhoto = await photo(w.A, { pending: p }, "Sendable", true);
    await match("TL", w.A, p, target);
    const b = await w.db.owner.query<{ pending_unit_id: string | null; upi: string | null }>(
      "select pending_unit_id, upi from unit_photos where id = $1",
      [bPhoto],
    );
    expect(b.rows[0], "anh-can-quyen: khớp của sàn X dời ảnh sàn Y").toEqual({
      pending_unit_id: pb,
      upi: null,
    });
    // B cannot match A's pending unit at all: the company rule hides it.
    const k = await keyOf(units[7]!);
    const touched = await asPerson(w, "Y", w.B, (c) =>
      c
        .query("update company_pending_units set unit_key = $2, matched_at = now() where id = $1", [
          p,
          k,
        ])
        .then((r) => r.rowCount),
    );
    expect(touched).toBe(0);
    // Undoing the import later retires its pending unit; the photos are the catalog unit's by then.
    await w.db.owner.query("update company_pending_units set retired_at = now() where id = $1", [
      p,
    ]);
    expect((await photosOf(target)).map((x) => x.id)).toEqual([aPhoto]);
  });
});

// G-2911-128 (1): the flag app.photo_match the match trigger sets is part of a row rule, so it is measured on its own —
// (a) it is local to the trigger's statement, (b) what a caller who sets it by hand outside the trigger can reach,
// (c) it never opens another company's photos. Decision 0059 records the measured answers.
describe("app.photo_match (the match trigger's flag)", () => {
  const owner = (sql: string, args: unknown[]) => w.db.owner.query(sql, args);
  async function pendingWith(company: string, code: string) {
    const p = (
      await owner(
        "insert into company_pending_units (company_id, raw_code) values ($1, $2) returning id",
        [company, code],
      )
    ).rows[0] as { id: string };
    const internal = await photo(company, { pending: p.id }, "Internal");
    return { id: p.id, internal };
  }
  const internalSeen = (c: DbClient, ids: string[]) =>
    c
      .query("select count(*)::int as n from unit_photos where id = any($1::uuid[])", [ids])
      .then((r) => (r.rows[0] as { n: number }).n);

  it("(a) is empty again right after the trigger: later in the same transaction the matcher reads no Internal photo", async () => {
    const p = await pendingWith(w.A, "F-1");
    const target = units[8]!;
    const key = (await owner("select unit_key as k from catalog_units where upi = $1", [target]))
      .rows[0] as {
      k: string;
    };
    // The company admin may match but never sees the Internal drawer.
    const after = await asPerson(w, "CA", w.A, async (c) => {
      const matched = await c.query(
        "update company_pending_units set unit_key = $2, matched_at = now() where id = $1",
        [p.id, key.k],
      );
      if (matched.rowCount !== 1) throw new Error("the match did not run");
      const flag = (await c.query("select current_setting('app.photo_match', true) as f"))
        .rows[0] as { f: string };
      return { flag: flag.f, seen: await internalSeen(c, [p.internal]) };
    });
    expect(after, "anh-can-quyen: cờ khớp còn mở sau trigger").toEqual({ flag: "", seen: 0 });
  });

  it("(b) set by hand outside the trigger: reads the Internal photos of that one pending unit of the company, writes none", async () => {
    const p = await pendingWith(w.A, "F-2");
    const other = await pendingWith(w.A, "F-3");
    const held = fixture.held!.internal;
    const measured = await asPerson(w, "BA", w.A, async (c) => {
      await c.query("select set_config('app.photo_match', $1, true)", [p.id]);
      const sees = await internalSeen(c, [p.internal]);
      const others = await internalSeen(c, [other.internal, held]);
      const moved = await c
        .query("update unit_photos set drawer = 'Sendable' where id = $1", [p.internal])
        .then((r) => r.rowCount)
        .catch((e: { code?: string }) => (e.code === "42501" ? "refused" : Promise.reject(e)));
      return { sees, others, moved };
    });
    // Measured: the hand-set flag opens reading of exactly that pending unit's photos (one Internal photo here), no other
    // unit's, and no write. Decision 0059 states it.
    expect(measured).toEqual({ sees: 1, others: 0, moved: "refused" });
  });

  it("(c) never opens another company's photos, set by hand or by a match", async () => {
    const theirs = await pendingWith(w.B, "F-4");
    const seen = await asPerson(w, "LA", w.A, async (c) => {
      await c.query("select set_config('app.photo_match', $1, true)", [theirs.id]);
      return internalSeen(c, [theirs.internal]);
    });
    expect(seen, "anh-can-quyen: cờ khớp mở ảnh sàn khác").toBe(0);
  });
});
