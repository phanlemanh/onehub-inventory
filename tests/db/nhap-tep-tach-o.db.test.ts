// E5, E8, E9 and E10 of NT-C3 (nap-tep-tach-o-nhieu-nghia; AC-3, AC-4, AC-5, AC-8) on this lane's Postgres: whole files
// through the real handlers of /api/v1/imports, the identity door and withCompany under a role that owns no table. What
// was written is read back as the owner, never from the answer of the door. Written before the code of Task 5.
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { inventorySendInput } from "@/app/(app)/inventory-send-input";
import { catalogAttributesOf, rowsOf } from "@/app/(app)/inventory-view";
import { PUBLIC_UNIT_WORDS } from "@/app/(app)/public-unit-words";
import { fold, groupKey, label, TEXT_VALUE_LIMIT } from "@/modules/company-config";
import { sampleCatalog } from "@/modules/catalog";
import { catalogLoadStatements } from "@/modules/catalog/load-sql";
import {
  cellKey,
  NO_CHOICES,
  readTable,
  valueKey,
  type Choices,
  type MarkedTable,
} from "@/modules/imports";
import { createImportsHandlers } from "@/modules/imports/imports-http";
import { BATCH_ROWS, listingIdOf } from "@/modules/imports/server";
import { NOTE_HEADER } from "@/modules/imports/known-words";
import { sentAtEnd, withFileNote } from "@/modules/imports/split-write";
import { openDoor } from "@/modules/identity/action-door";
import { createAuthHandlers, tokenFrom } from "@/modules/identity/http";
import type { LoginDeps } from "@/modules/identity/login";
import type { ActionName } from "@/modules/identity/permissions";
import { captureSender } from "@/modules/identity/sender";
import { readInventory } from "@/modules/listings/inventory-read";
import { customerCopies, publicUnit, publicUnitText } from "@/modules/sharing";
import { withCompany } from "@/modules/identity/with-company";

import { asPerson, dropWorld, world, type World } from "./bang-quyen-world";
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
  const w = await world(`nhap_tep_tach_o_${suffix}`);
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
  const deps: LoginDeps = { pool: w.pool, secret: "test-secret-tach-o", sender: sent.sender };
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

