// Record ap-quyet-dinh-thiet-ke-0312 in the browser, on this lane's Postgres:
//   DB_LANE=sheet DB_PORT=5590 npx playwright test -c playwright.db.config.ts tests/e2e-db/ap-0312.spec.ts
// People sign in through the shared sign-in function of row 9b (dang-nhap-vai.ts); this file never signs in by itself.
//   bo thay doi       — E18 (AC-3, ledger row leave-unsaved-asks): the add label dialog asks «Bỏ thay đổi?» before it
//                       loses typed words; «Ở lại» keeps them; «Bỏ thay đổi» writes nothing.
//   tieu diem sau go  — E17 (AC-6, ledger row focus-after-action): after a label is retired and the list reads again,
//                       focus is in the next row, same column; the last row gives the one before; none gives the heading.
//   thanh duoi theo vai — E9 (AC-7, ledger row navigation-in-frame), at 360: each of the four roles reads its bottom
//                       bar on the inventory; the bar steps aside while a record fills the screen and never covers the
//                       last card.
//   co bieu tuong     — E19 (AC-10, ledger row icon-sizes), at 1440: on the inventory with a record open and the
//                       pointer on an asking price, every icon seen is 14 or 16 px, but the sort arrows of the grid's
//                       column headers (Gate 1 Hỏi-2).
//   hang cong cu dien thoai — E20 (AC-11), at 360 light and dark: the phone toolbar's buttons are one family — 44 px, one
//                       type size, no outline on a secondary button, the main one in the primary colour, nothing
//                       touching the row's bottom line — with a view unchanged (3 buttons) and changed (4).
import { expect, test, type Page } from "@playwright/test";
import pg from "pg";

import { sampleInventoryData } from "../../src/app/(app)/inventory-sample-data";
import { FRAME_COPY } from "../../src/components/templates/frame-copy";
import { label } from "../../src/modules/company-config";
import {
  layerPartHref,
  PART_TITLE,
  type ShownPart,
} from "../../src/modules/company-config/ui/copy";
import type { Role } from "../../src/generated/ontology";
import { LOGIN_COPY } from "../../src/app/login/copy";
import { waitReady } from "../../tools/e2e_templates/runner";
import { seedSampleInventory } from "../db/can-mau";
import { regionReady } from "../e2e/phone-list";
import { suaTrang } from "../e2e/sua-trang";

import { ROLES, signInWithCode } from "./dang-nhap-vai";
import { sampleCodeOf } from "./ma-can-mau";
import { toggleGrouping } from "../e2e/bang-hang-mot-dong-cong-cu-buoc";
import { pressAnswer } from "../e2e/dung-yen";

const RUN = process.env["E2E_DB_RUN"] ?? `${process.pid}`;
const DB_PORT = process.env["DB_PORT"] ?? "5563";
const OWNER_URL = `postgres://postgres:local-only@127.0.0.1:${DB_PORT}/dang_nhap_e2e_${RUN}`;
/** This file's company and its administrator; a tag keeps one company per case that writes rows. */
const companyOf = (tag = "") => ({
  name: `[Sàn thử áp 03/12${tag ? ` ${tag}` : ""}]`,
  admin: {
    name: "[Tên] Quản trị áp 03/12",
    email: `ap-0312-admin${tag ? `-${tag}` : ""}-${RUN}@example.test`,
  },
});
const ADMIN = companyOf().admin;

/** One query as the database owner. */
async function owner<T>(text: string, values: unknown[] = []): Promise<T[]> {
  const db = new pg.Client({ connectionString: OWNER_URL });
  await db.connect();
  try {
    return (await db.query(text, values)).rows as T[];
  } finally {
    await db.end();
  }
}

/** A person of the bottom bar's company, by role. */
const samplePerson = (role: Role) => ({
  name: `[Tên] Thanh dưới ${ROLES.indexOf(role) + 1}`,
  email: `ap-0312-bar-${role.toLowerCase()}-${RUN}@example.test`,
});

