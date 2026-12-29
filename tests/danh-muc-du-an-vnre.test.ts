// Row DT-11 (danh-muc-du-an-vnre), the parts without a database. Filters of rang/chay.sh are the describe names. The
// reader talks to a fake VNRE that really listens on this machine; every red side has its pinned message.
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  planJoin,
  readVnrePage,
  repeatedNames,
  tooManyGone,
  type VnreProject,
} from "@/modules/catalog";
import {
  projectHints,
  projectName,
  projectNameKey,
  projectTells,
  type CatalogProject,
} from "@/modules/company-config/project-names";
import { guessContexts, type ContextNames } from "@/modules/imports";
import { linkProject } from "@/modules/company-config/project-link";
import { resolveProject } from "@/modules/company-config/projects";
import { leadingTo, otherProject } from "@/modules/imports/file-context";
import { placesAfter } from "@/modules/imports/store";
import { undoRecord, unitBefore } from "@/modules/listings/save-door";

import { readAll, vnreAddress } from "../db/scripts/nap-du-an-vnre";
import { fakeProjects, fakeVnre, type FakeProject, type FakeVnre } from "./fixtures/vnre/server";
import {
  ALONE,
  bases,
  brokenDoors,
  COPY_LAYERS,
  DATA_LAYERS,
  leaks,
  ONTOLOGY,
  overReads,
  type Edit,
} from "./support/customer-output";

vi.mock("server-only", () => ({}));

const open: FakeVnre[] = [];
afterEach(async () => {
  for (const v of open.splice(0)) await v.close();
});
async function vnre(projects: readonly FakeProject[]): Promise<FakeVnre> {
  const v = await fakeVnre(projects);
  open.push(v);
  return v;
}
const read = (v: FakeVnre) => readAll(vnreAddress(v.url), v.key);

