// decision:screen-actions
// Row 9e (bo-nut-theo-quyen), AC-9: the role × screen × button table is generated from the permission table
// (tools/coverage_matrix/buttons.py → design/role-screen-buttons.md), and drift turns `make check` red.
//   bang-sinh-khop-quyen — every screen × role lists exactly the actions allowedScope gives, with their scope.
//   doi-o-doi-bang — on a copy of the table giving TeamLead listMembers, members × TeamLead changes.
//   tep-sinh-lech-do — a hand-edited generated file makes `--check` fail with «lệch bảng quyền: <màn>».
import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { afterAll, describe, expect, it } from "vitest";

import type { Role } from "../src/generated/ontology";
import { allowedScope, type ActionName } from "../src/modules/identity/permissions";
import { ghiCho, type NutDo } from "./e2e/nut-cho-luat";
import { tempDir } from "./support/temp-dir";

const ROOT = join(import.meta.dirname, "..");
const TOOL = join(ROOT, "tools/coverage_matrix/buttons.py");

interface Table {
  roles: Role[];
  screens: {
    id: string;
    actions: string[];
    cells: Record<Role, { action: string; scope: string }[]>;
  }[];
}

function run(root: string, ...args: string[]) {
  const r = spawnSync("python3", [TOOL, "--root", root, ...args], { encoding: "utf8" });
  return { status: r.status, out: `${r.stdout}${r.stderr}` };
}

const table = (root: string): Table => JSON.parse(run(root, "--json").out) as Table;

const copies: string[] = [];
afterAll(() => {
  for (const dir of copies) rmSync(dir, { recursive: true, force: true });
});

/** A copy of what the tool reads: the ontology, the screen register, the pages and the generated file. */
function copy(): string {
  const dir = tempDir("vai-man-nut-");
  copies.push(dir);
  for (const part of [
    "ontology",
    "design/screens.yaml",
    "design/role-screen-buttons.md",
    "src/app",
  ])
    cpSync(join(ROOT, part), join(dir, part), { recursive: true });
  return dir;
}

describe("bang-sinh-khop-quyen", () => {
  it("every screen × role lists the actions allowedScope gives, with their scope", () => {
    const t = table(ROOT);
    expect(t.screens.map((s) => s.id)).toContain("members");
    let cells = 0;
    for (const s of t.screens) {
      for (const role of t.roles) {
        const want = s.actions
          .map((a) => ({ action: a, scope: allowedScope([role], a as ActionName) }))
          .filter((c) => c.scope !== null);
        expect(s.cells[role], `${s.id} × ${role}`).toEqual(want);
        cells += 1;
      }
    }
    expect(cells).toBe(t.screens.length * 4);
  });

  it("the members screen: only the company admin, with invite, change roles, lock, unlock and remove", () => {
    const members = table(ROOT).screens.find((s) => s.id === "members")!;
    expect(members.cells.CompanyAdmin.map((c) => c.action).sort()).toEqual(
      // Row 18a: lock and unlock sit on the rows, for the company admin alone. Row 18c: so does remove.
      [
        "changeMemberRoles",
        "inviteMember",
        "listMembers",
        "lockMember",
        "unlockMember",
        "removeMember",
      ].sort(),
    );
    for (const role of ["ListAgent", "BuyerAgent", "TeamLead"] as const)
      expect(members.cells[role], role).toEqual([]);
  });

  it("the generated file in the repository matches the table", () => {
    const r = run(ROOT, "--check");
    expect(r.out).toContain("khớp bảng quyền");
    expect(r.status).toBe(0);
  });
});

describe("doi-o-doi-bang", () => {
  it("a changed cell of the permission table changes the generated cell", () => {
    const dir = copy();
    const file = join(dir, "ontology/actions.yaml");
    const before = readFileSync(file, "utf8");
    const after = before.replace(
      /(- name: listMembers[\s\S]*?scope: \{ )CompanyAdmin: company \}/,
      "$1TeamLead: company, CompanyAdmin: company }",
    );
    expect(after, "bản phá không đổi được tệp").not.toBe(before);
    writeFileSync(file, after);
    const members = table(dir).screens.find((s) => s.id === "members")!;
    expect(members.cells.TeamLead).toEqual([{ action: "listMembers", scope: "company" }]);
    const r = run(dir, "--check");
    expect(r.status).not.toBe(0);
    expect(r.out).toContain("lệch bảng quyền: members");
  });
});

