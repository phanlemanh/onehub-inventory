// E4 and E4b of cot-gia-hieu-phay-nghin (AC-7, AC-10): what an earlier import remembered of the price unit, on a real
// Postgres. Whole files through the real handlers of /api/v1/imports, the identity door and withCompany under a role that
// owns no table; read back as the table owner. The setup follows the repository's habit: each DB test file keeps its own.
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import {
  answered,
  NO_CHOICES,
  settledOf,
  type AboutAnswers,
  type Choices,
  type FileAbout,
  type MarkedTable,
} from "@/modules/imports";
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

const ORIGIN = "http://127.0.0.1:3489";
const URL_ = `${ORIGIN}/api/v1/imports`;
const req = (url: string, method: string, body?: unknown, cookie?: string) =>
  new Request(url, {
    method,
    headers: { "content-type": "application/json", ...(cookie ? { cookie } : {}) },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
const errorOf = async (res: Response) =>
  ((await res.clone().json()) as { error?: string }).error ?? "";

async function setUp(suffix: string) {
  const w = await world(`cot_gia_${suffix}`);
  worlds.push(w);
  await w.db.owner.query(
    `insert into catalog_nodes (slug, name, node_type, subdivision_slug) values
       ('mau-song', 'Khu đô thị Sông Mẫu', 'project', null)`,
  );
  const sent = captureSender();
  const deps: LoginDeps = { pool: w.pool, secret: "test-secret-cot-gia", sender: sent.sender };
  const auth = createAuthHandlers(() => deps);
  const door = (r: Request, action: ActionName) => openDoor(() => w.pool, tokenFrom(r), action);
  const h = createImportsHandlers({ door, withCompany });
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
    req(`${ORIGIN}/api/v1/auth/session/company`, "PUT", { companyId: w.A }, cookie),
  );
  expect(chosen.status).toBe(200);
  return { w, h, cookie };
}
type Env = Awaited<ReturnType<typeof setUp>>;

const HEADERS = ["Mã căn", "Giá", "Giá chốt"];
const CHOICES: Choices = {
  ...NO_CHOICES,
  columns: {
    1: { target: { standard: "Listing.listPrice" } },
    2: { target: { standard: "Listing.closePrice" } },
  },
};
/** The file says its project by its name, as a brokerage's file does. */
const FILE = "Khu đô thị Sông Mẫu.xlsx";
const about = (contexts?: FileAbout["contexts"]): FileAbout => ({
  origin: { fileName: FILE, sheets: [] },
  ...(contexts ? { contexts } : {}),
});

async function preview(e: Env, rows: string[][], said: FileAbout) {
  const res = await e.h.preview(
    req(
      `${URL_}/preview`,
      "POST",
      { headers: HEADERS, choices: CHOICES, rows, about: said },
      e.cookie,
    ),
  );
  expect(res.status, `the import refused its own context: ${await errorOf(res)}`).toBe(200);
  return (await res.json()) as MarkedTable;
}

interface Sent {
  /** What the person answers in «Tệp này nói về đâu?», besides the project. */
  answers?: AboutAnswers;
  /** The contexts as an earlier version of the product gave them. */
  asBefore?: (contexts: NonNullable<FileAbout["contexts"]>) => FileAbout["contexts"];
}

/** One whole import as the screen sends it: the guess, the person's answers, the preview, the opening, every batch. */
async function applyFile(e: Env, rows: string[][], { answers = {}, asBefore }: Sent = {}) {
  const guess = await preview(e, rows, about());
  const lines = guess.about!.lines!;
  const isProjectAsked = lines.some((l) => l.id === "project" && l.mark === "ask");
  const settled = settledOf(
    answered(lines, { ...(isProjectAsked ? { project: "yes" } : {}), ...answers }),
  );
  const said = about(asBefore ? asBefore(settled) : settled);
  const m = await preview(e, rows, said);
  const file = { headers: HEADERS, choices: CHOICES, about: said };
  const opened = await e.h.open(
    req(
      URL_,
      "POST",
      {
        ...file,
        rows,
        fileName: FILE,
        sheetName: "Bảng hàng",
        expected: { ...m.counts, createCount: m.createCount },
      },
      e.cookie,
    ),
  );
  expect(opened.status, `the import refused its own context: ${await errorOf(opened)}`).toBe(201);
  const { id } = (await opened.json()) as { id: string };
  let batches = 0;
  for (; batches * BATCH_ROWS < rows.length; batches += 1) {
    const last = (batches + 1) * BATCH_ROWS >= rows.length;
    const res = await e.h.batch(
      req(
        `${URL_}/${id}/batches`,
        "POST",
        {
          ...file,
          rows: rows.slice(batches * BATCH_ROWS, (batches + 1) * BATCH_ROWS),
          batchNo: batches,
          rowOffset: batches * BATCH_ROWS,
          last,
          ...(last ? { allNewFieldCells: {} } : {}),
        },
        e.cookie,
      ),
      id,
    );
    expect(res.status, `the import refused its own context: ${await errorOf(res)}`).toBe(200);
  }
  return { m, id, batches, contexts: said.contexts! };
}

/** The unit the company remembers of the project, as the table holds it. */
async function remembered(e: Env): Promise<string | null> {
  const { rows } = await e.w.db.owner.query<{ unit: string | null }>(
    "select price_unit as unit from company_work_areas where company_id = $1 and subdivision_key = 'mau-song'",
    [e.w.A],
  );
  expect(rows, "the import left no work area of its project").toHaveLength(1);
  return rows[0]!.unit;
}

/** The asking price on each listing by its unit code, and the closing price kept on the import by its row. */
async function written(e: Env, id: string) {
  const listed = await e.w.db.owner.query<{ code: string; price: string | null }>(
    `select u.raw_code as code, l.list_price::text as price from listings l
       join listing_pending_units p on p.listing_id = l.id
       join company_pending_units u on u.id = p.pending_unit_id
      where l.import_run_id::text = $1`,
    [id],
  );
  const run = await e.w.db.owner.query<{
    kept: { row: number; header: string; value?: number }[];
  }>("select kept from import_runs where id::text = $1", [id]);
  return {
    asking: new Map(listed.rows.map((r) => [r.code, r.price === null ? null : Number(r.price)])),
    closing: new Map(
      run.rows[0]!.kept.filter((k) => k.header === HEADERS[2]).map((k) => [k.row, k.value ?? null]),
    ),
  };
}

const priceAt = (m: MarkedTable, row: number, col: number) => {
  const cell = m.cells[row]![col]!;
  return cell.mark === "ask" ? null : (cell.value as number | null);
};
/** The marks of a column, once each. */
const marksOf = (m: MarkedTable, col: number) => [...new Set(m.cells.map((r) => r[col]!.mark))];

/** A file of units nobody named before; `closing` left out is a column of empty cells. */
const rowsOf = (prefix: string, asking: readonly string[], closing: readonly string[] = []) =>
  asking.map((price, r) => [`${prefix}-${r + 1}`, price, closing[r] ?? ""]);
const IN_BILLIONS = ["4,65", "4,7", "4,8", "5,3", "5,1", "4,9"];
const IN_FULL = ["4.650.000.000", "4.700.000.000", "4.800.000.000", "5.300.000.000"];
const IN_THOUSANDS = ["4.650.000", "4.700.000", "4.800.000", "5.300.000"];
const RENTS = ["15.000.000", "16.000.000", "14.500.000", "18.000.000"];

/** Every price written is the price previewed, and no question was answered by itself. */
async function checkWritten(
  e: Env,
  rows: string[][],
  { m, id }: { m: MarkedTable; id: string },
  message: string,
) {
  const now = await written(e, id);
  expect(now.asking.size, "a row made no listing").toBe(rows.length);
  rows.forEach(([code], r) => {
    expect.soft(now.asking.get(code!), `${message}: row ${r + 1}`).toBe(priceAt(m, r, 1));
    expect
      .soft(now.closing.get(r) ?? null, `${message}: closing price, row ${r + 1}`)
      .toBe(priceAt(m, r, 2));
  });
  return now;
}

describe("every batch reads what the preview read (E4)", () => {
  const COUNT = BATCH_ROWS + 2;
  /** Asking prices typed in thousands: only the remembered unit asks about them, none is far from the others. */
  const thousands = Array.from({ length: COUNT }, (_, r) => IN_THOUSANDS[r % 4]!);

  it("a file with commas, longer than a batch, after an import in billions", async () => {
    const e = await setUp("dai");
    await applyFile(e, rowsOf("TY", IN_BILLIONS));
    expect(await remembered(e)).toBe("Billion");
    const comma = (s: string) => s.replaceAll(".", ",");
    // One asking price in four is under 100 million and asked, the other three are over it and written. None is far from
    // the others: a batch that forgets the earlier unit writes the first one too.
    const NEAR = ["95.000.000", "110.000.000", "120.000.000", "130.000.000"];
    const asking = thousands.map((_, r) => comma(NEAR[r % 4]!));
    const closing = thousands.map((_, r) => comma(IN_FULL[r % 4]!));
    const rows = rowsOf("DAI", asking, closing);
    const run = await applyFile(e, rows);
    expect(run.batches).toBe(2);
    expect(
      run.contexts.some((c) => c.priceBefore === "Billion"),
      "the import refused its own context: nothing of the earlier unit was sent",
    ).toBe(true);
    const now = await checkWritten(e, rows, run, "a later batch read another price");
    // The two rows of the last batch are one of each kind: row 201 is asked, row 202 is written.
    const prices = [null, 110_000_000, 120_000_000, 130_000_000];
    const closed = [4_650_000_000, 4_700_000_000, 4_800_000_000, 5_300_000_000];
    const kinds = prices.map((p) => [...now.asking.values()].filter((v) => v === p).length);
    expect(kinds, "how many rows are asked, and written at each price").toEqual([51, 51, 50, 50]);
    rows.forEach(([code], r) => {
      expect.soft(now.asking.get(code!), `asking price, row ${r + 1}`).toBe(prices[r % 4]);
      expect.soft(now.closing.get(r), `closing price, row ${r + 1}`).toBe(closed[r % 4]);
    });
  });

  it("an import opened before this row keeps the reading its preview showed to its last batch", async () => {
    const e = await setUp("cu");
    await applyFile(e, rowsOf("TY", IN_BILLIONS));
    // Typed in thousands, all of it: the earlier version wrote these as đồng, and this one asks about them.
    const rows = rowsOf("DAI", thousands, thousands);
    expect(marksOf(await preview(e, rows, about()), 1)).toEqual(["ask"]);
    // The contexts as that version gave them: the unit read from the numbers, and nothing of the one before it.
    const run = await applyFile(e, rows, {
      asBefore: (contexts) => contexts.map(({ priceBefore: _, ...c }) => c),
    });
    expect(run.batches).toBe(2);
    const now = await checkWritten(e, rows, run, "a later batch read another price");
    for (const r of [0, COUNT - 1])
      expect
        .soft(now.asking.get(rows[r]![0]!), `an open import changed its reading, row ${r + 1}`)
        .toBe(Number(thousands[r]!.replaceAll(".", "")));
  });
});

describe("a price Excel worked out, with a part of a đồng (E4)", () => {
  it("is written rounded, after an import by the square metre", async () => {
    const e = await setUp("le");
    await applyFile(e, rowsOf("M2", ["65", "70", "68", "72"]), {
      answers: { priceUnit: { priceUnit: "MillionPerSqm" } },
    });
    expect(await remembered(e), "the person's unit was not remembered").toBe("MillionPerSqm");
    const tails = ["4668600000.000001", "4700000000.5", "4800000000,25", "5300000000"];
    const rows = rowsOf("LE", tails, tails);
    const run = await applyFile(e, rows);
    const now = await checkWritten(e, rows, run, "price differs from preview");
    const whole = [4_668_600_000, 4_700_000_001, 4_800_000_000, 5_300_000_000];
    expect([...now.asking.values()], "a part of a đồng is written").toEqual(whole);
    expect([...now.closing.values()], "a part of a đồng is written").toEqual(whole);
  });
});

describe("a guessed unit never replaces the remembered one (E4b)", () => {
  const REPLACED = "the remembered unit was replaced by a guess";

  it("in full, in full, then in thousands: the third file is asked, and the unit stays", async () => {
    const e = await setUp("ba_tep");
    await applyFile(e, rowsOf("TY", IN_BILLIONS));
    for (const [k, asking] of [IN_FULL, IN_FULL, IN_THOUSANDS].entries()) {
      const rows = rowsOf(`T${k + 1}`, asking);
      const run = await applyFile(e, rows);
      expect.soft(await remembered(e), `${REPLACED}: file ${k + 1}`).toBe("Billion");
      expect
        .soft(marksOf(run.m, 1).includes("ask"), `${REPLACED}: file ${k + 1} is asked`)
        .toBe(asking === IN_THOUSANDS);
      await checkWritten(e, rows, run, "price differs from preview");
    }
  });

  it("a person's đồng replaces it and ends the questions; the undo brings the earlier unit back", async () => {
    const e = await setUp("nguoi");
    await applyFile(e, rowsOf("TY", IN_BILLIONS));
    const asked = await applyFile(e, rowsOf("T1", RENTS));
    expect(marksOf(asked.m, 1)).toEqual(["ask"]);
    const said = await applyFile(e, rowsOf("T2", RENTS), {
      answers: { priceUnit: { priceUnit: "Dong" } },
    });
    expect(marksOf(said.m, 1), "the person's unit was not heard").not.toContain("ask");
    expect(await remembered(e), "the person's unit was not remembered").toBe("Dong");
    const after = await applyFile(e, rowsOf("T3", RENTS));
    expect(marksOf(after.m, 1), "asked again after the person said it").not.toContain("ask");
    for (const [run, unit] of [
      [after, "Dong"],
      [said, "Billion"],
    ] as const) {
      const res = await e.h.undo(req(`${URL_}/${run.id}/undo`, "POST", {}, e.cookie), run.id);
      expect(res.status, await errorOf(res)).toBe(200);
      expect(await remembered(e), "the undo left another unit").toBe(unit);
    }
  });
});
