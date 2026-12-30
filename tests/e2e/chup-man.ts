// Pictures for whoever judges a row by eye. The test that goes through every state of a table hands each state here, and nothing
// happens unless STATE_PICTURES names a folder: `chay.sh anh` of the record does, a grading run of the test itself does not.
import { mkdirSync } from "node:fs";
import { join } from "node:path";

import type { Page } from "@playwright/test";

import { dungYen } from "./dung-yen";
import { chupAnh } from "./sua-trang";

const DIR = process.env["STATE_PICTURES"] ?? "";
export const TAKES_PICTURES = DIR !== "";

/** `<state>-<width>.png` in the light and `<state>-<width>-dark.png` in the dark. */
export async function pictured(page: Page, state: string): Promise<void> {
  if (!TAKES_PICTURES) return;
  mkdirSync(DIR, { recursive: true });
  const name = `${state.replace(/[^\p{L}\p{N}]+/gu, "-")}-${page.viewportSize()!.width}`;
  await page.mouse.move(0, 0);
  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme });
    await dungYen(page);
    const dark = colorScheme === "dark" ? "-dark" : "";
    await chupAnh(page, { path: join(DIR, `${name}${dark}.png`) });
  }
  await page.emulateMedia({ colorScheme: "light" });
}
