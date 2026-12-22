// Row 14a (ghi-cuoc-goi) in the database: the table `owner_calls` (migration 034) and the server's one save of a call
// (PATCH /api/v1/listings/{id} with a change of kind `call`). Through the identity module's door, withCompany, under the
// API role, on this lane's Postgres. Company A holds LA (ListAgent), BA (BuyerAgent), TL (TeamLead), CA (CompanyAdmin);
// B holds X and Y. Case names and red messages are the ones evals.yaml pins (E7, E8, E10b).
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { sampleCatalog } from "@/modules/catalog";
import { catalogLoadStatements } from "@/modules/catalog/load-sql";
import { openDoor } from "@/modules/identity/action-door";
import { createAuthHandlers, tokenFrom } from "@/modules/identity/http";
import type { LoginDeps } from "@/modules/identity/login";
import type { ActionName } from "@/modules/identity/permissions";
import { captureSender } from "@/modules/identity/sender";
import { withCompany } from "@/modules/identity/with-company";
import type { ListingStandardStatus } from "@/generated/ontology";
import { removeImportListings } from "@/modules/listings/create";
import { createEventsHandlers } from "@/modules/listings/events-http";
import { createListingsHandlers } from "@/modules/listings/listings-http";

import { asPerson, dropWorld, world, type Person, type World } from "./bang-quyen-world";
import { migrate } from "./helpers";

// The handlers import server doors; outside Next.js their "server-only" guard has nothing to guard.
vi.mock("server-only", () => ({}));

const ORIGIN = "http://127.0.0.1:3485";
const NOW = new Date("2026-12-12T03:00:00.000Z");

let w: World;
beforeAll(async () => {
  w = await world(`goi_${process.pid}`);
  for (const s of catalogLoadStatements(sampleCatalog())) await w.db.owner.query(s.text, s.values);
}, 120_000);
afterAll(async () => {
  if (w) await dropWorld(w);
});

const units = sampleCatalog().units;
let nextUnit = 0;

/** One listing of A on a free catalog unit, kept by `keeper` (or nobody), in `status`, version 1. */
async function listing(
  status: ListingStandardStatus = "Active",
  keeper: Person | null = "LA",
): Promise<string> {
  const id = crypto.randomUUID();
  await w.db.owner.query(
    `insert into listings (id, company_id, standard_status, list_price, fee_inclusion, furnished, occupant_type,
       list_agent_user_id, list_agent_full_name, close_price, close_date, withdrawn_reason)
     values ($1, $2, $3, 3000000000, 'Excluded', 'Furnished', 'Owner', $4, $5,
       case when $3 = 'Closed' then 2900000000 end, case when $3 = 'Closed' then date '2026-12-01' end,
       case when $3 = 'Withdrawn' then 'owner_changed_mind' end)`,
    [id, w.A, status, keeper ? w.id[keeper] : null, keeper ? "[Tên]" : null],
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
      `select outcome, note, caller_user_id::text as caller, caller_roles as roles
         from owner_calls where listing_id = $1`,
      [id],
    )
  ).rows as { outcome: string; note: string | null; caller: string; roles: string[] }[];
  return { row: row.r, events: events.map((e) => e.kind), calls };
}

// Signing in through the real door, once per person.
const code = captureSender();
const cookies = new Map<string, string>();
const send = (url: string, method: string, body: unknown, cookie?: string) =>
  new Request(url, {
    method,
    headers: { "content-type": "application/json", ...(cookie ? { cookie } : {}) },
    body: JSON.stringify(body),
  });

async function cookie(who: Person): Promise<string> {
  const have = cookies.get(who);
  if (have) return have;
  const deps: LoginDeps = { pool: w.pool, secret: "test-secret-goi", sender: code.sender };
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
  if (json.company?.id !== w.A) {
    const chosen = await auth.chooseCompany(
      send(`${ORIGIN}/api/v1/auth/session/company`, "PUT", { companyId: w.A }, c),
    );
    if (!chosen.ok) throw new Error(`chọn sàn của ${who} trả ${chosen.status}`);
  }
  cookies.set(who, c);
  return c;
}

