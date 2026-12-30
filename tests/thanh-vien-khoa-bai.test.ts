// Row 9's tests keep their words (row 9c, AC-3): against the main branch, the browser tests that find a member row
// may only change the row locator (li[data-member=…] → [data-member=…]), and the database tests do not change.
import { execFileSync } from "node:child_process";

import { describe, expect, it } from "vitest";

const LOCATOR_ONLY = [
  "tests/e2e-db/members.spec.ts",
  "tests/e2e-db/bo-nut-members.spec.ts",
  "tests/e2e-db/app-shell-doi-san.spec.ts",
];
const UNCHANGED = ["tests/db/moi-nguoi.db.test.ts"];

function git(args: string[]): string {
  return execFileSync("git", args, { encoding: "utf8" });
}

/**
 * The commit this branch grew from: merge-base with origin/main, else main. Null in a checkout without the main
 * branch's history (CI checks out the pull request alone, one commit deep): the comparison is then skipped there and
 * runs where history exists — locally and in the grading round — as tests/danh-muc-chuyen-mau.test.ts does.
 */
function base(): string | null {
  for (const ref of ["origin/main", "main"]) {
    try {
      return execFileSync("git", ["merge-base", "HEAD", ref], {
        encoding: "utf8",
        stdio: ["ignore", "pipe", "ignore"],
      }).trim();
    } catch {
      /* next */
    }
  }
  return null;
}

/**
 * The one other change allowed, word for word (app-shell-khuon-dau-trang, owner 2026-11-17, supervisor ruling
 * R-1711-5): the account menu moved to the foot of the App Shell's rail, which on a phone rides in the closed sheet, so
 * the wait for the signed-in shell goes through the shared door — this line for that line, plus its one import.
 */
const SHELL_WAIT_OLD = `  await expect(page.locator('[data-slot="account-menu"][data-ready]')).toBeVisible();`;
const SHELL_WAIT_NEW = "  await shellReady(page);";
const SHELL_WAIT_IMPORT = 'import { shellReady } from "./dang-nhap-vai";';

/**
 * Row VP13 (AC-5, owner's scope gate 05/12, «Cổng Phạm vi VP13: duyệt»): the invite dialog's submit reads «Gửi lời mời»
 * instead of «Mời», and an empty email says «Chưa gõ email…» instead of the malformed-email sentence. These two line
 * swaps, word for word, are the only other changes allowed.
 */
const VP13_SUBMIT_OLD = '{ name: "Mời", exact: true }';
const VP13_SUBMIT_NEW = '{ name: "Gửi lời mời", exact: true }';
const VP13_EMPTY_OLD = `  await expect(dialog.getByText("Email chưa đúng khuôn, ví dụ ten@congty.vn.")).toBeVisible();`;
const VP13_EMPTY_NEW = "  await expect(dialog.getByText(/^Chưa gõ email\\./)).toBeVisible();";

/**
 * Row IA-1 (supervisor rulings G-0712-8 and I-0712-7): the members screen moved under the settings entry. Its address
 * swaps word for word (`/members` → `/settings/members`, also escaped in a sign-in address); the members entry is
 * looked up after opening `/settings`, the one added line; and the nav lookup finds the address by its name. These,
 * word for word, are the only other changes allowed. The forbidden screen's leak check keeps reading all of `main`,
 * the settings column and the top bar included (S4-r2 of row IA-1: the column's group headings are fixed words).
 */
export function ia1Address(line: string): string {
  return line
    .replaceAll('"/members"', '"/settings/members"')
    .replaceAll("%2Fmembers", "%2Fsettings%2Fmembers");
}
const IA1_OPEN_SETTINGS = '  await page.goto("/settings");';
const IA1_TEXT_OLD = '  const text = await page.locator("main").innerText();';
const IA1_NAV_OLD = `  const line = text.split("\\n").find((l) => l.includes('href: "/members"'));`;
const IA1_NAV_NEW =
  '  const line = text.split("\\n").find((l) => l.includes("href: MEMBERS_HREF"));';

