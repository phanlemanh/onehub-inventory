// Row 13a (lien-he-tren-luoi, _acceptance/lien-he-tren-luoi/evals.yaml): the Contacts screen on the sample company —
// no database, the sample contacts door in memory, which counts what it was asked in window.__sampleContactCalls
// (method and path, never what was typed). The list (E1), the reveal (E2), adding (E3), editing (E4), removing (E5),
// merging (E6), the four widths (E9) and axe, light and dark (E9). What needs a server — the GET, two sessions, who may
// do what with real roles, the lookup of a number — is tests/e2e-db/lien-he.spec.ts.
import { mkdirSync } from "node:fs";
import { join } from "node:path";

import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

import type { ConceptCode } from "../../src/generated/labels";
import type { Role } from "../../src/generated/ontology";
import { GRID_COPY } from "../../src/components/candidate/grid-copy";
import { FRAME_COPY } from "../../src/components/templates/frame-copy";
import { label } from "../../src/modules/company-config";
import {
  SAMPLE_LONG_NAME,
  SAMPLE_NAME_PREFIX,
  SAMPLE_NAME_SUFFIX,
} from "../../src/modules/contacts/sample";
import { CONTACTS_COPY as C } from "../../src/modules/contacts/ui/contacts-copy";
import { dungYen, pressAnswer } from "./dung-yen";
import { regionReady } from "./phone-list";
import { chupAnh, pageReady, suaTrang, themKieu } from "./sua-trang";

const W = {
  contact: label("Contact"),
  create: label("CreateContact"),
  save: label("SaveContact"),
  edit: label("Edit"),
  remove: label("RemoveContact"),
  merge: label("MergeContacts"),
  mergeWith: label("MergeContactWith"),
  reveal: label("RevealOwnerPhone"),
  fullName: label("ContactFullName"),
  phones: label("ContactPhones"),
  buyer: label("Buyer"),
  seller: label("Seller"),
  landlord: label("Landlord"),
  ownerMember: label("ContactOwnerMember"),
  notes: label("ContactNotes"),
};
/** The seven columns in order (AC-1). */
const HEADERS = [
  "ContactFullName",
  "ContactTypes",
  "ContactPhones",
  "OwnerOfUnits",
  "ContactOwnerMember",
  "LeadSource",
  "OriginalEntryTimestamp",
].map((k) => label(k as ConceptCode));

const sampleName = (type: string, n: number) =>
  `${SAMPLE_NAME_PREFIX} ${type} ${String(n).padStart(2, "0")}${SAMPLE_NAME_SUFFIX}`;
const sampleId = (n: number) => `4d415500-0003-4000-8000-${n.toString(16).padStart(12, "0")}`;

/** Seller 01: the viewer's own, owner of two units, numbers 0900 000 001 and 0900 000 051. */
const OWN_OWNER = {
  id: sampleId(1),
  name: sampleName(W.seller, 1),
  numbers: ["0900000001", "0900000051"],
};
/** Seller 02: added by a colleague. */
const OTHERS = {
  id: sampleId(2),
  name: sampleName(W.seller, 2),
  numbers: ["0900000002", "0900000052"],
};
/** Seller 03: the viewer's own (renamed in place). */
const OWN = { id: sampleId(3), name: sampleName(W.seller, 3) };
/** Buyer 02: the viewer's own, owner of no unit (removed). */
const REMOVABLE = { id: sampleId(42), name: sampleName(W.buyer, 2) };
/** Seller 40: the one long name, cut in its cell at every width (state long-text). */
const LONG = {
  id: sampleId(40),
  name: `${SAMPLE_LONG_NAME} ${W.seller} 40${SAMPLE_NAME_SUFFIX}`,
};
/** The draft's six fields (state record-draft). */
const DRAFT_FIELDS = [
  "ContactFullName",
  "ContactTypes",
  "ContactPhones",
  "ContactEmail",
  "LeadSource",
  "ContactNotes",
].map((k) => label(k as ConceptCode));

/**
 * What the screen says in each state of the state table (design.md §3), written before the test and not read from the
 * copy files: the region's own lines are the shared grid's and the frame's words, the rest the Contacts screen's.
 */
const SAID = {
  empty:
    "Sàn chưa có liên hệ nào. Liên hệ là người sàn làm việc cùng: chủ nhà, khách mua, khách thuê.",
  error: "Vùng này chưa tải được",
  retry: "Thử lại",
  partial: "Một số dòng chưa tải được",
  noResults: "Không có dòng nào khớp",
  clearFilter: "Xoá lọc",
  forbidden: "Không đủ quyền",
  cancel: "Thôi",
  nameMissing: "Cần tên liên hệ.",
  offline: "Chưa lưu được vì mất kết nối mạng",
  offlineDetail: "Phần bạn đang nhập vẫn còn; khi có mạng lại, bạn bấm «Thử lại».",
  conflict: "[Tên] Đồng nghiệp 02 vừa sửa liên hệ này.",
  keepMine: "Giữ bản của tôi",
  useTheirs: "Dùng bản mới",
  notUndone: "không hoàn tác được",
  stillOwner: `Chưa xoá được ${sampleName(W.seller, 1)}: đang là chủ nhà của 2 căn. Gỡ người này ở hồ sơ từng căn trước, rồi xoá liên hệ.`,
};

/**
 * Every button, link, menu item, option and box to tick on the screen as it stands (the page, an open dialog or menu)
 * that a finger meets smaller than 44 px high: its own box, or the touch target or label around it (E9, below 768 px).
 */
