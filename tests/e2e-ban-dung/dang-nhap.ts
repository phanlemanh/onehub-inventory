// Signing in on a production build, which writes no code anywhere (record trang-cu-khong-ghi-nham): the request for a mail is
// answered here, so nothing leaves the machine, and a code is put in the scratch database, hashed as the server hashes it.
// Everything a person does on the sign-in screen is done on it.
import { createHmac, randomInt } from "node:crypto";

import { expect, type Page } from "@playwright/test";

import { pageReady } from "../e2e/sua-trang";
import { rows } from "../e2e-db/them-can-san";

export async function signInOnBuild(page: Page, email: string): Promise<void> {
  const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
  const asksForCode = (url: URL) => url.pathname === "/api/v1/auth/code";
  await page.route(asksForCode, (route) => route.fulfill({ json: { ok: true } }));
  await page.goto("/login?next=%2F");
  await expect(page.locator('[data-state="email"][data-ready]')).toBeVisible();
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Email").press("Enter");
  await expect(page.locator('[data-state="code"]')).toBeVisible();
  const hash = createHmac("sha256", process.env["E2E_BUILD_SECRET"]!)
    .update(`${email.trim().toLowerCase()}:${code}`)
    .digest("hex");
  await rows(
    `insert into identity.login_codes (email, code_hash, expires_at) values ($1, $2, now() + interval '10 minutes')
     on conflict (email) do update set code_hash = excluded.code_hash, expires_at = excluded.expires_at, failed_attempts = 0`,
    [email, hash],
  );
  await page.getByLabel("Mã đăng nhập").fill(code);
  await page.getByLabel("Mã đăng nhập").press("Enter");
  await page.waitForURL((u) => u.pathname === "/" && u.search === "");
  await pageReady(page);
  await page.unroute(asksForCode);
}
