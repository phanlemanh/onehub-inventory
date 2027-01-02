// E3 and E4 of nap-tep-co-khong-doc-dung-nghia: yes-or-no cells read by their meaning, imported through the real handlers of
// /api/v1/imports (the identity door, withCompany under a role that owns no table) and applied, then read back as the
// table owner. Every cell of the table cell × note home × batch × field gets its own soft assert, so a red names its cell.
// The setup follows the repository's habit: each DB test file keeps its own (nhap-tep-co-khong-giu-chu.db.test.ts).
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { sampleCatalog } from "@/modules/catalog";
import { catalogLoadStatements } from "@/modules/catalog/load-sql";
import { NO_CHOICES, type Choices, type MarkedTable } from "@/modules/imports";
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
  const w = await world(`dung_nghia_${suffix}`);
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
  const deps: LoginDeps = { pool: w.pool, secret: "test-secret-dung-nghia", sender: sent.sender };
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
        fileName: "dung-nghia.xlsx",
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

const FIELD = "Chính chủ";
const FIELD_CODE = "chinh_chu";
const MASKED = "Nguyễn Văn Mẫu";
type Home = "cot" | "truong" | "khong";
type At = "dau" | "cuoi";
type Own = "co-san" | "moi";
type Value = boolean | "absent";

/**
 * One row a shape. `value` is what the field holds, absent when the cell gives no answer; `note` the row's note when the
 * note has a home. With no home a cell with a note asks as a whole, and an unanswered question writes nothing.
 */
const MEANING: readonly { cell: string; value: Value; note?: string }[] = [
  { cell: "chưa cọc", value: false, note: "chưa cọc" },
  { cell: "không có người ở", value: false, note: "không có người ở" },
  { cell: "đã cọc", value: "absent", note: "đã cọc" },
  { cell: "đã thuê", value: "absent", note: "đã thuê" },
  { cell: "đã cọc, không", value: "absent", note: "đã cọc, không" },
  { cell: "có, đã cọc", value: true, note: "đã cọc" },
  { cell: "chưa có", value: false },
  { cell: "N/A", value: "absent" },
  { cell: "N/A chờ sổ", value: "absent", note: "N/A chờ sổ" },
  // Positive control: a value and a note of its own.
  { cell: "có, chủ đi vắng", value: true, note: "chủ đi vắng" },
];

/**
 * A cell that holds a person's data stays whole and asks: no value and nothing in the note. `control` is the same cell
 * less the number or the name, which splits and gives its note, so «nothing ever splits» cannot pass here.
 */
const PERSONAL: readonly { cell: string; control: string; value: Value; note: string }[] = [
  { cell: "chưa cọc 0900 000 001", control: "chưa cọc ngay", value: false, note: "chưa cọc ngay" },
  { cell: "đã cọc 0900.000.002", control: "đã cọc rồi", value: "absent", note: "đã cọc rồi" },
  {
    cell: "chưa cọc, chị [Tên] giữ",
    control: "chưa cọc, giữ chỗ",
    value: false,
    note: "chưa cọc, giữ chỗ",
  },
  {
    cell: "đã cọc cho nguyễn văn mẫu",
    control: "đã cọc cho khách",
    value: "absent",
    note: "đã cọc cho khách",
  },
  {
    cell: "không có nguyễn văn mẫu ở",
    control: "không có ai ở",
    value: false,
    note: "không có ai ở",
  },
  // The masked cell itself, whose twins are the two rows above.
  { cell: MASKED, control: "không, chủ ở xa", value: false, note: "chủ ở xa" },
];

const CASES = (["cot", "truong", "khong"] as const).flatMap((home) =>
  (["dau", "cuoi"] as const).flatMap((at) =>
    (["co-san", "moi"] as const).map((own) => [home, at, own] as const),
  ),
);

