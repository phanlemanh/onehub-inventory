// Row BH-3 (cot-trai-mot-kieu), evals E1, E2, E3 and E5 on this lane's Postgres: a signed-in TeamLead (the role that
// opens all three screens) meets one look in the left column of the inventory, the contacts and the settings.
//   AC-1 heads in capitals at 12 px, their words the label's own, at 1440. Breaks: «group head <tên> not in capitals»,
//     «group head <tên> text changed», «group head <tên> is <n>px, expected 12px».
//   AC-2 one edge at 1024 and 1440: each first-level entry starts with an icon or a dot hidden from a screen reader,
//     their left edges and the head's text within 1 px; no vertical line, no count. Breaks: «entry <tên> has no icon»,
//     «entry <tên> sits <n>px off the column edge», «entry <tên> has a vertical line», «entry <tên> shows a count».
//   AC-3 the contact types' four dots, light and dark, at 1440; a press opens the type. Breaks: «dots of <a> and <b> share
//     a color», «dot of <tên> invisible in <scheme>», «<tên> did not open <href>».
//   AC-5 the three screens at 360, 414 (the ☰ sheet), 1024 and 1440, light and dark (24 cases): AC-1 and AC-2 hold, the
//     open entry is lit, icons and dots show against the column, axe finds nothing serious in the column. Breaks:
//     «entry <tên> has no icon at <w>», «dot of <tên> invisible in dark», «open entry <tên> not lit».
// BH3_ANH=1 writes the record's pictures into _acceptance/cot-trai-mot-kieu/evidence/sau/.
import { mkdirSync } from "node:fs";

import AxeBuilder from "@axe-core/playwright";
import { type Page, type TestInfo } from "@playwright/test";
import pg from "pg";

import { DB_URL } from "../../playwright.db.config";
import { label } from "../../src/modules/company-config";
import { openSheet, SHEET } from "../../tools/e2e_templates/settle";
import { expect, test } from "../../tools/e2e_templates/fixture";
import { seedSampleInventory } from "../db/can-mau";
import { chupAnh, pageReady } from "../e2e/sua-trang";
import { signInWithCode } from "./dang-nhap-vai";

const PICTURES =
  process.env["BH3_ANH"] === "1" ? "_acceptance/cot-trai-mot-kieu/evidence/sau" : null;

/** The three screens, the rail entry naming each column, its heads and the entry lit when the screen opens. */
const SCREENS = [
  {
    key: "bang-hang",
    path: "/inventory",
    entry: label("Inventory"),
    heads: [label("Inventory"), label("Subdivision")],
    lit: `Tất cả ${label("Listing").toLocaleLowerCase("vi")}`,
  },
  {
    key: "lien-he",
    path: "/contacts",
    entry: label("Contact"),
    heads: [label("Contact"), label("ContactTypes")],
    lit: `Tất cả ${label("Contact").toLocaleLowerCase("vi")}`,
  },
  {
    key: "cai-dat",
    path: "/settings/profile",
    entry: label("Settings"),
    heads: [label("PersonalSettings"), label("Company")],
    lit: label("Profile"),
  },
] as const;
type Screen = (typeof SCREENS)[number];

// ---- what the page shows ---------------------------------------------------------------------------------------------

interface Head {
  text: string;
  transform: string;
  size: string;
  left: number;
}
interface Entry {
  name: string;
  lead: "svg" | "dot" | "none";
  leadHidden: boolean;
  left: number;
  line: boolean;
  count: boolean;
  active: boolean;
  /** The entry's own background, painted: the open entry's lit ground. */
  fill: string;
  /** The lead's own color (an icon's stroke, a dot's fill) and the column's ground, as the browser computes them. */
  ink: string;
  ground: string;
}
interface Reading {
  heads: Head[];
  entries: Entry[];
}

const onPhone = (page: Page) => (page.viewportSize()?.width ?? 0) < 768;

/** The column of the open screen: the second column on a computer, its half of the ☰ sheet on a phone. */
/** The second column of the open screen on a computer. */
const desktopColumn = (s: Screen) =>
  `[data-slot="app-shell-second-column"] nav[aria-label="${s.entry}"]`;

/** The address a contact type's entry opens (src/modules/contacts/ui, contactsTypeHref; the UI module is not loaded here). */
const typeHref = (type: string) => `/contacts?loai=${encodeURIComponent(type)}`;

async function columnOf(page: Page, s: Screen): Promise<string> {
  if (onPhone(page)) await openSheet(page);
  const outer = onPhone(page) ? SHEET : '[data-slot="app-shell-second-column"]';
  return `${outer} nav[aria-label="${s.entry}"]`;
}