/** The company of the sample inventory (bottom bar, icon sizes, phone toolbar): one person per role. */
async function makeSampleCompany(): Promise<void> {
  const name = "[Sàn thử áp 03/12 thanh dưới]";
  if ((await owner("select id from companies where name = $1", [name])).length > 0) return;
  const id = (
    await owner<{ id: string }>("insert into companies (name) values ($1) returning id", [name])
  )[0]!.id;
  for (const role of ROLES) {
    const p = samplePerson(role);
    const user = (
      await owner<{ id: string }>(
        "insert into identity.users (email, name) values ($1, $2) returning id",
        [p.email, p.name],
      )
    )[0]!.id;
    await owner(
      "insert into company_members (company_id, user_id, name, roles) values ($1, $2, $3, $4)",
      [id, user, p.name, [role]],
    );
  }
  await seedSampleInventory({ query: (text, values) => owner(text, values ?? []) }, id);
}

/** This file's company with one administrator, made once per run (and per tag). */
async function makeCompany(tag = ""): Promise<string> {
  const { name, admin } = companyOf(tag);
  const found = await owner<{ id: string }>("select id from companies where name = $1", [name]);
  if (found[0]) return found[0].id;
  const id = (
    await owner<{ id: string }>("insert into companies (name) values ($1) returning id", [name])
  )[0]!.id;
  const user = (
    await owner<{ id: string }>(
      "insert into identity.users (email, name) values ($1, $2) returning id",
      [admin.email, admin.name],
    )
  )[0]!.id;
  await owner(
    "insert into company_members (company_id, user_id, name, roles) values ($1, $2, $3, $4)",
    [id, user, admin.name, ["CompanyAdmin"]],
  );
  return id;
}

async function openPart(page: Page, part: ShownPart) {
  await page.goto(layerPartHref(part));
  await waitReady(page);
  await expect(page.locator(`[data-part="${part}"][data-state="ready"]`)).toBeVisible();
}

const liveLabels = (company: string) =>
  owner<{ n: number }>(
    "select count(*)::int as n from company_labels where company_id = $1 and retired_at is null",
    [company],
  ).then((r) => r[0]!.n);

test.describe.configure({ mode: "serial" });

test("bo thay doi: the add label dialog asks before it loses typed words", async ({ page }) => {
  test.skip(test.info().project.name !== "1024", "one width: the rule does not depend on it");
  const company = await makeCompany();
  await signInWithCode(page, ADMIN.email);
  await openPart(page, "labels");
  const before = await liveLabels(company);

  const form = page.locator('[data-slot="label-dialog"]');
  const ask = page.getByRole("alertdialog", { name: FRAME_COPY.discard.title });
  await page
    .getByRole("button", { name: label("AddCompanyLabel") })
    .first()
    .click();
  const words = form.getByLabel("Chữ của sàn");
  await words.fill("Block");

  await page.keyboard.press("Escape");
  await expect(ask, "typed input lost on Esc without asking").toBeVisible();
  await ask.getByRole("button", { name: label("StayInDialog") }).click();
  await expect(ask).toBeHidden();
  await expect(words).toHaveValue("Block");

  await page.mouse.click(4, 4);
  await expect(ask, "a press outside asks again").toBeVisible();
  await pressAnswer(ask.getByRole("button", { name: label("DiscardChanges") }));
  await expect(ask).toBeHidden();
  await expect(form).toBeHidden();
  expect(await liveLabels(company), "nothing written").toBe(before);

  await page
    .getByRole("button", { name: label("AddCompanyLabel") })
    .first()
    .click();
  await expect(form).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(form, "nothing typed closes at once").toBeHidden();
  await expect(ask).toHaveCount(0);
});