async function shortTargets(page: Page): Promise<string[]> {
  await dungYen(page);
  return page.evaluate(() => {
    const pick =
      'button, a[href], [role="button"], [role="menuitem"], [role="menuitemcheckbox"], [role="option"], [role="checkbox"], [role="tab"]';
    const out: string[] = [];
    for (const el of document.querySelectorAll<HTMLElement>(pick)) {
      if (el.closest("nextjs-portal") || !el.checkVisibility({ visibilityProperty: true }))
        continue;
      const own = el.getBoundingClientRect();
      // A control drawn for screen readers only (1 px) is not a target.
      if (own.width < 2 || own.height < 2) continue;
      // Nor is the skip link while it waits off the page for the keyboard.
      if (own.bottom <= 0 || own.right <= 0 || el.getAttribute("href") === "#main-content")
        continue;
      // Nor is a control behind a dialog that covers the screen: the page under it is out of reach.
      if (el.closest('[inert], [aria-hidden="true"]')) continue;
      // A control inside another (an icon in a button) is measured as the outer one.
      if (el.parentElement?.closest(pick)) continue;
      const around = [el.closest('[data-slot="touch-target"]'), el.closest("label")]
        .filter((x): x is Element => x !== null)
        // A target that spills past its box (row BH-7) is as tall as the area drawn over it, not as the box.
        .map((x) =>
          Math.max(
            x.getBoundingClientRect().height,
            x.hasAttribute("data-spill") && getComputedStyle(x, "::before").content !== "none"
              ? parseFloat(getComputedStyle(x, "::before").height) || 0
              : 0,
          ),
        );
      const height = Math.max(own.height, ...around);
      if (height < 44 - 0.5) {
        const slot = el.getAttribute("data-slot") ?? "";
        // One line per kind of control: a control repeated on every row or every option is named once.
        const name = ["row-open", "record-code", "row-actions", "command-item"].includes(slot)
          ? "<mỗi dòng>"
          : (el.getAttribute("aria-label") ?? (el.textContent ?? "").trim().slice(0, 40));
        out.push(
          `${el.getAttribute("data-slot") ?? el.tagName.toLowerCase()} «${name}» ${Math.round(height)}px`,
        );
      }
    }
    return [...new Set(out)].sort();
  });
}

/**
 * E9 below 768 px, as G-0812-16 rules until the owner answers at the round 8 card: a button of the Contacts screen
 * under 44 px is red; the shared blocks' buttons under 44 px are pinned here, by name and size, state by state — one
 * more, one fewer or another size is red too («đỏ có tên»). They wait for their own row (do-nut-44.md).
 */
async function targetsHold(page: Page, state: string): Promise<void> {
  expect
    .soft(
      await shortTargets(page),
      `${state}: nút dưới 44 px khác danh sách ghim của khối dùng chung`,
    )
    .toEqual([...(SHARED_SHORT[state] ?? [])].sort());
}

/** The shared grid's head and toolbar: the columns' sort menus, the pick filter (data-region, column filters). */
const SHARED_GRID_HEAD = [
  "dropdown-menu-trigger «Chủ nhà căn» 24px",
  "dropdown-menu-trigger «Loại liên hệ» 24px",
  "dropdown-menu-trigger «Nguồn liên hệ» 24px",
  "dropdown-menu-trigger «Ngày tạo» 24px",
  "dropdown-menu-trigger «Người phụ trách» 24px",
  "dropdown-menu-trigger «Số liên hệ» 24px",
  "dropdown-menu-trigger «Tên liên hệ» 24px",
  "popover-trigger «Chọn» 28px",
] as const;
/**
 * The shared grid's controls on every row: the record's name, «…» (data-region, row-actions). No open button in the row
 * number on any grid (owner 08/12 15:23–15:32, row 16 gui-link, in place of VP11-2 AC-3).
 */
const SHARED_GRID_ROWS = [
  "record-code «<mỗi dòng>» 28px",
  "row-actions «<mỗi dòng>» 28px",
] as const;
/** The shared blocks' buttons under 44 px on a phone, state by state (measured 08/12/2026, do-nut-44.md). */
const SHARED_SHORT: Record<string, readonly string[]> = {
  error: ["button «Thử lại» 32px"],
  partial: ["button «Thử lại» 28px", ...SHARED_GRID_HEAD, ...SHARED_GRID_ROWS],
  "no-results": ["clear-filters «Xoá lọc» 32px", ...SHARED_GRID_HEAD],
  forbidden: ["a «Về trang đầu» 32px"],
  grid: [...SHARED_GRID_HEAD, ...SHARED_GRID_ROWS],
  menu: [
    "dropdown-menu-item «Gộp với…» 28px",
    "dropdown-menu-item «Sửa» 28px",
    "dropdown-menu-item «Xoá liên hệ» 28px",
    "dropdown-menu-item «Xoá tên và số» 28px",
    ...SHARED_GRID_HEAD,
    ...SHARED_GRID_ROWS,
  ],
  merge: [
    "button «Gộp liên hệ» 32px",
    "command-item «<mỗi dòng>» 32px",
    "dialog-close «Thôi» 32px",
    "dialog-close «Đóng» 28px",
  ],
};

const TWO = new Set(["360", "1440"]);
/** The WCAG levels the repository's axe checks hold (tests/e2e/frame.spec.ts). */
const AXE_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
/** Axe once every animation has finished: a dialog fading in reads as low contrast half way. */
const axe = async (page: Page, ...scopes: string[]) => {
  await dungYen(page);
  let builder = new AxeBuilder({ page }).withTags(AXE_TAGS);
  for (const scope of scopes) builder = builder.include(scope);
  return builder.exclude("nextjs-portal").analyze();
};

/** The text with the separators a number may be written with taken out: «0900 000 012», «0900.000.012», «+84 900…». */
const compact = (text: string) => text.replace(/[\s.\-\u00a0]/g, "").replace(/\+84/g, "0");
/**
 * E2's number scan: every character that is not a digit taken out, then the number's last nine digits looked for, so
 * «0900 000 001», «0900.000.001», «0900-000-001» and «+84 900 000 001» are all caught.
 */
const holds = (text: string, number: string) =>
  text.replace(/\D/g, "").includes(number.replace(/\D/g, "").slice(-9));
/** Any full sample number (0900 000 0xx) in a text. */
const FULL_SAMPLE = /0900000\d{3}(?!\d)/;

async function open(page: Page, role: Role = "ListAgent", query = ""): Promise<void> {
  await page.goto(`/contacts?role=${role}${query}`);
  await regionReady(page);
  await pageReady(page);
  // The dev server's own indicator sits at the bottom right, over the panel; a production build has none.
  await themKieu(page, { content: "nextjs-portal { display: none !important; }" });
}

const calls = (page: Page) =>
  page.evaluate(
    () => (window as unknown as { __sampleContactCalls?: string[] }).__sampleContactCalls ?? [],
  );

const row = (page: Page, id: string) => page.locator(`tbody tr[data-row-id="${id}"]`);
const cell = (page: Page, id: string, col: string) =>
  row(page, id).locator(`td[data-col-id="${col}"]`);
const record = (page: Page) => page.locator('[data-slot="contact-record"]');
/** The question before a remove: «Bạn chắc muốn xoá liên hệ?». */
const askBox = (page: Page) =>
  page.getByRole("dialog", { name: FRAME_COPY.confirm.title(label("RemoveContact")) });