describe("vnre reader", () => {
  it.each([
    [0, 1],
    [1, 1],
    [99, 1],
    [100, 2],
    [101, 2],
    [250, 3],
  ])("reads all of %i projects in %i calls", async (n, calls) => {
    const v = await vnre(fakeProjects(n));
    const got = await read(v);
    expect(got.projects.length, `read ${got.projects.length} of ${n} projects`).toBe(n);
    expect(got.projects.map((p) => p.id)).toEqual(Array.from({ length: n }, (_, i) => i + 1));
    expect(v.calls()).toBe(calls);
  });

  it("a project on two pages is one project", async () => {
    const list = fakeProjects(150);
    const v = await vnre([...list.slice(0, 100), list[99]!, ...list.slice(100)]);
    const got = await read(v);
    expect(got.projects.map((p) => p.id)).toEqual(list.map((p) => p.projectId));
  });

  it("keeps a project with nothing but a name, and counts the ones it cannot use", async () => {
    const v = await vnre([
      { projectId: 1, subdivisionName: "[MAU] Chỉ có tên" },
      { projectId: 2, subdivisionName: "  [MAU] Thừa khoảng trắng " },
      { projectId: 3, subdivisionName: null },
      { projectId: 4, subdivisionName: "   " },
      { projectId: 5, subdivisionName: "[MAU] Ẩn\u200b" },
      { projectId: 6, subdivisionName: `[MAU] ${"dài ".repeat(40)}` },
      { projectId: null, subdivisionName: "[MAU] Không mã" },
      { projectId: 8, subdivisionName: "[MAU] Đủ", city: " [MAU] Phường 1 ", buildingCount: 0 },
    ]);
    const got = await read(v);
    expect(got.projects).toEqual([
      { id: 1, name: "[MAU] Chỉ có tên" },
      { id: 2, name: "[MAU] Thừa khoảng trắng" },
      { id: 8, name: "[MAU] Đủ", ward: "[MAU] Phường 1" },
    ]);
    expect(got.skipped).toBe(5);
    // Still in VNRE's list, so none of them counts as gone.
    expect(got.unusable).toEqual([3, 4, 5, 6]);
  });

  it.each([
    ["no data", {}],
    ["data is not a list", { data: {} }],
    ["an id that is a text", { data: [{ projectId: "7", subdivisionName: "[MAU] A" }] }],
    ["a name that is a number", { data: [{ projectId: 7, subdivisionName: 7 }] }],
    ["a ward that is a list", { data: [{ projectId: 7, subdivisionName: "[MAU] A", city: [] }] }],
    [
      "a count below zero",
      { data: [{ projectId: 7, subdivisionName: "[MAU] A", buildingCount: -1 }] },
    ],
    ["a row that is no object", { data: [null] }],
  ])("refuses a page of the wrong shape: %s", (_, page) => {
    expect(() => readVnrePage(page, projectName)).toThrow();
  });

  it("does not follow a redirect with the key", async () => {
    const other = await vnre(fakeProjects(3));
    const v = await vnre(fakeProjects(3));
    v.fail("redirect", other.url);
    await expect(read(v)).rejects.toThrow("VNRE trả lỗi (302)");
    expect(other.requests()).toBe(0);
  });

  it("stops at a server that gives the same page again", async () => {
    const v = await vnre(fakeProjects(150));
    v.fail("stuck");
    await expect(read(v)).rejects.toThrow("trang cũ");
    expect(v.calls()).toBe(2);
  });

  it("gives up on a list that never ends, and on a page too large to be one", async () => {
    const v = await vnre([]);
    v.fail("endless");
    await expect(read(v)).rejects.toThrow("dài quá 100 trang");
    expect(v.calls()).toBe(100);
    v.fail("huge");
    await expect(read(v)).rejects.toThrow("quá lớn ở trang 1");
  });

  it("a count no project can have is no count, and never stops the load", () => {
    const row = { projectId: 7, subdivisionName: "[MAU] A", buildingCount: 3_000_000_000 };
    expect(readVnrePage({ data: [row] }, projectName).projects).toEqual([
      { id: 7, name: "[MAU] A" },
    ]);
  });

  it.each(["\u115F", "\u1160", "\u2800", "\u3164", "\uFFA0"])(
    "a name with a letter nobody sees (%j) is not loaded",
    (blank) => {
      const row = { projectId: 7, subdivisionName: `[MAU] A${blank}B` };
      expect(readVnrePage({ data: [row] }, projectName)).toMatchObject({
        projects: [],
        unusable: [7],
      });
    },
  );

  it("joins a project of our files only when both sides have one project of that name", () => {
    const ours = [
      { slug: "mot", name: "[MAU] Sông Xanh" },
      { slug: "hai", name: "[MAU] Đồi Gió" },
      { slug: "ba", name: "[MAU] Hồ Tây" },
      { slug: "bon-a", name: "[MAU] Trùng Nhà" },
      { slug: "bon-b", name: "[MAU] TRÙNG NHÀ" },
      { slug: "nam", name: "[MAU] Riêng Mình" },
    ];
    const theirs: VnreProject[] = [
      { id: 1, name: "[MAU] Sông Xanh" },
      { id: 2, name: "[MAU]  doi gio" },
      { id: 3, name: "[MAU] Hồ Tây" },
      { id: 4, name: "[MAU] HO TAY" },
      { id: 5, name: "[MAU] Trùng nhà" },
      { id: 6, name: "[MAU] Chỉ VNRE" },
    ];
    const plan = planJoin(ours, theirs, projectNameKey);
    expect(
      plan.join.map((j) => j.id),
      "joined an ambiguous name",
    ).toEqual([1, 2]);
    expect(plan.join).toEqual([
      { slug: "mot", id: 1 },
      { slug: "hai", id: 2 },
    ]);
    expect(plan.make.map((p) => p.id)).toEqual([3, 4, 5, 6]);
  });

  it("a file of ours may not make a second project of a name VNRE has, unless it was there first", () => {
    const ofVnre = [
      { slug: "vnre-1", names: ["[MAU] Sông Xanh"] },
      { slug: "vnre-3", names: ["[MAU] Hồ Tây"] },
      { slug: "vnre-2", names: ["[MAU] Hồ Tây"] },
      // Joined to a file of ours: known by VNRE's name and by the file's.
      { slug: "mau-doi", names: ["[MAU] Đồi Mới", "[MAU] Đồi"] },
    ];
    const files = [
      { slug: "a", name: "[MAU]  SONG xanh" },
      { slug: "b", name: "[MAU] Hồ Tây" },
      { slug: "c", name: "[MAU] Đồi" },
      { slug: "d", name: "[MAU] Sông Xanh 2" },
      { slug: "co-truoc", name: "[MAU] Hồ Tây" },
      { slug: "vnre-1", name: "[MAU] Sông Xanh" },
    ];
    const known = new Set(["co-truoc", "vnre-1", "mau-doi"]);
    expect(
      repeatedNames(files, known, ofVnre, projectNameKey).map((r) => [r.slug, r.use]),
      "2 catalog projects for one name",
    ).toEqual([
      ["a", ["vnre-1"]],
      ["b", ["vnre-2", "vnre-3"]],
      ["c", ["mau-doi"]],
    ]);
  });

  it("the list may lose a tenth of its projects, not more", () => {
    expect(tooManyGone(100, 10)).toBe(false);
    expect(tooManyGone(100, 11)).toBe(true);
    expect(tooManyGone(0, 0)).toBe(false);
    expect(tooManyGone(9, 1)).toBe(true);
  });

  it.each([
    "http://vnre.io",
    "https://vnre.io.example.test",
    "https://api.vnre.io",
    "https://ai:mat-khau@vnre.io",
    "http://127.0.0.1.example.test",
    "http://localhost.example.test:80",
    "http://192.168.1.4:8080",
    "ftp://127.0.0.1",
    "khong-phai-dia-chi",
  ])("never talks to %s", (address) => {
    expect(() => vnreAddress(address)).toThrow();
  });
});

