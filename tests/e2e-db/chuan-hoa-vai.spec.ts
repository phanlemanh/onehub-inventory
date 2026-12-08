// VP11-2 chuan-hoa-he-design-2, AC-9 (E12) on this lane's Postgres: member roles show in one neutral badge, in light
// and in dark — no brand colour, and none of the six unit statuses' colours, so a role never reads as a status.
//   DB_LANE=vp112 DB_PORT=5591 npx playwright test -c playwright.db.config.ts tests/e2e-db/chuan-hoa-vai.spec.ts
// The company of chuan-hoa-san.ts has one person per role; the company admin opens the members page. The status
// colours are read from the kit's own badge, drawn on the same page with each status tone. Colours are compared in
// CIELAB with ΔE2000. Each verdict runs on what the page did (green) and on what the broken rule would have done (red).
// Measured 2026-12-05: the kit's `secondary` badge is not grey in this theme (--secondary is OneHub bright blue 100 in
// light, 900 in dark), so the roles take the kit's neutral `outline` badge; and the grey status tone's text is the
// page's own text, so a role is compared with the statuses' colours, not with that grey (see checkRoles).
import { expect, test, type Page } from "@playwright/test";

import { badgeVariants } from "../../src/components/reui/badge";
import { STATUS_TONE } from "../../src/lib/format";

import { suaTrang } from "../e2e/sua-trang";

import {
  CHUAN_HOA_COMPANY,
  chuanHoaState,
  keepChuanHoaSessions,
  makeChuanHoaCompany,
  owner,
} from "./chuan-hoa-san";

type Rgb = [number, number, number];
type Lab = [number, number, number];

