// decision:wcag-aa
// decision:no-sideways-scroll
// decision:theme-modes
// decision:test-screen-sizes
// Row 18b (sua-go-xoa-du-lieu, _acceptance/sua-go-xoa-du-lieu/evals.yaml E1, E6, E7, E10, E10U) on the sample company —
// no database. The Contacts screen's sample door counts what it was asked in window.__sampleContactCalls, the owner
// part's sample door in window.__sampleOwnerCalls (method and path, never what was typed). Removing a unit has no
// sample door: it sends its DELETE over the network (record-parts/more.tsx), so these cases answer it with page.route
// and count what reached the route. What needs a server — the request bodies, the database rows, real roles, the logs,
// two sessions — is tests/e2e-db/sua-go-xoa-du-lieu.spec.ts. The sample owner door lists one owner erased on request, as a
// second line on the last unit the viewer keeps (owner-door.tsx), so ST-inventory-chu-nha-da-xoa is measured here too.
import { existsSync, mkdirSync } from "node:fs";
import { join } from "node:path";

import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page, type Route } from "@playwright/test";

import type { Role } from "../../src/generated/ontology";
import { label } from "../../src/modules/company-config";
import { SAMPLE_NAME_PREFIX, SAMPLE_NAME_SUFFIX } from "../../src/modules/contacts/sample";
import { OWNER_COPY } from "../../src/modules/contacts/ui/owner-copy";
import { RECORD_COPY } from "../../src/modules/listings/ui/record-copy";
import { dungYen, pressAnswer } from "./dung-yen";
import { regionReady } from "./phone-list";
import { chupAnh, pageReady, themKieu } from "./sua-trang";

/** The empty number field's hint (the Contacts form of row 13a, reused by the owner edit). */
const PHONE_PLACEHOLDER = "0900 000 000";
const W = {
  erase: label("EraseContactPersonalData"),
  requestedOn: label("EraseRequestedOn"),
  discard: label("DiscardChanges"),
  fullName: label("ContactFullName"),
  buyer: label("Buyer"),
  seller: label("Seller"),
  removeListing: label("RemoveListing"),
  unit: label("Unit"),
  edit: label("Edit"),
  reveal: label("RevealOwnerPhone"),
  removeOwner: label("RemoveListingOwner"),
  ownerName: label("OwnerName"),
  ownerPhone: label("OwnerPhone"),
};

/**
 * What the screen says in each new state of the state table (design.md §3) and the flows of AC-1 and AC-7, written here
 * before the test and not read from the copy files under test.
 */
const SAID = {
  eraseTitle: "Xoá tên và số theo yêu cầu?",
  notUndone: "Việc này không hoàn tác được.",
  notesReminder:
    "Ghi chú cuộc gọi không sửa hay xoá được, nên có thể còn tên hay số của người này.",
  dateAfterToday: "Ngày nhận yêu cầu không được sau hôm nay.",
  erased: "Đã xoá tên và số theo yêu cầu.",
  cancel: "Thôi",
  save: "Lưu",
  removeTitle: "Bạn chắc muốn xoá căn?",
  removeWhat: (unit: string) => `${unit} rời Bảng hàng; sàn vẫn ghi ai xoá và lúc nào.`,
  removed: (unit: string) => `Đã xoá căn ${unit}.`,
  undo: "Hoàn tác",
  erasedOwner: "Xoá theo yêu cầu",
};

const sampleName = (type: string, n: number) =>
  `${SAMPLE_NAME_PREFIX} ${type} ${String(n).padStart(2, "0")}${SAMPLE_NAME_SUFFIX}`;
const sampleContactId = (n: number) =>
  `4d415500-0003-4000-8000-${n.toString(16).padStart(12, "0")}`;
const sampleListingId = (n: number) =>
  `4d415500-0001-4000-8000-${n.toString(16).padStart(12, "0")}`;

/** Buyer 02: a sample contact the viewer keeps, owner of no unit, first number 0900 000 042. */
const ERASABLE = { id: sampleContactId(42), name: sampleName(W.buyer, 2), tail: "042" };
/** Seller 01: the viewer's own, owner of two units. */
const OWN_OWNER = { id: sampleContactId(1), name: sampleName(W.seller, 1) };
/** A sample listing the stand-in agent keeps, on offer (Active), unit 0503. */
const KEPT = { id: sampleListingId(0x1a), unit: "0503" };
/** A sample listing the stand-in agent keeps with two sample owners (Hold), unit 0902. */
const WITH_OWNERS = { id: sampleListingId(0x15), unit: "0902" };
/**
 * The last sample listing the stand-in agent keeps, unit 1301: its named owner, Seller 16, first; then the owner erased
 * on request, with no name, no number and no «…» (sampleOwnerDoor, row 18b E10).
 */
