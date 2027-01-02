// Row 9b (kiem-vai-theo-man), AC-9 and AC-10 (E12, E13): the role × screen × button table covers every screen of the
// register and the App Shell frame, reads the module UI files a screen really imports, marks declared buttons the code
// does not have yet as «dự kiến», and `--check` turns red when the code has a button the register does not declare.
//   doc-giao-dien-mo-dun   — inventory's saved-view buttons come from src/modules/listings/ui; the rest are «dự kiến».
//   khong-gan-ca-mo-dun    — today names no listing action; an action in a listings UI file no screen imports counts
//                            for no screen; the same action reached three ways is caught for inventory.
//   giu-moi-man            — every screen of the register has a section, plus the frame.
//   bang-du-muc            — the generated file has 12 sections of 3 columns and 4 role rows (row 11 adds nhap-tep,
//                            row VP13 not-found).
//   nut-khong-co-trong-bang — a declared button outside the permission table is red.
import { spawnSync } from "node:child_process";
import { cpSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { afterAll, describe, expect, it } from "vitest";
import { tempDir } from "./support/temp-dir";

const ROOT = join(import.meta.dirname, "..");
const TOOL = join(ROOT, "tools/coverage_matrix/buttons.py");

interface Section {
  id: string;
  actions: string[];
  planned: string[];
  common: string[];
}

function run(root: string, ...args: string[]) {
  const r = spawnSync("python3", [TOOL, "--root", root, ...args], { encoding: "utf8" });
  return { status: r.status, out: `${r.stdout}${r.stderr}` };
}

const sections = (root: string): Section[] =>
  (JSON.parse(run(root, "--json").out) as { screens: Section[] }).screens;
const section = (root: string, id: string): Section => sections(root).find((s) => s.id === id)!;

const copies: string[] = [];
afterAll(() => {
  for (const dir of copies) rmSync(dir, { recursive: true, force: true });
});

/** A copy of everything the tool reads: the ontology, the register, the generated file and the sources. */
function copy(): string {
  const dir = tempDir("vai-man-nut-sinh-");
  copies.push(dir);
  for (const part of ["ontology", "design/screens.yaml", "design/role-screen-buttons.md", "src"])
    cpSync(join(ROOT, part), join(dir, part), { recursive: true });
  return dir;
}

function edit(dir: string, rel: string, change: (text: string) => string): void {
  const file = join(dir, rel);
  const before = readFileSync(file, "utf8");
  const after = change(before);
  expect(after, `bản phá không đổi được ${rel}`).not.toBe(before);
  writeFileSync(file, after);
}

const STRAY = '\nexport const strayButton = { action: "manageCompanyCodes" };\n';

describe("doc-giao-dien-mo-dun", () => {
  it("inventory: saved-view buttons, the cell edit (row 4), Nạp tệp (row 11), Thêm căn (VP10-4) and the photo buttons (row 15) found in the code, other listing buttons declared ahead", () => {
    const inv = section(ROOT, "inventory");
    // VP10-4 (Hỏi-2): the head's chooser draws «Thêm căn» (createListing) once the draft save slot is filled, so the
    // code has the button and it is no longer «dự kiến».
    // Row 13: the owner part draws «Ghi chủ nhà», «Hiện số» and «Gỡ khỏi căn», so the three owner actions are found
    // in the code and viewOwnerPhone is no longer «dự kiến». Row 15: the «Hình ảnh» part draws «Thêm ảnh»
    // (addListingPhoto) and each photo's «…» (updateListingPhoto, removeListingPhoto); seeing the internal tab
    // (viewInternalPhotos) is a view, not a button, so it stays declared ahead. Row 16 (gui-link): the selection
    // strip draws «Gửi cho khách» (createShareLink), so it is found in the code and no longer «dự kiến».
    expect(inv.actions.filter((a) => !inv.planned.includes(a)).sort()).toEqual([
      "addListingOwner",
      "addListingPhoto",
      "changeListAgent",
      "claimListing",
      "continueImport",
      "createListing",
      "createShareLink",
      "editView",
      // Row ZL-4: the owner part looks an owner up on Zalo and invites them.
      "findOwnerOnZalo",
      "importListings",
      "readCatalog",
      "removeListingOwner",
      "removeListingPhoto",
      // Row IA-3: the saved views' «…» (rename, remove) moved from the frame's second column to the «Góc nhìn» button.
      "removeView",
      "saveView",
      "sendFriendInvitation",
      "undoImport",
      // Row 18b (Hỏi-6): the owner part draws the Edit item of the owner's contact.
      "updateContact",
      "updateListing",
      "updateListingPhoto",
      "viewListings",
      "viewOwnerPhone",
    ]);
    expect(inv.planned).toEqual([
      "activateListing",
      "removeListing",
      "viewInternalPhotos",
      // Row ZL-8 (AC-9): the send drawer draws both; the tool does not read the form they are written in yet.
      "sendListings",
      "createContact",
    ]);
  });
});

describe("khong-gan-ca-mo-dun", () => {
  // Row 14 (hom-nay) fills Today: «Ghi cuộc gọi» saves through updateListing and «Gọi» reveals through viewOwnerPhone.
  // Row hom-nay-dung-khung-chung (0110): it opens the unit's own record beside the list, which brings the inventory's record buttons.
  it("today names exactly its eight actions and those of the unit record; the frame holds no saved-view menu, the inventory screen does", () => {
    const its = [
      // Row ZL-5: «Nhắn», and in its drawer the two buttons for an owner nobody can write to yet. Row ZL-6: under
      // the owner's reply there, what was understood and its record.
      "findOwnerOnZalo",
      "readOwnerReply",
      "recordOwnerCall",
      "recordOwnerReply",
      "sendFriendInvitation",
      "sendMessage",
      "updateListing",
      "viewOwnerPhone",
    ];
    const ofTheRecord = [
      "activateListing",
      "addListingOwner",
      "addListingPhoto",
      "changeListAgent",
      "claimListing",
      "readCatalog",
      "removeListingOwner",
      "removeListingPhoto",
      "updateContact",
      "updateListingPhoto",
      "viewListings",
    ];
    expect(section(ROOT, "today").actions.sort()).toEqual([...its, ...ofTheRecord].sort());
    // None that the inventory does not have: the record brings no right of its own.
    const inventory = section(ROOT, "inventory").actions;
    expect(ofTheRecord.filter((action) => !inventory.includes(action))).toEqual([]);
    // Row IA-3: the second column lists places only; the saved-view menu is on the inventory's «Góc nhìn» button.
    expect(section(ROOT, "khung").actions.sort()).toEqual([]);
  });

  it("the real tree passes --check", () => {
    const r = run(ROOT, "--check");
    expect(r.out).toContain("khớp bảng quyền");
    expect(r.status).toBe(0);
  });

  it("pha a: an undeclared action in the inventory page is red", () => {
    const dir = copy();
    edit(dir, "src/app/(app)/inventory/page.tsx", (t) => t + STRAY);
    const r = run(dir, "--check");
    expect(r.status).not.toBe(0);
    expect(r.out).toContain("inventory: ma co manageCompanyCodes chua khai");
  });

  it("pha b: an undeclared action in a listings UI file the page imports is red", () => {
    const dir = copy();
    edit(dir, "src/modules/listings/ui/inventory-grid.tsx", (t) => t + STRAY);
    const r = run(dir, "--check");
    expect(r.status).not.toBe(0);
    expect(r.out).toContain("inventory: ma co manageCompanyCodes chua khai");
  });

  it("pha c: the same action through an intermediate component is red", () => {
    const dir = copy();
    writeFileSync(
      join(dir, "src/components/candidate/stray-button.tsx"),
      'export function StrayButton() {\n  return { action: "manageCompanyCodes" };\n}\n',
    );
    edit(
      dir,
      "src/app/(app)/inventory/page.tsx",
      (t) =>
        `import { StrayButton } from "@/components/candidate/stray-button";\n${t}\nvoid StrayButton;\n`,
    );
    const r = run(dir, "--check");
    expect(r.status).not.toBe(0);
    expect(r.out).toContain("inventory: ma co manageCompanyCodes chua khai");
  });

  it("đối chứng: a listings UI file no screen imports counts for no screen", () => {
    const dir = copy();
    writeFileSync(join(dir, "src/modules/listings/ui/nobody-imports.tsx"), STRAY);
    const r = run(dir, "--check");
    expect(r.out).not.toContain("manageCompanyCodes");
    expect(r.status).toBe(0);
  });
});

describe("giu-moi-man", () => {
  it("every screen of the register has a section, plus the frame", () => {
    // The frame first, then the screens in the order of their ids: the register is one file per screen (design/screens).
    expect(sections(ROOT).map((s) => s.id)).toEqual([
      "khung",
      // Row 19a: the admin log and the permission table, places of the company's group (planned until its S3).
      "admin-log",
      // Row IA-1: the look of the app, the first place of the settings entry.
      "appearance",
      "company-layer",
      // Row ZL-1: the brokerage's Zalo connection, a place of the company's group.
      "company-zalo",
      "contacts",
      // Row 18a: the handover of a locked member's listings and contacts (planned until its S3 builds it).
      "handover",
      // Row ZL-2: the inbox of the brokerage's Zalo.
      "inbox",
      "inventory",
      "members",
      // Row IA-2: the person's companies and profile, in the person's group of the settings entry.
      "my-companies",
      "nhap-tep",
      "not-found",
      "profile",
      "proto",
      // Row 14b: the prototype of the call mode's «So giá» tab, a dev screen.
      "proto-can-cu-tra-gia",
      "proto-ghi-cuoc-goi",
      "proto-permitted-actions",
      "roles",
      "sent",
      "sign-in",
      "today",
    ]);
  });
});

describe("bang-du-muc", () => {
  // Row VP12 (AC-10) added the fourth column «Chỗ», written from the button keeper's readings.
  // Row 19a adds the sections of its two planned screens; row 14b the section of its prototype.
  it("the generated file: 22 sections, 4 columns, 4 role rows each", () => {
    const text = readFileSync(join(ROOT, "design/role-screen-buttons.md"), "utf8");
    const heads = text.split("\n").filter((l) => l.startsWith("## "));
    // Row 18a: + the handover screen. Row ZL-1: + the Zalo screen. Row ZL-2: + the inbox.
    expect(heads).toHaveLength(22);
    for (const block of text.split("\n## ").slice(1)) {
      const rows = block.split("\n").filter((l) => l.startsWith("| "));
      expect(rows[0], block.split("\n")[0]).toMatch(
        /^\| Vai +\| Nút theo quyền +\| Nút không theo quyền +\| Chỗ +\|$/,
      );
      expect(rows.length - 2, block.split("\n")[0]).toBe(4);
    }
    // createListing left «dự kiến» with the head's chooser (VP10-4); activateListing is still declared ahead.
    expect(text).toContain("`activateListing` (toàn sàn, dự kiến)");
    expect(text).toMatch(/\| Quản trị sàn \| chặn +\| Tìm \(⌘K\), Đổi sàn, Đăng xuất \|/);
  });

  it("pha: a hand-edited cell fails --check naming the screen", () => {
    const dir = copy();
    edit(dir, "design/role-screen-buttons.md", (t) =>
      t.replace(/(## inventory [\s\S]*?)\(toàn sàn, dự kiến\)/, "$1(toàn sàn)"),
    );
    const r = run(dir, "--check");
    expect(r.status).not.toBe(0);
    expect(r.out).toContain("lệch bảng quyền: inventory");
  });
});

describe("nut-khong-co-trong-bang", () => {
  it("pha: a declared button outside the permission table is red", () => {
    const dir = copy();
    edit(dir, "design/screens.yaml", (t) =>
      t.replace(/(- id: today\n[\s\S]*?\n +nut:)\n( +- )/, "$1\n$2khongCo\n$2"),
    );
    const r = run(dir, "--check");
    expect(r.status).not.toBe(0);
    expect(r.out).toContain("today: nut khongCo khong co trong bang quyen");
  });
});
