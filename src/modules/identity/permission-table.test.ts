// The permission table of ontology/actions.yaml reaches the generated code whole, and the generator refuses a broken
// row (row 9a, AC-1). The YAML is read back with the repo's own reader (tools/repo_ontology.py), and the shape check
// is the one `make ontology` runs (tools/ontology_actions.py), run on a copy of ontology/ for each break.
import { spawnSync } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { afterAll, describe, expect, it } from "vitest";

import { ACTIONS, PERMISSION_EXEMPT, type ActionSpec } from "../../generated/ontology";

const ROOT = fileURLToPath(new URL("../../..", import.meta.url));
const TOOLS = join(ROOT, "tools");

function python(code: string, root: string): { status: number; out: string } {
  const r = spawnSync("python3", ["-c", code, root], {
    cwd: ROOT,
    encoding: "utf8",
    env: { ...process.env, PYTHONPATH: TOOLS },
  });
  return { status: r.status ?? -1, out: `${r.stdout}${r.stderr}` };
}

/** ontology/actions.yaml of `root`, read by the repo's YAML reader. */
function readYaml(root: string): {
  actions: Record<string, unknown>[];
  exempt: Record<string, unknown>[];
} {
  const r = python(
    "import json,sys\nfrom pathlib import Path\nfrom repo_ontology import load_yaml_file\n" +
      "print(json.dumps(load_yaml_file(Path(sys.argv[1]) / 'ontology' / 'actions.yaml')))",
    root,
  );
  expect(r.status, r.out).toBe(0);
  return JSON.parse(r.out) as {
    actions: Record<string, unknown>[];
    exempt: Record<string, unknown>[];
  };
}

/** The shape check of `make ontology` on `root`: exit code and every error line. */
function lint(root: string): { status: number; out: string } {
  return python(
    "import sys\nfrom pathlib import Path\nimport ontology_actions\nfrom repo_ontology import load_entities\n" +
      "root = Path(sys.argv[1]); errs = []\n" +
      "ontology_actions.lint(root, load_entities(root), lambda p, m: errs.append(f'ERROR {p}: {m}'), lambda p, m: None)\n" +
      "print('\\n'.join(errs)); sys.exit(1 if errs else 0)",
    root,
  );
}

const list = (v: unknown): string[] => (Array.isArray(v) ? v.map(String) : []);

/** Every difference between the YAML rows and the generated table, one line each; empty when they agree. */
function compareTable(yaml: Record<string, unknown>[], generated: readonly ActionSpec[]): string[] {
  const out: string[] = [];
  const byName = new Map(generated.map((a) => [a.name as string, a]));
  for (const row of yaml) {
    const name = String(row["name"]);
    const gen = byName.get(name);
    if (!gen) {
      out.push(`bang-sinh-du-dong: thiếu ${name}`);
      continue;
    }
    byName.delete(name);
    const doors = (row["doors"] ?? {}) as Record<string, unknown>;
    const want = {
      kind: row["kind"],
      status: row["status"],
      scope: row["scope"],
      states: list(row["states"]),
      api: list(doors["api"]),
      db: list(doors["db"]),
    };
    const got = {
      kind: gen.kind,
      status: gen.status,
      scope: gen.scope,
      states: [...gen.states],
      api: [...gen.doors.api],
      db: [...gen.doors.db],
    };
    for (const key of Object.keys(want) as (keyof typeof want)[]) {
      if (JSON.stringify(want[key]) !== JSON.stringify(got[key]))
        out.push(`bang-sinh-du-dong: ${name} lệch ${key}`);
    }
  }
  for (const name of byName.keys()) out.push(`bang-sinh-du-dong: thừa ${name}`);
  return out;
}

const copies: string[] = [];
afterAll(() => {
  for (const dir of copies) rmSync(dir, { recursive: true, force: true });
});

/** A copy of ontology/ whose actions.yaml is `edit` of the real one. */
function brokenCopy(edit: (text: string) => string): string {
  const dir = mkdtempSync(join(tmpdir(), "bang-quyen-"));
  copies.push(dir);
  cpSync(join(ROOT, "ontology"), join(dir, "ontology"), { recursive: true });
  const file = join(dir, "ontology", "actions.yaml");
  const before = readFileSync(file, "utf8");
  const after = edit(before);
  expect(after, "bản phá không đổi được tệp").not.toBe(before);
  writeFileSync(file, after);
  return dir;
}

