// Row 9b (kiem-vai-theo-man), checks that need no browser (E1, E2, E3, E9):
//   so-man-du-cua-vao     — every staff or public screen declares who may open it (`vao`) and its buttons (AC-1).
//   tap-cap-bang-tich     — the suite's pairs are exactly the built staff screens × the four roles (AC-2).
//   cua-dang-nhap-chung   — the role × screen suite never signs in by itself and never names a screen by hand (AC-3).
//   thanh-ben-khop-so-man — the sidebar gates each screen with the same action as the register (AC-7).
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { afterAll, describe, expect, it } from "vitest";

import { LAYER_PART_ADDRESSES } from "../next.config";
import { NAV, navEntries } from "../src/app/(app)/nav";
import { buttonTable, pairs } from "./e2e-db/vai-man";
import { tempDir } from "./support/temp-dir";

const ROOT = join(import.meta.dirname, "..");
const SPEC = "tests/e2e-db/vai-man.spec.ts";

const copies: string[] = [];
afterAll(() => {
  for (const dir of copies) rmSync(dir, { recursive: true, force: true });
});

/** A copy of what the register readers read, with design/screens.yaml changed by `change`. */
function registerCopy(change: (text: string) => string): string {
  const dir = tempDir("vai-man-so-man-");
  copies.push(dir);
  for (const part of ["ontology", "design", "src", "tools"])
    cpSync(join(ROOT, part), join(dir, part), { recursive: true });
  const file = join(dir, "design/screens.yaml");
  const before = readFileSync(file, "utf8");
  const after = change(before);
  expect(after, "bản phá không đổi được sổ màn").not.toBe(before);
  writeFileSync(file, after);
  return dir;
}

/** Replace the line `key: …` of one screen's entry. */
const inScreen = (id: string, key: string, value: string) => (text: string) =>
  text.replace(new RegExp(`(- id: ${id}\\n(?:    .*\\n)*?    ${key}:).*`), `$1 ${value}`);

describe("so-man-du-cua-vao", () => {
  it("the real register: entry rules and buttons as declared", () => {
    const t = buttonTable(ROOT);
    expect(t.errors).toEqual([]);
    const vao = Object.fromEntries(t.screens.map((s) => [s.id, s.vao]));
    expect(vao).toMatchObject({
      today: null,
      inventory: null,
      // Row ZL-8 (AC-7): Sent opens only for a role that may read what went to buyers; it was the links of row 16.
      sent: "listSentListings",
      "sign-in": null,
      contacts: "viewContacts",
      members: "listMembers",
      // Row 18a: the handover opens for the role that may see the handovers, the team lead.
      handover: "listHandovers",
    });
    const members = t.screens.find((s) => s.id === "members")!;
    // Row 18a: «lock» shows on every working member's row as soon as the screen opens; «unlock» only on a locked one.
    expect(members.mo_san).toEqual(["inviteMember", "changeMemberRoles", "lockMember"]);
    // Row 16 (gui-link): «Gửi căn» on Sent opens Inventory, where the units are picked.
    // Row ZL-8 (AC-7): the page asks for its entry rule by name, as Contacts and Members do, so the tool lists it too; no button.
    expect(t.screens.find((s) => s.id === "sent")!.actions).toEqual([
      "listSentListings",
      "createShareLink",
      // Row ZL-8 (AC-9): «Soạn lại» on a message that did not go.
      "sendListings",
    ]);
  });

  // One broken copy a test: each reads the register in a Python process of its own, about a second on an idle machine,
  // and four in one test passed the 20 seconds when a second `make check` ran beside this one (2026-12-17).
  it("pha: a missing entry rule", () => {
    const missing = registerCopy((t) =>
      t.replace(/(- id: members\n(?: {4}.*\n)*?) {4}vao: listMembers\n/, "$1"),
    );
    expect(buttonTable(missing).errors).toContain("members: thieu khoa vao");
  });

  it("pha: an unknown action", () => {
    const unknown = registerCopy(inScreen("members", "vao", "khongCo"));
    expect(buttonTable(unknown).errors).toContain("members: vao khongCo khong co trong bang quyen");
  });

  it("pha: a built screen gated by a planned action", () => {
    // createListing went live with row 11 (nhap-excel); row 18b turned the last planned actions live, so the copy turns
    // removeListing back to planned before gating a built screen on it.
    const planned = registerCopy(inScreen("today", "vao", "removeListing"));
    const actionsFile = join(planned, "ontology/actions.yaml");
    const actionsBefore = readFileSync(actionsFile, "utf8");
    const actionsAfter = actionsBefore.replace(
      /( {2}- name: removeListing\n(?: {4}.*\n)*?) {4}status: live\n/,
      "$1    status: planned\n",
    );
    expect(actionsAfter, "bản phá không đổi được bảng quyền").not.toBe(actionsBefore);
    writeFileSync(actionsFile, actionsAfter);
    expect(buttonTable(planned).errors).toContain(
      "today: man built tro thao tac planned removeListing",
    );
  });

  it("pha: a screen without its buttons", () => {
    const noButtons = registerCopy((t) =>
      t.replace(/(- id: inventory\n(?: {4}.*\n)*?) {4}nut:\n(?: {6}- .*\n)+/, "$1"),
    );
    expect(buttonTable(noButtons).errors).toContain("inventory: thieu khoa nut");
  });
});

