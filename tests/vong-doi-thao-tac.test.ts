// Row 1t (kiem-vong-doi-thao-tac): every thing a screen shows has add, view, edit and remove, or an approved reason.
// tools/coverage_matrix/lifecycle.py reads design/screens.yaml (`hien`), the code of each screen, the button table of
// row 9b, the `vong_doi` block of each entity, the permission table, the roadmap and the gate ledger lines. Each case
// below breaks one rule on a copy of what the tool reads and pins the line it must print; the copy has no .git.
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { tempDir } from "./support/temp-dir";

const ROOT = join(import.meta.dirname, "..");
const TOOL = join(ROOT, "tools/coverage_matrix/lifecycle.py");
const GATE = "kiem-vong-doi-thao-tac#d-20261115T042837Z-14";
const IMPORT_GATE = "nhap-excel#d-20261127T090211Z-68";

function run(root: string, ...args: string[]) {
  const r = spawnSync("python3", [TOOL, "--root", root, ...args], { encoding: "utf8" });
  return { status: r.status, out: `${r.stdout}${r.stderr}` };
}

interface Table {
  screens: Record<string, { hien: string[]; suy: Record<string, string>; mo: string[] }>;
  entities: Record<string, { man: string[]; vong_doi: Record<string, unknown> }>;
  errors: string[];
}
const table = (root: string): Table => JSON.parse(run(root, "--json").out) as Table;

/** Every temporary copy any case made, in order; the last case checks all of them are gone from disk. */
const made: string[] = [];
/** The copies of the group whose cases are running; null outside a cleaned group. */
let current: string[] | null = null;
/** Copies made outside a cleaned group: nothing removes them, so the last case names them. */
const orphans: string[] = [];

function release(list: string[]) {
  for (const dir of list) rmSync(dir, { recursive: true, force: true });
}

/**
 * The one cleanup every group of cases uses: copies made while the group runs are listed for it and removed after
 * its last case. A group that makes copies without calling this leaves them on disk, and the last case fails.
 */
function cleanedGroup() {
  const dirs: string[] = [];
  beforeAll(() => {
    current = dirs;
  });
  afterAll(() => {
    current = null;
    release(dirs);
  });
}

// Safety net only: runs after the last case has measured, so it never hides a leak from it.
afterAll(() => release(made));

const PARTS = [
  "ontology",
  "design/screens.yaml",
  "src/app",
  "src/modules",
  "src/components",
  "docs/plan/lo-trinh.json",
  "_acceptance/kiem-vong-doi-thao-tac/decisions.jsonl",
  "_acceptance/nhap-excel/decisions.jsonl",
  "_acceptance/them-can/decisions.jsonl",
  "_acceptance/gui-link/decisions.jsonl",
  // Row 19a: its scope gate holds the three never-cells of the admin log.
  "_acceptance/bang-quyen-va-nhat-ky/decisions.jsonl",
  // Row 16a: its scope gate holds the sent link that nothing turns off (Hỏi-2).
  "_acceptance/chep-cho-khach/decisions.jsonl",
  // Row 1x: row 19b's scope gate holds the fee version that is never edited nor removed.
  "_acceptance/lich-su-muc-thue-phi/decisions.jsonl",
  // Row 18b: row 9e's scope gate (Hỏi-6) holds the company admin who has no contact cell.
  "_acceptance/bo-nut-theo-quyen/decisions.jsonl",
  // Row 18a: its scope gate holds the handover no one removes (Hỏi-D).
  "_acceptance/khoa-nguoi-ban-giao/decisions.jsonl",
  // Row DT-3: its scope gate (Hỏi-5) holds the owner call no one changes nor removes.
  "_acceptance/hom-nay-nhac-coc-va-tam-ngung/decisions.jsonl",
  // Row DT-11: the owner's word on the project a company made, which nobody renames nor removes.
  "_acceptance/danh-muc-du-an-vnre/decisions.jsonl",
  // Row ZL-1: its scope gate holds the messaging channel that has no edit of its own.
  "_acceptance/noi-zalo-cua-san/decisions.jsonl",
  // Row ZL-2: the owner's answer of 24/12 holds the conversation and its entries that no one adds, edits or removes by hand.
  "_acceptance/hop-thu-doc-va-tra-loi/decisions.jsonl",
  // Row ZL-4: the owner's answer of 25/12 holds what is known of an owner on the chat app, seen only by who keeps the unit.
  "_acceptance/so-co-zalo-va-ket-ban/decisions.jsonl",
  // Row ZL-5: its approved scope holds the buyer agent, who has no Today and so nobody to ask from there.
  "_acceptance/nhan-chu-nha-tu-hom-nay/decisions.jsonl",
  // Row ZL-6: what a machine read of a reply, what was recorded from it, and the switch of the brokerage.
  "_acceptance/tra-loi-thanh-ket-qua-goi/decisions.jsonl",
  // Row ZL-7: the owner's answer of 30/12 holds the record of a photo put into a unit, which no one edits nor removes by hand.
  "_acceptance/the-can-va-anh-chu-gui/decisions.jsonl",
];

/** A copy of what the tool reads, without .git. */
function copy(): string {
  const dir = tempDir("vong-doi-");
  made.push(dir);
  (current ?? orphans).push(dir);
  for (const part of PARTS) {
    mkdirSync(dirname(join(dir, part)), { recursive: true });
    cpSync(join(ROOT, part), join(dir, part), { recursive: true });
  }
  return dir;
}

/**
 * Row 18b turned the last planned actions live, so the cases about a planned cell build one in the copy: removeListing
 * back to planned without doors, and the Listing remove cell waiting on its row as it did before row 18b.
 */
function plannedRemoveListing(dir: string) {
  breakFile(dir, "ontology/actions.yaml", (t) =>
    t.replace(
      /( {2}- name: removeListing\n(?: {4}.*\n)*?) {4}status: live\n((?: {4}.*\n)*?) {4}doors:\n(?: {6}.*\n)+/,
      "$1    status: planned\n$2",
    ),
  );
  breakFile(dir, ent("Listing"), (t) =>
    t.replace("go: { co: removeListing }", 'go: { co: removeListing, hang: "18b" }'),
  );
}

/** Applies one edit to a file of the copy; the edit must change the file. */
function breakFile(dir: string, file: string, edit: (text: string) => string) {
  const path = join(dir, file);
  const before = readFileSync(path, "utf8");
  const after = edit(before);
  expect(after, `the break did not change ${file}`).not.toBe(before);
  writeFileSync(path, after);
}

function expectRed(dir: string, line: string) {
  const r = run(dir, "--check");
  expect(r.out).toContain(line);
  expect(r.status).toBe(1);
}

const ent = (name: string) => `ontology/entities/${name}.yaml`;

