// Row DT-2 (ghi-cuoc-goi-moi-trang-thai) in the database: a call to the owner saved in every status of the listing,
// through the one write door (PATCH /api/v1/listings/{id}, kind `call`), under the API role, on this lane's Postgres.
// Company A holds LA (ListAgent, keeps every listing here), BA, TL, CA and X (a second ListAgent); B holds X and Y.
// Cell names are the ones evals.yaml pins (E3 doi-can-16-o, E4 khong-hop-6-o and mang-thu-3-o, E5 bo-sung-4-o,
// E7 ai-ghi-4-o, E8 cu-6-o); the outcome table is the contract's, copied as literals.
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { LABELS, type ConceptCode } from "@/generated/labels";
import type { ListingStandardStatus, OwnerCallOutcome } from "@/generated/ontology";
import { sampleCatalog } from "@/modules/catalog";
import { catalogLoadStatements } from "@/modules/catalog/load-sql";
import { openDoor } from "@/modules/identity/action-door";
import { createAuthHandlers, tokenFrom } from "@/modules/identity/http";
import type { LoginDeps } from "@/modules/identity/login";
import type { ActionName } from "@/modules/identity/permissions";
import { captureSender } from "@/modules/identity/sender";
import { withCompany } from "@/modules/identity/with-company";
import { outcomeLabelCode } from "@/modules/listings";
import { createListingsHandlers } from "@/modules/listings/listings-http";
import { readOwnerCalls } from "@/modules/listings/owner-calls";

import { asPerson, dropWorld, world, type Person, type World } from "./bang-quyen-world";
import { migrate } from "./helpers";

// The handlers import server doors; outside Next.js their "server-only" guard has nothing to guard.
vi.mock("server-only", () => ({}));

const ORIGIN = "http://127.0.0.1:3486";
const NOW = new Date("2026-12-19T03:00:00.000Z");
const PIN = "ghi-cuoc-goi-moi-trang-thai";

let w: World;
beforeAll(async () => {
  w = await world(`goi_moi_${process.pid}`);
  for (const s of catalogLoadStatements(sampleCatalog())) await w.db.owner.query(s.text, s.values);
}, 120_000);
afterAll(async () => {
  if (w) await dropWorld(w);
});

const units = sampleCatalog().units;
let nextUnit = 0;

/** What a listing of A starts with; a field set to null is missing. */
interface Start {
  status: ListingStandardStatus;
  keeper?: Person | null;
  listPrice?: number | null;
  legalStatus?: string | null;
}

/** One listing of A on a free catalog unit, version 1, ready to list unless a field is null. */
async function listing({
  status,
  keeper = "LA",
  listPrice = 3_000_000_000,
  legalStatus = "Sổ hồng",
}: Start): Promise<string> {
  const id = crypto.randomUUID();
  await w.db.owner.query(
    `insert into listings (id, company_id, standard_status, list_price, legal_status, fee_inclusion, furnished,
       occupant_type, list_agent_user_id, list_agent_full_name, close_price, close_date, withdrawn_reason)
     values ($1, $2, $3, $4, $5, 'Excluded', 'Furnished', 'Owner', $6, $7,
       case when $3 = 'Closed' then 2900000000 end, case when $3 = 'Closed' then date '2026-12-01' end,
       case when $3 = 'Withdrawn' then 'sold_elsewhere' end)`,
    [
      id,
      w.A,
      status,
      listPrice,
      legalStatus,
      keeper ? w.id[keeper] : null,
      keeper ? "[Tên]" : null,
    ],
  );
  await w.db.owner.query(
    "insert into listing_units (listing_id, company_id, upi, open) values ($1, $2, $3, $4)",
    [id, w.A, units[nextUnit++]!.upi, ["Incomplete", "Active", "Pending", "Hold"].includes(status)],
  );
  return id;
}