/** Previews, opens and sends every batch as the screen does; the last one carries the cells sentAtEnd names. */
async function applyFile(e: Env, cookie: string, t: Sheet, choices: Choices) {
  const m = await preview(e, cookie, t, choices);
  const opened = await e.h.open(
    req(
      URL_,
      "POST",
      {
        ...t,
        choices,
        fileName: "tach-o.xlsx",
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
  return { m, id: o.id! };
}

const FIXTURE = join(import.meta.dirname, "..", "fixtures", "nhap-excel");
/** The code the unit control of E6 (tests/chep-cho-khach-luat-an.test.ts) writes its note under; E6 here pins it. */
const UNIT_CONTROL_NOTE_CODE = "ghi_chu";
async function sheetFrom(dir: string, name: string): Promise<Sheet> {
  const file = await readTable(new File([readFileSync(join(FIXTURE, dir, name))], name), name);
  if (!file.ok) throw new Error(file.problem);
  return { headers: [...file.headers], rows: file.rows.map((r) => [...r]) };
}

interface HandCell {
  row: number;
  column: string;
  raw: string;
  split: boolean;
  value?: string | null;
  note?: string[];
  signal?: string | null;
}
interface HandRow {
  row: number;
  note: string | null;
  proposal: string | null;
}
const hand = JSON.parse(readFileSync(join(FIXTURE, "o-nhieu-nghia", "dap-an.json"), "utf8")) as {
  cells: HandCell[];
  rows: HandRow[];
};

/** The listings an import wrote, by data row (0-based), read as the owner. */
async function listingsOf(e: Env, runId: string) {
  const { rows } = await e.w.db.owner.query<{
    id: string;
    standard_status: string;
    withdrawn_reason: string | null;
    custom_fields: Record<string, unknown>;
  }>(
    "select id::text, standard_status, withdrawn_reason, custom_fields from listings where import_run_id::text = $1",
    [runId],
  );
  return rows;
}
const liveFields = async (e: Env, company: string) =>
  (
    await e.w.db.owner.query<{ code: string; name: string }>(
      "select code, name from company_fields where company_id = $1 and retired_at is null order by position",
      [company],
    )
  ).rows;
/** The company's live fields a sheet's note column is named like, by group key. */
const noteFieldsOf = async (e: Env, company: string) =>
  (await liveFields(e, company)).filter((f) => groupKey(f.name) === groupKey(NOTE_HEADER));
const count = async (e: Env, sql: string, args: unknown[]) =>
  Number((await e.w.db.owner.query<{ n: string }>(sql, args)).rows[0]!.n);

describe("split thresholds (E8)", () => {
  it("every hand cell of the test file splits as the hand answers say; each listing's note is the hand note", async () => {
    const e = await setUp("e8");
    const cookie = await e.cookieOf(e.w.A);
    const t = await sheetFrom("o-nhieu-nghia", "o-nhieu-nghia.xlsx");
    const m = await preview(e, cookie, t, NO_CHOICES);
    const right = hand.cells.filter((c) => {
      const j = t.headers.findIndex((h) => h === c.column);
      const cell = m.cells[c.row - 1]?.[j];
      if (!cell) return false;
      if (!c.split) return cell.split === undefined;
      return (
        cell.split !== undefined &&
        (c.value === undefined || cell.value === c.value) &&
        JSON.stringify(cell.split.note) === JSON.stringify(c.note ?? []) &&
        (cell.split.signal ?? null) === (c.signal ?? null)
      );
    }).length;
    console.info(`E8 o-nhieu-nghia: ${right}/${hand.cells.length} ô đúng đáp án`);
    expect(right, "split thresholds").toBe(hand.cells.length);
    // The file's own note column becomes a field named as the file wrote it; each note follows the column's text.
    const { m: written, id } = await applyFile(e, cookie, t, NO_CHOICES);
    const at = t.headers.findIndex((h) => groupKey(h) === groupKey(NOTE_HEADER));
    const fields = await noteFieldsOf(e, e.w.A);
    expect(
      fields.map((f) => f.name),
      "the note column's field",
    ).toEqual([t.headers[at]]);
    const code = fields[0]!.code;
    const byId = new Map((await listingsOf(e, id)).map((l) => [l.id, l]));
    expect(byId.size).toBe(written.createCount);
    const got = written.rows.map((r, i) =>
      r.fate === "create" ? (byId.get(listingIdOf(id, i))?.custom_fields[code] ?? null) : "-",
    );
    // A hand row's note is the listing's whole note value: the file's note cell first, « · », then the split notes.
    const want = written.rows.map((r, i) =>
      r.fate === "create" ? (hand.rows.find((h) => h.row === i + 1)?.note ?? null) : "-",
    );
    expect(got, "a note lost or changed on the way to the listing").toEqual(want);
  });

  it.each([
    ["Ghi chú", "e8_cot_1"],
    ["GHI CHÚ", "e8_cot_2"],
    ["ghi chu:", "e8_cot_3"],
  ])(
    "a note column headed «%s» becomes a field named exactly so, holding the notes",
    async (header, suffix) => {
      const e = await setUp(suffix);
      const cookie = await e.cookieOf(e.w.A);
      const t = {
        headers: ["Mã căn", "Pháp lý", header],
        rows: [
          [e.codes[0]!, "Sổ hồng, chủ k nghe máy", "khách đã xem"],
          [e.codes[1]!, "Sổ hồng, chủ k nghe máy", ""],
          [e.codes[2]!, "Sổ hồng", "view sông"],
        ],
      };
      const { id } = await applyFile(e, cookie, t, NO_CHOICES);
      const fields = await noteFieldsOf(e, e.w.A);
      expect(
        fields.map((f) => f.name),
        "the field is not named as the file wrote it",
      ).toEqual([header]);
      const byId = new Map(
        (await listingsOf(e, id)).map((l) => [l.id, l.custom_fields[fields[0]!.code]]),
      );
      expect(t.rows.map((_, i) => byId.get(listingIdOf(id, i)) ?? null)).toEqual([
        "khách đã xem · chủ k nghe máy",
        "chủ k nghe máy",
        "view sông",
      ]);
    },
  );

  it("a file with no note column, for a company with no note field: no field is made, the cells stay whole", async () => {
    const e = await setUp("e8-khong-cot");
    const cookie = await e.cookieOf(e.w.A);
    const t = {
      headers: ["Mã căn", "Pháp lý"],
      rows: [
        [e.codes[0]!, "Sổ hồng, chủ k nghe máy"],
        [e.codes[1]!, "Sổ hồng"],
      ],
    };
    const fieldsBefore = await liveFields(e, e.w.A);
    const { m, id } = await applyFile(e, cookie, t, NO_CHOICES);
    expect(m.cells[0]![1]!.split, "the cell is read whole").toBeUndefined();
    // S4 round 1: the whole cell is written to the listing as it was before row NT-C3 — no part of it is lost.
    const { rows: legal } = await e.w.db.owner.query<{ id: string; legal_status: string | null }>(
      "select id::text, legal_status from listings where import_run_id::text = $1",
      [id],
    );
    const byId = new Map(legal.map((l) => [l.id, l.legal_status]));
    expect(t.rows.map((_, i) => byId.get(listingIdOf(id, i)) ?? null)).toEqual([
      "Sổ hồng, chủ k nghe máy",
      "Sổ hồng",
    ]);
    expect(await liveFields(e, e.w.A), "a note field made without a note column").toEqual(
      fieldsBefore,
    );
  });

  /**
   * The lost-text sweep as a table (rule 56, S4 round 2): every kind a column splits as — a closed set, a free standard
   * text, and a new field of each kind (text, number, date, choice, yes or no) — times the part the cell gives — a note
   * part, or a sale word (S4 round 4: every kind has both) — times every way a row's note goes — the
   * sheet's note column, the company's note field, no home, too long for its field — times where the rows sit: a batch
   * that is not the last, or the last one, where the new fields are written. Each cell is read back from the listing
   * after Apply: every character is in the column's field, or in the note, or the cell is read whole as before NT-C3.
   */
  type SweepRow = {
    header: string;
    raw: string;
    /** What the field holds when the cell splits, or the whole cell when it never gives a part to the note. */
    read: unknown;
    /** What the field holds when the cell is read whole for want of a home for its note. */
    whole?: unknown;
    /** The part the cell gives the note when it splits. */
    note?: string;
    /** The person's answer to the whole cell's question, by the whole cell's key. */
    answer?: string;
  };
  const SWEEP_ROWS: SweepRow[] = [
    {
      header: "Loại căn",
      raw: "Căn hộ, chủ k nghe máy",
      read: "Condominium",
      whole: "Condominium",
      note: "chủ k nghe máy",
      answer: "Condominium",
    },
    // A sale word gives no note part: the row's note has nothing to keep, so the cell splits wherever the note goes.
    { header: "Loại căn", raw: "Căn hộ, đã bán", read: "Condominium" },
    {
      header: "Pháp lý",
      raw: "Sổ hồng, chủ k nghe máy",
      read: "Sổ hồng",
      whole: "Sổ hồng, chủ k nghe máy",
      note: "chủ k nghe máy",
    },
    { header: "Pháp lý", raw: "Sổ hồng, đã bán", read: "Sổ hồng" },
    {
      header: "Tầm nhìn riêng",
      raw: "view sông, chủ k nghe máy",
      read: "view sông, chủ k nghe máy",
    },
    { header: "Tầm nhìn riêng", raw: "view sông, đã bán", read: "view sông" },
    { header: "Số đo riêng", raw: "85, view sông", read: 85, answer: "85" },
    { header: "Số đo riêng", raw: "90, đã bán", read: 90 },
    // A new field gives no part to the note: the date cell with words after it stays whole and is answered by the whole
    // cell, read as the column reads a date.
    {
      header: "Ngày hẹn riêng",
      raw: "12/11/2026, chủ k nghe máy",
      read: "2026-11-12",
      answer: "12/11/2026",
    },
    { header: "Ngày hẹn riêng", raw: "12/11/2026, đã bán", read: "2026-11-12" },
    { header: "Hạng riêng", raw: "Loại A, chủ k nghe máy", read: "Loại A", answer: "Loại A" },
    { header: "Hạng riêng", raw: "Loại B, đã bán", read: "Loại B" },
    // A yes-or-no field gives its yes or no to the field and the rest to the note, or asks by the whole cell when the
    // note has no home (nap-tep-co-khong-giu-chu, Ngoài-A of the NT-C3 sweep evidence).
    {
      header: "Có sổ riêng",
      raw: "Có, chủ k nghe máy",
      read: true,
      whole: true,
      note: "chủ k nghe máy",
      answer: "true",
    },
    { header: "Có sổ riêng", raw: "Không, đã bán", read: false },
  ];
  const SWEEP_NEW: Record<
    string,
    { kind: "text" | "number" | "date" | "single_select" | "boolean"; options: string[] }
  > = {
    "Tầm nhìn riêng": { kind: "text", options: [] },
    "Số đo riêng": { kind: "number", options: [] },
    "Ngày hẹn riêng": { kind: "date", options: [] },
    "Hạng riêng": { kind: "single_select", options: ["Loại A", "Loại B"] },
    "Có sổ riêng": { kind: "boolean", options: [] },
  };
  /** The kind splitKindOf gives the cell's column: the two standard columns, or a new field of its kind. */
  const kindOf = (r: SweepRow): string =>
    r.header === "Loại căn"
      ? "closed"
      : r.header === "Pháp lý"
        ? "free"
        : `field/${SWEEP_NEW[r.header]!.kind}`;
  const SWEEP_HEADERS = ["Mã căn", ...new Set(SWEEP_ROWS.map((r) => r.header))];
  /** An original note that leaves no room for « · chủ k nghe máy» in a text field. */
  const SWEEP_LONG = `khách đã xem ${"x".repeat(TEXT_VALUE_LIMIT - 20)}`;
  type Home = "cot" | "truong" | "khong" | "dai";
  const STANDARD_COLUMN: Record<string, string> = {
    "Loại căn": "property_sub_type",
    "Pháp lý": "legal_status",
  };
  it.each(
    (["cot", "truong", "khong", "dai"] as const).flatMap((home) =>
      (["dau", "cuoi"] as const).map((at) => [home, at] as const),
    ),
  )(
    "every split kind keeps its text: note home «%s», rows in the %s batch",
    async (home: Home, at) => {
      const e = await setUp(`e8-bang-${home}-${at}`);
      if (home === "truong")
        await e.w.db.owner.query(
          "insert into company_fields (company_id, code, name, kind, options, position) values ($1, 'ghi_chu', $2, 'text', '[]'::jsonb, 9)",
          [e.w.A, NOTE_HEADER],
        );
      const cookie = await e.cookieOf(e.w.A);
      const noteColumn = home === "cot" || home === "dai";
      const headers = noteColumn ? [...SWEEP_HEADERS, NOTE_HEADER] : SWEEP_HEADERS;
      const sweep = SWEEP_ROWS.map((r, i) => {
        const row = headers.map((h) => (h === r.header ? r.raw : ""));
        row[0] = e.codes[i]!;
        if (home === "dai") row[headers.length - 1] = SWEEP_LONG;
        return row;
      });
      // A plain row, as a real file has: the read parts written alone (a free column splits by a part its column writes
      // alone), and a note column that is not empty (an empty one is skipped, so it makes no home).
      const plain = headers.map((h) =>
        h === "Loại căn"
          ? "Căn hộ"
          : h === "Pháp lý"
            ? "Sổ hồng"
            : h === NOTE_HEADER
              ? home === "dai"
                ? SWEEP_LONG
                : "khách đã xem"
              : "",
      );
      plain[0] = e.codes[SWEEP_ROWS.length]!;
      sweep.push(plain);
      const fillers = Array.from({ length: BATCH_ROWS }, (_, i) =>
        headers.map((_, j) => (j === 0 ? `TL-${i}` : "")),
      );
      const first = at === "dau" ? 0 : BATCH_ROWS;
      const rows = at === "dau" ? [...sweep, ...fillers] : [...fillers, ...sweep];
      const fillerRows = rows.flatMap((_, i) =>
        i >= first && i < first + sweep.length ? [] : [i],
      );
      const choices: Choices = {
        ...NO_CHOICES,
        skipRows: fillerRows,
        columns: Object.fromEntries(
          Object.entries(SWEEP_NEW).map(([name, f]) => [
            headers.indexOf(name),
            { target: { newField: { name, ...f } } },
          ]),
        ),
        values: Object.fromEntries(
          SWEEP_ROWS.flatMap((r) =>
            r.answer
              ? [[valueKey(headers.indexOf(r.header), r.raw), { value: r.answer, remember: false }]]
              : [],
          ),
        ),
      };
      const t = { headers, rows };
      const { id } = await applyFile(e, cookie, t, choices);
      const fields = await liveFields(e, e.w.A);
      const codeOf = (name: string) => fields.find((f) => f.name === name)?.code;
      const noteCode = home === "truong" ? "ghi_chu" : codeOf(NOTE_HEADER);
      const { rows: written } = await e.w.db.owner.query<{
        id: string;
        property_sub_type: string | null;
        legal_status: string | null;
        custom_fields: Record<string, unknown>;
      }>(
        "select id::text, property_sub_type, legal_status, custom_fields from listings where import_run_id::text = $1",
        [id],
      );
      const byId = new Map(written.map((l) => [l.id, l]));
      const got = SWEEP_ROWS.map((r, i) => {
        const l = byId.get(listingIdOf(id, first + i));
        if (!l) return [r.raw, "no listing"];
        const field = STANDARD_COLUMN[r.header]
          ? l[STANDARD_COLUMN[r.header] as "legal_status"]
          : l.custom_fields[codeOf(r.header) ?? ""];
        return [r.raw, field ?? null, noteCode ? (l.custom_fields[noteCode] ?? null) : null];
      });
      const kept = home === "cot" || home === "truong";
      const want = SWEEP_ROWS.map((r) => {
        const note = home === "dai" ? SWEEP_LONG : r.note && kept ? r.note : null;
        const field = r.note && !kept ? r.whole : r.read;
        return [r.raw, field, home === "khong" ? null : note];
      });
      // One assert a cell of the table (kind × home × batch), so a red names the cell it is about.
      SWEEP_ROWS.forEach((r, i) =>
        expect
          .soft(got[i], `text lost: ${kindOf(r)} «${r.raw}», home ${home}, ${at} batch`)
          .toEqual(want[i]),
      );
    },
  );

  it.each([
    ["status-needs", undefined],
    ["chosen", "Active"],
  ])(
    "a status cell a row rule replaces («%s») still writes its note part (S4 round 3, t3)",
    async (why, answer) => {
      const e = await setUp(`t3-${why}`);
      await e.w.db.owner.query(
        "insert into company_fields (company_id, code, name, kind, options, position) values ($1, 'ghi_chu', $2, 'text', '[]'::jsonb, 9)",
        [e.w.A, NOTE_HEADER],
      );
      const cookie = await e.cookieOf(e.w.A);
      const t = {
        headers: ["Mã căn", "Trạng thái"],
        rows: [
          [e.codes[0]!, "Ngừng hẳn - chủ k nghe máy"],
          [e.codes[1]!, "Đang bán - chủ k nghe máy"],
        ],
      };
      const choices: Choices = answer
        ? { ...NO_CHOICES, cells: { [cellKey(0, 1)]: { value: answer } } }
        : NO_CHOICES;
      const { id } = await applyFile(e, cookie, t, choices);
      const { rows } = await e.w.db.owner.query<{ id: string; note: string | null }>(
        "select id::text, custom_fields->>'ghi_chu' as note from listings where import_run_id::text = $1",
        [id],
      );
      const noteOf = new Map(rows.map((l) => [l.id, l.note]));
      expect(
        [0, 1].map((r) => noteOf.get(listingIdOf(id, r)) ?? null),
        "the text «chủ k nghe máy» reaches no place",
      ).toEqual(["chủ k nghe máy", "chủ k nghe máy"]);
    },
  );

  it("a new number field reads at the last batch as the preview read it: whole, or split by its sale word alone", async () => {
    const e = await setUp("e8-truong-so");
    const cookie = await e.cookieOf(e.w.A);
    const whole = "85, view sông";
    const t = {
      headers: ["Mã căn", "Diện tích tường"],
      rows: [
        [e.codes[0]!, whole],
        [e.codes[1]!, "90, đã bán"],
        [e.codes[2]!, "70"],
      ],
    };
    const field: Choices = {
      ...NO_CHOICES,
      columns: {
        1: { target: { newField: { name: "Diện tích tường", kind: "number", options: [] } } },
      },
    };
    const asked = await preview(e, cookie, t, field);
    expect(
      asked.cells.map((r) => [r[1]!.mark, r[1]!.split?.read ?? null, r[1]!.split?.note ?? null]),
      "a new field never gives a part to the note: the cell stays whole, or only its sale word comes out",
    ).toEqual([
      ["ask", null, null],
      ["fixed", "90", []],
      ["keep", null, null],
    ]);
    const answered: Choices = {
      ...field,
      values: { [valueKey(1, whole)]: { value: "85", remember: false } },
    };
    const { id } = await applyFile(e, cookie, t, answered);
    const code = (await liveFields(e, e.w.A)).find((f) => f.name === "Diện tích tường")!.code;
    const byId = new Map(
      (await listingsOf(e, id)).map((l) => [l.id, l.custom_fields[code] ?? null]),
    );
    expect(
      t.rows.map((_, i) => byId.get(listingIdOf(id, i)) ?? null),
      "the whole cell's answer, the read of the split cell and the plain cell reach their listings",
    ).toEqual([85, 90, 70]);
  });

  it("a closed cell kept whole for want of a note field is answered by the whole cell, and the answer is written", async () => {
    const e = await setUp("e8-dong-giu");
    const cookie = await e.cookieOf(e.w.A);
    const whole = "Đầy đủ nội thất, chủ k nghe máy";
    const t = {
      headers: ["Mã căn", "Nội thất"],
      rows: [
        [e.codes[0]!, whole],
        [e.codes[1]!, "Đầy đủ nội thất"],
      ],
    };
    const asked = await preview(e, cookie, t, NO_CHOICES);
    expect([asked.cells[0]![1]!.mark, asked.cells[0]![1]!.split], "read whole and asked").toEqual([
      "ask",
      undefined,
    ]);
    const answered: Choices = {
      ...NO_CHOICES,
      values: { [valueKey(1, whole)]: { value: "Furnished", remember: false } },
    };
    const { id } = await applyFile(e, cookie, t, answered);
    const { rows } = await e.w.db.owner.query<{ id: string; furnished: string | null }>(
      "select id::text, furnished from listings where import_run_id::text = $1",
      [id],
    );
    const byId = new Map(rows.map((l) => [l.id, l.furnished]));
    expect(
      t.rows.map((_, i) => byId.get(listingIdOf(id, i)) ?? null),
      "the answer to the whole cell reaches the listing",
    ).toEqual(["Furnished", "Furnished"]);
  });

  it("a company field «ghi chú.» holds the notes of a sheet with no note column; no field is made", async () => {
    const e = await setUp("e8-cung-nhom");
    await e.w.db.owner.query(
      "insert into company_fields (company_id, code, name, kind, options, position) values ($1, 'ghi_chu', 'ghi chú.', 'text', '[]'::jsonb, 9)",
      [e.w.A],
    );
    const cookie = await e.cookieOf(e.w.A);
    const t = {
      headers: ["Mã căn", "Pháp lý"],
      rows: [
        [e.codes[0]!, "Sổ hồng, chủ k nghe máy"],
        [e.codes[1]!, "Sổ hồng"],
      ],
    };
    const before = await liveFields(e, e.w.A);
    const { id } = await applyFile(e, cookie, t, NO_CHOICES);
    expect(await liveFields(e, e.w.A), "a second note field").toEqual(before);
    const byId = new Map((await listingsOf(e, id)).map((l) => [l.id, l.custom_fields["ghi_chu"]]));
    expect(t.rows.map((_, i) => byId.get(listingIdOf(id, i)) ?? null)).toEqual([
      "chủ k nghe máy",
      null,
    ]);
  });

  // nap-tep-co-khong-giu-chu: a yes-or-no cell with words after its yes or no now has several meanings. The real-shaped
  // file holds 303 «có video» under «Có ảnh chưa»: on main they read «có» and lost «video». The file has no home for a
  // note, so each is kept whole and asked; the column carries the way to split, nothing splits and no row has a note.
  it.each([
    ["gia-tri", "sach.csv", [], []],
    ["ghep-cot", "dang-that.xlsx", ["Có ảnh chưa"], ["có video"]],
  ] as const)(
    "a file with no cell of several meanings reads as before: %s/%s splits nothing",
    async (dir, name, splitColumns, asked) => {
      const e = await setUp(`e8-${fold(name).replace(/\W/g, "")}`);
      const cookie = await e.cookieOf(e.w.A);
      const m = await preview(e, cookie, await sheetFrom(dir, name), NO_CHOICES);
      const split = m.cells.flat().filter((c) => c.split !== undefined || c.deposit !== undefined);
      // The marks are printed for the run at the branch's base to compare with, line for line.
      console.info(
        `E8 ${dir}/${name}: ${JSON.stringify(m.cells.map((r) => r.map((c) => [c.mark, c.value])))}`,
      );
      expect(split, "a file with no cell of several meanings read otherwise").toEqual([]);
      // S4 round 4: the split never engaged on this file — no column carries a way to split (`splitAs`, set only when a
      // cell of it splits or counts «đã cọc») and no row a note or a proposal. The comparison with the branch's base stays
      // the printed line above: no pure call marks the file as the base did (evidence/quet-hinh-5-bang.md, round 4).
      expect(
        m.columns.flatMap((c) => (c.facts?.splitAs ? [c.header] : [])),
        "a column of a file with no cell of several meanings splits",
      ).toEqual(splitColumns);
      const sheet = await sheetFrom(dir, name);
      const notAsked = sheet.rows.flatMap((r, i) =>
        r.flatMap((raw, j) =>
          (asked as readonly string[]).includes(raw.trim()) && m.cells[i]?.[j]?.mark !== "ask"
            ? [`${i}:${j} ${raw}`]
            : [],
        ),
      );
      expect(notAsked, "a yes or no with other words read without a question").toEqual([]);
      // Positive control: the check above found the cells it is about (none on the clean file).
      const found = sheet.rows
        .flat()
        .filter((raw) => (asked as readonly string[]).includes(raw.trim()));
      expect(found.length, "cells of the declared change").toBe(asked.length === 0 ? 0 : 303);
      expect(
        m.rows.flatMap((r, i) => (r.note !== undefined || r.proposal !== undefined ? [i] : [])),
        "a row of a file with no cell of several meanings has a note or a proposal",
      ).toEqual([]);
    },
  );

  it("the notes of every batch reach the note column's field the last batch creates", async () => {
    const e = await setUp("e8-lo");
    const cookie = await e.cookieOf(e.w.A);
    // The note column holds text, so the import makes it a field (an empty one is skipped): on rows of every batch,
    // with a split note after it, and on rows with no note of their own.
    const noted = (i: number) => i % 97 === 3 || i === BATCH_ROWS * 2 + 20;
    const ownOf = (i: number) =>
      (noted(i) && i >= BATCH_ROWS) || i % 60 === 10 ? `khách xem lần ${i}` : "";
    const rows = Array.from({ length: BATCH_ROWS * 2 + 50 }, (_, i) => [
      `TO-${String(i + 1).padStart(4, "0")}`,
      noted(i) ? "Sổ hồng, chủ k nghe máy" : i % 2 === 0 ? "Sổ hồng" : "HĐMB",
      ownOf(i),
    ]);
    const t = { headers: ["Mã căn", "Pháp lý", NOTE_HEADER], rows };
    const { m, id } = await applyFile(e, cookie, t, NO_CHOICES);
    const fields = await noteFieldsOf(e, e.w.A);
    expect(
      fields.map((f) => f.name),
      "the note column's field",
    ).toEqual([NOTE_HEADER]);
    const code = fields[0]!.code;
    const withNote = m.rows.flatMap((r, i) => (r.fate === "create" && r.note ? [i] : []));
    expect(
      [...new Set(withNote.map((i) => Math.floor(i / BATCH_ROWS)))],
      "notes in every batch",
    ).toEqual([0, 1, 2]);
    const byId = new Map((await listingsOf(e, id)).map((l) => [l.id, l.custom_fields[code]]));
    const got = m.rows.map((r, i) =>
      r.fate === "create" ? (byId.get(listingIdOf(id, i)) ?? null) : "-",
    );
    const want = m.rows.map((r, i) => {
      if (r.fate !== "create") return "-";
      const own = ownOf(i);
      const value = r.note ? withFileNote(own, r.note) : own;
      return value === "" ? null : value;
    });
    expect(got, "a batch's notes lost at the end").toEqual(want);
  });
});

/** A sheet whose sale word is on some rows, one of which says «Đang bán» in its status column. */
const proposalSheet = (codes: string[]): Sheet => ({
  headers: ["Mã căn", "Pháp lý", "Trạng thái"],
  rows: [
    [codes[0]!, "Sổ hồng, đã bán", ""],
    [codes[1]!, "HĐMB - đã bán", "Đang bán"],
    [codes[2]!, "Sổ hồng", ""],
    [codes[3]!, "HĐMB; bán rồi", ""],
    [codes[4]!, "HĐMB", "Đang bán"],
    [codes[5]!, "Sổ hồng", ""],
  ],
});
const aliases = (e: Env, company: string) =>
  count(e, "select count(*) as n from company_value_aliases where company_id = $1", [company]);
/** The company's dictionary rows themselves (rule 56 sweep, shape 3): a row swapped for another keeps the count. */
const aliasRows = async (e: Env, company: string) =>
  (
    await e.w.db.owner.query<{ r: string }>(
      "select to_jsonb(a)::text as r from company_value_aliases a where a.company_id = $1",
      [company],
    )
  ).rows
    .map((x) => x.r)
    .toSorted();
/** The proposal sheet with its sale words taken out by hand: what each row writes when nothing proposes. */
const withoutSaleWords = (t: Sheet): Sheet => ({
  ...t,
  rows: t.rows.map((r) => [r[0]!, r[1]!.replace(/\s*[,;-]\s*(đã bán|bán rồi)$/u, ""), r[2]!]),
});
/** Each row's status and reason when the same sheet, sale words taken out, is imported by a company of its own. */
const plainStatuses = async (tag: string): Promise<(string | null)[]> => {
  const e = await setUp(tag);
  const t = withoutSaleWords(proposalSheet(e.codes));
  expect(
    t.rows.map((r) => r[1]),
    "the sale words taken out",
  ).toEqual(["Sổ hồng", "HĐMB", "Sổ hồng", "HĐMB", "HĐMB", "Sổ hồng"]);
  const { id } = await applyFile(e, await e.cookieOf(e.w.A), t, NO_CHOICES);
  return statusByRow(e, id, t.rows.length);
};

describe("proposals (E9, E10)", () => {
  it.each([
    ["unanswered", NO_CHOICES],
    ["refused", { ...NO_CHOICES, proposals: { sold: false } }],
  ] as const)("%s: a row with a sale word is written as a row without one", async (_, choices) => {
    const e = await setUp(`e9-${choices === NO_CHOICES ? "chua" : "bo"}`);
    const cookie = await e.cookieOf(e.w.A);
    const t = proposalSheet(e.codes);
    const before = await aliases(e, e.w.A);
    const rowsBefore = await aliasRows(e, e.w.A);
    const { id } = await applyFile(e, cookie, t, choices);
    expect(await listingsOf(e, id)).toHaveLength(6);
    // Row by row (S4 round 2, t6): each row writes the status and reason it writes with its sale word taken out.
    expect(await statusByRow(e, id, t.rows.length), "status changed without a person").toEqual(
      await plainStatuses(`${choices === NO_CHOICES ? "e9-chua" : "e9-bo"}-tron`),
    );
    expect(await aliases(e, e.w.A), "proposal remembered").toBe(before);
    expect(await aliasRows(e, e.w.A), "proposal remembered").toEqual(rowsBefore);
  });

  it("a yes for the group: every row of the question whose status column agrees is withdrawn, sold elsewhere", async () => {
    const e = await setUp("e9-nhan");
    const cookie = await e.cookieOf(e.w.A);
    const t = proposalSheet(e.codes);
    const first = await preview(e, cookie, t, NO_CHOICES);
    const q = first.questions.find((x) => x.kind === "status-proposal");
    expect(q && "rows" in q ? [q.rows, q.against] : null).toEqual([[0, 1, 3], [1]]);
    const before = await aliases(e, e.w.A);
    const rowsBefore = await aliasRows(e, e.w.A);
    const { id } = await applyFile(e, cookie, t, { ...NO_CHOICES, proposals: { sold: true } });
    // Row by row (S4 round 2, t6): the rows of the question less the row against it are withdrawn, sold elsewhere; the
    // row whose status column says «Đang bán» asks its own question and takes no status (Q11), so it and every other
    // row write what they write with no sale word.
    const asked = q && "rows" in q ? q : { rows: [] as number[], against: [] as number[] };
    const plain = await plainStatuses("e9-nhan-tron");
    expect(
      await statusByRow(e, id, t.rows.length),
      "the answer read at Apply is not the one sent",
    ).toEqual(
      plain.map((s, r) =>
        asked.rows.includes(r) && !asked.against.includes(r) ? "Withdrawn|sold_elsewhere" : s,
      ),
    );
    expect(await aliases(e, e.w.A), "proposal remembered").toBe(before);
    expect(await aliasRows(e, e.w.A), "proposal remembered").toEqual(rowsBefore);
  });

  // The answer axis (S4 round 4): a yes the person takes back before Apply. The screen previews again with each answer,
  // then opens and sends every batch with the last one, so the yes is in the previews and never at Apply.
  it("taken, then refused before Apply: a row with a sale word is written as a row without one", async () => {
    const e = await setUp("e9-nhan-roi-bo");
    const cookie = await e.cookieOf(e.w.A);
    const t = proposalSheet(e.codes);
    const takenRows = (m: MarkedTable) => m.rows.flatMap((r, i) => (r.statusTaken ? [i] : []));
    const yes = await preview(e, cookie, t, { ...NO_CHOICES, proposals: { sold: true } });
    expect(takenRows(yes), "the yes was not read: the change below proves nothing").toEqual([0, 3]);
    const no: Choices = { ...NO_CHOICES, proposals: { sold: false } };
    expect(takenRows(await preview(e, cookie, t, no)), "the refusal still takes a status").toEqual(
      [],
    );
    const before = await aliases(e, e.w.A);
    const rowsBefore = await aliasRows(e, e.w.A);
    const { id } = await applyFile(e, cookie, t, no);
    expect(await listingsOf(e, id)).toHaveLength(6);
    expect(await statusByRow(e, id, t.rows.length), "status changed by a yes taken back").toEqual(
      await plainStatuses("e9-nhan-roi-bo-tron"),
    );
    expect(await aliases(e, e.w.A), "proposal remembered").toBe(before);
    expect(await aliasRows(e, e.w.A), "proposal remembered").toEqual(rowsBefore);
  });
});

/**
 * Q11 (rule 56 sweep): after a yes, a row whose status column says otherwise is asked for that row alone. Two such rows
 * write the same «Đang bán»: an answer for one reaches that listing only, nothing is remembered from it, and a row nobody
 * answered keeps the status its file wrote.
 */
const contestedSheet = (codes: string[]): Sheet => ({
  headers: ["Mã căn", "Pháp lý", "Trạng thái"],
  rows: [
    [codes[0]!, "Sổ hồng, đã bán", ""],
    [codes[1]!, "HĐMB - đã bán", "Đang bán"],
    [codes[2]!, "Sổ hồng", "Đang bán"],
    [codes[3]!, "HĐMB; bán rồi", "Đang bán"],
  ],
});
const statusByRow = async (e: Env, runId: string, n: number) => {
  const byId = new Map((await listingsOf(e, runId)).map((l) => [l.id, l]));
  return Array.from({ length: n }, (_, r) => {
    const l = byId.get(listingIdOf(runId, r));
    return l ? `${l.standard_status}|${l.withdrawn_reason}` : null;
  });
};

// Named under E9 (S4 round 4): the answer axis of a proposal, which no eval filter ran under its old name alone.
describe("proposals (E9, E10): row answers (Q11)", () => {
  it("an answer for one contested row reaches that listing alone and teaches the dictionary nothing", async () => {
    const e = await setUp("q11-mot-dong");
    const cookie = await e.cookieOf(e.w.A);
    const t = contestedSheet(e.codes);
    const before = await aliases(e, e.w.A);
    const rowsBefore = await aliasRows(e, e.w.A);
    // The row key smuggled among the spelling answers, to be remembered, must teach nothing either.
    const { id } = await applyFile(e, cookie, t, {
      ...NO_CHOICES,
      values: { "1:2": { value: "Withdrawn", remember: true } },
      proposals: { sold: true },
      cells: { "1:2": { value: "Withdrawn" } },
    });
    expect(await statusByRow(e, id, 4), "a row answer landed on another row").toEqual([
      "Withdrawn|sold_elsewhere",
      "Withdrawn|sold_elsewhere",
      "Active|null",
      "Active|null",
    ]);
    expect(await aliases(e, e.w.A), "a row answer was remembered").toBe(before);
    expect(await aliasRows(e, e.w.A), "a row answer was remembered").toEqual(rowsBefore);
  });

  it("with no answer a contested row keeps the status its file wrote", async () => {
    const e = await setUp("q11-chua-dap");
    const cookie = await e.cookieOf(e.w.A);
    const t = contestedSheet(e.codes);
    const { id } = await applyFile(e, cookie, t, { ...NO_CHOICES, proposals: { sold: true } });
    expect(await statusByRow(e, id, 4), "status changed without an answer").toEqual([
      "Withdrawn|sold_elsewhere",
      "Active|null",
      "Active|null",
      "Active|null",
    ]);
  });

  it("the door refuses a row answer to remember", async () => {
    const e = await setUp("q11-cua");
    const cookie = await e.cookieOf(e.w.A);
    const res = await e.h.preview(
      req(
        `${URL_}/preview`,
        "POST",
        {
          ...contestedSheet(e.codes),
          choices: { ...NO_CHOICES, cells: { "1:2": { value: "Withdrawn", remember: true } } },
        },
        cookie,
      ),
    );
    expect(res.status, "a row answer reached the dictionary").toBe(400);
  });
});

/**
 * The independent counter of E11: every character of the pieces a row's note is made of (the file's note cell, then
 * each split note of the hand answers, in column order), spaces aside, appears in the written value in the same order.
 * It never calls the import's code. The first row whose pieces are not all there is named.
 */
function noteLost(
  written: readonly (readonly [number, string | null])[],
  pieces: ReadonlyMap<number, readonly string[]>,
): string | null {
  for (const [row, value] of written) {
    const want = (pieces.get(row) ?? []).join("").replace(/\s+/g, "");
    let at = 0;
    for (const ch of (value ?? "").replace(/\s+/g, "")) if (ch === want[at]) at += 1;
    if (at < want.length) return `note overwritten: ${row}`;
  }
  return null;
}

describe("written note (E11)", () => {
  it("the note written in each listing is the hand note on the three axes, no character lost", async () => {
    const e = await setUp("e11");
    const cookie = await e.cookieOf(e.w.A);
    const t = await sheetFrom("o-nhieu-nghia", "o-nhieu-nghia.xlsx");
    const at = t.headers.findIndex((h) => groupKey(h) === groupKey(NOTE_HEADER));
    const { m, id } = await applyFile(e, cookie, t, NO_CHOICES);
    const code = (await noteFieldsOf(e, e.w.A))[0]!.code;
    const { rows } = await e.w.db.owner.query<{ id: string; note: string | null }>(
      "select id::text, custom_fields ->> $2 as note from listings where import_run_id::text = $1",
      [id, code],
    );
    const byId = new Map(rows.map((r) => [r.id, r.note]));
    const created = m.rows.flatMap((r, i) => (r.fate === "create" ? [i] : []));
    const written = created.map((i) => [i + 1, byId.get(listingIdOf(id, i)) ?? null] as const);
    // The three axes, each on a row of the file the hand answers name.
    const axis = (row: number) => written.find(([r]) => r === row)?.[1];
    expect(axis(3), "the file's note cell alone").toBe("chủ cần bán gấp, có thương lượng");
    expect(axis(11), "the file's note cell, then the split note").toBe(
      "khách đã xem 2 lần · cọc rồi",
    );
    expect(axis(33), "two split notes of one row, in column order").toBe(
      "góc đẹp · view sông, chủ k nghe máy",
    );
    expect(written, "a note other than the hand note").toEqual(
      written.map(([row]) => [row, hand.rows.find((h) => h.row === row)?.note ?? null]),
    );
    const pieces = new Map<number, string[]>();
    for (const i of created) {
      const own = (t.rows[i]![at] ?? "").trim();
      const split = hand.cells
        .filter((c) => c.row === i + 1 && c.split)
        .toSorted((a, b) => t.headers.indexOf(a.column) - t.headers.indexOf(b.column))
        .flatMap((c) => c.note ?? []);
      pieces.set(i + 1, [...(own ? [own] : []), ...split]);
    }
    expect(noteLost(written, pieces)).toBeNull();
    // The counter can fail: a value holding only the split note, not the file's cell before it, is named.
    expect(noteLost([[11, "cọc rồi"]], pieces)).toBe("note overwritten: 11");
  });

  // The third axis of E11 (S4 round 4): it sat under E8, where the filter of E11 never ran it.
  it("a company that has the field already: the note follows what the file wrote in it, after « · »", async () => {
    const e = await setUp("e11-co-truong");
    await e.w.db.owner.query(
      "insert into company_fields (company_id, code, name, kind, options, position) values ($1, 'ghi_chu', $2, 'text', '[]'::jsonb, 9)",
      [e.w.A, NOTE_HEADER],
    );
    const cookie = await e.cookieOf(e.w.A);
    const t = {
      headers: ["Mã căn", "Pháp lý", NOTE_HEADER],
      rows: [
        [e.codes[0]!, "Sổ hồng, chủ k nghe máy", "khách đã xem"],
        [e.codes[1]!, "Sổ hồng, chủ k nghe máy", ""],
        [e.codes[2]!, "Sổ hồng", "view sông"],
        [e.codes[3]!, "HĐMB", ""],
      ],
    };
    const { m, id } = await applyFile(e, cookie, t, NO_CHOICES);
    expect(m.columns[2]!.target).toEqual({ custom: "ghi_chu" });
    const byId = new Map((await listingsOf(e, id)).map((l) => [l.id, l.custom_fields["ghi_chu"]]));
    expect(t.rows.map((_, i) => byId.get(listingIdOf(id, i)) ?? null)).toEqual([
      "khách đã xem · chủ k nghe máy",
      "chủ k nghe máy",
      "view sông",
      null,
    ]);
    const named = await noteFieldsOf(e, e.w.A);
    expect(
      named.map((f) => f.code),
      "a second note field",
    ).toEqual(["ghi_chu"]);
  });

  it("two imports one after the other: undoing the second keeps the field and the values of the first", async () => {
    const e = await setUp("e11-hai-lan");
    const cookie = await e.cookieOf(e.w.A);
    const sheet = (codes: string[], own: string) => ({
      headers: ["Mã căn", "Pháp lý", NOTE_HEADER],
      rows: codes.map((code, i) => [code, i === 0 ? "Sổ hồng, chủ k nghe máy" : "Sổ hồng", own]),
    });
    const first = await applyFile(e, cookie, sheet(e.codes.slice(0, 3), "lần một"), NO_CHOICES);
    const fields = await noteFieldsOf(e, e.w.A);
    expect(fields.map((f) => f.name)).toEqual([NOTE_HEADER]);
    const code = fields[0]!.code;
    const valuesOf = async (run: string) =>
      new Map(
        (await listingsOf(e, run)).map((l) => [l.id, l.custom_fields[code] ?? null] as const),
      );
    const before = await valuesOf(first.id);
    expect(before.get(listingIdOf(first.id, 0))).toBe("lần một · chủ k nghe máy");
    const second = await applyFile(e, cookie, sheet(e.codes.slice(3, 6), "lần hai"), NO_CHOICES);
    expect(second.m.columns[2]!.target, "the second import made another note field").toEqual({
      custom: code,
    });
    const undo = await e.h.undo(req(`${URL_}/${second.id}/undo`, "POST", {}, cookie), second.id);
    expect(undo.status).toBe(200);
    expect(
      await noteFieldsOf(e, e.w.A),
      "the first import's note field went with the second",
    ).toEqual(fields);
    expect(await valuesOf(first.id), "the first import's notes changed").toEqual(before);
  });
});

/** The tables that tie a listing to a unit or an owner; a removed listing takes its rows with it. */
const LINK_TABLES = ["listing_units", "listing_pending_units", "listing_owners"] as const;

/** The company's listing ids, its live fields and, per link table, the listing ids it holds — read as the owner. */
async function companyFootprint(e: Env, company: string) {
  const ids = async (sql: string) =>
    // Sorted here, not by the database's collation, so both sides of a comparison sort alike.
    (await e.w.db.owner.query<{ id: string }>(sql, [company])).rows.map((r) => r.id).toSorted();
  const links: Record<string, string[]> = {};
  for (const t of LINK_TABLES)
    links[t] = await ids(`select listing_id::text as id from ${t} where company_id = $1`);
  return {
    listings: await ids("select id::text as id from listings where company_id = $1"),
    fields: await liveFields(e, company),
    links,
  };
}

/**
 * One listing as a person would find it again: its whole row (every column a person may edit — price, status, reason,
 * legal status, custom fields with the note — and the version that marks it as touched), and every row of the tables
 * that hang on it, the listing's history included.
 */
async function listingSnapshot(e: Env, id: string) {
  const one = async (sql: string) =>
    (await e.w.db.owner.query<{ r: unknown }>(sql, [id])).rows.map((x) => x.r);
  const links: Record<string, unknown[]> = {};
  for (const t of [...LINK_TABLES, "listing_events"])
    links[t] = await one(
      `select to_jsonb(x) as r from ${t} x where x.listing_id::text = $1 order by to_jsonb(x)::text`,
    );
  return {
    row: (await one("select to_jsonb(l) as r from listings l where l.id::text = $1"))[0],
    links,
  };
}

describe("undo (E5)", () => {
  it("takes away the listings, their notes and statuses and the note field it created; an edited listing and the other company stay", async () => {
    const e = await setUp("e5");
    const sheet = await sheetFrom("o-nhieu-nghia", "o-nhieu-nghia.xlsx");
    const cookieA = await e.cookieOf(e.w.A);
    const fieldsBefore = (await liveFields(e, e.w.A)).length;
    // S4 round 3, t8: the SQL before the import, to compare with after the undo (a relation, not a count).
    const aBefore = await companyFootprint(e, e.w.A);
    const a = await applyFile(e, cookieA, sheet, { ...NO_CHOICES, proposals: { sold: true } });
    const noteFields = await noteFieldsOf(e, e.w.A);
    expect(noteFields, "no field for the notes").toHaveLength(1);
    const code = noteFields[0]!.code;
    const cookieB = await e.cookieOf(e.w.B);
    const b = await applyFile(e, cookieB, sheet, NO_CHOICES);
    const bBefore = await listingsOf(e, b.id);
    const bFootprint = await companyFootprint(e, e.w.B);
    const runOf = async (run: string) =>
      (
        await e.w.db.owner.query<{ r: unknown }>(
          "select to_jsonb(r) as r from import_runs r where r.id::text = $1",
          [run],
        )
      ).rows[0]?.r;
    const bRun = await runOf(b.id);
    // The listing a person edits is one the import wrote everything into: row 32 of the file, a sale word the person
    // said yes to (withdrawn, sold elsewhere) and a split note in the note field the import made.
    const edited = listingIdOf(a.id, 31);
    const wrote = (await listingsOf(e, a.id)).find((l) => l.id === edited);
    expect(
      [wrote?.standard_status, wrote?.withdrawn_reason, wrote?.custom_fields[code]],
      "the edited listing does not hold the import's status, reason and note",
    ).toEqual(["Withdrawn", "sold_elsewhere", hand.rows.find((h) => h.row === 32)?.note]);
    await e.w.db.owner.query(
      "update listings set list_price = 4700000000, version = version + 1 where id::text = $1",
      [edited],
    );
    const editedBefore = await listingSnapshot(e, edited);
    const aBeforeUndo = await companyFootprint(e, e.w.A);
    const undo = await e.h.undo(req(`${URL_}/${a.id}/undo`, "POST", {}, cookieA), a.id);
    expect(undo.status).toBe(200);
    const left = await listingsOf(e, a.id);
    expect(
      left.map((l) => l.id),
      "a listing of the import left after undo",
    ).toEqual([edited]);
    expect((await liveFields(e, e.w.A)).length, "note field left after undo").toBe(fieldsBefore);
    expect(await listingsOf(e, b.id), "undo in one company changed the other").toEqual(bBefore);
    // The edited listing, row and history, is what it was right before the undo: its price, status, reason and note.
    expect(await listingSnapshot(e, edited), "the edited listing changed with the undo").toEqual(
      editedBefore,
    );
    // Company A is as before the import, plus the edited listing and its own links; its live fields are the same set.
    const editedOnly = (ids: readonly string[]) => ids.filter((id) => id === edited);
    const sorted = (ids: readonly string[]) => ids.toSorted();
    expect(await companyFootprint(e, e.w.A), "a row of the import left after undo").toEqual({
      listings: sorted([...aBefore.listings, edited]),
      fields: aBefore.fields,
      links: Object.fromEntries(
        LINK_TABLES.map((t) => [
          t,
          sorted([...aBefore.links[t]!, ...editedOnly(aBeforeUndo.links[t]!)]),
        ]),
      ),
    });
    // Company B: its listings, fields, links and import run are untouched by A's undo.
    expect(await companyFootprint(e, e.w.B), "undo in one company changed the other").toEqual(
      bFootprint,
    );
    expect(await runOf(b.id), "undo in one company changed the other's import").toEqual(bRun);
  });
});

// Row NT-C3, E6 (AC-6, PRODUCT-INVARIANTS SP-4): a note cut out of a cell, written through the real import door, stays
// inside company A. The customer's data and text are built from the listing as the inventory reads it, by the
// redaction rule; company B, reading its own inventory, never sees it.
describe("customer page (E6)", () => {
  it("a split note reaches the listing's own field, never the customer's data, and company B reads none of it", async () => {
    const e = await setUp("e6");
    const cookie = await e.cookieOf(e.w.A);
    const SEED = "CANH-e6-ghi-chu-tach-o";
    const t = {
      headers: ["Mã căn", "Pháp lý", label("ListPrice"), NOTE_HEADER],
      rows: [
        [e.codes[0]!, `Sổ hồng, ${SEED}`, "4,65 tỷ", "khách đã xem"],
        [e.codes[1]!, "Sổ hồng", "3,2 tỷ", ""],
      ],
    };
    const { m, id } = await applyFile(e, cookie, t, NO_CHOICES);
    expect(m.rows[0]!.note, "the seed is not a split note").toBe(SEED);
    const a = await asPerson(e.w, "LA", e.w.A, (c) => readInventory(c, e.w.id.LA));
    const mine = [...a.current, ...a.earlier].find((l) => l.id === listingIdOf(id, 0));
    // Positive control: the note did reach company A's own data, so its absence below means something.
    expect(
      JSON.stringify(mine?.customFields ?? {}),
      "the note never reached the listing",
    ).toContain(SEED);
    // S4 round 3 sweep (shape 3): the control as a relation — the whole note, in the field the import made.
    const noteCode = (await noteFieldsOf(e, e.w.A))[0]?.code ?? "";
    expect(
      ((mine?.customFields ?? {}) as Record<string, unknown>)[noteCode],
      "the note in the import's field is not the file's note cell, then the split note",
    ).toBe(`khách đã xem · ${SEED}`);
    const unit = publicUnit(mine!, catalogAttributesOf(a)[mine!.id]);
    const text = publicUnitText(unit, PUBLIC_UNIT_WORDS);
    for (const out of [JSON.stringify(unit), text])
      expect(out.includes(SEED), "internal note on customer page").toBe(false);
    expect(text, "the public price did not reach the customer's text").toContain("4,65 tỷ");
    // Positive control for company B: its list agent, who imports in B, reads B's own split notes, so the absence of A's
    // note below comes from isolation, not from a reader who reads nothing.
    const cookieB = await e.cookieOf(e.w.B);
    await applyFile(e, cookieB, await sheetFrom("o-nhieu-nghia", "o-nhieu-nghia.xlsx"), NO_CHOICES);
    const b = await asPerson(e.w, "LA", e.w.B, (c) => readInventory(c, e.w.id.LA));
    expect(JSON.stringify(b), "company B does not read its own split note").toContain("view sông");
    expect(JSON.stringify(b).includes(SEED), "company B read company A's note").toBe(false);
  });

  // S4 round 3, t7: the page's copy text (customerCopies, and inventorySendInput as the inventory page calls it) measured
  // on the listing a real Apply wrote and readInventory read back — never on one written by hand in the reader's shape.
  // The listing is made ready to send (status, price, legal status, occupant from the file; unit code from the catalog),
  // so the copy door lets it through and the seed's absence means the redaction rule kept it out.
  it("the copy text the page hands a customer, built from the listing the import wrote, carries no split note", async () => {
    const e = await setUp("e6-chep");
    const cookie = await e.cookieOf(e.w.A);
    const SEED = "CANH-e6-chep-ghi-chu-tach-o";
    const OWN = "khách đã xem";
    const t = {
      headers: [
        "Mã căn",
        "Pháp lý",
        label("ListPrice"),
        label("OccupantType"),
        "Trạng thái",
        NOTE_HEADER,
      ],
      rows: [
        [
          e.codes[0]!,
          `Sổ hồng, ${SEED}`,
          "4,65 tỷ",
          label("OccupantOwner"),
          label("StatusActive"),
          OWN,
        ],
        [e.codes[1]!, "Sổ hồng", "3,2 tỷ", label("OccupantOwner"), label("StatusActive"), ""],
      ],
    };
    const { m, id } = await applyFile(e, cookie, t, NO_CHOICES);
    expect(m.rows[0]!.note, "the seed is not a split note").toBe(SEED);
    const fields = await noteFieldsOf(e, e.w.A);
    expect(
      fields.map((f) => f.name),
      "the note column's field",
    ).toEqual([NOTE_HEADER]);
    const code = fields[0]!.code;
    // The unit control in tests/chep-cho-khach-luat-an.test.ts writes its note under this code; a real import makes it.
    expect(code, "the unit control's note field code is not the one an import makes").toBe(
      UNIT_CONTROL_NOTE_CODE,
    );
    const a = await asPerson(e.w, "LA", e.w.A, (c) => readInventory(c, e.w.id.LA));
    const mine = a.current.find((l) => l.id === listingIdOf(id, 0));
    // Positive control: the listing as read holds the note, whole, in the field the import made.
    const custom = (mine?.customFields ?? {}) as Record<string, unknown>;
    expect(custom[code], "the note never reached the listing").toBe(`${OWN} · ${SEED}`);
    expect(
      [mine?.standardStatus, mine?.occupantType, mine?.legalStatus],
      "the listing is not one the copy door lets through",
    ).toEqual(["Active", "Owner", "Sổ hồng"]);
    const catalog = catalogAttributesOf(a);
    const rule = publicUnitText(publicUnit(mine!, catalog[mine!.id]), PUBLIC_UNIT_WORDS);
    const copy = customerCopies(a.current, PUBLIC_UNIT_WORDS, catalog).find(
      (c) => c.id === mine!.id,
    );
    const panel = inventorySendInput(a.current, rowsOf(a), catalog);
    const page = panel.units[mine!.id]?.copyText;
    // Relations, not presence: the copy door and the page give the rule's own text for this listing.
    expect(copy?.copyText, "the copy door did not let the ready listing through").toBe(rule);
    expect(page, "the page's copy text is not the rule's text").toBe(rule);
    expect(rule, "the public price did not reach the customer's text").toContain("4,65 tỷ");
    for (const [where, out] of [
      ["customer data", JSON.stringify(publicUnit(mine!, catalog[mine!.id]))],
      ["copy door", copy?.copyText ?? ""],
      ["page copy text", page ?? ""],
      ["send panel", JSON.stringify(panel)],
    ] as const) {
      expect(out.includes(SEED), `internal note on customer page: ${where}`).toBe(false);
      expect(out.includes(OWN), `internal note on customer page: ${where}`).toBe(false);
    }
  });
});
