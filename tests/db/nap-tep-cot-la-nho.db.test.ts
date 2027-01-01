// Row nap-tep-cot-la-cho-bam-giu, AC-6 on this lane's Postgres: what a person answered for a file is what the company
// remembers of it, until another import of the same file answers otherwise or the import is undone. The order of imports and
// undos is made, not chosen, and every step is held against one short model: the answers still standing, newest last.
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { isHeld, NO_CHOICES, type Choices, type ColumnMatch, type Target } from "@/modules/imports";

import { keepHeld } from "../cot-cho";
import {
  addField,
  answer,
  apply,
  customOf,
  DROP,
  fieldsOf,
  file,
  importWorld,
  open,
  preview,
  req,
  URL_,
  write,
  type Env,
  type Table,
} from "./cot-la-cua";
import type { Person } from "./bang-quyen-world";

const HEADER = "Lời dặn";
const KEEP: Target = { custom: "ghi_chu" };
const WORDS = ["dặn một", "dặn hai", "dặn ba"];
/** The same file with other units: codes no catalog has, so each import makes listings of its own. */
let serial = 0;
const fresh = (header = HEADER, cells = WORDS): Table => {
  serial += 1;
  return file(
    cells.map((_, i) => `K${serial}-12.0${i + 1}`),
    header,
    cells,
  );
};
const say = (target: Target): Choices => answer(NO_CHOICES, 1, target);
const undo = async (e: Env, who: Person, id: string) =>
  (await e.h.undo(req(`${URL_}/${id}/undo`, "POST", {}, await e.cookie(who)), id)).status;

interface Live {
  id: string;
  columns: unknown[];
}
/** The templates in use for one header row: never two. */
async function memory(e: Env, header = HEADER): Promise<Live | undefined> {
  const { rows } = await e.w.db.owner.query<Live & { signature: string[] }>(
    "select id::text, columns, signature from company_import_templates where company_id = $1 and retired_at is null",
    [e.w.A],
  );
  const { templateSignature } = await import("@/modules/company-config");
  const same = rows.filter(
    (r) => r.signature.join("|") === templateSignature(["Mã căn", header]).join("|"),
  );
  expect(same.length, "two templates in use for one file").toBeLessThan(2);
  return same[0];
}

/** Every order of three imports and their three undos, an undo after its import and the imports in turn: 15 of them. */
function orders(): string[][] {
  const out: string[][] = [];
  const go = (done: string[]) => {
    if (done.length === 6) out.push(done);
    for (const i of ["1", "2", "3"]) {
      const next = done.includes(`+${i}`) ? `-${i}` : `+${i}`;
      const isInOrder = next === "+1" || next.startsWith("-") || done.includes(`+${Number(i) - 1}`);
      if (!done.includes(next) && isInOrder) go([...done, next]);
    }
  };
  go([]);
  return out;
}

/** A name of its own for each column, of words Postgres cannot press into a short key. */
const SAID =
  "mat tien duong rong huong nha chinh sach thanh toan do ban giao noi that phap ly ho so giay to tang can goc view cong vien truong hoc cho sieu thi khoang cach ghi them tu van gui khach hen xem lai thang nay quy sau du kien chiet khau qua tang phi dich vu quan ly".split(
    " ",
  );
function longName(column: number, long: number): string {
  let name = `${column}`;
  for (let seed = column * 7919 + 13; name.length < long;) {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    name += ` ${SAID[seed % SAID.length]}`;
  }
  return name.slice(0, long).trim();
}