/** What the three tables hold for one listing: its row, its events in order, its calls. */
async function state(id: string) {
  const row = (
    await w.db.owner.query("select row_to_json(l) as r from listings l where id = $1", [id])
  ).rows[0] as { r: Record<string, unknown> };
  const events = (
    await w.db.owner.query("select kind from listing_events where listing_id = $1 order by seq", [
      id,
    ])
  ).rows as { kind: string }[];
  const calls = (
    await w.db.owner.query(
      "select outcome, note, caller_user_id::text as caller from owner_calls where listing_id = $1",
      [id],
    )
  ).rows as { outcome: string; note: string | null; caller: string }[];
  return { row: row.r, events: events.map((e) => e.kind), calls };
}

// Signing in through the real door, once per person and company.
const code = captureSender();
const cookies = new Map<string, string>();
const send = (url: string, method: string, body: unknown, cookie?: string) =>
  new Request(url, {
    method,
    headers: { "content-type": "application/json", ...(cookie ? { cookie } : {}) },
    body: JSON.stringify(body),
  });

async function cookie(who: Person, company: string): Promise<string> {
  const key = `${who}:${company}`;
  const have = cookies.get(key);
  if (have) return have;
  const deps: LoginDeps = { pool: w.pool, secret: "test-secret-goi-moi", sender: code.sender };
  const auth = createAuthHandlers(() => deps);
  const email = w.email[who];
  await auth.requestCode(send(`${ORIGIN}/api/v1/auth/code`, "POST", { email }));
  const otp = [...code.sent]
    .reverse()
    .find((m) => m.email === email)
    ?.text.match(/\b\d{6}\b/)?.[0];
  const res = await auth.verifyCode(
    send(`${ORIGIN}/api/v1/auth/session`, "POST", { email, code: otp }),
  );
  if (!res.ok) throw new Error(`đăng nhập ${who} trả ${res.status}`);
  const c = (res.headers.get("set-cookie") ?? "").split(";")[0]!;
  const json = (await res.json()) as { company: { id: string } | null };
  if (json.company?.id !== company) {
    const chosen = await auth.chooseCompany(
      send(`${ORIGIN}/api/v1/auth/session/company`, "PUT", { companyId: company }, c),
    );
    if (!chosen.ok) throw new Error(`chọn sàn của ${who} trả ${chosen.status}`);
  }
  cookies.set(key, c);
  return c;
}

/** Sends one PATCH as `who` in `company` (A unless given); its status. */
async function patch(who: Person, id: string, body: unknown, company = w.A): Promise<number> {
  const door = (r: Request, action: ActionName) => openDoor(() => w.pool, tokenFrom(r), action);
  const h = createListingsHandlers({ door, withCompany, now: () => NOW });
  const res = await h.change(
    send(`${ORIGIN}/api/v1/listings/${id}`, "PATCH", body, await cookie(who, company)),
    id,
  );
  return res.status;
}

const call = (outcome: OwnerCallOutcome, rest: Record<string, unknown> = {}) => ({
  version: 1,
  change: { field: "call", outcome, ...rest },
});