describe("tell two projects apart", () => {
  const W1 = "[MAU] Phường 1";
  const W2 = "[MAU] Phường 2";
  const A = "[MAU] Chủ A";
  const B = "[MAU] Chủ B";
  type Details = Omit<CatalogProject, "subdivisionKey" | "name">;
  const CASES: [what: string, projects: Details[], hints: (string | undefined)[]][] = [
    [
      "one of its name, with a ward",
      [{ ward: W1, builderName: A, buildingCount: 3, sourceId: "1" }],
      [W1],
    ],
    [
      "one of its name, no ward",
      [{ builderName: A, buildingCount: 3, sourceId: "1" }],
      [undefined],
    ],
    [
      "two wards",
      [
        { ward: W1, builderName: A, sourceId: "1" },
        { ward: W2, builderName: A, sourceId: "2" },
      ],
      [W1, W2],
    ],
    [
      "one ward, two builders",
      [
        { ward: W1, builderName: A, buildingCount: 3, sourceId: "1" },
        { ward: W1, builderName: B, buildingCount: 3, sourceId: "2" },
      ],
      [`${W1} · ${A}`, `${W1} · ${B}`],
    ],
    [
      "only the number of towers differs",
      [
        { ward: W1, builderName: A, buildingCount: 3, sourceId: "1" },
        { ward: W1, builderName: A, buildingCount: 0, sourceId: "2" },
      ],
      [`${W1} · ${A} · 3 toà`, `${W1} · ${A}`],
    ],
    ["one side has nothing", [{ ward: W1, sourceId: "1" }, { sourceId: "2" }], [W1, undefined]],
    [
      "alike in everything",
      [
        { ward: W1, builderName: A, buildingCount: 3, sourceId: "1" },
        { ward: W1, builderName: A, buildingCount: 3, sourceId: "2" },
      ],
      [`${W1} · ${A} · 3 toà · mã VNRE 1`, `${W1} · ${A} · 3 toà · mã VNRE 2`],
    ],
    [
      "three of one name: each says only what it needs",
      [
        { ward: W1, builderName: A, sourceId: "1" },
        { ward: W1, builderName: B, sourceId: "2" },
        { ward: W2, builderName: A, sourceId: "3" },
      ],
      [`${W1} · ${A}`, `${W1} · ${B}`, W2],
    ],
  ];
  it.each(CASES)("%s", (_, details, hints) => {
    const all: CatalogProject[] = [
      ...details.map((d, i) => ({ subdivisionKey: `mau-${i}`, name: "[MAU] Song Sinh", ...d })),
      { subdivisionKey: "mau-khac", name: "[MAU] Khác" },
    ];
    const got = projectHints(all);
    const rows = details.map((__, i) => got.get(`mau-${i}`));
    expect(new Set(rows).size, `two rows read the same: ${rows.join(" | ")}`).toBe(rows.length);
    expect(rows).toEqual(hints);
    expect(got.get("mau-khac")).toBeUndefined();
  });
  it("covers the eight cases, and two of our own files' projects fall back to their keys", () => {
    expect(CASES.length).toBe(8);
    const own = ["a", "b"].map((k) => ({ subdivisionKey: `sinh-${k}`, name: "[MAU] Song Sinh" }));
    expect([...projectHints(own)]).toEqual([
      ["sinh-a", "sinh-a"],
      ["sinh-b", "sinh-b"],
    ]);
  });
});