describe("tep-sinh-lech-do", () => {
  it("a hand-edited generated file fails the check, naming the screen", () => {
    const dir = copy();
    const file = join(dir, "design/role-screen-buttons.md");
    const before = readFileSync(file, "utf8");
    const after = before.replace("`inviteMember` (toàn sàn), ", "");
    expect(after, "bản phá không đổi được tệp").not.toBe(before);
    writeFileSync(file, after);
    const r = run(dir, "--check");
    expect(r.status).not.toBe(0);
    expect(r.out).toContain("lệch bảng quyền: members");
  });
});

// Row VP12 (may-giu-nut), AC-10: the «Chỗ» column, written from the button keeper's place files
// (design/role-screen-buttons.cho/, out of git), «chưa đo» without them; `--check` reads the table without it.
describe("Chỗ", () => {
  const PLACES = "design/role-screen-buttons.cho";
  /** The «Chỗ» cell of a role's row in a screen's section of the generated file. */
  const placeCell = (root: string, screen: string, role: string) => {
    const text = readFileSync(join(root, "design/role-screen-buttons.md"), "utf8");
    const section = text.split(`## ${screen} `)[1]?.split("\n## ")[0] ?? "";
    const row = section.split("\n").find((l) => l.startsWith(`| ${role} `)) ?? "";
    return (
      row
        .split(" | ")
        .at(-1)
        ?.replace(/\s*\|\s*$/, "")
        .trim() ?? ""
    );
  };
  const reading = (kho: string, cho: string, thao_tac: string): NutDo => ({
    man: "inventory",
    vai: "ListAgent",
    kho,
    trang_thai: "ho-so",
    khung: "ho-so",
    ten: "Sửa",
    chu: "Sửa",
    goi_y: null,
    cho,
    rong: 44,
    cao: 44,
    rong_cham: 44,
    cao_cham: 44,
    to: "vien",
    ba_cham: null,
    mo_hop: null,
    thao_tac,
  });

  it("without a place file every row reads «chưa đo»", () => {
    const dir = copy();
    rmSync(join(dir, PLACES), { recursive: true, force: true });
    expect(run(dir).status).toBe(0);
    expect(placeCell(dir, "inventory", "Đầu chủ")).toBe("chưa đo");
    expect(placeCell(dir, "members", "Quản trị sàn")).toBe("chưa đo");
  });

  it("a place file written by the keeper's writer gives the place, by width when the widths differ", () => {
    const dir = copy();
    const nuts = [
      reading("360", "dau-muc", "updateListing"),
      reading("414", "dau-muc", "updateListing"),
      reading("1024", "dau-ho-so", "updateListing"),
      reading("1440", "dau-ho-so", "updateListing"),
      ...["360", "414", "1024", "1440"].map((k) => reading(k, "dau-muc", "readCatalog")),
    ];
    mkdirSync(join(dir, PLACES), { recursive: true });
    writeFileSync(join(dir, PLACES, "thu.json"), ghiCho(nuts));
    expect(run(dir).status).toBe(0);
    const cell = placeCell(dir, "inventory", "Đầu chủ");
    expect(cell).toContain("`updateListing`: 360/414: Đầu mục; 1024/1440: Đầu hồ sơ");
    expect(cell).toContain("`readCatalog`: Đầu mục");
    expect(cell).toContain("`importListings`: chưa đo");
    // Only the «Chỗ» column differs from a table written without the file: the check stays green.
    rmSync(join(dir, PLACES), { recursive: true, force: true });
    const check = run(dir, "--check");
    expect(check.out).toContain("khớp bảng quyền");
    expect(check.status).toBe(0);
  });

  it("break: a place file naming an action the permission table does not have is said, and never turns the check red", () => {
    const dir = copy();
    mkdirSync(join(dir, PLACES), { recursive: true });
    writeFileSync(join(dir, PLACES, "thu.json"), ghiCho([reading("360", "dau-muc", "khongCo")]));
    expect(run(dir).status).toBe(0);
    const check = run(dir, "--check");
    expect(check.out).toContain("cho do: thao tac la khongCo");
    expect(check.out).toContain("xoá thư mục hoặc chạy lại làn đo");
    // The files are out of git, left by earlier runs: AC-10 keeps the permission check green because of them.
    expect(check.out).toContain("khớp bảng quyền");
    expect(check.status).toBe(0);
  });
  it("break: an unreadable place file is said, and never turns the check red", () => {
    const dir = copy();
    mkdirSync(join(dir, PLACES), { recursive: true });
    writeFileSync(join(dir, PLACES, "hong.json"), "{");
    expect(run(dir).status).toBe(0);
    const check = run(dir, "--check");
    expect(check.out).toContain("cho do: tep hong hong.json");
    expect(check.status).toBe(0);
  });
});
