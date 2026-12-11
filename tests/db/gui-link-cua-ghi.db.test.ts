// Roadmap row 16 (gui-link) on this lane's Postgres: the write door POST /api/v1/share-links through the real handler,
// the identity door and withCompany under the API role. Company A holds the people of the permission-table world
// (LA, BA, TL, CA, X); Y is CompanyAdmin of B. The sample inventory is loaded into A and B as the owner, plus fourteen
// more ready listings of A, so one send of 30 ready units exists. One block per eval (_acceptance/gui-link/evals.yaml),
// named as the eval's runner calls it (rang/chay.sh).
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { sampleInventoryData } from "@/app/(app)/inventory-sample-data";
import { openDoor } from "@/modules/identity/action-door";
import { createAuthHandlers, tokenFrom } from "@/modules/identity/http";
import type { LoginDeps } from "@/modules/identity/login";
import type { ActionName } from "@/modules/identity/permissions";
import { captureSender } from "@/modules/identity/sender";
import { withCompany } from "@/modules/identity/with-company";
import { readyToList } from "@/modules/listings";
import { checkSendable } from "@/modules/listings/send-check";
import { newShareCode } from "@/modules/sharing/code";
import { createShareLinksHandlers, type ShareLinksDeps } from "@/modules/sharing/create-share-link";

import { dropWorld, world, type Person, type World } from "./bang-quyen-world";
import { seedSampleInventory } from "./can-mau";

const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});

const ORIGIN = "http://127.0.0.1:3487";
function req(body: unknown, cookie?: string): Request {
  return new Request(`${ORIGIN}/api/v1/share-links`, {
    method: "POST",
    headers: { "content-type": "application/json", ...(cookie ? { cookie } : {}) },
    body: JSON.stringify(body),
  });
}

/** The sample listings by what a send makes of them: Active and ready, Active and not ready, not Active. */
function sampleKinds() {
  const d = sampleInventoryData();
  const upiOf = new Map(d.listingUnits.map((x) => [x.listingId, x.upi]));
  const numberOf = new Map(d.units.map((u) => [u.upi, u.unitNumber]));
  const kinds = { ready: [] as string[], notReady: [] as string[], notActive: [] as string[] };
  for (const l of d.current) {
    const ready = readyToList({ ...l, unitNumber: numberOf.get(upiOf.get(l.id) ?? "") }).ready;
    if (l.standardStatus !== "Active") kinds.notActive.push(l.id);
    else (ready ? kinds.ready : kinds.notReady).push(l.id);
  }
  return kinds;
}

async function sendWorld(suffix: string) {
  const w = await world(`gui_link_${suffix}`);
  worlds.push(w);
  const o = w.db.owner;
  const a = await seedSampleInventory(o, w.A);
  const b = await seedSampleInventory(o, w.B);
  const kinds = sampleKinds();
  // Fourteen more Active, ready listings of A on catalog units nobody lists, so A has 30 ready units.
  const spare = (
    await o.query<{ upi: string }>(
      `select upi from catalog_units
        where upi not in (select upi from listing_units where company_id = $1) order by upi limit 14`,
      [w.A],
    )
  ).rows;
  const extra: string[] = [];
  for (const [i, s] of spare.entries()) {
    const id = crypto.randomUUID();
    await o.query(
      `insert into listings (id, company_id, standard_status, list_price, legal_status, occupant_type)
       values ($1, $2, 'Active', $3, 'Sổ hồng', 'Vacant')`,
      [id, w.A, 3_000_000_000 + i],
    );
    await o.query(
      `insert into listing_units (listing_id, company_id, upi, open) values ($1, $2, $3, true)`,
      [id, w.A, s.upi],
    );
    extra.push(id);
  }
  const ready = [...kinds.ready.map(a.idOf), ...extra];
  expect(ready.length).toBe(30);

  const sent = captureSender();
  const deps: LoginDeps = { pool: w.pool, secret: "test-secret-gui-link", sender: sent.sender };
  const auth = createAuthHandlers(() => deps);
  const post = (url: string, method: string, body: unknown, cookie?: string) =>
    new Request(url, {
      method,
      headers: { "content-type": "application/json", ...(cookie ? { cookie } : {}) },
      body: JSON.stringify(body),
    });
  const signIn = async (who: Person, company: string): Promise<string> => {
    const email = w.email[who];
    await auth.requestCode(post(`${ORIGIN}/api/v1/auth/code`, "POST", { email }));
    const mail = [...sent.sent].reverse().find((m) => m.email === email);
    const otp = mail?.text.match(/\b\d{6}\b/)?.[0];
    const res = await auth.verifyCode(
      post(`${ORIGIN}/api/v1/auth/session`, "POST", { email, code: otp }),
    );
    if (!res.ok) throw new Error(`đăng nhập ${who} trả ${res.status}`);
    const cookie = (res.headers.get("set-cookie") ?? "").split(";")[0]!;
    const json = (await res.json()) as { company: { id: string } | null };
    if (json.company?.id !== company) {
      const chosen = await auth.chooseCompany(
        post(`${ORIGIN}/api/v1/auth/session/company`, "PUT", { companyId: company }, cookie),
      );
      if (!chosen.ok) throw new Error(`chọn sàn của ${who} trả ${chosen.status}`);
    }
    return cookie;
  };
  const door = (r: Request, action: ActionName) => openDoor(() => w.pool, tokenFrom(r), action);
  const handlerDeps: ShareLinksDeps = {
    door,
    withCompany,
    checkSendable,
    newCode: () => newShareCode(),
  };
  const counts = async () => {
    const one = async (t: string) =>
      Number((await o.query<{ n: string }>(`select count(*) as n from ${t}`)).rows[0]!.n);
    return { links: await one("share_link"), units: await one("share_link_listing") };
  };
  return {
    w,
    signIn,
    handlerDeps,
    counts,
    ids: {
      ready,
      notReady: kinds.notReady.map(a.idOf),
      notActive: kinds.notActive.map(a.idOf),
      ofB: kinds.ready.map(b.idOf),
    },
  };
}

