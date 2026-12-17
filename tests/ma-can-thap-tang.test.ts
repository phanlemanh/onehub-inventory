// NT-G E2 (AC-4) and Review Focus 5: a low-rise code `<ROW>-<NUMBER>` is found only inside a known project. A fake
// connection holds a small catalog in memory and answers each lookup query the way the database would, in the style of
// src/modules/catalog/resolve.test.ts. Project slugs and codes are invented; no real project is here.
import { describe, expect, it } from "vitest";

import { resolveUnitCode, type Queryable } from "@/modules/catalog";

interface FakeUnit {
  key: string;
  project: string;
  building: string;
  floor: string | null;
  stack: string | null;
  number: string;
}

const A = "du-an-a";
const B = "du-an-b";
const C = "du-an-c";

// Two low-rise projects that both have row LK05 number 12; DL02-07 only in A; row S1 in A beside tower S1 in C.
const UNITS: readonly FakeUnit[] = [
  { key: "unt_a_lk05_12", project: A, building: "LK05", floor: null, stack: null, number: "12" },
  { key: "unt_a_lk05_14", project: A, building: "LK05", floor: null, stack: null, number: "14" },
  { key: "unt_a_dl02_07", project: A, building: "DL02", floor: null, stack: null, number: "07" },
  { key: "unt_a_s1_05", project: A, building: "S1", floor: null, stack: null, number: "05" },
  { key: "unt_a_bt_1_2", project: A, building: "BT", floor: null, stack: null, number: "1-2" },
  { key: "unt_a_bt05_12", project: A, building: "BT.05", floor: null, stack: null, number: "12" },
  { key: "unt_b_lk05_12", project: B, building: "LK05", floor: null, stack: null, number: "12" },
  { key: "unt_c_s1_5_05", project: C, building: "S1", floor: "5", stack: "05", number: "S1.05.05" },
  { key: "unt_c_s1_5_06", project: C, building: "S1", floor: "5", stack: "06", number: "S1.05.06" },
  { key: "unt_c_s1_7_02", project: C, building: "S1", floor: "7", stack: "02", number: "S1.07.02" },
];

// Original codes (`ma_goc`): `<project slug>/<CODE>`. LK05-14 has none: only the row and number find it.
const ORIGINAL: readonly { key: string; value: string }[] = [
  { key: "unt_a_lk05_12", value: `${A}/LK05-12` },
  { key: "unt_a_dl02_07", value: `${A}/DL02-07` },
  { key: "unt_a_s1_05", value: `${A}/S1-05` },
  { key: "unt_a_bt_1_2", value: `${A}/BT-1-2` },
  { key: "unt_a_bt05_12", value: `${A}/BT.05-12` },
  { key: "unt_b_lk05_12", value: `${B}/LK05-12` },
  { key: "unt_c_s1_5_06", value: `${C}/S1.05.06` },
];

const unitOf = (key: string) => UNITS.find((u) => u.key === key);
/** In this catalog every unit without a floor is a house in a row; tests/db holds the apartment whose floor is unknown. */
const isLowRise = (u: FakeUnit | undefined) => u?.floor == null;
const up = (s: string | null | undefined) => (s ?? "").toUpperCase();

/** A connection that answers by the table a query reads and the values it is given, as the catalog above would. */
function fake(own: readonly { key: string; value: string }[] = []) {
  const asked: string[] = [];
  const c: Queryable = {
    async query(text, values = []) {
      const v = values as string[];
      let keys: string[];
      if (text.includes("company_catalog_aliases")) {
        asked.push("own");
        keys = own
          .filter((a) => up(a.value.trim()) === v[0])
          .filter((a) => v.length < 2 || Array.isArray(v[1]) || unitOf(a.key)?.project === v[1])
          .map((a) => a.key);
      } else if (text.includes("catalog_aliases")) {
        asked.push("original");
        const anyProject = text.includes("split_part");
        keys = ORIGINAL.filter(
          (a) => up(a.value) === v[0] || (anyProject && up(a.value.split("/")[1]) === v[0]),
        )
          .filter((a) => v.length < 2 || Array.isArray(v[1]) || unitOf(a.key)?.project === v[1])
          .map((a) => a.key);
      } else {
        asked.push("reader");
        keys = (
          text.includes("property_sub_type = any")
            ? UNITS.filter(
                (u) =>
                  u.project === v[0] &&
                  isLowRise(u) &&
                  up(u.building) === v[1] &&
                  up(u.number) === v[2],
              )
            : UNITS.filter(
                (u) =>
                  up(u.building) === up(v[0]) &&
                  u.floor === v[1] &&
                  up(u.stack) === up(v[2]) &&
                  (v.length < 4 || u.project === v[3]),
              )
        ).map((u) => u.key);
      }
      // A code with no project never reaches a low-rise unit.
      if (text.includes("f.property_sub_type <> all"))
        keys = keys.filter((k) => !isLowRise(unitOf(k)));
      return { rows: [...new Set(keys)].sort().map((unit_key) => ({ unit_key })) };
    },
  };
  return { c, asked };
}