describe("bang-sinh-du-dong", () => {
  const yaml = readYaml(ROOT);

  it("the generated table carries every row and field of ontology/actions.yaml", () => {
    expect(compareTable(yaml.actions, ACTIONS)).toEqual([]);
    // Row 14a (ghi-cuoc-goi, option A of 12/12): recordOwnerCall goes live, 45 → 46.
    expect(ACTIONS.filter((a) => a.status === "live")).toHaveLength(80); // row ZL-8 adds sendListings and listSentListings (migration 086), 78 → 80; row ZL-6 adds readOwnerReply, recordOwnerReply and setReplyReading (migration 085), 75 → 78; row ZL-8a adds setEntrySide (migration 083), 74 → 75; row ZL-7 adds attachUnitCard and addPhotoFromConversation (migration 081), 72 → 74; row ZL-3 turns assignConversation (migration 075), saveSenderAsContact and unlockConversation (076) live, 69 → 72; row ZL-4 adds sendFriendInvitation (migration 073), 68 → 69; row ZL-2 adds five rows of the inbox (migration 072), 63 → 68; row DT-11: linkPendingSubdivision and unlinkPendingSubdivision, 58 → 60; row ZL-1: three rows of the messaging channel (migration 064), 60 → 63; row 18d adds claimListing and changeListAgent live (migration 054) and row 20a adds recordWebVitals live (migration 051), 55 → 58; row 18c adds removeMember live (migration 050), 54 → 55; row NT-G adds assignPendingUnitProject live (migration 046), 53 → 54; row 18b turns removeListing and eraseContactPersonalData live (migration 044), 51 → 53; row 18a turns lockMember, unlockMember, handOverMember and undoHandover live (migration 038), 46 → 50, and adds listHandovers live (migration 039), 50 → 51; row 19a turns viewPermissionTable and viewAdminLog live; row 2c adds four saved-view rows, row 7e five company-layer rows, row 19 two fee rows, row 10 three listing rows, row 11 createListing and four import rows, row 13 viewOwnerPhone and the two owner rows, row 15 addListingPhoto, updateListingPhoto, removeListingPhoto and viewInternalPhotos, row 13a five contact rows, row 16 createShareLink and listShareLinks
    expect(ACTIONS.filter((a) => a.status === "planned")).toHaveLength(0); // row 18b turns removeListing and eraseContactPersonalData live; row 18a adds lockMember, unlockMember, handOverMember and undoHandover as drafts and turns them live in its S3; row 19a adds viewPermissionTable and viewAdminLog as drafts and turns them live in its S3; row 10 turns viewListings, updateListing and activateListing live; row 11 turns createListing live; row 13 turns viewOwnerPhone live; row 15 adds its three photo actions and viewInternalPhotos and turns them live (migration 026); row 13a turns five contact rows live
    expect(PERMISSION_EXEMPT.map((e) => [e.door, e.reason, [...e.reads]])).toEqual(
      yaml.exempt.map((e) => [String(e["door"]), String(e["reason"]), list(e["reads"])]),
    );
  });

  it("break: a generated table missing a row names it", () => {
    const short = ACTIONS.filter((a) => a.name !== "readCompany");
    expect(compareTable(yaml.actions, short)).toContain("bang-sinh-du-dong: thiếu readCompany");
  });

  it("break pha-thu-sinh-thieu-cot: a generated row missing a column door names the action", () => {
    const short = ACTIONS.map((a) =>
      a.name === "updateListing"
        ? { ...a, doors: { ...a.doors, db: a.doors.db.filter((d) => !d.endsWith("(upi)")) } }
        : a,
    );
    expect(compareTable(yaml.actions, short)).toEqual(["bang-sinh-du-dong: updateListing lệch db"]);
  });

  it("break: a generated cell that differs names the action and the field", () => {
    const changed = ACTIONS.map((a) =>
      a.name === "inviteMember" ? { ...a, scope: { ...a.scope, TeamLead: "company" as const } } : a,
    );
    expect(compareTable(yaml.actions, changed)).toEqual([
      "bang-sinh-du-dong: inviteMember lệch scope",
    ]);
  });
});

