// Row NT-D (nap-tep-boi-canh-va-bo-sung), E1: what the machine says a file is about, on the hand-written answers of
// tests/fixtures/nhap-excel/boi-canh/dap-an.json. One describe, run by name from the record's chay.sh.
import { readFileSync } from "node:fs";

import { describe, expect, it, vi } from "vitest";

import type { ProjectChoice } from "@/modules/company-config";
import {
  answered,
  contextAt,
  guessContexts,
  settledOf,
  tableOfShape,
  type AboutLine,
  type ContextNames,
  type GuessInput,
  type ImportContext,
  type PriceUnit,
} from "@/modules/imports";
import type { ColumnMatch, StandardTarget } from "@/modules/imports";
import { AboutSchema } from "@/modules/imports/imports-http";
import { FORMULA_ERRORS } from "@/modules/imports/mark";

vi.mock("server-only", () => ({}));

interface AnswerLine {
  field: AboutLine["field"];
  value: string | null;
  mark: string;
  source?: string;
  why: string;
  at?: string;
  also?: [string, string];
  example?: string;
}
interface GuessCase {
  id: string;
  in: {
    file: string;
    sheets: { name: string | null; rows: number; titles: string[] }[];
    codes?: [string, number][];
    codeRows?: number;
    headers?: string[];
    targets?: (StandardTarget | null)[];
    rows?: string[][];
    areas?: { project: string; at: number; complex?: string; kind?: string; price?: string }[];
  };
  lines: AnswerLine[];
}
type AnswerContext = Omit<ImportContext, "project"> & { project?: string | null };
interface RowCase {
  id: string;
  contexts: AnswerContext[];
  row: number;
  cells: string[];
  at: {
    project?: string | null;
    complexName?: string;
    propertySubType?: string;
    priceUnit?: string;
  };
}
const ANSWERS = JSON.parse(
  readFileSync(new URL("./fixtures/nhap-excel/boi-canh/dap-an.json", import.meta.url), "utf8"),
) as {
  names: {
    projects: { key: string; name: string; own?: boolean }[];
    complexes: [string, string][];
  };
  guess: GuessCase[];
  /**
   * Each pair of places the design ranks, and its cases: the first with two projects of the catalog, the second with one
   * the company made.
   */
  pairs: Record<string, { between: [string, string]; cases: [string, string] }>;
  rows: RowCase[];
};

const OWN = "00000000-0000-4000-8000-000000000001";
const choice = (key: string): ProjectChoice =>
  ANSWERS.names.projects.find((p) => p.key === key)!.own
    ? { pendingSubdivisionId: OWN }
    : { subdivisionKey: key };
const nameOf = (key: string) => ANSWERS.names.projects.find((p) => p.key === key)!.name;

const names = (areas: NonNullable<GuessCase["in"]["areas"]>): ContextNames => ({
  projects: ANSWERS.names.projects.map((p) =>
    p.own
      ? { source: "company", pendingSubdivisionId: OWN, name: p.name }
      : { source: "catalog", subdivisionKey: p.key, name: p.name },
  ),
  complexes: ANSWERS.names.complexes.map(([subdivisionKey, name]) => ({ subdivisionKey, name })),
  areas: areas.map((a) => ({
    project: choice(a.project) as { subdivisionKey: string },
    subdivisionName: nameOf(a.project),
    ...(a.complex ? { complexName: a.complex } : {}),
    ...(a.kind ? { propertySubType: a.kind as "Townhouse" } : {}),
    ...(a.price ? { priceUnit: a.price as PriceUnit } : {}),
    lastUsedAt: `2026-12-${String(a.at).padStart(2, "0")}T00:00:00.000Z`,
  })),
});

