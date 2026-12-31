// E3 and E4 of NT-C2 (nap-tep-gia-tri-theo-nhom; AC-3, AC-4, AC-5) on this lane's Postgres: whole files through the
// real handlers of /api/v1/imports, the identity door and withCompany under a role that owns no table. What the
// company's dictionary keeps is read back as the owner, never from the answer of the door.
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { fold, label, NAME_LIMIT } from "@/modules/company-config";
import { createCompanyLayerHandlers } from "@/modules/company-config/company-layer-http";
import { sampleCatalog } from "@/modules/catalog";
import { catalogLoadStatements } from "@/modules/catalog/load-sql";
import {
  answerSpelling,
  DESTINATION,
  NO_CHOICES,
  readTable,
  type Choices,
  type MarkedTable,
  type ValueQuestion,
} from "@/modules/imports";
import { createImportsHandlers } from "@/modules/imports/imports-http";
import { BATCH_ROWS, listingIdOf } from "@/modules/imports/server";
import { openDoor } from "@/modules/identity/action-door";
import { createAuthHandlers, tokenFrom } from "@/modules/identity/http";
import type { LoginDeps } from "@/modules/identity/login";
import type { ActionName } from "@/modules/identity/permissions";
import { captureSender } from "@/modules/identity/sender";
import { withCompany } from "@/modules/identity/with-company";