type Place = "middle" | "last" | "only";
const WIDTHS = ["1024", "1440"] as const;
const PLACES: readonly Place[] = ["middle", "last", "only"];
/** Written before the code: 3 places × 2 widths. */
const CELLS = WIDTHS.flatMap((w) => PLACES.map((p) => [w, p] as const));
const CONCEPTS = ["Unit", "Building", "Subdivision"] as const;

/** Where the keyboard stands: the grid keeps document focus on its viewport and marks the selected cell. */
async function spot(
  page: Page,
): Promise<{ row: string; col: string } | { heading: string } | "body"> {
  return page.evaluate(() => {
    const a = document.activeElement;
    if (!a || a === document.body) return "body" as const;
    if (a.matches("h1, h2, h3, h4, h5, h6")) return { heading: a.textContent ?? "" };
    const cell = a.closest("table, [data-slot='data-grid']")
      ? document.querySelector("td[data-cell-focused]")
      : a.closest("td");
    const row = cell?.closest("tr")?.getAttribute("data-row-id");
    return row && cell ? { row, col: cell.getAttribute("data-col-id") ?? "" } : ("body" as const);
  });
}

test("tieu diem sau go: focus after a label is retired and the list reads again", async ({
  page,
}) => {
  expect(CELLS).toHaveLength(6);
  const width = test.info().project.name;
  test.skip(!(WIDTHS as readonly string[]).includes(width), "the record names two widths");
  const company = await makeCompany(`w${width}`);
  await signInWithCode(page, companyOf(`w${width}`).admin.email);
  const api = page.request;
  const heading = label(PART_TITLE.labels);
  let ran = 0;
  for (const place of PLACES) {
    await owner(
      "update company_labels set retired_at = now() where company_id = $1 and retired_at is null",
      [company],
    );
    for (const concept of place === "only" ? CONCEPTS.slice(0, 1) : CONCEPTS) {
      const res = await api.post("/api/v1/company-layer/labels", {
        data: { concept, label: `[Chữ] ${concept} ${place}` },
      });
      expect(res.status(), await res.text()).toBe(201);
    }
    await openPart(page, "labels");
    const ids = await page
      .locator("tbody tr[data-row-id]")
      .evaluateAll((rows) => rows.map((r) => r.getAttribute("data-row-id")!));
    expect(ids).toHaveLength(place === "only" ? 1 : 3);
    const gone = place === "middle" ? ids[1]! : place === "last" ? ids[2]! : ids[0]!;
    const next = place === "middle" ? ids[2]! : place === "last" ? ids[1]! : null;
    const actionsCol = await page
      .locator(`tr[data-row-id="${gone}"] td:has([data-slot="row-actions"])`)
      .getAttribute("data-col-id");

    await page.locator(`tr[data-row-id="${gone}"] [data-slot="row-actions"]`).click();
    await page.getByRole("menuitem", { name: label("RetireItem") }).click();
    const confirm = page.locator('[data-slot="confirm-change"]');
    const retired = page.waitForResponse(
      (r) => r.url().endsWith(`/labels/${encodeURIComponent(gone)}/retire`) && r.ok(),
    );
    await pressAnswer(confirm.getByRole("button").last());
    await retired;
    // The list read again: one row fewer on the page, and the server no longer lists the label.
    await expect(page.locator(`tr[data-row-id="${gone}"]`)).toHaveCount(0);
    const layer = (await (await api.get("/api/v1/company-layer")).json()) as {
      labels: { id: string }[];
    };
    expect(layer.labels.map((l) => l.id)).not.toContain(gone);

    const wanted = next ? { row: next, col: actionsCol } : { heading };
    await expect
      .poll(async () => {
        const got = await spot(page);
        if (got === "body") return "focus fell to body after the list reloaded";
        return JSON.stringify(got);
      })
      .toBe(JSON.stringify(wanted));
    ran += 1;
  }
  expect(ran).toBe(3);
});

