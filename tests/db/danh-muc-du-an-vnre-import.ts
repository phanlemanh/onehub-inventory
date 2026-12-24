// The cases of row DT-11 about imports: what a company works in is remembered through a link and its taking back, and an
// import under way follows both. Registered by danh-muc-du-an-vnre.db.test.ts, like the cases about the link itself.
import { describe, expect, it } from "vitest";

import { fold, label } from "@/modules/company-config";
import { holdMatches } from "@/modules/company-config/match-hold";
import { resolveProject } from "@/modules/company-config/projects";
import { matchPendingUnits } from "@/modules/company-config/store";
import { readContextNames } from "@/modules/company-config/work-areas";
import type { FileAbout, ImportContext, MarkedTable } from "@/modules/imports";
import { BATCH_ROWS } from "@/modules/imports/server";
import type { Listing } from "@/generated/ontology";
import { readInventory } from "@/modules/listings/inventory-read";
import { undoRecord, unitBefore } from "@/modules/listings/save-door";

import type { Person } from "./bang-quyen-world";
import {
  as,
  catalogProject,
  catalogUnits,
  companyProject,
  link,
  offeredTwice,
  units,
  unlink,
} from "./danh-muc-du-an-vnre-link";
import { doors, type World } from "./danh-muc-du-an-vnre-world";

const SONG = "[MAU] Sông Xanh";
const OWN = "[MAU] Khu Đất Mẫu";
const HEADERS = [label("Unit"), label("ListPrice"), label("PropertySubType")];
/** Three batches: two full ones and one row. */
const ROWS = 2 * BATCH_ROWS + 1;

const codeOf = (block: string, i: number) =>
  `${block}${String(Math.floor(i / 40) + 1).padStart(2, "0")}-${String((i % 40) + 1).padStart(2, "0")}`;
const table = (block: string, count: number) => ({
  headers: HEADERS,
  rows: Array.from({ length: count }, (_, i) => [codeOf(block, i), "5,2 tỷ", ""]),
});
type Table = ReturnType<typeof table>;
/** A file of these codes, one row each. */
const tableOf = (...codes: string[]): Table => ({
  headers: HEADERS,
  rows: codes.map((code) => [code, "5,2 tỷ", ""]),
});
const origin = (rows: number): FileAbout["origin"] => ({
  fileName: "bang.xlsx",
  sheets: [{ name: "Trang tính1", from: 0, to: rows, titleRows: [] }],
});
const about = (rows: number, ...said: Partial<ImportContext>[]): FileAbout => ({
  origin: origin(rows),
  contexts: said.map((c) => ({ scope: "file", source: "person", ...c })),
});
const ofCompany = (id: string, name = OWN) => ({
  project: { choice: { pendingSubdivisionId: id }, name },
});
const ofCatalog = { project: { choice: { subdivisionKey: "mau-song" }, name: SONG } };

/** What a person picked on the import screen: the waiting unit a code means, by the folded code. */
type Picked = { units?: Record<string, { pendingUnitId: string }> };

/** The import screen of one person: each step answers as the door does, and a refused step fails the case. */
function importer(w: World, who: Person = "LA", company = w.A) {
  const { imports } = doors(w, who, company);
  const must = async (...[step, body, id]: Parameters<typeof imports>) => {
    const r = await imports(step, body, id);
    expect(r.status, `${step}: ${JSON.stringify(r.body).slice(0, 300)}`).toBeLessThan(300);
    return r.body;
  };
  const preview = async (t: Table, said?: FileAbout, choices: Picked = {}) =>
    (await must("preview", { ...t, choices, about: said })) as unknown as MarkedTable;
  const open = async (t: Table, said: FileAbout, choices: Picked = {}): Promise<string> => {
    const m = await preview(t, said, choices);
    const body = await must("open", {
      ...t,
      choices,
      about: said,
      fileName: "bang.xlsx",
      sheetName: "Trang tính1",
      // A team lead opens a file for a list agent: only a list agent may keep its units.
      listAgentUserId: w.id[who === "TL" ? "LA" : who],
      expected: { ...m.counts, createCount: m.createCount },
    });
    return String(body["id"]);
  };
  const batch = (id: string, t: Table, said: FileAbout, n: number, choices: Picked = {}) =>
    must(
      "batch",
      {
        headers: t.headers,
        rows: t.rows.slice(n * BATCH_ROWS, (n + 1) * BATCH_ROWS),
        choices,
        about: said,
        batchNo: n,
        rowOffset: n * BATCH_ROWS,
        last: (n + 1) * BATCH_ROWS >= t.rows.length,
      },
      id,
    );
  const apply = async (t: Table, said: FileAbout, choices: Picked = {}): Promise<string> => {
    const id = await open(t, said, choices);
    for (let n = 0; n * BATCH_ROWS < t.rows.length; n += 1) await batch(id, t, said, n, choices);
    return id;
  };
  /** What the block fills in as the project of a file that names none, and the choice behind it. */
  const guess = async (block: string) => {
    const m = await preview(table(block, 2), { origin: origin(2) } as FileAbout);
    const line = m.about!.lines.find((l) => l.field === "project")!;
    const said = line.contexts[0]?.project;
    return { name: said?.name ?? null, source: line.source, mark: line.mark, choice: said?.choice };
  };
  return { preview, open, batch, apply, guess, undo: (id: string) => must("undo", {}, id) };
}