const WITH_ERASED = { id: sampleListingId(0x38), unit: "1301", owner: sampleName(W.seller, 16) };
/** A sample listing another agent keeps (Active). */
const OTHERS = { id: sampleListingId(0x02), unit: "1101" };
/** A sold sample listing (Closed) another agent keeps. */
const SOLD = { id: sampleListingId(0x09), unit: "0606" };
/** A number no sample contact has (tests/e2e/so-chu-nha.spec.ts), so an edit may add it. */
const NEW_PHONE = "0900 000 099";
const NEW_NAME = "[Tên] Chủ 01 Mới";

const TWO = new Set(["360", "1440"]);
// The record's folder is named only on the line that reads the capture flag (tests/canh-ho-so.test.ts).
const PAIRS =
  process.env["SUA_GO_XOA_ANH"] && join("_acceptance", "sua-go-xoa-du-lieu", "evidence");
const PHONE_BELOW = 768;
/** The WCAG levels the repository's axe checks hold (tests/e2e/frame.spec.ts). */
const AXE_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

/** A day in Vietnam (UTC+7), `days` from today, as YYYY-MM-DD: the date field's own day. */
function vnDay(days: number): string {
  return new Date(Date.now() + 7 * 3_600_000 + days * 86_400_000).toISOString().slice(0, 10);
}

async function openContacts(page: Page, role: Role = "TeamLead"): Promise<void> {
  await page.goto(`/contacts?role=${role}`);
  await regionReady(page);
  await pageReady(page);
  await themKieu(page, { content: "nextjs-portal { display: none !important; }" });
}

async function openRecord(page: Page, id: string, role: Role = "ListAgent"): Promise<void> {
  await page.goto(`/inventory?role=${role}&record=${id}`);
  await regionReady(page);
  await pageReady(page);
  await expect(page.locator('[data-slot="listing-record"]')).toBeVisible();
  await themKieu(page, { content: "nextjs-portal { display: none !important; }" });
}

const contactCalls = (page: Page) =>
  page.evaluate(
    () => (window as unknown as { __sampleContactCalls?: string[] }).__sampleContactCalls ?? [],
  );
const ownerWrites = async (page: Page) =>
  (
    await page.evaluate(
      () => (window as unknown as { __sampleOwnerCalls?: string[] }).__sampleOwnerCalls ?? [],
    )
  ).filter((c) => !c.startsWith("GET "));

const row = (page: Page, id: string) => page.locator(`tbody tr[data-row-id="${id}"]`);
const eraseBox = (page: Page) => page.locator('[data-slot="contact-erase"]');
const dayInput = (page: Page) => eraseBox(page).getByLabel(W.requestedOn, { exact: true });
const notice = (page: Page, text: string) =>
  page.locator("[data-sonner-toast]").filter({ hasText: text });

/** Opens a contact's «…» on the grid: the name filter brings its row into view first. */
async function contactMenu(page: Page, name: string): Promise<void> {
  await page.getByLabel(`Lọc cột ${W.fullName}`).fill(name);
  await page
    .getByRole("button", { name: `Việc với ${name}` })
    .first()
    .click();
  await expect(page.getByRole("menu")).toBeVisible();
}

/** Opens the erase dialog of `name` and waits for it to stand still. */
async function openErase(page: Page, name = ERASABLE.name): Promise<void> {
  await contactMenu(page, name);
  await page.getByRole("menuitem", { name: W.erase }).click();
  await expect(eraseBox(page)).toBeVisible();
  await dungYen(page);
}

const recordMore = (page: Page, unit: string) =>
  page
    .locator('[data-slot="record-more"]')
    .getByRole("button", { name: RECORD_COPY.moreOn(W.unit, unit) });
const confirmBox = (page: Page) => page.locator('[data-slot="confirm-change"]');

/** Opens the record head's «…» and asks to remove the unit. */
async function askRemove(page: Page, unit: string): Promise<void> {
  await recordMore(page, unit).click();
  await expect(page.getByRole("menu")).toBeVisible();
  await page.getByRole("menuitem", { name: W.removeListing }).click();
  await expect(confirmBox(page)).toBeVisible();
  await dungYen(page);
}

/**
 * The sample company has no remove-unit door: every DELETE /api/v1/listings/<id> is answered here with 204, and the
 * bodies that reached the route are kept, so a case counts the requests and reads the version each carried.
 */
async function answerRemovals(
  page: Page,
): Promise<{ method: string; path: string; body: unknown }[]> {
  const seen: { method: string; path: string; body: unknown }[] = [];
  await page.route(/\/api\/v1\/listings\/[^/?]+$/, async (route: Route) => {
    const req = route.request();
    if (req.method() !== "DELETE") return route.fallback();
    seen.push({
      method: req.method(),
      path: new URL(req.url()).pathname,
      body: req.postDataJSON() as unknown,
    });
    return route.fulfill({ status: 204, body: "" });
  });
  return seen;
}

/** Closes the dialog in view with Escape, as a person does, and waits until it is gone. */
async function closeOpen(page: Page, box: Locator): Promise<void> {
  await page.keyboard.press("Escape");
  await expect(box).toBeHidden();
}