describe("the last answer still standing is the one the company remembers (AC-6)", () => {
  const paths = orders();
  it("the orders are whole", () => {
    expect(paths).toHaveLength(15);
  });
  // Three answers that each change the memory, and a second one that says what the first did; five orders a case.
  const THREE: [string, Target[]][] = [
    ["dropped, kept, dropped", [DROP, KEEP, DROP]],
    ["kept, kept, dropped", [KEEP, KEEP, DROP]],
  ];
  const cases = THREE.flatMap(([name, answers]) =>
    [0, 5, 10].map((from) => [name, from, answers] as const),
  );
  it.each(cases)("%s, with an undo of each, orders from %i", async (name, from, answers) => {
    const e = await importWorld(`nho_${name.replace(/[^a-z]+/g, "").slice(0, 20)}_${from}`);
    await addField(e, "ghi_chu", "Ghi chú");
    for (const [k, path] of paths.slice(from, from + 5).entries()) {
      const header = `${HEADER} ${"abcde"[k]}`;
      const ids = new Map<string, string>();
      let standing: { import: string; said: Target }[] = [];
      for (const step of path) {
        const i = step.slice(1);
        const said = answers[Number(i) - 1]!;
        if (step.startsWith("+")) {
          const last = standing.at(-1)?.said;
          ids.set(i, (await apply(e, "LA", fresh(header), say(said))).id);
          // The same answer again writes nothing: it is still the first import's.
          if (JSON.stringify(last) !== JSON.stringify(said))
            standing = [...standing, { import: i, said }];
        } else {
          expect(await undo(e, "LA", ids.get(i)!)).toBe(200);
          standing = standing.filter((s) => s.import !== i);
        }
        const now = await memory(e, header);
        expect(
          now?.columns[1],
          `what is remembered after ${path.slice(0, path.indexOf(step) + 1).join(" ")}`,
        ).toEqual(standing.at(-1)?.said);
      }
    }
  });

  it.each([
    [200, 1],
    [201, 0],
    [500, 0],
  ])("a file of %i columns is written to its end, and leaves %i template", async (width, kept) => {
    const e = await importWorld(`rong_${width}`);
    const t = fresh();
    const more = Array.from({ length: width - 2 }, (_, i) => `Cột ${i}`);
    const wide: Table = {
      headers: [...t.headers, ...more],
      rows: t.rows.map((r) => [...r, ...more.map(() => "")]),
    };
    const waits = await preview(e, "LA", wide, NO_CHOICES);
    const choices = keepHeld(waits.m.columns);
    const o = await open(e, "LA", wide, choices);
    expect([o.status, o.error]).toEqual([201, undefined]);
    const said = await write(e, "LA", o.id, wide, choices, o.m);
    expect([said.status, said.error], "the last batch of a wide file").toEqual([200, undefined]);
    const [made] = await fieldsOf(e);
    const written = (await customOf(e, o.id)).map((c) => c[made!.code]);
    expect(written.toSorted()).toEqual(WORDS.toSorted());
    const { rows } = await e.w.db.owner.query(
      "select id from company_import_templates where company_id = $1",
      [e.w.A],
    );
    expect(rows, "templates of a wide file").toHaveLength(kept);
  });

  it.each([
    [30, 100, 1],
    [200, 20, 1],
    [80, 200, 0],
    [200, 45, 0],
  ])(
    "%i columns with names of %i letters: the file is written, and leaves %i template",
    async (width, long, kept) => {
      const e = await importWorld(`dai_${width}_${long}`);
      const t = fresh();
      const more = Array.from({ length: width - 2 }, (_, i) => longName(i, long));
      const wide: Table = {
        headers: [...t.headers, ...more],
        rows: t.rows.map((r) => [...r, ...more.map(() => "")]),
      };
      const choices = keepHeld((await preview(e, "LA", wide, NO_CHOICES)).m.columns);
      const o = await open(e, "LA", wide, choices);
      const said = await write(e, "LA", o.id, wide, choices, o.m);
      expect([said.status, said.error], "the last batch under long names").toEqual([
        200,
        undefined,
      ]);
      const [made] = await fieldsOf(e);
      const written = (await customOf(e, o.id)).map((c) => c[made!.code]);
      expect(written.toSorted(), "the values of the kept column").toEqual(WORDS.toSorted());
      const { rows } = await e.w.db.owner.query(
        "select id from company_import_templates where company_id = $1",
        [e.w.A],
      );
      expect(rows, "templates of a file with long names").toHaveLength(kept);
    },
  );

  it("dropped, asked again and kept: the third file goes into the field with no question, and back", async () => {
    const e = await importWorld("doi_y");
    const first = await apply(e, "LA", fresh(), say(DROP));
    const t = fresh();
    const again = await preview(e, "LA", t, { ...NO_CHOICES, returned: [1] });
    await apply(e, "LA", t, keepHeld(again.m.columns));
    const [made] = await fieldsOf(e);
    const third = await apply(e, "LA", fresh(), NO_CHOICES);
    const written = (await customOf(e, third.id)).map((c) => c[made!.code]);
    expect(written.toSorted(), "the first answer still stands").toEqual(WORDS.toSorted());
    // Taken back into dropped: the fourth file leaves it out.
    await apply(e, "LA", fresh(), say(DROP));
    const fourth = await apply(e, "LA", fresh(), NO_CHOICES);
    expect(await customOf(e, fourth.id)).toEqual([{}, {}, {}]);
    expect(first.id).not.toBe(fourth.id);
  });
});