const NEEDS_PROJECT = { source: null, unitKeys: [], reason: "needs project" };

describe("ma can thap tang: tra trong mot du an da biet", () => {
  it("LK05-12 in project A finds A's unit, in project B finds B's", async () => {
    const a = await resolveUnitCode(fake().c, "LK05-12", { project: A });
    expect(a.unitKeys, "low-rise code refused").toEqual(["unt_a_lk05_12"]);
    expect(a.source).toBe("catalog");
    const b = await resolveUnitCode(fake().c, "LK05-12", { project: B });
    expect(b.unitKeys, "low-rise code refused").toEqual(["unt_b_lk05_12"]);
  });

  it("LK05-12 without a project finds no unit and says it needs a project; no low-rise query runs", async () => {
    const { c, asked } = fake();
    expect(await resolveUnitCode(c, "LK05-12"), "needs project").toEqual(NEEDS_PROJECT);
    expect(await resolveUnitCode(c, "LK05-12", { project: "  " }), "needs project").toEqual(
      NEEDS_PROJECT,
    );
    // Only the any-project path runs, and only for apartment units; the row-and-number read never runs.
    expect(asked.every((a) => a === "own" || a === "original")).toBe(true);
  });

  it("a company's two-part code of an apartment unit still finds it without a project", async () => {
    // A1-01 reads like a row-number code, but here it is the company's own code of an apartment unit of tower S1.
    const own = [{ key: "unt_c_s1_5_05", value: "A1-01" }];
    expect(await resolveUnitCode(fake(own).c, "A1-01"), "apartment alias lost").toEqual({
      source: "company",
      unitKeys: ["unt_c_s1_5_05"],
    });
    // The same company code pointing to a low-rise unit is not used without a project.
    const lowRiseOwn = [{ key: "unt_a_lk05_12", value: "A1-01" }];
    expect(await resolveUnitCode(fake(lowRiseOwn).c, "A1-01"), "needs project").toEqual(
      NEEDS_PROJECT,
    );
  });

  it("a code only one project has still needs the project; control: with that project it finds the unit", async () => {
    expect(await resolveUnitCode(fake().c, "DL02-07"), "needs project").toEqual(NEEDS_PROJECT);
    const inA = await resolveUnitCode(fake().c, "DL02-07", { project: A });
    expect(inA.unitKeys, "low-rise code refused").toEqual(["unt_a_dl02_07"]);
    expect(await resolveUnitCode(fake().c, "DL02-07", { project: B })).toEqual({
      source: null,
      unitKeys: [],
    });
  });

  it.each(["lk05-12", "LK05 - 12", " lk05 -12 ", "Lk05- 12"])(
    "«%s» finds the same unit as LK05-12 in the known project",
    async (code) => {
      const got = await resolveUnitCode(fake().c, code, { project: A });
      expect(got.unitKeys, "low-rise code refused").toEqual(["unt_a_lk05_12"]);
      expect(await resolveUnitCode(fake().c, code), "needs project").toEqual(NEEDS_PROJECT);
    },
  );

  it("a unit with no original code is found by its row and number inside the project", async () => {
    const got = await resolveUnitCode(fake().c, "lk05-14", { project: A });
    expect(got, "low-rise code refused").toEqual({ source: "reader", unitKeys: ["unt_a_lk05_14"] });
    expect(await resolveUnitCode(fake().c, "LK05-14", { project: B })).toEqual({
      source: null,
      unitKeys: [],
    });
  });

  it("the company's own code wins inside its project and is not used in another project", async () => {
    const own = [{ key: "unt_a_lk05_12", value: "LK05-12" }];
    const inA = fake(own);
    expect(await resolveUnitCode(inA.c, "LK05-12", { project: A })).toEqual({
      source: "company",
      unitKeys: ["unt_a_lk05_12"],
    });
    expect(inA.asked).toEqual(["own"]);
    const inB = await resolveUnitCode(fake(own).c, "LK05-12", { project: B });
    expect(inB.unitKeys, "low-rise code refused").toEqual(["unt_b_lk05_12"]);
    expect(await resolveUnitCode(fake(own).c, "LK05-12"), "needs project").toEqual(NEEDS_PROJECT);
  });

  it("a low-rise unit's original code that the row reader cannot read is not found without a project", async () => {
    // BT-1-2 has two dashes: it is not a row-number code, so it takes the old path, which never finds a low-rise unit.
    expect(await resolveUnitCode(fake().c, "BT-1-2")).toEqual({ source: null, unitKeys: [] });
  });
});