/** sRGB (0-255) to CIELAB (D65). */
function lab([r, g, b]: Rgb): Lab {
  const lin = (c: number) => {
    const v = c / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  const [R, G, B] = [lin(r), lin(g), lin(b)];
  const X = (R * 0.4124 + G * 0.3576 + B * 0.1805) / 0.95047;
  const Y = R * 0.2126 + G * 0.7152 + B * 0.0722;
  const Z = (R * 0.0193 + G * 0.1192 + B * 0.9505) / 1.08883;
  const f = (t: number) => (t > 216 / 24389 ? Math.cbrt(t) : ((24389 / 27) * t + 16) / 116);
  const [fx, fy, fz] = [f(X), f(Y), f(Z)];
  return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
}

const chroma = ([, a, b]: Lab) => Math.hypot(a, b);

/** CIEDE2000 colour difference. */
function deltaE([L1, a1, b1]: Lab, [L2, a2, b2]: Lab): number {
  const rad = Math.PI / 180;
  const C1 = Math.hypot(a1, b1);
  const C2 = Math.hypot(a2, b2);
  const Cm = (C1 + C2) / 2;
  const G = 0.5 * (1 - Math.sqrt(Cm ** 7 / (Cm ** 7 + 25 ** 7)));
  const a1p = (1 + G) * a1;
  const a2p = (1 + G) * a2;
  const C1p = Math.hypot(a1p, b1);
  const C2p = Math.hypot(a2p, b2);
  const h = (a: number, b: number) =>
    a === 0 && b === 0 ? 0 : (Math.atan2(b, a) / rad + 360) % 360;
  const h1p = h(a1p, b1);
  const h2p = h(a2p, b2);
  const dLp = L2 - L1;
  const dCp = C2p - C1p;
  let dhp = 0;
  if (C1p * C2p !== 0) {
    dhp = h2p - h1p;
    if (dhp > 180) dhp -= 360;
    else if (dhp < -180) dhp += 360;
  }
  const dHp = 2 * Math.sqrt(C1p * C2p) * Math.sin((dhp / 2) * rad);
  const Lmp = (L1 + L2) / 2;
  const Cmp = (C1p + C2p) / 2;
  let hmp = h1p + h2p;
  if (C1p * C2p !== 0) {
    if (Math.abs(h1p - h2p) > 180) hmp += h1p + h2p < 360 ? 360 : -360;
    hmp /= 2;
  }
  const T =
    1 -
    0.17 * Math.cos((hmp - 30) * rad) +
    0.24 * Math.cos(2 * hmp * rad) +
    0.32 * Math.cos((3 * hmp + 6) * rad) -
    0.2 * Math.cos((4 * hmp - 63) * rad);
  const dTheta = 30 * Math.exp(-(((hmp - 275) / 25) ** 2));
  const Rc = 2 * Math.sqrt(Cmp ** 7 / (Cmp ** 7 + 25 ** 7));
  const Sl = 1 + (0.015 * (Lmp - 50) ** 2) / Math.sqrt(20 + (Lmp - 50) ** 2);
  const Sc = 1 + 0.045 * Cmp;
  const Sh = 1 + 0.015 * Cmp * T;
  const Rt = -Math.sin(2 * dTheta * rad) * Rc;
  return Math.sqrt(
    (dLp / Sl) ** 2 + (dCp / Sc) ** 2 + (dHp / Sh) ** 2 + Rt * (dCp / Sc) * (dHp / Sh),
  );
}

/** One badge as seen: its words, and its text and background as drawn on the page. */
type Seen = { words: string; text: Rgb; bg: Rgb };

/**
 * Reads, in the page, the role badges of every member row, the brand colour, and the kit's badge drawn with each class
 * list asked for (the six status tones, as the inventory draws its status badges, and the kit's `secondary`), inside
 * the same page and theme. A colour is flattened onto what is under it, through a canvas, so a translucent background
 * is compared as seen.
 */
async function measure(
  page: Page,
  probes: Record<string, string>,
): Promise<{ roles: Seen[]; primary: Rgb; probes: Record<string, Seen> }> {
  // Through the shared door (tests/e2e/sua-trang.ts): the probes are added to the page, after it has hydrated.
  return suaTrang(
    page,
    (classes: Record<string, string>) => {
      type Rgb = [number, number, number];
      const pixel = (css: string, under: Rgb): Rgb => {
        const c = document.createElement("canvas");
        c.width = c.height = 1;
        const x = c.getContext("2d")!;
        x.fillStyle = `rgb(${under.join(" ")})`;
        x.fillRect(0, 0, 1, 1);
        x.fillStyle = css;
        x.fillRect(0, 0, 1, 1);
        const d = x.getImageData(0, 0, 1, 1).data;
        return [d[0]!, d[1]!, d[2]!];
      };
      /** The colour under an element: its ancestors' backgrounds, flattened from the page down. */
      const under = (el: Element): Rgb => {
        const chain: Element[] = [];
        for (let e = el.parentElement; e; e = e.parentElement) chain.unshift(e);
        let at: Rgb = [255, 255, 255];
        for (const e of chain) at = pixel(getComputedStyle(e).backgroundColor, at);
        return at;
      };
      const seen = (el: HTMLElement) => {
        const bg = pixel(getComputedStyle(el).backgroundColor, under(el));
        return { words: el.innerText.trim(), bg, text: pixel(getComputedStyle(el).color, bg) };
      };
      const roles = [
        ...document.querySelectorAll<HTMLElement>(
          '[data-member] [data-part="tags"] [data-slot="badge"]',
        ),
      ].map(seen);
      const host =
        document.querySelector<HTMLElement>('[data-member] [data-part="tags"]') ?? document.body;
      const probe = (className: string) => {
        const el = document.createElement("span");
        el.className = className;
        el.textContent = "·";
        host.appendChild(el);
        const s = seen(el);
        el.remove();
        return s;
      };
      const primary = probe("text-primary").text;
      return {
        roles,
        primary,
        probes: Object.fromEntries(Object.entries(classes).map(([k, c]) => [k, probe(c)])),
      };
    },
    probes,
  );
}

type Badge = { words: string; text: Lab; bg: Lab };
const asLab = (s: Seen): Badge => ({ words: s.words, text: lab(s.text), bg: lab(s.bg) });

/** The most chroma a neutral colour may have (CIELAB C*ab). */
const NEUTRAL = 8;

/**
 * AC-9's verdict on one theme. Every role badge is the same badge; it is neutral (text and fill); its text is not the
 * brand colour and not the colour of a status. A status tone whose text is itself neutral (the grey «Chưa đủ để rao»,
 * owner 2026-11-27) has no colour a role could carry: its text is the page's own text, which any neutral label shares.
 * Throws the pinned message of the broken rule.
 */
function checkRoles(
  roles: Badge[],
  primary: Lab,
  statuses: Record<string, Lab>,
  theme: string,
): void {
  if (roles.length === 0) throw new Error("no role badge found");
  const first = roles[0]!;
  for (const r of roles) {
    if (deltaE(r.text, first.text) > 2 || deltaE(r.bg, first.bg) > 2)
      throw new Error(`role badges differ: «${r.words}» and «${first.words}» (${theme})`);
    if (deltaE(r.text, primary) < 12) throw new Error("role badge carries the primary colour");
    for (const [tone, text] of Object.entries(statuses))
      if (chroma(text) > NEUTRAL && deltaE(r.text, text) < 12)
        throw new Error(`role badge carries the colour of the status tone ${tone} (${theme})`);
    if (chroma(r.text) > NEUTRAL)
      throw new Error(`role text has colour: chroma ${chroma(r.text).toFixed(1)} (${theme})`);
    if (chroma(r.bg) > NEUTRAL)
      throw new Error(
        `role badge has a coloured fill: chroma ${chroma(r.bg).toFixed(1)} (${theme})`,
      );
  }
}

/** 4 roles × 2 themes. */
function checkCount(n: number): void {
  if (n !== 8) throw new Error(`measured ${n} of 8 cases`);
}

test.describe.configure({ mode: "serial" });

test.describe("AC-9 · neutral roles", () => {
  test.skip(
    () => test.info().project.name !== "1440",
    "one width: the colours are measured at 1440",
  );

  test.beforeAll(async ({ browser }, info) => {
    if (info.project.name !== "1440") return;
    const made = await owner<{ id: string }>("select id from companies where name = $1", [
      CHUAN_HOA_COMPANY,
    ]);
    if (made.length === 0) await makeChuanHoaCompany();
    await keepChuanHoaSessions(browser);
  });

  // The six status tones' classes, as the inventory draws its status badges.
  const tones = Object.fromEntries(
    [...new Set(Object.values(STATUS_TONE))].map((tone) => [
      tone,
      badgeVariants({ variant: tone }),
    ]),
  );

  test("every role badge is the same neutral badge, in light and in dark", async ({ browser }) => {
    expect(Object.keys(tones), "the six status tones").toHaveLength(6);
    let measured = 0;
    for (const colorScheme of ["light", "dark"] as const) {
      const context = await browser.newContext({
        storageState: chuanHoaState("CompanyAdmin"),
        viewport: { width: 1440, height: 900 },
        colorScheme,
      });
      const page = await context.newPage();
      await page.goto("/settings/members");
      await expect(page.locator('[data-state="ready"]')).toBeVisible();
      await expect(page.locator("html")).toHaveClass(
        colorScheme === "dark" ? /\bdark\b/ : /^(?!.*\bdark\b)/,
      );
      const seen = await measure(page, {
        ...tones,
        secondary: badgeVariants({ variant: "secondary" }),
      });
      const primary = lab(seen.primary);
      const statuses = Object.fromEntries(
        Object.keys(tones).map((tone) => [tone, lab(seen.probes[tone]!.text)]),
      );
      checkRoles(seen.roles.map(asLab), primary, statuses, colorScheme);
      measured += new Set(seen.roles.map((r) => r.words)).size;

      // Red, on the same page: the brand's light badge (the roles' colour before this row), the kit's `secondary`
      // (blue in this theme: --secondary is OneHub bright blue 100 / 900), and a page without role badges.
      expect(() =>
        checkRoles([asLab(seen.probes["primary-light"]!)], primary, statuses, colorScheme),
      ).toThrow("role badge carries the primary colour");
      expect(() =>
        checkRoles([asLab(seen.probes["secondary"]!)], primary, statuses, colorScheme),
      ).toThrow("role badge has a coloured fill");
      expect(() => checkRoles([], primary, statuses, colorScheme)).toThrow("no role badge found");
      await context.close();
    }
    checkCount(measured);
  });

  test("the count fails when a role or a theme is missing", () => {
    expect(() => checkCount(7)).toThrow("measured 7 of 8 cases");
  });
});