type SendWorld = Awaited<ReturnType<typeof sendWorld>>;

/**
 * E3's matrix, written before the code: what the door answers to each pick, and whether a refusal left both tables as
 * they were. Returns the cells that differ; nothing when the door holds AC-3.
 */
async function e3Problems(s: SendWorld, deps: ShareLinksDeps): Promise<string[]> {
  const { create } = createShareLinksHandlers(deps);
  const cookie = await s.signIn("BA", s.w.A);
  const NO_SUCH = "00000000-0000-4000-8000-0000000000ee";
  const [r0, r1] = s.ids.ready as [string, string];
  const cases: {
    name: string;
    ids: string[];
    status: number;
    error?: string;
    listed?: string[];
  }[] = [
    {
      name: "not ready",
      ids: [r0, s.ids.notReady[0]!],
      status: 422,
      error: "listing_not_ready",
      listed: [s.ids.notReady[0]!],
    },
    {
      name: "not active",
      ids: [r0, s.ids.notActive[0]!],
      status: 422,
      error: "listing_not_active",
      listed: [s.ids.notActive[0]!],
    },
    {
      name: "other company",
      ids: [r0, s.ids.ofB[0]!],
      status: 422,
      error: "listing_not_found",
      listed: [s.ids.ofB[0]!],
    },
    {
      name: "no such id",
      ids: [NO_SUCH],
      status: 422,
      error: "listing_not_found",
      listed: [NO_SUCH],
    },
    { name: "duplicate", ids: [r0, r1, r0], status: 422, error: "duplicate_listing", listed: [r0] },
    { name: "none", ids: [], status: 422, error: "no_listings" },
    { name: "31", ids: [...s.ids.ready, NO_SUCH], status: 422, error: "too_many_listings" },
    { name: "30 ready", ids: s.ids.ready, status: 201 },
  ];
  const problems: string[] = [];
  for (const c of cases) {
    const before = await s.counts();
    const res = await create(req({ listingIds: c.ids }, cookie));
    const body = (await res.json()) as { error?: string; listingIds?: string[] };
    const after = await s.counts();
    if (res.status !== c.status) {
      problems.push(
        c.name === "not ready" && res.status === 201
          ? "server accepted a listing that is not ready"
          : `${c.name}: ${res.status} ${body.error ?? ""}`,
      );
      continue;
    }
    if (c.error && body.error !== c.error) problems.push(`${c.name}: ${body.error}`);
    if (c.listed && JSON.stringify(body.listingIds) !== JSON.stringify(c.listed))
      problems.push(`${c.name}: listingIds ${JSON.stringify(body.listingIds)}`);
    if (c.status !== 201 && JSON.stringify(before) !== JSON.stringify(after))
      problems.push(`${c.name}: refused but written`);
    if (c.status === 201 && (after.links !== before.links + 1 || after.units !== before.units + 30))
      problems.push(
        `${c.name}: wrote ${after.links - before.links} links, ${after.units - before.units} units`,
      );
  }
  return problems;
}

