// One open listing for one unit when waiting units are matched (company-config match-hold.ts, migration 067). Taken from
// row NT-D (tests/db/nap-tep-boi-canh.db.test.ts, decision 0092 of that row) for row DT-9, which matches a waiting unit
// by a code of any form. A file on main gives no project, so a case that needed one writes the project itself, and four
// cases of NT-D stay there: a file that gives the project, and two people at once while such a file is written.
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { label } from "@/modules/company-config";
import { matchPendingUnits } from "@/modules/company-config/server";
import {
  addPendingUnit,
  assignPendingUnitProject,
  type RunAs,
} from "@/modules/company-config/store";
import { openDoor } from "@/modules/identity/action-door";
import { createAuthHandlers, tokenFrom } from "@/modules/identity/http";
import type { LoginDeps } from "@/modules/identity/login";
import type { ActionName } from "@/modules/identity/permissions";
import { captureSender } from "@/modules/identity/sender";
import { withCompany } from "@/modules/identity/with-company";
import type { MarkedTable } from "@/modules/imports";
import { createImportsHandlers } from "@/modules/imports/imports-http";
import { BATCH_ROWS } from "@/modules/imports/server";
import { createAddListingHandlers } from "@/modules/listings/add-listing";
import { createListingsHandlers } from "@/modules/listings/listings-http";

import { dropWorld, world, type Person } from "./bang-quyen-world";
import { keepingAll } from "./cot-cho-cua";

vi.mock("server-only", () => ({}));

const ORIGIN = "http://127.0.0.1:3487";
const HEADERS = [label("Unit"), label("ListPrice"), label("PropertySubType")];
interface Table {
  headers: string[];
  rows: string[][];
}