async function read(page: Page, scope: string): Promise<Reading> {
  await expect(page.locator(scope).first()).toBeVisible();
  return page
    .locator(scope)
    .first()
    .evaluate((nav) => {
      // Every computed color in one form: the browser paints it on a white pixel and reads the pixel back, so lab(),
      // oklch() and rgb() compare as numbers (Chrome reports a theme token in the form the stylesheet wrote it).
      const pixel = document
        .createElement("canvas")
        .getContext("2d", { willReadFrequently: true })!;
      const asRgb = (color: string): string => {
        pixel.clearRect(0, 0, 1, 1);
        pixel.fillStyle = "#fff";
        pixel.fillRect(0, 0, 1, 1);
        pixel.fillStyle = color;
        pixel.fillRect(0, 0, 1, 1);
        const [r, g, b] = pixel.getImageData(0, 0, 1, 1).data;
        return `rgb(${r}, ${g}, ${b})`;
      };
      const clear = (c: string) => /^transparent$|^rgba\(.*,\s*0\)$|\/\s*0\)$/.test(c);
      // The ground the lead is drawn on: the first painted background from the entry outward.
      const groundOf = (el: Element | null): string => {
        for (let e = el; e; e = e.parentElement) {
          const bg = getComputedStyle(e).backgroundColor;
          if (!clear(bg)) return asRgb(bg);
        }
        return "rgb(255, 255, 255)";
      };
      const heads = [...nav.querySelectorAll('[data-sidebar="group-label"]')].map((label) => {
        const caps = label.querySelector('[data-slot="column-group-head"]') ?? label;
        const style = getComputedStyle(caps);
        const range = document.createRange();
        range.selectNodeContents(caps);
        return {
          text: (label.textContent ?? "").trim(),
          transform: style.textTransform,
          size: getComputedStyle(label).fontSize,
          left: range.getBoundingClientRect().left,
        };
      });
      const rows = [
        ...nav.querySelectorAll('[data-sidebar="group-content"] > [data-sidebar="menu"] > li'),
      ];
      const entries = rows.map((li) => {
        const a = li.querySelector("a")!;
        const lead = a.firstElementChild;
        const isSvg = lead?.tagName.toLowerCase() === "svg";
        const isDot = lead?.tagName === "SPAN" && lead.getAttribute("aria-hidden") === "true";
        const inkEl = isDot ? (lead!.firstElementChild ?? lead) : lead;
        let line = false;
        for (let e: Element | null = a; e && e !== nav; e = e.parentElement)
          if (parseFloat(getComputedStyle(e).borderLeftWidth) > 0) line = true;
        return {
          name: (a.textContent ?? "").trim(),
          lead: isSvg ? "svg" : isDot ? "dot" : "none",
          leadHidden: lead?.getAttribute("aria-hidden") === "true",
          left: (lead ?? a).getBoundingClientRect().left,
          line,
          count: [...a.querySelectorAll("*")].some(
            (n) => n.children.length === 0 && /^\d+$/.test((n.textContent ?? "").trim()),
          ),
          // Lit for the eye (the menu button's own data-active, set bare) and for a screen reader (aria-current).
          active: a.hasAttribute("data-active") && a.getAttribute("aria-current") === "true",
          // A clear entry shows the column's ground through it.
          fill: clear(getComputedStyle(a).backgroundColor)
            ? groundOf(a.parentElement)
            : asRgb(getComputedStyle(a).backgroundColor),
          ink: inkEl
            ? asRgb(isDot ? getComputedStyle(inkEl).backgroundColor : getComputedStyle(inkEl).color)
            : "",
          ground: groundOf(a),
        } as const;
      });
      return { heads, entries };
    });
}

// ---- the checks, pure: each returns what is wrong in words ----------------------------------------------------------

export function checkHeads(r: Reading, heads: readonly string[]): string[] {
  const errors: string[] = [];
  heads.forEach((want, i) => {
    const h = r.heads[i];
    if (!h) return errors.push(`group head ${want} missing`);
    if (h.text !== want) errors.push(`group head ${want} text changed`);
    if (h.transform !== "uppercase") errors.push(`group head ${want} not in capitals`);
    if (h.size !== "12px") errors.push(`group head ${want} is ${h.size}, expected 12px`);
  });
  return errors;
}