/**
 * Hand-written from Gate 1 Hỏi-1 and the permission table (ontology/actions.yaml): every role opens Hôm nay and Bảng
 * hàng, then the account. The company's admin screens and the import screen stay in the sheet. Hộp thư: every role
 * (ket-ban-va-nhan-tin-khach AC-1). Đã gửi: who sends units to a buyer (gui-can-qua-zalo-cua-san AC-7).
 */
const BAR_OF: Record<Role, string[]> = {
  ListAgent: ["Hôm nay", "Bảng hàng", "Hộp thư", LOGIN_COPY.account],
  BuyerAgent: ["Hôm nay", "Bảng hàng", "Hộp thư", "Đã gửi", LOGIN_COPY.account],
  TeamLead: ["Hôm nay", "Bảng hàng", "Hộp thư", "Đã gửi", LOGIN_COPY.account],
  CompanyAdmin: ["Hôm nay", "Bảng hàng", "Hộp thư", LOGIN_COPY.account],
};

test("thanh duoi theo vai: each role's bottom bar, out of the record's way, never over the last card", async ({
  browser,
}) => {
  test.skip(test.info().project.name !== "360", "the phone width of the record");
  await makeSampleCompany();
  for (const role of ROLES) {
    const context = await browser.newContext({ viewport: { width: 360, height: 800 } });
    const page = await context.newPage();
    await signInWithCode(page, samplePerson(role).email);
    await page.goto("/inventory");
    await expect(page.locator('[hidden][id^="S:"]')).toHaveCount(0);
    await regionReady(page);
    await page.locator('[data-slot="phone-card"]').first().waitFor();
    const bar = page.getByRole("navigation", { name: FRAME_COPY.bottomBar });
    await expect(bar).toBeVisible();
    const names = await bar
      .locator("a, button")
      .evaluateAll((els) => els.map((el) => (el.textContent ?? "").trim()));
    expect(names, role).toEqual(BAR_OF[role]);
    await expect(bar.getByRole("link", { name: label("Inventory") })).toHaveAttribute(
      "aria-current",
      "page",
    );

    if (role === "ListAgent") {
      // A record fills the screen: the bar steps aside, and comes back when it closes.
      await page.locator("[data-record-open]").first().click();
      await expect(page.locator('[data-slot="record-panel"]')).toBeVisible();
      await expect(bar, "bottom bar shows over the full-screen record").toBeHidden();
      await page.keyboard.press("Escape");
      await expect(page.locator('[data-slot="record-panel"]')).toHaveCount(0);
      await expect(bar).toBeVisible();

      // Scrolled to the end, the last card ends above the bar.
      const last = page.locator('[data-slot="phone-card"]').last();
      await last.scrollIntoViewIfNeeded();
      await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
      await page.mouse.move(180, 400);
      await page.mouse.wheel(0, 10_000);
      await expect
        .poll(async () => {
          const card = (await last.boundingBox())!;
          const top = (await bar.boundingBox())!.y;
          return card.y + card.height <= top + 0.5
            ? "ok"
            : `last card hidden under the bottom bar: it ends at ${card.y + card.height}, the bar starts at ${top}`;
        })
        .toBe("ok");
    }
    await context.close();
  }
});

// ------------------------------------------------------------------ co bieu tuong (E19)

/** Hand-written from Gate 1 Hỏi-2: the two sizes, and the one exception kept as ReUI installs it. */
const ICON_SIZES = [14, 16];
/** Where the exception lives: the header row of the ReUI grid (its column header carries no slot of its own). */
const ICON_EXCEPTION = '[data-slot="data-grid-table"] thead';
/** The sort arrows the column header draws at 13 px, as ReUI installs it (data-grid-column-header.tsx). */
const SORT_ARROWS = new Set(["ArrowUpIcon", "ArrowDownIcon", "ChevronsUpDownIcon"]);

interface SeenIcon {
  name: string;
  height: number;
  excepted: boolean;
}