/** The contract's outcomes that move the listing, by status, with the status each one lands on. */
const MOVES: [ListingStandardStatus, OwnerCallOutcome, ListingStandardStatus][] = [
  ["Incomplete", "DetailsCompleted", "Active"],
  ["Incomplete", "OwnerPaused", "Hold"],
  ["Incomplete", "OwnerChangedMind", "Withdrawn"],
  ["Active", "PriceLowered", "Active"],
  ["Active", "PriceKept", "Active"],
  ["Active", "Deposited", "Pending"],
  ["Active", "SoldHere", "Closed"],
  ["Active", "SoldElsewhere", "Withdrawn"],
  ["Active", "OwnerPaused", "Hold"],
  ["Active", "OwnerChangedMind", "Withdrawn"],
  ["Pending", "SoldHere", "Closed"],
  ["Pending", "DepositFell", "Active"],
  ["Pending", "SoldElsewhere", "Withdrawn"],
  ["Pending", "OwnerChangedMind", "Withdrawn"],
  ["Hold", "OwnerResumed", "Active"],
  ["Hold", "OwnerChangedMind", "Withdrawn"],
];
/** What an outcome carries besides itself. */
const PART: Partial<Record<OwnerCallOutcome, Record<string, unknown>>> = {
  PriceLowered: { listPrice: 2_900_000_000 },
  SoldHere: { closePrice: 2_850_000_000, closeDate: "2026-12-18" },
};
/** The events a moving call writes: one StatusChanged, and a confirmation for «price kept» and «owner resumed». */
const EVENTS: Partial<Record<OwnerCallOutcome, string[]>> = {
  PriceLowered: ["PriceChanged"],
  PriceKept: ["OwnerConfirmed"],
  OwnerResumed: ["OwnerConfirmed", "StatusChanged"],
};

describe("doi-can-16-o (E3)", () => {
  it("has 16 cells", () => expect(MOVES).toHaveLength(16));

  it.each(MOVES)("%s · %s → %s", async (status, outcome, to) => {
    const id = await listing({ status });
    const got = await patch("LA", id, call(outcome, PART[outcome]));
    expect(got, `${PIN}: máy chủ từ chối cuộc gọi ở ${status} (${outcome})`).toBe(200);
    const after = await state(id);
    expect(after.row["standard_status"], `${PIN}: trạng thái sau cuộc gọi`).toBe(to);
    expect(after.row["version"], `${PIN}: phiên bản không tăng đúng một`).toBe(2);
    expect(
      after.row["last_confirmed_at"],
      `${PIN}: cuộc gọi không tính là đã xác nhận`,
    ).not.toBeNull();
    expect(after.events, `${PIN}: sổ việc của cuộc gọi`).toEqual(
      EVENTS[outcome] ?? ["StatusChanged"],
    );
    expect(after.calls, `${PIN}: không đúng một dòng cuộc gọi`).toEqual([
      { outcome, note: null, caller: w.id.LA },
    ]);
    if (outcome === "OwnerChangedMind")
      expect(after.row["withdrawn_reason"], `${PIN}: lý do ngừng`).toBe("owner_changed_mind");
    if (outcome === "SoldElsewhere")
      expect(after.row["withdrawn_reason"], `${PIN}: lý do ngừng`).toBe("sold_elsewhere");
  });
});

/** The contract's outcomes that only record, by status. */
const RECORDS: [ListingStandardStatus, OwnerCallOutcome][] = [
  ["Incomplete", "Talked"],
  ["Incomplete", "NoAnswer"],
  ["Active", "Talked"],
  ["Active", "NoAnswer"],
  ["Pending", "Talked"],
  ["Pending", "NoAnswer"],
  ["Hold", "Talked"],
  ["Hold", "NoAnswer"],
  ["Hold", "StillPaused"],
  ["Closed", "Talked"],
  ["Closed", "NoAnswer"],
  ["Closed", "WantsToRelist"],
  ["Withdrawn", "Talked"],
  ["Withdrawn", "NoAnswer"],
  ["Withdrawn", "WantsToRelist"],
];

describe("chi-ghi-15-o (E2, the save door's record-only path)", () => {
  it("has 15 cells", () => expect(RECORDS).toHaveLength(15));

  it.each(RECORDS)("%s · %s writes the call only", async (status, outcome) => {
    const id = await listing({ status });
    const before = await state(id);
    const got = await patch("LA", id, call(outcome, { note: "Chủ hẹn tháng sau gọi lại" }));
    expect(got, `${PIN}: máy chủ từ chối cuộc gọi ở ${status} (${outcome})`).toBe(200);
    const after = await state(id);
    expect(after.row, `${PIN}: kết quả chỉ ghi ${outcome} đổi phiên bản`).toEqual(before.row);
    expect(after.events, `${PIN}: kết quả chỉ ghi ${outcome} đổi phiên bản`).toEqual(before.events);
    expect(after.calls, `${PIN}: không đúng một dòng cuộc gọi`).toEqual([
      { outcome, note: "Chủ hẹn tháng sau gọi lại", caller: w.id.LA },
    ]);
  });
});