describe("tell two projects apart where there is little room", () => {
  const NAME = "[MAU] Hồ Đôi";
  const [ward, other] = ["[MAU] Phường Hồ", "[MAU] Phường Núi"];
  const p = (subdivisionKey: string, rest: Partial<CatalogProject> = {}): CatalogProject => ({
    subdivisionKey,
    name: NAME,
    ...rest,
  });
  const tells = (...all: CatalogProject[]) =>
    all.map((x) => projectTells(all).get(x.subdivisionKey));

  it("drops only what every project of the name shares", () => {
    const one = { ward, builderName: "[MAU] Chủ Một" };
    const two = { ward, builderName: "[MAU] Chủ Hai" };
    expect(tells(p("a", one), p("b", two)), "the shared ward took the room").toEqual([
      "[MAU] Chủ Một",
      "[MAU] Chủ Hai",
    ]);
    expect(tells(p("a", one), p("b", two), p("c", { ward: other }))).toEqual([
      `${ward} · [MAU] Chủ Một`,
      `${ward} · [MAU] Chủ Hai`,
      other,
    ]);
  });

  it("keeps the ward of a project alone in its name, and all of it when one would be left with nothing", () => {
    expect(tells(p("a", { ward }))).toEqual([ward]);
    expect(tells(p("a", { ward }), p("b", { ward, builderName: "[MAU] Chủ" }))).toEqual([
      ward,
      `${ward} · [MAU] Chủ`,
    ]);
  });
});