/** The areas the guess reads, as «project · phân khu», newest first. */
const areasOf = async (w: World, who: Person = "LA", company = w.A) =>
  (await readContextNames(as(w, who, company))).areas.map(
    (a) => `${a.subdivisionName} · ${a.complexName ?? ""}`,
  );
const storedAreas = async (w: World, company: string) =>
  (
    await w.db.owner.query<{ row: string }>(
      "select a::text as row from company_work_areas a where company_id = $1 order by id",
      [company],
    )
  ).rows.map((r) => r.row);

// ---- presses that meet: each is also run with its lock taken out (danh-muc-du-an-vnre-pha.ts) -----------------------

export const TWO = "one import left its units in two projects";
/** Where the units of this block are: every different place once. */
const placesOf = async (w: World, block: string) => {
  const mine = (await units(w, w.A)).filter((u) => u.code.startsWith(block));
  return {
    count: mine.length,
    places: [...new Set(mine.map((u) => `${u.slug ?? "own"} via ${u.via === null ? "-" : "own"}`))],
  };
};
const IN_CATALOG = ["mau-song via own"];
const IN_COMPANY = ["own via -"];

export const SECOND = "two open listings on one unit";
/** Units that wait with no project and no listing. */
const wait = (w: World, ...codes: string[]) =>
  w.db.owner.query(
    "insert into company_pending_units (company_id, raw_code) select $1, unnest($2::text[])",
    [w.A, codes],
  );

/** A batch is written while its project is joined. */
export async function joinedDuringBatch(w: World): Promise<void> {
  await catalogProject(w, "mau-song", SONG);
  const mine = importer(w);
  let ran = 0;
  for (let i = 0; i < 20; i += 1) {
    const block = `Z${String.fromCharCode(65 + i)}`;
    const own = await companyProject(w, w.A, `${OWN} ${i}`);
    const t = table(block, ROWS);
    const said = about(ROWS, ofCompany(own, `${OWN} ${i}`));
    const id = await mine.open(t, said);
    await mine.batch(id, t, said, 0);
    // A little later each time, so the press meets the batch at another moment.
    const press = new Promise((r) => setTimeout(r, i * 15)).then(() =>
      link(w, own, "mau-song", "CA"),
    );
    const [, linked] = await Promise.all([mine.batch(id, t, said, 1), press]);
    expect(linked).toHaveProperty("moved");
    await mine.batch(id, t, said, 2);
    expect(await placesOf(w, block), `${TWO} (${i})`).toEqual({
      count: ROWS,
      places: IN_CATALOG,
    });
    ran += 1;
  }
  expect(ran).toBe(20);
}

/** Two batches are written while the link of their project is taken back. */
export async function takenBackDuringBatches(w: World): Promise<void> {
  await catalogProject(w, "mau-song", SONG);
  const people = [importer(w), importer(w, "TL")] as const;
  let ran = 0;
  for (let i = 0; i < 20; i += 1) {
    const own = await companyProject(w, w.A, `${OWN} ${i}`);
    await link(w, own, "mau-song");
    const said = about(ROWS, ofCompany(own, SONG));
    const files = people.map((_, p) => table(`${"XY"[p]}${String.fromCharCode(65 + i)}`, ROWS));
    const ids: string[] = [];
    for (const [p, mine] of people.entries()) {
      ids.push(await mine.open(files[p]!, said));
      await mine.batch(ids[p]!, files[p]!, said, 0);
    }
    const press = new Promise((r) => setTimeout(r, i * 15)).then(() => unlink(w, own, "CA"));
    const [back] = await Promise.all([
      press,
      ...people.map((mine, p) => mine.batch(ids[p]!, files[p]!, said, 1)),
    ]);
    expect(back, "the taking back was refused").toHaveProperty("returned");
    for (const [p, mine] of people.entries()) {
      await mine.batch(ids[p]!, files[p]!, said, 2);
      expect(await placesOf(w, files[p]!.rows[0]![0]!.slice(0, 2)), `${TWO} (${i})`).toEqual({
        count: ROWS,
        places: IN_COMPANY,
      });
    }
    ran += 1;
  }
  expect(ran).toBe(20);
}

/** A file is opened and units are assigned under one typed name. */
export async function oneTypedName(w: World, joining: boolean): Promise<void> {
  await catalogProject(w, "mau-song", SONG);
  const mine = importer(w, "TL");
  const colleague = doors(w, "LA", w.A);
  let ran = 0;
  for (let i = 0; i < 20; i += 1) {
    const name = `[MAU] Khu Chung ${i}`;
    const block = `C${String.fromCharCode(65 + i)}`;
    const own = joining ? await companyProject(w, w.A, name) : null;
    const unit = await w.db.owner.query<{ id: string }>(
      "insert into company_pending_units (company_id, raw_code) values ($1, $2) returning id::text",
      [w.A, `${block}99-99`],
    );
    const t = table(block, 2);
    const typed = { project: { choice: { newSubdivisionName: name }, name } };
    const said = about(2, typed);
    // A little later each time, so the assignment meets the opening at another moment.
    const later = new Promise((r) => setTimeout(r, i * 10));
    const [id, assigned, linked] = await Promise.all([
      mine.open(t, said),
      later.then(() => colleague.assign({ ids: [unit.rows[0]!.id], newSubdivisionName: name })),
      own && later.then(() => link(w, own, "mau-song", "CA")),
    ]);
    expect(assigned.status, `round ${i}: ${JSON.stringify(assigned.body)}`).toBe(200);
    if (joining) expect(linked, `round ${i}`).toHaveProperty("moved");
    await mine.batch(id, t, said, 0);
    expect(await placesOf(w, block), `${TWO} (${i})`).toEqual({
      count: 3,
      places: joining ? IN_CATALOG : IN_COMPANY,
    });
    const named = await w.db.owner.query(
      "select 1 from company_pending_subdivisions where name = $1",
      [name],
    );
    expect(named.rowCount, "one name made two projects").toBe(1);
    ran += 1;
  }
  expect(ran).toBe(20);
}

