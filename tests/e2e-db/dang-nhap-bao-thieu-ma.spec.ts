// Record dang-nhap-bao-thieu-ma-lan-sau (Ngoài-3 of ap-quyet-dinh-thiet-ke-0312), in a real browser on this lane's
// Postgres: a test person presses sign in with three digits, then gets a new code — by «Gửi mã mới» (AC-1) or by
// «Dùng email khác» and sending again (AC-2). The new code step shows the hint and no red line; the person then signs in
// with the new code from this run's outbox, as signInWithCode does (AC-3, control: the flow still ends signed in).
// With THIEU_MA_ANH=1 each way writes a before/after pair to _acceptance/dang-nhap-bao-thieu-ma-lan-sau/evidence/.
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { expect, test, type Page } from "@playwright/test";
import pg from "pg";

import { LOGIN_COPY } from "../../src/app/login/copy";
import { chupAnh } from "../e2e/sua-trang";

import { shellReady } from "./dang-nhap-vai";

const RUN = process.env["E2E_DB_RUN"] ?? `${process.pid}`;
const DB_PORT = process.env["DB_PORT"] ?? "5563";
const OWNER_URL = `postgres://postgres:local-only@127.0.0.1:${DB_PORT}/dang_nhap_e2e_${RUN}`;
const COMPANY = "[Sàn thử báo thiếu mã]";
const OUTBOX = join(tmpdir(), `onehub-e2e-db-outbox-${RUN}.jsonl`);

/** The code mails of this run's outbox for one email, oldest first (the reader of signInWithCode, which is pinned). */
function codesFor(email: string): { text: string }[] {
  if (!existsSync(OUTBOX)) return [];
  return readFileSync(OUTBOX, "utf8")
    .split("\n")
    .filter(Boolean)
    .map((l) => JSON.parse(l) as { email: string; text: string; kind?: string })
    .filter((m) => m.email === email && m.kind !== "invite");
}

/** A proof image, only on demand (THIEU_MA_ANH=1). */
async function shot(page: Page, name: string): Promise<void> {
  if (process.env["THIEU_MA_ANH"] !== "1") return;
  const dir = join(process.cwd(), "_acceptance/dang-nhap-bao-thieu-ma-lan-sau/evidence");
  mkdirSync(dir, { recursive: true });
  await chupAnh(page, { path: join(dir, `${name}.png`) });
}

const personOf = (way: string, width: string) => ({
  name: `[Tên] Thiếu mã ${way} ${width}`,
  email: `thieu-ma-${way}-${width}-${RUN}@example.test`,
});

async function owner<T>(text: string, values: unknown[] = []): Promise<T[]> {
  const db = new pg.Client({ connectionString: OWNER_URL });
  await db.connect();
  try {
    return (await db.query(text, values)).rows as T[];
  } finally {
    await db.end();
  }
}

/** One company of this file per run, and one ListAgent per way and width. */
async function makePerson(p: { name: string; email: string }): Promise<void> {
  const found = await owner<{ id: string }>("select id from companies where name = $1", [COMPANY]);
  const company =
    found[0]?.id ??
    (
      await owner<{ id: string }>("insert into companies (name) values ($1) returning id", [
        COMPANY,
      ])
    )[0]!.id;
  const user = (
    await owner<{ id: string }>(
      "insert into identity.users (email, name) values ($1, $2) returning id",
      [p.email, p.name],
    )
  )[0]!.id;
  await owner(
    "insert into company_members (company_id, user_id, name, roles) values ($1, $2, $3, $4)",
    [company, user, p.name, ["ListAgent"]],
  );
}

const codeStep = (page: Page) => page.locator('[data-state="code"]');
const codeField = (page: Page) => page.getByLabel("Mã đăng nhập");

/** Sends a code to the email from the email step and waits for its mail; returns the code. */
async function askCode(page: Page, email: string): Promise<string> {
  const before = codesFor(email).length;
  await expect(page.locator('[data-state="email"][data-ready]')).toBeVisible();
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Email").press("Enter");
  await expect(codeStep(page)).toBeVisible();
  return newCode(email, before);
}

async function newCode(email: string, before: number): Promise<string> {
  await expect.poll(() => codesFor(email).length, { timeout: 10_000 }).toBe(before + 1);
  const found =
    codesFor(email)
      .at(-1)!
      .text.match(/\b\d{6}\b/g) ?? [];
  if (found.length !== 1) throw new Error(`thu toi ${email} khong mang dung mot ma`);
  return found[0]!;
}

async function pressShort(page: Page, way: string, width: string): Promise<void> {
  await codeField(page).fill("123");
  await codeStep(page).locator('button[type="submit"]').click();
  await expect(codeStep(page).getByRole("alert")).toHaveText(LOGIN_COPY.codeShort(6));
  await shot(page, `${way}-truoc-${width}`);
}

/** The fresh code step: hint shown, no red line, field empty and not invalid. */
async function expectClean(page: Page, way: string, width: string): Promise<void> {
  await expect(codeStep(page).getByRole("alert")).toHaveCount(0);
  await expect(page.locator("#login-code-hint")).toHaveText(LOGIN_COPY.codeHint);
  await expect(codeField(page)).toHaveValue("");
  await expect(codeField(page)).not.toHaveAttribute("aria-invalid", /.*/);
  await shot(page, `${way}-${width}`);
}

async function signInWith(page: Page, code: string): Promise<void> {
  await codeField(page).fill(code);
  await codeField(page).press("Enter");
  await page.waitForURL((u) => u.pathname === "/" && u.search === "");
  await shellReady(page);
}

test("bao thieu ma gui ma moi: a new code clears the short line, then the new code signs in", async ({
  page,
}, info) => {
  // 1W-7 luot thu: do o lan chay 1, chi o kho 414 (temporary, reverted after the rerun trial of row 1w).
  expect(process.env["GITHUB_RUN_ATTEMPT"] === "1" && info.project.name === "414").toBe(false);
  const p = personOf("gui-lai", info.project.name);
  await makePerson(p);
  await page.goto("/login?next=%2F");
  const first = await askCode(page, p.email);
  await pressShort(page, "gui-lai", info.project.name);
  const before = codesFor(p.email).length;
  await page.getByRole("button", { name: LOGIN_COPY.resend }).click();
  const code = await newCode(p.email, before);
  expect(code, "resend: the new mail carries the first code").not.toBe(first);
  await expectClean(page, "gui-lai", info.project.name);
  await signInWith(page, code);
});

test("bao thieu ma doi email: back to the email step and a new code clears the short line", async ({
  page,
}, info) => {
  const p = personOf("doi-email", info.project.name);
  await makePerson(p);
  await page.goto("/login?next=%2F");
  const first = await askCode(page, p.email);
  await pressShort(page, "doi-email", info.project.name);
  await page.getByRole("button", { name: LOGIN_COPY.otherEmail }).click();
  const code = await askCode(page, p.email);
  expect(code, "other email: the new mail carries the first code").not.toBe(first);
  await expectClean(page, "doi-email", info.project.name);
  await signInWith(page, code);
});