export function checkEdge(r: Reading, width: string): string[] {
  const errors: string[] = [];
  const edge = r.heads[0]?.left ?? 0;
  for (const e of r.entries) {
    if (e.lead === "none" || !e.leadHidden) errors.push(`entry ${e.name} has no icon at ${width}`);
    const off = Math.abs(e.left - edge);
    if (off > 1) errors.push(`entry ${e.name} sits ${off.toFixed(1)}px off the column edge`);
    if (e.line) errors.push(`entry ${e.name} has a vertical line`);
    if (e.count) errors.push(`entry ${e.name} shows a count`);
  }
  if (r.entries.length === 0) errors.push("column has no first-level entry");
  return errors;
}

/** WCAG relative luminance of an `rgb(r, g, b)` string. */
function luminance(rgb: string): number {
  const [r, g, b] = (rgb.match(/\d+/g) ?? ["0", "0", "0"]).map((v) => {
    const c = Number(v) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}

/** Contrast of two `rgb()` colors, 1 (same) to 21. */
export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi! + 0.05) / (lo! + 0.05);
}

/** An icon or a dot shows when it stands 3:1 off its ground: WCAG 1.4.11, contrast of a graphical object. */
export const SHOWS = 3;

export function checkInk(r: Reading, scheme: string): string[] {
  const errors: string[] = [];
  for (const e of r.entries)
    if (!e.ink || contrast(e.ink, e.ground) < SHOWS)
      errors.push(`${e.lead === "dot" ? "dot" : "icon"} of ${e.name} invisible in ${scheme}`);
  return errors;
}

export function checkDots(r: Reading, names: readonly string[]): string[] {
  const errors: string[] = [];
  const dots = names.map((n) => r.entries.find((e) => e.name === n));
  dots.forEach((d, i) => {
    if (!d || d.lead !== "dot") return errors.push(`type ${names[i]} has no dot`);
    for (let j = 0; j < i; j++)
      if (dots[j]?.ink === d.ink) errors.push(`dots of ${names[j]} and ${names[i]} share a color`);
  });
  return errors;
}

/** The open entry is marked (data-active and aria-current) and its ground differs from every other entry's. */
export function checkLit(r: Reading, lit: string): string[] {
  const open = r.entries.find((e) => e.name === lit && e.active);
  if (!open) return [`open entry ${lit} not lit`];
  const same = r.entries.filter((e) => e !== open && e.fill === open.fill);
  return same.length > 0
    ? [`open entry ${lit} not lit: its ground ${open.fill} is ${same[0]!.name}'s`]
    : [];
}

// ---- a company and its TeamLead -------------------------------------------------------------------------------------

let owner: pg.Client;
test.beforeAll(async () => {
  owner = new pg.Client({ connectionString: DB_URL });
  await owner.connect();
});
test.afterAll(async () => {
  await owner.end();
});

async function teamLead(info: TestInfo): Promise<string> {
  const stamp = `${info.project.name}-${Date.now()}-${Math.round(Math.random() * 1e6)}`;
  const company = (
    await owner.query<{ id: string }>("insert into companies (name) values ($1) returning id", [
      "[Công ty BH3]",
    ])
  ).rows[0]!.id;
  const email = `bh3-${stamp}@example.test`;
  const id = (
    await owner.query<{ id: string }>(
      "insert into identity.users (email, name) values ($1, $2) returning id",
      [email, "[Tên] BH3"],
    )
  ).rows[0]!.id;
  await owner.query(
    "insert into company_members (company_id, user_id, name, roles) values ($1, $2, $3, $4)",
    [company, id, "[Tên] BH3", ["TeamLead"]],
  );
  await seedSampleInventory(owner, company, { id, name: "[Tên] BH3" });
  return email;
}

async function open(page: Page, info: TestInfo, s: Screen, scheme: "light" | "dark" = "light") {
  await page.emulateMedia({ colorScheme: scheme });
  await signInWithCode(page, await teamLead(info));
  await page.goto(s.path);
  await expect(page.locator('[hidden][id^="S:"]')).toHaveCount(0);
  await pageReady(page);
}

const atWidth = (info: TestInfo, ...widths: string[]) =>
  test.skip(!widths.includes(info.project.name));

// ---- AC-1 ------------------------------------------------------------------------------------------------------------

test.describe("AC-1 · heads in capitals", () => {
  test("AC-1 · every head of the three columns in capitals at 12 px, the label's own words", async ({
    page,
  }, info) => {
    atWidth(info, "1440");
    await open(page, info, SCREENS[0]);
    // AC-4: the settings entry of the rail still opens «Hồ sơ của tôi».
    await page.goto("/settings");
    await expect(page, "/settings did not open the profile").toHaveURL(/\/settings\/profile$/);
    for (const s of SCREENS) {
      await page.goto(s.path);
      await pageReady(page);
      const r = await read(page, desktopColumn(s));
      console.log(
        `${s.key}: ${r.heads.map((h) => `${h.text} ${h.transform} ${h.size}`).join(" · ")}`,
      );
      expect(checkHeads(r, s.heads), s.key).toEqual([]);
    }
  });
});