/** Refused before anything is written: the version, the events and the calls of the listing stay. */
async function refused(
  status: ListingStandardStatus,
  body: unknown,
  expected: number | number[],
  message: string,
  who: Person = "LA",
  company = w.A,
): Promise<void> {
  const id = await listing({ status });
  const before = await state(id);
  expect([expected].flat(), `${PIN}: ${message}`).toContain(await patch(who, id, body, company));
  expect(await state(id), `${PIN}: còn dòng sau khi bị từ chối`).toEqual(before);
}

describe("khong-hop-6-o (E4)", () => {
  const misfits: [ListingStandardStatus, OwnerCallOutcome][] = [
    ["Incomplete", "PriceLowered"],
    ["Active", "StillPaused"],
    ["Pending", "WantsToRelist"],
    ["Hold", "PriceKept"],
    ["Closed", "StillPaused"],
    ["Withdrawn", "StillPaused"],
  ];
  it.each(misfits)("%s refuses %s", async (status, outcome) => {
    await refused(status, call(outcome, PART[outcome]), 400, "máy chủ nhận kết quả không hợp");
  });
});

describe("mang-thu-3-o (E4)", () => {
  it("«talked» with answered details is refused", async () => {
    await refused(
      "Active",
      call("Talked", { details: { legalStatus: "Sổ hồng riêng" } }),
      400,
      "máy chủ nhận kết quả không hợp",
    );
  });
  it("«wants to relist» with a floor is refused on a closed listing", async () => {
    await refused(
      "Closed",
      call("WantsToRelist", { floorPrice: 2_500_000_000 }),
      400,
      "máy chủ nhận kết quả không hợp",
    );
  });
  it("«still paused» with answered details is refused", async () => {
    await refused(
      "Hold",
      call("StillPaused", { details: { legalStatus: "Sổ hồng riêng" } }),
      400,
      "máy chủ nhận kết quả không hợp",
    );
  });
});

describe("bo-sung-4-o (E5)", () => {
  /** The error body of a refused PATCH. */
  async function refusal(id: string, body: unknown) {
    const door = (r: Request, action: ActionName) => openDoor(() => w.pool, tokenFrom(r), action);
    const h = createListingsHandlers({ door, withCompany, now: () => NOW });
    const res = await h.change(
      send(`${ORIGIN}/api/v1/listings/${id}`, "PATCH", body, await cookie("LA", w.A)),
      id,
    );
    return {
      status: res.status,
      body: (await res.json()) as { error?: string; missing?: string[] },
    };
  }

  it("a listing with no legal status: «details completed» names it, as the record's button does", async () => {
    const id = await listing({ status: "Incomplete", legalStatus: null });
    const before = await state(id);
    const out = await refusal(id, call("DetailsCompleted"));
    expect(out.status, `${PIN}: căn chưa đủ mà lên Đang bán`).toBe(400);
    expect(out.body).toMatchObject({ error: "listing-not-ready", missing: ["legalStatus"] });
    expect(await state(id), `${PIN}: còn dòng sau khi bị từ chối`).toEqual(before);
  });

  it("a listing with no price: «details completed» names the price", async () => {
    const id = await listing({ status: "Incomplete", listPrice: null });
    const out = await refusal(id, call("DetailsCompleted"));
    expect(out.body, `${PIN}: căn chưa đủ mà lên Đang bán`).toMatchObject({
      error: "listing-not-ready",
      missing: ["listPrice"],
    });
  });

  it("a listing with no price: the call that carries the price lists it with that price", async () => {
    const id = await listing({ status: "Incomplete", listPrice: null });
    expect(await patch("LA", id, call("DetailsCompleted", { listPrice: 3_100_000_000 }))).toBe(200);
    const after = await state(id);
    expect(after.row["standard_status"]).toBe("Active");
    expect(Number(after.row["list_price"])).toBe(3_100_000_000);
    expect(after.calls).toHaveLength(1);
  });

  it("a paused listing with no legal status: «owner resumed» names it, and the call with it lists it", async () => {
    const id = await listing({ status: "Hold", legalStatus: null });
    expect(
      (await refusal(id, call("OwnerResumed"))).body,
      `${PIN}: căn Tạm ngừng chưa đủ mà lên Đang bán`,
    ).toMatchObject({
      error: "listing-not-ready",
      missing: ["legalStatus"],
    });
    expect(
      await patch("LA", id, call("OwnerResumed", { details: { legalStatus: "Sổ hồng" } })),
      `${PIN}: máy chủ từ chối cuộc gọi ở Hold (OwnerResumed)`,
    ).toBe(200);
    expect((await state(id)).row["standard_status"]).toBe("Active");
  });
});

