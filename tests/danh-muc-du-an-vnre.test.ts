// Row DT-11 (danh-muc-du-an-vnre), the parts without a database. Filters of rang/chay.sh are the describe names. The
// reader talks to a fake VNRE that really listens on this machine; every red side has its pinned message.
import { afterEach, describe, expect, it } from "vitest";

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
  type CatalogProject,
} from "@/modules/company-config/project-names";

import { readAll, vnreAddress } from "../db/scripts/nap-du-an-vnre";
import { fakeProjects, fakeVnre, type FakeProject, type FakeVnre } from "./fixtures/vnre/server";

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