describe("ma can: da biet du an thi khong ra can cua du an khac", () => {
  it("an apartment code finds its unit in the known project and nothing in another project", async () => {
    for (const code of ["S1.05.06", "S1.07.02"]) {
      const inC = await resolveUnitCode(fake().c, code, { project: C });
      expect(inC.unitKeys).toHaveLength(1);
      expect(
        await resolveUnitCode(fake().c, code, { project: A }),
        "unit of another project",
      ).toEqual({
        source: null,
        unitKeys: [],
      });
    }
    const own = [{ key: "unt_c_s1_5_05", value: "CAN-GOC" }];
    expect((await resolveUnitCode(fake(own).c, "CAN-GOC", { project: C })).unitKeys).toEqual([
      "unt_c_s1_5_05",
    ]);
    expect(
      await resolveUnitCode(fake(own).c, "CAN-GOC", { project: A }),
      "unit of another project",
    ).toEqual({ source: null, unitKeys: [] });
  });

  it("a low-rise code outside the row-number form is found in its project by its original code, never without one", async () => {
    for (const [code, key] of [
      ["BT.05-12", "unt_a_bt05_12"],
      ["bt-1-2", "unt_a_bt_1_2"],
    ] as const) {
      const inA = await resolveUnitCode(fake().c, code, { project: A });
      expect(inA.unitKeys, "low-rise code refused").toEqual([key]);
      expect((await resolveUnitCode(fake().c, code, { project: B })).source).toBeNull();
      expect((await resolveUnitCode(fake().c, code)).source, "matched without project").toBeNull();
      const own = [{ key, value: code }];
      expect(
        (await resolveUnitCode(fake(own).c, code)).source,
        "matched without project",
      ).toBeNull();
    }
    // The whole original code names the project inside the text, but the pending unit itself has none.
    expect(
      (await resolveUnitCode(fake().c, `${A}/LK05-12`)).source,
      "matched without project",
    ).toBeNull();
  });
});

describe("ma can thap tang: hang trung ten toa can ho (S1-05 canh toa S1)", () => {
  it("S1-05 reads only as the low-rise unit of the known project, never as an apartment of tower S1", async () => {
    const inA = await resolveUnitCode(fake().c, "S1-05", { project: A });
    expect(inA.unitKeys, "low-rise code refused").toEqual(["unt_a_s1_05"]);
    expect(await resolveUnitCode(fake().c, "S1-05", { project: C })).toEqual({
      source: null,
      unitKeys: [],
    });
    expect(await resolveUnitCode(fake().c, "S1-05"), "needs project").toEqual(NEEDS_PROJECT);
  });

  it("apartment codes of tower S1 keep their result", async () => {
    expect(await resolveUnitCode(fake().c, "S1.05.06")).toEqual({
      source: "catalog",
      unitKeys: ["unt_c_s1_5_06"],
    });
    const reader = fake();
    expect(await resolveUnitCode(reader.c, "S1.07.02")).toEqual({
      source: "reader",
      unitKeys: ["unt_c_s1_7_02"],
    });
    expect(reader.asked).toEqual(["own", "original", "reader"]);
    expect(await resolveUnitCode(fake().c, "s1.05.05")).toEqual({
      source: "reader",
      unitKeys: ["unt_c_s1_5_05"],
    });
    expect(await resolveUnitCode(fake().c, "Q12A-17-05A")).toEqual({ source: null, unitKeys: [] });
  });
});