describe("AC-10 · the guess reads two names of one project", () => {
  const OWN = "00000000-0000-4000-8000-00000000000a";
  const SONG = "[MAU] Sông Xanh";
  const LAND = "[MAU] Khu Đất Mẫu";
  const linked = (areas: ContextNames["areas"] = []): ContextNames => ({
    projects: [
      { source: "catalog", subdivisionKey: "mau-song", name: SONG },
      {
        source: "company",
        pendingSubdivisionId: OWN,
        name: LAND,
        linkedTo: { subdivisionKey: "mau-song", name: SONG },
      },
    ],
    links: [{ pendingSubdivisionId: OWN, subdivisionKey: "mau-song" }],
    complexes: [{ subdivisionKey: "mau-song", name: "[MAU] Khu Bến" }],
    areas,
  });
  const guess = (fileName: string, names: ContextNames, sheet = "Sheet1") =>
    guessContexts({
      origin: { fileName, sheets: [{ name: sheet, from: 0, to: 1, titleRows: [] }] },
      columns: [],
      rows: [["A1-01"]],
      unitProjects: [],
      codeRows: 1,
      names,
    });
  const project = (lines: ReturnType<typeof guess>) => lines.find((l) => l.field === "project")!;

  it("the old name in a file name is the catalog project by name, and the company's own underneath", () => {
    const line = project(guess(`${LAND}.xlsx`, linked()));
    expect(line).toMatchObject({ mark: "fixed", source: "file-name" });
    expect(line.contexts[0]!.project).toEqual({
      choice: { pendingSubdivisionId: OWN },
      name: SONG,
    });
  });

  it("a file that writes both names names one project", () => {
    const line = project(guess(`${LAND} (${SONG}).xlsx`, linked()));
    expect(line.mark, "one project was asked as two places").toBe("fixed");
    expect(line.also).toBeUndefined();
    expect(project(guess(`${LAND}.xlsx`, linked(), SONG)).mark).toBe("fixed");
  });

  it("the phân khu of the catalog project is offered and read under the old name too", () => {
    const lines = guess(`${LAND} [MAU] Khu Bến.xlsx`, linked());
    expect(lines.find((l) => l.field === "complex")).toMatchObject({
      contexts: [{ complexName: "[MAU] Khu Bến" }],
      options: ["[MAU] Khu Bến"],
    });
  });

  it("without the link the two names are two projects", () => {
    const { links: _none, ...apart } = linked();
    expect(project(guess(`${LAND} (${SONG}).xlsx`, apart))).toMatchObject({
      mark: "ask",
      why: "two-places",
    });
  });
});

// The inventory read carries the project's key since this row; do-dau-ra-trang-khach.test.ts tries it with every other
// field. Here by name: the real way to the customer never reads it, and a way that lets it out is named.
describe("AC-8 · the customer never sees it: the project's key", () => {
  const KEY = "UnitRead.projectKey";
  const measured = async (edits: readonly Edit[]) => {
    const doors = await brokenDoors(edits);
    const on = bases(ONTOLOGY);
    return [
      ...[DATA_LAYERS, COPY_LAYERS].flatMap((l) => leaks(doors, ONTOLOGY, l, on, ALONE).found),
      ...overReads(doors, ONTOLOGY, on),
    ].filter((line) => line.includes("projectKey"));
  };

  it("is tried, and reaches no text and no data of the customer", async () => {
    expect(leaks(await brokenDoors([]), ONTOLOGY, DATA_LAYERS).compared).toContain(KEY);
    expect(await measured([])).toEqual([]);
  });

  // Two doors stand in the way: the page hands on five values of the catalog unit, and the copy writes the listed fields.
  const HANDED_ON: Edit = [
    "catalog-attributes.ts",
    "propertySubType: u.propertySubType ?? null,",
    "propertySubType: u.propertySubType ?? null, projectKey: u.projectKey,",
  ];
  const LINE = "copyText: publicUnitText(publicUnit(l, catalog[l.id]), words),";
  const WRITTEN: Edit = [
    "customer-copy.ts",
    LINE,
    `${LINE.slice(0, -1)} + ((catalog[l.id] as { projectKey?: string } | undefined)?.projectKey ?? ""),`,
  ];
  it("red when both doors let it out, at every copy", async () => {
    const said = await measured([HANDED_ON, WRITTEN]);
    for (const layer of COPY_LAYERS)
      expect(said).toContain(`internal field reached the customer: ${layer} ${KEY}`);
  });

  it("red when the page only hands it on: it is read more often than allowed", async () => {
    const said = await measured([HANDED_ON]);
    expect(said.join("\n")).toContain("internal field read on the way to the customer: ");
  });
});