describe("gui-link-cua-ghi", () => {
  it("E3: the eight picks of the matrix answer as written, and a refusal writes nothing", async () => {
    const s = await sendWorld("e3");
    expect(await e3Problems(s, s.handlerDeps)).toEqual([]);
  });

  it("E3 break: a door that skips the ready check is named", async () => {
    const s = await sendWorld("e3_vo");
    const lax: ShareLinksDeps = {
      ...s.handlerDeps,
      checkSendable: async (c, ids) =>
        (await checkSendable(c, ids)).map((x) => (x.found ? { ...x, missing: [] } : x)),
    };
    expect(await e3Problems(s, lax)).toContain("server accepted a listing that is not ready");
  });

  it("E9: two links with one code are refused by the database", async () => {
    const s = await sendWorld("e9");
    const o = s.w.db.owner;
    const code = newShareCode();
    await o.query("insert into share_link (company_id, sender_id, code) values ($1, $2, $3)", [
      s.w.A,
      s.w.id.BA,
      code,
    ]);
    await expect(
      o.query("insert into share_link (company_id, sender_id, code) values ($1, $2, $3)", [
        s.w.A,
        s.w.id.LA,
        code,
      ]),
    ).rejects.toThrow(/share_link_code_key/);
  });

  it("E10: a message in the body is stored nowhere; a blank recipient is stored as null; order kept", async () => {
    const s = await sendWorld("e10");
    const { create } = createShareLinksHandlers(s.handlerDeps);
    const cookie = await s.signIn("BA", s.w.A);
    const message = "Em gửi anh/chị 3 căn TIN-RIENG-9137";
    const picked = [s.ids.ready[2]!, s.ids.ready[0]!, s.ids.ready[1]!];
    const res = await create(req({ listingIds: picked, recipientName: "   ", message }, cookie));
    expect(res.status).toBe(201);
    const made = (await res.json()) as { id: string; code: string; url: string };
    expect(made.url).toBe(`${ORIGIN}/s/${made.code}`);
    const o = s.w.db.owner;
    const link = (await o.query("select * from share_link where id = $1", [made.id]))
      .rows[0] as Record<string, unknown>;
    expect(link.recipient_name).toBeNull();
    expect(link.sender_id).toBe(s.w.id.BA);
    expect(link.open_count).toBe(0);
    expect(Object.values(link).some((v) => String(v).includes("TIN-RIENG-9137"))).toBe(false);
    const units = (
      await o.query<{ listing_id: string; position: number }>(
        "select listing_id, position from share_link_listing where share_link_id = $1 order by position",
        [made.id],
      )
    ).rows;
    expect(units.map((u) => u.listing_id)).toEqual(picked);
    expect(units.map((u) => u.position)).toEqual([0, 1, 2]);
  });
});

describe("gui-link-quyen-tao", () => {
  it("E5: the company admin is refused with nothing written; three roles send in their own name", async () => {
    const s = await sendWorld("e5");
    const { create } = createShareLinksHandlers(s.handlerDeps);
    const before = await s.counts();
    const ca = await create(req({ listingIds: [s.ids.ready[0]!] }, await s.signIn("CA", s.w.A)));
    expect(ca.status).toBe(403);
    expect(await ca.json()).toEqual({ error: "forbidden" });
    expect(await s.counts()).toEqual(before);
    for (const who of ["BA", "LA", "TL"] as const) {
      const res = await create(
        req(
          {
            listingIds: [s.ids.ready[0]!],
            recipientName: "[Tên]",
            senderId: s.w.id.X,
            sender_id: s.w.id.X,
          },
          await s.signIn(who, s.w.A),
        ),
      );
      expect(res.status, who).toBe(201);
      const { id } = (await res.json()) as { id: string };
      const row = (
        await s.w.db.owner.query<{ sender_id: string }>(
          "select sender_id from share_link where id = $1",
          [id],
        )
      ).rows[0]!;
      expect(row.sender_id, who).toBe(s.w.id[who]);
    }
  });
});
