// After each step of the guide that writes (tests/db/du-lieu-thu-buoc.ts), `make du-lieu-thu` runs again: it adds
// nothing, or it refuses before any write and says how to undo the step — never a raw row level security error (AC-2,
// round 4). Each step is the write its screen makes, as the role the guide names, through the one door (withCompany),
// so row level security checks it exactly as on staging. A step of a numbered list first takes the steps before it.
import pg from "pg";
import { afterEach, describe, expect, it, vi } from "vitest";

// undoImport lives in a server-only module; the other database tests of imports mock the guard the same way.
vi.mock("server-only", () => ({}));

import { label } from "@/modules/company-config";
import { defaultFeeSchedule } from "@/modules/company-config/fee-schedule";
import { readFeeSchedule, saveFeeSchedule } from "@/modules/company-config/fee-store";
import { feeVersionSeen } from "@/modules/company-config/fee-types";
import { addField, editLabel, matchPendingUnits, type RunAs } from "@/modules/company-config/store";
import { recordFloorPrice } from "@/modules/contacts/floor-prices";
import { withCompany, type DbClient } from "@/modules/identity/with-company";
import { undoImport } from "@/modules/imports/store";
import { recordOwnerCall } from "@/modules/listings/owner-calls";
import { newShareCode } from "@/modules/sharing/code";

import { GUIDE_STEPS, type GuideStep } from "./du-lieu-thu-buoc";
import { snapshotOf } from "./du-lieu-thu-doc";
import { TRIAL_KINDS, TRIAL_PEOPLE, loadTrialData, type LoadResult } from "./du-lieu-thu";
import { scratchDb, type ScratchDb } from "./helpers";

const OWNER_EMAIL = "chu-kho+buoc@example.test";
const INVITED = { email: "chu-kho+dau-chu@example.test", name: "[Tên] Đầu chủ được mời" };
const VIEW = '{"filters":{},"sort":[],"grouped":false,"hidden":[]}';

type Who = keyof typeof TRIAL_PEOPLE | "owner" | "invited";

interface Ctx {
  db: ScratchDb;
  pool: pg.Pool;
  companyId: string;
  id: Partial<Record<Who, string>>;
  kept: { listing: string; contact: string };
  state: Record<string, string>;
}

const open: { db: ScratchDb; pool: pg.Pool }[] = [];
afterEach(async () => {
  for (const o of open.splice(0)) {
    await o.pool.end();
    await o.db.drop();
  }
});

/** A scratch database with the trial data loaded once, the owner's address a company admin. */
async function loaded(suffix: string): Promise<Ctx> {
  const db = await scratchDb(suffix, undefined, { prefix: "du_lieu_thu" });
  const pool = new pg.Pool({ connectionString: db.appUrl, max: 2 });
  open.push({ db, pool });
  const { companyId } = await loadTrialData(db.owner, pool, { ownerEmail: OWNER_EMAIL });
  const userOf = async (email: string) =>
    (
      await db.owner.query<{ id: string }>("select id from identity.users where email = $1", [
        email,
      ])
    ).rows[0]!.id;
  const id: Ctx["id"] = { owner: await userOf(OWNER_EMAIL) };
  for (const [k, p] of Object.entries(TRIAL_PEOPLE)) id[k as Who] = await userOf(p.email);
  // A listing the list agent keeps, «Đang bán», with an owner: the steps that work on one listing take it.
  const kept = (
    await db.owner.query<{ listing: string; contact: string }>(
      `select l.id as listing, o.contact_id as contact from listings l join listing_owners o on o.listing_id = l.id
        where l.company_id = $1 and l.list_agent_user_id = $2 and l.standard_status = 'Active'
        order by l.id limit 1`,
      [companyId, id.listAgent],
    )
  ).rows[0]!;
  return { db, pool, companyId, id, kept, state: {} };
}

const as = <T>(ctx: Ctx, who: Who, fn: (c: DbClient) => Promise<T>): Promise<T> =>
  withCompany(ctx.pool, { userId: ctx.id[who]!, companyId: ctx.companyId }, fn);
const runAs =
  (ctx: Ctx, who: Who): RunAs =>
  (fn) =>
    as(ctx, who, fn);
