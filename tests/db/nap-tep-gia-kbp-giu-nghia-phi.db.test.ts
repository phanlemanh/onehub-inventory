// Row nap-tep-gia-kbp-giu-nghia-phi (AC-1, AC-2, AC-3, AC-5) on Postgres, through the real doors: what each listing says of the
// fee after a file with «Giá KBP» or «Giá BP», by every way that column reaches the asking price, and after a pasted block.
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.setConfig({ testTimeout: 120_000 });

import { NO_CHOICES, type Choices, type Target } from "@/modules/imports";
import { PASTE_ADD_COPY } from "@/modules/imports/ui/copy";
import { pasteTable } from "@/modules/imports/ui/paste-add-plan";

import { apply, importWorld, open, preview, req, URL_, write } from "./cot-la-cua";
import type { Env, Table } from "./cot-la-cua";

const PRICE: Target = { standard: "Listing.listPrice" };
const CODE: Target = { standard: "unitCode" };
const FEE: Target = { standard: "Listing.feeInclusion" };
const SAYS = { "Giá KBP": "Excluded", "Giá BP": "Included" } as const;
type Header = keyof typeof SAYS;
const HEADERS = Object.keys(SAYS) as Header[];

const choose = (columns: Choices["columns"]): Choices => ({ ...NO_CHOICES, columns });
let used = 0;
/** A file of three units nobody has, with these columns after the unit code. */
function file(...columns: [header: string, cells: (k: number) => string][]): Table {
  used += 1;
  const code = (k: number) => `KP${used}-12.0${k + 1}`;
  return {
    headers: ["Mã căn", ...columns.map(([h]) => h)],
    rows: [0, 1, 2].map((k) => [code(k), ...columns.map(([, cell]) => cell(k))]),
  };
}
const price = (k: number) => String(3_000_000_000 + k * 10_000_000);
const feesOf = async (e: Env, runId: string) =>
  (
    await e.w.db.owner.query<{ fee: string | null; price: string | null }>(
      `select fee_inclusion as fee, list_price::text as price from listings
        where import_run_id::text = $1 order by list_price nulls last`,
      [runId],
    )
  ).rows;
/** The fee of each of the three listings, each with a price: a listing with no price would say nothing about the rule. */
async function fees(e: Env, runId: string, count = 3) {
  const rows = await feesOf(e, runId);
  expect(rows).toHaveLength(count);
  expect(rows.every((r) => r.price !== null)).toBe(true);
  return rows.map((r) => r.fee);
}
const all = (v: string | null) => [v, v, v];
const labelPrice = (e: Env, name: string) =>
  e.w.db.owner.query(
    "insert into company_labels (company_id, concept, label) values ($1, 'ListPrice', $2)",
    [e.w.A, name],
  );

describe.each(HEADERS)("moi duong: «%s» says the same by every way", (header) => {
  it("the first import, the second by the template, and one after a press on the box", async () => {
    const e = await importWorld(header === "Giá KBP" ? "kbp_1" : "bp_1");
    const first = await apply(e, "LA", file([header, price]), NO_CHOICES);
    expect(await fees(e, first.id)).toEqual(all(SAYS[header]));
    const second = await apply(e, "LA", file([header, price]), NO_CHOICES);
    expect(second.m.columns[1]!.why, "the second import is not read by the template").toBe(
      "template",
    );
    expect(await fees(e, second.id), "the second import wrote no fee condition").toEqual(
      all(SAYS[header]),
    );
  });
  it("picked again by the person, the box ticked, and every box unticked", async () => {
    const e = await importWorld(header === "Giá KBP" ? "kbp_2" : "bp_2");
    // Each file has one more column of its own, so no template of the one before answers it.
    const more = (name: string): [string, (k: number) => string] => [name, () => ""];
    const ways: [string, Choices["columns"]][] = [
      ["picked again", { 1: { target: PRICE } }],
      ["the box unticked", { 1: { target: PRICE, learnLabel: false } }],
      [
        "every box unticked",
        {
          0: { target: CODE, learnLabel: false },
          1: { target: PRICE, learnLabel: false },
          2: { target: { skip: true }, learnLabel: false },
        },
      ],
      ["the box ticked", { 1: { target: PRICE, learnLabel: true } }],
    ];
    const said: [string, (string | null)[]][] = [];
    for (const [i, [way, columns]] of ways.entries()) {
      const run = await apply(
        e,
        "LA",
        file([header, price], more(`Phụ ${i}`)),
        choose({ 2: { target: { skip: true } }, ...columns }),
      );
      said.push([way, await fees(e, run.id)]);
    }
    expect(said, "a way the person went lost the fee condition").toEqual(
      ways.map(([way]) => [way, all(SAYS[header])]),
    );
  });
  it("the company's own name of the price column", async () => {
    const e = await importWorld(header === "Giá KBP" ? "kbp_3" : "bp_3");
    await labelPrice(e, header);
    const run = await apply(e, "LA", file([header, price]), NO_CHOICES);
    expect(run.m.columns[1]!.why).toBe("company-label");
    expect(await fees(e, run.id), "the company's own name lost the fee condition").toEqual(
      all(SAYS[header]),
    );
  });
});