/** «lucide lucide-pencil» → PencilIcon. */
export const iconName = (classes: string) => {
  const kebab = classes.split(/\s+/).find((c) => c.startsWith("lucide-")) ?? "lucide-icon";
  return `${kebab
    .slice("lucide-".length)
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join("")}Icon`;
};

/** What breaks the icon rule, in words. */
export function iconProblems(icons: readonly SeenIcon[]): string[] {
  return icons
    .filter((i) => !i.excepted && !ICON_SIZES.some((s) => Math.abs(i.height - s) <= 0.5))
    .map(
      (i) => `icon at ${Math.round(i.height * 4) / 4} px outside the allowed exception: ${i.name}`,
    );
}

async function seenIcons(page: Page): Promise<SeenIcon[]> {
  const raw = await page.locator("svg.lucide").evaluateAll(
    (els, exception) =>
      els
        .filter((el) => {
          const r = el.getBoundingClientRect();
          const s = getComputedStyle(el);
          return (
            r.width > 0 &&
            r.height > 0 &&
            s.visibility !== "hidden" &&
            r.bottom > 0 &&
            r.top < innerHeight &&
            r.right > 0 &&
            r.left < innerWidth
          );
        })
        .map((el) => ({
          classes: el.getAttribute("class") ?? "",
          height: el.getBoundingClientRect().height,
          excepted: el.closest(exception) !== null,
        })),
    ICON_EXCEPTION,
  );
  return raw.map((r) => {
    const name = iconName(r.classes);
    return { name, height: r.height, excepted: r.excepted && SORT_ARROWS.has(name) };
  });
}

test("co bieu tuong: every icon seen is 14 or 16 px, but the column headers' sort arrows", async ({
  page,
}) => {
  test.skip(test.info().project.name !== "1440", "the record names 1440");
  // The ledger row icon-sizes is read by tests/ap-0312/co-bieu-tuong.test.ts (this suite reads no design file).
  await makeSampleCompany();
  await signInWithCode(page, samplePerson("ListAgent").email);
  await page.goto("/inventory");
  await waitReady(page);
  const body = page.locator('[data-slot="data-region-body"]');
  // The sample unit numbered 0905, by the whole code its row shows (row BH-2, «S1.01-0905»), worked out from the sample
  // catalog, not from the reader under test.
  const code = sampleCodeOf(sampleInventoryData().current.find((l) => l.unitNumber === "0905")!.id);
  const exactCode = new RegExp("^" + code.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "$");
  const unit = body
    .locator("tbody tr[data-row-id]")
    .filter({ has: page.locator("[data-record-open]", { hasText: exactCode }) })
    .first();
  await unit.locator("[data-record-open]").click();
  await expect(page.locator('[data-slot="record-panel"]')).toBeVisible();
  const counted = new Set<string>();
  let measured = 0;
  const perState: string[] = [];
  const problems: string[] = [];
  for (const where of ["record open", "pointer on the asking price"]) {
    if (where === "pointer on the asking price") {
      const price = body
        .locator('tbody tr[data-row-id] td[data-col-id="Listing.listPrice"]')
        .nth(1);
      await price.hover();
      await expect(price.locator("svg.lucide-pencil")).toBeVisible();
    }
    const icons = await seenIcons(page);
    measured += icons.length;
    perState.push(`${where} ${icons.length}`);
    icons.forEach((i) => counted.add(i.name));
    problems.push(...iconProblems(icons).map((p) => `${where}: ${p}`));
  }
  console.log(
    `co bieu tuong: ${measured} icons measured (${perState.join(", ")}), ${counted.size} kinds`,
  );
  expect(measured, "too few icons measured to stand for the screen").toBeGreaterThan(150);
  expect(problems).toEqual([]);

  // Red direction on the page: a 13 px pencil outside the column headers is named.
  await suaTrang(page, () => {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("class", "lucide lucide-pencil size-3.25");
    svg.setAttribute("style", "width:13px;height:13px;position:fixed;top:200px;left:200px");
    svg.setAttribute("data-fake", "");
    document.body.append(svg);
  });
  expect(iconProblems(await seenIcons(page))).toContain(
    "icon at 13 px outside the allowed exception: PencilIcon",
  );
});