/**
 * Row NQ-C (don-mot-khoi-mot-kieu, AC-10, owner's scope gate 24/12): Members waits in the frame of its own list, four
 * grey rows, instead of the page skeleton; that frame says it is busy while the test holds the answer, and it is the
 * very thing the accessibility check looks at then. These two line swaps, word for word, are the only change allowed.
 */
export const NQC_LOADING_OLD = `  await expect(page.locator('[data-state="loading"] [data-slot="page-skeleton"]')).toBeVisible();`;
export const NQC_LOADING_NEW = `  await expect(page.locator('[data-state="loading"] [data-part="waiting"]').first()).toBeVisible();`;
export const NQC_BUSY_OLD = `  await expect(page.locator("[aria-busy=true]")).toHaveCount(0);`;
export const NQC_BUSY_NEW = `  await expect(page.locator('[aria-busy=true]:not([data-state="loading"] *)')).toHaveCount(0);`;

/**
 * Row 18c (go-thanh-vien, option B chosen by the owner, supervisor ruling G-1812-39): every action of a member row moved
 * into the row's «…», so «Đổi vai» is found by opening «Việc với <name>» and choosing its menu item. The button lookup
 * swaps word for word, and each swap brings exactly these two added lines, once; nothing else changes.
 */
export const ROW_18C_BUTTON_OLD = '.getByRole("button", { name: new RegExp(CHANGE) })';
export const ROW_18C_BUTTON_NEW = '.getByRole("button", { name: /^Việc với / })';
export const ROW_18C_ADDED = [
  "  // Row 18c (option B): «Đổi vai» is an item of the row's «…».",
  '  await page.getByRole("menuitem", { name: CHANGE, exact: true }).click();',
];
/**
 * Row sua-sau-gop-19a (supervisor ruling G-1012-6): the database test of row 9 lists every grant the identity role
 * holds, and route A, chosen by the owner at the scope gate of 10/12 (Hỏi-1, seal d-20261210T020121Z-15) as he signed
 * it at row 19a's Hỏi-8 (d-20261209T081725Z-38), lets that role read and add rows to admin_events. These three added
 * lines, word for word and each once, are the only change allowed; no line may go.
 */
export const ROW_19A_IDENTITY_GRANTS = [
  "    // admin_events: read and add rows only, through the two log functions (row 19a Hỏi-8; sua-sau-gop-19a Hỏi-1).",
  '      "admin_events:INSERT",',
  '      "admin_events:SELECT",',
];

/**
 * Row 18a (khoa-nguoi-ban-giao, supervisor ruling of 14/12 under batch rule 31): migration 038 lets the identity role
 * add, read and change the handover rows, through the handover functions the owner approved at row 18a's scope gate
 * (Hỏi-4); migration 039 takes back the whole-table read of listings and contacts 038 gave, so the identity role reads
 * only columns of them. These eight added lines, word for word and each once, are the only other change allowed; no
 * line may go.
 */
export const ROW_18A_IDENTITY_GRANTS = [
  "    // Row 18a (migrations 038, 039): the handover rows, through the handover functions; what the identity role reads",
  "    // and changes of listings and contacts are column grants, which has_table_privilege does not count.",
  '      "member_handover_items:INSERT",',
  '      "member_handover_items:SELECT",',
  '      "member_handover_items:UPDATE",',
  '      "member_handovers:INSERT",',
  '      "member_handovers:SELECT",',
  '      "member_handovers:UPDATE",',
];

/**
 * Row ZL-3 (hop-thu-giao-va-quyen, supervisor ruling of 25/12 under batch rule 31): migration 074 keeps a ledger of the numbers of a
 * contact, written by a trigger the identity role owns; the plan the owner approved on 24/12 names that role for it. These six
 * added lines, word for word and each once, are the only other change allowed; no line may go.
 */