/** One listing of B in `status`, kept by Y, on a free catalog unit: the other company's own listing. */
async function listingOfB(status: ListingStandardStatus): Promise<string> {
  const id = crypto.randomUUID();
  await w.db.owner.query(
    `insert into listings (id, company_id, standard_status, list_price, legal_status, fee_inclusion, furnished,
       occupant_type, list_agent_user_id, list_agent_full_name, close_price, close_date)
     values ($1, $2, $3, 3000000000, 'Sổ hồng', 'Excluded', 'Furnished', 'Owner', $4, '[Tên]',
       case when $3 = 'Closed' then 2900000000 end, case when $3 = 'Closed' then date '2026-12-01' end)`,
    [id, w.B, status, w.id.Y],
  );
  await w.db.owner.query(
    "insert into listing_units (listing_id, company_id, upi, open) values ($1, $2, $3, $4)",
    [id, w.B, units[nextUnit++]!.upi, status === "Hold"],
  );
  return id;
}

describe("ai-ghi-4-o (E7)", () => {
  const statuses: ListingStandardStatus[] = ["Hold", "Closed"];
  // The person of B has the right to save a call in B: a ListAgent who keeps B's listings. Without it the refusal
  // below would hold for want of the right, not because A's listing is out of B's reach (G, 20/12, from DT-8).
  beforeAll(async () => {
    await w.db.owner.query(
      "update company_members set roles = $3 where company_id = $1 and user_id = $2",
      [w.B, w.id.Y, ["CompanyAdmin", "ListAgent"]],
    );
  });
  // Forbidden or not found: the person of B never learns whether A's listing exists.
  const people: {
    who: Person;
    company: () => string;
    status: number | number[];
    why: string;
    role: string;
    /** Positive control: the same call saved by this person on a listing of their own company. */
    ownCompany?: boolean;
  }[] = [
    {
      who: "X",
      company: () => w.A,
      status: 403,
      why: "a list agent who does not keep it",
      role: "ListAgent không giữ căn",
    },
    { who: "TL", company: () => w.A, status: 403, why: "a team lead", role: "TeamLead" },
    {
      who: "Y",
      company: () => w.B,
      status: [403, 404],
      why: "a person of another company",
      role: "người của sàn khác",
      ownCompany: true,
    },
  ];

  it.each(people)("$why is refused on a paused and a closed listing", async (p) => {
    for (const status of statuses) {
      if (p.ownCompany) {
        const own = await listingOfB(status);
        expect(
          await patch(p.who, own, call("Talked", { note: "[Tên]" }), p.company()),
          `${PIN}: đối chứng — ${p.role} không ghi được cuộc gọi trên căn của sàn mình (${status})`,
        ).toBe(200);
        expect(
          (await state(own)).calls,
          `${PIN}: đối chứng — không đúng một dòng cuộc gọi`,
        ).toEqual([{ outcome: "Talked", note: "[Tên]", caller: w.id[p.who] }]);
      }
      await refused(
        status,
        call("Talked", { note: "[Tên]" }),
        p.status,
        `${p.role} ghi được cuộc gọi`,
        p.who,
        p.company(),
      );
    }
  });

  it("an insert under the API role for a listing another person keeps is refused by the database", async () => {
    for (const status of statuses) {
      const id = await listing({ status });
      await expect(
        asPerson(w, "X", w.A, (c) =>
          c.query(
            `insert into owner_calls (company_id, listing_id, outcome, caller_user_id, caller_roles)
             values ($1, $2, 'Talked', $3, '{ListAgent}')`,
            [w.A, id, w.id.X],
          ),
        ),
        `${PIN}: cơ sở dữ liệu nhận cuộc gọi của người không giữ căn`,
      ).rejects.toThrow(/owner_calls_insert_by_permission|row-level security/);
      expect((await state(id)).calls).toEqual([]);
    }
  });
});