/** Units are assigned under the old name while the link is taken back. */
export async function takenBackDuringAssignment(w: World): Promise<void> {
  await catalogProject(w, "mau-song", SONG);
  const colleague = doors(w, "TL", w.A);
  let ran = 0;
  for (let i = 0; i < 20; i += 1) {
    const name = `${OWN} ${i}`;
    const block = `G${String.fromCharCode(65 + i)}`;
    const own = await companyProject(w, w.A, name);
    await link(w, own, "mau-song");
    const { rows } = await w.db.owner.query<{ id: string }>(
      "insert into company_pending_units (company_id, raw_code) select $1, unnest($2::text[]) returning id::text",
      [w.A, [`${block}01-01`, `${block}01-02`]],
    );
    // Each goes first in half of the rounds, a little earlier each time.
    const ahead = (first: boolean) =>
      new Promise((r) => setTimeout(r, first ? 0 : Math.floor(i / 2) * 3));
    const [back, assigned] = await Promise.all([
      ahead(i % 2 === 0).then(() => unlink(w, own, "CA")),
      ahead(i % 2 === 1).then(() =>
        colleague.assign({ ids: rows.map((r) => r.id), newSubdivisionName: name }),
      ),
    ]);
    expect(back, `round ${i}: the taking back was refused`).toHaveProperty("returned");
    expect(assigned.status, `round ${i}: ${JSON.stringify(assigned.body)}`).toBe(200);
    expect(assigned.body, `round ${i}`).toMatchObject({ assigned: 2 });
    expect(await placesOf(w, block), `a unit stayed behind (${i})`).toEqual({
      count: 2,
      places: IN_COMPANY,
    });
    ran += 1;
  }
  expect(ran).toBe(20);
}

/** Two files bring two codes of one catalog unit. */
export async function twoFilesOneUnit(w: World): Promise<void> {
  await catalogProject(w, "mau-song", SONG);
  const row = (i: number) => `LK${String(i + 1).padStart(2, "0")}`;
  const rounds = Array.from({ length: 20 }, (_, i) => [`${row(i)}-01`, `${row(i)}-51`] as const);
  await catalogUnits(
    w,
    "mau-song",
    rounds.map(([code]) => code),
  );
  // The catalog keeps a second original code of each unit.
  for (const [code, second] of rounds)
    await w.db.owner.query(
      `insert into catalog_aliases (object_key, kind, value, source)
       select object_key, kind, $2, source from catalog_aliases where value = $1`,
      [`mau-song/${code}`, `mau-song/${second}`],
    );
  const people = [importer(w), importer(w, "TL")] as const;
  const said = about(1, ofCatalog);
  let ran = 0;
  for (const codes of rounds) {
    await wait(w, ...codes);
    const ids: string[] = [];
    for (const [p, mine] of people.entries()) ids.push(await mine.open(tableOf(codes[p]!), said));
    await Promise.all(people.map((mine, p) => mine.batch(ids[p]!, tableOf(codes[p]!), said, 0)));
    const now = await units(w, w.A, codes);
    expect(now.map((u) => u.slug)).toEqual(["mau-song", "mau-song"]);
    expect(
      now.filter((u) => u.matched),
      SECOND,
    ).toHaveLength(1);
    ran += 1;
  }
  expect(await offeredTwice(w), SECOND).toEqual([]);
  expect(ran).toBe(20);
}

export const PRESSES: [string, boolean][] = [
  ["link", false],
  ["taking back", true],
  ["opening a file", false],
  ["batch", false],
  ["assignment under a new name", false],
];