describe("cot phi: the file's own «Phí» column speaks first", () => {
  const cells = ["Bao phí", "", "xem lại"];
  it.each([
    ["after the price", 1],
    ["before the price", 2],
  ])("the fee column %s: its word, else the header's", async (_where, priceAt) => {
    const e = await importWorld(`phi_${priceAt}`);
    const fee: [string, (k: number) => string] = ["Phí", (k) => cells[k]!];
    const cols: [string, (k: number) => string][] = [["Giá KBP", price], fee];
    const t = file(...(priceAt === 1 ? cols : [...cols].reverse()));
    const columns = { [priceAt]: { target: PRICE }, [3 - priceAt]: { target: FEE } };
    const run = await apply(e, "LA", t, choose(columns));
    expect(await fees(e, run.id), "the header overrode the fee cell").toEqual([
      "Included",
      "Excluded",
      "Excluded",
    ]);
  });
});

describe("cot khac: a column that is not the asking price says nothing", () => {
  it("dropped, kept in a field of the company, or another name", async () => {
    const e = await importWorld("khac");
    await e.w.db.owner.query(
      "insert into company_fields (company_id, code, name, kind, position) values ($1, 'gia_goc', 'Giá gốc', 'text', 0)",
      [e.w.A],
    );
    const both = (into: Target, name = "Giá KBP") => ({
      // Words, not a ten-digit number: in a text field that one reads as a phone number and is held back.
      t: file(["Giá", price], [name, (k) => `giá cũ ${k}`]),
      c: choose({ 1: { target: PRICE }, 2: { target: into } }),
    });
    const dropped = both({ skip: true });
    const field = both({ custom: "gia_goc" });
    const other = { t: file(["Giá bao phí", price]), c: choose({ 1: { target: PRICE } }) };
    for (const [what, { t, c }] of Object.entries({ dropped, field, other })) {
      const run = await apply(e, "LA", t, c);
      expect(await fees(e, run.id), `${what}: a dropped column wrote the fee`).toEqual(all(null));
    }
    // The same file with «Giá KBP» as the asking price does write it: the three above are not blind. The company now
    // remembers «Giá» as the price, so the screen also says that the person took that column out (setColumns).
    const t = file(["Giá", price], ["Giá KBP", price]);
    const swapped = choose({ 1: { target: { skip: true } }, 2: { target: PRICE } });
    const run = await apply(e, "LA", t, { ...swapped, returned: [1] });
    expect(await fees(e, run.id)).toEqual(all("Excluded"));
  });
  it("both names in one file: the one the person keeps", async () => {
    const e = await importWorld("ca_hai");
    const t = file(["Giá KBP", price], ["Giá BP", price]);
    const run = await apply(
      e,
      "LA",
      t,
      choose({ 1: { target: { skip: true } }, 2: { target: PRICE } }),
    );
    expect(await fees(e, run.id)).toEqual(all("Included"));
  });
});