describe("conflict-no-write", () => {
  it("a call on an old version is refused and writes nothing", async () => {
    await refused(
      "Hold",
      { ...call("OwnerResumed"), version: 2 },
      409,
      "máy chủ nhận cuộc gọi trên phiên bản cũ",
    );
  });
});

describe("cu-6-o (E8)", () => {
  /** The six outcomes of row 14a and their words, copied from ontology/labels.yaml as they were. */
  const OLD: [OwnerCallOutcome, string][] = [
    ["PriceLowered", "Hạ giá"],
    ["PriceKept", "Giữ giá"],
    ["Deposited", "Đã cọc"],
    ["SoldHere", "Sàn mình bán"],
    ["SoldElsewhere", "Chủ bán nơi khác"],
    ["NoAnswer", "Không nghe máy"],
  ];

  it("keeps the words of the six outcomes of row 14a", () => {
    const labels = LABELS as Record<string, { pref?: string }>;
    for (const [outcome, word] of OLD)
      expect(
        labels[outcomeLabelCode(outcome) as ConceptCode]?.pref,
        `${PIN}: cuộc gọi cũ ${outcome} đọc khác tên`,
      ).toBe(word);
  });

  it("calls written before migration 056 read back after it with their outcome and their note rule", async () => {
    const old = await world(`goi_moi_cu_${process.pid}`, undefined, 55);
    try {
      const id = crypto.randomUUID();
      await old.db.owner.query(
        `insert into listings (id, company_id, standard_status, list_agent_user_id, list_agent_full_name)
         values ($1, $2, 'Active', $3, '[Tên]')`,
        [id, old.A, old.id.LA],
      );
      for (const [i, [outcome]] of OLD.entries())
        await old.db.owner.query(
          `insert into owner_calls (company_id, listing_id, outcome, note, caller_user_id, caller_roles, called_at)
           values ($1, $2, $3, $4, $5, '{ListAgent}', now() - make_interval(mins => $6))`,
          [old.A, id, outcome, `ghi chú ${outcome}`, old.id.LA, i],
        );
      migrate(old.db.name);
      const keeper = await asPerson(old, "LA", old.A, (c) => readOwnerCalls(c, [id], 10));
      expect(
        keeper.map((r) => [r.outcome, r.note]),
        `${PIN}: cuộc gọi cũ đọc lại khác sau migration 056`,
      ).toEqual(OLD.map(([o]) => [o, `ghi chú ${o}`]));
      const other = await asPerson(old, "BA", old.A, (c) => readOwnerCalls(c, [id], 10));
      expect(
        other.map((r) => r.note),
        `${PIN}: người không xem số chủ nhà thấy ghi chú`,
      ).toEqual(OLD.map(() => null));
    } finally {
      await dropWorld(old);
    }
  }, 180_000);
});