/** One company with the two projects of the catalog, its real door, and what its people do through it. */
async function office(suffix: string) {
  const w = await world(suffix);
  await w.db.owner.query(
    `insert into catalog_nodes (slug, name, node_type, subdivision_slug) values
       ('mau-song', 'Khu đô thị Sông Mẫu', 'project', null), ('mau-doi', 'Khu đô thị Đồi Mẫu', 'project', null)`,
  );
  const sent = captureSender();
  const deps: LoginDeps = {
    pool: w.pool,
    secret: "test-secret-mot-lan-chao",
    sender: sent.sender,
  };
  const auth = createAuthHandlers(() => deps);
  const door = (r: Request, action: ActionName) => openDoor(() => w.pool, tokenFrom(r), action);
  const importsAs = (as: typeof withCompany) =>
    keepingAll(createImportsHandlers({ door, withCompany: as }));
  const h = importsAs(withCompany);
  const request = (path: string, method: string, body?: unknown, cookie?: string) =>
    new Request(`${ORIGIN}/api/v1/${path}`, {
      method,
      headers: {
        "content-type": "application/json",
        ...(cookie ? { cookie } : {}),
      },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
  const cookies = new Map<Person, string>();
  const cookieOf = async (who: Person) => {
    const known = cookies.get(who);
    if (known) return known;
    const email = w.email[who];
    await auth.requestCode(request("auth/code", "POST", { email }));
    const otp = [...sent.sent]
      .reverse()
      .find((m) => m.email === email)
      ?.text.match(/\b\d{6}\b/)?.[0];
    const res = await auth.verifyCode(request("auth/session", "POST", { email, code: otp }));
    const cookie = (res.headers.get("set-cookie") ?? "").split(";")[0]!;
    cookies.set(who, cookie);
    return cookie;
  };
  const choices = {};
  const preview = async (who: Person, t: Table) => {
    const res = await h.preview(
      request("imports/preview", "POST", { ...t, choices }, await cookieOf(who)),
    );
    expect(res.status).toBe(200);
    return (await res.json()) as MarkedTable;
  };
  const open = async (who: Person, t: Table, seen?: MarkedTable, as = h) => {
    const m = seen ?? (await preview(who, t));
    const res = await as.open(
      request(
        "imports",
        "POST",
        {
          ...t,
          choices,
          fileName: "bang.xlsx",
          sheetName: "Trang tính1",
          listAgentUserId: w.id.LA,
          expected: { ...m.counts, createCount: m.createCount },
        },
        await cookieOf(who),
      ),
    );
    const body = (await res.json()) as { id?: string; error?: string };
    return { m, status: res.status, ...body };
  };
  const batch = async (who: Person, id: string, t: Table, b: number, as = h) =>
    as.batch(
      request(
        `imports/${id}/batches`,
        "POST",
        {
          headers: t.headers,
          rows: t.rows.slice(b * BATCH_ROWS, (b + 1) * BATCH_ROWS),
          choices,
          batchNo: b,
          rowOffset: b * BATCH_ROWS,
          last: (b + 1) * BATCH_ROWS >= t.rows.length,
        },
        await cookieOf(who),
      ),
      id,
    );
  /** The whole import as the screen does it: preview, open, every batch. */
  const apply = async (who: Person, t: Table) => {
    const { m, id, error, status } = await open(who, t);
    expect(status, error).toBe(201);
    for (let b = 0; b * BATCH_ROWS < t.rows.length; b += 1) {
      const res = await batch(who, id!, t, b);
      expect(res.status, ((await res.clone().json()) as { error?: string }).error).toBe(200);
    }
    return { m, id: id! };
  };
  const sql = async <T>(text: string, values: unknown[] = []) =>
    (await w.db.owner.query(text, values)).rows as T[];
  return { w, request, cookieOf, preview, open, batch, importsAs, apply, sql };
}
type Office = Awaited<ReturnType<typeof office>>;

describe("mot lan chao · one open listing for one unit", () => {
  let o: Office;
  const tail = "0".repeat(25);
  const run: RunAs = (fn) => withCompany(o.w.pool, { userId: o.w.id.LA, companyId: o.w.A }, fn);
  /** One number for each case of its own. */
  const numbers = Array.from({ length: 26 }, (_, i) => String(i + 1).padStart(2, "0"));
  const upiOf = (n: string) => `urn:onehub:upi:thu:lk09-${n}`;
  const keyOf = (n: string) => `unt_0${tail.slice(2)}${n}`;
  const file = (rawCode: string) => ({
    headers: HEADERS,
    rows: [[rawCode, "5,2 tỷ", ""]],
  });
  /** An open listing the owner of the tables puts on a catalog unit, or on a waiting one. */
  const offer = async (on: { number: string } | { waiting: string }, company = o.w.A) => {
    const [l] = await o.sql<{ id: string }>(
      `insert into listings (id, company_id, standard_status, list_price)
       values (gen_random_uuid(), $1, 'Incomplete', 3000000000) returning id::text`,
      [company],
    );
    await ("number" in on
      ? o.sql(
          "insert into listing_units (listing_id, company_id, upi, open) values ($1, $2, $3, true)",
          [l!.id, company, upiOf(on.number)],
        )
      : o.sql(
          "insert into listing_pending_units (listing_id, company_id, pending_unit_id, open) values ($1, $2, $3, true)",
          [l!.id, company, on.waiting],
        ));
    return l!.id;
  };
  const waiting = async (rawCode: string) => {
    const made = await addPendingUnit(run, { rawCode });
    if (!made.ok) throw new Error(`no waiting unit ${rawCode}`);
    return made.id;
  };
  const unit = async (rawCode: string) =>
    (
      await o.sql<{ project: string | null; unit: string | null }>(
        "select subdivision_key as project, unit_key as unit from company_pending_units where raw_code = $1",
        [rawCode],
      )
    )[0];
  /** Every catalog unit the company offers twice: on the unit itself, or on a waiting unit matched to it. */
  const twice = async () =>
    (
      await o.sql<{ upi: string }>(
        `select upi from (
           select upi from listing_units where open and company_id = $1
           union all
           select u.upi from listing_pending_units l join company_pending_units p on p.id = l.pending_unit_id
             join catalog_units u on u.unit_key = p.unit_key where l.open and l.company_id = $1) t
          group by upi having count(*) > 1`,
        [o.w.A],
      )
    ).map((r) => r.upi);
  /** The project of a waiting unit, written past the door, so nothing matches it on the way. */
  const inProject = (rawCode: string) =>
    o.sql("update company_pending_units set subdivision_key = 'mau-song' where raw_code = $1", [
      rawCode,
    ]);
  const held = { project: "mau-song", unit: null };

  beforeAll(async () => {
    o = await office("mot_lan_chao");
    await o.sql(
      `insert into catalog_buildings (building_key, subdivision_key, building_name, upi)
       values ($1, 'mau-song', 'LK09', 'urn:onehub:upi:thu:lk09')`,
      [`bld_${tail}9`],
    );
    for (const n of numbers)
      await o.sql(
        `insert into catalog_units (unit_key, upi, subdivision_key, building_key, building_name, unit_number,
                                    property_type, property_sub_type, low_rise_type, stories)
         values ($1, $2, 'mau-song', $3, 'LK09', $4, 'Residential', 'Single Family Residence', 'Detached', 4)`,
        [keyOf(n), upiOf(n), `bld_${tail}9`, n],
      );
  });
  afterAll(() => dropWorld(o.w));

  it("a unit the file made is not matched into it later, by a lookup nor by the button", async () => {
    await offer({ number: "02" });
    await o.apply("LA", file("LK09-02"));
    await inProject("LK09-02");
    await o.preview("LA", file("LK09-02"));
    expect(await twice(), "two open listings on one unit after a lookup").toEqual([]);
    await matchPendingUnits(run);
    expect(await twice(), "two open listings on one unit after the button").toEqual([]);
    expect(await unit("LK09-02")).toEqual(held);
  });

  it("an assignment of many units gives the project and leaves it waiting as well", async () => {
    await offer({ number: "03" });
    const id = await waiting("LK09-03");
    await offer({ waiting: id });
    expect(
      await assignPendingUnitProject(run, {
        ids: [id],
        subdivisionKey: "mau-song",
      }),
    ).toEqual({
      assigned: 1,
      matched: 0,
      waiting: 1,
    });
    expect(await twice(), "two open listings on one unit after an assignment").toEqual([]);
    expect(await unit("LK09-03")).toEqual(held);
  });

  it("of two waiting units on offer that find one catalog unit in one pass, one is matched", async () => {
    const ids = [await waiting("LK09-04"), await waiting("LK09 - 04")];
    for (const id of ids) await offer({ waiting: id });
    expect(await assignPendingUnitProject(run, { ids, subdivisionKey: "mau-song" })).toEqual({
      assigned: 2,
      matched: 1,
      waiting: 1,
    });
    expect(await twice(), "two open listings on one unit in one pass").toEqual([]);
  });

  it("a unit nothing stands against is matched as before", async () => {
    // On offer in company B only: another company's listing is no reason, and is not seen.
    await offer({ number: "05" }, o.w.B);
    const mine = await waiting("LK09-05");
    await offer({ waiting: mine });
    await assignPendingUnitProject(run, { ids: [mine], subdivisionKey: "mau-song" });
    expect(await unit("LK09-05"), "a free unit was held back").toEqual({
      project: "mau-song",
      unit: keyOf("05"),
    });
    // Without a listing of its own a waiting unit is no second offer.
    await offer({ number: "06" });
    const id = await waiting("LK09-06");
    await assignPendingUnitProject(run, {
      ids: [id],
      subdivisionKey: "mau-song",
    });
    expect((await unit("LK09-06"))!.unit, "a unit without a listing was held back").toBe(
      keyOf("06"),
    );
  });

  it("of two passes at once the second reads what the first one wrote", async () => {
    const ids = [await waiting("LK09-07"), await waiting("LK09 - 07")];
    for (const id of ids) await offer({ waiting: id });
    let finish!: () => void;
    const held1 = new Promise<void>((r) => (finish = r));
    let reach!: () => void;
    const reached = new Promise<void>((r) => (reach = r));
    const give =
      (id: string): RunAs =>
      (fn) =>
        run(async (c) => {
          const r = await fn(c);
          if (id === ids[0]) {
            reach();
            await held1;
          }
          return r;
        });
    const pass = (id: string) =>
      assignPendingUnitProject(give(id), {
        ids: [id],
        subdivisionKey: "mau-song",
      });
    const first = pass(ids[0]!);
    await reached;
    const second = pass(ids[1]!);
    // Long enough for the second pass to read what is on offer, were nothing to hold it.
    setTimeout(finish, 500);
    expect(
      (await Promise.all([first, second])).map((r) => ("matched" in r ? r.matched : r)),
      "two open listings on one unit from two passes at once",
    ).toEqual([1, 0]);
    expect(await twice(), "two open listings on one unit from two passes at once").toEqual([]);
  });

  /** The add and the record's save through their own doors, each in the transaction `as` gives it. */
  const byHand = (as: typeof withCompany) => {
    const door = (r: Request, action: ActionName) => openDoor(() => o.w.pool, tokenFrom(r), action);
    const adding = createAddListingHandlers({ door, withCompany: as });
    const saving = createListingsHandlers({
      door,
      withCompany: as,
      now: () => new Date(),
    });
    return {
      add: async (n: string) =>
        (
          await adding.add(
            o.request("listings", "POST", { unit: { upi: upiOf(n) } }, await o.cookieOf("TL")),
          )
        ).status,
      move: async (listing: string, n: string) =>
        (
          await saving.change(
            o.request(
              `listings/${listing}`,
              "PATCH",
              { version: 1, change: { field: "unit", upi: upiOf(n) } },
              await o.cookieOf("TL"),
            ),
            listing,
          )
        ).status,
      save: async (listing: string) =>
        (
          await saving.change(
            o.request(
              `listings/${listing}`,
              "PATCH",
              {
                version: 1,
                change: { field: "record", project: { subdivisionKey: "mau-song" } },
              },
              await o.cookieOf("TL"),
            ),
            listing,
          )
        ).status,
    };
  };
  /** Runs `first`, holds its transaction open until `second` had time to read, and gives both answers. */
  async function crossed<A, B>(
    first: (as: typeof withCompany) => Promise<A>,
    second: (as: typeof withCompany) => Promise<B>,
  ): Promise<[A, B]> {
    let finish!: () => void;
    const wait = new Promise<void>((r) => (finish = r));
    let reach!: () => void;
    const reached = new Promise<void>((r) => (reach = r));
    const halted: typeof withCompany = (pool, ctx, fn) =>
      withCompany(pool, ctx, async (c) => {
        const r = await fn(c);
        reach();
        await wait;
        return r;
      });
    await o.cookieOf("TL");
    const a = first(halted);
    await Promise.race([reached, a]);
    const b = second(withCompany);
    setTimeout(finish, 500);
    return Promise.all([a, b]);
  }
  /** One pass over many units, of one waiting unit; how many it matched. */
  const passOf = (id: string) => async (as: typeof withCompany) => {
    const r = await assignPendingUnitProject(
      (fn) => as(o.w.pool, { userId: o.w.id.LA, companyId: o.w.A }, fn),
      { ids: [id], subdivisionKey: "mau-song" },
    );
    return "matched" in r ? r.matched : r;
  };
  const ONE_ADD = "two open listings on one unit after an add by hand";
  const ONE_SAVE = "two open listings on one unit after a record is saved";
  const ONE_MOVE = "two open listings on one unit after a listing is moved";

  it("an add by hand and a pass at once, either one first: one open listing", async () => {
    for (const [n, addFirst] of [
      ["08", true],
      ["09", false],
    ] as const) {
      const id = await waiting(`LK09-${n}`);
      await offer({ waiting: id });
      const add = (as: typeof withCompany) => byHand(as).add(n);
      const got = await (addFirst ? crossed(add, passOf(id)) : crossed(passOf(id), add));
      expect.soft(await twice(), ONE_ADD).toEqual([]);
      expect.soft(got, ONE_ADD).toEqual(addFirst ? [201, 0] : [1, 409]);
    }
  });

  it("a record saved with a project and a pass at once, either one first: one open listing", async () => {
    for (const [n, saveFirst] of [
      ["10", true],
      ["11", false],
    ] as const) {
      const [mine, other] = [await waiting(`LK09-${n}`), await waiting(`LK09 - ${n}`)];
      const listing = await offer({ waiting: mine });
      await offer({ waiting: other });
      const save = (as: typeof withCompany) => byHand(as).save(listing);
      const got = await (saveFirst ? crossed(save, passOf(other)) : crossed(passOf(other), save));
      expect.soft(await twice(), ONE_SAVE).toEqual([]);
      expect.soft(got, ONE_SAVE).toEqual(saveFirst ? [200, 0] : [1, 400]);
    }
  });

  it.each([
    ["a catalog unit", "13", true, async () => offer({ number: "17" })],
    ["a catalog unit", "14", false, async () => offer({ number: "18" })],
    ["a waiting unit", "15", true, async () => offer({ waiting: await waiting("LK77-15") })],
    ["a waiting unit", "16", false, async () => offer({ waiting: await waiting("LK77-16") })],
  ] as const)(
    "a listing moved from %s to %s and a pass at once (the move first: %s): one open listing",
    async (_, n, moveFirst, made) => {
      const other = await waiting(`LK09-${n}`);
      await offer({ waiting: other });
      const listing = await made();
      const move = (as: typeof withCompany) => byHand(as).move(listing, n);
      const got = await (moveFirst ? crossed(move, passOf(other)) : crossed(passOf(other), move));
      expect
        .soft(
          (await twice()).filter((u) => u === upiOf(n)),
          ONE_MOVE,
        )
        .toEqual([]);
      expect.soft(got, ONE_MOVE).toEqual(moveFirst ? [200, 0] : [1, 400]);
    },
  );

  // The other pass is a file a person loads: its batch puts a listing on a waiting unit that is matched to the unit.
  it.each([
    ["19", "21", true],
    ["20", "22", false],
  ] as const)(
    "a listing moved to %s from %s and a file loaded at once (the move first: %s): one open listing",
    async (n, from, moveFirst) => {
      const id = await waiting(`LK09-${n}`);
      expect(await passOf(id)(withCompany), "the waiting unit is not matched").toBe(1);
      const listing = await offer({ number: from });
      const t = file(`LK09-${n}`);
      const run = await o.open("LA", t);
      expect(run.status, run.error).toBe(201);
      expect(run.m.createCount, "the file makes no listing").toBe(1);
      const load = async (as: typeof withCompany) => {
        const res = await o.batch("LA", run.id!, t, 0, o.importsAs(as));
        return ((await res.json()) as { created?: number }).created;
      };
      const move = (as: typeof withCompany) => byHand(as).move(listing, n);
      const got = await (moveFirst ? crossed(move, load) : crossed(load, move));
      expect
        .soft(
          (await twice()).filter((u) => u === upiOf(n)),
          ONE_MOVE,
        )
        .toEqual([]);
      expect.soft(got, ONE_MOVE).toEqual(moveFirst ? [200, 0] : [1, 400]);
    },
  );

  // Opening a file matches the waiting units it names: such a unit, with a listing of its own, goes to the same unit.
  it.each([
    ["23", "25", true],
    ["24", "26", false],
  ] as const)(
    "a listing moved to %s from %s and a file opened at once (the move first: %s): one open listing",
    async (n, from, moveFirst) => {
      await offer({ waiting: await waiting(`LK09-${n}`) });
      const listing = await offer({ number: from });
      const t = file(`LK09-${n}`);
      t.rows.push(...file(`LK55-${n}`).rows); // and one listing for the file to make
      // Seen before the unit has its project, so the opening is what matches it.
      const seen = await o.preview("LA", t);
      await inProject(`LK09-${n}`);
      const open = async (as: typeof withCompany) =>
        (await o.open("LA", t, seen, o.importsAs(as))).status;
      const move = (as: typeof withCompany) => byHand(as).move(listing, n);
      const got = await (moveFirst ? crossed(move, open) : crossed(open, move));
      expect
        .soft(
          (await twice()).filter((u) => u === upiOf(n)),
          ONE_MOVE,
        )
        .toEqual([]);
      expect.soft(got, ONE_MOVE).toEqual(moveFirst ? [200, 201] : [201, 400]);
      expect
        .soft((await unit(`LK09-${n}`))!.unit, "the file matched it, or left it waiting")
        .toBe(moveFirst ? null : keyOf(n));
    },
  );

  it("an assignment in the middle of a pass waits for it, and moves no unit the pass has matched", async () => {
    // The catalog has the first; the second it does not, so the pass leaves it waiting.
    const ids = [await waiting("LK09-12"), await waiting("LK77-12")];
    await o.sql(
      "update company_pending_units set subdivision_key = 'mau-song' where id = any($1::uuid[])",
      [ids],
    );
    let given: ReturnType<typeof assignPendingUnitProject> | undefined;
    let early = false;
    // The pass has read its units; a colleague gives both another project; then the pass writes.
    const halfway: RunAs = (fn) =>
      run((c) =>
        fn(
          new Proxy(c, {
            get(target, key) {
              if (key !== "query") return Reflect.get(target, key) as unknown;
              return async (text: string, values?: unknown[]) => {
                if (/update company_pending_units p set unit_key/.test(text) && !given) {
                  given = assignPendingUnitProject(run, { ids, subdivisionKey: "mau-doi" });
                  // Long enough for the assignment to be written, were nothing to hold it.
                  early = await Promise.race([
                    given.then(() => true),
                    new Promise<boolean>((r) => setTimeout(() => r(false), 500)),
                  ]);
                }
                return target.query(text, values);
              };
            },
          }),
        ),
      );
    await matchPendingUnits(halfway);
    const said = "an assignment did not wait for the pass";
    expect(given, "the pass never reached its write").toBeDefined();
    expect(early, said).toBe(false);
    expect(await given, said).toEqual({ assigned: 1, matched: 0, waiting: 1 });
    expect(await unit("LK09-12"), said).toEqual({ project: "mau-song", unit: keyOf("12") });
    expect(await unit("LK77-12"), "the unit still waiting did not take the project").toEqual({
      project: "mau-doi",
      unit: null,
    });
  });

  it("a unit held back is matched once the other listing is closed", async () => {
    await o.sql("update listing_units set open = false where upi = $1", [upiOf("02")]);
    await o.preview("LA", file("LK09-02"));
    expect((await unit("LK09-02"))!.unit).toBe(keyOf("02"));
    expect(await twice()).toEqual([]);
  });
});