export const ROW_ZL3_IDENTITY_GRANTS = [
  "    // Row ZL-3 (migration 074): the ledger of numbers, written by the trigger app.keep_contact_numbers alone. The plan the",
  "    // owner approved on 24/12/2026 names this role for it (docs/superpowers/plans/2026-12-24-hop-thu-giao-va-quyen.md, Task 2).",
  '      "contact_numbers:DELETE",',
  '      "contact_numbers:INSERT",',
  '      "contact_numbers:SELECT",',
  '      "contact_numbers:UPDATE",',
];

/**
 * Row ZL-8a (ket-ban-va-nhan-tin-khach): migration 082 keeps the two halves of a conversation and the tasks that count for a buyer,
 * written by functions the identity role owns; the owner approved these rights on 25/12. These nine added lines, word for word and
 * each once, are the only other change allowed; no line may go.
 */
export const ROW_ZL8A_IDENTITY_GRANTS = [
  "    // Row ZL-8a (migration 082): the two halves of a conversation, and the tasks that count for a buyer, written by the functions",
  "    // of the inbox alone. The owner approved these rights on 25/12/2026.",
  '      "conversation_sides:DELETE",',
  '      "conversation_sides:INSERT",',
  '      "conversation_sides:SELECT",',
  '      "conversation_sides:UPDATE",',
  '      "messaging_buyer_tasks:INSERT",',
  '      "messaging_buyer_tasks:SELECT",',
  '      "messaging_buyer_tasks:UPDATE",',
];

/**
 * Row doi-vai-khong-de-len-nhau (supervisor ruling G-2612-1, 2026-12-26): a save of roles now also says which roles the
 * person saw, and is refused without them (case doi-vai-thieu-bo-cu of tests/db/doi-vai-khong-de.db.test.ts). So the
 * helper that saves roles sends the ones held now, and the check of another company's member also calls the database
 * function straight, because the door now answers before it. This whole swap, word for word and once, is allowed; a
 * part of it, or one line more, is not.
 */
export const ROLES_SEEN_SWAP = [
  "-const setRoles = (w: World, userId: string, roles: unknown, cookie?: string) =>",
  '-  w.members.setRoles(req(`${MEMBERS}/${userId}/roles`, "PUT", { roles }, cookie), userId);',
  "+/** Sends the roles the person holds now as the ones seen, as a dialog opened this moment does. */",
  "+const setRoles = async (w: World, userId: string, roles: unknown, cookie?: string) => {",
  "+  const seen = (await rolesOf(w, w.p.A, userId)) ?? (await rolesOf(w, w.p.B, userId));",
  "+  return w.members.setRoles(",
  '+    req(`${MEMBERS}/${userId}/roles`, "PUT", { seen, roles }, cookie),',
  "+    userId,",
  "+  );",
  "+};",
  "+  // The door asks who is in the company before it calls the function; the function refuses on its own too.",
  "+  const [answer] = await direct<{ status: string }>(",
  "+    w,",
  "+    w.p.id.P,",
  "+    w.p.A,",
  '+    "select app.member_set_roles($1, $2) as status",',
  '+    [w.p.id.X, ["CompanyAdmin"]],',
  "+  );",
  "+  const after = await rolesOf(w, w.p.B, w.p.id.X);",
  '+  if (answer?.status !== "not-member" || JSON.stringify(after) !== JSON.stringify(["BuyerAgent"]))',
  '+    throw new Error("doi-vai-nguoi-san-khac: đổi được vai người của sàn khác");',
];