/** Sends one PATCH as `who`; its status. */
async function patch(who: Person, id: string, body: unknown): Promise<number> {
  const door = (r: Request, action: ActionName) => openDoor(() => w.pool, tokenFrom(r), action);
  const h = createListingsHandlers({ door, withCompany, now: () => NOW });
  const res = await h.change(
    send(`${ORIGIN}/api/v1/listings/${id}`, "PATCH", body, await cookie(who)),
    id,
  );
  return res.status;
}

/** Reads the unit's history as `who`: its calls. */
async function calls(who: Person, id: string) {
  const door = (r: Request, action: ActionName) => openDoor(() => w.pool, tokenFrom(r), action);
  const res = await createEventsHandlers({ door, withCompany }).read(
    new Request(`${ORIGIN}/api/v1/listings/${id}/events`, {
      headers: { cookie: await cookie(who) },
    }),
    id,
  );
  expect(res.status).toBe(200);
  return (
    (await res.json()) as { calls: { outcome: string; note: string | null; isMe: boolean }[] }
  ).calls;
}

const DETAILS = { legalStatus: "Sổ hồng riêng" };
/** The six outcomes of row 14a, all of them a call on an Active listing may have; row DT-2 has the rest. */
type Row14a =
  "PriceLowered" | "PriceKept" | "Deposited" | "SoldHere" | "SoldElsewhere" | "NoAnswer";
/** What each outcome carries besides itself. */
const PART: Record<Row14a, Record<string, unknown>> = {
  PriceLowered: { listPrice: 2_900_000_000 },
  PriceKept: {},
  Deposited: {},
  SoldHere: { closePrice: 2_850_000_000, closeDate: "2026-12-10" },
  SoldElsewhere: {},
  NoAnswer: {},
};
/** The events the same change writes as an ordinary edit (row 3c), before the details' own. */
const EVENTS: Record<Row14a, string[]> = {
  PriceLowered: ["PriceChanged"],
  PriceKept: ["OwnerConfirmed"],
  Deposited: ["StatusChanged"],
  SoldHere: ["StatusChanged"],
  SoldElsewhere: ["StatusChanged"],
  NoAnswer: [],
};
const OUTCOMES = Object.keys(PART) as Row14a[];

describe("luu-mot-lan-24-o", () => {
  const cells = OUTCOMES.flatMap((outcome) =>
    [true, false].flatMap((details) => [true, false].map((note) => ({ outcome, details, note }))),
  );

  it("has 24 cells", () => expect(cells).toHaveLength(24));

  it.each(cells)("$outcome · details $details · note $note", async ({ outcome, details, note }) => {
    const id = await listing();
    const before = await state(id);
    const text = note ? "  Chủ hẹn cuối tháng xem lại giá  " : undefined;
    const status = await patch("LA", id, {
      version: 1,
      change: {
        field: "call",
        outcome,
        ...PART[outcome],
        ...(details ? { details: DETAILS } : {}),
        ...(text ? { note: text } : {}),
      },
    });
    const after = await state(id);

    if (outcome === "NoAnswer" && details) {
      expect(status, "luu-mot-lan-24-o: không nghe máy kèm mục thông tin được nhận").toBe(400);
      expect(after, "tu-choi-khong-ghi: còn dòng sau khi bị từ chối").toEqual(before);
      return;
    }
    expect(status, "luu-mot-lan-24-o: lần lưu không qua").toBe(200);
    expect(after.calls.length, "luu-mot-lan-24-o: không đúng một dòng cuộc gọi").toBe(1);
    expect(after.calls[0], "luu-mot-lan-24-o: dòng cuộc gọi sai").toEqual({
      outcome,
      note: note ? "Chủ hẹn cuối tháng xem lại giá" : null,
      caller: w.id.LA,
      roles: ["ListAgent"],
    });
    if (outcome === "NoAnswer") {
      expect(after.row, "luu-mot-lan-24-o: không nghe máy đổi căn").toEqual(before.row);
      expect(after.events, "luu-mot-lan-24-o: không nghe máy đổi căn").toEqual(before.events);
      return;
    }
    expect(after.row["version"], "luu-mot-lan-24-o: phiên bản không tăng đúng một").toBe(2);
    expect(after.events, "luu-mot-lan-24-o: sổ việc khác lần sửa thường").toEqual([
      ...EVENTS[outcome],
      ...(details ? ["DetailsChanged"] : []),
    ]);
  });
});