describe("tap-cap-bang-tich", () => {
  // Written before the code: the built staff screens and the four roles.
  // Row VP13 adds the not-found page inside the App Shell: every role opens it.
  const SCREENS = [
    "today",
    "inventory",
    "sent",
    "sign-in",
    "members",
    "company-layer",
    "nhap-tep",
    "not-found",
    // Row 13a (lien-he-tren-luoi).
    "contacts",
    // Row IA-1: the look of the app, the first place of the settings entry; every role opens it.
    "appearance",
    // Row IA-2: the person's own profile and companies, in the same group; every role opens them.
    "profile",
    "my-companies",
    // Row 19a: the permission table and the admin log; only the company admin opens them (Hỏi-1, Hỏi-2).
    "roles",
    "admin-log",
    // Row 18a: the handover of the locked members; only the team lead opens it.
    "handover",
    // Row ZL-1: the brokerage's own Zalo number; only the company admin opens it.
    "company-zalo",
    // Row ZL-2: the inbox; row ZL-3 opens it to the team lead and the company admin, the buyer's agent stays out.
    "inbox",
  ];
  const ROLES = ["ListAgent", "BuyerAgent", "TeamLead", "CompanyAdmin"];

  // The real register does not change during this file, so its pairs are read once and both tests below compare to them.
  let realPairs: ReturnType<typeof pairs> | undefined;
  const real = () => (realPairs ??= pairs(ROOT));

  it("68 pairs, and every other screen of the register with its reason", () => {
    const { pairs: all, outside } = real();
    const got = all.map((p) => `${p.screen}×${p.role}`).sort();
    const want = SCREENS.flatMap((s) => ROLES.map((r) => `${s}×${r}`)).sort();
    expect(got).toEqual(want);
    expect(outside).toEqual({
      proto: "dev",
      "proto-can-cu-tra-gia": "dev",
      "proto-ghi-cuoc-goi": "dev",
      "proto-permitted-actions": "dev",
    });
    const blocked = all.filter((p) => p.expect === "chan").map((p) => `${p.screen}×${p.role}`);
    expect(blocked.sort()).toEqual([
      // Row 19a: only the company admin holds viewAdminLog and viewPermissionTable.
      "admin-log×BuyerAgent",
      "admin-log×ListAgent",
      "admin-log×TeamLead",
      // Row ZL-1: only the company admin holds viewMessagingChannel.
      "company-zalo×BuyerAgent",
      "company-zalo×ListAgent",
      "company-zalo×TeamLead",
      // Row 13a, Hỏi-6: the company admin holds no viewContacts.
      "contacts×CompanyAdmin",
      // Row 18a: only the team lead holds listHandovers.
      "handover×BuyerAgent",
      "handover×CompanyAdmin",
      "handover×ListAgent",
      "members×BuyerAgent",
      "members×ListAgent",
      "members×TeamLead",
      "nhap-tep×BuyerAgent",
      "nhap-tep×CompanyAdmin",
      "roles×BuyerAgent",
      "roles×ListAgent",
      "roles×TeamLead",
      // Row ZL-8 (AC-8): neither of them reads what went to buyers.
      "sent×CompanyAdmin",
      "sent×ListAgent",
    ]);
    expect(all.filter((p) => p.expect === "day-ve-hom-nay").map((p) => p.screen)).toEqual(
      Array(4).fill("sign-in"),
    );
  });

  it("pha: a new built staff screen brings its four pairs without touching the suite", () => {
    const dir = registerCopy((t) =>
      t.replace(
        "  - id: members\n",
        "  - id: thu-them\n    route: /thu-them\n    title: Today\n    family: null\n    audience: staff\n    status: built\n    vao: null\n    nut: []\n    nut_chung: []\n  - id: members\n",
      ),
    );
    mkdirSync(join(dir, "src/app/(app)/thu-them"), { recursive: true });
    writeFileSync(
      join(dir, "src/app/(app)/thu-them/page.tsx"),
      "export default function Page() {\n  return null;\n}\n",
    );
    const { pairs: all } = pairs(dir);
    expect(all).toHaveLength(72);
    expect(all.filter((p) => p.screen === "thu-them").map((p) => p.role)).toEqual(ROLES);
    // Đối chứng: the same reader on the real register gives 68 (row IA-1 added the look of the app, row IA-2 the
    // profile and the companies, row 13a the Contacts screen, row 19a the permission table and the admin log, row 18a
    // the handover, row ZL-1 the brokerage's Zalo, row ZL-2 the inbox).
    expect(real().pairs).toHaveLength(68);
  });
});

