// E2, E4, E5, E6 and E13 of row NT-S (nap-tep-trang-thai-da-giao-dich; AC-1, AC-3, AC-4, AC-5, AC-7) on this lane's
// Postgres: whole files through the real handlers of /api/v1, the identity door and withCompany under a role that owns no
// table. What was written is read back as the owner or through the history's own door, never from the answer of the
// import. Every word and every expected value is typed here from the contract.
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { inventorySendInput } from "@/app/(app)/inventory-send-input";
import { catalogAttributesOf, rowsOf } from "@/app/(app)/inventory-view";
import { sampleCatalog } from "@/modules/catalog";
import { catalogLoadStatements } from "@/modules/catalog/load-sql";
import { fold, groupKey, label } from "@/modules/company-config";
import { createCompanyLayerHandlers } from "@/modules/company-config/company-layer-http";
import { openDoor } from "@/modules/identity/action-door";
import { createAuthHandlers, tokenFrom } from "@/modules/identity/http";
import type { LoginDeps } from "@/modules/identity/login";
import type { ActionName } from "@/modules/identity/permissions";
import { captureSender } from "@/modules/identity/sender";
import { withCompany } from "@/modules/identity/with-company";
import { cellKey, NO_CHOICES, valueKey, type Choices, type MarkedTable } from "@/modules/imports";
import { createImportsHandlers } from "@/modules/imports/imports-http";
import { FORMULA_ERRORS, isFormulaError } from "@/modules/imports/cell-readers";
import { DEALT_WORDS } from "@/modules/imports/deal-words";
import { NOTE_HEADER } from "@/modules/imports/known-words";
import { BATCH_ROWS, listingIdOf } from "@/modules/imports/server";
import { sentAtEnd } from "@/modules/imports/split-write";
import { statusGroupsOf } from "@/modules/imports/status-questions";
import { pasteTable } from "@/modules/imports/ui/paste-add-plan";
import { readInventory } from "@/modules/listings/inventory-read";
import { checkSendable } from "@/modules/listings/send-check";
import { createEventsHandlers } from "@/modules/listings/server";
import { customerCopies, publicUnit, publicUnitText } from "@/modules/sharing";
import { newShareCode } from "@/modules/sharing/code";
import { createShareLinksHandlers } from "@/modules/sharing/create-share-link";
import { copyAllText } from "@/modules/sharing/ui/copy-text";

import { approved, COPY_LAYERS, DATA_LAYERS, outputs } from "../support/customer-output";
import { asPerson, dropWorld, world, type Person, type World } from "./bang-quyen-world";
import { keepingAll } from "./cot-cho-cua";

const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});

const ORIGIN = "http://127.0.0.1:3488";
const URL_ = `${ORIGIN}/api/v1/imports`;
const req = (url: string, method: string, body?: unknown, cookie?: string) =>
  new Request(url, {
    method,
    headers: { "content-type": "application/json", ...(cookie ? { cookie } : {}) },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });

/** A world of three companies where LA keeps units in each, and the doors this row goes through. */
async function setUp(suffix: string, codeCount = 24) {
  const w = await world(`trang_thai_gd_${suffix}`);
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
  // One code for each unit: two codes of one unit would be one unit the file repeats.
  const codes = (
    await o.query<{ value: string }>(
      `select distinct on (object_key) value from catalog_aliases
        where kind = 'ma_goc' and left(object_key, 4) = 'unt_' order by object_key, value limit $1`,
      [codeCount],
    )
  ).rows.map((r) => r.value);
  expect(codes).toHaveLength(codeCount);
  const sent = captureSender();
  const deps: LoginDeps = { pool: w.pool, secret: "test-secret-trang-thai", sender: sent.sender };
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
    events: createEventsHandlers({ door, withCompany }),
    layer: createCompanyLayerHandlers({ door, withCompany }),
    links: createShareLinksHandlers({
      door,
      withCompany,
      checkSendable,
      newCode: () => newShareCode(),
    }),
  };
}
type Env = Awaited<ReturnType<typeof setUp>>;
interface Sheet {
  headers: string[];
  rows: string[][];
}
const CODE = "Mã căn";
const STATUS = "Trạng thái";
const REASON = "Lý do ngừng";
const LEGAL = "Pháp lý";

async function preview(e: Env, cookie: string, t: Sheet, choices: Choices): Promise<MarkedTable> {
  const res = await e.imports.preview(
    req(`${URL_}/preview`, "POST", { headers: t.headers, rows: t.rows, choices }, cookie),
  );
  expect(res.status, "a row lost its reason").toBe(200);
  return (await res.json()) as MarkedTable;
}

