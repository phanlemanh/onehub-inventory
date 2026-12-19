// E3 and E4 of NT-C2 (nap-tep-gia-tri-theo-nhom; AC-3, AC-4, AC-5) on this lane's Postgres: whole files through the
// real handlers of /api/v1/imports, the identity door and withCompany under a role that owns no table. What the
// company's dictionary keeps is read back as the owner, never from the answer of the door.
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { label } from "@/modules/company-config";
import { sampleCatalog } from "@/modules/catalog";
import { catalogLoadStatements } from "@/modules/catalog/load-sql";
import { NO_CHOICES, type Choices, type MarkedTable, type ValueQuestion } from "@/modules/imports";
import { createImportsHandlers } from "@/modules/imports/imports-http";
import { BATCH_ROWS } from "@/modules/imports/server";
import { openDoor } from "@/modules/identity/action-door";
import { createAuthHandlers, tokenFrom } from "@/modules/identity/http";
import type { LoginDeps } from "@/modules/identity/login";
import type { ActionName } from "@/modules/identity/permissions";
import { captureSender } from "@/modules/identity/sender";
import { withCompany } from "@/modules/identity/with-company";

import { dropWorld, world, type World } from "./bang-quyen-world";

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

async function setUp(suffix: string) {
  const w = await world(`nhap_tep_gia_tri_nhom_${suffix}`);
  worlds.push(w);
  for (const s of catalogLoadStatements(sampleCatalog())) await w.db.owner.query(s.text, s.values);
  await w.db.owner.query(
    "insert into company_members (company_id, user_id, name, roles) values ($1, $2, '[Tên]', '{ListAgent}')",
    [w.B, w.id.LA],
  );
  const codes = (
    await w.db.owner.query<{ value: string }>(
      "select value from catalog_aliases where kind = 'ma_goc' and left(object_key, 4) = 'unt_' order by value limit 24",
    )
  ).rows.map((r) => r.value);
  const sent = captureSender();
  const deps: LoginDeps = { pool: w.pool, secret: "test-secret-gia-tri-nhom", sender: sent.sender };
  const auth = createAuthHandlers(() => deps);
  const door = (r: Request, action: ActionName) => openDoor(() => w.pool, tokenFrom(r), action);
  const h = createImportsHandlers({ door, withCompany });
  const cookieOf = async (company: string) => {
    const email = w.email.LA;
    await auth.requestCode(req(`${ORIGIN}/api/v1/auth/code`, "POST", { email }));
    const otp = [...sent.sent]
      .reverse()
      .find((m) => m.email === email)
      ?.text.match(/\b\d{6}\b/)?.[0];
    const res = await auth.verifyCode(
      req(`${ORIGIN}/api/v1/auth/session`, "POST", { email, code: otp }),
    );
    const cookie = (res.headers.get("set-cookie") ?? "").split(";")[0]!;
    const chosen = await auth.chooseCompany(
      req(`${ORIGIN}/api/v1/auth/session/company`, "PUT", { companyId: company }, cookie),
    );
    expect(chosen.status).toBe(200);
    return cookie;
  };
  return { w, h, codes, cookieOf };
}
type Env = Awaited<ReturnType<typeof setUp>>;
interface Sheet {
  headers: string[];
  rows: string[][];
}

async function preview(e: Env, cookie: string, t: Sheet, choices: Choices) {
  const res = await e.h.preview(req(`${URL_}/preview`, "POST", { ...t, choices }, cookie));
  expect(res.status).toBe(200);
  return (await res.json()) as MarkedTable;
}

/** Previews, opens and sends every batch as the screen does; the last one carries the cells of the new fields. */
async function applyFile(e: Env, cookie: string, t: Sheet, choices: Choices) {
  const m = await preview(e, cookie, t, choices);
  const opened = await e.h.open(
    req(
      URL_,
      "POST",
      {
        ...t,
        choices,
        fileName: "gia-tri-nhom.xlsx",
        sheetName: "Bảng hàng",
        expected: { ...m.counts, createCount: m.createCount },
      },
      cookie,
    ),
  );
  const o = (await opened.json()) as { id?: string; error?: string };
  expect(opened.status, o.error).toBe(201);
  const fresh = m.columns.filter((c) => c.target && "newField" in c.target).map((c) => c.index);
  for (let b = 0; b * BATCH_ROWS < t.rows.length; b += 1) {
    const last = (b + 1) * BATCH_ROWS >= t.rows.length;
    const res = await e.h.batch(
      req(
        `${URL_}/${o.id}/batches`,
        "POST",
        {
          headers: t.headers,
          rows: t.rows.slice(b * BATCH_ROWS, (b + 1) * BATCH_ROWS),
          choices,
          batchNo: b,
          rowOffset: b * BATCH_ROWS,
          last,
          ...(last
            ? {
                allNewFieldCells: Object.fromEntries(
                  t.rows.flatMap((r, i) => fresh.map((j) => [`${i}:${j}`, r[j] ?? ""])),
                ),
              }
            : {}),
        },
        cookie,
      ),
      o.id!,
    );
    expect(res.status, ((await res.clone().json()) as { error?: string }).error).toBe(200);
  }
  return { m, id: o.id! };
}