// ---- AC-2 ------------------------------------------------------------------------------------------------------------

test.describe("AC-2 · one edge", () => {
  test("AC-2 · each first-level entry: an icon or a dot on the head's edge, no line, no count", async ({
    page,
  }, info) => {
    atWidth(info, "1024", "1440");
    await open(page, info, SCREENS[0]);
    for (const s of SCREENS) {
      await page.goto(s.path);
      await pageReady(page);
      const r = await read(page, desktopColumn(s));
      const edge = r.heads[0]?.left ?? 0;
      const lefts = r.entries.map((e) => e.left);
      console.log(
        `${s.key} ${info.project.name}: head ${edge.toFixed(1)} · entries ${Math.min(...lefts).toFixed(1)}–${Math.max(...lefts).toFixed(1)} (${r.entries.length})`,
      );
      expect(checkEdge(r, info.project.name), s.key).toEqual([]);
    }
  });
});

// ---- AC-3 ------------------------------------------------------------------------------------------------------------

test.describe("AC-3 · contact types", () => {
  const TYPES = (["Seller", "Landlord", "Buyer", "Tenant"] as const).map((t) => label(t));

  for (const scheme of ["light", "dark"] as const)
    test(`AC-3 · four dots of four colors (${scheme})`, async ({ page }, info) => {
      atWidth(info, "1440");
      await open(page, info, SCREENS[1], scheme);
      const r = await read(page, desktopColumn(SCREENS[1]));
      console.log(
        `dots ${scheme}: ${TYPES.map((n) => r.entries.find((e) => e.name === n))
          .map(
            (e) =>
              `${e?.name} ${e?.ink} on ${e?.ground} ${e ? contrast(e.ink, e.ground).toFixed(2) : "-"}:1`,
          )
          .join(" · ")}`,
      );
      expect(checkDots(r, TYPES)).toEqual([]);
      expect(checkInk(r, scheme)).toEqual([]);
    });

  test("AC-3 · a press on «Người mua» opens its type, lit", async ({ page }, info) => {
    atWidth(info, "1440");
    await open(page, info, SCREENS[1]);
    const scope = desktopColumn(SCREENS[1]);
    await page
      .locator(scope)
      .getByRole("link", { name: label("Buyer"), exact: true })
      .click();
    await expect(page).toHaveURL((u) => `${u.pathname}${u.search}` === typeHref("Buyer"));
    const r = await read(page, scope);
    expect(checkLit(r, label("Buyer"))).toEqual([]);
  });
});

// ---- AC-5 ------------------------------------------------------------------------------------------------------------

/** AC-5 on one screen in one scheme, its column already found (on a phone, in the ☰ sheet). */
async function measureFive(page: Page, info: TestInfo, s: Screen, scheme: string, scope: string) {
  const r = await read(page, scope);
  const errors = [
    ...checkHeads(r, s.heads),
    ...checkEdge(r, info.project.name),
    ...checkInk(r, scheme),
    ...checkLit(r, s.lit),
  ];
  expect(errors).toEqual([]);
  const axe = await new AxeBuilder({ page }).include(scope).analyze();
  const serious = axe.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
  console.log(
    `${s.key} ${info.project.name} ${scheme}: axe ${serious.map((v) => v.id).join(", ") || "none"} · lowest icon contrast ${Math.min(...r.entries.map((e) => contrast(e.ink, e.ground))).toFixed(2)}:1 · open ${r.entries.find((e) => e.active)?.fill} beside ${r.entries.find((e) => !e.active)?.fill}`,
  );
  expect(serious.map((v) => v.id)).toEqual([]);
  if (PICTURES) {
    mkdirSync(PICTURES, { recursive: true });
    await chupAnh(page, { path: `${PICTURES}/${s.key}-${info.project.name}-${scheme}.png` });
  }
}