export const DID_NOT_WAIT = "the press did not wait for the other match";
/** One press while another person holds the company's matches; `pressing` is the world the press goes through. */
export async function pressWaits(
  w: World,
  what: string,
  joined: boolean,
  pressing: World = w,
): Promise<void> {
  await catalogProject(w, "mau-song", SONG);
  const own = await companyProject(w, w.A, OWN);
  if (joined) await link(w, own, "mau-song");
  const mine = importer(pressing, "TL");
  const t = tableOf("LK01-01", "LK01-02");
  const said = about(2, ofCompany(own));
  const id = what === "batch" ? await mine.open(t, said) : "";
  await w.db.owner.query(
    "insert into company_pending_units (company_id, raw_code) values ($1, 'TAM')",
    [w.A],
  );
  const [unit] = (
    await w.db.owner.query<{ id: string }>(
      "select id::text from company_pending_units where raw_code = 'TAM'",
    )
  ).rows;
  const NEW = "[MAU] Khu Mới";
  const press: Record<string, () => Promise<unknown>> = {
    link: () => link(pressing, own, "mau-song", "CA"),
    "taking back": () => unlink(pressing, own, "CA"),
    "opening a file": () => mine.open(t, said),
    batch: () => mine.batch(id, t, said, 0),
    "assignment under a new name": async () => {
      const r = await doors(pressing, "TL", w.A).assign({
        ids: [unit!.id],
        newSubdivisionName: NEW,
      });
      expect(r.status, JSON.stringify(r.body)).toBe(200);
      return r.body;
    },
  };
  let settled = false;
  const held = await as(
    w,
    "LA",
    w.A,
  )(async (c) => {
    await holdMatches(c, "command");
    const pressed = press[what]!().then(
      (value) => ((settled = true), { value }),
      (error: unknown) => ((settled = true), { error }),
    );
    await new Promise((r) => setTimeout(r, 1_500));
    expect(settled, DID_NOT_WAIT).toBe(false);
    // What a link holds next, and what an import that names a new project writes next.
    const row = await c.query(
      "select 1 from company_pending_subdivisions where id = $1::uuid for update",
      [own],
    );
    expect(row.rowCount).toBe(1);
    expect(await resolveProject(c, { newSubdivisionName: NEW })).toHaveProperty(
      "pendingSubdivisionId",
    );
    return { pressed };
  });
  const answer = await held.pressed;
  expect(answer, "the two waited for each other").toHaveProperty("value");
  expect((answer as { value: unknown }).value).not.toHaveProperty("problem");
}