describe("tu-choi-khong-ghi", () => {
  const refusals = [
    { why: "version", who: "LA", version: 2, change: { outcome: "PriceKept" }, status: 409 },
    { why: "role", who: "BA", version: 1, change: { outcome: "PriceKept" }, status: 403 },
    {
      why: "close price",
      who: "LA",
      version: 1,
      change: { outcome: "SoldHere", closeDate: "2026-12-10" },
      status: 400,
    },
    {
      why: "price",
      who: "LA",
      version: 1,
      change: { outcome: "PriceLowered", listPrice: 0 },
      status: 400,
    },
    {
      why: "note 501",
      who: "LA",
      version: 1,
      change: { outcome: "PriceKept", note: "ạ".repeat(501) },
      status: 400,
    },
  ] as const;

  it.each(refusals)(
    "refuses ($why) and writes nothing",
    async ({ who, version, change, status }) => {
      const id = await listing();
      const before = await state(id);
      expect(await patch(who, id, { version, change: { field: "call", ...change } })).toBe(status);
      expect(await state(id), "tu-choi-khong-ghi: còn dòng sau khi bị từ chối").toEqual(before);
    },
  );
});

describe("ghi-chu-500", () => {
  it("takes 500 characters a person sees, even typed as decomposed letters", async () => {
    const id = await listing();
    const decomposed = "ạ".normalize("NFD").repeat(500);
    expect(decomposed.length).toBe(1000);
    expect(
      await patch("LA", id, {
        version: 1,
        change: { field: "call", outcome: "NoAnswer", note: decomposed },
      }),
    ).toBe(200);
    expect((await state(id)).calls[0]?.note).toBe("ạ".repeat(500));
  });
});

describe("api-khong-giu-can-403", () => {
  const people = ["LA", "BA", "TL", "CA"] as const;
  const statuses: ListingStandardStatus[] = [
    "Incomplete",
    "Active",
    "Pending",
    "Closed",
    "Hold",
    "Withdrawn",
  ];
  const cells = people.flatMap((who) =>
    [true, false].flatMap((keeps) => statuses.map((status) => ({ who, keeps, status }))),
  );

  it("has 48 cells", () => expect(cells).toHaveLength(48));

  it.each(cells)("$who · keeps $keeps · $status", async ({ who, keeps, status }) => {
    const id = await listing(status, keeps ? who : null);
    const before = await state(id);
    const got = await patch(who, id, {
      version: 1,
      change: { field: "call", outcome: "NoAnswer" },
    });
    // Row DT-2: the list agent who keeps the listing saves a call in every status.
    if (who === "LA" && keeps) {
      expect(got).toBe(200);
      return;
    }
    expect(got, "api-khong-giu-can-403: người không được ghi cuộc gọi vẫn ghi được").toBe(403);
    expect(await state(id), "api-khong-giu-can-403: còn dòng sau khi bị từ chối").toEqual(before);
  });
});

describe("go-nhap-giu-can-co-cuoc-goi (Hỏi-8)", () => {
  it("undoing an import keeps a version-1 listing that has a call, names it, and keeps its calls", async () => {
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

    expect(out.kept, "go-nhap-giu-can-co-cuoc-goi: căn có cuộc gọi bị xoá").toEqual([called]);
    expect(out.calls, "go-nhap-giu-can-co-cuoc-goi: căn có cuộc gọi bị xoá").toBe(1);
    expect(
      out.removed,
      "go-nhap-giu-can-co-cuoc-goi: đối chứng — căn không có cuộc gọi không bị xoá",
    ).toEqual([untouched]);
  });
});