const groups = (m: MarkedTable) =>
  m.questions.flatMap((q): ValueQuestion[] => (q.kind === "value" ? [q] : []));

/** The person's answers as the screen sends them: one value for every spelling of each group it names. */
function answer(m: MarkedTable, by: Record<string, string | null>): Choices {
  const values: Choices["values"] = {};
  for (const q of groups(m)) {
    if (!(q.raw in by)) continue;
    const value = by[q.raw]!;
    for (const s of q.spellings ?? [{ key: q.key }])
      values[s.key] = { value, remember: value !== null };
  }
  return { ...NO_CHOICES, values };
}

const aliasesOf = async (e: Env, company: string) =>
  (
    await e.w.db.owner.query<{ field: string; raw: string; value: string }>(
      "select field, raw, value from company_value_aliases where company_id = $1 and retired_at is null order by field, raw",
      [company],
    )
  ).rows
    .map((r) => `${r.field}|${r.raw}|${r.value}`)
    .toSorted();

const LONG = "Căn liền kề góc hai mặt tiền đường nội khu lớn";
const PHONE = "LK gọi 0900 000 012";
const HEADERS = [
  "Mã căn",
  label("PropertySubType"),
  label("FeeInclusion"),
  label("Furnished"),
  label("OccupantType"),
];
/** Each closed column written several ways; the type column also holds a long spelling and one with a phone number. */
function sheetOf(codes: string[]): Sheet {
  const types = ["LK", "LK", "lk.", "LK-", "Liền-kề-x", "Liền kề x", LONG, PHONE];
  const fees = [
    "đã gồm phí",
    "Đã-gồm phí.",
    "đã gồm phí",
    "ĐÃ GỒM PHÍ",
    "x phí",
    "x phí",
    "x phí",
    "x phí",
  ];
  const furnished = ["NT cb", "nt-cb", "NT cb", "NT cb", "NT cb", "NT cb", "NT cb", "NT cb"];
  const occupants = [
    "chủ đang ở",
    "Chủ đang ở.",
    "chủ đang ở",
    "chủ đang ở",
    "chủ đang ở",
    "chủ đang ở",
    "chủ đang ở",
    "chủ đang ở",
  ];
  return {
    headers: HEADERS,
    rows: types.map((t, i) => [codes[i]!, t, fees[i]!, furnished[i]!, occupants[i]!]),
  };
}
const BY: Record<string, string | null> = {
  LK: "Townhouse",
  "Liền-kề-x": "Townhouse",
  [LONG]: "Townhouse",
  [PHONE]: "Townhouse",
  "đã gồm phí": "Included",
  "x phí": null,
  "NT cb": "Partially",
  "chủ đang ở": "Owner",
};

describe("the company's dictionary remembers each spelling of a group (E3)", () => {
  it("keeps every spelling answered, keeps none kept as written, too long or with personal data", async () => {
    const e = await setUp("nho");
    const cookie = await e.cookieOf(e.w.A);
    const t = sheetOf(e.codes);
    const first = await preview(e, cookie, t, NO_CHOICES);
    expect(
      groups(first)
        .map((q) => q.raw)
        .sort(),
    ).toEqual(
      ["LK", "Liền-kề-x", LONG, PHONE, "đã gồm phí", "x phí", "NT cb", "chủ đang ở"].sort(),
    );
    await applyFile(e, cookie, t, answer(first, BY));
    expect(await aliasesOf(e, e.w.A)).toEqual(
      [
        "Listing.feeInclusion|Đã-gồm phí.|Included",
        "Listing.feeInclusion|đã gồm phí|Included",
        "Listing.furnished|NT cb|Partially",
        "Listing.furnished|nt-cb|Partially",
        "Listing.occupantType|Chủ đang ở.|Owner",
        "Listing.occupantType|chủ đang ở|Owner",
        "Unit.propertySubType|LK|Townhouse",
        "Unit.propertySubType|LK-|Townhouse",
        "Unit.propertySubType|Liền kề x|Townhouse",
        "Unit.propertySubType|Liền-kề-x|Townhouse",
        "Unit.propertySubType|lk.|Townhouse",
      ].sort(),
    );
    expect(await aliasesOf(e, e.w.B)).toEqual([]);
  });

  it("asks no group the dictionary holds on the next file, and asks again in another company", async () => {
    const e = await setUp("lan-hai");
    const cookie = await e.cookieOf(e.w.A);
    const first = sheetOf(e.codes.slice(0, 8));
    await applyFile(e, cookie, first, answer(await preview(e, cookie, first, NO_CHOICES), BY));
    const next = sheetOf(e.codes.slice(8, 16));
    next.rows[0]![1] = "LK..";
    const again = await preview(e, cookie, next, NO_CHOICES);
    expect(
      groups(again)
        .map((q) => q.raw)
        .sort(),
    ).toEqual([LONG, PHONE, "x phí"].sort());
    expect(again.cells[0]![1]).toMatchObject({
      mark: "fixed",
      value: "Townhouse",
      why: "company-alias",
    });
    const other = await preview(e, await e.cookieOf(e.w.B), next, NO_CHOICES);
    expect(groups(other)).toHaveLength(8);
  });

  it("undoing the import takes away the spellings it added", async () => {
    const e = await setUp("hoan-tac");
    const cookie = await e.cookieOf(e.w.A);
    const t = sheetOf(e.codes);
    const { id } = await applyFile(
      e,
      cookie,
      t,
      answer(await preview(e, cookie, t, NO_CHOICES), BY),
    );
    expect((await aliasesOf(e, e.w.A)).length).toBeGreaterThan(0);
    const undo = await e.h.undo(req(`${URL_}/${id}/undo`, "POST", {}, cookie), id);
    expect(undo.status).toBe(200);
    expect(await aliasesOf(e, e.w.A)).toEqual([]);
  });
});