test.describe("AC-5 · every size, light and dark", () => {
  // One title per screen, so the shared-wait list reads each from the code (tools/e2e_templates/cho-scan.ts).
  for (const colorScheme of ["light", "dark"] as const) {
    test(`AC-5 · bang-hang (${colorScheme})`, { tag: "@cho" }, async ({ page }, info) => {
      await open(page, info, SCREENS[0], colorScheme);
      await measureFive(page, info, SCREENS[0], colorScheme, await columnOf(page, SCREENS[0]));
    });
    test(`AC-5 · lien-he (${colorScheme})`, { tag: "@cho" }, async ({ page }, info) => {
      await open(page, info, SCREENS[1], colorScheme);
      await measureFive(page, info, SCREENS[1], colorScheme, await columnOf(page, SCREENS[1]));
    });
    test(`AC-5 · cai-dat (${colorScheme})`, { tag: "@cho" }, async ({ page }, info) => {
      await open(page, info, SCREENS[2], colorScheme);
      await measureFive(page, info, SCREENS[2], colorScheme, await columnOf(page, SCREENS[2]));
    });
  }
});

// ---- the checks fail where they should (no browser) -----------------------------------------------------------------

test.describe("the checks", () => {
  const entry = (over: Partial<Entry>): Entry => ({
    name: "Mục",
    lead: "svg",
    leadHidden: true,
    left: 10,
    line: false,
    count: false,
    active: false,
    fill: "rgb(250, 250, 250)",
    ink: "rgb(10, 10, 10)",
    ground: "rgb(250, 250, 250)",
    ...over,
  });
  const head = (over: Partial<Head>): Head => ({
    text: "Cá nhân",
    transform: "uppercase",
    size: "12px",
    left: 10,
    ...over,
  });

  test("AC-1 · AC-2 · AC-3 · AC-5 · the checks fail on a broken column", async () => {
    const info = test.info();
    atWidth(info, "1440");
    const good: Reading = { heads: [head({})], entries: [entry({})] };
    expect([...checkHeads(good, ["Cá nhân"]), ...checkEdge(good, "1440")]).toEqual([]);
    expect(checkHeads({ ...good, heads: [head({ transform: "none" })] }, ["Cá nhân"])).toEqual([
      "group head Cá nhân not in capitals",
    ]);
    expect(checkHeads({ ...good, heads: [head({ text: "CÁ NHÂN" })] }, ["Cá nhân"])).toEqual([
      "group head Cá nhân text changed",
    ]);
    expect(checkHeads({ ...good, heads: [head({ size: "14px" })] }, ["Cá nhân"])).toEqual([
      "group head Cá nhân is 14px, expected 12px",
    ]);
    expect(checkEdge({ ...good, entries: [entry({ lead: "none" })] }, "360")).toEqual([
      "entry Mục has no icon at 360",
    ]);
    expect(checkEdge({ ...good, entries: [entry({ left: 22, line: true })] }, "1440")).toEqual([
      "entry Mục sits 12.0px off the column edge",
      "entry Mục has a vertical line",
    ]);
    expect(checkEdge({ ...good, entries: [entry({ count: true })] }, "1440")).toEqual([
      "entry Mục shows a count",
    ]);
    const dots: Reading = {
      heads: [],
      entries: [
        entry({ name: "A", lead: "dot", ink: "rgb(1, 2, 3)" }),
        entry({ name: "B", lead: "dot", ink: "rgb(1, 2, 3)" }),
      ],
    };
    expect(checkDots(dots, ["A", "B"])).toEqual(["dots of A and B share a color"]);
    expect(
      checkInk(
        {
          heads: [],
          entries: [
            entry({ name: "A", lead: "dot", ink: "rgb(0, 0, 0)", ground: "rgb(38, 38, 38)" }),
          ],
        },
        "dark",
      ),
    ).toEqual(["dot of A invisible in dark"]);
    // A dot that shows: the dark column's own blue one.
    expect(
      checkInk(
        {
          heads: [],
          entries: [entry({ lead: "dot", ink: "rgb(117, 162, 254)", ground: "rgb(38, 38, 38)" })],
        },
        "dark",
      ),
    ).toEqual([]);
    expect(checkLit(good, "Mục")).toEqual(["open entry Mục not lit"]);
    const lit: Reading = {
      heads: [],
      entries: [
        entry({ name: "Mở", active: true, fill: "rgb(230, 236, 250)" }),
        entry({ name: "Khác" }),
      ],
    };
    expect(checkLit(lit, "Mở")).toEqual([]);
    // The open entry's lit ground taken away: marked, yet it looks like the others.
    expect(
      checkLit(
        { ...lit, entries: [entry({ name: "Mở", active: true }), entry({ name: "Khác" })] },
        "Mở",
      ),
    ).toEqual(["open entry Mở not lit: its ground rgb(250, 250, 250) is Khác's"]);
  });
});