// Undoing an import finds its units by the project it said (row NT-D). A link moves them to the catalog's project and its
// taking back moves them home, so the unit may stand in either one by the time of the undo.
describe("AC-7 · an undone change of the project keeps how the unit got there", () => {
  const OWN = "00000000-0000-4000-8000-00000000000a";
  const change = { field: "record", project: { subdivisionKey: "mau-ho" } } as const;
  const undone = (waiting: Parameters<typeof unitBefore>[0]) =>
    undoRecord({} as Parameters<typeof undoRecord>[0], change, unitBefore(waiting));
  const song = { project: { subdivisionKey: "mau-song" } };

  it("a unit that came through a link goes back through it", () => {
    expect(
      undone({ ...song, via: OWN }),
      "the unit would stay when the link is taken back",
    ).toEqual({ field: "record", project: { pendingSubdivisionId: OWN } });
    expect(undone({ ...song, via: OWN, projectSource: "File" })).toEqual({
      field: "record",
      project: { pendingSubdivisionId: OWN },
      projectSaid: { source: "File" },
    });
  });

  it("a unit that never came through one gets none", () => {
    expect(undone(song)).toEqual({ field: "record", ...song });
  });
});

describe("AC-10 · an import knows a unit of the linked project by its key", () => {
  const SONG = "[MAU] Sông Xanh";
  const own = {
    choice: { pendingSubdivisionId: "00000000-0000-4000-8000-00000000000a" },
    name: "[MAU] Khu Đất Mẫu",
  };
  const inCatalog = (subdivisionKey: string, name = SONG) => ({ choice: { subdivisionKey }, name });

  it("the link was taken back after the file was opened: its units are not asked about again", () => {
    const pinned = leadingTo({ ...own, name: SONG }, "mau-song");
    const now = { ...pinned, name: own.name };
    expect(otherProject(inCatalog("mau-song"), now), "a row was dropped in silence").toBe(false);
    expect(otherProject(now, inCatalog("mau-song"))).toBe(false);
  });

  it("another catalog project of the linked one's name is another project", () => {
    const linked = leadingTo({ ...own, name: SONG }, "mau-song");
    expect(otherProject(inCatalog("mau-song-hai"), linked), "a unit of another project").toBe(true);
  });

  it("a project that leads nowhere is still told by its name", () => {
    expect(leadingTo(own, undefined)).toEqual(own);
    expect(otherProject(inCatalog("mau-song", own.name), own)).toBe(false);
    expect(otherProject(inCatalog("mau-song"), own)).toBe(true);
  });

  it("once its link was taken back, a catalog project of its name is another project", () => {
    const back = { ...own, apart: true as const };
    const same = inCatalog("mau-song", own.name);
    const wrong = "a project whose link was taken back was read as the catalog's again";
    expect(otherProject(same, back), wrong).toBe(true);
    expect(otherProject(back, same), wrong).toBe(true);
    const joined = {
      ...leadingTo({ ...own, choice: { pendingSubdivisionId: "b" } }, "mau-song"),
      name: own.name,
    };
    expect(otherProject(joined, back), wrong).toBe(true);
    // Positive controls: itself, and the same name typed for this file, which the save reads as the company's own.
    expect(otherProject(back, own)).toBe(false);
    expect(otherProject(back, { choice: { newSubdivisionName: own.name }, name: own.name })).toBe(
      false,
    );
  });

  it("linked while the file was being written: it leads where it led and where it leads now", () => {
    const both = leadingTo(leadingTo(own, "mau-mot"), "mau-hai");
    for (const key of ["mau-mot", "mau-hai"])
      expect(otherProject(inCatalog(key), both), key).toBe(false);
    expect(leadingTo(both, "mau-hai")).toEqual(both);
  });
});

