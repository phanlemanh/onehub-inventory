// Row VP13 (trong-chan-khung-chu-trinh-duyet) in the browser, on this lane's Postgres:
//   DB_LANE=vp13 DB_PORT=5598 npx playwright test -c playwright.db.config.ts tests/e2e-db/vp13.spec.ts
// One company with a CompanyAdmin, signed in through the shared sign-in function of row 9b. Each case says its eval:
//   trống           — E1: the empty labels part says the sentence of the design table and holds no button.
//   chân khung      — E2: Thuế phí's save button ends the frame on the right at every width, under the note on phones.
//   thêm khoản      — E3: a new fee row shows no error before «Lưu»; after it the name field points at its error.
//   ô tệp           — E4: the import screen shows no word of the browser's file control; Tab and Enter open the chooser.
//   hộp mời         — E5: «Mời người» opens, «Gửi lời mời» sends; empty and malformed email get different sentences
//                     and no browser bubble.
//   vùng thông báo  — E6: the notification region is named «Thông báo»; Alt+T moves focus into it.
//   cột thứ hai     — E8: a screen with no places has no second column; one with places keeps it.
//   không tìm thấy  — E9: an unknown address shows «Không thấy trang» inside the App Shell; signed out, without it.
// decision:empty-state-actions decision:commit-place-by-container decision:errors-after-input decision:labels
// decision:second-column-only-places decision:not-found-in-shell
// With VP13_ANH=1 the after-images go to _acceptance/trong-chan-khung-chu-trinh-duyet/evidence/sau/.
import { mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { expect, test, type Browser, type Page, type TestInfo } from "@playwright/test";
import pg from "pg";

import { FRAME_COPY } from "../../src/components/templates/frame-copy";
import { label } from "../../src/modules/company-config";
import { LAYER_COPY } from "../../src/modules/company-config/ui/copy";
import { FEE_COPY, FEE_PROBLEM_COPY } from "../../src/modules/company-config/ui/fee-copy";
import { IMPORT_COPY, STEP_WORDS } from "../../src/modules/imports/ui/copy";
import { FILE_WORDS } from "../../src/modules/imports/ui/file-words";

import { chupAnh, pageReady, suaTrang, themKieu } from "../e2e/sua-trang";
import { signInWithCode } from "./dang-nhap-vai";

const RUN = process.env["E2E_DB_RUN"] ?? `${process.pid}`;
const DB_PORT = process.env["DB_PORT"] ?? "5563";
const OWNER_URL = `postgres://postgres:local-only@127.0.0.1:${DB_PORT}/dang_nhap_e2e_${RUN}`;
// One company and one admin per width: each width's project runs beforeAll on its own.
const adminOf = (size: string) => ({
  name: `[Tên] VP13 ${size}`,
  email: `vp13-admin-${size}-${RUN}@example.test`,
});
const stateOf = (size: string) => join(tmpdir(), `onehub-e2e-db-vp13-${size}-${RUN}.json`);
// A list agent of the same company for the import screen, which the company admin does not open (E4).
const agentOf = (size: string) => ({
  name: `[Tên] VP13 đầu chủ ${size}`,
  email: `vp13-agent-${size}-${RUN}@example.test`,
});
const agentStateOf = (size: string) =>
  join(tmpdir(), `onehub-e2e-db-vp13-agent-${size}-${RUN}.json`);
/** The browser's own words of a file control, in English and Vietnamese. «Chọn tệp» alone is not here: it is the
 * import screen's own first step (STEP_WORDS), and the 1 px rule below is what keeps the browser's «Chọn tệp» away. */
const BROWSER_FILE_WORDS = ["Choose File", "No file chosen", "Không có tệp nào được chọn"];
const PHONE = new Set(["360", "414"]);

async function owner<T>(text: string, values: unknown[] = []): Promise<T[]> {
  const db = new pg.Client({ connectionString: OWNER_URL });
  await db.connect();
  try {
    return (await db.query(text, values)).rows as T[];
  } finally {
    await db.end();
  }
}

async function as(browser: Browser, info: TestInfo, state = stateOf): Promise<Page> {
  const viewport = info.project.use.viewport ?? { width: 1440, height: 900 };
  const ctx = await browser.newContext({ storageState: state(info.project.name), viewport });
  return ctx.newPage();
}

/** Why the import screen's file control shows the browser's own button, or null when it is out of sight. */
async function browserFileControl(page: Page): Promise<string | null> {
  // What the eye sees of the control: its box cut by every ancestor that clips what overflows it.
  const box = await page.getByLabel(IMPORT_COPY.drop).evaluate((el) => {
    let r = el.getBoundingClientRect();
    let [left, top, right, bottom] = [r.left, r.top, r.right, r.bottom];
    for (let p = el.parentElement; p; p = p.parentElement) {
      const cs = getComputedStyle(p);
      if (cs.overflow === "visible" && cs.clip === "auto" && cs.clipPath === "none") continue;
      r = p.getBoundingClientRect();
      [left, top] = [Math.max(left, r.left), Math.max(top, r.top)];
      [right, bottom] = [Math.min(right, r.right), Math.min(bottom, r.bottom)];
    }
    return { width: Math.max(0, right - left), height: Math.max(0, bottom - top) };
  });
  if (box.width > 1 || box.height > 1)
    return `file input shows the browser button: ${Math.round(box.width)}x${Math.round(box.height)}`;
  const text = await page.locator("body").innerText();
  const said = BROWSER_FILE_WORDS.filter((w) => text.includes(w));
  return said.length ? `file input shows the browser button: ${said.join(", ")}` : null;
}

async function proof(page: Page, info: TestInfo, name: string) {
  if (process.env["VP13_ANH"] !== "1") return;
  const dir = join(process.cwd(), "_acceptance/trong-chan-khung-chu-trinh-duyet/evidence/sau");
  mkdirSync(dir, { recursive: true });
  await themKieu(page, { content: "nextjs-portal { display: none !important; }" });
  for (const scheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    await page.waitForTimeout(250);
    const suffix = scheme === "light" ? "" : "-toi";
    await chupAnh(page, { path: join(dir, `${name}-${info.project.name}${suffix}.png`) });
  }
  await page.emulateMedia({ colorScheme: "light" });
}

async function openFees(page: Page) {
  await page.goto("/settings/fee-schedule");
  await expect(page.locator('[data-part="fee-schedule"][data-state="ready"]')).toBeVisible();
}

const WIDTHS = [
  { name: "360", width: 360, height: 800 },
  { name: "414", width: 414, height: 896 },
  { name: "1024", width: 1024, height: 768 },
  { name: "1440", width: 1440, height: 900 },
];

/** Once the layout stops moving after a resize: the App Shell animates its columns when the width crosses a
 * breakpoint, and a box read mid-move belongs to no width. */
async function settled(page: Page) {
  await page.evaluate(async () => {
    const frames = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    await frames();
    await Promise.all(document.getAnimations().map((a) => a.finished.catch(() => undefined)));
    await frames();
  });
}

/** What is wrong with the fee frame's save button at the four widths: it must end the frame on the right, that is
 * its right edge on the end of the footer's content box, the gap to the frame's right edge the same at every width
 * within 1 px, and on a phone it sits below the note. */
async function footerEndProblems(page: Page): Promise<string[]> {
  const save = page.locator('[data-slot="fee-save"]');
  const seen: { name: string; gap: number }[] = [];
  const out: string[] = [];
  for (const size of WIDTHS) {
    await page.setViewportSize({ width: size.width, height: size.height });
    await expect(save).toBeVisible();
    await settled(page);
    const m = await page.evaluate(() => {
      const box = (s: string) => document.querySelector(s)!.getBoundingClientRect();
      const footer = document.querySelector(
        '[data-slot="fee-frame"] [data-slot="frame-panel-footer"]',
      )!;
      const [f, b, n, r] = [
        box('[data-slot="fee-frame"]'),
        box('[data-slot="fee-save"]'),
        box('[data-slot="fee-example"]'),
        footer.getBoundingClientRect(),
      ];
      return {
        frameRight: f.right,
        frameMid: f.left + f.width / 2,
        contentEnd: r.right - parseFloat(getComputedStyle(footer).paddingRight),
        saveRight: b.right,
        saveMid: b.left + b.width / 2,
        saveTop: b.top,
        noteBottom: n.bottom,
      };
    });
    seen.push({ name: size.name, gap: m.frameRight - m.saveRight });
    if (m.saveMid <= m.frameMid)
      out.push(`save button sits in the left half of the frame at ${size.name}`);
    if (Math.abs(m.saveRight - m.contentEnd) > 1)
      out.push(
        `footer action not at the frame end at ${size.name} (${Math.round(m.contentEnd - m.saveRight)} px short)`,
      );
    if (PHONE.has(size.name) && m.saveTop < m.noteBottom - 1)
      out.push(`on a phone the save button is not under the note at ${size.name}`);
  }
  const widest = seen.find((s) => s.name === "1440")!;
  for (const s of seen) {
    if (Math.abs(s.gap - widest.gap) > 1)
      out.push(
        `footer gap differs at ${s.name} (${Math.round(s.gap)} px, ${Math.round(widest.gap)} px at 1440)`,
      );
  }
  return out;
}

test.describe.configure({ mode: "serial" });

test.describe("vp13", () => {
  test.beforeAll(async ({ browser }, info) => {
    const size = info.project.name;
    const admin = adminOf(size);
    const company = (
      await owner<{ id: string }>("insert into companies (name) values ($1) returning id", [
        `[Sàn thử VP13 ${size}]`,
      ])
    )[0]!.id;
    const user = (
      await owner<{ id: string }>(
        "insert into identity.users (email, name) values ($1, $2) returning id",
        [admin.email, admin.name],
      )
    )[0]!.id;
    await owner(
      "insert into company_members (company_id, user_id, name, roles) values ($1, $2, $3, $4)",
      [company, user, admin.name, ["CompanyAdmin"]],
    );
    const agent = agentOf(size);
    const agentId = (
      await owner<{ id: string }>(
        "insert into identity.users (email, name) values ($1, $2) returning id",
        [agent.email, agent.name],
      )
    )[0]!.id;
    await owner(
      "insert into company_members (company_id, user_id, name, roles) values ($1, $2, $3, $4)",
      [company, agentId, agent.name, ["ListAgent"]],
    );
    for (const [email, path] of [
      [admin.email, stateOf(size)],
      [agent.email, agentStateOf(size)],
    ] as const) {
      const context = await browser.newContext();
      const page = await context.newPage();
      await signInWithCode(page, email);
      await context.storageState({ path });
      await context.close();
    }
  });

  test("trống: the empty labels part says why and names the head button, with no button in the region", async ({
    browser,
  }, info) => {
    const page = await as(browser, info);
    await page.goto("/settings/labels");
    const region = page.locator('[data-slot="region-state"][data-kind="empty"]');
    await expect(region).toBeVisible();
    const want = LAYER_COPY.empty.labels(label("AddCompanyLabel"));
    for (const scheme of ["light", "dark"] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await expect(region.locator('[data-slot="empty-description"]')).toHaveText(want);
      expect(await region.locator("button").count(), "empty region of labels holds a button").toBe(
        0,
      );
    }
    await page.emulateMedia({ colorScheme: "light" });
    await proof(page, info, "trong-nhan-rieng");
  });

  test("chân khung: the save button ends the frame on the right at every width", async ({
    browser,
  }, info) => {
    // One page walks the four widths, so the four gaps are compared with each other (E2: equal within 1 px).
    test.skip(info.project.name !== "1440", "walks the four widths from 1440");
    const page = await as(browser, info);
    await openFees(page);
    expect(await footerEndProblems(page)).toEqual([]);
    // Break: the action loses its push to the end, as before row VP13; the phone widths leave the end of the frame.
    await themKieu(page, {
      content: '[data-slot="framed-list-action"] { margin-inline-start: 0 !important; }',
    });
    expect(await footerEndProblems(page)).toContainEqual(
      expect.stringMatching(/^footer action not at the frame end at 360 /),
    );
  });

  test("thêm khoản: no error before Lưu; after it the name field points at its error", async ({
    browser,
  }, info) => {
    test.skip(!["360", "1440"].includes(info.project.name), "runs at 360 and 1440");
    const page = await as(browser, info);
    await openFees(page);
    await page.locator('[data-slot="fee-add"]').click();
    const part = page.locator('[data-part="fee-schedule"]');
    await expect(part.locator('[data-part="note"]')).toHaveCount(0);
    await expect(part.locator('[aria-invalid="true"]')).toHaveCount(0);
    await proof(page, info, "them-khoan-truoc-luu");
    await page.locator('[data-slot="fee-save"]').click();
    const name = page.getByRole("textbox", { name: FEE_COPY.nameField });
    const note = part.locator('[data-part="note"]').last();
    await expect(note).toHaveText(FEE_PROBLEM_COPY["name-empty"]);
    await expect(name).toHaveAttribute("aria-invalid", "true");
    const id = await note.getAttribute("id");
    expect(id, "the fee note has no id").toBeTruthy();
    await expect(name).toHaveAttribute("aria-describedby", id!);
    await expect(name).toBeFocused();
    await proof(page, info, "them-khoan-sau-luu");
    await name.fill("[Tên] khoản");
    await expect(part.locator('[data-part="note"]')).toHaveCount(0);
  });

  test("ô tệp: the import screen shows no word of the browser's file control; Tab and Enter open the chooser", async ({
    browser,
  }, info) => {
    test.skip(!["1024", "1440"].includes(info.project.name), "runs at 1024 and 1440");
    const page = await as(browser, info, agentStateOf);
    await page.goto("/nhap-tep");
    // Playwright catches the page's file chooser only once a «filechooser» listener has turned that on, and the turning
    // on is not awaited: added in the same Promise.all as the Enter below, the key could reach the browser first, which
    // then opened a real chooser and cancelled it at once (an input `cancel` event in the same millisecond as the
    // product's click(); CI 12-06, 4 of 4 at 1024; VP11-2). A listener here turns it on long before the keys.
    page.on("filechooser", () => undefined);
    // Row NT-P (AC-1): the zone carries «Kéo tệp vào đây» and a real «Chọn tệp» button.
    const zone = page.locator('[data-slot="file-pick"]');
    await expect(zone).toBeVisible();
    await expect(zone).toContainText(FILE_WORDS.dropTitle);
    const choose = zone.getByRole("button", { name: FILE_WORDS.choose, exact: true });
    for (const scheme of ["light", "dark"] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      expect(await browserFileControl(page), scheme).toBeNull();
    }
    await page.emulateMedia({ colorScheme: "light" });
    await proof(page, info, "o-tep");

    // Tab to «Chọn tệp», then Enter opens the file chooser; the chosen file goes on to «Ghép cột» as before.
    // Keys only once the page is hydrated and the button carries React's handler, as the repository's other tests wait.
    // Not the fix of the 12-06 failure: that is the listener after goto above.
    await pageReady(page, { el: choose });
    await page.locator("h1").first().click();
    for (
      let i = 0;
      i < 40 && !(await choose.evaluate((el) => el === document.activeElement));
      i += 1
    )
      await page.keyboard.press("Tab");
    await expect(choose, "Tab never reaches «Chọn tệp»").toBeFocused();
    expect(
      await choose.evaluate((el) => getComputedStyle(el).boxShadow),
      "«Chọn tệp» shows no focus ring",
    ).not.toBe("none");
    const [chooser] = await Promise.all([
      page.waitForEvent("filechooser", { timeout: 5_000 }),
      page.keyboard.press("Enter"),
    ]);
    await chooser.setFiles(join(process.cwd(), "tests/fixtures/nhap-excel/sheet.csv"));
    await expect(page.locator('[data-tep="da-doc"]')).toBeVisible({ timeout: 10_000 });
    await page.getByRole("button", { name: new RegExp(`^${IMPORT_COPY.next}`) }).click();
    await expect(page.locator('[data-slot="frame-panel-title"]').first()).toHaveText(STEP_WORDS[1]);

    // Break: the control back in sight is red with the pinned message.
    await page.goto("/nhap-tep");
    await expect(zone).toBeVisible();
    // Through the shared door: cleared before hydration, the class makes React report a mismatch (CI, eea1220f).
    await suaTrang(page.getByLabel(IMPORT_COPY.drop), (el) => {
      el.parentElement!.className = "";
    });
    expect(await browserFileControl(page)).toMatch(/^file input shows the browser button: /);
  });

  test("hộp mời: opener «Mời người», submit «Gửi lời mời», two email sentences, no browser bubble", async ({
    browser,
  }, info) => {
    test.skip(!["360", "1024"].includes(info.project.name), "runs at 360 and 1024");
    const page = await as(browser, info);
    await page.goto("/settings/members");
    await page.getByRole("button", { name: label("Invite"), exact: true }).click();
    const dialog = page.locator('[data-slot="invite-dialog"]');
    const submit = dialog.getByRole("button", { name: label("SendInvite"), exact: true });
    await expect(submit).toBeVisible();
    expect(await submit.innerText(), "submit starts with Mời").not.toMatch(/^Mời/);
    expect(
      await dialog.locator("form").evaluate((f: HTMLFormElement) => f.noValidate),
      "browser validation bubble replaces Chưa gõ email",
    ).toBe(true);
    const email = dialog.getByLabel("Email");
    await submit.click();
    await expect(
      dialog.getByText("Chưa gõ email. Gõ email người này dùng để đăng nhập."),
    ).toBeVisible();
    expect(await email.evaluate((i: HTMLInputElement) => i.validationMessage)).toBe("");
    await proof(page, info, "hop-moi-trong");
    await email.fill("abc");
    await submit.click();
    await expect(dialog.getByText("Email chưa đúng khuôn, ví dụ ten@congty.vn.")).toBeVisible();
    await expect(dialog.getByText("Chưa gõ email", { exact: false })).toHaveCount(0);
  });

  test("vùng thông báo: the region is «Thông báo» and Alt+T moves focus into it", async ({
    browser,
  }, info) => {
    test.skip(info.project.name !== "1440", "runs at 1440");
    const page = await as(browser, info);
    await openFees(page);
    const region = page.locator(`section[aria-label="${label("Notifications")}"]`);
    await expect(region).toHaveCount(1);
    await expect(page.locator('[aria-label*="Notifications"], [aria-label*="alt+T"]')).toHaveCount(
      0,
    );
    // A notice to land on: save a changed rate.
    const rate = page.locator('[data-fee="brokerage"]').getByRole("textbox");
    await rate.fill((await rate.inputValue()) === "1" ? "1,5" : "1");
    await page.locator('[data-slot="fee-save"]').click();
    await expect(region.locator("li")).toHaveCount(1);
    await page.keyboard.press("Alt+KeyT");
    await expect
      .poll(() => page.evaluate(() => !!document.activeElement?.closest("section[aria-label]")))
      .toBe(true);
  });

  test("cột thứ hai: no second column on a screen without places, kept on one with places", async ({
    browser,
  }, info) => {
    test.skip(!["1024", "1440"].includes(info.project.name), "runs at 1024 and 1440");
    const page = await as(browser, info);
    const column = page.locator('[data-slot="app-shell-second-column"]');
    // Row IA-1 made «Thành viên» a place of the settings entry, so its screen now keeps the column; «Hôm nay» stays
    // the screen without places.
    for (const path of ["/"]) {
      await page.goto(path);
      await expect(page.locator('[data-slot="page-header"]')).toBeVisible();
      await expect(column, `second column on ${path}`).toHaveCount(0);
      await expect(
        page.getByRole("button", { name: FRAME_COPY.secondColumn.collapse }),
      ).toHaveCount(0);
    }
    await proof(page, info, "cot-thu-hai-thanh-vien");
    for (const path of ["/inventory", "/settings/labels", "/settings/members"]) {
      await page.goto(path);
      await expect(column, `no second column on ${path}`).toHaveCount(1);
    }
  });

  test("không tìm thấy: an unknown address shows the page inside the App Shell", async ({
    browser,
  }, info) => {
    test.skip(!["360", "1440"].includes(info.project.name), "runs at 360 and 1440");
    const page = await as(browser, info);
    await page.goto("/khong-co-trang-vp13");
    const content = page.locator('[data-slot="app-shell-content"]');
    await expect(content.locator("h1"), "not-found page outside the App Shell").toHaveText(
      FRAME_COPY.notFound.title,
    );
    await expect(page.locator('[data-slot="app-shell-top-bar"]')).toBeVisible();
    expect(await page.title(), "tab title of the not-found page").toMatch(
      new RegExp(`^${label("PageNotFound")}`),
    );
    await proof(page, info, "khong-tim-thay");
    await content.getByRole("link", { name: FRAME_COPY.goHome }).click();
    await expect(page).toHaveURL(/\/$/);
    await page.goto("/settings/members");
    // Row IA-1 (the owner, 2026-12-07; design/ia.md T-3): the head reads «Cài đặt › Thành viên».
    await expect(page.locator("h1").first()).toHaveText(label("Settings"));
    await expect(page.locator('[data-slot="page-header-place"]').first()).toHaveText(
      label("Member"),
    );
    // Not signed in: the same 404 and the same words, never the internal frame (product invariant 3).
    const outside = await browser.newPage();
    const answer = await outside.goto("/khong-co-trang-vp13");
    expect(answer?.status(), "a visitor's unknown address does not answer 404").toBe(404);
    await expect(outside.locator("h1")).toHaveText(FRAME_COPY.notFound.title);
    await expect(
      outside.locator("[data-sidebar]"),
      "a visitor meets the internal frame",
    ).toHaveCount(0);
    await expect(outside.locator('[data-slot="app-shell-top-bar"]')).toHaveCount(0);
    await outside.close();
  });
});
