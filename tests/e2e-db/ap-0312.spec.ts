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
import { expect, test, type Page } from "@playwright/test";
import pg from "pg";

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

import { ROLES, signInWithCode } from "./dang-nhap-vai";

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
const barPerson = (role: Role) => ({
  name: `[Tên] Thanh dưới ${ROLES.indexOf(role) + 1}`,
  email: `ap-0312-bar-${role.toLowerCase()}-${RUN}@example.test`,
});

/** The bottom bar's company: one person per role, and the sample inventory. */
async function makeBarCompany(): Promise<void> {
  const name = "[Sàn thử áp 03/12 thanh dưới]";
  if ((await owner("select id from companies where name = $1", [name])).length > 0) return;
  const id = (
    await owner<{ id: string }>("insert into companies (name) values ($1) returning id", [name])
  )[0]!.id;
  for (const role of ROLES) {
    const p = barPerson(role);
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
  await ask.getByRole("button", { name: label("DiscardChanges") }).click();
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
    await confirm.getByRole("button").last().click();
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
 * Hand-written from Gate 1 Hỏi-1 and the permission table (ontology/actions.yaml): every role opens Hôm nay, Bảng hàng
 * and Đã gửi, then the account. The company's admin screens and the import screen stay in the sheet.
 */
const BAR_OF: Record<Role, string[]> = {
  ListAgent: ["Hôm nay", "Bảng hàng", "Đã gửi", LOGIN_COPY.account],
  BuyerAgent: ["Hôm nay", "Bảng hàng", "Đã gửi", LOGIN_COPY.account],
  TeamLead: ["Hôm nay", "Bảng hàng", "Đã gửi", LOGIN_COPY.account],
  CompanyAdmin: ["Hôm nay", "Bảng hàng", "Đã gửi", LOGIN_COPY.account],
};

test("thanh duoi theo vai: each role's bottom bar, out of the record's way, never over the last card", async ({
  browser,
}) => {
  test.skip(test.info().project.name !== "360", "the phone width of the record");
  await makeBarCompany();
  for (const role of ROLES) {
    const context = await browser.newContext({ viewport: { width: 360, height: 800 } });
    const page = await context.newPage();
    await signInWithCode(page, barPerson(role).email);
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