describe("ghi-chu-theo-quyen", () => {
  // viewOwnerPhone: ListAgent on the listings they keep, TeamLead on all; BuyerAgent and CompanyAdmin not at all (022).
  const readers = [
    { who: "LA", sees: true, why: "keeper" },
    { who: "TL", sees: true, why: "team lead" },
    { who: "BA", sees: false, why: "buyer agent" },
    { who: "CA", sees: false, why: "company admin" },
    { who: "X", sees: false, why: "list agent who does not keep it" },
  ] as const;
  let id = "";
  beforeAll(async () => {
    id = await listing();
    const body = {
      version: 1,
      change: { field: "call", outcome: "PriceKept", note: "Chủ hẹn tuần sau" },
    };
    expect(await patch("LA", id, body)).toBe(200);
    expect(
      await patch("LA", id, { version: 2, change: { field: "call", outcome: "NoAnswer" } }),
    ).toBe(200);
  });

  it.each(readers)(
    "$who ($why) reads the calls, the note only with the owner's phone",
    async ({ who, sees }) => {
      const got = await calls(who, id);
      expect(
        got.map((c) => c.outcome),
        "ghi-chu-theo-quyen: thiếu cuộc gọi",
      ).toEqual(["NoAnswer", "PriceKept"]);
      expect(got.every((c) => c.isMe === (who === "LA"))).toBe(true);
      if (sees)
        expect(
          got[1]?.note,
          "ghi-chu-theo-quyen: người được xem số chủ nhà không thấy ghi chú",
        ).toBe("Chủ hẹn tuần sau");
      else
        expect(
          got.map((c) => c.note),
          "ghi-chu-theo-quyen: người không được xem số chủ nhà đọc được ghi chú",
        ).toEqual([null, null]);
    },
  );
});

/** One listing of B, kept by nobody, with one call written as the owner: a row the people of A must never reach. */
async function callOfB(): Promise<string> {
  const id = crypto.randomUUID();
  await w.db.owner.query(
    `insert into listings (id, company_id, standard_status, list_price, fee_inclusion)
     values ($1, $2, 'Active', 3000000000, 'Excluded')`,
    [id, w.B],
  );
  await w.db.owner.query(
    `insert into owner_calls (company_id, listing_id, outcome, note, caller_user_id, caller_roles)
     values ($1, $2, 'PriceKept', '[Tên] của sàn B', $3, '{CompanyAdmin}')`,
    [w.B, id, w.id.Y],
  );
  return id;
}

describe("cuoc-goi-cach-ly", () => {
  it("A reads none of B's calls, cannot add one under B's key, and the table owner is held too", async () => {
    const own = await listing();
    expect(
      await patch("LA", own, { version: 1, change: { field: "call", outcome: "NoAnswer" } }),
    ).toBe(200);
    const theirs = await callOfB();
    const seen = await asPerson(w, "LA", w.A, async (c) =>
      (
        (await c.query("select company_id::text as company from owner_calls")).rows as {
          company: string;
        }[]
      ).map((r) => r.company),
    );
    // Control: A's own call is there, so an empty read is not what passes.
    expect(seen, "cuoc-goi-cach-ly: đối chứng — sàn A không thấy cuộc gọi của mình").toContain(w.A);
    expect(
      seen.filter((c) => c !== w.A),
      "cuoc-goi-cach-ly: thấy dòng của sàn khác",
    ).toEqual([]);
    await expect(
      asPerson(w, "LA", w.A, (c) =>
        c.query(
          `insert into owner_calls (company_id, listing_id, outcome, caller_user_id, caller_roles)
           values ($1, $2, 'NoAnswer', $3, '{ListAgent}')`,
          [w.B, theirs, w.id.LA],
        ),
      ),
      "cuoc-goi-cach-ly: thêm được dòng mang khoá sàn khác",
    ).rejects.toThrow(/row-level security/);
    const rls = (
      await w.db.owner.query(
        "select relrowsecurity as on, relforcerowsecurity as forced from pg_class where oid = 'owner_calls'::regclass",
      )
    ).rows[0] as { on: boolean; forced: boolean };
    expect(rls, "cuoc-goi-cach-ly: chủ bảng không bị luật hàng ép").toEqual({
      on: true,
      forced: true,
    });
  });
});