/** Imports the cells, one unit a row, in the first or the last batch, and reads value and note back from each listing. */
async function readBack(cells: readonly string[], home: Home, at: At, own: Own, name: string) {
  const e = await setUp(`${name}_${home}_${at}_${own}`.replaceAll("-", "_"));
  const addField = (code: string, field: string, kind: string, position: number) =>
    e.w.db.owner.query(
      "insert into company_fields (company_id, code, name, kind, options, position) values ($1, $2, $3, $4, '[]'::jsonb, $5)",
      [e.w.A, code, field, kind, position],
    );
  if (home === "truong") await addField("ghi_chu", NOTE_HEADER, "text", 9);
  if (own === "co-san") await addField(FIELD_CODE, FIELD, "boolean", 8);
  const cookie = await e.cookieOf(e.w.A);
  const noteColumn = home === "cot";
  const headers = ["Mã căn", FIELD, ...(noteColumn ? [NOTE_HEADER] : [])];
  const sheetRows = cells.map((cell, i) => [e.codes[i]!, cell, ...(noteColumn ? [""] : [])]);
  // A plain row with a note of its own: an empty note column is skipped, so it would make no home.
  sheetRows.push([e.codes[cells.length]!, "có", ...(noteColumn ? ["khách đã xem"] : [])]);
  const fillers = Array.from({ length: BATCH_ROWS }, (_, i) =>
    headers.map((_, j) => (j === 0 ? `TL-${i}` : "")),
  );
  const first = at === "dau" ? 0 : BATCH_ROWS;
  const rows = at === "dau" ? [...sheetRows, ...fillers] : [...fillers, ...sheetRows];
  const skipRows = rows.flatMap((_, i) => (i >= first && i < first + sheetRows.length ? [] : [i]));
  const target =
    own === "co-san"
      ? { custom: FIELD_CODE }
      : { newField: { name: FIELD, kind: "boolean" as const, options: [] } };
  const choices: Choices = { ...NO_CHOICES, skipRows, columns: { 1: { target } } };
  const id = await applyFile(e, cookie, { headers, rows }, choices);
  const fields = await liveFields(e, e.w.A);
  const codeOf = (field: string) => fields.find((f) => f.name === field)?.code;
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
  return cells.map((_, i) => {
    const l = byId.get(listingIdOf(id, first + i));
    if (!l) return null;
    const held = l.custom_fields;
    return {
      value: fieldCode && fieldCode in held ? held[fieldCode] : "absent",
      note: noteCode ? (held[noteCode] ?? null) : null,
      status: l.standard_status,
      all: JSON.stringify(held),
    };
  });
}

describe("yes-or-no cells by their meaning, read back from the listing (E3)", () => {
  it.each(CASES)("note home «%s», rows in the %s batch, %s field", async (home, at, own) => {
    const cells = MEANING.map((r) => r.cell);
    const got = await readBack(cells, home, at, own, "nghia");
    const batch = at === "dau" ? "lô thường" : "lô cuối";
    MEANING.forEach((r, i) => {
      const where = `«${r.cell}», home ${home}, ${batch}, ${own}`;
      const l = got[i];
      expect.soft(l, `no listing: ${where}`).toBeTruthy();
      if (!l) return;
      const asks = r.note !== undefined && home === "khong";
      expect.soft(l.value, `value: ${where}`).toBe(asks ? "absent" : r.value);
      expect.soft(l.note, `note: ${where}`).toBe(asks ? null : (r.note ?? null));
      expect.soft(l.status, `status changed without a person: ${where}`).not.toBe("Closed");
    });
  });
});

describe("a yes-or-no cell with a person's data gives none of it to the note (E4)", () => {
  it.each(CASES.filter(([home]) => home !== "khong"))(
    "note home «%s», rows in the %s batch, %s field",
    async (home, at, own) => {
      const cells = PERSONAL.flatMap((p) => [p.cell, p.control]);
      const got = await readBack(cells, home, at, own, "nguoi");
      const batch = at === "dau" ? "lô thường" : "lô cuối";
      PERSONAL.forEach((p, i) => {
        const l = got[2 * i];
        const c = got[2 * i + 1];
        const where = `${p.cell}, home ${home}, ${batch}, ${own}`;
        expect.soft(l, `no listing: ${where}`).toBeTruthy();
        expect.soft(l?.value, `value next to personal data: ${where}`).toBe("absent");
        expect.soft(l?.note, `personal data in the note: ${where}`).toBeNull();
        expect
          .soft(/0900|\[Tên\]|mẫu/i.test(l?.all ?? ""), `personal data in the note: ${where}`)
          .toBe(false);
        expect.soft(c?.value, `control value: ${p.control}, ${where}`).toBe(p.value);
        expect.soft(c?.note, `control note: ${p.control}, ${where}`).toBe(p.note);
      });
    },
  );
});