describe("the memory changes only with an import that is written (AC-6)", () => {
  it("an import opened and left leaves the old answer in use", async () => {
    const e = await importWorld("bo_giua");
    await addField(e, "ghi_chu", "Ghi chú");
    await apply(e, "LA", fresh(), say(DROP));
    const before = await memory(e);
    const o = await open(e, "LA", fresh(), say(KEEP));
    expect(o.status).toBe(201);
    expect(await memory(e), "replaced before the import was written").toEqual(before);
  });

  it("two people answer the same file otherwise at once: both imports stand, and one template does", async () => {
    const e = await importWorld("cung_luc");
    await addField(e, "ghi_chu", "Ghi chú");
    await apply(e, "LA", fresh(), say(DROP));
    for (let k = 0; k < 5; k += 1) {
      const [a, b] = [fresh(), fresh()];
      const [mine, theirs] = [say(KEEP), say(DROP)];
      const x = await open(e, "LA", a, mine);
      const y = await open(e, "TL", b, theirs);
      const said = await Promise.all([
        write(e, "LA", x.id, a, mine, x.m),
        write(e, "TL", y.id, b, theirs, y.m),
      ]);
      expect(said.map((s) => [s.status, s.created])).toEqual([
        [200, 3],
        [200, 3],
      ]);
      expect([KEEP, DROP], "no memory left").toContainEqual((await memory(e))?.columns[1]);
    }
  });

  it.each([
    ["an agent after a lead", "TL", "LA"],
    ["a lead after an agent", "LA", "TL"],
  ] as [string, Person, Person][])(
    "%s: each changes the answer, undoes their own, and the other's comes back",
    async (_, one, other) => {
      const e = await importWorld(`vai_${one.toLowerCase()}`);
      await addField(e, "ghi_chu", "Ghi chú");
      const first = await apply(e, one, fresh(), say(DROP));
      const old = await memory(e);
      const second = await apply(e, other, fresh(), say(KEEP));
      expect((await memory(e))?.columns[1]).toEqual(KEEP);
      // The first one undone while the second stands, then the second: nothing of an undone import comes back.
      expect(await undo(e, one, first.id)).toBe(200);
      expect((await memory(e))?.columns[1], "the standing answer").toEqual(KEEP);
      expect(await undo(e, other, second.id)).toBe(200);
      expect(await memory(e), "the answer of an undone import").toBeUndefined();
      expect(old).toBeDefined();
    },
  );

  it("a template a person stopped does not come back with an undo", async () => {
    const e = await importWorld("nguoi_ngung");
    await addField(e, "ghi_chu", "Ghi chú");
    await apply(e, "LA", fresh(), say(DROP));
    const second = await apply(e, "LA", fresh(), say(KEEP));
    await e.w.db.owner.query("update company_import_templates set retired_at = now()");
    expect(await undo(e, "LA", second.id)).toBe(200);
    expect(await memory(e)).toBeUndefined();
  });
});

describe("a column the machine left out for being empty is no answer (AC-1, AC-9)", () => {
  it("filled in the next file, it waits; still empty, nothing is asked", async () => {
    const e = await importWorld("cot_trong");
    await apply(e, "LA", fresh(HEADER, ["", "", ""]), NO_CHOICES);
    expect((await preview(e, "LA", fresh(HEADER, ["", "", ""]), NO_CHOICES)).m.canApply).toBe(true);
    const filled = await preview(e, "LA", fresh(), NO_CHOICES);
    expect(isHeld(filled.m.columns[1]!), "cells left out and nobody told").toBe(true);
    const kept = await apply(e, "LA", fresh(), keepHeld(filled.m.columns));
    expect((await customOf(e, kept.id)).flatMap((c) => Object.values(c)).toSorted()).toEqual(
      WORDS.toSorted(),
    );
  });
  it("control: one the person dropped stays dropped", async () => {
    const e = await importWorld("cot_bo");
    await apply(e, "LA", fresh(), say(DROP));
    const again = await preview(e, "LA", fresh(), NO_CHOICES);
    expect([isHeld(again.m.columns[1]!), again.m.columns[1]!.target]).toEqual([false, DROP]);
  });
});