/** The same for the erase dialog once its day was changed: typed input is asked about before it is dropped. */
async function closeChanged(page: Page): Promise<void> {
  await page.keyboard.press("Escape");
  await pressAnswer(page.getByRole("alertdialog").getByRole("button", { name: W.discard }));
  await expect(eraseBox(page)).toBeHidden();
}

/** The date error's place: right under its field, however wide the screen. */
async function errorUnderDate(page: Page): Promise<void> {
  const error = eraseBox(page).locator('[data-slot="field-missing"]');
  await expect(error).toHaveText(SAID.dateAfterToday);
  const field = (await dayInput(page).boundingBox())!;
  const under = (await error.boundingBox())!;
  expect(under.y, "lỗi nằm dưới ô ngày").toBeGreaterThanOrEqual(field.y + field.height - 1);
  expect(under.y - (field.y + field.height), "lỗi nằm ngay dưới ô ngày").toBeLessThan(24);
}

const ownerPart = (page: Page) => page.locator('[data-slot="record-owner"]');
const ownerLines = (page: Page) => ownerPart(page).locator('[data-slot="owner-line"]');
const ownerEdit = (page: Page) => ownerPart(page).locator('[data-slot="owner-edit"]');
/** The part's head, where «Thôi» and «Lưu» of either job stand (row NQ-F). */
const OWNER_HEAD = '[data-slot="record-owner"] [data-slot="record-section-header"]';
const ownerHead = (page: Page) => page.locator(OWNER_HEAD);

/** ST-inventory-chu-nha-da-xoa on WITH_ERASED: the named line as before, then the erased line with nothing to do. */
async function openErasedOwner(page: Page): Promise<void> {
  await openRecord(page, WITH_ERASED.id);
  await ownerPart(page).scrollIntoViewIfNeeded();
  const lines = ownerLines(page);
  await expect(lines).toHaveCount(2);
  const named = lines.first();
  await expect(named.locator("span").first()).toHaveText(WITH_ERASED.owner);
  await expect(named.locator('[data-slot="owner-phone"]')).toHaveCount(1);
  await expect(named.getByRole("button")).toHaveCount(1);
  const erased = lines.last();
  await expect(erased.locator("span").first()).toHaveText(SAID.erasedOwner);
  await expect(erased.locator('[data-slot="owner-phone"]')).toHaveCount(0);
  await expect(erased.getByRole("button")).toHaveCount(0);
  await expect(erased).not.toContainText(/\d{3}/);
}

async function firstOwnerName(page: Page): Promise<string> {
  return (await ownerLines(page).first().locator("span").first().textContent())!.trim();
}

/** Opens the edit of the first owner of the record: its «…», then «Sửa». */
async function openOwnerEdit(page: Page): Promise<string> {
  const name = await firstOwnerName(page);
  await ownerPart(page)
    .getByRole("button", { name: OWNER_COPY.moreOn(name) })
    .click();
  await expect(page.getByRole("menu")).toBeVisible();
  await page.getByRole("menuitem", { name: W.edit }).click();
  await expect(ownerEdit(page)).toBeVisible();
  await dungYen(page);
  return name;
}

/**
 * What runs past its box in `scope`: the page scrolling sideways, and every element whose text is wider than the
 * element and not cut on purpose (an ellipsis or a hidden overflow). Empty when nothing spills.
 */
async function spills(page: Page, scope: string): Promise<string[]> {
  await dungYen(page);
  return page.evaluate((sel) => {
    const out: string[] = [];
    const doc = document.documentElement;
    if (doc.scrollWidth > doc.clientWidth + 1)
      out.push(`trang cuộn ngang ${doc.scrollWidth - doc.clientWidth}px`);
    const root = document.querySelector(sel);
    if (!root) return [`không thấy ${sel}`];
    const box = root.getBoundingClientRect();
    if (box.left < -1 || box.right > doc.clientWidth + 1)
      out.push(`${sel} ra ngoài cửa sổ: ${Math.round(box.left)}–${Math.round(box.right)}`);
    for (const el of root.querySelectorAll<HTMLElement>("*")) {
      if (!el.checkVisibility()) continue;
      const own = [...el.childNodes].some(
        (n) => n.nodeType === Node.TEXT_NODE && (n.textContent ?? "").trim() !== "",
      );
      if (!own) continue;
      const style = getComputedStyle(el);
      if (style.overflowX !== "visible" || style.textOverflow === "ellipsis") continue;
      if (el.scrollWidth > el.clientWidth + 1)
        out.push(`chữ tràn: «${(el.textContent ?? "").trim().slice(0, 40)}»`);
      const r = el.getBoundingClientRect();
      if (r.right > box.right + 1 || r.left < box.left - 1)
        out.push(`chữ ra ngoài hộp: «${(el.textContent ?? "").trim().slice(0, 40)}»`);
    }
    return out;
  }, scope);
}