describe("man-khai-hien", () => {
  cleanedGroup();
  it("every user screen and the App Shell list what they show; the real repository is green", () => {
    const r = run(ROOT, "--check");
    expect(r.out).toContain("vong-doi: du o");
    expect(r.status).toBe(0);
    expect(Object.keys(table(ROOT).screens).sort()).toEqual(
      [
        "contacts",
        "inventory",
        "khung",
        "members",
        "nhap-tep",
        "not-found",
        "sent",
        "sign-in",
        "today",
        "company-layer",
        // Row IA-1: the look of the app.
        "appearance",
        // Row IA-2: the person's profile and companies.
        "profile",
        "my-companies",
        // Row 19a: the permission table and the admin log (planned until its S3).
        "roles",
        "admin-log",
        // Row 18a: the handover of a locked member's listings and contacts (planned until its S3).
        "handover",
        // Row ZL-1: the brokerage's Zalo connection, a place of the company's group.
        "company-zalo",
        // Row ZL-2: the inbox of that Zalo (planned until its screen is built).
        "inbox",
      ].sort(),
    );
  });

  it("an untouched copy is green (control)", () => {
    expect(run(copy(), "--check").status).toBe(0);
  });

  it("a screen without hien is red", () => {
    const dir = copy();
    breakFile(dir, "design/screens.yaml", (t) =>
      t.replace(/^ *hien: \[ConversationEntry, Contact, .*\n/m, ""),
    );
    expectRed(dir, "sent: thieu khoa hien");
  });

  it("a name that is not an entity is red", () => {
    const dir = copy();
    breakFile(dir, "design/screens.yaml", (t) =>
      t.replace("hien: [Member]", "hien: [Member, Khach]"),
    );
    expectRed(dir, "members: hien Khach khong phai thuc the");
  });
});

describe("may-thay-man-hien", () => {
  cleanedGroup();
  it("what each screen shows, read from the code and the button table, is the table written beforehand", () => {
    const want: Record<string, string[]> = {
      khung: ["Listing", "Unit"],
      // Row 14 (hom-nay): Today lists units to call and reveals an owner's number.
      // Row ZL-5: it asks an owner from there, whom one may look up and invite in the same drawer.
      // Row ZL-6: under the owner's reply in that drawer, what a machine understood of it and what is recorded from it.
      // Row hom-nay-dung-khung-chung (0110): a call opens the unit's own record beside the list, with its photos and its owners.
      today: [
        "Contact",
        "Conversation",
        "ConversationEntry",
        "Listing",
        "ListingOwner",
        "ListingPhoto",
        "MessagingRelation",
        "OwnerCall",
        "OwnerReplyRecord",
        "OwnerReplySuggestion",
        "PendingUnit",
        "Unit",
      ],
      // Row 16 (gui-link): Inventory sends the picked units as a share link («Gửi cho khách»).
      // Row 18b (Hỏi-6): the owner part edits the owner's contact (updateContact).
      inventory: [
        "Contact",
        // Row ZL-4: an owner is looked up and invited on Zalo from their row.
        "Conversation",
        "ConversationEntry",
        "ImportRun",
        "Listing",
        "ListingOwner",
        "ListingPhoto",
        "MessagingRelation",
        // Row DT-6 (them-can-theo-vi-tri): a unit made from its place waits for the catalog, and the screen says so.
        "PendingUnit",
        "SavedView",
        "ShareLink",
        "Unit",
      ],
      // Row ZL-8: the messages that went to buyers and the units in them; the link is what its button makes.
      sent: ["Contact", "ConversationEntry", "Listing", "ShareLink", "Unit"],
      // Row 13a: the «Chủ nhà căn» column and the reveal for the agent who holds the unit (viewOwnerPhone).
      // Row ZL-4: the lookup and the invitation of an owner on Zalo.
      contacts: ["Contact", "Conversation", "ListingOwner", "MessagingRelation"],
      "company-layer": [
        "CompanyLabel",
        "CompanyValueAlias",
        "CustomField",
        "FeeItem",
        "ImportTemplate",
        "Listing",
        "PendingSubdivision",
        "PendingUnit",
        "Unit",
      ],
      "sign-in": [],
      members: ["Member"],
      "nhap-tep": ["ImportRun"],
      // Row VP13: the not-found page shows no record.
      "not-found": [],
      // Row IA-1: the look of the app shows no record.
      appearance: [],
      // Row IA-2: the profile and the companies read the session, no record of a company table.
      profile: [],
      "my-companies": [],
      // Row 19a: the entity of each screen's entry action (planned until its S3).
      roles: ["Member"],
      "admin-log": ["AdminEvent"],
      // Row 18a: the handover screen shows the handovers of the locked people.
      handover: ["MemberHandover"],
      // Row ZL-1: the brokerage's own channel, its connection and the scan of its code.
      // Row ZL-6: the switch that lets a machine read what owners reply.
      "company-zalo": ["MessagingChannel", "OwnerReplyReading"],
      // Row ZL-2. Row ZL-3: somebody unknown is saved as a contact from here, in the fields of one. Row ZL-4: the invitation of an
      // owner nobody spoke with. Row ZL-6: what a machine understood of a reply, what is recorded from it, and the unit nobody
      // keeps, to be taken from here.
      // Row ZL-7 (0106): the unit card a message to an owner carries, and the photos of the owner put into a unit.
      // Row ZL-6 (0024, 0110): «Sửa» opens the unit's own record beside the conversation, with its photos and its owners.
      inbox: [
        "Contact",
        "Conversation",
        "ConversationCard",
        "ConversationEntry",
        "ConversationPhoto",
        "Listing",
        "ListingOwner",
        "ListingPhoto",
        "MessagingRelation",
        "OwnerReplyRecord",
        "OwnerReplySuggestion",
        "PendingUnit",
        "Unit",
      ],
    };
    const screens = table(ROOT).screens;
    expect(Object.keys(screens).length).toBe(18);
    for (const [sid, names] of Object.entries(want))
      expect(Object.keys(screens[sid]!.suy).sort(), sid).toEqual(names);
  });

  it("an entity read from the fields but not listed is red", () => {
    const dir = copy();
    breakFile(dir, "design/screens.yaml", (t) =>
      t.replace("hien: [ConversationEntry, Contact, ", "hien: [ConversationEntry, "),
    );
    expectRed(dir, "sent: hien Contact ma chua khai (truong)");
  });

  it("an entity read from the button table but not listed is red", () => {
    const dir = copy();
    breakFile(dir, "design/screens.yaml", (t) => t.replace("hien: [Member]", "hien: []"));
    expectRed(dir, "members: hien Member ma chua khai (nut listMembers)");
  });

  it("a new file the page imports, showing a field of another entity, is red", () => {
    const dir = copy();
    writeFileSync(
      join(dir, "src/app/(app)/sent/extra-column.ts"),
      'export const EXTRA = "Member.name";\n',
    );
    breakFile(
      dir,
      "src/app/(app)/sent/page.tsx",
      (t) => `import { EXTRA } from "./extra-column";\nvoid EXTRA;\n${t}`,
    );
    expectRed(dir, "sent: hien Member ma chua khai (truong)");
  });
});

describe("du-bon-o", () => {
  cleanedGroup();
  it("an entity a screen shows without a vong_doi block is red", () => {
    const dir = copy();
    breakFile(
      dir,
      ent("ShareLink"),
      (t) => t.slice(0, t.indexOf("\n# Lifecycle of this entity")) + "\n",
    );
    expectRed(dir, "ShareLink: thieu vong_doi");
  });

  it("a missing cell is red", () => {
    const dir = copy();
    breakFile(dir, ent("Member"), (t) => t.replace("  sua: { co: changeMemberRoles }\n", ""));
    expectRed(dir, "Member: thieu o sua");
  });

  it("a cell in two forms is red", () => {
    const dir = copy();
    breakFile(dir, ent("SavedView"), (t) =>
      t.replace(
        "    co: listSavedViews\n",
        `    co: listSavedViews\n    khong: "x"\n    duyet: "${GATE}"\n`,
      ),
    );
    expectRed(dir, "SavedView.xem: o phai la co, hang hoac khong");
  });

  it("an empty own cell is red", () => {
    const dir = copy();
    breakFile(dir, ent("Contact"), (t) => t.replace("gop: { co: mergeContacts }", "gop: {}"));
    expectRed(dir, "Contact.gop: o phai la co, hang hoac khong");
  });

  it("a planned action with its row is green (control)", () => {
    const dir = copy();
    plannedRemoveListing(dir);
    expect(table(dir).errors).toEqual([]);
  });
});

describe("o-co-tro-nut-that", () => {
  cleanedGroup();
  it("removing the remove-listing action from the permission table is red (the row's own case)", () => {
    const dir = copy();
    breakFile(dir, "ontology/actions.yaml", (t) =>
      t.replace(/ {2}- name: removeListing\n[\s\S]*?\n\n/, ""),
    );
    breakFile(dir, "design/screens.yaml", (t) => t.replace("      - removeListing\n", ""));
    expectRed(dir, "Listing.go: thao tac removeListing khong co trong bang quyen");
  });

  it("an action of the wrong kind is red", () => {
    const dir = copy();
    breakFile(dir, ent("Member"), (t) =>
      t.replace("them: { co: inviteMember }", "them: { co: listMembers }"),
    );
    expectRed(dir, "Member.them: listMembers la query, o nay can create");
  });

  it("an action that is no button on a screen showing the entity is red", () => {
    const dir = copy();
    breakFile(dir, ent("SavedView"), (t) =>
      t.replace("go: { co: removeView }", "go: { co: removeContact }"),
    );
    expectRed(dir, "SavedView.go: removeContact khong la nut o man nao hien SavedView");
  });

  it("a planned action without its row is red", () => {
    const dir = copy();
    plannedRemoveListing(dir);
    breakFile(dir, ent("Listing"), (t) =>
      t.replace('go: { co: removeListing, hang: "18b" }', "go: { co: removeListing }"),
    );
    expectRed(dir, "Listing.go: removeListing con du kien, thieu hang");
  });

  it("a live action with a row is red", () => {
    const dir = copy();
    breakFile(dir, ent("Member"), (t) =>
      t.replace("them: { co: inviteMember }", 'them: { co: inviteMember, hang: "10" }'),
    );
    expectRed(dir, "Member.them: inviteMember dang chay, bo hang");
  });

  it("a role list on a cell other than a view cell is red, it would have no effect", () => {
    const dir = copy();
    breakFile(dir, ent("Member"), (t) =>
      t.replace(
        "them: { co: inviteMember }",
        'them:\n    co: inviteMember\n    chan:\n      TeamLead: { hang: "18a", ly_do: "x" }',
      ),
    );
    expectRed(dir, "Member.them: chan chi co hieu luc o o xem co thao tac");
  });

  it("a role list on a view cell without an action is red", () => {
    const dir = copy();
    breakFile(dir, ent("ShareLink"), (t) =>
      t.replace(
        / {2}xem:\n {4}co: listShareLinks\n(?: {4}.*\n)+?(?= {2}sua:)/,
        '  xem:\n    hang: "16"\n    ly_do: "x"\n    chan:\n      TeamLead: { hang: "16", ly_do: "x" }\n',
      ),
    );
    expectRed(dir, "ShareLink.xem: chan chi co hieu luc o o xem co thao tac");
  });

  it("a view cell pointing at a query that is no button stays green (control)", () => {
    expect(readFileSync(join(ROOT, ent("Member")), "utf8")).toContain("xem: { co: listMembers }");
    expect(run(ROOT, "--check").status).toBe(0);
  });
});

describe("qua-luu-ca-bang", () => {
  cleanedGroup();
  const FEE = ent("FeeItem");
  it("an own fee item added and retired inside the one save of the whole schedule is green, listed apart", () => {
    expect(run(ROOT, "--check").status).toBe(0);
    const r = run(ROOT, "--report");
    expect(r.out).toContain("- them: qua lưu cả bảng · setFeeSchedule — ");
    const group = r.out.split("## Qua lưu cả bảng\n")[1] ?? "";
    expect(group).toContain("- FeeItem.them: setFeeSchedule — ");
    expect(group).toContain("- FeeItem.go: setFeeSchedule — ");
  });

  it("break: an update action that is not the edit cell's action is red", () => {
    const dir = copy();
    breakFile(dir, FEE, (t) =>
      t.replace("  them:\n    co: setFeeSchedule\n", "  them:\n    co: editCompanyLayer\n"),
    );
    expectRed(dir, "FeeItem.them: qua_luu can editCompanyLayer la thao tac o sua (setFeeSchedule)");
  });

  it("break: a whole-table cell without a reason is red", () => {
    const dir = copy();
    breakFile(dir, FEE, (t) =>
      t.replace(/( {2}go:\n {4}co: setFeeSchedule\n {4}qua_luu: true\n) {4}ly_do: .*\n/, "$1"),
    );
    expectRed(dir, "FeeItem.go: qua_luu thieu ly_do");
  });

  it("break: a whole-table cell with no button on a screen showing the entity is red", () => {
    const dir = copy();
    breakFile(dir, "design/screens.yaml", (t) =>
      t.replace(", matchPendingUnits, setFeeSchedule]", ", matchPendingUnits]"),
    );
    breakFile(dir, "src/modules/company-config/ui/fee-part.tsx", (t) =>
      t
        .replaceAll(
          '<PermittedAction action="setFeeSchedule">',
          '<PermittedAction action="readFeeSchedule">',
        )
        // The fee's «…» names the action too (row NQ-C).
        .replaceAll('action: "setFeeSchedule"', 'action: "readFeeSchedule"'),
    );
    expectRed(dir, "FeeItem.them: setFeeSchedule khong la nut o man nao hien FeeItem");
  });

  it.each([
    [
      "xem",
      "  xem: { co: readFeeSchedule }\n",
      '  xem: { co: readFeeSchedule, qua_luu: true, ly_do: "x" }\n',
    ],
    [
      "sua",
      "  sua: { co: setFeeSchedule }\n",
      '  sua: { co: setFeeSchedule, qua_luu: true, ly_do: "x" }\n',
    ],
  ])("break: qua_luu on the %s cell is red", (cell, from, to) => {
    const dir = copy();
    breakFile(dir, FEE, (t) => t.replace(from, to));
    expectRed(dir, `FeeItem.${cell}: qua_luu chi dung o them va go`);
  });

  it("control: an ordinary co cell keeps its kind rule, qua_luu changes nothing for it", () => {
    const dir = copy();
    breakFile(dir, FEE, (t) => t.replace(/ {4}qua_luu: true\n/, ""));
    expectRed(dir, "FeeItem.them: setFeeSchedule la update, o nay can create");
  });
});

// Row 1x (vong-doi-them-do-he-thong): an add cell the system fills inside a save of another entity,
// `{luu_cua: <Entity>, ly_do}`. The other entity needs a save door: the action of its add or edit cell, live and a button
// on a screen that shows it (Hỏi-1). Every declared block is checked, also one no screen lists (Hỏi-2).
const FSV = ent("FeeScheduleVersion");
const FSV_REASON =
  "A save of the fee schedule that changes it adds one version; no one adds a version by hand.";
const FSV_SUA =
  '  sua:\n    khong: "A version applied is never edited; the next save adds a new one."\n' +
  '    duyet: "lich-su-muc-thue-phi#d-20261129T121623Z-48"\n';
const FSV_GO =
  '  go:\n    khong: "A version applied is never removed; it ends when the next one starts."\n' +
  '    duyet: "lich-su-muc-thue-phi#d-20261129T121623Z-48"\n';
const pointAt = (dir: string, target: string) =>
  breakFile(dir, FSV, (t) => t.replace("    luu_cua: FeeItem\n", `    luu_cua: ${target}\n`));

describe("luu-cua-thuc-the-khac", () => {
  cleanedGroup();
  it("a fee version is added inside the save of the fee schedule, checked though no screen lists it", () => {
    const r = run(ROOT, "--check");
    expect(r.out).toContain("vong-doi: du o");
    expect(r.status).toBe(0);
    const item = table(ROOT).entities.FeeScheduleVersion;
    expect(item?.man).toEqual([]);
    expect(item?.vong_doi).toEqual({
      them: { luu_cua: "FeeItem", ly_do: FSV_REASON },
      xem: { co: "readFeeSchedule" },
      sua: {
        khong: "A version applied is never edited; the next save adds a new one.",
        duyet: "lich-su-muc-thue-phi#d-20261129T121623Z-48",
      },
      go: {
        khong: "A version applied is never removed; it ends when the next one starts.",
        duyet: "lich-su-muc-thue-phi#d-20261129T121623Z-48",
      },
    });
  });

  it("the report lists the cell in a group of its own and says no screen lists the entity", () => {
    const out = run(ROOT, "--report").out;
    expect(out).toContain("## FeeScheduleVersion — màn: (không màn nào kê)");
    const group = out.split("## Thêm trong lần lưu của thực thể khác\n")[1] ?? "";
    expect(group).toContain(
      `- FeeScheduleVersion.them: lưu FeeItem qua setFeeSchedule — ${FSV_REASON}`,
    );
  });

  it("break: without its block the fee version leaves the table", () => {
    const dir = copy();
    breakFile(dir, FSV, (t) => t.replace(/^vong_doi:\n(?:[ ]+.*\n)*/m, ""));
    expect(readFileSync(join(dir, FSV), "utf8")).not.toContain("vong_doi:");
    expect(table(dir).entities.FeeScheduleVersion).toBeUndefined();
  });

  it("the model file no longer says the entity carries no block", () => {
    expect(readFileSync(join(ROOT, FSV), "utf8")).not.toContain("carries no vong_doi block");
  });
});

describe("luu-cua-tro-cua-luu", () => {
  cleanedGroup();
  const NO_DOOR = (target: string) =>
    `FeeScheduleVersion.them: luu_cua ${target} khong co cua luu tren man nao`;

  it("control: pointing at Member, whose edit is a live button on the Thành viên screen, is green", () => {
    const dir = copy();
    expect(run(dir, "--check").status).toBe(0);
    pointAt(dir, "Member");
    const r = run(dir, "--check");
    expect(r.out).toContain("vong-doi: du o");
    expect(r.status).toBe(0);
  });

  it("break (a): the pointed entity's add and edit cells wait on a row", () => {
    const dir = copy();
    pointAt(dir, "ListingOwner");
    expect(run(dir, "--check").status).toBe(0);
    // Row 18b turned the edit cell live (updateContact); the break puts both cells back on a row.
    breakFile(dir, ent("ListingOwner"), (t) =>
      t
        .replace("  them:\n    co: addListingOwner\n", '  them: { hang: "18b", ly_do: "x" }\n')
        .replace("  sua: { co: updateContact }", '  sua: { hang: "18b", ly_do: "x" }'),
    );
    expectRed(dir, NO_DOOR("ListingOwner"));
  });

  it("break (b1): the pointed entity has a model file but no lifecycle block", () => {
    const dir = copy();
    pointAt(dir, "ListingEvent");
    expectRed(dir, NO_DOOR("ListingEvent"));
  });

  it("break (b2): the button stays but no screen lists the pointed entity", () => {
    const dir = copy();
    breakFile(dir, "design/screens.yaml", (t) => t.replace("      - FeeItem\n", ""));
    expectRed(dir, NO_DOOR("FeeItem"));
  });

  it("break (c): the save action is no button on the screen that shows the pointed entity", () => {
    const dir = copy();
    // The button table also reads buttons from the code, so the part's two buttons go too (as qua-luu-ca-bang does).
    breakFile(dir, "design/screens.yaml", (t) =>
      t.replace(", matchPendingUnits, setFeeSchedule]", ", matchPendingUnits]"),
    );
    breakFile(dir, "src/modules/company-config/ui/fee-part.tsx", (t) =>
      t
        .replaceAll(
          '<PermittedAction action="setFeeSchedule">',
          '<PermittedAction action="readFeeSchedule">',
        )
        // The fee's «…» names the action too (row NQ-C).
        .replaceAll('action: "setFeeSchedule"', 'action: "readFeeSchedule"'),
    );
    expectRed(dir, NO_DOOR("FeeItem"));
  });

  it("break (e): the pointed entity is never added nor edited", () => {
    const dir = copy();
    pointAt(dir, "Member");
    breakFile(dir, ent("Member"), (t) =>
      t
        .replace("  them: { co: inviteMember }\n", `  them: { khong: "x", duyet: "${GATE}" }\n`)
        .replace("  sua: { co: changeMemberRoles }\n", `  sua: { khong: "x", duyet: "${GATE}" }\n`),
    );
    expectRed(dir, NO_DOOR("Member"));
  });

  it("break (d): the pointed name is no entity", () => {
    const dir = copy();
    pointAt(dir, "Khach");
    expectRed(dir, "FeeScheduleVersion.them: luu_cua Khach khong phai thuc the");
  });
});

describe("luu-cua-sai-dang", () => {
  cleanedGroup();
  it.each([
    ["xem", "  xem: { co: readFeeSchedule }\n"],
    ["sua", FSV_SUA],
    ["go", FSV_GO],
  ])("break: luu_cua on the %s cell is red", (cell, from) => {
    const dir = copy();
    breakFile(dir, FSV, (t) => t.replace(from, `  ${cell}: { luu_cua: FeeItem, ly_do: "x" }\n`));
    expectRed(dir, `FeeScheduleVersion.${cell}: luu_cua chi dung o them`);
  });

  it("break: luu_cua on Listing's own cell sua_ngoai_gia is red", () => {
    const dir = copy();
    breakFile(dir, ent("Listing"), (t) =>
      t.replace('      hang: "3g"\n', "      luu_cua: FeeItem\n"),
    );
    expectRed(dir, "Listing.sua_ngoai_gia: luu_cua chi dung o them");
  });

  it("break: luu_cua on a cell of its own is red", () => {
    const dir = copy();
    breakFile(dir, FSV, (t) => `${t}  rieng:\n    them_tay: { luu_cua: FeeItem, ly_do: "x" }\n`);
    expectRed(dir, "FeeScheduleVersion.them_tay: luu_cua chi dung o them");
  });

  it.each([
    ["co", "    co: setFeeSchedule\n"],
    ["hang", '    hang: "18b"\n'],
    ["khong", `    khong: "x"\n    duyet: "${GATE}"\n`],
    ["qua_luu", "    qua_luu: true\n"],
    ["chan", "    chan: {}\n"],
  ])("break: luu_cua with %s is red", (_key, extra) => {
    const dir = copy();
    breakFile(dir, FSV, (t) =>
      t.replace("    luu_cua: FeeItem\n", `    luu_cua: FeeItem\n${extra}`),
    );
    expectRed(dir, "FeeScheduleVersion.them: luu_cua can dang {luu_cua, ly_do}");
  });

  it.each([
    ["missing", ""],
    ["empty", '    ly_do: ""\n'],
  ])("break: a %s reason is red", (_how, line) => {
    const dir = copy();
    breakFile(dir, FSV, (t) => t.replace(`    ly_do: "${FSV_REASON}"\n`, line));
    expectRed(dir, "FeeScheduleVersion.them: luu_cua thieu ly_do");
  });

  it("break: pointing at itself is red", () => {
    const dir = copy();
    pointAt(dir, "FeeScheduleVersion");
    expectRed(dir, "FeeScheduleVersion.them: luu_cua khong tro chinh no");
  });
});

describe("khoi-khong-man-van-kiem", () => {
  cleanedGroup();
  it("control: the copy before any break is green", () => {
    expect(run(copy(), "--check").status).toBe(0);
  });

  it("break: a block no screen lists still needs its view cell", () => {
    const dir = copy();
    breakFile(dir, FSV, (t) => t.replace("  xem: { co: readFeeSchedule }\n", ""));
    expectRed(dir, "FeeScheduleVersion: thieu o xem");
  });

  it("break: a never cell of such a block still needs a gate line that exists", () => {
    const dir = copy();
    breakFile(dir, FSV, (t) =>
      t.replace(FSV_SUA, FSV_SUA.replace("d-20261129T121623Z-48", "d-khong-co")),
    );
    expectRed(
      dir,
      "FeeScheduleVersion.sua: duyet lich-su-muc-thue-phi#d-khong-co khong co trong so",
    );
  });

  it("break: an action cell of such a block has no button to point at", () => {
    const dir = copy();
    breakFile(dir, FSV, (t) => t.replace(FSV_GO, "  go: { co: setFeeSchedule }\n"));
    expectRed(
      dir,
      "FeeScheduleVersion.go: setFeeSchedule khong la nut o man nao hien FeeScheduleVersion",
    );
  });
});

describe("o-hang-va-khong-co-can-cu", () => {
  cleanedGroup();
  const share = (dir: string, from: string, to: string) =>
    breakFile(dir, ent("ShareLink"), (t) => t.replace(from, to));
  // Row 16a (chep-cho-khach, G-1112-48): ShareLink's «gỡ» cell no longer points at a row, so the two row cases read the
  // import template's «thêm» cell, which still does; the rule is the same for every cell.
  const template = (dir: string, from: string, to: string) =>
    breakFile(dir, ent("ImportTemplate"), (t) => t.replace(from, to));

  it("an unknown row is red", () => {
    const dir = copy();
    template(dir, 'them: { hang: "11"', 'them: { hang: "99z"');
    expectRed(dir, "ImportTemplate.them: hang 99z khong co trong lo trinh");
  });

  it("a row without a reason is red", () => {
    const dir = copy();
    template(
      dir,
      'them: { hang: "11", ly_do: "An import template is learned while importing a file." }',
      'them: { hang: "11" }',
    );
    expectRed(dir, "ImportTemplate.them: hang 11 thieu ly_do");
  });

  it("khong without a reason is red", () => {
    const dir = copy();
    share(dir, 'khong: "A sent link is not edited."', 'khong: ""');
    expectRed(dir, "ShareLink.sua: khong thieu ly do");
  });

  it("khong without duyet is red", () => {
    const dir = copy();
    share(dir, `    duyet: "${GATE}"\n  go`, "  go");
    expectRed(dir, "ShareLink.sua: khong thieu duyet");
  });

  it("duyet naming a line that does not exist is red", () => {
    const dir = copy();
    share(dir, `duyet: "${GATE}"\n  go`, 'duyet: "kiem-vong-doi-thao-tac#d-khong-co"\n  go');
    expectRed(dir, "ShareLink.sua: duyet kiem-vong-doi-thao-tac#d-khong-co khong co trong so");
  });

  it("duyet naming a machine line without decided_by is red", () => {
    const dir = copy();
    const ref = "kiem-vong-doi-thao-tac#d-20261115T030504Z-1";
    share(dir, `duyet: "${GATE}"\n  go`, `duyet: "${ref}"\n  go`);
    expectRed(dir, `ShareLink.sua: duyet ${ref} khong co decided_by`);
  });

  it("duyet naming a design line with decided_by is red, a gate line is needed", () => {
    const dir = copy();
    const ledger = join(dir, "_acceptance/kiem-vong-doi-thao-tac/decisions.jsonl");
    writeFileSync(
      ledger,
      `${readFileSync(ledger, "utf8")}{"id":"d-s1-gia","stage":"S1","decided_by":"[Tên]"}\n`,
    );
    share(dir, `duyet: "${GATE}"\n  go`, 'duyet: "kiem-vong-doi-thao-tac#d-s1-gia"\n  go');
    expectRed(dir, "ShareLink.sua: duyet kiem-vong-doi-thao-tac#d-s1-gia khong phai dong cong");
  });

  it("a broken line next to the named one keeps the check green (control)", () => {
    const dir = copy();
    const ledger = join(dir, "_acceptance/kiem-vong-doi-thao-tac/decisions.jsonl");
    writeFileSync(ledger, `not json\n${readFileSync(ledger, "utf8")}`);
    expect(run(dir, "--check").status).toBe(0);
  });
});

describe("chay-tren-ban-sao-nong", () => {
  cleanedGroup();
  it("runs on a copy without .git", () => {
    const dir = copy();
    expect(existsSync(join(dir, ".git"))).toBe(false);
    const r = run(dir, "--check");
    expect(r.out).toContain("vong-doi: du o");
    expect(r.status).toBe(0);
  });
});

/** Lines of the tool's source that start another process or read git. */
function outsideCalls(source: string): string[] {
  return source.includes("subprocess") || /\bgit /.test(source) || /\bos\.system\b/.test(source)
    ? ["lifecycle.py: goi tien trinh ngoai"]
    : [];
}

describe("khong-goi-git", () => {
  it("the tool starts no other process", () => {
    expect(outsideCalls(readFileSync(TOOL, "utf8"))).toEqual([]);
  });

  it("a source that imports subprocess is caught", () => {
    expect(outsideCalls(`import subprocess\n${readFileSync(TOOL, "utf8")}`)).toEqual([
      "lifecycle.py: goi tien trinh ngoai",
    ]);
  });
});

describe("bang-da-duyet", () => {
  const approved: Record<string, Record<string, unknown>> = {
    SavedView: { them: "saveView", xem: "listSavedViews", sua: "editView", go: "removeView" },
    Listing: {
      them: "createListing",
      xem: "viewListings",
      sua: "updateListing",
      // Row 18b built the remove cell: it now points at a live action.
      go: "removeListing",
      sua_ngoai_gia: "hang 3g",
      dua_len_ban: "activateListing",
      // Row 18a's scope gate (Hỏi-1) moved these two cells to row 18c, the same milestone.
      nhan: "claimListing",
      doi_nguoi_giu: "changeListAgent",
      // Row 3h (tin-rao-giu-gia-tri-rieng, design §2): the company edits its own values of the unit attributes.
      sua_thuoc_tinh_can: "updateListing",
    },
    // Row 13 built the three cells it was approved for: they now point at live actions.
    ListingOwner: {
      them: "addListingOwner",
      xem: "viewOwnerPhone",
      // Row 18b (Hỏi-6): the owner is edited through the contact, right from the listing record.
      sua: "updateContact",
      go: "removeListingOwner",
    },
    // Row 12 scope gate (them-can#d-20261129T141448Z-51, Hỏi-2): the catalog is never added to; pending units are.
    Unit: { them: "khong", xem: "readCatalog", sua: "khong", go: "khong" },
    // Row 16 (gui-link) built the two cells it was approved for: they now point at live actions.
    // Row 16a (Hỏi-2): a sent link stays as history; nothing turns it off.
    ShareLink: { them: "createShareLink", xem: "listShareLinks", sua: "khong", go: "khong" },
    // Row 13a built the five cells it was approved for: they now point at live actions.
    Contact: {
      them: "createContact",
      xem: "viewContacts",
      sua: "updateContact",
      go: "removeContact",
      gop: "mergeContacts",
      // Row 18b built the erase cell: it now points at a live action.
      xoa_du_lieu_ca_nhan: "eraseContactPersonalData",
    },
    CompanyLabel: {
      them: "addCompanyLayer",
      xem: "readCompanyLayer",
      sua: "editCompanyLayer",
      go: "retireCompanyLayer",
    },
    CustomField: {
      them: "addCompanyLayer",
      xem: "readCompanyLayer",
      sua: "editCompanyLayer",
      go: "retireCompanyLayer",
    },
    CompanyValueAlias: {
      them: "addCompanyLayer",
      xem: "readCompanyLayer",
      sua: "editCompanyLayer",
      go: "retireCompanyLayer",
    },
    ImportTemplate: {
      them: "hang 11",
      xem: "readCompanyLayer",
      sua: "editCompanyLayer",
      go: "retireCompanyLayer",
    },
    PendingUnit: {
      them: "addCompanyLayer",
      xem: "readCompanyLayer",
      sua: "editCompanyLayer",
      go: "retireCompanyLayer",
      khop: "matchPendingUnits",
      // Row NT-G: the owner approved the assign cell on 15/12 («Đồng ý cả bốn»).
      gan_du_an: "assignPendingUnitProject",
    },
    // Row DT-11 (danh-muc-du-an-vnre): saving a waiting unit makes the project; the two presses came with the scope gate of
    // 22/12. Renaming and removing stay out, as the owner signed at row DT-5.
    PendingSubdivision: {
      them: "luu_cua PendingUnit",
      xem: "readCompanyLayer",
      sua: "khong",
      go: "khong",
      noi: "linkPendingSubdivision",
      go_noi: "unlinkPendingSubdivision",
    },
    // Row 11 (nhap-excel): an import is started, seen, continued and undone on the Nạp tệp screen; the owner sees these
    // cells at row 11's evidence gate.
    ImportRun: {
      them: "importListings",
      xem: "viewImports",
      sua: "continueImport",
      go: "undoImport",
    },
    // Row 15 (anh-va-san-sang-ban): photos are added, seen, changed and removed on the unit record; the three photo
    // actions come from one, split by the supervisor on 05/12. The owner sees these four cells at row 15's evidence gate.
    ListingPhoto: {
      them: "addListingPhoto",
      xem: "viewListings",
      sua: "updateListingPhoto",
      go: "removeListingPhoto",
    },
    // Row 18a's scope gate (Hỏi-1): removing a person moved to row 18c; row 18a locks and unlocks instead, and its S3
    // puts both buttons on the members' rows (Hỏi-A, kept by the owner). Row 18c (go-thanh-vien, Gate 1 of 2026-12-17)
    // turns the removal cell live: removeMember.
    Member: {
      them: "inviteMember",
      xem: "listMembers",
      sua: "changeMemberRoles",
      go: "removeMember",
      khoa: "lockMember",
      mo_khoa: "unlockMember",
    },
    // Row 18a: a handover is added and undone on Cài đặt › Bàn giao (Hỏi-B, Hỏi-C), seen by listHandovers, and never
    // removed: an undo marks it and keeps it as history (Hỏi-D, the owner's word).
    MemberHandover: {
      them: "handOverMember",
      xem: "listHandovers",
      sua: "undoHandover",
      go: "khong",
    },
    // Row 19a: the admin log. Only database triggers write it; no one adds, changes or removes a line (Hỏi-5, the
    // owner at row 19a's scope gate). Its S3 turns viewAdminLog live, so the cell drops the row it waited on.
    AdminEvent: { them: "khong", xem: "viewAdminLog", sua: "khong", go: "khong" },
    // Row 19 (G N-1511-3): added and retired inside the one save of the whole fee schedule; the owner sees these four
    // cells at row 19's evidence gate.
    FeeItem: {
      them: "setFeeSchedule·qua_luu",
      xem: "readFeeSchedule",
      sua: "setFeeSchedule",
      go: "setFeeSchedule·qua_luu",
    },
    // Row 1x (Hỏi-1, Hỏi-2 at its scope gate of 12/12): a fee version is added inside the save of the fee schedule and,
    // as row 19b's scope gate signed, never edited nor removed. No screen lists it; its block is checked all the same.
    FeeScheduleVersion: {
      them: "luu_cua FeeItem",
      xem: "readFeeSchedule",
      sua: "khong",
      go: "khong",
    },
    // Row DT-3: Today records a call, so OwnerCall's lifecycle of 12/12 (ghi-cuoc-goi, said again at DT-3's scope gate, Hỏi-5: added by
    // recordOwnerCall, never changed nor removed) is written cell by cell; it is read with its listing.
    OwnerCall: { them: "recordOwnerCall", xem: "viewListings", sua: "khong", go: "khong" },
    // Row ZL-1 (its scope gate of 22/12, AC-1 to AC-6): the company admin connects, sees and disconnects the brokerage's
    // channel; scanning again, with the right to connect, is the only change of one, so there is no edit of its own.
    MessagingChannel: {
      them: "connectMessagingChannel",
      xem: "viewMessagingChannel",
      sua: "khong",
      go: "disconnectMessagingChannel",
    },
    // Row ZL-2 (its scope gate of 24/12): the list agent reads, answers, notes and closes; nobody adds or removes a
    // conversation by hand, and a message or note once written stays as it is.
    Conversation: {
      them: "khong",
      xem: "viewConversations",
      sua: "changeConversationStatus",
      go: "khong",
      tim_tren_zalo: "findOwnerOnZalo",
    },
    ConversationEntry: {
      them: "sendMessage",
      xem: "viewConversations",
      sua: "khong",
      go: "khong",
      ghi_chu: "addInternalNote",
    },
    // Row ZL-4 (the owner's answer of 25/12): it comes from a lookup or an invitation, and nobody writes it by hand.
    MessagingRelation: {
      them: "khong",
      xem: "viewConversations",
      sua: "khong",
      go: "khong",
      tim_tren_zalo: "findOwnerOnZalo",
      moi_ket_ban: "sendFriendInvitation",
    },
    // Row ZL-6 (its scope gate of 25/12, AC-4 and AC-7): opening the conversation has the reply read, pressing records it, and
    // the company admin turns reading on or off; what was offered or recorded is never changed nor removed.
    OwnerReplySuggestion: {
      them: "readOwnerReply",
      xem: "viewConversations",
      sua: "khong",
      go: "khong",
    },
    OwnerReplyRecord: {
      them: "recordOwnerReply",
      xem: "viewConversations",
      sua: "khong",
      go: "khong",
    },
    ConversationCard: {
      them: "attachUnitCard",
      xem: "viewConversations",
      sua: "khong",
      go: "khong",
    },
    ConversationPhoto: {
      them: "addPhotoFromConversation",
      xem: "viewConversations",
      sua: "khong",
      go: "khong",
    },
    OwnerReplyReading: {
      them: "khong",
      xem: "viewMessagingChannel",
      sua: "setReplyReading",
      go: "khong",
    },
  };
  type Cell = {
    co?: string;
    hang?: string;
    khong?: string;
    duyet?: string;
    chan?: Record<string, Cell>;
    qua_luu?: boolean;
    luu_cua?: string;
  };
  const short = (c: Cell) =>
    c.luu_cua
      ? `luu_cua ${c.luu_cua}`
      : c.khong
        ? "khong"
        : c.co
          ? c.hang
            ? `${c.co}·${c.hang}`
            : c.qua_luu
              ? `${c.co}·qua_luu`
              : c.co
          : `hang ${c.hang}`;

  it("every cell in the repository is the cell approved at the scope gate", () => {
    const entities = table(ROOT).entities;
    expect(Object.keys(entities).sort()).toEqual(Object.keys(approved).sort());
    let cells = 0;
    for (const [name, want] of Object.entries(approved)) {
      const life = entities[name]!.vong_doi as Record<string, Cell> & {
        rieng?: Record<string, Cell>;
      };
      const have: Record<string, string> = {};
      for (const c of ["them", "xem", "sua", "go"]) have[c] = short(life[c]!);
      for (const [r, v] of Object.entries(life.rieng ?? {})) have[r] = short(v);
      expect(have, name).toEqual(want);
      cells += Object.keys(want).length;
    }
    // Row 15 adds the four cells of ListingPhoto, row 19a the four of AdminEvent, row 1x the four of FeeScheduleVersion.
    // Row 18a adds Member's two own cells, lock and unlock, and the four of MemberHandover.
    // Row NT-G adds PendingUnit's assign cell: 82 + 1.
    // Row DT-3 adds the four of OwnerCall: 83 + 4.
    // Row DT-11 adds the four of PendingSubdivision and its link and take-back, row ZL-1 the four of MessagingChannel:
    // 87 + 6 + 4. Row ZL-2 adds the five of Conversation and the five of ConversationEntry: 97 + 10.
    // Row ZL-4 adds the six of MessagingRelation: 107 + 6. Row ZL-6 adds four each of its three: 113 + 12.
    // Row ZL-7 adds the four of ConversationCard and the four of ConversationPhoto.
    expect(cells).toBe(133);
  });

  it("the seven real gaps of the 14/11 review each point to the row approved for it", () => {
    const e = table(ROOT).entities;
    const life = (n: string) =>
      e[n]!.vong_doi as Record<string, Cell> & { rieng: Record<string, Cell> } & Record<
          "them" | "xem" | "sua" | "go",
          Cell
        > & { rieng: Record<"sua_ngoai_gia" | "nhan" | "doi_nguoi_giu" | "gop", Cell> };
    expect(life("Listing").rieng.sua_ngoai_gia.hang).toBe("3g");
    // Row 18a's scope gate (Hỏi-1) moved these two gaps to row 18c.
    expect(life("Listing").rieng.nhan.co).toBe("claimListing");
    expect(life("Listing").rieng.doi_nguoi_giu.co).toBe("changeListAgent");
    // Row 13a closed these two gaps: the cells now point at the live actions.
    expect(life("Contact").xem.co).toBe("viewContacts");
    expect(life("Contact").rieng.gop.co).toBe("mergeContacts");
    // Row 16a closed this gap the other way: a sent link stays as history, no row turns it off (Hỏi-2).
    expect(life("ShareLink").go.hang).toBeUndefined();
    expect(life("ShareLink").go.khong).toBeTruthy();
    // Row 13 closed this gap: the cell now points at the live action.
    expect(life("ListingOwner").go.co).toBe("removeListingOwner");
  });

  it("every khong cell names a scope gate line of its record, which carries the owner's name", () => {
    const gateLine = (ref: string) => {
      const [record, id] = ref.split("#");
      return readFileSync(join(ROOT, `_acceptance/${record}/decisions.jsonl`), "utf8")
        .split("\n")
        .filter(Boolean)
        .map((l) => JSON.parse(l) as { id: string; stage?: string; decided_by?: string })
        .find((l) => l.id === id);
    };
    const refs: string[] = [];
    const walk = (c: Cell) => {
      if (c.khong) refs.push(c.duyet ?? "");
      for (const v of Object.values(c.chan ?? {})) walk(v);
    };
    for (const item of Object.values(table(ROOT).entities)) {
      const life = item.vong_doi as Record<string, Cell> & { rieng?: Record<string, Cell> };
      for (const c of ["them", "xem", "sua", "go"]) walk(life[c]!);
      for (const v of Object.values(life.rieng ?? {})) walk(v);
    }
    for (const ref of new Set(refs)) {
      const line = gateLine(ref);
      expect(line?.stage, ref).toBe("gate1");
      expect(line?.decided_by, ref).toBeTruthy();
    }
    // The 1t scope gate holds five cells; row 11's line of 27/11 holds the two who do not see imports; row 12's scope
    // gate of 29/11 holds the catalog unit that no company adds; row 16's scope gate of 08/12 (Hỏi-1) holds the company
    // admin who does not read share links.
    expect(refs.filter((r) => r === GATE)).toHaveLength(5);
    expect(refs.filter((r) => r === IMPORT_GATE)).toHaveLength(2);
    expect(refs.filter((r) => r === "them-can#d-20261129T141448Z-51")).toHaveLength(1);
    expect(refs.filter((r) => r === "gui-link#d-20261207T214626Z-39")).toHaveLength(1);
    // Row 19a's scope gate of 09/12 (Hỏi-5) holds the three cells of the admin log no one adds, changes or removes.
    expect(refs.filter((r) => r === "bang-quyen-va-nhat-ky#d-20261209T072711Z-35")).toHaveLength(3);
    // Row 16a's scope gate of 11/12 (Hỏi-2) holds the sent link that nothing turns off.
    expect(refs.filter((r) => r === "chep-cho-khach#d-20261211T061420Z-43")).toHaveLength(1);
    // Row 19b's scope gate of 29/11 holds the fee version no one edits or removes (declared by row 1x).
    expect(refs.filter((r) => r === "lich-su-muc-thue-phi#d-20261129T121623Z-48")).toHaveLength(2);
    // Row 9e's scope gate of 12/11 (Hỏi-6) holds the company admin who has no contact cell (declared by row 18b).
    expect(refs.filter((r) => r === "bo-nut-theo-quyen#d-20261112T132606Z-19")).toHaveLength(1);
    // Row 18a's answer to Hỏi-D of 14/12 holds the handover no one removes.
    expect(refs.filter((r) => r === "khoa-nguoi-ban-giao#d-20261214T022851Z-53")).toHaveLength(1);
    // Row DT-3's scope gate of 20/12 (Hỏi-5) holds the owner call no one changes or removes.
    expect(
      refs.filter((r) => r === "hom-nay-nhac-coc-va-tam-ngung#d-20261220T114713Z-22"),
    ).toHaveLength(2);
    // Row DT-11: the owner's word of 22/12 holds the two cells of a project the company made: not renamed, not removed.
    expect(refs.filter((r) => r === "danh-muc-du-an-vnre#d-20261222T092821Z-42")).toHaveLength(2);
    // Row ZL-1's scope gate of 22/12 holds the channel with no edit of its own: scanning again is the change.
    expect(refs.filter((r) => r === "noi-zalo-cua-san#d-20261222T032140Z-29")).toHaveLength(1);
    // Row ZL-2: the owner's answer of 24/12 holds the conversation no one adds or removes by hand, and the messages and notes
    // no one edits or removes one by one.
    // Row ZL-7: the same answer holds the unit card, a part of such a message (two cells more).
    expect(refs.filter((r) => r === "hop-thu-doc-va-tra-loi#d-20261224T080830Z-31")).toHaveLength(
      6,
    );
    // The owner's answer of 30/12 holds the record of a photo put into a unit, which no one edits nor removes by hand.
    expect(refs.filter((r) => r === "the-can-va-anh-chu-gui#d-20261229T235238Z-135")).toHaveLength(
      2,
    );
    // Row ZL-4: the owner's answer of 25/12 holds the relation no one writes by hand (three cells) and the company admin who
    // does not see it. The buyer agent left both cells with row ZL-8a, whose scope the owner approved on 24/12
    // (ket-ban-va-nhan-tin-khach#d-20261224T142838Z-32): they see the relation and the conversation of the buyers they look after.
    expect(refs.filter((r) => r === "so-co-zalo-va-ket-ban#d-20261225T063116Z-141")).toHaveLength(
      4,
    );
    // Row ZL-5: the approved scope of 24/12 holds the buyer agent who does not see a single message.
    expect(refs.filter((r) => r === "nhan-chu-nha-tu-hom-nay#d-20261224T103715Z-40")).toHaveLength(
      1,
    );
    // Row ZL-6: the scope gate of 25/12 holds the record (the gate page) and the suggestion (AC-4), neither changed nor removed.
    expect(
      refs.filter((r) => r === "tra-loi-thanh-ket-qua-goi#d-20261225T174713Z-87"),
    ).toHaveLength(2);
    expect(
      refs.filter((r) => r === "tra-loi-thanh-ket-qua-goi#d-20261225T174713Z-88"),
    ).toHaveLength(2);
    // The owner's answer of 26/12 holds the switch of a company, which is neither added nor removed.
    expect(
      refs.filter((r) => r === "tra-loi-thanh-ket-qua-goi#d-20261226T034200Z-107"),
    ).toHaveLength(2);
    // The approved scope of 25/12, suggestions on Today too, holds the buyer agent who sees neither of the two there.
    expect(
      refs.filter((r) => r === "tra-loi-thanh-ket-qua-goi#d-20261224T220536Z-34"),
    ).toHaveLength(2);
    expect(refs).toHaveLength(43);
  });
});

describe("xem-theo-vai", () => {
  cleanedGroup();
  it("who may open each screen is the matrix written beforehand", () => {
    const all = ["ListAgent", "BuyerAgent", "TeamLead", "CompanyAdmin"];
    const want: Record<string, string[]> = {
      khung: all,
      inventory: all,
      // Row ZL-8: Sent opens with listSentListings, of whoever sends units to buyers (AC-7, AC-8).
      sent: ["BuyerAgent", "TeamLead"],
      "company-layer": all,
      members: ["CompanyAdmin"],
      contacts: ["ListAgent", "BuyerAgent", "TeamLead"],
    };
    const screens = table(ROOT).screens;
    for (const [sid, roles] of Object.entries(want)) expect(screens[sid]!.mo, sid).toEqual(roles);
  });

  it("a role that opens a screen and may not view what it shows is red", () => {
    const dir = copy();
    // Row 10 lets the admin view listings (Hỏi-1 A); a copy that takes the admin's cell away while the screen stays open
    // to every role is red.
    breakFile(dir, "ontology/actions.yaml", (t) =>
      // Anchored on viewListings' own description, not on how its doors are laid out (row 11 added a third door).
      t.replace(
        "    description: See the listings of the company.\n    entity: Listing\n    kind: query\n    status: live\n    scope: { ListAgent: company, BuyerAgent: company, TeamLead: company, CompanyAdmin: company }",
        "    description: See the listings of the company.\n    entity: Listing\n    kind: query\n    status: live\n    scope: { ListAgent: company, BuyerAgent: company, TeamLead: company }",
      ),
    );
    expectRed(dir, "Listing.xem: CompanyAdmin mo duoc inventory ma khong xem duoc");
  });

  it("opening the members screen to every role is red", () => {
    const dir = copy();
    breakFile(dir, "design/screens.yaml", (t) =>
      t.replace("    vao: listMembers\n", "    vao: null\n"),
    );
    expectRed(dir, "Member.xem: ListAgent mo duoc members ma khong xem duoc");
  });

  it("the report lists each cell with its roles and never fails", () => {
    const r = run(ROOT, "--report");
    expect(r.status).toBe(0);
    expect(r.out).toContain(
      "- them: inviteMember — Đầu chủ chặn, Đầu khách chặn, Trưởng nhóm chặn, Quản trị sàn toàn sàn",
    );
    expect(r.out).toContain(
      "- go: removeView — Đầu chủ của tôi, Đầu khách của tôi, Trưởng nhóm của tôi, Quản trị sàn chặn",
    );
    expect(r.out).toContain(
      "- go: không — A sent link stays as history; nothing turns it off, since it no longer opens anything (decision 0078). (duyệt chep-cho-khach#d-20261211T061420Z-43)",
    );
    const dir = copy();
    breakFile(dir, ent("Member"), (t) => t.replace("  sua: { co: changeMemberRoles }\n", ""));
    expect(run(dir, "--report").status).toBe(0);
    expect(run(dir, "--check").status).toBe(1);
  });
});

// Row 18d (nhan-can-va-doi-nguoi-giu): claiming a unit nobody keeps and changing who keeps one are live actions now.
describe("nhan-va-doi-nguoi-giu", () => {
  it("Listing's claim and change-keeper cells point at claimListing and changeListAgent", () => {
    const rieng = (table(ROOT).entities.Listing?.vong_doi as { rieng?: Record<string, unknown> })
      .rieng;
    expect(rieng?.nhan).toEqual({ co: "claimListing" });
    expect(rieng?.doi_nguoi_giu).toEqual({ co: "changeListAgent" });
  });
});

describe("don-thu-muc-tam", () => {
  let broken: string[] = [];
  describe("group that skips the shared cleanup (broken case)", () => {
    it("a group that makes a copy without the shared cleanup", () => {
      broken = [copy()];
      expect(existsSync(broken[0]!)).toBe(true);
    });
  });

  it("every copy the other groups made is gone; the one the broken group left is named", () => {
    const left = made.filter((dir) => existsSync(dir));
    expect(made.length).toBeGreaterThan(20);
    expect(orphans, "copies made outside a cleaned group").toEqual(broken);
    expect(left, `copies left on disk: ${left.join(", ")}`).toEqual(broken);
    release(broken);
    expect(made.filter((dir) => existsSync(dir))).toEqual([]);
  });
});