const one = async (ctx: Ctx, who: Who, sql: string, values: unknown[] = []) =>
  (await as(ctx, who, (c) => c.query(sql, values))).rows[0] as Record<string, string>;

/** The person the owner invited as a list agent (the guide's sign-in part), made once. */
async function invited(ctx: Ctx): Promise<string> {
  if (ctx.id.invited) return ctx.id.invited;
  const r = await one(
    ctx,
    "companyAdmin",
    "select status, user_id from app.member_invite($1, $2, $3)",
    [INVITED.email, INVITED.name, ["ListAgent"]],
  );
  expect(r["status"]).toBe("ok");
  ctx.id.invited = r["user_id"]!;
  return ctx.id.invited;
}

/** What each step writes, as the role the guide names. */
const ACTIONS: Record<string, (ctx: Ctx) => Promise<unknown>> = {
  view: (ctx) =>
    one(
      ctx,
      "listAgent",
      "insert into saved_view (company_id, user_id, screen, name, view) values ($1, $2, 'inventory', '[Góc] thử', $3)",
      [ctx.companyId, ctx.id.listAgent, VIEW],
    ),
  price: (ctx) =>
    one(ctx, "listAgent", "update listings set list_price = list_price + 100000000 where id = $1", [
      ctx.kept.listing,
    ]),
  "photo-add": async (ctx) => {
    const r = await one(
      ctx,
      "listAgent",
      `insert into listing_photos (company_id, listing_id, permission, is_cover, mime_type, width, height, thumb_width,
                                   thumb_height, full_bytes, thumb_bytes, added_by, added_at)
       values ($1, $2, 'Public', false, 'image/webp', 10, 10, 5, 5, 100, 50, $3, clock_timestamp()) returning id`,
      [ctx.companyId, ctx.kept.listing, ctx.id.listAgent],
    );
    ctx.state["photo"] = r["id"]!;
  },
  "photo-cover": (ctx) =>
    one(ctx, "listAgent", "update listing_photos set is_cover = true where id = $1", [
      ctx.state["photo"],
    ]),
  "photo-remove": (ctx) =>
    one(
      ctx,
      "listAgent",
      "update listing_photos set removed_at = now(), removed_by = $2 where id = $1",
      [ctx.state["photo"], ctx.id.listAgent],
    ),
  reveal: (ctx) =>
    one(
      ctx,
      "listAgent",
      "insert into owner_phone_reveals (id, company_id, listing_id, contact_id, user_id) values (gen_random_uuid(), $1, $2, $3, $4)",
      [ctx.companyId, ctx.kept.listing, ctx.kept.contact, ctx.id.listAgent],
    ),
  "own-listing": async (ctx) => {
    const me = await invited(ctx);
    const r = await one(
      ctx,
      "invited",
      `insert into listings (id, company_id, standard_status, list_price, list_agent_user_id, list_agent_full_name)
       values (gen_random_uuid(), $1, 'Incomplete', 3100000000, $2, $3) returning id`,
      [ctx.companyId, me, INVITED.name],
    );
    ctx.state["own"] = r["id"]!;
  },
  "own-owner": async (ctx) => {
    const contact = await one(
      ctx,
      "invited",
      `insert into contacts (company_id, full_name, contact_types, phones, phone_key, created_by)
       values ($1, '[Tên] Chủ nhà của tôi', '{Seller}', '0900000099', '0900000099', $2) returning id`,
      [ctx.companyId, ctx.id.invited],
    );
    await one(
      ctx,
      "invited",
      "insert into listing_owners (company_id, contact_id, listing_id, contact_type, created_by) values ($1, $2, $3, 'Seller', $4)",
      [ctx.companyId, contact["id"], ctx.state["own"], ctx.id.invited],
    );
  },
  "own-active": (ctx) =>
    one(ctx, "invited", "update listings set standard_status = 'Active' where id = $1", [
      ctx.state["own"],
    ]),
  "own-call": (ctx) =>
    as(ctx, "invited", (c) =>
      recordOwnerCall(c, ctx.state["own"]!, { outcome: "NoAnswer", note: null }),
    ),
  fee: async (ctx) =>
    saveFeeSchedule(
      runAs(ctx, "companyAdmin"),
      ctx.id.companyAdmin!,
      defaultFeeSchedule().map((d, i) => ({
        code: d.code,
        rateBasisPoints: d.rateBasisPoints + (i === 0 ? 10 : 0),
        included: d.included,
      })),
      feeVersionSeen(await readFeeSchedule(runAs(ctx, "companyAdmin"))),
    ),
  floor: (ctx) =>
    as(ctx, "listAgent", async (c) => {
      const call = await recordOwnerCall(c, ctx.kept.listing, { outcome: "PriceKept", note: null });
      await recordFloorPrice(c, {
        listingId: ctx.kept.listing,
        ownerCallId: call.id,
        netAmount: 2900000000,
        statedOn: "2026-12-15",
      });
    }),
  "import-write": async (ctx) => {
    const run = await one(
      ctx,
      "listAgent",
      `insert into import_runs (id, company_id, imported_by, list_agent_user_id, file_name, signature, row_count,
                                learned)
       values (gen_random_uuid(), $1, $2, $2, 'gon.xlsx', '{ma can}', 1,
               '{"templateId":null,"labelIds":[],"fieldCodes":[],"aliasIds":[],"pendingUnits":[]}') returning id`,
      [ctx.companyId, ctx.id.listAgent],
    );
    ctx.state["run"] = run["id"]!;
    await one(
      ctx,
      "listAgent",
      `insert into listings (id, company_id, standard_status, list_price, list_agent_user_id, list_agent_full_name,
                             import_run_id)
       values (gen_random_uuid(), $1, 'Incomplete', 3200000000, $2, '[Tên] Đầu chủ thử', $3)`,
      [ctx.companyId, ctx.id.listAgent, ctx.state["run"]],
    );
  },
  "import-undo": async (ctx) => {
    const r = await as(ctx, "listAgent", (c) =>
      undoImport(c, ctx.state["run"]!, ctx.id.listAgent!),
    );
    expect(r.ok).toBe(true);
  },
  send: async (ctx) => {
    const link = await one(
      ctx,
      "buyerAgent",
      "insert into share_link (company_id, sender_id, code, recipient_name) values ($1, $2, $3, '[Tên] Khách nhận') returning id",
      [ctx.companyId, ctx.id.buyerAgent, newShareCode()],
    );
    await as(ctx, "buyerAgent", async (c) => {
      const active = await c.query(
        "select id from listings where standard_status = 'Active' order by id limit 3",
      );
      for (const [position, row] of active.rows.entries())
        await c.query(
          "insert into share_link_listing (share_link_id, listing_id, company_id, position) values ($1, $2, $3, $4)",
          [link["id"], (row as { id: string }).id, ctx.companyId, position],
        );
    });
  },
  label: async (ctx) => {
    const l = await one(
      ctx,
      "companyAdmin",
      "select id::text as id from company_labels order by id limit 1",
    );
    const w = await editLabel(runAs(ctx, "companyAdmin"), l["id"]!, { label: "[Nhãn] đã đổi" });
    expect(w.ok).toBe(true);
  },
  field: async (ctx) => {
    const w = await addField(
      runAs(ctx, "companyAdmin"),
      { name: "[Trường] thử", kind: "text", options: [] },
      [],
    );
    expect(w.ok).toBe(true);
  },
  match: (ctx) => matchPendingUnits(runAs(ctx, "companyAdmin")),
  invite: (ctx) => invited(ctx),
  lock: async (ctx) => {
    const r = await one(ctx, "companyAdmin", "select app.member_lock($1) as s", [ctx.id.listAgent]);
    expect(r["s"]).toBe("ok");
  },
  "hand-over": async (ctx) => {
    const to = await invited(ctx);
    const r = await one(
      ctx,
      "teamLead",
      "select status, handover_id from app.member_hand_over($1, $2, $3)",
      [ctx.id.listAgent, to, to],
    );
    expect(r["status"]).toBe("ok");
    ctx.state["handover"] = r["handover_id"]!;
  },
  "undo-hand-over": async (ctx) => {
    const r = await one(ctx, "teamLead", "select (app.member_hand_over_undo($1)).status as s", [
      ctx.state["handover"],
    ]);
    expect(r["s"]).toBe("ok");
  },
  unlock: async (ctx) => {
    const r = await one(ctx, "companyAdmin", "select app.member_unlock($1) as s", [
      ctx.id.listAgent,
    ]);
    expect(r["s"]).toBe("ok");
  },
};