/** Heights of the dialog's own buttons and fields, for the 44 px rule below 768 px (E10). */
async function shortControls(page: Page, scope: string): Promise<string[]> {
  return page.evaluate((sel) => {
    const out: string[] = [];
    const root = document.querySelector(sel);
    for (const el of root?.querySelectorAll<HTMLElement>("button, input") ?? []) {
      if (!el.checkVisibility()) continue;
      const own = el.getBoundingClientRect();
      if (own.width < 2 || own.height < 2) continue;
      const target = el.closest('[data-slot="touch-target"]')?.getBoundingClientRect().height ?? 0;
      const height = Math.max(own.height, target);
      if (height < 44 - 0.5)
        out.push(
          `${el.tagName.toLowerCase()} «${el.getAttribute("aria-label") ?? (el.textContent ?? "").trim()}» ${Math.round(height)}px`,
        );
    }
    return out.sort();
  }, scope);
}

/**
 * The shared blocks' buttons under 44 px on a phone, pinned by name and size as tests/e2e/lien-he.spec.ts pins them
 * (G-0812-16, do-nut-44.md): the form dialog's foot and corner (as the merge dialog of row 13a), and the shared
 * confirmation's foot (as the owner removal of row 13). One more, one fewer or another size is red. The owner edit is
 * this row's own form (owner-part.tsx): nothing of it is pinned, every button of it holds 44 px.
 */
const SHARED_SHORT: Record<string, readonly string[]> = {
  "erase-confirm": [
    `button «${SAID.cancel}» 32px`,
    `button «${W.erase}» 32px`,
    "button «Đóng» 28px",
  ],
  "xoa-can-confirm": [`button «${SAID.cancel}» 32px`, `button «${W.removeListing}» 32px`],
  "sua-chu-nha": [],
};

async function targetsHold(page: Page, scope: string, state: string, scheme: string) {
  expect
    .soft(await shortControls(page, scope), `${state} ${scheme}: nút dưới 44 px`)
    .toEqual([...(SHARED_SHORT[state] ?? [])].sort());
}

const axe = async (page: Page, scope: string) => {
  // The pointer leaves the button it just pressed: a hover shade is not the state measured here.
  await page.mouse.move(0, 0);
  await dungYen(page);
  return new AxeBuilder({ page })
    .withTags(AXE_TAGS)
    .include(scope)
    .exclude("nextjs-portal")
    .analyze();
};
/** Axe's serious and critical findings, one line each. */
const serious = (r: Awaited<ReturnType<typeof axe>>) =>
  r.violations
    .filter((v) => v.impact === "serious" || v.impact === "critical")
    .map((v) => `${v.id}: ${v.nodes.map((n) => String(n.target)).join(" | ")}`);

