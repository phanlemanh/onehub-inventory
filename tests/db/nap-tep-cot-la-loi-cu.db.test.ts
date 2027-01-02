// Row nap-tep-cot-la-cho-bam-giu: two faults of the code before it, measured at the real doors. This file names nothing
// the row added, so the same file runs on the commit before it and is red there with the texts pinned below
// (_acceptance/nap-tep-cot-la-cho-bam-giu/evidence/loi-cu-tren-b1417f4db.md).
//   the price  — a file of the same headers as one imported before: the person takes the price column out and drops it,
//                and the prices were written all the same.
//   the record — a column that went into a field no longer in use: nobody answered, the import opened, and its cells
//                stayed on the record as written, names and phones with them.
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { NO_CHOICES, type Choices, type Target } from "@/modules/imports";

import {
  answer,
  apply,
  catalogCodes,
  customOf,
  DROP,
  file,
  importWorld,
  open,
  preview,
  runsOf,
  write,
  type Env,
  type Table,
} from "./cot-la-cua";

const pricesOf = async (e: Env, runId: string) =>
  (
    await e.w.db.owner.query<{ price: string | null }>(
      "select list_price::text as price from listings where import_run_id::text = $1 order by 1",
      [runId],
    )
  ).rows.map((r) => r.price);
const newField = (name: string): Target => ({ newField: { name, kind: "text", options: [] } });

describe("a price column of a file the company knows, taken out by the person (AC-1, AC-2)", () => {
  /** A company that imported one file of these headers, and the next file of the same headers. */
  async function secondFile(suffix: string) {
    const e = await importWorld(suffix);
    const codes = await catalogCodes(e, 6);
    const first = await apply(
      e,
      "LA",
      file(codes.slice(0, 3), "Giá", ["3 tỷ", "4 tỷ", "5 tỷ"]),
      NO_CHOICES,
    );
    expect(await pricesOf(e, first.id)).toEqual(["3000000000", "4000000000", "5000000000"]);
    return { e, t: file(codes.slice(3), "Giá", ["6 tỷ", "7 tỷ", "8 tỷ"]) };
  }
  /**
   * What the screen sends once the person took the price column out and answered it. The screen of the commit before the
   * row has no `returned`, and its server refuses the word: there the answer goes alone, as that screen sent it. On this
   * code the answer alone would leave the company's memory standing, and the cases below would be red.
   */
  async function takenOut(e: Env, t: Table, target: Target): Promise<Choices> {
    const alone = answer(NO_CHOICES, 1, target);
    const said = { ...alone, returned: [1] };
    return (await preview(e, "LA", t, said)).status === 200 ? said : alone;
  }

  it("dropped: no price is written", async () => {
    const { e, t } = await secondFile("gia_bo");
    const run = await apply(e, "LA", t, await takenOut(e, t, DROP));
    expect(await pricesOf(e, run.id), "prices of a column the person dropped").toEqual([
      null,
      null,
      null,
    ]);
  });

  it("kept as a field of its own: the cells go there, and no price is written", async () => {
    const { e, t } = await secondFile("gia_giu");
    const run = await apply(e, "LA", t, await takenOut(e, t, newField("Giá cũ")));
    expect(await pricesOf(e, run.id), "prices of a column the person moved to a field").toEqual([
      null,
      null,
      null,
    ]);
    const cells = (await customOf(e, run.id)).flatMap((c) => Object.values(c));
    expect(cells.sort()).toEqual(["6 tỷ", "7 tỷ", "8 tỷ"]);
  });

  it("control: left alone, the column is the price again without a question", async () => {
    const { e, t } = await secondFile("gia_de_yen");
    const run = await apply(e, "LA", t, NO_CHOICES);
    expect(await pricesOf(e, run.id)).toEqual(["6000000000", "7000000000", "8000000000"]);
  });
});

describe("a column that went into a field no longer in use (AC-1, AC-4)", () => {
  it("nobody answered: the import does not open, and no cell of it stays on a record", async () => {
    const e = await importWorld("truong_ngung");
    const codes = await catalogCodes(e, 6);
    const before = file(codes.slice(0, 3), "Người bán", ["Mẫu Một", "Thử Hai", "Lan Ba"]);
    await apply(e, "LA", before, answer(NO_CHOICES, 1, newField("Người bán")));
    await e.w.db.owner.query("update company_fields set retired_at = now() where company_id = $1", [
      e.w.A,
    ]);
    const said = ["Nguyễn Văn Mẫu 0900 000 001", "mau@example.com", "Trần Thị Thử"];
    const t = file(codes.slice(3), "Người bán", said);
    const o = await open(e, "LA", t, NO_CHOICES);
    if (o.status === 201) await write(e, "LA", o.id, t, NO_CHOICES, o.m);
    const kept = (await runsOf(e)).flatMap((r) => r.kept.map((k) => k.raw));
    expect(kept, "cells kept of a column nobody answered").toEqual([]);
    expect([o.status, o.error]).toEqual([400, "blocked-cells"]);
  });
});
