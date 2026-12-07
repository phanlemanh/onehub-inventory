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
  SAMPLE_BUYER_COUNT,
  SAMPLE_NAME_PREFIX,
  SAMPLE_NAME_SUFFIX,
} from "../../src/modules/contacts/sample";
import { CONTACTS_COPY as C } from "../../src/modules/contacts/ui/contacts-copy";
import { dungYen } from "./dung-yen";
import { regionReady } from "./phone-list";
import { chupAnh, pageReady, themKieu } from "./sua-trang";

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
const OTHERS = { id: sampleId(2), name: sampleName(W.seller, 2) };
/** Seller 03: the viewer's own (renamed in place). */
const OWN = { id: sampleId(3), name: sampleName(W.seller, 3) };
/** Buyer 02: the viewer's own, owner of no unit (removed). */
const REMOVABLE = { id: sampleId(42), name: sampleName(W.buyer, 2) };

const TWO = new Set(["360", "1440"]);
/** The WCAG levels the repository's axe checks hold (tests/e2e/frame.spec.ts). */
const AXE_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
/** Axe once every animation has finished: a dialog fading in reads as low contrast half way. */
const axe = async (page: Page, scope: string) => {
  await dungYen(page);
  return new AxeBuilder({ page })
    .withTags(AXE_TAGS)
    .include(scope)
    .exclude("nextjs-portal")
    .analyze();
};

/** The text with the separators a number may be written with taken out: «0900 000 012», «0900.000.012», «+84 900…». */
const compact = (text: string) => text.replace(/[\s.\-\u00a0]/g, "").replace(/\+84/g, "0");
const holds = (text: string, number: string) => compact(text).includes(compact(number));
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
  test("digit scan: the positive controls are caught, the masked line is not", () => {
    expect(holds("gọi 0900 000 001", "0900000001")).toBe(true);
    expect(holds("+84 900 000 001", "0900000001")).toBe(true);
    expect(holds("0900.000.001", "0900000001")).toBe(true);
    expect(holds("•••• ••• 001", "0900000001")).toBe(false);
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
    const want = Array.from({ length: SAMPLE_BUYER_COUNT }, (_, i) => sampleName(W.buyer, i + 1));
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
    // Ten buyers and the two sellers who also buy (Seller 05, 06), written before.
    expect(types).toHaveLength(SAMPLE_BUYER_COUNT + 2);
    for (const t of types) expect(t).toContain(W.buyer);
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
    await expect(record(page).getByRole("button", { name: W.reveal })).toHaveCount(0);
    expect(compact(await page.content())).not.toMatch(FULL_SAMPLE);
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
    await expect(record(page).getByText(C.nameMissing)).toBeVisible();
    await expect(record(page).getByText(C.phoneInvalid)).toBeVisible();
    await expect(phone).toHaveValue("090");
    expect(await calls(page)).toEqual([]);

    const NAME = "[Tên] Khách 01";
    await record(page).getByLabel(W.fullName, { exact: true }).fill(NAME);
    await record(page).getByRole("checkbox", { name: W.buyer }).click();
    await phone.fill("0900 000 099");
    await page.getByRole("button", { name: W.save }).click();
    await expect(record(page)).toHaveAttribute("data-record-mode", "read");
    expect(await calls(page)).toEqual(["POST /api/v1/contacts"]);
    const notice = page.locator("[data-sonner-toast]").filter({ hasText: C.added(NAME) });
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
    await expect(record(page).getByText(C.numberTaken(OWN_OWNER.name))).toBeVisible();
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
    await expect(ask).toContainText(C.removeWhat);
    await ask.getByRole("button", { name: FRAME_COPY.confirm.cancel }).click();
    expect(await calls(page)).toEqual([]);
    await openMenu(page, REMOVABLE.name);
    await page.getByRole("menuitem").last().click();
    await expect(row(page, REMOVABLE.id)).toHaveCount(1);
    await askBox(page).getByRole("button", { name: W.remove }).click();
    await expect(row(page, REMOVABLE.id)).toHaveCount(0);
    expect(await calls(page)).toEqual([`DELETE /api/v1/contacts/${REMOVABLE.id}`]);
    const notice = page
      .locator("[data-sonner-toast]")
      .filter({ hasText: C.removed(REMOVABLE.name) });
    await expect(notice).toBeVisible();
    await expect(notice.getByRole("button", { name: FRAME_COPY.undo })).toHaveCount(0);

    await openMenu(page, OWN_OWNER.name);
    await page.getByRole("menuitem", { name: W.remove }).click();
    await expect(page.getByText(C.stillOwner.why(OWN_OWNER.name, 2))).toBeVisible();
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

  for (const scheme of ["light", "dark"] as const)
    test(`axe (${scheme}): the grid, the record, the draft, the remove and the merge dialogs`, async ({
      page,
    }, info) => {
      test.skip(!TWO.has(info.project.name), "1440 and 360");
      await page.emulateMedia({ colorScheme: scheme });
      const check = async (what: string) => {
        const r = await axe(page, "main");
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