test.describe("sua-go-xoa-du-lieu (sàn mẫu)", () => {
  test("xoá tên và số: last and red in a team lead's «…»; Thôi, Esc and Enter send nothing; a day after today stays under its field; one POST, the row leaves", async ({
    page,
  }, info) => {
    test.skip(!TWO.has(info.project.name), "1440 and 360");
    await openContacts(page);
    // The whole list is counted without a filter, before and after: a name filter would hide an emptied row too, and
    // the grid draws the rows in view only.
    const listed = async () =>
      Number(await page.locator("[aria-rowcount]").first().getAttribute("aria-rowcount"));
    const before = await listed();
    expect(before).toBeGreaterThan(1);
    await contactMenu(page, ERASABLE.name);
    await expect(row(page, ERASABLE.id)).toHaveCount(1);
    const items = page.getByRole("menuitem");
    await expect(items.last()).toHaveText(W.erase);
    await expect(items.last()).toHaveAttribute("data-variant", "destructive");
    await items.last().click();
    const box = eraseBox(page);
    await expect(box).toBeVisible();
    await expect(box.getByRole("heading")).toHaveText(SAID.eraseTitle);
    await expect(box).toContainText(ERASABLE.name);
    await expect(box).toContainText(`•••• ••• ${ERASABLE.tail}`);
    await expect(box).toContainText(SAID.notUndone);
    await expect(box).toContainText(SAID.notesReminder);
    await expect(dayInput(page)).toHaveValue(vnDay(0));
    // The dialog opens on «Thôi» (an act that cannot be undone): Enter presses «Thôi», never the erase.
    await expect(box.getByRole("button", { name: SAID.cancel })).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(box).toBeHidden();
    expect(await contactCalls(page)).toEqual([]);
    // Esc is «Thôi».
    await openErase(page);
    await page.keyboard.press("Escape");
    await expect(box).toBeHidden();
    expect(await contactCalls(page)).toEqual([]);
    // «Thôi» pressed.
    await openErase(page);
    await box.getByRole("button", { name: SAID.cancel }).click();
    await expect(box).toBeHidden();
    expect(await contactCalls(page)).toEqual([]);

    // Tomorrow: the error under the date field, nothing sent, the dialog stays.
    await openErase(page);
    await dayInput(page).fill(vnDay(1));
    await pressAnswer(box.getByRole("button", { name: W.erase }));
    await errorUnderDate(page);
    expect(await contactCalls(page)).toEqual([]);

    // Yesterday: one POST …/erase, the row leaves the grid, the notice has no undo.
    // Same person, same version: the button was read before the day error, so it takes this press at once (row NQ-B).
    await dayInput(page).fill(vnDay(-1));
    await box.getByRole("button", { name: W.erase }).click();
    await expect(box).toBeHidden();
    expect(await contactCalls(page)).toEqual([`POST /api/v1/contacts/${ERASABLE.id}/erase`]);
    await expect(row(page, ERASABLE.id)).toHaveCount(0);
    await page.getByLabel(`Lọc cột ${W.fullName}`).fill("");
    await expect.poll(listed, "bớt đúng một dòng").toBe(before - 1);
    await expect(notice(page, SAID.erased)).toBeVisible();
    await expect(notice(page, SAID.erased).getByRole("button", { name: SAID.undo })).toHaveCount(0);
  });

  test("xoá tên và số: a list agent and a buyer agent get no such item in «…»", async ({
    page,
  }, info) => {
    test.skip(!TWO.has(info.project.name), "1440 and 360");
    // S4-r1 t19, S4-r6 t15: written before, who has a «…» on this row; a role without one has nothing to do there. The
    // row is waited for first, and each role is measured against its own line, so neither can be skipped.
    const HAS_MENU = { ListAgent: true, BuyerAgent: true } as const;
    for (const role of ["ListAgent", "BuyerAgent"] as const) {
      await openContacts(page, role);
      await page.getByLabel(`Lọc cột ${W.fullName}`).fill(OWN_OWNER.name);
      await expect(page.getByText(OWN_OWNER.name, { exact: true }).first(), role).toBeVisible();
      const more = page.getByRole("button", { name: `Việc với ${OWN_OWNER.name}` }).first();
      await expect(more, role).toHaveCount(HAS_MENU[role] ? 1 : 0);
      if (!HAS_MENU[role]) continue;
      await more.click();
      await expect(page.getByRole("menu"), role).toBeVisible();
      await expect(page.getByRole("menuitem").first(), role).toBeVisible();
      await expect(page.getByRole("menuitem", { name: W.erase }), role).toHaveCount(0);
      await page.keyboard.press("Escape");
      // Read for each role: opening the page again starts the list of calls anew.
      expect(await contactCalls(page), role).toEqual([]);
    }
  });

  test("sửa chủ nhà: «Sửa» between «Hiện số» and «Gỡ khỏi căn»; Thôi sends nothing; Lưu is one PATCH and the part shows the new name", async ({
    page,
  }, info) => {
    test.skip(!TWO.has(info.project.name), "1440 and 360");
    await openRecord(page, WITH_OWNERS.id);
    const name = await firstOwnerName(page);
    await ownerPart(page)
      .getByRole("button", { name: OWNER_COPY.moreOn(name) })
      .click();
    await expect(page.getByRole("menuitem")).toHaveText([W.reveal, W.edit, W.removeOwner]);
    await page.getByRole("menuitem", { name: W.edit }).click();
    await expect(ownerEdit(page)).toBeVisible();
    const contact = await ownerEdit(page).getAttribute("data-owner");
    expect(contact).toBeTruthy();
    // Opening the edit shows the numbers as they are, through the contact's reveal (row 13a): one POST, no save.
    const reveal = (await ownerWrites(page)).filter((c) => c.endsWith("/reveal"));
    expect(reveal).toHaveLength(1);
    const nameInput = ownerEdit(page).getByLabel(W.ownerName, { exact: true });
    await expect(nameInput).toHaveValue(name);
    await nameInput.fill("[Tên] Bỏ dở");
    await ownerHead(page).getByRole("button", { name: SAID.cancel }).click();
    // Row NQ-B: a typed name is asked about first, then dropped (decision:leave-unsaved-asks).
    const asked = page.getByRole("alertdialog", { name: "Bỏ thay đổi?" });
    await expect(asked).toBeVisible();
    await expect(nameInput).toHaveValue("[Tên] Bỏ dở");
    await pressAnswer(asked.getByRole("button", { name: "Bỏ thay đổi" }));
    await expect(ownerEdit(page)).toHaveCount(0);
    expect((await ownerWrites(page)).filter((c) => c.startsWith("PATCH "))).toEqual([]);
    await expect(ownerLines(page).first()).toContainText(name);

    await openOwnerEdit(page);
    await ownerEdit(page).getByLabel(W.ownerName, { exact: true }).fill(NEW_NAME);
    await ownerEdit(page).getByRole("button", { name: "Thêm số" }).click();
    await ownerEdit(page).getByPlaceholder(PHONE_PLACEHOLDER).last().fill(NEW_PHONE);
    const before = (await ownerWrites(page)).length;
    await ownerHead(page).getByRole("button", { name: SAID.save }).click();
    await expect(ownerEdit(page)).toHaveCount(0);
    const after = (await ownerWrites(page)).slice(before);
    expect(after.filter((c) => c.startsWith("PATCH "))).toHaveLength(1);
    expect(after.filter((c) => c.startsWith("PATCH "))[0]).toMatch(
      /^PATCH \/api\/v1\/contacts\/[0-9a-f-]+$/,
    );
    await expect(ownerLines(page).filter({ hasText: NEW_NAME })).toHaveCount(1);
    await expect(ownerLines(page).filter({ hasText: name })).toHaveCount(0);
  });

  test("xoá căn: last and red in the record head's «…»; Thôi sends nothing; one DELETE with the version; the record closes", async ({
    page,
  }, info) => {
    test.skip(!TWO.has(info.project.name), "1440 and 360");
    const removals = await answerRemovals(page);
    await openRecord(page, KEPT.id);
    await recordMore(page, KEPT.unit).click();
    const items = page.getByRole("menuitem");
    await expect(items.last()).toHaveText(W.removeListing);
    await expect(items.last()).toHaveAttribute("data-variant", "destructive");
    await expect(page.getByRole("menuitem", { name: W.removeListing })).toHaveCount(1);
    await items.last().click();
    const box = confirmBox(page);
    await expect(box.getByRole("heading")).toHaveText(SAID.removeTitle);
    await expect(box.locator('[data-part="what"]')).toHaveText(SAID.removeWhat(KEPT.unit));
    await expect(box.getByRole("button")).toHaveText([SAID.cancel, W.removeListing]);
    await box.getByRole("button", { name: SAID.cancel }).click();
    await expect(box).toBeHidden();
    expect(removals).toEqual([]);

    await askRemove(page, KEPT.unit);
    await pressAnswer(confirmBox(page).getByRole("button", { name: W.removeListing }));
    await expect(page.locator('[data-slot="listing-record"]')).toHaveCount(0);
    expect(removals).toEqual([
      { method: "DELETE", path: `/api/v1/listings/${KEPT.id}`, body: { version: 1 } },
    ]);
    await expect(notice(page, SAID.removed(KEPT.unit))).toBeVisible();
    await expect(
      notice(page, SAID.removed(KEPT.unit)).getByRole("button", { name: SAID.undo }),
    ).toHaveCount(0);
  });

  test("xoá căn: not on a unit another agent keeps, nor on a sold one; a team lead gets it on the other's unit", async ({
    page,
  }, info) => {
    test.skip(!TWO.has(info.project.name), "1440 and 360");
    const removals = await answerRemovals(page);
    const itemsOf = async (unit: string): Promise<string[]> => {
      // S4-r7 t11: the «…» is there on all three (they can add a unit), so «no such item» is read off an open menu.
      const more = recordMore(page, unit);
      await expect(more, unit).toHaveCount(1);
      await more.click();
      await expect(page.getByRole("menu")).toBeVisible();
      const texts = await page.getByRole("menuitem").allTextContents();
      await page.keyboard.press("Escape");
      return texts.map((t) => t.trim());
    };
    await openRecord(page, OTHERS.id, "ListAgent");
    expect(await itemsOf(OTHERS.unit), "căn người khác giữ").not.toContain(W.removeListing);
    await openRecord(page, SOLD.id, "TeamLead");
    expect(await itemsOf(SOLD.unit), "căn đã bán").not.toContain(W.removeListing);
    await openRecord(page, OTHERS.id, "TeamLead");
    expect(await itemsOf(OTHERS.unit), "trưởng nhóm").toContain(W.removeListing);
    expect(removals).toEqual([]);
  });

  // E10, the four new states of the state table the sample company can open, at every width, light and dark: each says
  // its sentence, written above before the test; nothing runs past its box and the page never scrolls sideways; the
  // erase dialog opens on «Thôi» and Esc closes it with nothing sent; below 768 px the dialogs' buttons are 44 px.
  test("bốn khổ: the erase dialog, its date error, the remove-unit question, the owner edit and the erased owner, light and dark", async ({
    page,
  }) => {
    test.setTimeout(120_000);
    const phone = page.viewportSize()!.width < PHONE_BELOW;
    const removals = await answerRemovals(page);
    for (const scheme of ["light", "dark"] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      // ST-contacts-erase-confirm.
      await openContacts(page);
      await openErase(page);
      const box = eraseBox(page);
      await expect(box.getByRole("heading")).toHaveText(SAID.eraseTitle);
      await expect(box).toContainText(SAID.notUndone);
      await expect(box).toContainText(SAID.notesReminder);
      await expect(box).toContainText(ERASABLE.name);
      await expect(box).toContainText(`•••• ••• ${ERASABLE.tail}`);
      await expect(box.getByText(W.requestedOn, { exact: true })).toBeVisible();
      await expect(box.getByRole("button", { name: SAID.cancel })).toBeFocused();
      expect(await spills(page, '[data-slot="contact-erase"]'), `erase-confirm ${scheme}`).toEqual(
        [],
      );
      if (phone) await targetsHold(page, '[data-slot="contact-erase"]', "erase-confirm", scheme);
      // ST-contacts-erase-date-error.
      await dayInput(page).fill(vnDay(1));
      await pressAnswer(box.getByRole("button", { name: W.erase }));
      await errorUnderDate(page);
      expect(
        await spills(page, '[data-slot="contact-erase"]'),
        `erase-date-error ${scheme}`,
      ).toEqual([]);
      await closeChanged(page);
      expect(await contactCalls(page)).toEqual([]);

      // ST-inventory-xoa-can-confirm.
      await openRecord(page, KEPT.id);
      await askRemove(page, KEPT.unit);
      await expect(confirmBox(page).getByRole("heading")).toHaveText(SAID.removeTitle);
      await expect(confirmBox(page).locator('[data-part="what"]')).toHaveText(
        SAID.removeWhat(KEPT.unit),
      );
      await expect(
        confirmBox(page).getByRole("button", { name: SAID.cancel }),
        `xoa-can-confirm ${scheme}: tiêu điểm ở «Thôi»`,
      ).toBeFocused();
      expect(
        await spills(page, '[data-slot="confirm-change"]'),
        `xoa-can-confirm ${scheme}`,
      ).toEqual([]);
      if (phone) await targetsHold(page, '[data-slot="confirm-change"]', "xoa-can-confirm", scheme);
      await page.keyboard.press("Escape");
      await expect(confirmBox(page)).toBeHidden();
      expect(removals, `xoa-can-confirm ${scheme}: Esc không gửi gì`).toEqual([]);
      await expect(page.locator('[data-slot="listing-record"]')).toBeVisible();

      // ST-inventory-sua-chu-nha.
      await openRecord(page, WITH_OWNERS.id);
      await openOwnerEdit(page);
      await expect(ownerHead(page).getByRole("button", { name: SAID.cancel })).toBeVisible();
      await expect(ownerHead(page).getByRole("button", { name: SAID.save })).toBeVisible();
      expect(await spills(page, '[data-slot="record-owner"]'), `sua-chu-nha ${scheme}`).toEqual([]);
      if (phone)
        for (const at of ['[data-slot="owner-edit"]', OWNER_HEAD])
          await targetsHold(page, at, "sua-chu-nha", scheme);

      // ST-inventory-chu-nha-da-xoa.
      await openErasedOwner(page);
      expect(await spills(page, '[data-slot="record-owner"]'), `chu-nha-da-xoa ${scheme}`).toEqual(
        [],
      );
      expect(await ownerWrites(page), `chu-nha-da-xoa ${scheme}`).toEqual([]);
    }
  });

  for (const scheme of ["light", "dark"] as const)
    test(`axe (${scheme}): the erase dialog, its date error, the remove-unit question, the owner edit and the erased owner`, async ({
      page,
    }) => {
      // Every width of the repository (AC-10): axe runs where «bốn khổ» measures.
      test.setTimeout(120_000);
      await page.emulateMedia({ colorScheme: scheme });
      await answerRemovals(page);
      await openContacts(page);
      await openErase(page);
      expect(serious(await axe(page, '[data-slot="contact-erase"]')), "erase-confirm").toEqual([]);
      await dayInput(page).fill(vnDay(1));
      await pressAnswer(eraseBox(page).getByRole("button", { name: W.erase }));
      await expect(eraseBox(page).locator('[data-slot="field-missing"]')).toBeVisible();
      expect(serious(await axe(page, '[data-slot="contact-erase"]')), "erase-date-error").toEqual(
        [],
      );
      await openRecord(page, KEPT.id);
      await askRemove(page, KEPT.unit);
      expect(serious(await axe(page, '[data-slot="confirm-change"]')), "xoa-can-confirm").toEqual(
        [],
      );
      await page.keyboard.press("Escape");
      await openRecord(page, WITH_OWNERS.id);
      await openOwnerEdit(page);
      expect(serious(await axe(page, '[data-slot="record-owner"]')), "sua-chu-nha").toEqual([]);
      await openErasedOwner(page);
      expect(serious(await axe(page, '[data-slot="record-owner"]')), "chu-nha-da-xoa").toEqual([]);
    });

  // SHOTS_DIR=<dir> saves the frames E10U looks at, at 360 and 1440, the owner erased on request included.
  test("ảnh cổng: the frames of row 18b, saved when SHOTS_DIR is set", async ({ page }, info) => {
    const dir = process.env["SHOTS_DIR"];
    test.skip(!dir, "only with SHOTS_DIR");
    test.skip(!TWO.has(info.project.name), "1440 and 360");
    test.setTimeout(120_000);
    mkdirSync(dir!, { recursive: true });
    const save = async (state: string) => {
      await dungYen(page);
      await chupAnh(page, { path: join(dir!, `E10U-${state}-${info.project.name}.png`) });
    };
    // S4-r2 E10U point 9: the edit stands at the foot of the record's owner part; it is brought into view with its
    // «Thôi» and «Lưu», at the part's head since row NQ-F.
    const ownerEditInView = async () => {
      await openRecord(page, WITH_OWNERS.id);
      await openOwnerEdit(page);
      const editSave = ownerHead(page).getByRole("button", { name: OWNER_COPY.save });
      await editSave.scrollIntoViewIfNeeded();
      await expect(ownerHead(page).getByRole("button", { name: SAID.cancel })).toBeInViewport();
      await expect(editSave).toBeInViewport();
    };
    await answerRemovals(page);
    await page.emulateMedia({ colorScheme: "dark" });
    await openContacts(page);
    await openErase(page);
    await save("hop-xoa-ten-so-toi");
    // S4-r2 E10U point 10: two dark frames that carry red text — the day error under the date field and the record
    // head's «…» with «Xoá căn» — so red on the dark ground is shown, not only the dialog's plain text.
    await dayInput(page).fill(vnDay(1));
    await pressAnswer(eraseBox(page).getByRole("button", { name: W.erase }));
    await expect(eraseBox(page).locator('[data-slot="field-missing"]')).toBeVisible();
    await save("loi-ngay-toi");
    // Close what is open before the next page, as «bốn khổ» does: going to a page with a dialog still open let a late
    // navigation destroy the context in regionReady (S4-r1 of row 18b, E10U).
    await closeChanged(page);
    await openRecord(page, KEPT.id);
    await recordMore(page, KEPT.unit).click();
    await expect(page.getByRole("menu")).toBeVisible();
    await expect(page.getByRole("menuitem", { name: W.removeListing })).toBeVisible();
    await save("menu-ho-so-mo-toi");
    await page.getByRole("menuitem", { name: W.removeListing }).click();
    await expect(confirmBox(page)).toBeVisible();
    await save("hop-xoa-can-toi");
    await closeOpen(page, confirmBox(page));
    await ownerEditInView();
    await save("hop-sua-chu-nha-toi");
    await openErasedOwner(page);
    await save("chu-nha-da-xoa-toi");
    await page.emulateMedia({ colorScheme: "light" });
    await openContacts(page);
    await openErase(page);
    await save("hop-xoa-ten-so");
    await dayInput(page).fill(vnDay(1));
    await pressAnswer(eraseBox(page).getByRole("button", { name: W.erase }));
    await expect(eraseBox(page).locator('[data-slot="field-missing"]')).toBeVisible();
    await save("loi-ngay");
    await closeChanged(page);
    await openRecord(page, KEPT.id);
    await recordMore(page, KEPT.unit).click();
    await expect(page.getByRole("menu")).toBeVisible();
    await save("menu-ho-so-mo");
    await page.getByRole("menuitem", { name: W.removeListing }).click();
    await expect(confirmBox(page)).toBeVisible();
    await save("hop-xoa-can");
    await closeOpen(page, confirmBox(page));
    await ownerEditInView();
    await save("hop-sua-chu-nha");
    await openErasedOwner(page);
    await save("chu-nha-da-xoa");
    // The edit of the Contacts screen (row 13a), for the one who looks at both edits side by side.
    await page.goto(`/contacts?role=ListAgent&record=${OWN_OWNER.id}`);
    await regionReady(page);
    await pageReady(page);
    await themKieu(page, { content: "nextjs-portal { display: none !important; }" });
    const contactRecord = page.locator('[data-slot="contact-record"]');
    await contactRecord.getByRole("button", { name: W.edit }).click();
    await expect(contactRecord).toHaveAttribute("data-record-mode", "edit");
    await save("hop-sua-lien-he");
  });
});

// ---- Proof pairs (chung-minh-man.md, «Ảnh cạnh màn mẫu») ----------------------------------------------------------
// The Contacts screen beside the family's reference screen, Inventory, for one team lead of the sample company, light,
// at each width. Drawn into the record only behind the capture flag.
test("anh-canh-man-mau", async ({ page }, info) => {
  test.skip(!PAIRS, "pictures only behind SUA_GO_XOA_ANH");
  mkdirSync(PAIRS!, { recursive: true });
  for (const name of ["contacts", "inventory"] as const) {
    await page.goto(`/${name}?role=TeamLead`);
    await regionReady(page);
    await pageReady(page);
    await themKieu(page, { content: "nextjs-portal { display: none !important; }" });
    await dungYen(page);
    const file = join(PAIRS!, `${name}-${info.project.name}.png`);
    // The viewport, as row 13a took its pairs: a whole page of the Inventory screen at 360 runs past 500 KB.
    await chupAnh(page, { path: file });
    expect(existsSync(file), `anh-canh-man-mau: thiếu ${file}`).toBe(true);
  }
});