/** The privileges on owner_calls, by role, as information_schema lists them. */
async function grants(): Promise<Record<string, string[]>> {
  const rows = (
    await w.db.owner.query(
      `select grantee, privilege_type from information_schema.role_table_grants
        where table_schema = 'public' and table_name = 'owner_calls'
        order by grantee, privilege_type`,
    )
  ).rows as { grantee: string; privilege_type: string }[];
  const out: Record<string, string[]> = {};
  for (const r of rows) out[r.grantee] = [...(out[r.grantee] ?? []), r.privilege_type];
  return out;
}

const tableOwner = async (): Promise<string> =>
  (
    (
      await w.db.owner.query(
        "select tableowner from pg_tables where schemaname = 'public' and tablename = 'owner_calls'",
      )
    ).rows[0] as { tableowner: string }
  ).tableowner;

describe("quyen-toi-thieu", () => {
  it("gives the API role select and insert on owner_calls, nothing more", async () => {
    expect((await grants())["quy_hang_app"], "quyen-toi-thieu: vai ứng dụng có quyền khác").toEqual(
      ["INSERT", "SELECT"],
    );
  });
});

describe("vai-doc-bang", () => {
  it("lets no role but the API role and the table owner select from owner_calls", async () => {
    const owner = await tableOwner();
    const readers = Object.entries(await grants())
      .filter(
        ([role, privs]) => privs.includes("SELECT") && role !== "quy_hang_app" && role !== owner,
      )
      .map(([role]) => role);
    expect(readers, "vai-doc-bang: vai khác đọc được owner_calls").toEqual([]);
  });
});

describe("chuyen-luoc-do-034", () => {
  it("applies on an empty database", async () => {
    // The suite's own world was built from nothing up to the last migration.
    const t = (await w.db.owner.query("select to_regclass('owner_calls')::text as t")).rows[0] as {
      t: string | null;
    };
    expect(t.t, "chuyen-luoc-do-034: không có bảng trên cơ sở trống").toBe("owner_calls");
  });

  it("applies on a database that holds data at 033, keeps it, and a second run applies nothing", async () => {
    const old = await world(`goi_cu_${process.pid}`, undefined, 33);
    try {
      await old.db.owner.query(
        `insert into listings (id, company_id, standard_status, list_price, fee_inclusion)
         values ($1, $2, 'Active', 3000000000, 'Excluded')`,
        [crypto.randomUUID(), old.A],
      );
      const before = (await old.db.owner.query("select count(*)::int as n from listings"))
        .rows[0] as { n: number };
      migrate(old.db.name);
      const after = (await old.db.owner.query("select count(*)::int as n from listings"))
        .rows[0] as { n: number };
      expect(after.n, "chuyen-luoc-do-034: mất dữ liệu khi áp").toBe(before.n);
      const t = (await old.db.owner.query("select to_regclass('owner_calls')::text as t"))
        .rows[0] as { t: string | null };
      expect(t.t, "chuyen-luoc-do-034: không có bảng trên cơ sở có dữ liệu").toBe("owner_calls");
      expect(() => migrate(old.db.name), "chuyen-luoc-do-034: chạy lần hai lỗi").not.toThrow();
    } finally {
      await dropWorld(old);
    }
  }, 180_000);
});
