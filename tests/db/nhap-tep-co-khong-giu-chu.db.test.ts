// E3, E3b and E4b of nap-tep-co-khong-giu-chu: a yes-or-no cell imported through the real handlers of /api/v1/imports
// (the identity door, withCompany under a role that owns no table) and applied, then read back as the table owner. Every
// cell of the table cell shape × note home × batch × field gets its own soft assert, so a red names the cell it is about.
// The setup follows the repository's habit: each DB test file keeps its own (tests/db/nhap-tep-tach-o.db.test.ts).
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { TEXT_VALUE_LIMIT } from "@/modules/company-config";
import { sampleCatalog } from "@/modules/catalog";
import { catalogLoadStatements } from "@/modules/catalog/load-sql";
import { NO_CHOICES, valueKey, type Choices, type MarkedTable } from "@/modules/imports";
import { createImportsHandlers } from "@/modules/imports/imports-http";
import { NOTE_HEADER } from "@/modules/imports/known-words";
import { BATCH_ROWS, listingIdOf } from "@/modules/imports/server";
import { sentAtEnd } from "@/modules/imports/split-write";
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

const ORIGIN = "http://127.0.0.1:3487";
const URL_ = `${ORIGIN}/api/v1/imports`;
const req = (url: string, method: string, body?: unknown, cookie?: string) =>
  new Request(url, {
    method,
    headers: { "content-type": "application/json", ...(cookie ? { cookie } : {}) },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });

async function setUp(suffix: string) {
  const w = await world(`co_khong_${suffix}`);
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
  const deps: LoginDeps = { pool: w.pool, secret: "test-secret-co-khong", sender: sent.sender };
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

/** Previews, opens and sends every batch as the screen does; the last one carries the cells sentAtEnd names. */
async function applyFile(e: Env, cookie: string, t: Sheet, choices: Choices) {
  const p = await e.h.preview(req(`${URL_}/preview`, "POST", { ...t, choices }, cookie));
  expect(p.status).toBe(200);
  const m = (await p.json()) as MarkedTable;
  const opened = await e.h.open(
    req(
      URL_,
      "POST",
      {
        ...t,
        choices,
        fileName: "co-khong.xlsx",
        sheetName: "Bảng hàng",
        expected: { ...m.counts, createCount: m.createCount },
      },
      cookie,
    ),
  );
  const o = (await opened.json()) as { id?: string; error?: string };
  expect(opened.status, o.error).toBe(201);
  const end = sentAtEnd(m.columns);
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
                  t.rows.flatMap((r, i) => end.map((j) => [`${i}:${j}`, r[j] ?? ""])),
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
  return o.id!;
}

const liveFields = async (e: Env, company: string) =>
  (
    await e.w.db.owner.query<{ code: string; name: string }>(
      "select code, name from company_fields where company_id = $1 and retired_at is null order by position",
      [company],
    )
  ).rows;

const FIELD = "Có sổ riêng";
const FIELD_CODE = "co_so_rieng";
// Two short of the limit: the shortest note part with its « · » no longer fits, so every row with a note part overflows.
const LONG = `khách đã xem ${"x".repeat(TEXT_VALUE_LIMIT - 15)}`;
type Home = "cot" | "truong" | "khong" | "dai";
type At = "dau" | "cuoi";
type Own = "co-san" | "moi";

/**
 * One row a shape. `value` is what the field holds when the note has a home; `whole` what it holds when the cell asks as
 * a whole (absent: no key, unless the row is answered); `note` the row's note part when it has a home.
 */
const ROWS: readonly {
  cell: string;
  value: boolean | "absent";
  whole: boolean | "absent";
  note?: string;
  answer?: string;
  personal?: true;
}[] = [
  { cell: "Có, chủ k nghe máy", value: true, whole: "absent", note: "chủ k nghe máy" },
  {
    cell: "Không, chủ đi vắng",
    value: false,
    whole: false,
    note: "chủ đi vắng",
    answer: "false",
  },
  { cell: "có 2 sổ", value: true, whole: "absent", note: "2 sổ" },
  { cell: "có sổ riêng", value: true, whole: true },
  { cell: "Không, đã bán", value: false, whole: false },
  { cell: "chủ nói có", value: "absent", whole: "absent" },
  { cell: "Có, 0900 000 001", value: "absent", whole: "absent", personal: true },
  { cell: "Có, gọi 0900.000.002", value: "absent", whole: "absent", personal: true },
  { cell: "Có, chị [Tên] đi vắng", value: "absent", whole: "absent", personal: true },
];

const CASES = (["cot", "truong", "khong", "dai"] as const).flatMap((home) =>
  (["dau", "cuoi"] as const).flatMap((at) =>
    (["co-san", "moi"] as const).map((own) => [home, at, own] as const),
  ),
);

describe("yes-or-no cells read back from the listing (E3, E3b, E4b)", () => {
  it.each(CASES)(
    "note home «%s», rows in the %s batch, %s field",
    async (home: Home, at: At, own: Own) => {
      const e = await setUp(`${home}_${at}_${own}`.replaceAll("-", "_"));
      if (home === "truong")
        await e.w.db.owner.query(
          "insert into company_fields (company_id, code, name, kind, options, position) values ($1, 'ghi_chu', $2, 'text', '[]'::jsonb, 9)",
          [e.w.A, NOTE_HEADER],
        );
      if (own === "co-san")
        await e.w.db.owner.query(
          "insert into company_fields (company_id, code, name, kind, options, position) values ($1, $2, $3, 'boolean', '[]'::jsonb, 8)",
          [e.w.A, FIELD_CODE, FIELD],
        );
      const cookie = await e.cookieOf(e.w.A);
      const noteColumn = home === "cot" || home === "dai";
      const headers = ["Mã căn", FIELD, ...(noteColumn ? [NOTE_HEADER] : [])];
      const written = home === "dai" ? LONG : "";
      const sheetRows = ROWS.map((r, i) => [e.codes[i]!, r.cell, ...(noteColumn ? [written] : [])]);
      // A plain row with a note of its own: an empty note column is skipped, so it would make no home.
      sheetRows.push([
        e.codes[ROWS.length]!,
        "có",
        ...(noteColumn ? [home === "dai" ? LONG : "khách đã xem"] : []),
      ]);
      const fillers = Array.from({ length: BATCH_ROWS }, (_, i) =>
        headers.map((_, j) => (j === 0 ? `TL-${i}` : "")),
      );
      const first = at === "dau" ? 0 : BATCH_ROWS;
      const rows = at === "dau" ? [...sheetRows, ...fillers] : [...fillers, ...sheetRows];
      const skipRows = rows.flatMap((_, i) =>
        i >= first && i < first + sheetRows.length ? [] : [i],
      );
      const target =
        own === "co-san"
          ? { custom: FIELD_CODE }
          : { newField: { name: FIELD, kind: "boolean" as const, options: [] } };
      const choices: Choices = {
        ...NO_CHOICES,
        skipRows,
        columns: { 1: { target } },
        values: Object.fromEntries(
          ROWS.flatMap((r) =>
            r.answer ? [[valueKey(1, r.cell), { value: r.answer, remember: false }]] : [],
          ),
        ),
      };
      const id = await applyFile(e, cookie, { headers, rows }, choices);
      const fields = await liveFields(e, e.w.A);
      const codeOf = (name: string) => fields.find((f) => f.name === name)?.code;
      const fieldCode = own === "co-san" ? FIELD_CODE : codeOf(FIELD);
      const noteCode = home === "truong" ? "ghi_chu" : codeOf(NOTE_HEADER);
      const { rows: listings } = await e.w.db.owner.query<{
        id: string;
        standard_status: string;
        custom_fields: Record<string, unknown>;
      }>(
        "select id::text, standard_status, custom_fields from listings where import_run_id::text = $1",
        [id],
      );
      const byId = new Map(listings.map((l) => [l.id, l]));
      const kept = home === "cot" || home === "truong";
      const batch = at === "dau" ? "lô thường" : "lô cuối";
      ROWS.forEach((r, i) => {
        const l = byId.get(listingIdOf(id, first + i));
        const where = `«${r.cell}», home ${home}, ${batch}, ${own}`;
        expect.soft(l, `no listing: ${where}`).toBeDefined();
        if (!l) return;
        const fields = l.custom_fields;
        const want = r.note && !kept ? r.whole : r.value;
        const got = fieldCode && fieldCode in fields ? fields[fieldCode] : "absent";
        expect.soft(got, `text lost: ${where}`).toBe(want);
        const note = noteCode ? (fields[noteCode] ?? null) : null;
        const wantNote = home === "dai" ? LONG : r.note && kept ? r.note : null;
        expect.soft(note, `text lost: ${where}`).toBe(wantNote);
        if (r.personal) {
          const text = String(note ?? "");
          expect
            .soft(/\d{3}/.test(text.replace(LONG, "")), `personal text in note: ${r.cell} ${batch}`)
            .toBe(false);
          expect
            .soft(text.includes("[Tên]"), `personal text in note: ${r.cell} ${batch}`)
            .toBe(false);
        }
        // A sale word is a proposal for a person: nobody accepted it here, so the status is the file's.
        expect
          .soft(l.standard_status, `status changed without a person: ${where}`)
          .not.toBe("Closed");
      });
    },
  );
});