/** Lines of a unified diff of an unchanged-by-rule file beyond the identity-grant lines of rows 19a, 18a, ZL-3 and ZL-8a. */
export function beyondRow19a(diff: string): string[] {
  const lines = diff.split("\n").filter((l) => /^[+-]/.test(l) && !/^(\+\+\+|---)/.test(l));
  const left = [
    ...ROW_19A_IDENTITY_GRANTS,
    ...ROW_18A_IDENTITY_GRANTS,
    ...ROW_ZL3_IDENTITY_GRANTS,
    ...ROW_ZL8A_IDENTITY_GRANTS,
  ];
  const rest = [...lines];
  let from = 0;
  const whole = ROLES_SEEN_SWAP.every((l) => {
    const at = rest.indexOf(l, from);
    if (at >= 0) rest.splice(at, 1);
    from = at;
    return at >= 0;
  });
  const bad: string[] = [];
  for (const l of whole ? rest : lines) {
    const at = l.startsWith("+") ? left.indexOf(l.slice(1)) : -1;
    if (at >= 0) left.splice(at, 1);
    else bad.push(l.slice(1));
  }
  return bad;
}

/** Lines of a unified diff that change something beyond the row locator. */
export function beyondLocator(diff: string): string[] {
  const lines = diff.split("\n").filter((l) => /^[+-]/.test(l) && !/^(\+\+\+|---)/.test(l));
  const removed = lines.filter((l) => l.startsWith("-")).map((l) => l.slice(1));
  const added = lines.filter((l) => l.startsWith("+")).map((l) => l.slice(1));
  // The shared door's import is allowed once, and only alongside the one line it serves.
  const importAt = added.indexOf(SHELL_WAIT_IMPORT);
  if (importAt >= 0 && removed.includes(SHELL_WAIT_OLD)) added.splice(importAt, 1);
  // Row 18c's two added lines, once for each swapped button lookup.
  const swaps18c = removed.filter((r) => r.includes(ROW_18C_BUTTON_OLD)).length;
  for (const line of ROW_18C_ADDED)
    for (let n = 0; n < swaps18c; n++) {
      const at = added.indexOf(line);
      if (at >= 0) added.splice(at, 1);
    }
  // Row IA-1's one added line, wherever it stands.
  for (let at = added.indexOf(IA1_OPEN_SETTINGS); at >= 0; at = added.indexOf(IA1_OPEN_SETTINGS))
    added.splice(at, 1);
  const bad: string[] = [];
  removed.forEach((r, i) => {
    const a = added[i];
    const allowed =
      a !== undefined &&
      (r.replaceAll("li[data-member", "[data-member") === a ||
        (r === SHELL_WAIT_OLD && a === SHELL_WAIT_NEW) ||
        (r.includes(VP13_SUBMIT_OLD) && r.replace(VP13_SUBMIT_OLD, VP13_SUBMIT_NEW) === a) ||
        (r === VP13_EMPTY_OLD && a === VP13_EMPTY_NEW) ||
        (ia1Address(r) !== r && ia1Address(r) === a) ||
        (r === IA1_NAV_OLD && a === IA1_NAV_NEW) ||
        (r === NQC_LOADING_OLD && a === NQC_LOADING_NEW) ||
        (r === NQC_BUSY_OLD && a === NQC_BUSY_NEW) ||
        (r.includes(ROW_18C_BUTTON_OLD) &&
          r.replace(ROW_18C_BUTTON_OLD, ROW_18C_BUTTON_NEW) === a));
    if (!allowed) bad.push(r);
  });
  added.slice(removed.length).forEach((a) => bad.push(a));
  return bad;
}

function assertLocatorOnly(diff: string): void {
  const bad = beyondLocator(diff);
  if (bad.length) throw new Error(`row 9 test changed beyond the row locator: ${bad[0]!.trim()}`);
}