/** Why a role × screen spec breaks the shared sign-in door, or null. */
export function doorProblem(
  name: string,
  source: string,
  screenIds: readonly string[],
): string | null {
  if (/getByLabel\(["'](Email|Mã đăng nhập)["']\)|LOGIN_CODE_OUTBOX|OUTBOX/.test(source))
    return `${name}: tu dang nhap, dung cua chung`;
  if (!/\bpairs\(/.test(source)) return `${name}: khong lap ham sinh cap`;
  for (const id of screenIds)
    if (new RegExp(`["'\`]${id}["'\`]`).test(source)) return `${name}: id man viet tay ${id}`;
  return null;
}

describe("cua-dang-nhap-chung", () => {
  const ids = ["today", "inventory", "sent", "sign-in", "members"];

  it("the role × screen spec signs in only through the shared door and loops over the pair function", () => {
    expect(doorProblem("vai-man.spec.ts", readFileSync(join(ROOT, SPEC), "utf8"), ids)).toBeNull();
  });

  it("pha: signing in by hand, or a screen named by hand, is caught with the pinned message", () => {
    const real = readFileSync(join(ROOT, SPEC), "utf8");
    expect(doorProblem("vai-man.spec.ts", `${real}\npage.getByLabel("Mã đăng nhập");\n`, ids)).toBe(
      "vai-man.spec.ts: tu dang nhap, dung cua chung",
    );
    expect(doorProblem("vai-man.spec.ts", `${real}\nconst x = "members";\n`, ids)).toBe(
      "vai-man.spec.ts: id man viet tay members",
    );
  });
});

/** The register's address of the screen a place opens: a part of the company layer is drawn by its one page. */
function screenAddress(href: string): string {
  const word = href.startsWith("/settings/") ? href.slice("/settings/".length) : "";
  return (LAYER_PART_ADDRESSES as readonly string[]).includes(word)
    ? "/settings/company-layer"
    : href;
}

/** Where the sidebar and the register disagree on the action that opens a screen. */
export function navProblems(
  nav: readonly { href: string; action?: string }[],
  screens: readonly { id: string; route: string; vao: string | null }[],
): string[] {
  const out: string[] = [];
  for (const item of nav) {
    const screen = screens.find((s) => s.route === item.href);
    if (!screen) continue;
    const a = item.action ?? null;
    if (a !== screen.vao) out.push(`${screen.id}: thanh ben khai ${a}, so man khai ${screen.vao}`);
  }
  return out;
}

describe("thanh-ben-khop-so-man", () => {
  // The rail entries and the places of their second columns (VP10-4: /nhap-tep is a place of the company layer's column
  // since it left the rail), each once, with the action that opens it.
  // Row IA-1: the company layer's parts have an address each, /settings/<part>, rewritten to the one page the register
  // declares (next.config.ts); each place counts for that screen.
  const ENTRIES = navEntries(NAV).map((e) => ({ ...e, href: screenAddress(e.href) }));

  it("every sidebar entry gates its screen with the register's action", () => {
    const t = buttonTable(ROOT);
    const linked = ENTRIES.filter((i) => t.screens.some((s) => s.route === i.href)).map(
      (i) => i.href,
    );
    expect([...new Set(linked)].sort()).toEqual([
      "/",
      "/contacts",
      "/inventory",
      "/nhap-tep",
      // Row ZL-8 (AC-7): «Đã gửi» is back, for whoever may read what went to buyers.
      "/sent",
      "/settings/admin-log",
      "/settings/appearance",
      "/settings/companies",
      "/settings/company-layer",
      "/settings/handover",
      "/settings/members",
      "/settings/profile",
      "/settings/roles",
      "/settings/zalo",
    ]);
    expect(navProblems(ENTRIES, t.screens)).toEqual([]);
  });

  it("pha: the register gating members with another action is red", () => {
    const dir = registerCopy(inScreen("members", "vao", "inviteMember"));
    expect(navProblems(ENTRIES, buttonTable(dir).screens)).toEqual([
      "members: thanh ben khai listMembers, so man khai inviteMember",
    ]);
  });

  it("pha: the register gating the import screen, a second-column place, with another action is red", () => {
    const dir = registerCopy(inScreen("nhap-tep", "vao", "readCompanyLayer"));
    expect(navProblems(ENTRIES, buttonTable(dir).screens)).toEqual([
      "nhap-tep: thanh ben khai importListings, so man khai readCompanyLayer",
    ]);
  });
});