/** The steps a step takes: every earlier step of its chain, then itself. */
const stepsUpTo = (step: GuideStep): GuideStep[] =>
  step.chain
    ? GUIDE_STEPS.slice(0, GUIDE_STEPS.indexOf(step) + 1).filter((s) => s.chain === step.chain)
    : [step];

const nothingAdded = (r: LoadResult) => Object.fromEntries(TRIAL_KINDS.map((k) => [k, r.added[k]]));
const zeros = Object.fromEntries(TRIAL_KINDS.map((k) => [k, 0]));
const escape = (s: string) => s.replace(/[[\]().*+?^$|\\]/g, "\\$&");

describe("running the load again after each writing step of the guide", () => {
  it.each(
    GUIDE_STEPS.filter((s) => s.after !== "refuses-role").map(
      (s) => [`§${s.section} ${s.line}`, s] as const,
    ),
  )("%s", async (_name, step) => {
    // Arrange
    const ctx = await loaded(`b_${step.id.replace(/\W/g, "_")}`);
    for (const s of stepsUpTo(step)) await ACTIONS[s.id]!(ctx);
    const before = await snapshotOf(ctx.db, ctx.companyId);

    // Act
    const again = loadTrialData(ctx.db.owner, ctx.pool, { ownerEmail: OWNER_EMAIL });

    // Assert: what the database holds, read back after the run, is what it held before it — on every step, so a load
    // that writes a row without counting it, or writes over a value the step changed, is caught; not only the counters
    if (step.after === "runs-again") {
      const result = await again;
      expect(await snapshotOf(ctx.db, ctx.companyId), "the run writes nothing").toEqual(before);
      expect(nothingAdded(result)).toEqual(zeros);
      return;
    }
    await expect(again).rejects.toThrow(
      new RegExp(
        `«${escape(TRIAL_PEOPLE.listAgent.name)}» đang bị khoá .* lệnh chưa ghi gì; mở khoá ở Cài đặt › Thành viên rồi chạy lại`,
      ),
    );
    expect(await snapshotOf(ctx.db, ctx.companyId)).toEqual(before);
  });

  it("refuses before any write when a trial person lost a role, names them and the role, and runs once it is back", async () => {
    // Arrange: the guide's section 11 «đổi vai của một người mẫu», taken for every trial person in turn
    const ctx = await loaded("b_role");
    for (const [key, p] of Object.entries(TRIAL_PEOPLE)) {
      const other = p.roles[0] === "ListAgent" ? "BuyerAgent" : "ListAgent";
      const set = (roles: readonly string[]) =>
        one(ctx, "owner", "select app.member_set_roles($1, $2) as s", [ctx.id[key as Who], roles]);
      expect((await set([other]))["s"]).toBe("ok");
      const before = await snapshotOf(ctx.db, ctx.companyId);

      // Act, Assert
      await expect(
        loadTrialData(ctx.db.owner, ctx.pool, { ownerEmail: OWNER_EMAIL }),
      ).rejects.toThrow(
        new RegExp(
          `«${escape(p.name)}» không còn vai ${escape(label(p.roles[0]))} .* lệnh chưa ghi gì; trả lại vai ở Cài đặt › Thành viên rồi chạy lại`,
        ),
      );
      expect(await snapshotOf(ctx.db, ctx.companyId), `nothing written for ${key}`).toEqual(before);
      expect((await set(p.roles))["s"]).toBe("ok");
    }
    const back = await snapshotOf(ctx.db, ctx.companyId);
    const result = await loadTrialData(ctx.db.owner, ctx.pool, { ownerEmail: OWNER_EMAIL });
    expect(
      await snapshotOf(ctx.db, ctx.companyId),
      "the run after the roles are back writes nothing",
    ).toEqual(back);
    expect(nothingAdded(result)).toEqual(zeros);
  });
});
