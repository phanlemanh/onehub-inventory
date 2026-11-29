// Row 3c (lich-su-cua-can), evals E1 and E1b in the database: the history table `listing_events` (migration 022) keeps
// to its company, takes an event only under the person's own id, is never changed or deleted — not even by the owner of
// the table — and an event leaves only with its listing. Through the identity module's door, withCompany, under the API
// role, on this lane's Postgres. Company A holds LA, BA, TL, CA; B holds X and Y (CompanyAdmin).
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { afterEach, describe, expect, it } from "vitest";

import { asPerson, dropWorld, world, type Person, type World } from "./bang-quyen-world";

const ROOT = join(__dirname, "..", "..");
const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});

const code = (err: unknown) => (err as { code?: string }).code;

/** One listing in each company and one event on A's, written by the owner. */
async function eventWorld(suffix: string, breakSql?: string) {
  const w = await world(`lich_su_${suffix}`);
  worlds.push(w);
  const listing = async (company: string) => {
    const id = crypto.randomUUID();
    await w.db.owner.query(
      "insert into listings (id, company_id, standard_status, list_price) values ($1, $2, 'Incomplete', 3000000000)",
      [id, company],
    );
    return id;
  };
  const a = await listing(w.A);
  const b = await listing(w.B);
  await w.db.owner.query(
    `insert into listing_events (company_id, listing_id, kind, actor_user_id, actor_roles)
     values ($1, $2, 'Created', $3, '{ListAgent}')`,
    [w.A, a, w.id.LA],
  );
  if (breakSql) await w.db.owner.query(breakSql);
  return { w, a, b };
}

type Cell = { cell: string; fails: string | null };

/** Run `write` as `who` in `company`; how many rows it touched, or the refusal's error code. */
async function attempt(
  w: World,
  who: Person,
  company: string,
  sql: string,
  values: unknown[],
): Promise<number | string> {
  return asPerson(w, who, company, async (c) => {
    try {
      return (await c.query(sql, values)).rowCount ?? 0;
    } catch (err) {
      return code(err) ?? "?";
    }
  });
}

async function owner(w: World, sql: string, values: unknown[] = []): Promise<number | string> {
  try {
    return (await w.db.owner.query(sql, values)).rowCount ?? 0;
  } catch (err) {
    return (err as Error).message.includes("listing_events_append_only")
      ? "append-only"
      : String(err);
  }
}

const INSERT = `insert into listing_events (company_id, listing_id, kind, actor_user_id, actor_roles)
                values ($1, $2, 'PriceChanged', $3, '{ListAgent}')`;

/** The twelve cells of AC-1: 2 companies × read, add, change, remove; another's id; the owner; the cascade. */
async function cells(w: World, a: string, b: string): Promise<Cell[]> {
  const out: Cell[] = [];
  const cell = (name: string, ok: boolean, why: string) =>
    out.push({ cell: name, fails: ok ? null : `cach-ly-12-o: ${why}` });
  const readA = await asPerson(
    w,
    "LA",
    w.A,
    async (c) => (await c.query("select 1 from listing_events")).rowCount,
  );
  cell("A đọc", readA === 1, `sàn A thấy ${readA} việc của mình`);
  const readB = await asPerson(
    w,
    "Y",
    w.B,
    async (c) =>
      (await c.query("select 1 from listing_events where company_id = $1", [w.A])).rowCount,
  );
  cell("B đọc", readB === 0, "sàn B đọc được");
  const addA = await attempt(w, "LA", w.A, INSERT, [w.A, a, w.id.LA]);
  cell("A thêm", addA === 1, `sàn A thêm được ${addA}`);
  const addB = await attempt(w, "X", w.B, INSERT, [w.A, a, w.id.X]);
  cell("B thêm", addB === "42501", "sàn B thêm được vào A");
  const changeA = await attempt(w, "LA", w.A, "update listing_events set kind = 'Created'", []);
  cell("A sửa", changeA === "42501", "sửa được");
  const changeB = await attempt(w, "Y", w.B, "update listing_events set kind = 'Created'", []);
  cell("B sửa", changeB === "42501" || changeB === 0, "sàn B sửa được");
  const removeA = await attempt(w, "LA", w.A, "delete from listing_events", []);
  cell("A xoá", removeA === "42501", "xoá được");
  const removeB = await attempt(w, "Y", w.B, "delete from listing_events", []);
  cell("B xoá", removeB === "42501" || removeB === 0, "sàn B xoá được");
  const asOther = await attempt(w, "LA", w.A, INSERT, [w.A, a, w.id.TL]);
  cell("thêm dưới mã người khác", asOther === "42501", "thêm được dưới mã người khác");
  const ownerChange = await owner(w, "update listing_events set kind = 'Created'");
  cell("chủ bảng sửa", ownerChange === "append-only", "chủ bảng sửa được");
  const ownerRemove = await owner(w, "delete from listing_events");
  cell("chủ bảng xoá", ownerRemove === "append-only", "chủ bảng xoá được");
  await w.db.owner.query("delete from listings where id = $1", [a]);
  const left = await w.db.owner.query("select 1 from listing_events where listing_id = $1", [a]);
  const otherLeft = await w.db.owner.query("select 1 from listings where id = $1", [b]);
  cell(
    "dây chuyền",
    left.rowCount === 0 && otherLeft.rowCount === 1,
    "việc còn sau khi lần chào bị gỡ",
  );
  return out;
}

describe("cach-ly-12-o", () => {
  it("the history keeps to its company, takes only one's own events, and is append-only", async () => {
    const { w, a, b } = await eventWorld("lanh");
    const got = await cells(w, a, b);
    expect(got).toHaveLength(12);
    expect(got.flatMap((c) => (c.fails ? [c.fails] : []))).toEqual([]);
  });

  it("goes red when an event can be changed (update granted, append-only trigger gone)", async () => {
    const pha = readFileSync(join(ROOT, "db/tests/pha-thu/lich-su-cap-update.sql"), "utf8");
    const { w, a, b } = await eventWorld("pha_sua", pha);
    const fails = (await cells(w, a, b)).flatMap((c) => (c.fails ? [c.fails] : []));
    expect(fails).toContain("cach-ly-12-o: sửa được");
  });

  it("goes red when the read rule is open to every company", async () => {
    const { w, a, b } = await eventWorld(
      "pha_doc",
      `drop policy listing_events_read_by_permission on listing_events;
       drop policy listing_events_read on listing_events;
       create policy listing_events_read on listing_events for select using (true);`,
    );
    const fails = (await cells(w, a, b)).flatMap((c) => (c.fails ? [c.fails] : []));
    expect(fails).toContain("cach-ly-12-o: sàn B đọc được");
  });
});