describe("a question left open takes no answer with it (AC-6)", () => {
  it("the kept and the dropped are remembered, the open question is asked again, and no field is made twice", async () => {
    const e = await importWorld("cau_mo");
    // A header no field can hold whole: found again only by what the company remembers.
    const long = "Ghi nhận của người đi xem nhà lần đầu tiên trong tuần";
    const sheet = (): Table => {
      const t = fresh();
      return {
        headers: ["Mã căn", "Giá gốc", "Đợt", "Lời dặn", long],
        rows: t.rows.map((r, i) => [r[0]!, `${i + 2} tỷ`, `đợt ${i}`, WORDS[i]!, `xem lần ${i}`]),
      };
    };
    const state = (m: { columns: { header: string }[] }) =>
      Object.fromEntries((m.columns as ColumnMatch[]).map((c) => [c.header, c]));
    const t = sheet();
    const { m } = await preview(e, "LA", t, NO_CHOICES);
    expect(state(m)["Giá gốc"]!.why, "control: a question to leave open").toBe("header-hint");
    const said = answer(keepHeld(m.columns), 3, DROP);
    await apply(e, "LA", t, said);
    const made = await fieldsOf(e);
    expect(made).toHaveLength(2);

    const next = sheet();
    const again = await preview(e, "LA", next, NO_CHOICES);
    expect(
      again.m.columns.filter(isHeld).map((c) => c.header),
      "asked again after an answer",
    ).toEqual([]);
    expect(state(again.m)["Giá gốc"]!.why, "the open question is lost").toBe("header-hint");
    const done = await apply(e, "LA", next, NO_CHOICES);
    expect(await fieldsOf(e)).toEqual(made);
    const cells = (await customOf(e, done.id)).flatMap((c) => Object.values(c)).toSorted();
    expect(cells).toEqual(next.rows.flatMap((r) => [r[2]!, r[4]!]).toSorted());
  });
});

describe("another unit code column than the remembered one waits (AC-1, AC-4)", () => {
  it("eight whole codes and two bare ones: the open is refused, and no listing is made", async () => {
    const e = await importWorld("ma_tran_tung_dong");
    const headers = ["Tòa", "Tầng", "Căn", "Giá chào"];
    const code: Target = { standard: "unitCode" };
    // The company's units «01» and «02», made from floor 12 of a file whose three columns made no code.
    const old: Table = {
      headers,
      rows: ["01", "02", "03"].map((s, i) => ["S1", i === 0 ? "x9y" : "12", s, "3 tỷ"]),
    };
    await apply(e, "LA", old, answer(NO_CHOICES, 2, code));
    await e.w.db.owner.query(
      "update listings set standard_status = 'Withdrawn', withdrawn_reason = 'unreachable'",
    );
    await e.w.db.owner.query("update listing_pending_units set open = false");
    const t: Table = {
      headers: [...headers, "Ký hiệu"],
      rows: Array.from({ length: 10 }, (_, i) => {
        const stack = String(i + 1).padStart(2, "0");
        return ["S1", "14", stack, "9 tỷ", i < 2 ? stack : `S1.14.${stack}`];
      }),
    };
    // As the screen sends it: the column that was the code is taken out of it, then dropped.
    const choices = { ...answer(answer(NO_CHOICES, 2, DROP), 4, code), returned: [2] };
    const before = (await e.w.db.owner.query("select count(*)::int as n from listings")).rows;
    const { m } = await preview(e, "LA", t, choices);
    expect(
      [isHeld(m.columns[4]!), m.createCount, m.canApply],
      "a bare code went into the unit of another floor",
    ).toEqual([true, 0, false]);
    const said = await open(e, "LA", t, choices);
    expect([said.status, said.error]).toEqual([400, "blocked-cells"]);
    expect((await e.w.db.owner.query("select count(*)::int as n from listings")).rows).toEqual(
      before,
    );
  });
});