import { dropWorld, world, type World } from "./bang-quyen-world";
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
  const h = keepingAll(createImportsHandlers({ door, withCompany }));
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
    for (const s of q.spellings ?? [{ key: q.key, raw: q.raw }])
      values[s.key] = { value, remember: value !== null, ...answerSpelling(s.raw) };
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
  label("StandardStatus"),
  label("WithdrawnReason"),
  label("DirectionFaces"),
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
  const occupants = ["chủ ở", "Chủ ở.", "chủ ở", "chủ ở", "chủ ở", "chủ ở", "chủ ở", "chủ ở"];
  const twice = (lead: string, other: string) => [
    lead,
    other,
    ...Array.from({ length: 6 }, () => lead),
  ];
  const statuses = twice("Mở bán", "mở-bán.");
  const reasons = twice("Bán chỗ khác", "bán-chỗ-khác.");
  const directions = twice("Hg ĐN", "hg-đn.");
  return {
    headers: HEADERS,
    rows: types.map((t, i) => [
      codes[i]!,
      t,
      fees[i]!,
      furnished[i]!,
      occupants[i]!,
      statuses[i]!,
      reasons[i]!,
      directions[i]!,
    ]),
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
  "chủ ở": "Owner",
  "Mở bán": "Active",
  "Bán chỗ khác": "sold_elsewhere",
  "Hg ĐN": "Đông Nam",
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
      [
        "LK",
        "Liền-kề-x",
        LONG,
        PHONE,
        "đã gồm phí",
        "x phí",
        "NT cb",
        "chủ ở",
        "Mở bán",
        "Bán chỗ khác",
        "Hg ĐN",
      ].sort(),
    );
    await applyFile(e, cookie, t, answer(first, BY));
    expect(await aliasesOf(e, e.w.A)).toEqual(
      [
        "Listing.feeInclusion|Đã-gồm phí.|Included",
        "Listing.feeInclusion|đã gồm phí|Included",
        "Listing.furnished|NT cb|Partially",
        "Listing.furnished|nt-cb|Partially",
        "Listing.occupantType|Chủ ở.|Owner",
        "Listing.occupantType|chủ ở|Owner",
        "Listing.standardStatus|Mở bán|Active",
        "Listing.standardStatus|mở-bán.|Active",
        "Listing.withdrawnReason|Bán chỗ khác|sold_elsewhere",
        "Listing.withdrawnReason|bán-chỗ-khác.|sold_elsewhere",
        "Unit.directionFaces|Hg ĐN|Đông Nam",
        "Unit.directionFaces|hg-đn.|Đông Nam",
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
    expect(groups(other)).toHaveLength(11);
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

/** Two batches: a name and «LK-góc.» are met only in the first one, «LK» in both (S4-r1 t4). */
const NAME = "Nguyễn Văn An";
function twoBatches(): Sheet {
  const types = [NAME, "LK-góc.", ...Array.from({ length: BATCH_ROWS - 1 }, () => "LK")];
  return {
    headers: ["Mã căn", label("PropertySubType")],
    rows: types.map((t, i) => [`NHOM-${i}`, t]),
  };
}
const TOWNHOUSE_ALL = { [NAME]: "Townhouse", "LK-góc.": "Townhouse", LK: "Townhouse" };

// Round 1 finding t4: an answer to a spelling met only in an earlier batch.
describe("a spelling met in an earlier batch (E3)", () => {
  it("is remembered as the file wrote it, and a name never is", async () => {
    const e = await setUp("lo-truoc");
    const cookie = await e.cookieOf(e.w.A);
    const t = twoBatches();
    expect(t.rows.length).toBeGreaterThan(BATCH_ROWS);
    const m = await preview(e, cookie, t, NO_CHOICES);
    expect(
      groups(m).map((q) => q.raw),
      "the name was grouped or not asked",
    ).toContain(NAME);
    await applyFile(e, cookie, t, answer(m, TOWNHOUSE_ALL));
    expect(await aliasesOf(e, e.w.A), "folded key or name remembered").toEqual(
      ["Unit.propertySubType|LK|Townhouse", "Unit.propertySubType|LK-góc.|Townhouse"].toSorted(),
    );
  });

  it("is not remembered at all when the answer does not carry it: never by its folded key", async () => {
    const e = await setUp("lo-truoc-khong-chu");
    const cookie = await e.cookieOf(e.w.A);
    const t = twoBatches();
    const m = await preview(e, cookie, t, NO_CHOICES);
    const bare = answer(m, TOWNHOUSE_ALL);
    const values = Object.fromEntries(
      Object.entries(bare.values).map(([k, v]) => [k, { value: v.value, remember: v.remember }]),
    );
    await applyFile(e, cookie, t, { ...bare, values });
    expect(await aliasesOf(e, e.w.A), "folded key or name remembered").toEqual([
      "Unit.propertySubType|LK|Townhouse",
    ]);
  });

  it("an answer whose spelling is longer than a name may be is refused at the door", async () => {
    const e = await setUp("lo-chu-dai");
    const cookie = await e.cookieOf(e.w.A);
    const t = twoBatches();
    const m = await preview(e, cookie, t, NO_CHOICES);
    const sent = answer(m, TOWNHOUSE_ALL);
    const [key, v] = Object.entries(sent.values)[0]!;
    const at = (raw: string) =>
      e.h.preview(
        req(
          `${URL_}/preview`,
          "POST",
          { ...t, choices: { ...sent, values: { [key]: { ...v, raw } } } },
          cookie,
        ),
      );
    expect(
      (await at("x".repeat(NAME_LIMIT))).status,
      "a spelling within the limit was refused",
    ).toBe(200);
    expect(
      (await at("x".repeat(NAME_LIMIT + 1))).status,
      "a spelling over the limit went through",
    ).toBe(400);
  });

  it("is not remembered when the screen sends another spelling of a name the last batch holds", async () => {
    const e = await setUp("lo-cuoi-ten");
    const cookie = await e.cookieOf(e.w.A);
    const t = twoBatches();
    const last: Sheet = { ...t, rows: [...t.rows.slice(1), [`NHOM-${t.rows.length}`, NAME]] };
    expect(last.rows.findIndex((r) => r[1] === NAME)).toBeGreaterThanOrEqual(BATCH_ROWS);
    const m = await preview(e, cookie, last, NO_CHOICES);
    const sent = answer(m, TOWNHOUSE_ALL);
    const forged = Object.fromEntries(
      Object.entries(sent.values).map(([k, v]) => [
        k,
        v.raw === NAME
          ? { ...v, raw: NAME.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase() }
          : v,
      ]),
    );
    expect(
      Object.values(forged).map((v) => v.raw),
      "the forged spelling was not sent",
    ).toContain("nguyen van an");
    await applyFile(e, cookie, last, { ...sent, values: forged });
    expect(await aliasesOf(e, e.w.A), "a name slipped past the rule in lower case").toEqual(
      ["Unit.propertySubType|LK|Townhouse", "Unit.propertySubType|LK-góc.|Townhouse"].toSorted(),
    );
  });

  // Round 3 findings t1, t4: the masked name sits in the first batch, the same name in lower case in the last one. The
  // screen answers every question it shows; the lower-case cell must not reach the dictionary under the group's answer.
  it("a name in lower case whose masked twin is in an earlier batch is never remembered (S4-r3 t1, t4)", async () => {
    const e = await setUp("lo-ten-chu-thuong");
    const cookie = await e.cookieOf(e.w.A);
    const MAU = "Nguyễn Văn Mẫu";
    const lower = MAU.toLowerCase();
    const types = [MAU, ...Array.from({ length: BATCH_ROWS - 1 }, () => "LK"), lower];
    const t: Sheet = {
      headers: ["Mã căn", label("PropertySubType")],
      rows: types.map((x, i) => [`NHOM-${i}`, x]),
    };
    expect(t.rows.findIndex((r) => r[1] === lower)).toBeGreaterThanOrEqual(BATCH_ROWS);
    const m = await preview(e, cookie, t, NO_CHOICES);
    const named = groups(m).filter((q) => fold(q.raw) === fold(MAU));
    expect
      .soft(
        named.map((q) => [q.raw, q.cells, q.options?.length ?? 0]),
        "the lower-case name was grouped or asked apart from its masked twin",
      )
      .toEqual([[MAU, 2, 0]]);
    await applyFile(
      e,
      cookie,
      t,
      answer(m, { [MAU]: "Townhouse", [lower]: "Townhouse", LK: "Townhouse" }),
    );
    expect(
      await aliasesOf(e, e.w.A),
      "a name was remembered, or the control spelling was not",
    ).toEqual(["Unit.propertySubType|LK|Townhouse"]);
  });

  // Round 4 finding t1: the masked name sits in a row the import leaves out — its unit code is met twice — in the first
  // batch, so it asks nothing; its lower-case twin in the last batch asks, and must not reach the dictionary.
  it("a lower-case twin of a name in a left-out row of an earlier batch is never remembered (S4-r4 t1)", async () => {
    const e = await setUp("lo-ten-dong-bo-ra");
    const cookie = await e.cookieOf(e.w.A);
    const MAU = "Nguyễn Văn Mẫu";
    const lower = MAU.toLowerCase();
    const code = e.codes[0]!;
    const rows = [
      [code, "LK"],
      [code, MAU],
      ...Array.from({ length: BATCH_ROWS - 2 }, (_, i) => [`NHOM-${i}`, "LK"]),
      [`NHOM-${BATCH_ROWS}`, lower],
    ];
    const t: Sheet = { headers: ["Mã căn", label("PropertySubType")], rows };
    expect(t.rows.findIndex((r) => r[1] === lower)).toBeGreaterThanOrEqual(BATCH_ROWS);
    const m = await preview(e, cookie, t, NO_CHOICES);
    expect
      .soft(
        groups(m)
          .filter((q) => fold(q.raw) === fold(MAU))
          .map((q) => [q.raw, q.cells, q.options?.length ?? 0]),
        "the lower-case twin of a left-out name was grouped or asked under its own spelling",
      )
      .toEqual([[MAU, 1, 0]]);
    await applyFile(
      e,
      cookie,
      t,
      answer(m, { [MAU]: "Townhouse", [lower]: "Townhouse", LK: "Townhouse" }),
    );
    expect(
      await aliasesOf(e, e.w.A),
      "a name was remembered, or the control spelling was not",
    ).toEqual(["Unit.propertySubType|LK|Townhouse"]);
  });

  it("of a choice field made from the file: a lowercase spelling of a name is not remembered (S4-r2 t3)", async () => {
    const e = await setUp("ten-truong-moi");
    const cookie = await e.cookieOf(e.w.A);
    // The lowercase spelling comes first; the same words with capitals, which the rule masks as a name, come later.
    const cells = [
      "nguyễn văn an",
      "nguyễn văn an",
      "nguyễn-văn-an",
      "Nguyễn-Văn-An",
      ...GROUP_CELLS,
    ];
    const t: Sheet = {
      headers: ["Mã căn", "Mức giao"],
      rows: cells.map((c, i) => [e.codes[i]!, c]),
    };
    await applyFile(e, cookie, t, NO_CHOICES);
    expect(
      (await aliasesOf(e, e.w.A)).filter((a) => fold(a).includes("nguyen")),
      "a name slipped past the rule in lower case",
    ).toEqual([]);
  });

  it("a status the import cannot set is never remembered, even when the answer sends it (S4-r2 t4)", async () => {
    const e = await setUp("trang-thai-khong-dat");
    const cookie = await e.cookieOf(e.w.A);
    const t: Sheet = {
      headers: ["Mã căn", label("StandardStatus")],
      rows: ["Đã cọc", "đã cọc."].map((c, i) => [e.codes[i]!, c]),
    };
    const m = await preview(e, cookie, t, NO_CHOICES);
    expect(
      groups(m)[0]?.options?.map((o) => o.value),
      "a button of a status the import cannot set",
    ).not.toContain("Pending");
    await applyFile(e, cookie, t, answer(m, { "Đã cọc": "Pending" }));
    expect(
      await aliasesOf(e, e.w.A),
      "a spelling of a status the import cannot set was remembered",
    ).toEqual([]);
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
    // Row by row: each cell holds the option of its own group (S4-r1 t8), not a value of the right multiset.
    const written = new Map(
      (
        await e.w.db.owner.query<{ id: string; value: string }>(
          `select l.id, l.custom_fields ->> $2 as value from listings l where l.import_run_id::text = $1`,
          [id, field.code],
        )
      ).rows.map((r) => [r.id, r.value]),
    );
    expect(
      GROUP_CELLS.map((c, i) => [c, written.get(listingIdOf(id, i))]),
      "a cell got another group's option",
    ).toEqual(GROUP_CELLS.map((c) => [c, leadOf(c)]));
    // A spelling that folds to its option reads as the option itself, so the dictionary needs no entry for it.
    const secondary = [...new Set(GROUP_CELLS.filter((c) => fold(c) !== fold(leadOf(c))))];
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

// ---- group thresholds: the measures of the contract's «Đường đo», on the files themselves ------------------------------

const DIR = join(process.cwd(), "tests/fixtures/nhap-excel");
interface Group {
  lead: string;
  spellings: string[];
}
const KEY = JSON.parse(readFileSync(join(DIR, "gia-tri-nhom/dap-an.json"), "utf8")) as {
  legal: Group[];
  finish: Group[];
  companyB: { field: string; options: string[]; firstQuestions: number };
};

async function sheetFrom(name: string): Promise<Sheet> {
  const t = await readTable(new Blob([readFileSync(join(DIR, name))]), name);
  if (!t.ok) throw new Error(`${name}: ${t.problem}`);
  return { headers: t.headers, rows: t.rows };
}

const columnOf = (
  m: MarkedTable,
  test: (t: NonNullable<MarkedTable["columns"][number]["target"]>) => boolean,
) => m.columns.findIndex((c) => c.target !== null && test(c.target));
const askedIn = (m: MarkedTable, column: number) =>
  groups(m).filter((q) => q.column === column).length;
/** The same rows under other unit codes, so the next import lists new units and asks what it would ask of them. */
const otherCodes = (t: Sheet, unitAt: number): Sheet => ({
  ...t,
  rows: t.rows.map((r) => r.map((c, j) => (j === unitAt && c.trim() !== "" ? `${c.trim()}-2` : c))),
});
/** Every answer the screen would send: the first value of each group, remembered. */
const firstOptions = (m: MarkedTable): Choices => {
  const values: Choices["values"] = {};
  for (const q of groups(m))
    for (const s of q.spellings ?? [{ key: q.key, raw: q.raw }])
      values[s.key] = {
        value: q.options?.[0]?.value ?? q.raw,
        remember: true,
        ...answerSpelling(s.raw),
      };
  return { ...NO_CHOICES, values };
};

/** Where a standard field's value lands on a listing row as Postgres returns it (`listPrice` → `list_price`). */
const snake = (name: string) => name.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`);

/**
 * Cells with text that end neither as a value on the listing of their row nor in the record of the import (AC-7),
 * read from what Postgres holds after the import (S4-r1 t11): the preview only says what the import promised for each
 * cell, never whether the write kept it. A kept cell counts on its own row only.
 */
async function lostCells(e: Env, m: MarkedTable, t: Sheet, id: string) {
  const run = (
    await e.w.db.owner.query<{
      kept: { row: number; header: string; raw: string }[];
      company: string;
    }>("select kept, company_id as company from import_runs where id = $1", [id])
  ).rows[0]!;
  const listings = new Map(
    (
      await e.w.db.owner.query<{ id: string; l: Record<string, unknown> }>(
        "select l.id, to_jsonb(l) as l from listings l where l.import_run_id::text = $1",
        [id],
      )
    ).rows.map((r) => [r.id, r.l]),
  );
  const codes = new Map(
    (
      await e.w.db.owner.query<{ name: string; code: string }>(
        "select name, code from company_fields where company_id = $1 and retired_at is null",
        [run.company],
      )
    ).rows.map((r) => [fold(r.name), r.code]),
  );
  const same = (a: unknown, b: unknown) => a !== undefined && a !== null && String(a) === String(b);
  let lost = 0;
  t.rows.forEach((r, i) =>
    r.forEach((raw, j) => {
      const c = m.columns[j]!;
      const target = c.target;
      if (raw.trim() === "" || !target || "skip" in target) return;
      if ("standard" in target && target.standard === "unitCode") return;
      const kept = run.kept.some(
        (k) => k.row === i && k.header === c.header && k.raw.trim() === raw.trim(),
      );
      const listing = listings.get(listingIdOf(id, i));
      const promised = m.cells[i]![j]!.value;
      const custom = (listing?.["custom_fields"] ?? {}) as Record<string, unknown>;
      let stored = false;
      if (listing && promised !== null) {
        if ("standard" in target) {
          const place = DESTINATION[target.standard];
          stored = "listing" in place && same(listing[snake(place.listing)], promised);
        } else if ("custom" in target) stored = same(custom[target.custom], promised);
        else if ("newField" in target)
          stored = same(custom[codes.get(fold(target.newField.name)) ?? ""], promised);
      }
      if (!stored && !kept) lost += 1;
    }),
  );
  return lost;
}

// The run's ceiling for the one case that imports the real-shaped sheet twice and the hand-typed file: 21 s on a quiet
// mini at both the round-1 code and the round-2 code (S4-r2, Bàn M6), over 60 s while the grading machine ran E3 and the
// browser tests beside it. The contract sets no time; the default 60 s of vitest.db.config.ts is only the runner's ceiling.
const THRESHOLD_CASE_MS = 180_000;

describe("group thresholds (E4)", () => {
  it(
    "meets every threshold of the contract on the real-shaped file and the hand-typed one",
    async () => {
      const e = await setUp("nguong");
      const measures: Record<string, number> = {};
      // Company A, empty: the real-shaped sheet twice, and the hand-typed file.
      const a = await e.cookieOf(e.w.A);
      const real = await sheetFrom("ghep-cot/dang-that.xlsx");
      const r1 = await preview(e, a, real, NO_CHOICES);
      const typeAt = columnOf(r1, (x) => "standard" in x && x.standard === "Unit.propertySubType");
      const realUnitAt = columnOf(r1, (x) => "standard" in x && x.standard === "unitCode");
      expect([typeAt, realUnitAt], "a column of the real-shaped sheet not found").not.toContain(-1);
      measures["Loại căn, dang-that, lần đầu"] = askedIn(r1, typeAt);
      // The zero of the second import means something only if the first one asked (S4-r1 t7).
      expect(measures["Loại căn, dang-that, lần đầu"], "nothing asked the first time").toBe(6);
      const realChoices = firstOptions(r1);
      const r1Applied = await applyFile(e, a, real, realChoices);
      // Counted on the table the import was opened with: a preview after it reads every row as already listed.
      measures["Ô mất, dang-that"] = await lostCells(e, r1Applied.m, real, r1Applied.id);
      const r2 = await preview(e, a, otherCodes(real, realUnitAt), NO_CHOICES);
      measures["Loại căn, dang-that, lần hai"] = askedIn(r2, typeAt);

      const typed = await sheetFrom("gia-tri-nhom/phap-ly-hoan-thien.xlsx");
      const t1 = await preview(e, a, typed, NO_CHOICES);
      const legalAt = columnOf(t1, (x) => "standard" in x && x.standard === "Listing.legalStatus");
      const finishAt = columnOf(t1, (x) => "newField" in x);
      expect([legalAt, finishAt], "a column of the hand-typed file not found").not.toContain(-1);
      const fresh = t1.columns[finishAt]!.target as { newField: { options: string[] } };
      measures["Lựa chọn của trường Hoàn thiện tạo mới"] = fresh.newField.options.length;
      expect(fresh.newField.options).toEqual(KEY.finish.map((g) => g.lead));
      measures["Câu hỏi giá trị, Pháp lý"] = askedIn(t1, legalAt);
      const tApplied = await applyFile(e, a, typed, NO_CHOICES);
      // Each cell holds the leading spelling of its own group in the hand-written key (S4-r1 t8), row by row.
      const leadOfLegal = new Map(KEY.legal.flatMap((g) => g.spellings.map((sp) => [sp, g.lead])));
      const legalById = new Map(
        (
          await e.w.db.owner.query<{ id: string; legal: string | null }>(
            "select id, legal_status as legal from listings where import_run_id::text = $1",
            [tApplied.id],
          )
        ).rows.map((x) => [x.id, x.legal]),
      );
      const legalRows = typed.rows.flatMap((r, i) => (r[legalAt]!.trim() === "" ? [] : [i]));
      expect(legalRows.length, "no legal cell in the hand-typed file").toBeGreaterThan(0);
      expect(
        legalRows.map((i) => [i, legalById.get(listingIdOf(tApplied.id, i))]),
        "a cell got another group's spelling",
      ).toEqual(
        legalRows.map((i) => [i, leadOfLegal.get(typed.rows[i]![legalAt]!) ?? "not in the key"]),
      );
      measures["Cách viết pháp lý khác nhau ghi vào tin"] = new Set(
        [...legalById.values()].filter((x) => x !== null),
      ).size;
      measures["Ô mất, tệp gõ tay"] = await lostCells(e, t1, typed, tApplied.id);

      // Company B: its own «Hoàn thiện» of four options, made through /api/v1.
      const b = await e.cookieOf(e.w.B);
      const layer = createCompanyLayerHandlers({
        door: (r: Request, action: ActionName) => openDoor(() => e.w.pool, tokenFrom(r), action),
        withCompany,
      });
      const made = await layer.add(
        req(
          `${ORIGIN}/api/v1/company-layer/fields`,
          "POST",
          { name: KEY.companyB.field, kind: "single_select", options: KEY.companyB.options },
          b,
        ),
        "fields",
      );
      expect(made.status).toBeLessThan(300);
      const b1 = await preview(e, b, typed, NO_CHOICES);
      const bFinishAt = columnOf(b1, (x) => "custom" in x);
      expect(bFinishAt, "company B's field not found").toBeGreaterThanOrEqual(0);
      measures["Câu hỏi giá trị, Hoàn thiện, lần đầu"] = askedIn(b1, bFinishAt);
      expect(
        measures["Câu hỏi giá trị, Hoàn thiện, lần đầu"],
        "nothing asked the first time",
      ).toBeGreaterThan(0);
      await applyFile(e, b, typed, firstOptions(b1));
      const bUnitAt = columnOf(b1, (x) => "standard" in x && x.standard === "unitCode");
      expect(bUnitAt, "unit code column not found").toBeGreaterThanOrEqual(0);
      const b2 = await preview(e, b, otherCodes(typed, bUnitAt), NO_CHOICES);
      measures["Câu hỏi giá trị, Hoàn thiện, lần hai"] = askedIn(b2, bFinishAt);

      console.info(
        ["Thước | Đo", ...Object.entries(measures).map(([k, v]) => `${k} | ${v}`)].join("\n"),
      );
      expect(measures).toMatchObject({
        "Loại căn, dang-that, lần hai": 0,
        "Lựa chọn của trường Hoàn thiện tạo mới": KEY.finish.length,
        "Câu hỏi giá trị, Pháp lý": 0,
        "Cách viết pháp lý khác nhau ghi vào tin": KEY.legal.length,
        "Câu hỏi giá trị, Hoàn thiện, lần hai": 0,
        "Ô mất, dang-that": 0,
        "Ô mất, tệp gõ tay": 0,
      });
      expect(measures["Câu hỏi giá trị, Hoàn thiện, lần đầu"]).toBeLessThanOrEqual(
        KEY.companyB.firstQuestions,
      );
    },
    THRESHOLD_CASE_MS,
  );
});