// ------------------------------------------------------------------ hang cong cu dien thoai (E20)

interface ToolbarButton {
  name: string;
  slot: string;
  height: number;
  fontSize: string;
  border: string;
  background: string;
  /** The background as one canvas pixel paints it, r,g,b,a. */
  paint: string;
  pressed: boolean;
  bottom: number;
  /** The height a finger can press: the button's own, or the 44 px area a touch target spills around it. */
  tap: number;
  /** Whether the button shows an icon beside or instead of its words. */
  icon: boolean;
}

const clear = (color: string) =>
  color === "transparent" || /rgba\([^)]*,\s*0\)$/.test(color) || /\/\s*0\)$/.test(color);

/** What keeps the phone toolbar's buttons from being one family, in words. */
export function toolbarProblems(
  buttons: readonly ToolbarButton[],
  rowBottom: number,
  primary: string,
): string[] {
  const out: string[] = [];
  const main = (b: ToolbarButton) => b.slot === "save-view-changes";
  const plain = buttons.find((b) => !main(b) && !b.pressed && clear(b.border));
  for (const b of buttons) {
    if (Math.abs(b.height - 44) > 0.5) out.push(`${b.name} is ${b.height} px high, not 44`);
    if (b.fontSize !== buttons[0]!.fontSize)
      out.push(`${b.name} sets ${b.fontSize}, ${buttons[0]!.name} sets ${buttons[0]!.fontSize}`);
    if (b.bottom >= rowBottom) out.push(`${b.name} touches the toolbar's bottom line`);
    if (main(b)) {
      if (b.paint !== primary)
        out.push(`${b.name} is not in the primary colour: ${b.paint}, not ${primary}`);
      continue;
    }
    if (!clear(b.border))
      out.push(
        plain ? `${b.name} is outlined while ${plain.name} is not` : `${b.name} is outlined`,
      );
    if (!b.pressed && !clear(b.background)) out.push(`${b.name} has a fill while not pressed`);
  }
  return out;
}

/**
 * What keeps the two saves in the row under the phone toolbar from being one family with the toolbar (row VP10-3,
 * Hỏi-9; owner 2026-12-13 «Lối 1 gọn, nút 36»): 36 px to the eye and a 44 px finger area, the type of «Lọc», an icon
 * each, the main save in the primary colour and the other one with neither frame nor fill, all above the row's line.
 */
export function savesRowProblems(
  saves: readonly ToolbarButton[],
  toolbarFont: string,
  rowBottom: number,
  primary: string,
): string[] {
  const out: string[] = [];
  for (const b of saves) {
    if (Math.abs(b.height - 36) > 0.5) out.push(`${b.name} is ${b.height} px high, not 36`);
    if (b.tap < 43.5) out.push(`${b.name} takes a finger on ${b.tap} px, not 44`);
    if (b.fontSize !== toolbarFont)
      out.push(`${b.name} sets ${b.fontSize}, the toolbar sets ${toolbarFont}`);
    if (!b.icon) out.push(`${b.name} has no icon`);
    if (b.bottom >= rowBottom) out.push(`${b.name} touches the row's bottom line`);
    if (b.slot === "save-view-changes") {
      if (b.paint !== primary)
        out.push(`${b.name} is not in the primary colour: ${b.paint}, not ${primary}`);
      continue;
    }
    if (!clear(b.border)) out.push(`${b.name} is outlined`);
    if (!clear(b.background)) out.push(`${b.name} has a fill`);
  }
  return out;
}