describe("dan vao luoi: a block pasted into the grid sets no fee", () => {
  it("under a price column the company calls «Giá KBP»; the same boxes unticked in a file do set it", async () => {
    const e = await importWorld("dan");
    await labelPrice(e, "Giá KBP");
    const block = file(["Giá KBP", price]);
    const plan = pasteTable(
      [
        { field: "Listing.unitNumber", header: "Mã căn" },
        { field: "Listing.listPrice", header: "Giá KBP" },
      ],
      block.rows,
    );
    const pasted = { headers: plan.headers, rows: plan.rows };
    const o = await open(e, "LA", pasted, plan.choices);
    expect([o.status, o.error]).toEqual([201, undefined]);
    expect(await write(e, "LA", o.id, pasted, plan.choices, o.m)).toMatchObject({ status: 200 });
    expect(await fees(e, o.id), "a pasted listing got a fee condition").toEqual(all(null));
    const unticked = choose({
      0: { target: CODE, learnLabel: false },
      1: { target: PRICE, learnLabel: false },
    });
    const run = await apply(e, "LA", file(["Giá KBP", price]), unticked);
    expect(await fees(e, run.id), "a file with every box unticked is taken for a paste").toEqual(
      all("Excluded"),
    );
  });
  it.each(HEADERS)("from a page opened before this row, under «%s»", async (header) => {
    const e = await importWorld(header === "Giá KBP" ? "trang_cu_kbp" : "trang_cu_bp");
    await labelPrice(e, header);
    // What that page sends: each column pinned with no word to rename it, no mark of a paste, and the name a paste goes by.
    const asThen = choose({
      0: { target: CODE, learnLabel: false },
      1: { target: PRICE, learnLabel: false },
    });
    const opened = async (fileName: string) => {
      const t = file([header, price]);
      const { m } = await preview(e, "LA", t, asThen);
      const expected = { ...m.counts, createCount: m.createCount };
      // That page counted without the mark, the door counts with it: unequal counts would turn the paste away (counts-changed).
      const marked = (await preview(e, "LA", t, { ...asThen, pasted: true })).m;
      expect({ ...marked.counts, createCount: marked.createCount }).toEqual(expected);
      const sent = { ...t, choices: asThen, fileName, sheetName: null, expected };
      const res = await e.h.open(req(URL_, "POST", sent, await e.cookie("LA")));
      expect(res.status).toBe(201);
      const { id } = (await res.json()) as { id: string };
      // The same page writes with the choices it opened with: a mark put in on the way would turn its rows away here.
      expect(await write(e, "LA", id, t, asThen, m), "the old page cannot write").toMatchObject({
        status: 200,
      });
      return fees(e, id);
    };
    expect(
      await opened(PASTE_ADD_COPY.fileName),
      "a paste from a page opened before got a fee condition",
    ).toEqual(all(null));
    expect(await opened("gia.xlsx"), "a file is taken for a paste").toEqual(all(SAYS[header]));
  });
});

describe("nap lai: a unit that has a listing is left as it is", () => {
  it("its fee set by hand stays, and only the unit new to the company gets a listing", async () => {
    const e = await importWorld("nap_lai");
    const t = file(["Giá KBP", price]);
    const first = await apply(e, "LA", t, NO_CHOICES);
    await e.w.db.owner.query(
      "update listings set fee_inclusion = 'Included' where import_run_id::text = $1",
      [first.id],
    );
    const more = { ...t, rows: [...t.rows, [t.rows[0]![0]!.replace("12.01", "15.09"), price(9)]] };
    const again = await apply(e, "LA", more, NO_CHOICES);
    expect(again.m.rows.map((r) => r.fate)).toEqual(["listed", "listed", "listed", "create"]);
    expect(await fees(e, again.id, 1)).toEqual(["Excluded"]);
    expect(await fees(e, first.id), "a second import changed a fee set by hand").toEqual(
      all("Included"),
    );
  });
});