describe("kiem-khuon-bang", () => {
  it("control: the real table passes the shape check", () => {
    const r = lint(ROOT);
    expect(r.status, r.out).toBe(0);
  });

  const breaks: [string, (t: string) => string, string][] = [
    ["vai lạ", (t) => t.replace("ListAgent: own,", "Telesales: own,"), "unknown role Telesales"],
    [
      "phạm vi lạ",
      (t) => t.replace("ListAgent: company,", "ListAgent: team,"),
      "unknown scope team",
    ],
    [
      "dòng sống không cửa",
      (t) => t.replace('    doors:\n      db: ["table companies select"]\n', ""),
      "live action readCompany has no door",
    ],
    [
      "dòng nháp có cửa",
      // Row 18b turned the last planned rows live: the break turns removeListing back to planned, doors kept.
      (t) =>
        t.replace(
          /( {2}- name: removeListing\n(?: {4}.*\n)*?) {4}status: live\n/,
          "$1    status: planned\n",
        ),
      "planned action removeListing has a door",
    ],
    [
      "dòng sống khai trạng thái",
      (t) =>
        t.replace("  - name: readOwnRoles\n", "  - name: readOwnRoles\n    states: [Active]\n"),
      "live action readOwnRoles declares states",
    ],
  ];

  // Row 9f: column doors. The real table already holds three update column doors (the positive control above).
  const UPI = '"table listing_units update (upi)",';
  const withDoor = (door: string) => (t: string) => t.replace(UPI, `${UPI}\n          "${door}",`);
  breaks.push(
    [
      "cửa cột quyền delete",
      withDoor("table listing_units delete (upi)"),
      "action 'updateListing': db door 'table listing_units delete (upi)' must be",
    ],
    [
      "cửa cột hai cột",
      withDoor("table listing_units update (upi, open)"),
      "action 'updateListing': db door 'table listing_units update (upi, open)' must be",
    ],
    [
      "cửa cột quyền references",
      withDoor("table listing_units references (upi)"),
      "action 'updateListing': db door 'table listing_units references (upi)' must be",
    ],
  );

  it("control: column doors for select and insert pass the shape check", () => {
    const r = lint(
      brokenCopy((t) =>
        withDoor("table listing_units insert (upi)")(
          withDoor("table listing_units select (upi)")(t),
        ),
      ),
    );
    expect(r.status, r.out).toBe(0);
  });

  for (const [label, edit, message] of breaks) {
    it(`break: ${label} → «${message}»`, () => {
      const r = lint(brokenCopy(edit));
      expect(r.status).toBe(1);
      expect(r.out).toContain(message);
    });
  }
});

// Row 9f: the listing's unit links are changed column by column under updateListing (Ngoài-14 of row 3h).
const COLUMN_DOORS = [
  "table listing_units update (upi)",
  "table listing_units update (open)",
  "table listing_pending_units update (open)",
];

function checkListingColumnDoors(table: readonly ActionSpec[]): string[] {
  const row = table.find((a) => a.name === "updateListing");
  if (!row) return ["cua-cot-sua-tin: không có updateListing"];
  const out = [...COLUMN_DOORS, "table listings update"]
    .filter((d) => !row.doors.db.includes(d))
    .map((d) => `cua-cot-sua-tin: thiếu ${d}`);
  if (
    JSON.stringify(row.scope) !==
    JSON.stringify({ ListAgent: "company", BuyerAgent: "company", TeamLead: "company" })
  )
    out.push("cua-cot-sua-tin: ô của updateListing đổi");
  return out;
}

describe("cua-cot-sua-tin", () => {
  it("updateListing carries the three column doors of the unit links, with its cells unchanged", () => {
    expect(checkListingColumnDoors(ACTIONS)).toEqual([]);
    expect(ACTIONS.filter((a) => a.status === "live")).toHaveLength(80); // row ZL-8 adds sendListings and listSentListings (migration 086), 78 → 80; row ZL-6 adds readOwnerReply, recordOwnerReply and setReplyReading (migration 085), 75 → 78; row ZL-8a adds setEntrySide (migration 083), 74 → 75; row ZL-7 adds attachUnitCard and addPhotoFromConversation (migration 081), 72 → 74; row ZL-3 turns assignConversation (migration 075), saveSenderAsContact and unlockConversation (076) live, 69 → 72; row ZL-4 adds sendFriendInvitation (migration 073), 68 → 69; row ZL-2 adds five rows of the inbox (migration 072), 63 → 68; row DT-11: linkPendingSubdivision and unlinkPendingSubdivision, 58 → 60; row ZL-1: three rows of the messaging channel (migration 064), 60 → 63; row 18d: claimListing and changeListAgent, and row 20a: recordWebVitals, 55 → 58; row 18c: removeMember, 54 → 55; row 19a: its two rows live; row 14a: recordOwnerCall, 45 → 46; row 18a: four rows, 46 → 50, and listHandovers, 50 → 51; row 18b: removeListing and eraseContactPersonalData, 51 → 53; row NT-G: assignPendingUnitProject, 53 → 54
    expect(ACTIONS.filter((a) => a.status === "planned")).toHaveLength(0); // row 18a: its four draft rows live again; row 18b turned the last two drafts live
  });

  it("break pha-thu-bo-cua-upi: a table without the upi door names it", () => {
    const without = ACTIONS.map((a) =>
      a.name === "updateListing"
        ? { ...a, doors: { ...a.doors, db: a.doors.db.filter((d) => !d.endsWith("(upi)")) } }
        : a,
    );
    expect(checkListingColumnDoors(without)).toEqual([
      "cua-cot-sua-tin: thiếu table listing_units update (upi)",
    ]);
  });
});