/** The buttons of the phone toolbar, or of the row under it that holds the saves of a changed view (VP10-3, Hỏi-9). */
async function readToolbar(
  page: Page,
  slot: "phone-toolbar" | "phone-toolbar-row" = "phone-toolbar",
) {
  const bar = page.locator(`[data-slot="${slot}"]`).first();
  // No hover and no colour still moving: read each button as it rests.
  await page.mouse.move(0, 0);
  await bar.evaluate((el) =>
    Promise.all(el.getAnimations({ subtree: true }).map((a) => a.finished.catch(() => null))),
  );
  const rowBottom = await bar.evaluate((el) => el.getBoundingClientRect().bottom);
  // Both colours as one canvas pixel paints them (r,g,b,a), so an oklab mix and an rgb value compare alike.
  const primary = await suaTrang(page, () => {
    const probe = document.createElement("div");
    probe.style.background = "var(--primary)";
    document.body.append(probe);
    const c = getComputedStyle(probe).backgroundColor;
    probe.remove();
    const ctx = document.createElement("canvas").getContext("2d")!;
    ctx.fillStyle = c;
    ctx.fillRect(0, 0, 1, 1);
    return Array.from(ctx.getImageData(0, 0, 1, 1).data).join(",");
  });
  const buttons = await bar.locator("button").evaluateAll((els) => {
    const toPixel = (c: string) => {
      const ctx = document.createElement("canvas").getContext("2d")!;
      ctx.fillStyle = c;
      ctx.fillRect(0, 0, 1, 1);
      return Array.from(ctx.getImageData(0, 0, 1, 1).data).join(",");
    };
    return els
      .filter((el) => el.getBoundingClientRect().width > 0)
      .map((el) => {
        const s = getComputedStyle(el);
        const r = el.getBoundingClientRect();
        return {
          name: (el.getAttribute("aria-label") ?? el.textContent ?? "").trim(),
          slot: el.getAttribute("data-slot") ?? "",
          height: r.height,
          fontSize: s.fontSize,
          border: s.borderTopColor,
          background: s.backgroundColor,
          paint: toPixel(s.backgroundColor),
          pressed: el.getAttribute("aria-pressed") === "true",
          bottom: r.bottom,
          tap: Math.max(
            r.height,
            parseFloat(
              getComputedStyle(el.closest('[data-slot="touch-target"]') ?? el, "::before").height,
            ) || 0,
          ),
          icon: el.querySelector("svg") !== null,
        };
      });
  });
  return { buttons, rowBottom, primary };
}

/**
 * Hand-written: the toolbar of a view as saved, and of an open view with unsaved changes, where the opener of a new view
 * gives its place to the two saves of row 2c (record ap-quyet-dinh-thiet-ke-0312, ledger line on E20). Since row VP10-3
 * (Hỏi-9, owner 2026-11-27) the two saves stand with their words in the row under the toolbar, not in it.
 */
const TOOLBAR = {
  // Row IA-3 (G-0812-28): the views button stands before the saves, its icon alone, named «Góc nhìn».
  unchanged: ["Lọc", "Nhóm theo Toà", "Góc nhìn", "Thêm góc nhìn"],
  changed: ["Lọc", "Nhóm theo Toà", "Góc nhìn"],
  changedRow: ["Lưu thay đổi", "Lưu thành mới"],
};

