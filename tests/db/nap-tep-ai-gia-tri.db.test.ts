// E2 and E5 of row NT-J (nap-tep-ai-gia-tri; AC-2, AC-5) on this lane's Postgres: whole files through the real handlers
// of /api/v1, the identity door and withCompany under a role that owns no table; what was written is read back as the
// owner. A company's own meaning of a word stands over the shared words, and an import made before them is never filled
// by them when it is read again.
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { sampleCatalog } from "@/modules/catalog";
import { catalogLoadStatements } from "@/modules/catalog/load-sql";
import { label } from "@/modules/company-config";
import { createCompanyLayerHandlers } from "@/modules/company-config/company-layer-http";
import { openDoor } from "@/modules/identity/action-door";
import { createAuthHandlers, tokenFrom } from "@/modules/identity/http";
import type { LoginDeps } from "@/modules/identity/login";
import type { ActionName } from "@/modules/identity/permissions";
import { captureSender } from "@/modules/identity/sender";
import { withCompany } from "@/modules/identity/with-company";
import { NO_CHOICES, valueKey, type Choices, type MarkedTable } from "@/modules/imports";
import { createImportsHandlers } from "@/modules/imports/imports-http";
import { asImporter, BATCH_ROWS, listingIdOf, rereadImportValues } from "@/modules/imports/server";

import { dropWorld, world, type Person, type World } from "./bang-quyen-world";
import { keepingAll } from "./cot-cho-cua";

const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});

const ORIGIN = "http://127.0.0.1:3486";
const URL_ = `${ORIGIN}/api/v1/imports`;
const req = (url: string, method: string, body?: unknown, cookie?: string) =>
  new Request(url, {
    method,
    headers: { "content-type": "application/json", ...(cookie ? { cookie } : {}) },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });

/** A world of three companies where LA keeps units in each, with one code for each of `codeCount` units. */
async function setUp(suffix: string, codeCount: number) {
  const w = await world(`tu_dien_chung_${suffix}`);
  worlds.push(w);
  const o = w.db.owner;
  for (const s of catalogLoadStatements(sampleCatalog())) await o.query(s.text, s.values);
  const C = (
    await o.query<{ id: string }>("insert into companies (name) values ('[Sàn C]') returning id")
  ).rows[0]!.id;
  for (const company of [w.B, C])
    await o.query(
      "insert into company_members (company_id, user_id, name, roles) values ($1, $2, '[Tên]', '{ListAgent}')",
      [company, w.id.LA],
    );
  const codes = (
    await o.query<{ value: string }>(
      `select distinct on (object_key) value from catalog_aliases
        where kind = 'ma_goc' and left(object_key, 4) = 'unt_' order by object_key, value limit $1`,
      [codeCount],
    )
  ).rows.map((r) => r.value);
  expect(codes).toHaveLength(codeCount);
  const sent = captureSender();
  const deps: LoginDeps = { pool: w.pool, secret: "test-secret-tu-dien", sender: sent.sender };
  const auth = createAuthHandlers(() => deps);
  const door = (r: Request, action: ActionName) => openDoor(() => w.pool, tokenFrom(r), action);
  const signIn = async (who: Person, company: string) => {
    const email = w.email[who];
    await auth.requestCode(req(`${ORIGIN}/api/v1/auth/code`, "POST", { email }));
    const otp = [...sent.sent]
      .reverse()
      .find((m) => m.email === email)
      ?.text.match(/\b\d{6}\b/)?.[0];
    const res = await auth.verifyCode(
      req(`${ORIGIN}/api/v1/auth/session`, "POST", { email, code: otp }),
    );
    expect(res.status, `sign in ${who}`).toBeLessThan(300);
    const cookie = (res.headers.get("set-cookie") ?? "").split(";")[0]!;
    const { company: now } = (await res.json()) as { company: { id: string } | null };
    if (now?.id !== company) {
      const chosen = await auth.chooseCompany(
        req(`${ORIGIN}/api/v1/auth/session/company`, "PUT", { companyId: company }, cookie),
      );
      expect(chosen.status, `choose the company of ${who}`).toBe(200);
    }
    return cookie;
  };
  return {
    w,
    C,
    codes,
    signIn,
    imports: keepingAll(createImportsHandlers({ door, withCompany })),
    layer: createCompanyLayerHandlers({ door, withCompany }),
  };
}
type Env = Awaited<ReturnType<typeof setUp>>;
interface Sheet {
  headers: string[];
  rows: string[][];
}