export function importCases(open: () => Promise<World>): void {
  describe("AC-10 · the remembered work area", () => {
    it("follows the link and its taking back, also an area remembered while the two were joined", async () => {
      const w = await open();
      await catalogProject(w, "mau-song", SONG);
      const own = await companyProject(w, w.A, OWN);
      const theirs = await companyProject(w, w.B, OWN);
      const mine = importer(w);
      await importer(w, "Y", w.B).apply(table("YB", 2), about(2, ofCompany(theirs)));
      const before = await storedAreas(w, w.B);
      expect(before).toHaveLength(1);

      await mine.apply(table("LK", 2), about(2, ofCompany(own)));
      expect(await mine.guess("SH")).toMatchObject({
        name: OWN,
        source: "work-area",
        mark: "ask",
      });

      await link(w, own, "mau-song", "CA");
      const joined = await mine.guess("SH");
      expect(joined, "the next file guesses the old project").toMatchObject({
        name: SONG,
        source: "work-area",
        mark: "ask",
      });
      // The next file takes the guess as it is, and says another phân khu: a second area, remembered while joined.
      await mine.apply(
        table("BT", 2),
        about(
          2,
          { project: { choice: joined.choice!, name: SONG } },
          { complexName: "[MAU] Khu Bến" },
        ),
      );
      expect(await areasOf(w)).toEqual([`${SONG} · [MAU] Khu Bến`, `${SONG} · `]);
      expect((await units(w, w.A)).map((u) => [u.slug, u.via])).toEqual(
        Array.from({ length: 4 }, () => ["mau-song", own]),
      );

      await unlink(w, own, "CA");
      expect(
        await mine.guess("SH"),
        "the next file still guesses the project taken back",
      ).toMatchObject({ name: OWN, source: "work-area", mark: "ask" });
      expect(await areasOf(w)).toEqual([`${OWN} · [MAU] Khu Bến`, `${OWN} · `]);
      expect(await storedAreas(w, w.B), "another company's area changed").toEqual(before);
    });

    it("the old name in the file finds the catalog project while the two are joined", async () => {
      const w = await open();
      await catalogProject(w, "mau-song", SONG);
      const own = await companyProject(w, w.A, OWN);
      await link(w, own, "mau-song");
      const { projects, links } = await readContextNames(as(w, "LA", w.A));
      expect(links).toEqual([{ pendingSubdivisionId: own, subdivisionKey: "mau-song" }]);
      expect(projects).toContainEqual({
        source: "company",
        pendingSubdivisionId: own,
        name: OWN,
        linkedTo: { subdivisionKey: "mau-song", name: SONG },
      });
      const typed = { project: { choice: { newSubdivisionName: OWN }, name: OWN } };
      await importer(w).apply(table("LK", 2), about(2, typed));
      expect((await units(w, w.A)).map((u) => [u.slug, u.via])).toEqual([
        ["mau-song", own],
        ["mau-song", own],
      ]);
      await unlink(w, own);
      expect(await areasOf(w), "the name typed was remembered as the catalog's").toEqual([
        `${OWN} · `,
      ]);
    });

    it("an area of the catalog project itself reads as one with it while joined, and both are there after", async () => {
      const w = await open();
      await catalogProject(w, "mau-song", SONG);
      const own = await companyProject(w, w.A, OWN);
      const mine = importer(w);
      await mine.apply(table("LK", 2), about(2, ofCompany(own), { propertySubType: "Townhouse" }));
      await mine.apply(table("BT", 2), about(2, ofCatalog, { priceUnit: "Billion" }));
      expect(await areasOf(w)).toEqual([`${SONG} · `, `${OWN} · `]);
      expect(await link(w, own, "mau-song")).toMatchObject({ moved: 2 });
      const { areas } = await readContextNames(as(w, "LA", w.A));
      expect(areas, "one place read as two").toMatchObject([
        { subdivisionName: SONG, propertySubType: "Townhouse", priceUnit: "Billion" },
      ]);
      expect(await mine.guess("SH")).toMatchObject({ name: SONG, mark: "ask" });
      await unlink(w, own);
      expect(await areasOf(w)).toEqual([`${SONG} · `, `${OWN} · `]);
    });
  });

  // Every door that gives a unit its project, once by the company's old name and once by the catalog's (asked by the
  // supervisor, 2026-12-23). Written ahead: the first go back with the link, the others stay.
  describe("AC-7 · take a link back", () => {
    it("whatever door gave a unit its project, what came through the link goes back and nothing else", async () => {
      const w = await open();
      await catalogProject(w, "mau-song", SONG);
      await catalogProject(w, "mau-ho", "[MAU] Hồ Tây");
      const own = await companyProject(w, w.A, OWN);
      await link(w, own, "mau-song");
      const [byName, direct] = [{ newSubdivisionName: OWN }, { subdivisionKey: "mau-song" }];
      const elsewhere = { subdivisionKey: "mau-ho" };
      const [a, mine] = [doors(w, "LA", w.A), importer(w)];
      const add = async (code: string, project: unknown) => {
        const r = await a.add({ code, project });
        expect(r.status, JSON.stringify(r.body)).toBe(201);
      };
      const unitOf = async (code: string) =>
        (
          await w.db.owner.query<{ unit: string; listing: string; version: number }>(
            `select p.id::text as unit, l.id::text as listing, l.version
               from company_pending_units p left join listing_pending_units x on x.pending_unit_id = p.id
               left join listings l on l.id = x.listing_id where p.raw_code = $1`,
            [code],
          )
        ).rows[0]!;
      /** Changes the project in the record, as its form does; «Hoàn tác» then sends back what the form had read. */
      const save = async (code: string, project: Record<string, string> | null, undo = false) => {
        const { unit, listing, version } = await unitOf(code);
        const read = await as(w, "LA", w.A)((c) => readInventory(c, w.id.LA));
        const send = async (at: number, change: Record<string, unknown>) => {
          const r = await a.save(listing, at, change);
          expect(r.status, `${code}: ${JSON.stringify(r.body)}`).toBe(200);
        };
        await send(version, { project });
        const change = { field: "record", project } as Parameters<typeof undoRecord>[1];
        const back = undoRecord(
          {} as Listing,
          change,
          unitBefore(read.waiting![`pending:${unit}`]),
        );
        if (undo) await send(version + 1, { ...back });
      };
      const assign = async (code: string, project: unknown) => {
        const r = await a.assign({ ids: [(await unitOf(code)).unit], ...(project as object) });
        expect(r.status, JSON.stringify(r.body)).toBe(200);
      };

      await wait(w, "G-0001", "G-0002", "T-0001");
      await assign("G-0001", byName);
      await assign("G-0002", direct);
      for (const code of ["S-0001", "S-0002"]) await add(code, elsewhere);
      await save("S-0001", byName);
      await save("S-0002", direct);
      await add("H-0001", byName);
      await add("H-0002", direct);
      for (const code of ["H-0001", "H-0002"]) await save(code, elsewhere, true);
      await mine.apply(tableOf("T-0001", "T-0002"), about(2, ofCompany(own, SONG)));
      await mine.apply(tableOf("T-0003"), about(1, ofCatalog));
      await add("N-0001", byName);
      await catalogUnits(w, "mau-song", ["N-0001"]);
      expect(await matchPendingUnits(as(w, "LA", w.A))).toHaveProperty("matched", 1);
      await add("B-0001", byName);
      await save("B-0001", null);

      const through = ["G-0001", "H-0001", "N-0001", "S-0001", "T-0001", "T-0002"];
      const [stay, none] = [["G-0002", "H-0002", "S-0002", "T-0003"], ["B-0001"]];
      const placed = async () =>
        Object.fromEntries((await units(w, w.A)).map((u) => [u.code, [u.slug, u.own, u.via]]));
      const every = (codes: string[], place: (string | null)[]) =>
        Object.fromEntries(codes.map((code) => [code, place]));
      expect(await placed(), "a door lost the link, or made one up").toEqual({
        ...every(through, ["mau-song", null, own]),
        ...every(stay, ["mau-song", null, null]),
        ...every(none, [null, null, null]),
      });
      expect(await unlink(w, own)).toEqual({ returned: through.length, stayed: 0 });
      expect(await placed()).toEqual({
        ...every(through, [null, own, null]),
        ...every(stay, ["mau-song", null, null]),
        ...every(none, [null, null, null]),
      });
    });
  });

  describe("AC-7 · take a link back", () => {
    it("a file asks about a unit of the catalog project of that name, and about its own under the catalog's", async () => {
      const w = await open();
      await catalogProject(w, "mau-song", SONG);
      await catalogUnits(w, "mau-song", ["M-0001"]);
      const own = await companyProject(w, w.A, SONG);
      await w.db.owner.query(
        "insert into company_pending_units (company_id, raw_code, pending_subdivision_id) values ($1, 'T-0001', $2)",
        [w.A, own],
      );
      const t = tableOf("M-0001", "T-0001");
      const [asOwn, asCatalog] = [about(2, ofCompany(own, SONG)), about(2, ofCatalog)];
      const mine = importer(w);
      const asked = async (said: FileAbout) =>
        (await mine.preview(t, said)).cells.map((c) => c[0]!.why === "other-project");
      // Never linked: the two of one name are read as one project, as before the row (AC-7 of du-an-cho-khop).
      expect(await asked(asOwn)).toEqual([false, false]);
      expect(await asked(asCatalog)).toEqual([false, false]);

      await link(w, own, "mau-song");
      expect(await unlink(w, own)).toEqual({ returned: 1, stayed: 0 });
      const why = "a unit of the other project was taken without a question";
      expect(await asked(asOwn), why).toEqual([true, false]);
      expect(await asked(asCatalog), why).toEqual([false, true]);

      // A file that names the project in a column asks the same.
      const inColumn = {
        headers: [...HEADERS, label("Subdivision")],
        rows: t.rows.map((r) => [...r, SONG]),
      };
      const column = about(2, {
        ...ofCompany(own, SONG),
        scope: "column",
        column: 3,
        text: fold(SONG),
      });
      expect(
        (await mine.preview(inColumn, column)).cells.map((c) => c[0]!.why === "other-project"),
        why,
      ).toEqual([true, false]);
    });

    it("an import writes the units of its own project and leaves the catalog's of that name where they are", async () => {
      const w = await open();
      await catalogProject(w, "mau-song", SONG);
      const own = await companyProject(w, w.A, SONG);
      await link(w, own, "mau-song");
      await unlink(w, own);
      const mine = importer(w);
      // A waiting unit a file put into the catalog's project, then the same code in a file about the company's own.
      await mine.apply(tableOf("LK01-01"), about(1, ofCatalog));
      const m = await mine.preview(tableOf("LK01-01", "LK01-02"), about(2, ofCompany(own, SONG)));
      expect(m.cells[0]![0]).toMatchObject({ mark: "ask", why: "other-project" });
      await mine.apply(tableOf("LK01-02"), about(1, ofCompany(own, SONG)));
      expect(await units(w, w.A)).toMatchObject([
        { code: "LK01-01", slug: "mau-song", own: null },
        { code: "LK01-02", slug: null, own },
      ]);
    });

    // The unit stands in the catalog's project and a person picks it in a file about the company's own of that name.
    it.each([
      ["never linked: the two are one project, as before the row", false, ["LK01-01", "LK01-02"]],
      ["taken back: they are two", true, ["LK01-02"]],
    ] as const)("%s, in what an import remembers of its units", async (_, joined, stand) => {
      const w = await open();
      await catalogProject(w, "mau-song", SONG);
      const own = await companyProject(w, w.A, SONG);
      if (joined) {
        await link(w, own, "mau-song");
        await unlink(w, own);
      }
      const { rows } = await w.db.owner.query<{ id: string }>(
        `insert into company_pending_units (company_id, raw_code, subdivision_key, project_source)
         values ($1, 'LK01-01', 'mau-song', 'File') returning id::text`,
        [w.A],
      );
      const run = await importer(w).apply(
        tableOf("LK01-01", "LK01-02"),
        about(2, ofCompany(own, SONG)),
        { units: { [fold("LK01-01")]: { pendingUnitId: rows[0]!.id } } },
      );
      const said = await w.db.owner.query<{ code: string }>(
        `select distinct u.raw_code as code
           from import_runs r, jsonb_array_elements(r.learned -> 'places') s,
                jsonb_array_elements_text(s.value -> 'units') t
           join company_pending_units u on u.id::text = t.value
          where r.id = $1 order by 1`,
        [run],
      );
      expect(
        said.rows.map((r) => r.code),
        "an import remembers a unit of the other project as its own",
      ).toEqual(stand);
    });
  });

  describe("AC-10 · an import under way", () => {
    // Written ahead: joined at the start, what happens after the first and the second batch, and where every unit ends.
    const CASES: [string, boolean, ("link" | "unlink")[], string[]][] = [
      ["joined after the first batch", false, ["link"], IN_CATALOG],
      ["taken back after the first batch", true, ["unlink"], IN_COMPANY],
      ["joined, then taken back", false, ["link", "unlink"], IN_COMPANY],
    ];
    it.each(CASES)("%s: every unit ends in one project", async (_, joined, presses, end) => {
      const w = await open();
      await catalogProject(w, "mau-song", SONG);
      const own = await companyProject(w, w.A, OWN);
      if (joined) await link(w, own, "mau-song");
      const mine = importer(w);
      const t = table("LK", ROWS);
      const said = about(ROWS, ofCompany(own, joined ? SONG : OWN));
      const id = await mine.open(t, said);
      for (const n of [0, 1, 2]) {
        await mine.batch(id, t, said, n);
        const press = presses[n];
        if (press === "link") expect(await link(w, own, "mau-song", "CA")).toHaveProperty("moved");
        if (press === "unlink") expect(await unlink(w, own, "CA")).toHaveProperty("returned");
      }
      expect(await placesOf(w, "LK"), TWO).toEqual({ count: ROWS, places: end });
      if (end === IN_CATALOG) expect(await unlink(w, own)).toEqual({ returned: ROWS, stayed: 0 });
      expect(await placesOf(w, "LK")).toEqual({ count: ROWS, places: IN_COMPANY });
      await mine.undo(id);
      const left = await w.db.owner.query("select 1 from listings where import_run_id::text = $1", [
        id,
      ]);
      expect(left.rowCount, "the undo left a listing").toBe(0);
    });

    it(
      "joined while a batch is being written, 20 times: one project each time",
      { timeout: 300_000 },
      async () => joinedDuringBatch(await open()),
    );

    it("an import about the catalog project itself is not touched by a link taken back", async () => {
      const w = await open();
      await catalogProject(w, "mau-song", SONG);
      const own = await companyProject(w, w.A, OWN);
      await link(w, own, "mau-song");
      const mine = importer(w);
      const t = table("LK", ROWS);
      const said = about(ROWS, ofCatalog);
      const id = await mine.open(t, said);
      await mine.batch(id, t, said, 0);
      expect(await unlink(w, own)).toEqual({ returned: 0, stayed: 0 });
      for (const n of [1, 2]) await mine.batch(id, t, said, n);
      expect(await placesOf(w, "LK")).toEqual({ count: ROWS, places: ["mau-song via -"] });
    });

    // The rows are units the catalog has: they stand in its project whatever the company's own is called by then.
    it("the link taken back between two batches drops no row of a unit the catalog has", async () => {
      const w = await open();
      const codes = Array.from(
        { length: BATCH_ROWS + 1 },
        (_, i) => `M-${String(i + 1).padStart(4, "0")}`,
      );
      await catalogProject(w, "mau-song", SONG);
      await catalogUnits(w, "mau-song", codes);
      const own = await companyProject(w, w.A, OWN);
      await link(w, own, "mau-song");
      const mine = importer(w);
      const [t, said] = [tableOf(...codes), about(codes.length, ofCompany(own, SONG))];
      const id = await mine.open(t, said);
      await mine.batch(id, t, said, 0);
      expect(await unlink(w, own, "CA")).toHaveProperty("returned", 0);
      await mine.batch(id, t, said, 1);
      const made = await w.db.owner.query("select 1 from listings where import_run_id::text = $1", [
        id,
      ]);
      expect(made.rowCount, "a row was dropped in silence").toBe(codes.length);
    });

    it("a unit of another catalog project of the linked one's name is asked about, not taken", async () => {
      const w = await open();
      await catalogProject(w, "mau-song", SONG);
      await catalogProject(w, "mau-song-hai", SONG);
      await catalogUnits(w, "mau-song", ["M-0001"]);
      await catalogUnits(w, "mau-song-hai", ["N-0001"]);
      const own = await companyProject(w, w.A, OWN);
      await link(w, own, "mau-song");
      const m = await importer(w).preview(
        tableOf("M-0001", "N-0001"),
        about(2, ofCompany(own, SONG)),
      );
      expect(
        m.rows.map((r) => r.fate),
        "a unit of another project was taken",
      ).toEqual(["create", "blocked"]);
      expect(m.cells[1]![0]).toMatchObject({ mark: "ask", why: "other-project" });
    });

    it("a file about the company's own project opens though the catalog has two of its name", async () => {
      const w = await open();
      const own = await companyProject(w, w.A, OWN);
      for (const slug of ["mau-sinh-a", "mau-sinh-b"]) await catalogProject(w, slug, OWN);
      await importer(w).apply(table("LK", 2), about(2, ofCompany(own)));
      expect(await placesOf(w, "LK")).toEqual({ count: 2, places: IN_COMPANY });
    });

    it(
      "taken back while two people write batches of it, 20 times: nobody waits in a ring, one project each time",
      { timeout: 300_000 },
      async () => takenBackDuringBatches(await open()),
    );

    // Written ahead: what is pressed while another person holds the company's matches, and whether the project is joined.
    it.each(PRESSES)(
      "the %s waits for another match before it holds a project, so the two never wait in a ring",
      async (what, joined) => pressWaits(await open(), what, joined),
    );

    // The assignment writes the new name while the opening of a file writes the same one (asked by lane U, 2026-12-22).
    it.each([
      ["a name nobody has yet", false],
      ["the name of a project being joined at that moment", true],
    ])(
      "a file opened and units assigned under one typed name at once, 20 times: %s",
      { timeout: 300_000 },
      async (_, joining) => oneTypedName(await open(), joining),
    );

    // Assigned first, the unit comes through the link and goes back with it; taken back first, the name leads to the
    // company's project. Either way it ends there (asked by the supervisor, 2026-12-22).
    it(
      "taken back while units are assigned under its old name, 20 times: one project each time",
      { timeout: 300_000 },
      async () => takenBackDuringAssignment(await open()),
    );

    it("an undo takes back the project a waiting unit got through the link, mark and all", async () => {
      const w = await open();
      await catalogProject(w, "mau-song", SONG);
      const own = await companyProject(w, w.A, OWN);
      await link(w, own, "mau-song");
      await w.db.owner.query(
        "insert into company_pending_units (company_id, raw_code) values ($1, 'LK01-01')",
        [w.A],
      );
      const mine = importer(w);
      const id = await mine.apply(table("LK", 2), about(2, ofCompany(own, SONG)));
      const place = async () =>
        (await units(w, w.A, ["LK01-01"])).map((u) => [u.slug, u.own, u.via]);
      expect(await place()).toEqual([["mau-song", null, own]]);
      await mine.undo(id);
      expect(await place(), "an undone import left its mark").toEqual([[null, null, null]]);
    });

    // The other order (asked by the supervisor, 2026-12-22): the file first, then the link, then the undo.
    it("an undo after the link leaves no unit with a link of a project it is no longer in", async () => {
      const w = await open();
      await catalogProject(w, "mau-song", SONG);
      const own = await companyProject(w, w.A, OWN);
      await w.db.owner.query(
        "insert into company_pending_units (company_id, raw_code) values ($1, 'LK01-01')",
        [w.A],
      );
      const mine = importer(w);
      const id = await mine.apply(table("LK", 2), about(2, ofCompany(own)));
      const place = async () =>
        (await units(w, w.A, ["LK01-01"])).map((u) => [u.slug, u.own, u.via]);
      expect(await place()).toEqual([[null, own, null]]);
      expect(await link(w, own, "mau-song")).toHaveProperty("moved", 2);
      expect(await place()).toEqual([["mau-song", null, own]]);
      await mine.undo(id);
      expect(await place(), "an undone import left its mark").toEqual([[null, null, null]]);
      const orphans = await w.db.owner.query(
        `select raw_code from company_pending_units
          where via_pending_subdivision_id is not null and retired_at is null`,
      );
      expect(orphans.rows, "a live unit kept an orphan link").toEqual([]);
      expect(await unlink(w, own)).toEqual({ returned: 0, stayed: 0 });
      expect(await place(), "taking the link back moved it").toEqual([[null, null, null]]);
    });

    // The catalog has a unit of that code, so the link matched the waiting one: the undo takes the match back too.
    it("an undo after a link that matched the unit leaves no project, no match and no link", async () => {
      const w = await open();
      await catalogProject(w, "mau-song", SONG);
      await catalogUnits(w, "mau-song", ["LK01-01"]);
      const own = await companyProject(w, w.A, OWN);
      await wait(w, "LK01-01");
      const mine = importer(w);
      const id = await mine.apply(tableOf("LK01-01"), about(1, ofCompany(own)));
      expect(await link(w, own, "mau-song")).toEqual({ moved: 1, matched: 1, heldBack: 0 });
      const place = async () =>
        (await units(w, w.A, ["LK01-01"])).map((u) => [u.slug, u.own, u.via, u.matched]);
      expect(await place()).toEqual([["mau-song", null, own, true]]);
      await mine.undo(id);
      expect(await place(), "an undone import left its mark").toEqual([[null, null, null, false]]);
      expect(await unlink(w, own)).toEqual({ returned: 0, stayed: 0 });
      expect(await place(), "taking the link back moved it").toEqual([[null, null, null, false]]);
    });

    // The file came while the two were linked, so it said the catalog project; the unit is back in the company's by now.
    it("an undo after the link was taken back leaves no project either", async () => {
      const w = await open();
      await catalogProject(w, "mau-song", SONG);
      const own = await companyProject(w, w.A, OWN);
      await wait(w, "LK01-01");
      expect(await link(w, own, "mau-song")).toHaveProperty("moved", 0);
      const mine = importer(w);
      const id = await mine.apply(tableOf("LK01-01"), about(1, ofCompany(own)));
      const place = async () =>
        (await units(w, w.A, ["LK01-01"])).map((u) => [u.slug, u.own, u.via]);
      expect(await place()).toEqual([["mau-song", null, own]]);
      expect(await unlink(w, own)).toEqual({ returned: 1, stayed: 0 });
      expect(await place()).toEqual([[null, own, null]]);
      await mine.undo(id);
      expect(await place(), "an undone import left its mark").toEqual([[null, null, null]]);
    });
  });

  // Row NT-D lets a file give a waiting unit its project, and the unit is matched there. One unit has one open listing
  // of a company (migration 013), so the unit takes the project and keeps waiting when its catalog unit is on offer.
  describe("AC-5 · a file that brings a waiting unit into a catalog project", () => {
    const CASES: [string, boolean, boolean][] = [
      [
        "another open listing stands on its catalog unit: it takes the project and waits",
        true,
        false,
      ],
      ["no other listing: it takes the project and is matched, as before", false, true],
    ];
    it.each(CASES)("%s", async (_, offered, matched) => {
      const w = await open();
      await catalogProject(w, "mau-song", SONG);
      await catalogUnits(w, "mau-song", ["LK01-01"]);
      if (offered) {
        const direct = await doors(w, "LA", w.A).add({
          code: "LK01-01",
          project: { subdivisionKey: "mau-song" },
        });
        expect(direct.status, JSON.stringify(direct.body)).toBe(201);
        const on = await w.db.owner.query("select 1 from listing_units where open");
        expect(on.rowCount, "the other listing is not on the catalog unit").toBe(1);
      }
      await wait(w, "LK01-01");
      await importer(w).apply(tableOf("LK01-01"), about(1, ofCatalog));
      const made = await w.db.owner.query("select 1 from listing_pending_units where open");
      expect(made.rowCount, "the file made no listing on the waiting unit").toBe(1);
      expect(await units(w, w.A)).toMatchObject([{ code: "LK01-01", slug: "mau-song", matched }]);
      expect(await offeredTwice(w), SECOND).toEqual([]);
    });

    it(
      "two people's files at once, 20 times: one of two codes of one unit is matched, the other waits",
      { timeout: 300_000 },
      async () => twoFilesOneUnit(await open()),
    );
  });
}