test("hang cong cu dien thoai: the phone toolbar's buttons are one family", async ({ browser }) => {
  test.skip(test.info().project.name !== "360", "the record names 360");
  await makeSampleCompany();
  for (const scheme of ["light", "dark"] as const) {
    const context = await browser.newContext({
      viewport: { width: 360, height: 800 },
      colorScheme: scheme,
    });
    const page = await context.newPage();
    await signInWithCode(page, samplePerson("ListAgent").email);
    await page.goto("/inventory");
    await regionReady(page);
    await page.locator('[data-slot="phone-card"]').first().waitFor();

    // A view as it was saved: «Lọc», the grouping toggle and the opener of a new view.
    const before = await readToolbar(page);
    console.log(
      `hang cong cu (${scheme}, unchanged): ${before.buttons.length} buttons ${JSON.stringify(before.buttons.map((b) => b.name))}`,
    );
    expect(
      before.buttons.map((b) => b.name),
      scheme,
    ).toEqual(TOOLBAR.unchanged);
    expect(toolbarProblems(before.buttons, before.rowBottom, before.primary), scheme).toEqual([]);

    // Save a view, then change it: «Thêm góc nhìn» gives its place to «Lưu thay đổi» and «Lưu thành mới».
    await page.getByRole("button", { name: label("AddSavedView") }).click();
    const dialog = page.getByRole("dialog");
    await dialog.getByRole("textbox").fill(`[Góc] ${scheme}`);
    await dialog.getByRole("button", { name: label("SaveView"), exact: true }).click();
    await expect(page).toHaveURL(/view=/);
    await regionReady(page);
    // Row BH-4: grouping is a tick of «Hiển thị».
    await toggleGrouping(page);
    await expect(page.locator('[data-slot="save-view-changes"]')).toBeVisible();
    const after = await readToolbar(page);
    console.log(
      `hang cong cu (${scheme}, changed): ${after.buttons.length} buttons ${JSON.stringify(after.buttons.map((b) => b.name))}`,
    );
    expect(
      after.buttons.map((b) => b.name),
      scheme,
    ).toEqual(TOOLBAR.changed);
    expect(toolbarProblems(after.buttons, after.rowBottom, after.primary), scheme).toEqual([]);
    // The two saves, in the row under the toolbar: one family with the toolbar's buttons, at 36 px to the eye.
    const row = await readToolbar(page, "phone-toolbar-row");
    console.log(
      `hang cong cu (${scheme}, row): ${row.buttons.length} buttons ${JSON.stringify(row.buttons.map((b) => b.name))}`,
    );
    expect(
      row.buttons.map((b) => b.name),
      scheme,
    ).toEqual(TOOLBAR.changedRow);
    expect(
      savesRowProblems(row.buttons, after.buttons[0]!.fontSize, row.rowBottom, row.primary),
      scheme,
    ).toEqual([]);
    await context.close();
  }
});

test("hang cong cu dien thoai: red direction, an outlined secondary button is named", () => {
  const base = {
    slot: "",
    height: 44,
    fontSize: "14px",
    background: "rgba(0, 0, 0, 0)",
    paint: "0,0,0,0",
    pressed: false,
    bottom: 100,
    tap: 44,
    icon: true,
  };
  const outlined = [
    { ...base, name: "Lọc", border: "rgba(0, 0, 0, 0)" },
    { ...base, name: "Lưu góc nhìn", border: "rgb(228, 228, 231)" },
  ];
  expect(toolbarProblems(outlined, 120, "0,0,255,255")).toContain(
    "Lưu góc nhìn is outlined while Lọc is not",
  );
  const pale = [
    {
      ...base,
      name: "Lưu thay đổi",
      slot: "save-view-changes",
      border: "rgba(0, 0, 0, 0)",
      paint: "0,0,255,204",
    },
  ];
  expect(toolbarProblems(pale, 120, "0,0,255,255")).toContain(
    "Lưu thay đổi is not in the primary colour: 0,0,255,204, not 0,0,255,255",
  );
  // The saves row: a save 44 px to the eye with no icon, and one only 36 px to the finger.
  const tall = [
    { ...base, name: "Lưu thành mới", height: 44, icon: false, border: "rgba(0, 0, 0, 0)" },
  ];
  expect(savesRowProblems(tall, "14px", 120, "0,0,255,255")).toEqual([
    "Lưu thành mới is 44 px high, not 36",
    "Lưu thành mới has no icon",
  ]);
  const small = [
    { ...base, name: "Lưu thành mới", height: 36, tap: 36, border: "rgba(0, 0, 0, 0)" },
  ];
  expect(savesRowProblems(small, "14px", 120, "0,0,255,255")).toEqual([
    "Lưu thành mới takes a finger on 36 px, not 44",
  ]);
});