const GROUPS: [string, string[]][] = [
  ["Ráp", ["Ráp", "Ráp", "RÁP", "ráp."]],
  ["Cơ sở", ["Cơ sở", "Cơ sở", "cơ-sở", "CƠ SỞ."]],
  ["Đủ món", ["Đủ món", "Đủ món", "đủ-món", "ĐỦ MÓN!"]],
];
const leadOf = (raw: string) => GROUPS.find(([, s]) => s.includes(raw))![0];
const GROUP_CELLS = GROUPS.flatMap(([, s]) => s);

describe("a choice field made from the file (E4)", () => {
  it("takes one option per group, writes each cell's option and remembers the other spellings", async () => {
    const e = await setUp("truong-moi");
    const cookie = await e.cookieOf(e.w.A);
    const t: Sheet = {
      headers: ["Mã căn", "Mức giao"],
      rows: GROUP_CELLS.map((c, i) => [e.codes[i]!, c]),
    };
    const m = await preview(e, cookie, t, NO_CHOICES);
    expect(groups(m)).toHaveLength(0);
    const { id } = await applyFile(e, cookie, t, NO_CHOICES);
    const field = (
      await e.w.db.owner.query<{ code: string; options: string[] }>(
        "select code, options from company_fields where company_id = $1 and name = 'Mức giao' and retired_at is null",
        [e.w.A],
      )
    ).rows[0]!;
    expect(field.options).toEqual(GROUPS.map(([lead]) => lead));
    const written = (
      await e.w.db.owner.query<{ value: string }>(
        `select l.custom_fields ->> $2 as value from listings l
           where l.import_run_id::text = $1 order by l.created_at, l.id`,
        [id, field.code],
      )
    ).rows.map((r) => r.value);
    expect(written.toSorted()).toEqual(GROUP_CELLS.map(leadOf).toSorted());
    const secondary = [...new Set(GROUP_CELLS.filter((c) => c !== leadOf(c)))];
    expect(await aliasesOf(e, e.w.A)).toEqual(
      secondary.map((raw) => `${field.code}|${raw}|${leadOf(raw)}`).toSorted(),
    );
    const undo = await e.h.undo(req(`${URL_}/${id}/undo`, "POST", {}, cookie), id);
    expect(undo.status).toBe(200);
    expect(await aliasesOf(e, e.w.A)).toEqual([]);
  });

  it("a field the company already has asks an odd spelling with the field's own options, adding none", async () => {
    const e = await setUp("truong-co-san");
    const options = ["Ráp", "Cơ sở", "Đủ món", "Sang"];
    await e.w.db.owner.query(
      "insert into company_fields (company_id, code, name, kind, options, position) values ($1, 'muc_giao', 'Mức giao', 'single_select', $2::jsonb, 9)",
      [e.w.A, JSON.stringify(options)],
    );
    const cookie = await e.cookieOf(e.w.A);
    const t: Sheet = {
      headers: ["Mã căn", "Mức giao"],
      rows: [...GROUP_CELLS, "Sang trọng", "sang-trọng"].map((c, i) => [e.codes[i]!, c]),
    };
    const m = await preview(e, cookie, t, NO_CHOICES);
    const asked = groups(m);
    expect(asked.map((q) => q.raw)).toEqual(["Sang trọng"]);
    expect(asked[0]!.options!.map((o) => o.value)).toEqual(options);
    await applyFile(e, cookie, t, answer(m, { "Sang trọng": "Sang" }));
    const after = (
      await e.w.db.owner.query<{ options: string[] }>(
        "select options from company_fields where company_id = $1 and code = 'muc_giao'",
        [e.w.A],
      )
    ).rows[0]!.options;
    expect(after).toEqual(options);
    expect(await aliasesOf(e, e.w.A)).toEqual([
      "muc_giao|Sang trọng|Sang",
      "muc_giao|sang-trọng|Sang",
    ]);
  });
});