function guess(c: GuessCase, over: Partial<GuessInput> = {}): AboutLine[] {
  const headers = c.in.headers ?? ["Mã căn"];
  const targets = c.in.targets ?? headers.map((_, i) => (i === 0 ? ("unitCode" as const) : null));
  let from = 0;
  const sheets = c.in.sheets.map((s) => {
    const at = { name: s.name, from, to: from + s.rows, titleRows: s.titles };
    from = at.to;
    return at;
  });
  return guessContexts({
    origin: { fileName: c.in.file, sheets },
    columns: headers.map((header, index): ColumnMatch => ({
      index,
      header,
      target: targets[index] ? { standard: targets[index] } : null,
      mark: "keep",
      why: "unknown",
      learnLabel: null,
    })),
    rows: c.in.rows ?? Array.from({ length: from }, (_, i) => [`A${i + 1}`]),
    unitProjects: (c.in.codes ?? []).map(([subdivisionKey, count]) => ({ subdivisionKey, count })),
    codeRows: c.in.codeRows ?? from,
    names: names(c.in.areas ?? []),
    ...over,
  });
}

/** What a line says, in the words of the answers. */
function said(line: AboutLine, want?: AnswerLine): AnswerLine {
  const values = line.contexts.map((x) => {
    if (line.field === "project") return x.project?.name ?? null;
    if (line.field === "complex") return x.complexName ?? null;
    return (line.field === "kind" ? x.propertySubType : x.priceUnit) ?? null;
  });
  const said = [...new Set(values.filter((v) => v !== null))].join(" · ");
  return {
    field: line.field,
    value: said === "" ? null : said,
    mark: line.mark,
    ...(line.source ? { source: line.source } : {}),
    why: line.why,
    ...(line.at ? { at: line.at } : {}),
    ...(line.also ? { also: [line.also.source, line.also.name] as [string, string] } : {}),
    // The example is compared only where the answer gives one.
    ...(want?.example ? { example: line.example } : {}),
  };
}
const caseOf = (id: string) => ANSWERS.guess.find((c) => c.id === id)!;
const project = (id: string) => guess(caseOf(id)).filter((l) => l.field === "project");