/** A database that knows one project of the company; `asked` is every statement in order. */
function fakeDatabase(catalog: readonly { slug: string; name: string }[], units = 0) {
  const OWN_ID = "00000000-0000-4000-8000-00000000000a";
  const asked: string[] = [];
  const waiting = Array.from({ length: units }, (_, i) => ({
    id: String(i),
    raw_code: `M-${i}`,
    subdivision_key: null,
  }));
  const answer = (sql: string): unknown[] => {
    if (/pg_try_advisory_xact_lock/.test(sql)) return [{ held: true, company: "a" }];
    if (/from catalog_nodes/.test(sql)) return catalog.map((p) => ({ ...p, key: p.slug }));
    if (/from company_pending_subdivisions/.test(sql))
      return [
        {
          id: OWN_ID,
          name: "[MAU] Song Sinh",
          name_key: projectNameKey("[MAU] Song Sinh"),
          subdivision_key: null,
          unlinked: false,
        },
      ];
    if (/company_pending_units/.test(sql)) return waiting;
    return [];
  };
  const client = {
    query: async (sql: string) => {
      asked.push(sql);
      const rows = answer(sql);
      return { rows, rowCount: rows.length };
    },
  };
  return { client: client as never, asked, OWN_ID };
}

describe("AC-6 · the company's own project beside two of its name", () => {
  it("chosen by its own id it is itself, never a refusal", async () => {
    const twins = ["a", "b"].map((k) => ({ slug: `sinh-${k}`, name: "[MAU] Song Sinh" }));
    const { client, OWN_ID } = fakeDatabase(twins);
    expect(
      await resolveProject(client, { pendingSubdivisionId: OWN_ID }),
      "the project the field offered was refused",
    ).toEqual({ pendingSubdivisionId: OWN_ID });
    expect(await resolveProject(client, { newSubdivisionName: "[MAU] Song Sinh" })).toMatchObject({
      problem: "project-ambiguous",
    });
  });
});

describe("AC-5 · a link looks codes up before it holds the company's units", () => {
  it("asks as much while others wait for 40 units as for 4", async () => {
    const held = async (units: number) => {
      const { client, asked, OWN_ID } = fakeDatabase([{ slug: "mau-song", name: "A" }], units);
      const run = <T>(fn: (c: never) => Promise<T>) => fn(client);
      expect(await linkProject(run as never, OWN_ID, "mau-song")).toMatchObject({ moved: units });
      const lock = asked.findIndex((sql) => /pg_try_advisory_xact_lock/.test(sql));
      expect(lock).toBeGreaterThan(-1);
      return { before: lock, under: asked.length - lock };
    };
    const [few, many] = [await held(4), await held(40)];
    expect(many.under, "every unit is looked up while others wait").toBe(few.under);
    expect(many.before, "the codes were not looked up at all").toBeGreaterThan(few.before);
  });
});

describe("AC-10 · an undo after the link: the projects a unit may stand in", () => {
  const OWN = "00000000-0000-4000-8000-00000000000a";
  const said = (run: string, at: number, project: { subdivisionKey: string; via: string }) => ({
    run,
    undone: false,
    units: ["u1"],
    said: {
      place: { project, projectSource: "File" as const },
      key: project.subdivisionKey,
      gave: at === 1,
      at,
    },
  });
  it("a file that said the linked project looks for its units in the company's one too", () => {
    const linked = { subdivisionKey: "mau-song", via: OWN };
    const [alone] = placesAfter("a", [said("a", 1, linked)]);
    expect(alone!.keys, "a unit back in the company's project was missed").toEqual([
      "mau-song",
      OWN,
    ]);
    expect(alone!.place).toBeNull();
    const [held] = placesAfter("a", [said("a", 1, linked), said("b", 2, linked)]);
    expect(held!.place, "the other file's word was lost").toEqual({
      project: linked,
      projectSource: "File",
    });
  });
});
