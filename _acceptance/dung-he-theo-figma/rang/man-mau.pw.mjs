// E13 (AC-7): Bảng hàng at 360 (sheet open) and 1440, light and dark, signed out with the sample data. Saves one frame
// per size and mode to _acceptance/dung-he-theo-figma/evidence/, and measures on the running page the colour each role
// paints (a probe filled with var(--role), read back as a pixel), compared with the target table of rang/matrix.mjs
// built from the answers on the sheet. A role off by more than one step per channel fails with its name.
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { expect, test } from "@playwright/test";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../../..");
const evidence = path.join(here, "..", "evidence");
const { build } = await import(path.join(here, "matrix.mjs"));
const matrix = await build(root);
const roles = [...new Set(matrix.rows.map((r) => r.role))];

const rgba = (hex) => {
  const h = hex.replace("#", "");
  const n = (i) => parseInt(h.slice(i, i + 2), 16);
  return [n(0), n(2), n(4), h.length === 8 ? n(6) : 255];
};

for (const scheme of ["light", "dark"]) {
  test(`Bảng hàng shows the answered colours (${scheme})`, async ({ page }, info) => {
    const width = info.project.name;
    await page.emulateMedia({ colorScheme: scheme });
    await page.goto("/inventory");
    await expect(page.locator("h1")).toBeVisible();
    await page.waitForFunction(() => document.documentElement.hasAttribute("data-hydrated"), null, { timeout: 60_000 });
    if (scheme === "dark") await expect(page.locator("html")).toHaveClass(/\bdark\b/);
    // The grid paints its rows a moment after hydration: wait for the status labels of the sample rows.
    // A phone shows the rows as a list, not a table: wait for a price of a sample row either way.
    const body = page.locator('[data-slot="data-region-body"]').getByText(/tỷ/);
    await expect(body.first()).toBeVisible({ timeout: 30_000 });
    await page.waitForTimeout(300);
    mkdirSync(evidence, { recursive: true });
    await page.screenshot({ path: path.join(evidence, `E13-${width}-${scheme}.png`) });
    if (width === "360") {
      // The sidebar of a phone is a sheet: open it for its own frame.
      await page.locator('[data-slot="app-shell-top-bar"] button').first().click();
      await page.waitForTimeout(400);
      await page.screenshot({ path: path.join(evidence, `E13-${width}-${scheme}-thanh-ben.png`) });
    }

    const painted = await page.evaluate((names) => {
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 1;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      const probe = document.createElement("div");
      document.body.appendChild(probe);
      const out = {};
      for (const name of names) {
        probe.style.color = `var(--${name})`;
        const css = getComputedStyle(probe).color;
        ctx.clearRect(0, 0, 1, 1);
        ctx.fillStyle = css;
        ctx.fillRect(0, 0, 1, 1);
        out[name] = { css, px: [...ctx.getImageData(0, 0, 1, 1).data] };
      }
      probe.remove();
      // Real surfaces of the screen.
      const bg = (sel) => {
        const el = document.querySelector(sel);
        return el ? getComputedStyle(el).backgroundColor : null;
      };
      out["@body"] = { css: getComputedStyle(document.body).backgroundColor };
      out["@sidebar"] = { css: bg('[data-slot="sidebar-inner"]') ?? bg('[data-slot="sidebar"]') };
      return out;
    }, roles);

    const rows = [];
    const off = [];
    for (const r of matrix.rows.filter((x) => x.mode === scheme)) {
      const want = rgba(r.target);
      const got = painted[r.role].px;
      // getImageData gives straight (not premultiplied) RGBA: compare each channel and the alpha.
      const same = got.every((c, i) => Math.abs(c - want[i]) <= 2);
      rows.push(`| ${r.role} | ${r.target} | ${painted[r.role].css} | ${same ? "khớp" : "LỆCH"} |`);
      if (!same) off.push(`man-mau: --${r.role} ${scheme} at ${width} paints ${painted[r.role].css}, target ${r.target}`);
    }
    writeFileSync(
      path.join(evidence, `E13-${width}-${scheme}-so-mau.md`),
      [`# Bảng hàng ${width} ${scheme}: màu đo trên màn và màu đích`, "", `nền trang: ${painted["@body"].css} · thanh bên: ${painted["@sidebar"].css}`, "", "| vai | đích | đo trên màn | |", "|---|---|---|---|", ...rows, ""].join("\n"),
    );
    expect(off, off.join("\n")).toEqual([]);
  });
}