describe("file context guess", () => {
  it("never settles what two places say differently, or what only initials say", () => {
    const two = project("ten-tep-trai-dong-tieu-de");
    expect(
      two.every((l) => l.mark === "ask"),
      `settled «${two[0]?.contexts[0]?.project?.name}» though the title row says another`,
    ).toBe(true);
    expect(
      project("viet-tat").every((l) => l.mark === "ask"),
      "initials «SM» settled without a question",
    ).toBe(true);
    // What is still asked is not written: only the settled lines leave the block.
    expect(settledOf(two)).toEqual([]);
  });

  it("the narrower place wins without a question", () => {
    const sheet = project("trang-trai-tep-mot-trang");
    expect(sheet[0]?.contexts[0]?.project?.name, "sheet «B» lost to the file name").toBe(
      "Khu đô thị Đồi Mẫu",
    );
    expect(sheet.map((l) => l.mark)).toEqual(["fixed"]);
  });

  it("the file beats the company's work areas, and even one project of them is asked", () => {
    expect(
      project("tep-thang-vung")[0]?.contexts[0]?.project?.name,
      "work area beat the file name",
    ).toBe("Khu đô thị Đồi Mẫu");
    expect(
      project("vung-mot-du-an-ba-phan-khu").map((l) => l.mark),
      "a project only the last imports name was taken without a word from anybody",
    ).toEqual(["ask"]);
  });

  it("nothing is guessed from nothing", () => {
    expect(
      project("khong-co-gi").flatMap((l) => l.contexts),
      "project guessed from nothing",
    ).toEqual([]);
  });

  it.each(ANSWERS.guess.map((c) => [c.id, c] as const))("%s", (_, c) => {
    const lines = guess(c);
    for (const field of new Set(c.lines.map((l) => l.field))) {
      const want = c.lines.filter((l) => l.field === field);
      const got = lines.filter((l) => l.field === field);
      expect(got.map((l, i) => said(l, want[i]))).toEqual(want);
    }
    // The four lines stand in one order, every one has an id of its own, and each says one of the four marks.
    const order = ["project", "complex", "kind", "priceUnit"];
    const at = lines.map((l) => order.indexOf(l.field));
    expect(at).toEqual(at.toSorted((a, b) => a - b));
    expect(new Set(at).size).toBe(4);
    expect(new Set(lines.map((l) => l.id)).size).toBe(lines.length);
    for (const l of lines) expect(["keep", "fixed", "ask", "block"]).toContain(l.mark);
  });

  /** The projects each place of a case names, by their short names. */
  const namedAt = ({ in: said }: GuessCase): Record<string, Set<string>> => {
    const of = (texts: readonly string[]) =>
      new Set(
        ANSWERS.names.projects
          .filter((p) => {
            const short = p.name.replace("Khu đô thị ", "").toLowerCase();
            return texts.some((x) => x === p.key || x.toLowerCase().includes(short));
          })
          .map((p) => p.key),
      );
    const at = (said.headers ?? []).indexOf("Dự án");
    return {
      "unit-codes": of((said.codes ?? []).map(([key]) => key)),
      "file-name": of([said.file]),
      "sheet-name": of(said.sheets.map((s) => s.name ?? "")),
      "title-row": of(said.sheets.flatMap((s) => s.titles)),
      column: of(at < 0 ? [] : (said.rows ?? []).map((r) => r[at] ?? "")),
      "work-area": of((said.areas ?? []).map((a) => a.project)),
    };
  };

  it("every pair of places is answered for a project of the catalog and for one the company made", () => {
    const isOwn = (key: string) => !!ANSWERS.names.projects.find((p) => p.key === key)!.own;
    for (const [pair, { between, cases }] of Object.entries(ANSWERS.pairs)) {
      const [catalog, company] = cases.map((id) => {
        const places = namedAt(caseOf(id));
        const [one, other] = between.map((p) => [...places[p]!].toSorted());
        const why = `«${pair}»: the places of «${id}» do not name two projects`;
        expect(one!.length * other!.length, why).toBeGreaterThan(0);
        if (between[0] !== between[1]) expect(one, why).not.toEqual(other);
        return new Set([...one!, ...other!]);
      });
      expect(
        [...catalog!].filter((key) => !isOwn(key)).length,
        `«${pair}» has no two projects of the catalog`,
      ).toBeGreaterThan(1);
      expect([...company!].some(isOwn), `«${pair}» has no project the company made`).toBe(true);
    }
    // Every contradiction an answer shows is one of the pairs.
    const known = Object.values(ANSWERS.pairs).map((p) => p.between.join(" "));
    for (const c of ANSWERS.guess)
      for (const l of c.lines)
        if (l.field === "project" && l.also)
          expect(known, `«${c.id}» shows a pair with no name`).toContain(
            `${l.source} ${l.also[0]}`,
          );
  });

  it.each(ANSWERS.rows.map((c) => [c.id, c] as const))("row in its context: %s", (_, c) => {
    const all = c.contexts.map((x): ImportContext => ({
      ...x,
      project: x.project
        ? { choice: choice(x.project), name: nameOf(x.project) }
        : (x.project as null | undefined),
    }));
    const { project: p, complexName, propertySubType, priceUnit } = contextAt(all, c.row, c.cells);
    expect({
      ...(p !== undefined ? { project: p && nameKey(p.choice) } : {}),
      ...(complexName ? { complexName } : {}),
      ...(propertySubType ? { propertySubType } : {}),
      ...(priceUnit ? { priceUnit } : {}),
    }).toEqual(c.at);
  });

  it("an unknown name in a project column keeps its rows out of the file's project, answered or not", () => {
    const c = caseOf("cot-du-an-ten-la");
    const settled = settledOf(guess(c));
    const at = c.in.rows!.map((cells, i) => contextAt(settled, i, cells).project?.name ?? null);
    expect(at).toEqual(["Khu đô thị Đồi Mẫu", null, null, "Khu đô thị Đồi Mẫu"]);
  });

  it("a sheet nobody has answered for stays out of the file's project, asked or turned down", () => {
    const lines = guess({
      id: "",
      in: {
        file: "Hàng Sông Mẫu.xlsx",
        sheets: [
          { name: "T12", rows: 2, titles: [] },
          { name: "Đồi Mẫu", rows: 2, titles: ["Khu đô thị Sông Mẫu"] },
        ],
      },
      lines: [],
    });
    const asked = lines.find((l) => l.why === "two-places")!;
    const at = (said: readonly AboutLine[]) =>
      [0, 2].map((r) => contextAt(settledOf(said), r, [])).map((x) => x.project?.name ?? null);
    const want = ["Khu đô thị Sông Mẫu", null];
    const why = "rows of a sheet still asked about took the file's project";
    expect(at(lines), why).toEqual(want);
    expect(at(answered(lines, { [asked.id]: "other" })), why).toEqual(want);
    expect(at(answered(lines, { [asked.id]: { project: null } })), why).toEqual(want);
    expect(at(answered(lines, { [asked.id]: "yes" }))).toEqual([want[0], "Khu đô thị Đồi Mẫu"]);
  });

  it("a name of a project column turned down keeps its rows out of the file's project", () => {
    const c = caseOf("cot-du-an-ten-la");
    const lines = guess(c);
    const unknown = lines.find((l) => l.why === "unknown-name")!;
    const settled = settledOf(answered(lines, { [unknown.id]: "other" }));
    const at = c.in.rows!.map((cells, i) => contextAt(settled, i, cells).project?.name ?? null);
    expect(at, "rows whose name was turned down took the file's project").toEqual([
      "Khu đô thị Đồi Mẫu",
      null,
      null,
      "Khu đô thị Đồi Mẫu",
    ]);
  });

  it("the import's door takes whatever the machine settles by itself", () => {
    const rows = Array.from({ length: 5000 }, (_, i) => [
      `A${i}`,
      `Vịnh Lạ ${i}`,
      i === 0 ? `Ghi chú ${"rất dài ".repeat(60)}` : `Khu ${i}`,
    ]);
    const settled = settledOf(
      guess({
        id: "",
        in: {
          file: "Hàng Sông Mẫu.xlsx",
          sheets: [{ name: "T", rows: rows.length, titles: [] }],
          headers: ["Mã căn", "Dự án", "Phân khu"],
          rows,
        },
        lines: [],
      }),
    );
    expect(settled.length).toBeGreaterThan(9_000);
    const read = AboutSchema.safeParse({
      origin: { fileName: "a.xlsx", sheets: [] },
      contexts: settled,
    });
    expect(
      read.error?.issues.slice(0, 3) ?? [],
      "the door refuses the machine's own guess",
    ).toEqual([]);
    const t0 = performance.now();
    rows.forEach((cells, r) => contextAt(settled, r, cells));
    expect(performance.now() - t0, "ms to read 5,000 rows in 10,000 contexts").toBeLessThan(5_000);
  });

  it("asks about ten unknown names at most, and counts the others in one more line", () => {
    const rows = Array.from({ length: 13 }, (_, i) => [`A${i}`, `Vịnh Lạ ${i}`]);
    const lines = guess({
      id: "",
      in: {
        file: "bang hang.xlsx",
        sheets: [{ name: "T", rows: 13, titles: [] }],
        headers: ["Mã căn", "Dự án"],
        rows,
      },
      lines: [],
    }).filter((l) => l.why === "unknown-name");
    expect(lines.length).toBe(11);
    expect(lines.at(-1)).toMatchObject({ count: 3 });
    const settled = settledOf(lines);
    expect(rows.every((r, i) => contextAt(settled, i, r).project === null)).toBe(true);
  });

  it("a formula's error names nothing, asks nothing and is counted nowhere", () => {
    const targets = ["unitCode", null, null, "Unit.propertySubType", "Listing.listPrice"] as const;
    const headers = ["Mã căn", "Dự án", "Phân khu", "Loại căn", "Giá"];
    const read = (rows: string[][]) =>
      guess({
        id: "",
        in: {
          file: "bang hang.xlsx",
          sheets: [{ name: "T", rows: rows.length, titles: [] }],
          headers,
          targets: [...targets],
          rows,
        },
        lines: [],
      });
    const goods = [
      ["A1", "Sông Mẫu", "Bến Thuyền", "Liền kề", "12,5"],
      ["A2", "Đồi Mẫu", "Khu Lạ", "Nhà phố", "9,8"],
    ];
    const broken = FORMULA_ERRORS.map((e, i) => [`B${i}`, e, ` ${e.toLowerCase()}`, e, e]);
    expect(read([...goods, ...broken]), "a formula's error was read as a word of the file").toEqual(
      read(goods),
    );
    expect(read(goods).map((l) => l.contexts.length)).toEqual([2, 2, 1, 1]);
    // More errors than prices: the unit is still read from the prices.
    expect(read([...goods, ...broken]).at(-1)!.contexts[0]!.priceUnit).toBe("Billion");
  });

  it("a row whose project or phân khu is a formula's error takes neither from the wider places", () => {
    const rows = [
      ["A1", "Đồi Mẫu", "Rừng Thông"],
      ["A2", "#REF!", "Rừng Thông"],
      ["A3", "", "#N/A"],
      ["A4", "", ""],
    ];
    const file = (these: string[][]) => ({
      id: "",
      in: {
        file: "Hàng Sông Mẫu.xlsx",
        sheets: [{ name: "Bến Thuyền", rows: these.length, titles: [] }],
        headers: ["Mã căn", "Dự án", "Phân khu"],
        rows: these,
      },
      lines: [],
    });
    const settled = settledOf(guess(file(rows)));
    const wide: ImportContext[] = [
      ...settled,
      { scope: "file", complexName: "Khu Bến Thuyền", source: "file-name" },
    ];
    expect(
      rows.map((r, i) => {
        const at = contextAt(wide, i, r);
        return [at.project?.name, at.complexName];
      }),
      "a formula's error was filled in like an empty cell",
    ).toEqual([
      ["Khu đô thị Đồi Mẫu", "Khu Rừng Thông"],
      [undefined, "Khu Rừng Thông"],
      ["Khu đô thị Sông Mẫu", undefined],
      ["Khu đô thị Sông Mẫu", "Khu Bến Thuyền"],
    ]);
    // A column of errors alone says nothing of any row, so what holds for the file holds.
    const dead = rows.map(([c]) => [c!, "#REF!", "#REF!"]);
    expect(contextAt(settledOf(guess(file(dead))), 0, dead[0]!).project?.name).toBe(
      "Khu đô thị Sông Mẫu",
    );
  });

  it("a formula's error above the header is no word of the title", () => {
    const rows = [["#REF!", "Hàng Sông Mẫu", "#DIV/0!"], ["#N/A"], ["Mã căn"], ["A1"]];
    const t = tableOfShape([{ name: "T", rows, merges: [] }], {
      sheet: 0,
      headerRow: 2,
      merged: [],
    });
    expect(t.origin.sheets[0]!.titleRows).toEqual(["Hàng Sông Mẫu"]);
  });

  it("a work area of a project nobody has settled says nothing about the phân khu", () => {
    const lines = guess(caseOf("vung-hai-du-an"));
    expect(settledOf(lines)).toEqual([]);
  });

  it("two projects of one name are a question, in the file name and in a column", () => {
    const twins: ContextNames = {
      projects: ["mau-1", "mau-2"].map((subdivisionKey) => ({
        source: "catalog",
        subdivisionKey,
        name: "Khu đô thị Sông Mẫu",
        hint: subdivisionKey,
      })),
      complexes: [],
      areas: [],
    };
    const column = (index: number, header: string): ColumnMatch => ({
      index,
      header,
      target: null,
      mark: "keep",
      why: "unknown",
      learnLabel: null,
    });
    const about = (fileName: string, headers: string[], row: string[]) =>
      guessContexts({
        origin: { fileName, sheets: [{ name: null, from: 0, to: 1, titleRows: [] }] },
        columns: headers.map((h, i) => column(i, h)),
        rows: [row],
        unitProjects: [],
        codeRows: 1,
        names: twins,
      }).filter((l) => l.field === "project");
    expect(about("Sông Mẫu.xlsx", ["Mã căn"], ["A1"])).toMatchObject([
      { mark: "ask", why: "two-places" },
    ]);
    expect(about("hang.xlsx", ["Mã căn", "Dự án"], ["A1", "Sông Mẫu"])).toMatchObject([
      { mark: "ask", why: "unknown-name" },
    ]);
  });

  // ---- a person's answers ----
  const DOI = { choice: choice("doi-mau"), name: nameOf("doi-mau") };
  const settledProject = (lines: readonly AboutLine[]) =>
    settledOf(lines).find((c) => c.project !== undefined)?.project;

  it("«Đúng» settles the guess, and a guess turned down is asked again and writes nothing", () => {
    const lines = guess(caseOf("vung-hai-du-an"));
    const after = answered(lines, { project: "yes" });
    expect(after[0]).toMatchObject({ mark: "fixed", source: "person", why: "answered" });
    expect(settledProject(after)).toEqual(lines[0]!.contexts[0]!.project);
    const other = answered(lines, { project: "other" });
    expect(other[0]).toMatchObject({ mark: "ask", why: "other", contexts: [] });
    expect(settledOf(other)).toEqual([]);
  });

  it("another project takes the first one's place, with nothing its work areas said", () => {
    const lines = guess(caseOf("vung-mot-du-an"));
    expect(lines.filter((l) => l.source === "work-area").length).toBeGreaterThan(1);
    const after = answered(lines, { project: { project: DOI } });
    expect(settledProject(after)).toEqual(DOI);
    expect(
      settledOf(after).filter((c) => c.source === "work-area"),
      "the first project's phân khu went to another project",
    ).toEqual([]);
  });

  it("a cleared line writes nothing, and a cleared sheet stays out of the file's project", () => {
    const lines = guess(caseOf("vung-mot-du-an"));
    const blank = answered(lines, { project: { project: null }, kind: { propertySubType: null } });
    expect(settledProject(blank)).toBeUndefined();
    expect(settledOf(blank).some((c) => c.propertySubType)).toBe(false);
    expect(blank.every((l) => l.mark !== "ask")).toBe(true);
    const sheet: AboutLine = {
      ...lines[0]!,
      id: "project:sheet:0",
      contexts: [{ scope: "sheet", from: 0, to: 2, project: DOI, source: "sheet-name" }],
    };
    const [out] = answered([sheet], { "project:sheet:0": { project: null } });
    expect(
      contextAt([{ scope: "file", project: DOI, source: "file-name" }, ...out!.contexts], 1, [])
        .project,
    ).toBeNull();
  });

  it("a value chosen on a line with no guess holds for the whole file", () => {
    const lines = guess({
      id: "",
      in: { file: "bang hang.xlsx", sheets: [{ name: null, rows: 2, titles: [] }] },
      lines: [],
    });
    const after = answered(lines, {
      complex: { complexName: "Khu Bến Thuyền" },
      priceUnit: { priceUnit: "Million" },
    });
    expect(contextAt(settledOf(after), 1, [])).toMatchObject({
      complexName: "Khu Bến Thuyền",
      priceUnit: "Million",
    });
  });

  it("the machine guesses again under the project a person said, and offers its phân khu", () => {
    const c = caseOf("vung-mot-du-an");
    const after = guess(c, { project: DOI });
    expect(after[0]).toMatchObject({ source: "person", contexts: [{ project: DOI }] });
    expect(after.filter((l) => l.source === "work-area")).toEqual([]);
    expect(answered(after, { project: { project: DOI } })).toEqual(after);
    const offered = ANSWERS.names.complexes.filter(([key]) => key === "song-mau").map(([, n]) => n);
    const known = guess(c).find((l) => l.field === "complex")!;
    expect(known.options).toEqual(expect.arrayContaining(offered));
  });
});

const nameKey = (c: ProjectChoice) =>
  "subdivisionKey" in c ? c.subdivisionKey : "pendingSubdivisionId" in c ? "lang-ho" : "?";