const footCount = (page: Page) => page.locator('[data-slot="region-footer-count"]');
/** The error line under one field of the record: inside the same field as its label (E3, «lỗi dưới đúng ô»). */
const fieldError = (page: Page, field: string) =>
  record(page)
    .locator('[data-slot="record-field"]')
    .filter({
      has: page.locator('[data-slot="record-field-label"]').getByText(field, { exact: true }),
    })
    .locator('[data-slot="record-field-error"]');

/** The grid's header words in order, the row-number and «…» columns left out. */
const headers = (page: Page) =>
  page.locator("thead th").evaluateAll((ths) =>
    ths
      .filter((th) => {
        const id = th.getAttribute("data-col-id") ?? th.id ?? "";
        return !/row-number|actions/.test(id) && th.querySelector("button");
      })
      .map((th) => (th.querySelector("button")?.textContent ?? "").trim()),
  );

async function openMenu(page: Page, name: string): Promise<void> {
  // The grid draws the rows in view only: the name filter brings the row in.
  await page.getByLabel(`Lọc cột ${W.fullName}`).fill(name);
  await page
    .getByRole("button", { name: `Việc với ${name}` })
    .first()
    .click();
  await expect(page.getByRole("menu")).toBeVisible();
}

test.describe("lien-he", () => {
  test("hiện số — dò số: each way a number is written is caught, inside a page too; the masked line is not", () => {
    for (const v of [
      "0900 000 001",
      "+84 900 000 001",
      "0900.000.001",
      "0900-000-001",
      "0900000001",
    ]) {
      expect(holds(v, "0900000001"), v).toBe(true);
      expect(holds(`<td data-x="a">gọi ${v} nhé</td>`, "0900000001"), v).toBe(true);
    }
    expect(holds("•••• ••• 001", "0900000001")).toBe(false);
    expect(holds("•••• ••• 001 +1 số", "0900000001")).toBe(false);
    expect(FULL_SAMPLE.test(compact("0900 000 051"))).toBe(true);
  });

  test("danh sách: seven columns, masked numbers, the name filter folds accents, no search box, the foot counts", async ({
    page,
  }, info) => {
    test.skip(!TWO.has(info.project.name), "1440 and 360");
    await open(page);
    expect(await headers(page)).toEqual(HEADERS);
    const phones = await page
      .locator('td[data-col-id="custom.phone"]')
      .evaluateAll((tds) => tds.map((td) => (td.textContent ?? "").trim()));
    expect(phones.length).toBeGreaterThan(0);
    for (const p of phones) expect(p).toMatch(/^•••• ••• \d{3}( \+\d+ số)?$/);
    expect(compact((await page.locator("main").textContent()) ?? "")).not.toMatch(FULL_SAMPLE);
    await expect(page.locator('[data-slot="data-region"] [role="searchbox"]')).toHaveCount(0);
    await expect(page.locator('[data-slot="data-region"] input[type="search"]')).toHaveCount(0);
    await expect(footCount(page)).toContainText(/\d+/);

    // «nguoi mua» without accents keeps the buyers, written before: Buyer 01 … Buyer 10.
    const want = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => sampleName(W.buyer, n));
    await page.getByLabel(`Lọc cột ${W.fullName}`).fill("nguoi mua");
    await expect(footCount(page)).toContainText(String(want.length));
    const names = await page
      .locator('td[data-col-id="Contact.fullName"]')
      .evaluateAll((tds) => tds.map((td) => (td.textContent ?? "").trim()));
    expect(new Set(names)).toEqual(new Set(want));
  });

  test("danh sách: with no role in the address the sample company opens as a list agent", async ({
    page,
  }, info) => {
    test.skip(!TWO.has(info.project.name), "1440 and 360");
    await page.goto("/contacts");
    await regionReady(page);
    await expect(page.getByRole("heading", { name: FRAME_COPY.forbidden.title })).toHaveCount(0);
    expect(await headers(page)).toEqual(HEADERS);
    await expect(row(page, OWN_OWNER.id)).toHaveCount(1);
  });

  test("danh sách: ?loai=Buyer opens the list at the buyers and the crumb says so", async ({
    page,
  }, info) => {
    test.skip(!TWO.has(info.project.name), "1440 and 360");
    await open(page, "ListAgent", "&loai=Buyer");
    await expect(page.locator('[data-slot="page-header-place"]')).toHaveText(W.buyer);
    const types = await page
      .locator('td[data-col-id="custom.contactTypes"]')
      .evaluateAll((tds) => tds.map((td) => (td.textContent ?? "").trim()));
    for (const t of types) expect(t).toContain(W.buyer);
    // The exact set, written before (not counted from the sample file): ten buyers and the two sellers who also buy.
    const names = await page
      .locator('td[data-col-id="Contact.fullName"]')
      .evaluateAll((tds) => tds.map((td) => (td.textContent ?? "").trim()));
    expect(new Set(names)).toEqual(
      new Set([
        ...[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => sampleName(W.buyer, n)),
        sampleName(W.seller, 5),
        sampleName(W.seller, 6),
      ]),
    );
    expect(names).toHaveLength(12);
  });

  test("hiện số: no number before, one POST …/reveal, a tel: link after; nothing in the address or storage", async ({
    page,
  }, info) => {
    test.skip(!TWO.has(info.project.name), "1440 and 360");
    await open(page, "ListAgent", `&record=${OWN_OWNER.id}`);
    await expect(record(page)).toBeVisible();
    // The whole page, what it shows and what it carries for the browser, before the click.
    const before = await page.content();
    for (const n of OWN_OWNER.numbers) expect(holds(before, n), n).toBe(false);
    await record(page).getByRole("button", { name: W.reveal }).click();
    await expect(record(page).locator('a[href^="tel:"]').first()).toBeVisible();
    expect(await calls(page)).toEqual([`POST /api/v1/contacts/${OWN_OWNER.id}/reveal`]);
    const text = (await record(page).textContent()) ?? "";
    for (const n of OWN_OWNER.numbers) expect(holds(text, n)).toBe(true);
    const where = await page.evaluate(() => ({
      href: location.href,
      stored: [localStorage, sessionStorage]
        .flatMap((s) => Array.from({ length: s.length }, (_, i) => s.getItem(s.key(i)!) ?? ""))
        .join(" "),
    }));
    for (const n of OWN_OWNER.numbers) {
      expect(holds(where.href, n)).toBe(false);
      expect(holds(where.stored, n)).toBe(false);
    }
    // Opened again, the record masks the numbers.
    await open(page, "ListAgent", `&record=${OWN_OWNER.id}`);
    await expect(record(page).getByRole("button", { name: W.reveal })).toBeVisible();
    expect(holds((await record(page).textContent()) ?? "", OWN_OWNER.numbers[0]!)).toBe(false);
  });

  test("hiện số: a colleague's contact gives the buyer agent no «Hiện số»", async ({
    page,
  }, info) => {
    test.skip(!TWO.has(info.project.name), "1440 and 360");
    await open(page, "BuyerAgent", `&record=${OTHERS.id}`);
    await expect(record(page)).toBeVisible();
    await expect(
      record(page)
        .getByText(/•••• ••• \d{3}/)
        .first(),
    ).toBeVisible();
    await expect(record(page).getByRole("button", { name: W.reveal })).toHaveCount(0);
    const html = await page.content();
    for (const n of OTHERS.numbers) expect(holds(html, n), n).toBe(false);
  });

  test("thêm: a wrong number and no name stay under their fields with nothing sent; a valid one is one POST", async ({
    page,
  }, info) => {
    test.skip(!TWO.has(info.project.name), "1440 and 360");
    await open(page);
    await page.locator('[data-slot="page-header"] [data-slot="create-contact"]').click();
    await expect(record(page)).toHaveAttribute("data-record-mode", "draft");
    const phone = record(page).getByPlaceholder(C.phonePlaceholder).first();
    await phone.fill("090");
    await page.getByRole("button", { name: W.save }).click();
    await expect(fieldError(page, W.fullName)).toHaveText("Cần tên liên hệ.");
    await expect(fieldError(page, W.phones)).toHaveText(
      "Số cần 10 chữ số, bắt đầu bằng 0 hoặc +84.",
    );
    await expect(phone).toHaveValue("090");
    expect(await calls(page)).toEqual([]);

    const NAME = "[Tên] Khách 01";
    await record(page).getByLabel(W.fullName, { exact: true }).fill(NAME);
    await record(page).getByRole("checkbox", { name: W.buyer }).click();
    await phone.fill("0900 000 099");
    await page.getByRole("button", { name: W.save }).click();
    await expect(record(page)).toHaveAttribute("data-record-mode", "read");
    expect(await calls(page)).toEqual(["POST /api/v1/contacts"]);
    const notice = page
      .locator("[data-sonner-toast]")
      .filter({ hasText: "Đã thêm [Tên] Khách 01." });
    await expect(notice).toBeVisible();
    await expect(notice.getByRole("button", { name: FRAME_COPY.undo })).toHaveCount(0);
    await expect(page.locator('td[data-col-id="Contact.fullName"]').first()).toHaveText(NAME);
  });

  test("thêm: a number another contact has names it, with a way to open it", async ({
    page,
  }, info) => {
    test.skip(!TWO.has(info.project.name), "1440 and 360");
    await open(page, "ListAgent", "&them=1");
    await expect(record(page)).toHaveAttribute("data-record-mode", "draft");
    await record(page).getByLabel(W.fullName, { exact: true }).fill("[Tên] Khách 02");
    await record(page).getByRole("checkbox", { name: W.buyer }).click();
    await record(page).getByPlaceholder(C.phonePlaceholder).first().fill("0900 000 051");
    await page.getByRole("button", { name: W.save }).click();
    await expect(fieldError(page, W.phones)).toHaveText(`Số này đã là của ${OWN_OWNER.name}.`);
    await expect(
      record(page).getByRole("button", { name: C.openTaken(OWN_OWNER.name) }),
    ).toBeVisible();
    expect(await calls(page)).toEqual(["POST /api/v1/contacts"]);
  });

  test("sửa: the name in its cell is one PATCH, «Hoàn tác» puts it back; the record's «Sửa» is one PATCH", async ({
    page,
  }, info) => {
    test.skip(info.project.name !== "1440", "1440");
    await open(page);
    const name = cell(page, OWN.id, "Contact.fullName");
    await name.click({ position: { x: 4, y: 4 } });
    await page.keyboard.press("F2");
    const editor = page.getByRole("textbox", { name: W.fullName, exact: true });
    await expect(editor).toBeFocused();
    await editor.fill("[Tên] Đổi 03");
    await editor.press("Enter");
    await expect(name).toHaveText("[Tên] Đổi 03");
    expect(await calls(page)).toEqual([`PATCH /api/v1/contacts/${OWN.id}`]);
    await page.getByRole("button", { name: FRAME_COPY.undo }).click();
    await expect(name).toHaveText(OWN.name);
    expect(await calls(page)).toHaveLength(2);

    await open(page, "ListAgent", `&record=${OWN.id}`);
    await record(page).getByRole("button", { name: W.edit }).click();
    await expect(record(page)).toHaveAttribute("data-record-mode", "edit");
    await record(page).getByRole("checkbox", { name: W.landlord }).click();
    await record(page).getByPlaceholder(C.phonePlaceholder).first().fill("0900 000 098");
    await page.getByRole("button", { name: W.save }).click();
    await expect(record(page)).toHaveAttribute("data-record-mode", "read");
    // Entering the edit reveals the numbers with its mark (one POST), then the save is one PATCH.
    expect(await calls(page)).toEqual([
      `POST /api/v1/contacts/${OWN.id}/reveal`,
      `PATCH /api/v1/contacts/${OWN.id}`,
    ]);
    await expect(cell(page, OWN.id, "custom.contactTypes")).toContainText(W.landlord);
  });

  test("sửa: a team lead's «Sửa» has the member in charge, an agent's does not", async ({
    page,
  }, info) => {
    test.skip(info.project.name !== "1440", "1440");
    await open(page, "TeamLead", `&record=${OWN.id}`);
    await record(page).getByRole("button", { name: W.edit }).click();
    await expect(record(page).locator('[data-edit-field="ownerMember"]')).toBeVisible();
    await open(page, "ListAgent", `&record=${OWN.id}`);
    await record(page).getByRole("button", { name: W.edit }).click();
    await expect(record(page)).toHaveAttribute("data-record-mode", "edit");
    await expect(record(page).locator('[data-edit-field="ownerMember"]')).toHaveCount(0);
  });

  test("xoá: last and red in «…», asks first, «Thôi» sends nothing, one DELETE, the row leaves; an owner is refused", async ({
    page,
  }, info) => {
    test.skip(!TWO.has(info.project.name), "1440 and 360");
    await open(page);
    await openMenu(page, REMOVABLE.name);
    const items = page.getByRole("menuitem");
    await expect(items.last()).toHaveText(W.remove);
    await expect(items.last()).toHaveAttribute("data-variant", "destructive");
    await items.last().click();
    const ask = askBox(page);
    // AC-5's sentence, written here as the signed contract says it (G-0812-19), not read from the copy file.
    await expect(ask).toContainText(
      `${REMOVABLE.name} rời danh sách Liên hệ; sàn vẫn ghi ai xoá và lúc nào.`,
    );
    await ask.getByRole("button", { name: FRAME_COPY.confirm.cancel }).click();
    expect(await calls(page)).toEqual([]);
    // The buyers, not the one name: the row has neighbours for the focus to go to.
    await page.getByLabel(`Lọc cột ${W.fullName}`).fill(`${SAMPLE_NAME_PREFIX} ${W.buyer}`);
    await page.getByRole("button", { name: `Việc với ${REMOVABLE.name}` }).click();
    await page.getByRole("menuitem").last().click();
    await expect(row(page, REMOVABLE.id)).toHaveCount(1);
    // The row after it, read before the remove (the row before when it is the last): focus goes there once the row
    // leaves (AC-5, «tiêu điểm sang dòng kế»; design/behaviors.md focus-after-action).
    const ids = await page
      .locator("tbody tr[data-row-id]")
      .evaluateAll((trs) => trs.map((tr) => tr.getAttribute("data-row-id")));
    const at = ids.indexOf(REMOVABLE.id);
    const next = at < 0 ? null : (ids[at + 1] ?? ids[at - 1] ?? null);
    expect(next, "a row beside the removed one").not.toBeNull();
    await pressAnswer(askBox(page).getByRole("button", { name: W.remove }));
    await expect(row(page, REMOVABLE.id)).toHaveCount(0);
    await expect
      .poll(() =>
        // The grid keeps the document focus on itself and marks its selected cell (as chuan-hoa-mo-can.spec reads it).
        page.evaluate(
          () =>
            document.activeElement
              ?.closest('[role="grid"]')
              ?.querySelector("td[data-cell-focused]")
              ?.closest("tr[data-row-id]")
              ?.getAttribute("data-row-id") ?? null,
        ),
      )
      .toBe(next);
    expect(await calls(page)).toEqual([`DELETE /api/v1/contacts/${REMOVABLE.id}`]);
    const notice = page
      .locator("[data-sonner-toast]")
      .filter({ hasText: C.removed(REMOVABLE.name) });
    await expect(notice).toBeVisible();
    await expect(notice.getByRole("button", { name: FRAME_COPY.undo })).toHaveCount(0);

    await openMenu(page, OWN_OWNER.name);
    await page.getByRole("menuitem", { name: W.remove }).click();
    await expect(page.getByText(SAID.stillOwner)).toBeVisible();
    await expect(page.getByRole("dialog").getByRole("button", { name: W.remove })).toHaveCount(0);
    expect(await calls(page)).toHaveLength(1);
  });

  test("gộp: a team lead picks the other, sees what stays and that it is not undone, one POST, the other leaves", async ({
    page,
  }, info) => {
    test.skip(info.project.name !== "1440", "1440");
    await open(page, "TeamLead");
    await openMenu(page, OWN_OWNER.name);
    await page.getByRole("menuitem", { name: W.mergeWith }).click();
    const box = page.getByRole("dialog").filter({ hasText: C.merge.description(OWN_OWNER.name) });
    await expect(box).toBeVisible();
    await box
      .getByPlaceholder(C.merge.search)
      .fill(OTHERS.name.slice(0, -SAMPLE_NAME_SUFFIX.length));
    await box.getByRole("option", { name: OTHERS.name }).click();
    const preview = box.locator('[data-slot="contact-merge-preview"]');
    await expect(preview).toContainText(OWN_OWNER.name);
    await expect(preview).toContainText(W.seller);
    await box.getByRole("button", { name: W.merge }).click();
    await expect(box).toBeHidden();
    await page.getByLabel(`Lọc cột ${W.fullName}`).fill("");
    await expect(row(page, sampleId(4))).toHaveCount(1);
    await expect(row(page, OTHERS.id)).toHaveCount(0);
    await expect(row(page, OWN_OWNER.id)).toHaveCount(1);
    expect(await calls(page)).toEqual([`POST /api/v1/contacts/${OWN_OWNER.id}/merge`]);
  });

  test("bốn khổ: the head button, «…» at the right edge, the record beside or over the grid, 44 px to touch", async ({
    page,
  }, info) => {
    const width = page.viewportSize()!.width;
    await open(page);
    const add = page.locator('[data-slot="page-header-action"] [data-slot="create-contact"]');
    await expect(add).toBeVisible();
    // «…» in the last column, inside the window at every width.
    const more = page.getByRole("button", { name: `Việc với ${OWN_OWNER.name}` });
    const box = await more.boundingBox();
    expect(box, info.project.name).not.toBeNull();
    expect(box!.x + box!.width).toBeLessThanOrEqual(width);
    // …in the row's last cell, and that cell flush with the right edge of the grid's body (pinned last, E9).
    const last = more.locator("xpath=ancestor::td[1]");
    expect(await last.evaluate((td) => td === td.parentElement?.lastElementChild)).toBe(true);
    const lastBox = (await last.boundingBox())!;
    const body = (await page.locator('[data-slot="data-region-body"]').boundingBox())!;
    const gap = body.x + body.width - (lastBox.x + lastBox.width);
    expect(Math.abs(gap), "the «…» cell's distance from the grid's right edge").toBeLessThanOrEqual(
      1,
    );
    if (width < 768) {
      const target = await add
        .locator("xpath=ancestor::*[@data-slot='touch-target'][1]")
        .boundingBox();
      expect(target!.height).toBeGreaterThanOrEqual(44);
    }
    await open(page, "ListAgent", `&record=${OWN_OWNER.id}`);
    await expect(record(page)).toBeVisible();
    const panel = await record(page).boundingBox();
    if (width >= 768) expect(panel!.width).toBeLessThan(width * 0.8);
    else expect(panel!.width).toBeGreaterThanOrEqual(width - 48);

    // The states of the state table, on the clickable build: each says its sentence.
    for (const [state, words] of [
      ["empty", C.emptyWhy],
      // The region's own line for a part not read (the shared grid's words).
      ["partial", GRID_COPY.partial.title],
    ] as const) {
      await page.goto(`/proto/lien-he-tren-luoi?role=ListAgent&state=${state}`);
      await pageReady(page);
      await expect(page.getByText(words).first(), `${state}`).toBeVisible();
    }
    // A role without viewContacts: the frame's «Không đủ quyền», no row, no count.
    await page.goto("/contacts?role=CompanyAdmin");
    await pageReady(page);
    await expect(page.getByRole("heading", { name: FRAME_COPY.forbidden.title })).toBeVisible();
    await expect(page.locator("tbody tr")).toHaveCount(0);
    await expect(footCount(page)).toHaveCount(0);
  });

  // E9, the state table of design.md §3 at every width: each state opened by its address or by the steps a person takes,
  // with the sentence the screen says, written here before (not read from the copy file); below 768 px every button,
  // link and menu item on the screen in that state is measured.
  test("bốn khổ, bảng trạng thái — vùng: loading, empty, error, no results, forbidden, partial, long text", async ({
    page,
  }) => {
    const phone = page.viewportSize()!.width < 768;
    const proto = async (state: string) => {
      await page.goto(`/proto/lien-he-tren-luoi?role=ListAgent&state=${state}`);
      await pageReady(page);
    };
    // Loading: nothing in the first second, then skeleton rows; the region's head has its name and no count.
    await proto("loading");
    const skeleton = page.locator('[data-slot="region-skeleton"]');
    await expect(skeleton).toHaveAttribute("data-shown", "true", { timeout: 5_000 });
    const head = page.locator('[data-slot="data-region"]').getByRole("heading", { level: 2 });
    await expect(head).toHaveText(W.contact);
    await expect(footCount(page)).toHaveCount(0);
    if (phone) await targetsHold(page, "loading");
    // Empty: why it is empty, and the add button inside the region.
    await proto("empty");
    await expect(page.getByText(SAID.empty)).toBeVisible();
    await expect(
      page.locator('[data-slot="data-region"] [data-slot="create-contact"]'),
    ).toBeVisible();
    if (phone) await targetsHold(page, "empty");
    // Error: what happened, with «Thử lại».
    await proto("error");
    await expect(page.getByText(SAID.error)).toBeVisible();
    await expect(page.getByRole("button", { name: SAID.retry })).toBeVisible();
    if (phone) await targetsHold(page, "error");
    // Partial: the rows read stay, one line says a part is missing.
    await proto("partial");
    await expect(page.getByText(SAID.partial)).toBeVisible();
    expect(await page.locator("tbody tr").count()).toBeGreaterThan(0);
    if (phone) await targetsHold(page, "partial");
    // No results: a name no contact has, then «Xoá lọc» brings the rows back.
    await open(page);
    await page.getByLabel(`Lọc cột ${W.fullName}`).fill("zzzz");
    await expect(page.getByText(SAID.noResults)).toBeVisible();
    if (phone) await targetsHold(page, "no-results");
    await page.getByRole("button", { name: SAID.clearFilter }).first().click();
    await expect(row(page, OWN_OWNER.id)).toHaveCount(1);
    // Long text: the long name is cut in its cell, carries itself whole for hovering, and reads whole in the record.
    await page.getByLabel(`Lọc cột ${W.fullName}`).fill(`${W.seller} 40`);
    const long = cell(page, LONG.id, "Contact.fullName").locator('[data-slot="truncated-text"]');
    await expect(long).toHaveAttribute("data-cut", "true");
    await expect(long).toHaveAttribute("title", LONG.name);
    await open(page, "ListAgent", `&record=${LONG.id}`);
    await expect(record(page)).toBeVisible();
    await expect(page.getByRole("dialog").getByText(LONG.name).first()).toBeVisible();
    // Forbidden: the frame's sentence, no row, no region, no count.
    await page.goto("/contacts?role=CompanyAdmin");
    await pageReady(page);
    await expect(page.getByRole("heading", { name: SAID.forbidden })).toBeVisible();
    await expect(page.locator("tbody tr")).toHaveCount(0);
    await expect(page.locator('[data-slot="data-region"]')).toHaveCount(0);
    await expect(footCount(page)).toHaveCount(0);
    if (phone) await targetsHold(page, "forbidden");
  });

  test("bốn khổ, bảng trạng thái — hồ sơ: draft, sửa, conflict, offline", async ({
    page,
    context,
  }) => {
    const width = page.viewportSize()!;
    const phone = width.width < 768;
    // Draft: the six fields, and «Lưu liên hệ» alone at its foot, as a new unit has (row NQ-F).
    await open(page, "TeamLead", "&them=1");
    await expect(record(page)).toHaveAttribute("data-record-mode", "draft");
    for (const field of DRAFT_FIELDS)
      await expect(record(page).getByText(field, { exact: true }).first(), field).toBeVisible();
    const foot = page.getByRole("dialog", { name: new RegExp(label("NewContact")) });
    await expect(foot.getByRole("button", { name: SAID.cancel })).toHaveCount(0);
    await expect(foot.getByRole("button", { name: W.save })).toBeVisible();
    if (phone) await targetsHold(page, "draft");
    // Edit: the team lead's form has the member in charge; an empty name stays under its field.
    await open(page, "TeamLead", `&record=${OWN.id}`);
    await record(page).getByRole("button", { name: W.edit }).click();
    await expect(record(page)).toHaveAttribute("data-record-mode", "edit");
    await expect(record(page).locator('[data-edit-field="ownerMember"]')).toBeVisible();
    await record(page).getByLabel(W.fullName, { exact: true }).fill("");
    await page.getByRole("button", { name: W.save }).click();
    await expect(fieldError(page, W.fullName)).toHaveText(SAID.nameMissing);
    if (phone) await targetsHold(page, "edit");
    // Offline: the save says so, what was typed stays, and «Thử lại» sends it again once the network is back.
    await open(page, "TeamLead", `&record=${OWN.id}`);
    await record(page).getByRole("button", { name: W.edit }).click();
    await expect(record(page)).toHaveAttribute("data-record-mode", "edit");
    const notes = record(page).getByLabel(W.notes, { exact: true });
    await notes.fill("[Tên] ghi chú lúc mất mạng");
    const before = (await calls(page)).length;
    await context.setOffline(true);
    await page.getByRole("button", { name: W.save }).click();
    const offline = page.getByRole("dialog").getByRole("alert").filter({ hasText: SAID.offline });
    await expect(offline).toBeVisible();
    await expect(offline).toContainText(SAID.offlineDetail);
    await expect(notes).toHaveValue("[Tên] ghi chú lúc mất mạng");
    expect(await calls(page)).toHaveLength(before);
    if (phone) await targetsHold(page, "offline");
    await context.setOffline(false);
    await offline.getByRole("button", { name: SAID.retry }).click();
    await expect(record(page)).toHaveAttribute("data-record-mode", "read");
    expect((await calls(page)).slice(before)).toEqual([`PATCH /api/v1/contacts/${OWN.id}`]);
    // Conflict: the record's edit opens, someone saves the same contact meanwhile (here its name in the grid's cell,
    // edited in place from 768 px), the typed notes stay, and the record's save meets the newer version. Below 768 px a
    // page has no second place to save the same contact: the two-session case of tests/e2e-db/lien-he.spec.ts holds it
    // at 360 and 414 («sửa — hai phiên trên điện thoại»).
    if (phone) return;
    await open(page, "TeamLead", `&record=${OWN.id}`);
    await record(page).getByRole("button", { name: W.edit }).click();
    await expect(record(page)).toHaveAttribute("data-record-mode", "edit");
    await record(page).getByLabel(W.notes, { exact: true }).fill("[Tên] ghi chú của tôi");
    const name = cell(page, OWN.id, "Contact.fullName");
    await name.click({ position: { x: 4, y: 4 } });
    await page.keyboard.press("F2");
    const editor = page.getByRole("textbox", { name: W.fullName, exact: true }).last();
    await editor.fill("[Tên] Đổi giữa chừng");
    await editor.press("Enter");
    await expect(name).toHaveText("[Tên] Đổi giữa chừng");
    // What the person typed in the record is still there when someone else's save lands.
    await expect(record(page).getByLabel(W.notes, { exact: true })).toHaveValue(
      "[Tên] ghi chú của tôi",
    );
    await page.getByRole("button", { name: W.save }).click();
    const conflict = record(page).locator('[data-slot="contact-conflict"]');
    await expect(conflict).toContainText(SAID.conflict);
    await expect(conflict.getByRole("button", { name: SAID.keepMine })).toBeVisible();
    await expect(conflict.getByRole("button", { name: SAID.useTheirs })).toBeVisible();
  });

  test("bốn khổ, bảng trạng thái — hộp: the «…» menu, merge, still an owner", async ({ page }) => {
    const phone = page.viewportSize()!.width < 768;
    await open(page, "TeamLead");
    if (phone) {
      await targetsHold(page, "grid");
      // Row BH-7: «Hiển thị» is 28 px tall with 44 px to a finger; without that area the same reading names it.
      await suaTrang(page, () => {
        const bare = document.createElement("style");
        bare.id = "bare-target";
        bare.textContent =
          '[data-slot="touch-target"][data-spill]::before { content: none !important; }';
        document.head.append(bare);
      });
      expect(await shortTargets(page)).toContain("display-menu «Hiển thị» 28px");
      await suaTrang(page, () => document.querySelector("#bare-target")!.remove());
    }
    await openMenu(page, OWN_OWNER.name);
    if (phone) await targetsHold(page, "menu");
    // Merge: pick the other, see what stays, «Gộp liên hệ».
    await page.getByRole("menuitem", { name: W.mergeWith }).click();
    const box = page.getByRole("dialog").filter({ hasText: C.merge.description(OWN_OWNER.name) });
    await expect(box).toBeVisible();
    await box
      .getByPlaceholder(C.merge.search)
      .fill(REMOVABLE.name.slice(0, -SAMPLE_NAME_SUFFIX.length));
    await expect(box).toContainText(SAID.notUndone);
    await box.getByRole("option", { name: REMOVABLE.name }).click();
    const preview = box.locator('[data-slot="contact-merge-preview"]');
    await expect(preview).toContainText(OWN_OWNER.name);
    await expect(preview).toContainText(`${W.seller}, ${W.buyer}`);
    await expect(preview).toContainText("•••• ••• 001, •••• ••• 042");
    await expect(box.getByRole("button", { name: W.merge })).toBeVisible();
    if (phone) await targetsHold(page, "merge");
    await page.keyboard.press("Escape");
    await expect(box).toBeHidden();
    // Still an owner: the confirmation gives way to why, and nothing is removed.
    await openMenu(page, OWN_OWNER.name);
    await page.getByRole("menuitem", { name: W.remove }).click();
    await expect(page.getByText(SAID.stillOwner)).toBeVisible();
    await expect(page.getByRole("dialog").getByRole("button", { name: W.remove })).toHaveCount(0);
    await expect(row(page, OWN_OWNER.id)).toHaveCount(1);
    // The record beside the grid from 768 px (a dialog that leaves the grid usable), over it below.
    await open(page, "TeamLead", `&record=${OWN_OWNER.id}`);
    await expect(record(page)).toBeVisible();
    await dungYen(page);
    const panel = await page.evaluate(() => {
      const aside = document
        .querySelector('[data-slot="contact-record"]')!
        .closest('[role="dialog"]');
      const cellAt = document.querySelector<HTMLElement>(
        'tbody td[data-col-id="Contact.fullName"]',
      );
      const r = cellAt?.getBoundingClientRect();
      const top = r ? document.elementFromPoint(r.left + 4, r.top + r.height / 2) : null;
      return {
        modal: aside?.getAttribute("aria-modal") ?? null,
        gridReachable: !!cellAt && !!top && cellAt.contains(top),
      };
    });
    if (phone) await targetsHold(page, "record");
    else expect(panel).toEqual({ modal: "false", gridReachable: true });
  });

  test("gộp — xem trước: the name kept, both numbers, both types, both units, and that it is not undone", async ({
    page,
  }, info) => {
    test.skip(info.project.name !== "1440", "1440");
    await open(page, "TeamLead");
    await openMenu(page, OWN_OWNER.name);
    await page.getByRole("menuitem", { name: W.mergeWith }).click();
    const box = page.getByRole("dialog").filter({ hasText: C.merge.description(OWN_OWNER.name) });
    await expect(box).toContainText(SAID.notUndone);
    await box
      .getByPlaceholder(C.merge.search)
      .fill(REMOVABLE.name.slice(0, -SAMPLE_NAME_SUFFIX.length));
    await box.getByRole("option", { name: REMOVABLE.name }).click();
    const preview = box.locator('[data-slot="contact-merge-preview"]');
    await expect(preview).toContainText(OWN_OWNER.name);
    await expect(preview).toContainText(W.seller);
    await expect(preview).toContainText(W.buyer);
    // Seller 01 keeps 0900 000 001 first, Buyer 02 0900 000 042: the preview shows both, masked.
    await expect(preview).toContainText("•••• ••• 001, •••• ••• 042");
    const units = (await preview.locator("dd").last().textContent()) ?? "";
    expect(units.split(", "), units).toHaveLength(2);
    expect(compact(await page.content())).not.toMatch(FULL_SAMPLE);
    expect(await calls(page)).toEqual([]);
  });

  for (const scheme of ["light", "dark"] as const)
    test(`axe (${scheme}): the grid, the record, the draft, the remove and the merge dialogs`, async ({
      page,
    }, info) => {
      test.setTimeout(90_000);
      test.skip(!TWO.has(info.project.name), "1440 and 360");
      await page.emulateMedia({ colorScheme: scheme });
      const check = async (what: string) => {
        // Below 768 px the record is a dialog over the page, drawn outside main: both are scanned.
        const r = await axe(page, "main", '[role="dialog"]');
        expect(
          r.violations.map((v) => `${v.id}: ${v.nodes[0]?.target}`),
          what,
        ).toEqual([]);
      };
      await open(page, "TeamLead");
      await check("luoi");
      await open(page, "TeamLead", `&record=${OWN_OWNER.id}`);
      await expect(record(page)).toBeVisible();
      await check("ho-so");
      await open(page, "TeamLead", "&them=1");
      await expect(record(page)).toHaveAttribute("data-record-mode", "draft");
      await check("ho-so-nhap");
      await open(page, "TeamLead");
      await openMenu(page, REMOVABLE.name);
      await page.getByRole("menuitem", { name: W.remove }).click();
      await expect(askBox(page)).toBeVisible();
      const remove = await axe(page, '[role="dialog"]');
      expect(
        remove.violations.map(
          (v) =>
            `${v.id}: ${v.nodes.map((n) => `${String(n.target)} ${n.failureSummary ?? ""}`).join(" | ")}`,
        ),
        "hop-xoa",
      ).toEqual([]);
      await page.keyboard.press("Escape");
      await openMenu(page, OWN_OWNER.name);
      await page.getByRole("menuitem", { name: W.mergeWith }).click();
      await expect(page.getByRole("dialog")).toBeVisible();
      const merge = await axe(page, '[role="dialog"]');
      expect(
        merge.violations.map((v) => `${v.id}: ${v.nodes.map((n) => String(n.target)).join(" | ")}`),
        "hop-gop",
      ).toEqual([]);
    });

  // SHOTS_DIR=<dir> saves the frames E9U looks at, and the Evidence Gate shows, at 360 and 1440: the grid light and
  // dark, the record read and being edited, the draft, the merge and remove dialogs, and a role that may not see it.
  test("ảnh cổng: the nine states of the Contacts screen, saved when SHOTS_DIR is set", async ({
    page,
  }, info) => {
    const dir = process.env["SHOTS_DIR"];
    test.skip(!dir, "only with SHOTS_DIR");
    test.skip(!TWO.has(info.project.name), "1440 and 360");
    mkdirSync(dir!, { recursive: true });
    const save = async (state: string) => {
      await dungYen(page);
      await chupAnh(page, { path: join(dir!, `E9U-${state}-${info.project.name}.png`) });
    };
    await page.emulateMedia({ colorScheme: "dark" });
    await open(page, "TeamLead");
    await save("luoi-toi");
    await page.emulateMedia({ colorScheme: "light" });
    await open(page, "TeamLead");
    // At 360 the grid scrolls sideways past the frozen name: the frame shows the number column, the point E9U reads
    // there (round 4 of row 13a, d-20261207T222224Z-58). At 1440 every column is in view already.
    await page
      .locator('td[data-col-id="custom.phone"]')
      .first()
      .evaluate((td) => {
        // Bring the cell's last three digits just past the frozen name column, so the frame shows them.
        let box: HTMLElement | null = td.parentElement;
        while (box && box.scrollWidth <= box.clientWidth) box = box.parentElement;
        const name = td.parentElement?.querySelector("td[data-pinned=start][data-last-col=start]");
        // A cell already in full view past the frozen name is left alone (1440): scrolling it would slide the
        // column's head under the frozen name (round 4 of row 13a, E9U at 1440).
        if (box && name) {
          const cell = td.getBoundingClientRect();
          const room = box.getBoundingClientRect();
          if (cell.left >= name.getBoundingClientRect().right && cell.right <= room.right) return;
        }
        const walker = document.createTreeWalker(td, NodeFilter.SHOW_TEXT);
        for (let node = walker.nextNode(); node; node = walker.nextNode()) {
          const at = (node.textContent ?? "").search(/\d{3}/);
          if (at < 0 || !box || !name) continue;
          const range = document.createRange();
          range.setStart(node, at);
          range.setEnd(node, at + 3);
          box.scrollLeft +=
            range.getBoundingClientRect().left - name.getBoundingClientRect().right - 4;
          return;
        }
      });
    await save("luoi");
    await open(page, "TeamLead", `&record=${OWN_OWNER.id}`);
    await expect(record(page)).toHaveAttribute("data-record-mode", "read");
    await save("ho-so");
    await record(page).getByRole("button", { name: W.edit }).click();
    await expect(record(page)).toHaveAttribute("data-record-mode", "edit");
    await save("ho-so-sua");
    await open(page, "TeamLead", "&them=1");
    await expect(record(page)).toHaveAttribute("data-record-mode", "draft");
    await save("nhap");
    await open(page, "TeamLead");
    await openMenu(page, OWN_OWNER.name);
    await page.getByRole("menuitem", { name: W.mergeWith }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await save("hop-gop");
    await open(page, "TeamLead");
    await openMenu(page, REMOVABLE.name);
    // The «…» open: «Xoá liên hệ» stands last, in red, after a line (the «…» rule of design/behaviors.md).
    await save("menu-mo");
    await page.getByRole("menuitem", { name: W.remove }).click();
    await expect(askBox(page)).toBeVisible();
    await save("hop-xoa");
    await page.goto("/contacts?role=CompanyAdmin");
    await pageReady(page);
    await expect(page.getByRole("heading", { name: FRAME_COPY.forbidden.title })).toBeVisible();
    await save("khong-quyen");
  });
});