/** Previews, opens and sends every batch as the screen does. */
async function applyFile(e: Env, cookie: string, t: Sheet, choices: Choices) {
  const seen = await e.imports.preview(req(`${URL_}/preview`, "POST", { ...t, choices }, cookie));
  expect(seen.status).toBe(200);
  const m = (await seen.json()) as MarkedTable;
  const opened = await e.imports.open(
    req(
      URL_,
      "POST",
      {
        ...t,
        choices,
        fileName: "tu-dien.xlsx",
        sheetName: "Bảng hàng",
        expected: { ...m.counts, createCount: m.createCount },
      },
      cookie,
    ),
  );
  const o = (await opened.json()) as { id?: string; error?: string };
  expect(opened.status, o.error).toBe(201);
  let batches = 0;
  for (let b = 0; b * BATCH_ROWS < t.rows.length; b += 1) {
    const res = await e.imports.batch(
      req(
        `${URL_}/${o.id}/batches`,
        "POST",
        {
          headers: t.headers,
          rows: t.rows.slice(b * BATCH_ROWS, (b + 1) * BATCH_ROWS),
          choices,
          batchNo: b,
          rowOffset: b * BATCH_ROWS,
          last: (b + 1) * BATCH_ROWS >= t.rows.length,
        },
        cookie,
      ),
      o.id!,
    );
    expect(res.status, ((await res.clone().json()) as { error?: string }).error).toBe(200);
    batches += 1;
  }
  return { m, id: o.id!, batches };
}

const WORD = "Full";
const FURNISHED = { headers: ["Mã căn", "Nội thất"] };

describe("AC-2 · the company's own meaning stands over the shared words (E2)", () => {
  it("taught by an import, added in Settings, or not at all: preview and data say the same", async () => {
    const e = await setUp("e2", 201);
    // Company A taught the word in an import before the shared words: the answer is remembered from an earlier file.
    const cookieA = await e.signIn("LA", e.w.A);
    const before = await applyFile(
      e,
      cookieA,
      { ...FURNISHED, rows: [["CŨ-01", WORD]] },
      {
        ...NO_CHOICES,
        values: { [valueKey(1, WORD)]: { value: "Partially", remember: true, raw: WORD } },
        units: { [valueKey(0, "CŨ-01").split("|")[1]!]: { pending: true } },
      },
    );
    expect(before.batches).toBe(1);
    // Company B's admin adds it in Settings.
    const added = await e.layer.add(
      req(
        `${ORIGIN}/api/v1/company-layer/aliases`,
        "POST",
        { field: "Listing.furnished", raw: WORD, value: "Partially" },
        await e.signIn("Y", e.w.B),
      ),
      "aliases",
    );
    expect(added.status, await added.clone().text()).toBe(201);
    const t = { ...FURNISHED, rows: e.codes.map((c) => [c, WORD]) };
    for (const [company, value, why] of [
      [e.w.A, "Partially", "company-alias"],
      [e.w.B, "Partially", "company-alias"],
      [e.C, "Furnished", "short-spelling"],
    ] as const) {
      const cookie = await e.signIn("LA", company);
      const { m, id, batches } = await applyFile(e, cookie, t, NO_CHOICES);
      expect(batches).toBe(2);
      expect(
        [...new Set(m.cells.map((r) => `${r[1]!.value} ${r[1]!.why}`))],
        "shared word beat the company word",
      ).toEqual([`${value} ${why}`]);
      const { rows } = await e.w.db.owner.query<{ furnished: string | null; n: number }>(
        "select furnished, count(*)::int as n from listings where import_run_id::text = $1 group by 1",
        [id],
      );
      expect(rows, "shared word beat the company word").toEqual([{ furnished: value, n: 201 }]);
    }
  });
});

describe("AC-5 · an import made before the shared words is not filled by them (E5)", () => {
  it("«Đông Nam» gets its direction when read again, «ĐN» stays unread and counted", async () => {
    const e = await setUp("e5", 2);
    const cookie = await e.signIn("LA", e.w.A);
    const { id } = await applyFile(
      e,
      cookie,
      {
        headers: ["Mã căn", label("DirectionFaces")],
        rows: [
          [e.codes[0]!, "ĐN"],
          [e.codes[1]!, "Đông Nam"],
        ],
      },
      NO_CHOICES,
    );
    const direction = async () =>
      Promise.all(
        [0, 1].map(
          async (r) =>
            (
              await e.w.db.owner.query<{ direction_faces: string | null }>(
                "select direction_faces from listings where id = $1",
                [listingIdOf(id, r)],
              )
            ).rows[0]!.direction_faces,
        ),
      );
    // A file of today reads both; then the import is put back as it stood before: the words kept, no value beside them.
    expect(await direction()).toEqual(["Đông Nam", "Đông Nam"]);
    await e.w.db.owner.query(
      "update listings set direction_faces = null, direction_faces_source = null where import_run_id = $1",
      [id],
    );
    const { rows } = await e.w.db.owner.query<{ kept: { raw: string; value?: string }[] }>(
      `update import_runs set file_values_read_at = null,
         kept = (select jsonb_agg(k - 'value') from jsonb_array_elements(kept) as k)
       where id = $1 returning kept`,
      [id],
    );
    expect(rows[0]!.kept.map((k) => [k.raw, k.value])).toEqual([
      ["ĐN", undefined],
      ["Đông Nam", undefined],
    ]);
    const out = await rereadImportValues(e.w.db.owner, asImporter(e.w.pool));
    expect(await direction(), "an asked cell was guessed on re-read: ĐN").toEqual([
      null,
      "Đông Nam",
    ]);
    expect(out).toMatchObject({ imports: 1, listingsSet: 1, cellsRead: 1, cellsUnread: 1 });
  });
});