/** Previews, opens and sends every batch as the screen does. */
async function applyFile(
  e: Env,
  cookie: string,
  t: Sheet,
  choices: Choices,
  afterOpen: (runId: string) => Promise<void> = async () => {},
) {
  const sheet = { headers: t.headers, rows: t.rows };
  const m = await preview(e, cookie, t, choices);
  const opened = await e.imports.open(
    req(
      URL_,
      "POST",
      {
        ...sheet,
        choices,
        fileName: "trang-thai.xlsx",
        sheetName: "Bảng hàng",
        expected: { ...m.counts, createCount: m.createCount },
      },
      cookie,
    ),
  );
  const o = (await opened.json()) as { id?: string; error?: string };
  expect(opened.status, o.error).toBe(201);
  await afterOpen(o.id!);
  const end = sentAtEnd(m.columns);
  for (let b = 0; b * BATCH_ROWS < t.rows.length; b += 1) {
    const last = (b + 1) * BATCH_ROWS >= t.rows.length;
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

/** Status and reason of each data row's listing, read as the owner; null for a row that made none. */
async function writtenOf(e: Env, runId: string, rows: number) {
  const { rows: found } = await e.w.db.owner.query<{
    id: string;
    standard_status: string;
    withdrawn_reason: string | null;
  }>(
    "select id::text, standard_status, withdrawn_reason from listings where import_run_id::text = $1",
    [runId],
  );
  const byId = new Map(found.map((l) => [l.id, [l.standard_status, l.withdrawn_reason] as const]));
  return Array.from({ length: rows }, (_, i) => byId.get(listingIdOf(runId, i)) ?? null);
}

/** What the history's own door says a listing was made from; the status is that of the answer. */
async function historyOf(e: Env, cookie: string, listingId: string) {
  const res = await e.events.read(
    req(`${ORIGIN}/api/v1/listings/${listingId}/events`, "GET", undefined, cookie),
    listingId,
  );
  if (res.status !== 200) return { status: res.status, body: "", change: null };
  const body = await res.text();
  const { events } = JSON.parse(body) as {
    events: { kind: string; change: Record<string, unknown> }[];
  };
  const made = events.filter((x) => x.kind === "Created");
  expect(made, "one «Created» for each listing").toHaveLength(1);
  return { status: 200, body, change: made[0]!.change };
}

const aliasesOf = async (e: Env, company: string) =>
  (
    await e.w.db.owner.query<{ raw: string; value: string }>(
      `select raw, value from company_value_aliases
        where company_id = $1 and field = 'Listing.standardStatus' and retired_at is null order by raw`,
      [company],
    )
  ).rows;

const REASONS = ["sold_elsewhere", "owner_changed_mind", "unreachable"] as const;

describe("AC-1 · every row keeps its reason (E2)", () => {
  it("201 rows in two batches: each withdrawn row is written with the reason chosen for it", async () => {
    const e = await setUp("e2", 201);
    const cookie = await e.signIn("LA", e.w.A);
    // Every third row is on sale; the others are withdrawn, their reasons taking turns over both batches.
    const withdrawn = (i: number) => i % 3 !== 1;
    const reasonAt = (i: number) => REASONS[i % 5 === 4 ? 0 : i % 5 > 1 ? 1 : 2]!;
    const t = {
      headers: [CODE, STATUS],
      rows: e.codes.map((c, i) => [c, withdrawn(i) ? "Ngừng hẳn" : "Đang bán"]),
    };
    const rows = t.rows.flatMap((_, i) => (withdrawn(i) ? [i] : []));
    expect(rows.some((i) => i < BATCH_ROWS) && rows.some((i) => i >= BATCH_ROWS)).toBe(true);
    const cells = Object.fromEntries(
      rows.map((i) => [cellKey(i, 1), { value: "Withdrawn", reason: reasonAt(i) }]),
    );
    const { id } = await applyFile(e, cookie, t, { ...NO_CHOICES, cells });
    expect(await writtenOf(e, id, t.rows.length), "a row lost its reason").toEqual(
      t.rows.map((_, i) => (withdrawn(i) ? ["Withdrawn", reasonAt(i)] : ["Active", null])),
    );
  });
});

describe("AC-3 · the file's own word is in the history (E4)", () => {
  type Row = {
    raw: string;
    /** The person's answer to the word; `null` keeps it as written, no key leaves it unanswered. */
    answer?: string | null;
    cell?: { value: string; reason: (typeof REASONS)[number] };
    status: string;
    /** What the history says the file wrote, null when it says nothing. */
    kept: string | null;
  };
  const NAME = "Nguyễn Văn Mẫu";
  const LONG = "Đã cọc, ".repeat(30).trim();
  // Typed by hand (row NT-H): a case taken from the code's own list would leave with the word.
  const ERRORS = [
    "#REF!",
    "#N/A",
    "#VALUE!",
    "#DIV/0!",
    "#NAME?",
    "#NUM!",
    "#NULL!",
    "#SPILL!",
    "#CALC!",
    "#FIELD!",
    "#BLOCKED!",
    "#CONNECT!",
    "#UNKNOWN!",
    "#BUSY!",
    "#PYTHON!",
    "#GETTING_DATA",
    "#EXTERNAL!",
    "#TIMEOUT!",
    "#ERROR!",
  ];
  const CASES: Row[] = [
    { raw: "Đã cọc", status: "Incomplete", kept: "Đã cọc" },
    { raw: "Cọc rồi", answer: "Active", status: "Active", kept: "Cọc rồi" },
    { raw: "Đặt cọc", answer: "Hold", status: "Hold", kept: "Đặt cọc" },
    { raw: "Đang thuê", answer: "Incomplete", status: "Incomplete", kept: "Đang thuê" },
    { raw: "Đã thuê", answer: null, status: "Incomplete", kept: "Đã thuê" },
    {
      raw: "Đã bán",
      answer: "Withdrawn",
      cell: { value: "Withdrawn", reason: "sold_elsewhere" },
      status: "Withdrawn",
      kept: "Đã bán",
    },
    { raw: "Đã bán / SOLD", status: "Incomplete", kept: "Đã bán / SOLD" },
    // A cell that says more than known status phrases stays out whole: nobody can tell a name from any other word.
    { raw: "Đang bán, view sông", status: "Active", kept: null },
    { raw: "Trương Mẫu đã cọc", status: "Incomplete", kept: null },
    { raw: "anh dat dang thue", status: "Incomplete", kept: null },
    // The same letters in another encoding: no personal data, kept as the file wrote them.
    { raw: "Đang thuê".normalize("NFD"), status: "Incomplete", kept: "Đang thuê".normalize("NFD") },
    // Known phrases only, however long the cell: kept whole, never cut.
    { raw: LONG, status: "Incomplete", kept: LONG },
    { raw: "Đang bán", status: "Active", kept: null },
    { raw: "đang bán.", status: "Active", kept: null },
    { raw: "", status: "Incomplete", kept: null },
    // A formula's error is no word of the file: it stays on the import's record and never reaches a history.
    ...ERRORS.map((raw): Row => ({ raw, status: "Incomplete", kept: null })),
    { raw: " #ref! ", status: "Incomplete", kept: null },
    { raw: "Đã cọc 0900 000 012", status: "Incomplete", kept: null },
    { raw: `${NAME} đã cọc`, status: "Incomplete", kept: null },
  ];
  const sheetOf = (codes: readonly string[], cases: readonly Row[]): Sheet => ({
    headers: [CODE, STATUS, NOTE_HEADER],
    rows: cases.map((c, i) => [codes[i]!, c.raw, ""]),
  });
  const choicesOf = (cases: readonly Row[]): Choices => ({
    ...NO_CHOICES,
    // A cell of several parts splits only when its note has a field to go to (row NT-C3).
    columns: { 2: { target: { newField: { name: NOTE_HEADER, kind: "text", options: [] } } } },
    values: Object.fromEntries(
      cases.flatMap((c) =>
        c.answer === undefined
          ? []
          : [[valueKey(1, c.raw), { value: c.answer, remember: false }] as const],
      ),
    ),
    cells: Object.fromEntries(
      cases.flatMap((c, i) => (c.cell ? [[cellKey(i, 1), c.cell] as const] : [])),
    ),
  });

  it("each case by the hand table, a name met again in lower case in the second batch among them", async () => {
    expect(
      [...FORMULA_ERRORS].toSorted(),
      "the errors here are not the ones the import knows",
    ).toEqual(ERRORS.toSorted());
    const e = await setUp("e4", 202);
    const cookie = await e.signIn("LA", e.w.A);
    const filler: Row = { raw: "Đang bán", status: "Active", kept: null };
    const lower: Row = {
      raw: `${NAME.toLocaleLowerCase("vi")} đã cọc`,
      status: "Incomplete",
      kept: null,
    };
    // The name alone, without its marks and with other words around it.
    const again: Row = {
      raw: "đang thuê - nguyen van mau",
      status: "Incomplete",
      kept: null,
    };
    const cases = [
      ...CASES,
      ...Array.from({ length: BATCH_ROWS - CASES.length }, () => filler),
      lower,
      again,
    ];
    const t = sheetOf(e.codes, cases);
    const { id } = await applyFile(e, cookie, t, choicesOf(cases));
    const statuses = await writtenOf(e, id, t.rows.length);
    expect(statuses.map((s) => s?.[0])).toEqual(cases.map((c) => c.status));
    for (const i of [...CASES.keys(), BATCH_ROWS, BATCH_ROWS + 1]) {
      const c = cases[i]!;
      const h = await historyOf(e, cookie, listingIdOf(id, i));
      const why = isFormulaError(c.raw)
        ? "a formula's error reached the history"
        : c.kept === null
          ? "personal data reached the history"
          : "the word of the file is lost";
      expect([c.raw, h.change], why).toEqual([
        c.raw,
        { source: "File", importRunId: id, ...(c.kept === null ? {} : { statusWritten: c.kept }) },
      ]);
      for (const secret of ["0900 000 012", NAME, NAME.toLocaleLowerCase("vi"), "nguyen van mau"])
        expect(h.body.includes(secret), "personal data reached the history").toBe(false);
    }
    // The import's own record keeps every cell that asked, as before this row.
    const { rows } = await e.w.db.owner.query<{ kept: string }>(
      "select kept::text from import_runs where id::text = $1",
      [id],
    );
    for (const text of ["Đã cọc 0900 000 012", `${NAME} đã cọc`, lower.raw])
      expect(rows[0]!.kept, "the import's record lost a cell").toContain(text);

    // The four roles of the company read it; another company does not find the listing.
    const first = listingIdOf(id, 0);
    for (const who of ["LA", "BA", "TL", "CA"] as const) {
      const h = await historyOf(e, await e.signIn(who, e.w.A), first);
      expect([who, h.change?.statusWritten]).toEqual([who, "Đã cọc"]);
    }
    const other = await historyOf(e, await e.signIn("Y", e.w.B), first);
    expect(other.status, "another company read the word of the file").toBe(404);

    // The word goes with the listing when the import is undone.
    const count = async () =>
      Number(
        (
          await e.w.db.owner.query<{ n: string }>(
            "select count(*) as n from listing_events where company_id = $1",
            [e.w.A],
          )
        ).rows[0]!.n,
      );
    expect(await count()).toBe(t.rows.length);
    const undo = await e.imports.undo(req(`${URL_}/${id}/undo`, "POST", undefined, cookie), id);
    expect(undo.status).toBe(200);
    expect(await count(), "an event outlived its listing").toBe(0);
  });

  it("a file with no status column adds no key; a pasted block keeps the word as a file does", async () => {
    const e = await setUp("e4b");
    const cookie = await e.signIn("LA", e.w.A);
    const plain = await applyFile(
      e,
      cookie,
      { headers: [CODE, LEGAL], rows: [[e.codes[0]!, "Sổ hồng"]] },
      NO_CHOICES,
    );
    expect((await historyOf(e, cookie, listingIdOf(plain.id, 0))).change).toEqual({
      source: "File",
      importRunId: plain.id,
    });
    const plan = pasteTable(
      [
        { field: "Listing.unitNumber", header: CODE },
        { field: "Listing.standardStatus", header: STATUS },
      ],
      [[e.codes[1]!, "Đã cọc"]],
    );
    const pasted = await applyFile(e, cookie, plan, {
      ...plan.choices,
      values: { [valueKey(1, "Đã cọc")]: { value: "Hold", remember: false } },
    });
    expect(
      (await historyOf(e, cookie, listingIdOf(pasted.id, 0))).change?.statusWritten,
      "the word of the file is lost",
    ).toBe("Đã cọc");
  });
});

/** The closed list of the contract: the phrases, the sale words of row NT-C3 and the three words that stand alone. */
const DEALT = [
  "Đã cọc",
  "Cọc rồi",
  "Đặt cọc",
  "Deposit",
  "Đang giao dịch",
  "Đang thuê",
  "Đã cho thuê",
  "Đã thuê",
  "Off market",
  "Đã bán",
  "Bán rồi",
  "Sold",
  "Cọc",
  "Thuê",
  "Off",
  "Đã bán T11",
];
const NOT_DEALT = ["Chưa cọc", "Cho thuê", "Còn hàng"];

describe("AC-4 · a dealt unit cannot be sent (E5)", () => {
  /** Every other condition to send is met, so only the status can refuse. */
  const HEADERS = [CODE, STATUS, LEGAL, label("ListPrice"), label("OccupantType")];
  const ready = (code: string, status: string) => [code, status, "Sổ hồng", "4,65 tỷ", "Để trống"];

  it("the whole list, unanswered, in three companies: none is on sale and no link carries one", async () => {
    const read = new Set(DEALT.map((w) => groupKey(w)));
    expect(DEALT_WORDS.filter((w) => !read.has(w))).toEqual([]);
    expect(DEALT).toHaveLength(DEALT_WORDS.length + 1);
    const e = await setUp("e5");
    const taughtBefore = [...DEALT, ...NOT_DEALT];
    // Company C holds the spellings from before this row, whoever taught them; company B adds them in Settings.
    for (const raw of taughtBefore)
      await e.w.db.owner.query(
        `insert into company_value_aliases (company_id, field, raw, raw_fold, value)
         values ($1, 'Listing.standardStatus', $2, $3, 'Active')`,
        [e.C, raw, fold(raw)],
      );
    const admin = await e.signIn("Y", e.w.B);
    for (const raw of taughtBefore) {
      const res = await e.layer.add(
        req(
          `${ORIGIN}/api/v1/company-layer/aliases`,
          "POST",
          { field: "Listing.standardStatus", raw, value: "Active" },
          admin,
        ),
        "aliases",
      );
      expect([raw, res.status], await res.clone().text()).toEqual([raw, 201]);
    }
    for (const [company, taught] of [
      [e.w.A, false],
      [e.w.B, true],
      [e.C, true],
    ] as const) {
      const cookie = await e.signIn("LA", company);
      const words = [...DEALT, ...NOT_DEALT, "Đang bán"];
      const t = { headers: HEADERS, rows: words.map((x, i) => ready(e.codes[i]!, x)) };
      const { id } = await applyFile(e, cookie, t, NO_CHOICES);
      const status = (await writtenOf(e, id, words.length)).map((s) => s?.[0]);
      expect(status, "a dealt unit can be sent").toEqual([
        ...DEALT.map(() => "Incomplete"),
        ...NOT_DEALT.map(() => (taught ? "Active" : "Incomplete")),
        "Active",
      ]);
      const link = (i: number) =>
        e.links.create(
          req(`${ORIGIN}/api/v1/share-links`, "POST", { listingIds: [listingIdOf(id, i)] }, cookie),
        );
      for (const [i, word] of DEALT.entries()) {
        const res = await link(i);
        const body = (await res.json()) as { error?: string };
        expect([word, res.status, body.error], "a dealt unit can be sent").toEqual([
          word,
          422,
          "listing_not_active",
        ]);
      }
      expect((await link(words.length - 1)).status, "the control could not be sent").toBe(201);
    }
  });

  it("a unit a person put on sale is sent, and nothing the customer gets holds the word of the file", async () => {
    const e = await setUp("e5b");
    const cookie = await e.signIn("LA", e.w.A);
    const WORD = "Đã cọc";
    const { id } = await applyFile(
      e,
      cookie,
      { headers: HEADERS, rows: [ready(e.codes[0]!, WORD)] },
      { ...NO_CHOICES, values: { [valueKey(1, WORD)]: { value: "Active", remember: false } } },
    );
    const listing = listingIdOf(id, 0);
    expect((await historyOf(e, cookie, listing)).change?.statusWritten).toBe(WORD);
    const sent = await e.links.create(
      req(`${ORIGIN}/api/v1/share-links`, "POST", { listingIds: [listing] }, cookie),
    );
    expect(sent.status).toBe(201);
    // What a customer gets, by the measure of row DT-10 (decision 0078: there is no customer page), on the listing the
    // import wrote and the inventory read back: the approved text letter for letter, and the file's word in none of it.
    const a = await asPerson(e.w, "LA", e.w.A, (c) => readInventory(c, e.w.id.LA));
    const mine = a.current.find((l) => l.id === listing)!;
    const upi = a.listingUnits.find((x) => x.listingId === listing)!.upi;
    const base = {
      listing: { ...mine } as Record<string, unknown>,
      unit: { ...a.units.find((u) => u.upi === upi)! } as Record<string, unknown>,
    };
    const doors = {
      publicUnit,
      publicUnitText,
      customerCopies,
      rowsOf,
      catalogAttributesOf,
      inventorySendInput,
      copyAllText,
    };
    const out = outputs(doors, base, [...DATA_LAYERS, ...COPY_LAYERS]);
    const want = approved(base);
    expect(want.text, "the public price did not reach the customer").toContain("4,65 tỷ");
    expect(out.data).toBe(JSON.stringify(want.data));
    expect([out.text, out.copy, out.page]).toEqual([want.text, want.text, want.text]);
    for (const [where, text] of [...Object.entries(out), ["answer of the link", await sent.text()]])
      expect(fold(text!).includes(fold(WORD)), `the word of the file reached: ${where}`).toBe(
        false,
      );
  });
});

describe("AC-5 · one press never answers the next file (E6)", () => {
  /** Applies one file with every word answered the same and asked to be remembered. */
  async function answerAll(
    e: Env,
    cookie: string,
    words: readonly string[],
    value: string,
    at = 0,
  ) {
    const t = {
      headers: [CODE, STATUS, NOTE_HEADER],
      rows: words.map((x, i) => [e.codes[at + i]!, x, ""]),
    };
    const { questions } = await preview(e, cookie, t, NO_CHOICES);
    const values = Object.fromEntries(
      questions.flatMap((q) =>
        q.kind === "value" && q.column === 1
          ? [[q.key, { value, remember: true, raw: q.raw }] as const]
          : [],
      ),
    );
    expect(Object.keys(values), "a word was not asked in the first file").toHaveLength(
      words.length,
    );
    const { id } = await applyFile(e, cookie, t, { ...NO_CHOICES, values });
    return (await writtenOf(e, id, words.length)).map((s) => s?.[0]);
  }
  /** Whether the next file asks about each word. */
  async function asksNext(e: Env, cookie: string, words: readonly string[]) {
    const { cells } = await preview(
      e,
      cookie,
      {
        headers: [CODE, STATUS, NOTE_HEADER],
        rows: words.map((x, i) => [`Z-${i}`, x, ""]),
      },
      NO_CHOICES,
    );
    return cells.map((r) => r[1]!.mark === "ask");
  }

  it("every word of the list pressed «on sale»: written so, never learned, asked again", async () => {
    const e = await setUp("e6");
    const cookie = await e.signIn("LA", e.w.A);
    const words = [...DEALT, "Đã cọc - gọi lại sau"];
    expect(await answerAll(e, cookie, words, "Active")).toEqual(words.map(() => "Active"));
    const learned = await aliasesOf(e, e.w.A);
    for (const word of words)
      expect(
        [word, learned.filter((a) => fold(a.raw) === fold(word))],
        "the dictionary learned a dealt word as active",
      ).toEqual([word, []]);
    expect(await asksNext(e, cookie, words)).toEqual(words.map(() => true));
  });

  it("another word on sale, and a dealt word on hold, are learned and not asked again", async () => {
    const e = await setUp("e6b");
    const cookie = await e.signIn("LA", e.w.A);
    expect(await answerAll(e, cookie, ["Còn hàng"], "Active")).toEqual(["Active"]);
    expect(await answerAll(e, cookie, ["Đã cọc"], "Hold", 1)).toEqual(["Hold"]);
    expect(await aliasesOf(e, e.w.A)).toEqual(
      expect.arrayContaining([
        { raw: "Còn hàng", value: "Active" },
        { raw: "Đã cọc", value: "Hold" },
      ]),
    );
    expect(await asksNext(e, cookie, ["Còn hàng", "Đã cọc"])).toEqual([false, false]);
  });

  const WORD = { field: "Listing.standardStatus", raw: "Đã cọc" };
  const LAYER_URL = `${ORIGIN}/api/v1/company-layer/aliases`;
  /** Teaches the word in Settings, as a person does. */
  async function teach(e: Env, cookie: string, value: string) {
    const res = await e.layer.add(req(LAYER_URL, "POST", { ...WORD, value }, cookie), "aliases");
    expect(res.status, await res.clone().text()).toBe(201);
  }
  /** Stops using what the company says of the word now, in Settings. */
  async function forget(e: Env, cookie: string) {
    const { rows } = await e.w.db.owner.query<{ id: string }>(
      "select id::text from company_value_aliases where company_id = $1 and field = $2 and raw_fold = $3 and retired_at is null",
      [e.w.A, WORD.field, fold(WORD.raw)],
    );
    expect(rows, "the word has one spelling in use").toHaveLength(1);
    const { id } = rows[0]!;
    const res = await e.layer.retire(
      req(`${LAYER_URL}/${id}`, "DELETE", undefined, cookie),
      "aliases",
      id,
    );
    expect(res.status, await res.clone().text()).toBeLessThan(300);
  }
  /** One file whose word is answered and remembered; the import's id. */
  async function answered(e: Env, cookie: string, value: string, at: number) {
    expect(await answerAll(e, cookie, [WORD.raw], value, at)).toEqual([value]);
    const { rows } = await e.w.db.owner.query<{ id: string }>(
      "select id::text from import_runs where company_id = $1 and status = 'done' order by created_at desc limit 1",
      [e.w.A],
    );
    return rows[0]!.id;
  }
  async function undo(e: Env, cookie: string, id: string) {
    const res = await e.imports.undo(req(`${URL_}/${id}/undo`, "POST", undefined, cookie), id);
    expect(res.status, `an undo was refused: ${await res.clone().text()}`).toBe(200);
  }
  const usedNow = async (e: Env) => (await aliasesOf(e, e.w.A)).map((a) => a.value);

  it("another answer takes the place of an old «on sale» of a dealt word, and the undo puts the old one back", async () => {
    const e = await setUp("e6c");
    const cookie = await e.signIn("LA", e.w.A);
    await teach(e, cookie, "Active");
    const id = await answered(e, cookie, "Hold", 0);
    expect(await usedNow(e), "the answer was not kept").toEqual(["Hold"]);
    expect(await asksNext(e, cookie, ["ĐÃ CỌC"]), "the next file asked again").toEqual([false]);
    await undo(e, cookie, id);
    expect(await usedNow(e), "the undo lost the old spelling").toEqual(["Active"]);
  });

  it("another company with the same word and the same «on sale» keeps every line of its own", async () => {
    const e = await setUp("e6d");
    const cookie = await e.signIn("LA", e.w.A);
    await teach(e, cookie, "Active");
    await teach(e, await e.signIn("Y", e.w.B), "Active");
    const ofB = async () =>
      (
        await e.w.db.owner.query("select * from company_value_aliases where company_id = $1", [
          e.w.B,
        ])
      ).rows;
    const before = await ofB();
    expect(before).toHaveLength(1);
    const id = await answered(e, cookie, "Hold", 0);
    expect(await usedNow(e)).toEqual(["Hold"]);
    expect(await ofB(), "an answer changed another company's words").toEqual(before);
    await undo(e, cookie, id);
    expect(await ofB(), "an undo changed another company's words").toEqual(before);
  });

  it("what a person taught after the import stays through its undo, and the old spelling does not return", async () => {
    const e = await setUp("e6e");
    const cookie = await e.signIn("LA", e.w.A);
    await teach(e, cookie, "Active");
    const id = await answered(e, cookie, "Hold", 0);
    await forget(e, cookie);
    await teach(e, cookie, "Incomplete");
    await undo(e, cookie, id);
    expect(await usedNow(e), "the undo touched what a person taught").toEqual(["Incomplete"]);
  });

  it.each([
    ["the first, then the second", [0, 1], [["Hold"], ["Active"]]],
    ["the second, then the first", [1, 0], [["Active"], ["Active"]]],
  ] as const)(
    "two imports that each took a place, undone %s: one spelling in use",
    async (name, order, used) => {
      const e = await setUp(order[0] === 0 ? "e6f" : "e6g");
      const cookie = await e.signIn("LA", e.w.A);
      await teach(e, cookie, "Active");
      const runs = [await answered(e, cookie, "Incomplete", 0)];
      await forget(e, cookie);
      await teach(e, cookie, "Active");
      runs.push(await answered(e, cookie, "Hold", 1));
      expect(await usedNow(e)).toEqual(["Hold"]);
      for (const [step, i] of order.entries()) {
        await undo(e, cookie, runs[i]!);
        expect(await usedNow(e), `after undoing ${name}, step ${step + 1}`).toEqual(used[step]);
      }
    },
  );
});

describe("AC-7 · one reason, in one order (E13)", () => {
  it("the file, then the person, then the sale proposal", async () => {
    const e = await setUp("e13");
    const cookie = await e.signIn("LA", e.w.A);
    const SOLD = "Sổ hồng, đã bán";
    const OUT = "Ngừng hẳn";
    const person = { value: "Withdrawn", reason: "owner_changed_mind" } as const;
    /** Status and reason in the file, legal status, the person's answer, what is written, whether the reason box holds it. */
    const cases = [
      [OUT, "Mất liên lạc", SOLD, person, ["Withdrawn", "unreachable"], false],
      [OUT, "không bán nữa", "Sổ hồng", null, ["Withdrawn", "owner_changed_mind"], false],
      [OUT, "", SOLD, person, ["Withdrawn", "owner_changed_mind"], true],
      [OUT, "", SOLD, null, ["Withdrawn", "sold_elsewhere"], false],
      [OUT, "", "Sổ hồng", null, ["Incomplete", null], true],
      // A row the sale word contradicts, answered through the door with a reason: the write used to fail (S4 round 1).
      // The reason is the person's own, as in the third row: the box keeps the row, to change it.
      ["Đang bán", "", SOLD, person, ["Withdrawn", "owner_changed_mind"], true],
      ["Đang bán", "Mất liên lạc", SOLD, person, ["Withdrawn", "unreachable"], false],
    ] as const;
    expect(cases).toHaveLength(7);
    const t = {
      headers: [CODE, STATUS, REASON, LEGAL, NOTE_HEADER],
      rows: cases.map(([status, reason, legal], i) => [e.codes[i]!, status, reason, legal, ""]),
    };
    const choices: Choices = {
      ...NO_CHOICES,
      values: {
        [valueKey(2, "không bán nữa")]: { value: "owner_changed_mind", remember: false },
      },
      cells: Object.fromEntries(cases.flatMap(([, , , p], i) => (p ? [[cellKey(i, 1), p]] : []))),
      proposals: { sold: true },
    };
    const { m, id } = await applyFile(e, cookie, t, choices);
    expect(await writtenOf(e, id, cases.length), "the sale proposal took the reason").toEqual(
      cases.map(([, , , , written]) => written),
    );
    const boxed = statusGroupsOf(m, t.rows, choices)
      .filter((g) => g.kind === "reason")
      .flatMap((g) => g.rows);
    expect(boxed).toEqual(cases.flatMap(([, , , , , inBox], i) => (inBox ? [i] : [])));
  });
});

describe("AC-4 · the notes written are the notes of the preview (E14)", () => {
  // Cell of the status column, the file's own note, and the note the listing must hold; null: the cell is asked whole.
  const CASES: readonly (readonly [string, string, string | null])[] = [
    ["Đang bán, Đã cọc", "", "Đã cọc"],
    ["Đang bán, đã cọc, view sông", "", "đã cọc, view sông"],
    ["Đang bán, đã cọc, view sông", "chủ gấp", "chủ gấp · đã cọc, view sông"],
    ["Đã cọc, view sông", "", null],
    ["Đã cọc, view sông", "chủ gấp", null],
    ["Đang thuê, tầng cao", "", null],
    ["Đang bán, đang thuê, tầng cao", "", "đang thuê, tầng cao"],
    ["Đang bán, view hồ", "", "view hồ"],
    ["Đang bán", "chủ gấp", "chủ gấp"],
  ];
  const ROWS = BATCH_ROWS + CASES.length;
  /** The cases at the top of the first batch and again in the last one; every row between is on sale. */
  const caseAt = (i: number) => CASES[i] ?? CASES[i - BATCH_ROWS];

  it.each([
    ["nothing taught", []],
    ["dealt words taught as on sale", ["Đã cọc", "Đang thuê"]],
  ] as const)(
    "%s: into a new note column, then into the company's own field",
    async (_, taught) => {
      const e = await setUp(taught.length ? "e14b" : "e14a", 2 * ROWS);
      const cookie = await e.signIn("LA", e.w.A);
      for (const raw of taught) {
        const res = await e.layer.add(
          req(
            `${ORIGIN}/api/v1/company-layer/aliases`,
            "POST",
            { field: "Listing.standardStatus", raw, value: "Active" },
            cookie,
          ),
          "aliases",
        );
        expect(res.status, await res.clone().text()).toBe(201);
      }
      for (const file of [0, 1]) {
        const t = {
          headers: [CODE, STATUS, NOTE_HEADER],
          rows: Array.from({ length: ROWS }, (_x, i) => [
            e.codes[file * ROWS + i]!,
            caseAt(i)?.[0] ?? "Đang bán",
            caseAt(i)?.[1] ?? "",
          ]),
        };
        const { m, id } = await applyFile(e, cookie, t, NO_CHOICES);
        console.log(JSON.stringify([file, m.columns[2]!.target, m.canApply, m.keptCount]));
        const { rows } = await e.w.db.owner.query<{ id: string; custom_fields: object }>(
          "select id::text, custom_fields from listings where import_run_id::text = $1",
          [id],
        );
        const byId = new Map(rows.map((l) => [l.id, Object.values(l.custom_fields).join("|")]));
        const got = t.rows.map((r, i) => [r[1], r[2], byId.get(listingIdOf(id, i))]);
        expect(got, "a note is not the one the preview promised").toEqual(
          t.rows.map((r, i) => [r[1], r[2], caseAt(i) ? (caseAt(i)![2] ?? r[2]) : ""]),
        );
        expect(
          m.rows.map((x) => x.note ?? ""),
          "the preview promised another note",
        ).toEqual(t.rows.map((r, i) => (caseAt(i)?.[2] ?? "").replace(/^chủ gấp( · )?/, "")));
      }
    },
  );
});