describe("row 9 tests keep their words (row 9c)", () => {
  const from = base();

  it.skipIf(from === null).each(LOCATOR_ONLY)("%s changes only the row locator", (file) => {
    expect(() => assertLocatorOnly(git(["diff", "-U0", from!, "--", file]))).not.toThrow();
  });

  it.skipIf(from === null).each(UNCHANGED)(
    "%s changes only by row 19a's three, row 18a's eight, row ZL-3's six and row ZL-8a's nine identity-grant lines",
    (file) => {
      expect(beyondRow19a(git(["diff", "-U0", from!, "--", file]))).toEqual([]);
    },
  );

  it("row 18c's button swap and its two added lines pass, word for word; one line more, or the lines alone, is caught", () => {
    const swap = [
      "--- a/x",
      "+++ b/x",
      `-  await r${ROW_18C_BUTTON_OLD}.click();`,
      `+  await r${ROW_18C_BUTTON_NEW}.click();`,
      ...ROW_18C_ADDED.map((l) => `+${l}`),
    ];
    expect(beyondLocator(swap.join("\n"))).toEqual([]);
    expect(beyondLocator([...swap, `+${ROW_18C_ADDED[1]}`].join("\n"))).toEqual([ROW_18C_ADDED[1]]);
    expect(beyondLocator([...swap, "+  await page.waitForTimeout(1);"].join("\n"))).toEqual([
      "  await page.waitForTimeout(1);",
    ]);
    expect(
      beyondLocator(["--- a/x", "+++ b/x", ...ROW_18C_ADDED.map((l) => `+${l}`)].join("\n")),
    ).toEqual(ROW_18C_ADDED);
  });

  const row19a = ["--- a/x", "+++ b/x", ...ROW_19A_IDENTITY_GRANTS.map((l) => `+${l}`)];

  it("row 19a's three identity-grant lines are allowed, word for word", () => {
    expect(beyondRow19a(row19a.join("\n"))).toEqual([]);
  });

  it("row 18a's eight identity-grant lines are allowed, word for word; a whole-table read or a write on listings or contacts is caught", () => {
    const row18a = [...row19a, ...ROW_18A_IDENTITY_GRANTS.map((l) => `+${l}`)];
    expect(beyondRow19a(row18a.join("\n"))).toEqual([]);
    for (const extra of [
      '      "listings:UPDATE",',
      '      "contacts:UPDATE",',
      '      "listings:SELECT",',
      '      "contacts:SELECT",',
      '      "member_handovers:DELETE",',
    ])
      expect(beyondRow19a([...row18a, `+${extra}`].join("\n"))).toEqual([extra]);
    expect(beyondRow19a([...row18a, `+${ROW_18A_IDENTITY_GRANTS[2]}`].join("\n"))).toEqual([
      ROW_18A_IDENTITY_GRANTS[2],
    ]);
  });

  it("row ZL-3's six identity-grant lines are allowed, word for word and once; another right on the inbox is caught", () => {
    const zl3 = [...row19a, ...ROW_ZL3_IDENTITY_GRANTS.map((l) => `+${l}`)];
    expect(beyondRow19a(zl3.join("\n"))).toEqual([]);
    for (const extra of [
      '      "contact_numbers:TRUNCATE",',
      '      "conversations:SELECT",',
      '      "number_lookups:SELECT",',
      ROW_ZL3_IDENTITY_GRANTS[4]!,
    ])
      expect(beyondRow19a([...zl3, `+${extra}`].join("\n"))).toEqual([extra]);
  });

  it("row ZL-8a's nine lines pass once each; another right on the same tables, or a line twice, is caught", () => {
    const zl8a = [...row19a, ...ROW_ZL8A_IDENTITY_GRANTS.map((l) => `+${l}`)];
    expect(beyondRow19a(zl8a.join("\n"))).toEqual([]);
    for (const extra of [
      '      "conversation_sides:TRUNCATE",',
      '      "messaging_buyer_tasks:DELETE",',
      ROW_ZL8A_IDENTITY_GRANTS[3]!,
    ])
      expect(beyondRow19a([...zl8a, `+${extra}`].join("\n"))).toEqual([extra]);
  });

  it("the swap of the roles seen is allowed whole, word for word; a part of it, or one line more, is caught", () => {
    expect(beyondRow19a(ROLES_SEEN_SWAP.join("\n"))).toEqual([]);
    for (let i = 0; i < ROLES_SEEN_SWAP.length; i++)
      expect(beyondRow19a(ROLES_SEEN_SWAP.filter((_, at) => at !== i).join("\n"))).toHaveLength(20);
    // Two neighbours the other way round: the same lines, another program.
    for (let i = 1; i < ROLES_SEEN_SWAP.length; i++) {
      const turned = [...ROLES_SEEN_SWAP];
      turned.splice(i - 1, 2, ROLES_SEEN_SWAP[i]!, ROLES_SEEN_SWAP[i - 1]!);
      expect(beyondRow19a(turned.join("\n")), `line ${i}`).toHaveLength(21);
    }
    expect(beyondRow19a([...ROLES_SEEN_SWAP, "-  expect(held).toEqual(1);"].join("\n"))).toEqual([
      "  expect(held).toEqual(1);",
    ]);
  });

  it("pha thu: UPDATE or DELETE on admin_events is caught", () => {
    for (const p of ["UPDATE", "DELETE"]) {
      const diff = [...row19a, `+      "admin_events:${p}",`].join("\n");
      expect(beyondRow19a(diff)).toEqual([`      "admin_events:${p}",`]);
    }
  });

  it("pha thu: another table in the identity role's grants is caught", () => {
    const diff = [...row19a, '+      "agreements:SELECT",'].join("\n");
    expect(beyondRow19a(diff)).toEqual(['      "agreements:SELECT",']);
  });

  it("pha thu: a line taken away, or one of the three added twice, is caught", () => {
    expect(beyondRow19a([...row19a, '-      "companies:SELECT",'].join("\n"))).toEqual([
      '      "companies:SELECT",',
    ]);
    expect(beyondRow19a([...row19a, `+${ROW_19A_IDENTITY_GRANTS[1]}`].join("\n"))).toEqual([
      ROW_19A_IDENTITY_GRANTS[1],
    ]);
  });

  it("pha thu: a diff that also changes an expected sentence is caught", () => {
    const diff = [
      "--- a/x",
      "+++ b/x",
      '-  return page.locator(`li[data-member="${email}"]`);',
      '+  return page.locator(`[data-member="${email}"]`);',
      '-  await expect(page.getByText("Đã mời")).toBeVisible();',
      '+  await expect(page.getByText("Đã thêm")).toBeVisible();',
    ].join("\n");
    expect(() => assertLocatorOnly(diff)).toThrow("row 9 test changed beyond the row locator");
  });

  const shellWait = [
    "--- a/x",
    "+++ b/x",
    `+${SHELL_WAIT_IMPORT}`,
    `-${SHELL_WAIT_OLD}`,
    `+${SHELL_WAIT_NEW}`,
  ];

  it("the shell wait through the shared door, with its one import, is the one other change allowed", () => {
    expect(() => assertLocatorOnly(shellWait.join("\n"))).not.toThrow();
  });

  it("pha thu: the shell wait swapped for another call is caught", () => {
    const diff = [...shellWait.slice(0, 4), "+  await page.waitForTimeout(1000);"].join("\n");
    expect(() => assertLocatorOnly(diff)).toThrow("row 9 test changed beyond the row locator");
  });

  it("pha thu: the shell wait plus a changed expected sentence is caught", () => {
    const diff = [
      ...shellWait,
      '-  await expect(page.getByText("Đã mời")).toBeVisible();',
      '+  await expect(page.getByText("Đã thêm")).toBeVisible();',
    ].join("\n");
    expect(() => assertLocatorOnly(diff)).toThrow("row 9 test changed beyond the row locator");
  });

  it("the two word swaps of row VP13 are allowed, word for word", () => {
    const diff = [
      "--- a/x",
      "+++ b/x",
      `-  await dialog.getByRole("button", ${VP13_SUBMIT_OLD}).click();`,
      `-${VP13_EMPTY_OLD}`,
      `+  await dialog.getByRole("button", ${VP13_SUBMIT_NEW}).click();`,
      `+${VP13_EMPTY_NEW}`,
    ].join("\n");
    expect(() => assertLocatorOnly(diff)).not.toThrow();
  });

  it("pha thu: the submit renamed to another word is caught", () => {
    const diff = [
      "--- a/x",
      "+++ b/x",
      `-  await dialog.getByRole("button", ${VP13_SUBMIT_OLD}).click();`,
      '+  await dialog.getByRole("button", { name: "Gửi", exact: true }).click();',
    ].join("\n");
    expect(() => assertLocatorOnly(diff)).toThrow("row 9 test changed beyond the row locator");
  });

  it("pha thu: the empty-email sentence swapped for a looser check is caught", () => {
    const diff = [
      "--- a/x",
      "+++ b/x",
      `-${VP13_EMPTY_OLD}`,
      "+  await expect(dialog.getByText(/email/)).toBeVisible();",
    ].join("\n");
    expect(() => assertLocatorOnly(diff)).toThrow("row 9 test changed beyond the row locator");
  });

  it("pha thu: the import alone, without the line it serves, is caught", () => {
    const diff = ["--- a/x", "+++ b/x", `+${SHELL_WAIT_IMPORT}`].join("\n");
    expect(() => assertLocatorOnly(diff)).toThrow("row 9 test changed beyond the row locator");
  });

  it("row IA-1's address swaps, its one added line and its nav lookup swap are allowed, word for word", () => {
    const diff = [
      "--- a/x",
      "+++ b/x",
      `+${IA1_OPEN_SETTINGS}`,
      '-  await page.goto("/members");',
      "-  await expect(page).toHaveURL(/\\/login\\?next=%2Fmembers$/);",
      `-${IA1_NAV_OLD}`,
      '+  await page.goto("/settings/members");',
      "+  await expect(page).toHaveURL(/\\/login\\?next=%2Fsettings%2Fmembers$/);",
      `+${IA1_NAV_NEW}`,
    ].join("\n");
    expect(() => assertLocatorOnly(diff)).not.toThrow();
  });

  const waits = (loading: string, busy: string) =>
    [
      "--- a/x",
      "+++ b/x",
      `-${NQC_BUSY_OLD}`,
      `+${busy}`,
      `-${NQC_LOADING_OLD}`,
      `+${loading}`,
    ].join("\n");

  it("row NQ-C's two waits are allowed, word for word", () => {
    expect(() => assertLocatorOnly(waits(NQC_LOADING_NEW, NQC_BUSY_NEW))).not.toThrow();
  });

  it("pha thu: a wait of row NQ-C made looser is caught", () => {
    const anyRow = NQC_LOADING_NEW.replace("toBeVisible()", "toBeAttached()");
    const nothingBusy = "  await page.waitForTimeout(1);";
    for (const diff of [waits(anyRow, NQC_BUSY_NEW), waits(NQC_LOADING_NEW, nothingBusy)])
      expect(() => assertLocatorOnly(diff)).toThrow("row 9 test changed beyond the row locator");
  });

  it("pha thu: the members address swapped for another one is caught", () => {
    const diff = [
      "--- a/x",
      "+++ b/x",
      '-  await page.goto("/members");',
      '+  await page.goto("/settings/labels");',
    ].join("\n");
    expect(() => assertLocatorOnly(diff)).toThrow("row 9 test changed beyond the row locator");
  });

  it("pha thu: the leak check read from a narrower place than the screen is caught", () => {
    const diff = [
      "--- a/x",
      "+++ b/x",
      `-${IA1_TEXT_OLD}`,
      '+  const text = await page.locator("h1").innerText();',
    ].join("\n");
    expect(() => assertLocatorOnly(diff)).toThrow("row 9 test changed beyond the row locator");
  });

  it("pha thu: the leak check read from the content beside the settings column only is caught", () => {
    const diff = [
      "--- a/x",
      "+++ b/x",
      `-${IA1_TEXT_OLD}`,
      `+  const text = await page.locator('[data-slot="app-shell-content"]').innerText();`,
    ].join("\n");
    expect(() => assertLocatorOnly(diff)).toThrow("row 9 test changed beyond the row locator");
  });
});
