// Row BH-1 (bang-hang-cot-trai-gap), evals E1–E7 and E9 on this lane's Postgres: a signed-in ListAgent folds and opens
// each project and complex of the inventory's second column, as the owner's trial of 16/12 does.
//   AC-1 three levels on the sample company. Breaks: «entry <tên> shows a count», «column has a search box».
//   AC-2 fold by mouse at 1024 and 1440: the address, the grid's count and the lit entry stay; no reload; the arrow has
//     no fill open or folded and a fill under the pointer. Breaks: «fold changed the address», «fold of <tên> has a fill
//     when open», «fold of <tên> has no hover fill», «projects <a> and <b> open together», «building <tên> has a fold».
//   AC-3 fold by keyboard at 1440. Breaks: «fold of <tên> not reachable by Tab», «fold of <tên> reads <a>, expected <b>».
//   AC-4 open from an address on a company of 3 projects × 8 complexes × 15 rows of houses. Breaks: «open place <tên>
//     hidden at first paint», «open place <tên> out of view», «column scrolls at 1440x900: <s>/<c>».
//   AC-5 the place changes in the page. Breaks: «branch of <tên> stayed folded», «own fold of <tên> survived a place
//     change», «column changed on partial filter <chữ>», «reload kept fold of <tên>».
//   AC-6 the rail drags the column's width; a press folds it. Breaks: «rail drag left the column at <w>», «rail drag
//     folded the column».
//   AC-7 the phone sheet at 360 and 414. Breaks: «fold closed the sheet», «sheet default differs from desktop at <tên>».
//   AC-9 other columns unchanged, the empty company, axe. Breaks: «contacts column has a fold», «empty inventory column
//     drawn the old way».
// BH1_ANH=1 writes the record's pictures (E11) into _acceptance/bang-hang-cot-trai-gap/evidence/sau/.
import { mkdirSync } from "node:fs";

import AxeBuilder from "@axe-core/playwright";
import { type Locator, type Page, type TestInfo } from "@playwright/test";
import pg from "pg";

import { DB_URL } from "../../playwright.db.config";
import { FRAME_COPY } from "../../src/components/templates/frame-copy";
import {
  mintKey,
  readCatalogFile,
  SAMPLE_ALIAS_SOURCE,
  SAMPLE_EPOCH_MS,
  SAMPLE_UPI_PREFIX,
  type KeyPrefix,
} from "../../src/modules/catalog";
import { label } from "../../src/modules/company-config";
import { geoHref, geoTree, type GeoNode } from "../../src/modules/listings/ui/geo-tree";
import { writeCatalog } from "../../db/scripts/nap-danh-muc";
import { expect, test } from "../../tools/e2e_templates/fixture";
import { openSheet } from "../../tools/e2e_templates/settle";
import { seedSampleInventory } from "../db/can-mau";
import { phoneCards, regionReady } from "../e2e/phone-list";
import { chupAnh, pageReady, suaTrang } from "../e2e/sua-trang";
import { signInWithCode } from "./dang-nhap-vai";

const COPY = FRAME_COPY.secondColumn;
const ALL = `${COPY.all} ${label("Listing").toLocaleLowerCase("vi")}`;
const EMPTY = `Chưa có ${label("Unit").toLocaleLowerCase("vi")} nào trên ${label("Inventory")}.`;
const P1 = "Vinhomes Ocean Park 1";
const P2 = "Vinhomes Ocean Park 2 – The Empire";
const P3 = "Vinhomes Ocean Park 3 – The Crown";
const SAPPHIRE = "The Sapphire 1";
const SAPPHIRE_ROWS = ["S1.01", "S1.02", "S1.03", "S1.05"];
const PICTURES =
  process.env["BH1_ANH"] === "1" ? "_acceptance/bang-hang-cot-trai-gap/evidence/sau" : null;

// ---- the big company: 3 projects × 8 complexes × 15 rows of houses -------------------------------------------------

const BIG_PROJECTS = [1, 2, 3].map((p) => ({
  slug: `bh1-du-an-${p}`,
  name: `[MAU] Dự án ${p}`,
  complexes: [1, 2, 3, 4, 5, 6, 7, 8].map((c) => ({
    slug: `bh1-du-an-${p}-phan-khu-${c}`,
    name: `[MAU] Phân khu ${p}.${c}`,
    rows: Array.from({ length: 15 }, (_, d) => `D${p}${c}.${String(d + 1).padStart(2, "0")}`),
  })),
}));
// geoTree drops a place with no row; the screen's tree has one listing per row of houses, so count each once.
const BIG = geoTree(
  BIG_PROJECTS.flatMap((p) =>
    p.complexes.flatMap((c) =>
      c.rows.map((r) => ({ id: r, "Listing.subdivisionName": p.name, "Listing.buildingName": r })),
    ),
  ) as never,
  BIG_PROJECTS.flatMap((p) =>
    p.complexes.flatMap((c) =>
      c.rows.map((r) => ({ project: p.name, complex: c.name, building: r })),
    ),
  ),
);

const flat = (nodes: readonly GeoNode[]): GeoNode[] =>
  nodes.flatMap((n) => [n, ...flat(n.children)]);
const bigNode = (name: string) => flat(BIG).find((n) => n.name === name)!;
const placeParam = (key: string) => new URL(geoHref(key), "http://x").searchParams.get("place")!;

/** The big company's catalog, one file per project, keys minted from one counter (letters only, first letter 30). */
function bigCatalogs() {
  let n = 0;
  const mint = (prefix: KeyPrefix) => {
    let left = ++n;
    const random = [30];
    for (let i = 0; i < 15; i++) {
      random.push(10 + (left % 22));
      left = Math.floor(left / 22);
    }
    return mintKey(prefix, SAMPLE_EPOCH_MS, random);
  };
  return BIG_PROJECTS.map((p) => {
    const read = readCatalogFile(
      {
        project: { slug: p.slug, name: p.name },
        complexes: p.complexes.map((c) => ({ slug: c.slug, name: c.name })),
        rows: p.complexes.flatMap((c) =>
          c.rows.map((code) => ({
            code,
            complex: c.slug,
            units: [
              {
                number: "01",
                type: "Attached",
                stories: 4,
                finish: "Shell",
                lot: "Interior",
                area: 80,
              },
            ],
          })),
        ),
      },
      SAMPLE_ALIAS_SOURCE,
      { mint, firstSeen: new Date(SAMPLE_EPOCH_MS).toISOString() },
    );
    if (!read.ok) throw new Error(`BH-1 big catalog refused: ${JSON.stringify(read.errors)}`);
    const upi = (u: string) => u.replace(/^urn:onehub:upi:/, SAMPLE_UPI_PREFIX);
    return {
      ...read.catalog,
      buildings: read.catalog.buildings.map((b) => ({ ...b, upi: upi(b.upi) })),
      units: read.catalog.units.map((u) => ({ ...u, upi: upi(u.upi) })),
    };
  });
}

// ---- people and companies -------------------------------------------------------------------------------------------

let owner: pg.Client;
test.beforeAll(async () => {
  owner = new pg.Client({ connectionString: DB_URL });
  await owner.connect();
});
test.afterAll(async () => {
  await owner.end();
});

type Kind = "sample" | "big" | "empty";

/** A company of `kind` with one ListAgent; returns the person's address. */
async function person(info: TestInfo, tag: string, kind: Kind = "sample"): Promise<string> {
  const stamp = `${tag}-${info.project.name}-${Date.now()}`;
  const company = (
    await owner.query<{ id: string }>("insert into companies (name) values ($1) returning id", [
      `[Công ty BH1 ${tag}]`,
    ])
  ).rows[0]!.id;
  const email = `bh1-${stamp}@example.test`;
  const id = (
    await owner.query<{ id: string }>(
      "insert into identity.users (email, name) values ($1, $2) returning id",
      [email, "[Tên] BH1"],
    )
  ).rows[0]!.id;
  await owner.query(
    "insert into company_members (company_id, user_id, name, roles) values ($1, $2, $3, $4)",
    [company, id, "[Tên] BH1", ["ListAgent"]],
  );
  if (kind === "sample") await seedSampleInventory(owner, company, { id, name: "[Tên] BH1" });
  if (kind === "big") {
    for (const c of bigCatalogs()) await writeCatalog(owner, c);
    const units = await owner.query<{ upi: string }>(
      "select upi from catalog_units where subdivision_key like 'bh1-du-an-_' order by upi",
    );
    for (const u of units.rows) {
      const listing = (
        await owner.query<{ id: string }>(
          `insert into listings (id, company_id, standard_status, list_price, list_agent_user_id, list_agent_full_name)
           values (gen_random_uuid(), $1, 'Active', 9000000000, $2, $3) returning id::text`,
          [company, id, "[Tên] BH1"],
        )
      ).rows[0]!.id;
      await owner.query(
        "insert into listing_units (listing_id, company_id, upi, open) values ($1, $2, $3, true)",
        [listing, company, u.upi],
      );
    }
  }
  return email;
}

async function signIn(page: Page, email: string, next = "/inventory"): Promise<void> {
  await signInWithCode(page, email);
  await page.goto(next);
  await settled(page);
}

async function settled(page: Page): Promise<void> {
  await expect(page.locator('[hidden][id^="S:"]')).toHaveCount(0);
  await pageReady(page);
  if (new URL(page.url()).pathname === "/inventory") await regionReady(page);
}

const atWidth = (info: TestInfo, ...widths: string[]) =>
  test.skip(!widths.includes(info.project.name));

// ---- the column as a person sees it ---------------------------------------------------------------------------------

const column = (page: Page) => page.locator('[data-slot="app-shell-second-column"]');
const sheet = (page: Page) => page.locator('[data-mobile="true"]');
const lineOf = (scope: Locator, name: string) =>
  scope.locator('[data-slot="place-project"]').filter({
    has: scope.page().getByRole("link", { name, exact: true }),
  });
const arrowOf = (scope: Locator, name: string) =>
  scope.getByRole("button", {
    name: new RegExp(`^(${esc(COPY.openPlace(name))}|${esc(COPY.closePlace(name))})$`),
  });
const esc = (t: string) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const entry = (scope: Locator, name: string) => scope.getByRole("link", { name, exact: true });
/** The entry of `name` inside `project`, once the project and the complex holding it are opened by their arrows. */
async function entryIn(scope: Locator, project: string, name: string): Promise<Locator> {
  const open = async (n: string) => {
    const arrow = scope.getByRole("button", { name: COPY.openPlace(n), exact: true });
    if ((await arrow.count()) > 0) await arrow.click();
  };
  if ((await entry(scope, name).count()) === 0) await open(project);
  if ((await entry(scope, name).count()) === 0) await open(SAPPHIRE);
  return entry(scope, name);
}

/** The head of every group, the project lines and which of them are open, the lit entries. */
async function reading(scope: Locator) {
  return scope.evaluate((col) => ({
    heads: [...col.querySelectorAll('[data-sidebar="group-label"]')].map((e) =>
      (e.textContent ?? "").trim(),
    ),
    projects: [...col.querySelectorAll('[data-slot="place-project"]')].map((li) => ({
      name: (li.querySelector("a")?.textContent ?? "").trim(),
      open: li.querySelector('[data-sidebar="menu-sub"]') !== null,
    })),
    lit: [...col.querySelectorAll('a[aria-current="true"]')].map((a) =>
      (a.textContent ?? "").trim(),
    ),
    entries: [...col.querySelectorAll("a")].length,
  }));
}

/** AC-1: no count in any form and no search box; throws the pinned message. */
async function checkNoCountNoSearch(scope: Locator): Promise<void> {
  const found = await scope.evaluate((col) => ({
    search: col.querySelector('input, [role="searchbox"]') !== null,
    counts: [...col.querySelectorAll("a")]
      .filter((a) =>
        [...a.querySelectorAll("*")].some(
          (n) => n.children.length === 0 && /^\d+$/.test((n.textContent ?? "").trim()),
        ),
      )
      .map((a) => (a.textContent ?? "").trim()),
  }));
  if (found.search) throw new Error("column has a search box");
  if (found.counts.length) throw new Error(`entry ${found.counts[0]} shows a count`);
}

/** AC-2: at most one project open. */
function checkOneOpen(projects: readonly { name: string; open: boolean }[]): void {
  const open = projects.filter((p) => p.open).map((p) => p.name);
  if (open.length > 1) throw new Error(`projects ${open[0]} and ${open[1]} open together`);
}

/** AC-2: the arrow's own fill, read on the element that carries data-slot=place-fold. */
async function fillOf(arrow: Locator): Promise<string> {
  return arrow.evaluate((e) => getComputedStyle(e).backgroundColor);
}
const clear = (fill: string) => fill === "transparent" || /^rgba\(0, 0, 0, 0\)$/.test(fill);
function checkNoFill(name: string, state: "open" | "folded", fill: string): void {
  if (!clear(fill)) throw new Error(`fold of ${name} has a fill when ${state}`);
}
function checkHoverFill(name: string, fill: string): void {
  if (clear(fill)) throw new Error(`fold of ${name} has no hover fill`);
}

async function footer(page: Page): Promise<string> {
  return (await page.locator('[data-slot="region-footer-count"]').first().textContent()) ?? "";
}

async function picture(page: Page, name: string): Promise<void> {
  if (!PICTURES) return;
  mkdirSync(PICTURES, { recursive: true });
  await page.mouse.move(900, 600);
  // An arrow turns as its branch opens: the picture waits until nothing moves, or it shows an arrow half turned.
  await page.waitForFunction(() =>
    document.getAnimations().every((a) => a.playState !== "running"),
  );
  await chupAnh(page, { path: `${PICTURES}/${name}.png` });
}

/** The pointer resting on an arrow: its hover fill and its hint, the corner of the screen around the column. */
async function hoverPicture(page: Page, name: string): Promise<void> {
  if (!PICTURES) return;
  mkdirSync(PICTURES, { recursive: true });
  await page.waitForTimeout(400);
  await page.waitForFunction(() =>
    document.getAnimations().every((a) => a.playState !== "running"),
  );
  await chupAnh(page, {
    path: `${PICTURES}/${name}.png`,
    clip: { x: 0, y: 0, width: 640, height: 320 },
  });
}

// ---- AC-1 -----------------------------------------------------------------------------------------------------------

test("AC-1 · three levels on the sample company", async ({ page }, info) => {
  atWidth(info, "1440");
  await signIn(page, await person(info, "ac1"));
  const col = column(page);
  const r = await reading(col);
  expect(r.heads).toEqual([label("Inventory"), label("Subdivision")]);
  // The projects' order follows the catalog as the database returns it (no order is kept there yet): read the names as a
  // set, and every line folded.
  expect(r.projects.map((p) => p.name).sort()).toEqual([P1, P2, P3].sort());
  expect(r.projects.every((p) => !p.open)).toBe(true);
  expect(r.lit).toEqual([ALL]);
  await checkNoCountNoSearch(col);
  for (const p of [P1, P2, P3]) {
    const href = await lineOf(col, p)
      .getByRole("link", { name: p, exact: true })
      .getAttribute("href");
    expect(href).toMatch(/^\/inventory\?place=/);
  }
  await arrowOf(col, P1).click();
  await expect(entry(col, SAPPHIRE)).toBeVisible();
  await arrowOf(col, SAPPHIRE).click();
  for (const b of SAPPHIRE_ROWS) await expect(entry(col, b)).toBeVisible();
  await checkNoCountNoSearch(col);
  await picture(page, "phan-khu-mo-1440-sang");
  // Break: a count and a search box drawn into the live column are caught.
  await suaTrang(entry(col, "S1.03"), (a) => a.insertAdjacentHTML("beforeend", "<span>12</span>"));
  await expect(checkNoCountNoSearch(col)).rejects.toThrow("entry S1.0312 shows a count");
  await suaTrang(col, (c) => c.insertAdjacentHTML("beforeend", '<input type="search">'));
  await expect(checkNoCountNoSearch(col)).rejects.toThrow("column has a search box");
});

// ---- AC-2 -----------------------------------------------------------------------------------------------------------

test("AC-2 · fold by mouse", async ({ page }, info) => {
  atWidth(info, "1024", "1440");
  await signIn(page, await person(info, "ac2"));
  const col = column(page);
  await page.evaluate(() => ((window as unknown as { __bh1: number }).__bh1 = 1));
  const address = page.url();
  const count = await footer(page);
  const still = async () => {
    if (page.url() !== address) throw new Error("fold changed the address");
    expect(await footer(page)).toBe(count);
    expect((await reading(col)).lit).toEqual([ALL]);
    expect(await page.evaluate(() => (window as unknown as { __bh1?: number }).__bh1)).toBe(1);
  };
  const p1 = arrowOf(col, P1);
  await page.mouse.move(900, 600);
  checkNoFill(P1, "folded", await fillOf(p1));
  await p1.click();
  await expect(p1).toHaveAttribute("aria-expanded", "true");
  await expect(p1).toHaveAttribute("data-slot", "place-fold");
  await expect(entry(col, SAPPHIRE)).toBeVisible();
  await page.mouse.move(900, 600);
  const openFill = await fillOf(p1);
  checkNoFill(P1, "open", openFill);
  await p1.hover();
  const hoverFill = await expect
    .poll(() => fillOf(p1))
    .not.toBe(openFill)
    .then(() => fillOf(p1));
  checkHoverFill(P1, hoverFill);
  if (info.project.name === "1440") await hoverPicture(page, "mui-ten-ro-chuot-1440-sang");
  info.annotations.push({ type: "fill", description: `open ${openFill} · hover ${hoverFill}` });
  await still();
  await arrowOf(col, SAPPHIRE).click();
  await expect(entry(col, "S1.01")).toBeVisible();
  // A row of houses or a building has no arrow.
  for (const b of SAPPHIRE_ROWS) await expect(arrowOf(col, b)).toHaveCount(0);
  await arrowOf(col, P2).click();
  checkOneOpen((await reading(col)).projects);
  expect((await reading(col)).projects.filter((p) => p.open).map((p) => p.name)).toEqual([P2]);
  await arrowOf(col, P2).click();
  expect((await reading(col)).projects.every((p) => !p.open)).toBe(true);
  await still();
  // Pressing a complex's name opens that place and its branch.
  await arrowOf(col, P1).click();
  await entry(col, SAPPHIRE).click();
  await page.waitForURL((u) => u.searchParams.has("place"));
  await expect(entry(col, "S1.01")).toBeVisible();
  expect((await reading(col)).lit).toEqual([SAPPHIRE]);
  // Breaks, on values written ahead.
  expect(() => checkNoFill(P1, "open", "rgb(240, 240, 240)")).toThrow(
    `fold of ${P1} has a fill when open`,
  );
  expect(() => checkHoverFill(P1, "rgba(0, 0, 0, 0)")).toThrow(`fold of ${P1} has no hover fill`);
  expect(() =>
    checkOneOpen([
      { name: P1, open: true },
      { name: P2, open: true },
    ]),
  ).toThrow(`projects ${P1} and ${P2} open together`);
});

// ---- AC-3 -----------------------------------------------------------------------------------------------------------

/** Tab from «Tất cả hàng» until the arrow of `name` has focus; throws when it never does. */
async function tabTo(page: Page, name: string): Promise<void> {
  await entry(column(page), ALL).focus();
  const names = [COPY.openPlace(name), COPY.closePlace(name)];
  for (let i = 0; i < 40; i++) {
    await page.keyboard.press("Tab");
    const at = await page.evaluate(() => document.activeElement?.getAttribute("aria-label") ?? "");
    if (names.includes(at)) return;
  }
  throw new Error(`fold of ${name} not reachable by Tab`);
}

async function checkName(page: Page, name: string, open: boolean): Promise<void> {
  const want = open ? COPY.closePlace(name) : COPY.openPlace(name);
  const got = await page.evaluate(() => document.activeElement?.getAttribute("aria-label") ?? "");
  if (got !== want) throw new Error(`fold of ${name} reads ${got}, expected ${want}`);
}

test("AC-3 · fold by keyboard", async ({ page }, info) => {
  atWidth(info, "1440");
  await signIn(page, await person(info, "ac3"));
  for (const p of [P1, P2, P3]) {
    await tabTo(page, p);
    await checkName(page, p, false);
    await page.keyboard.press("Enter");
    await checkName(page, p, true);
    await expect(arrowOf(column(page), p)).toHaveAttribute("aria-expanded", "true");
    if (p === P1) {
      await tabTo(page, SAPPHIRE);
      await page.keyboard.press("Enter");
      await checkName(page, SAPPHIRE, true);
      await expect(entry(column(page), "S1.01")).toBeVisible();
      await page.keyboard.press(" ");
      await checkName(page, SAPPHIRE, false);
      await tabTo(page, P1);
    }
    await page.keyboard.press(" ");
    await checkName(page, p, false);
  }
  // Breaks: an arrow out of the Tab order, and a name that does not follow the state.
  await suaTrang(arrowOf(column(page), P3), (e) => e.setAttribute("tabindex", "-1"));
  await expect(tabTo(page, P3)).rejects.toThrow(`fold of ${P3} not reachable by Tab`);
  await arrowOf(column(page), P2).focus();
  await expect(checkName(page, P2, true)).rejects.toThrow(
    `fold of ${P2} reads ${COPY.openPlace(P2)}, expected ${COPY.closePlace(P2)}`,
  );
});

// ---- AC-4 -----------------------------------------------------------------------------------------------------------

/** The scrolling box of the column, as tests/e2e/cot-thu-hai-chi-noi-chon.spec.ts reads it. */
async function columnScroll(page: Page): Promise<{ scrollHeight: number; clientHeight: number }> {
  return column(page).evaluate((col) => {
    let el: HTMLElement | null = col.querySelector("nav");
    while (el && el !== col.parentElement) {
      const y = getComputedStyle(el).overflowY;
      if (y === "auto" || y === "scroll") break;
      el = el.parentElement;
    }
    const box = el ?? (col as HTMLElement);
    return { scrollHeight: box.scrollHeight, clientHeight: box.clientHeight };
  });
}
function checkFits(s: { scrollHeight: number; clientHeight: number }): void {
  if (s.scrollHeight > s.clientHeight)
    throw new Error(`column scrolls at 1440x900: ${s.scrollHeight}/${s.clientHeight}`);
}
/** The server's first HTML holds the open place's own entry; throws naming it when the branch came folded. */
function checkFirstPaint(html: string, node: GeoNode): void {
  if (!html.includes(`href="${geoHref(node.key)}"`))
    throw new Error(`open place ${node.name} hidden at first paint`);
}
async function checkInView(page: Page, name: string): Promise<void> {
  const inView = await entry(column(page), name).evaluate((a) => {
    const nav = a.closest('[data-slot="app-shell-second-column"]')!.getBoundingClientRect();
    const r = a.getBoundingClientRect();
    return r.top >= nav.top && r.bottom <= nav.bottom;
  });
  if (!inView) throw new Error(`open place ${name} out of view`);
}

test("AC-4 · open from an address", async ({ page }, info) => {
  atWidth(info, "1440");
  test.setTimeout(240_000);
  await signIn(page, await person(info, "ac4", "big"));
  const p2 = bigNode("[MAU] Dự án 2");
  const c25 = bigNode("[MAU] Phân khu 2.5");
  const d2507 = bigNode("D25.07");
  const d1302 = bigNode("D13.02");
  const cases: { search: string; open: string[]; lit: string; first: GeoNode | null }[] = [
    { search: "", open: [], lit: ALL, first: null },
    {
      search: `place=${encodeURIComponent(placeParam(p2.key))}`,
      open: [p2.name],
      lit: p2.name,
      first: c25,
    },
    {
      search: `place=${encodeURIComponent(placeParam(c25.key))}`,
      open: [p2.name],
      lit: c25.name,
      first: d2507,
    },
    {
      search: `place=${encodeURIComponent(placeParam(d2507.key))}`,
      open: [p2.name],
      lit: d2507.name,
      first: d2507,
    },
    {
      search: `place=${encodeURIComponent(placeParam(d1302.key))}&place=${encodeURIComponent(placeParam(d2507.key))}`,
      open: [p2.name],
      lit: d2507.name,
      first: d2507,
    },
  ];
  for (const c of cases) {
    const url = `/inventory${c.search ? `?${c.search}` : ""}`;
    const html = await (await page.request.get(url)).text();
    if (c.first) checkFirstPaint(html, c.first);
    const tab = await page.context().newPage();
    await tab.goto(url);
    await settled(tab);
    const r = await reading(column(tab));
    checkOneOpen(r.projects);
    expect(r.projects.filter((p) => p.open).map((p) => p.name)).toEqual(c.open);
    expect(r.lit).toEqual([c.lit]);
    if (c.first) await checkInView(tab, c.lit);
    if (!c.search) {
      const s = await columnScroll(tab);
      info.annotations.push({ type: "scroll", description: `${s.scrollHeight}/${s.clientHeight}` });
      checkFits(s);
      await picture(tab, "mo-trang-1440-sang");
    }
    if (c.lit === d2507.name && !c.search.includes("&"))
      await picture(tab, "duong-dan-day-1440-sang");
    await tab.close();
  }
  // Breaks, on values written ahead.
  expect(() => checkFits({ scrollHeight: 2400, clientHeight: 780 })).toThrow(
    "column scrolls at 1440x900: 2400/780",
  );
  expect(() => checkFirstPaint("<nav></nav>", d2507)).toThrow(
    "open place D25.07 hidden at first paint",
  );
});

// ---- AC-5 -----------------------------------------------------------------------------------------------------------

function checkFollows(
  open: readonly { name: string; open: boolean }[],
  project: string,
  place: string,
): void {
  if (!open.find((p) => p.name === project)?.open)
    throw new Error(`branch of ${place} stayed folded`);
}
function checkOwnGone(open: readonly { name: string; open: boolean }[], name: string): void {
  if (open.find((p) => p.name === name)?.open)
    throw new Error(`own fold of ${name} survived a place change`);
}

test("AC-5 · the place changes in the page", async ({ page }, info) => {
  atWidth(info, "1440");
  await signIn(page, await person(info, "ac5"));
  const col = column(page);
  const box = page.locator('[data-slot="data-region"]').getByLabel("Lọc cột Toà");
  // (e) a filter that lets through no one place's rows (two of the four buildings of The Sapphire 1): the column does
  // not change. «S1.0» would not do: it lets through exactly the project's rows, so it is that place.
  const before = await reading(col);
  const some = "S1.01, S1.02";
  await box.fill(some);
  await page.waitForTimeout(500);
  const partial = await reading(col);
  if (JSON.stringify(partial.projects) !== JSON.stringify(before.projects))
    throw new Error(`column changed on partial filter ${some}`);
  // (a) the whole name of a building in a folded complex: it lights and its branch opens.
  await box.fill("S1.03");
  await expect.poll(async () => (await reading(col)).lit).toEqual(["S1.03"]);
  checkFollows((await reading(col)).projects, P1, "S1.03");
  await expect(entry(col, "S1.03")).toBeVisible();
  // (b) a saved view carrying a place opens its branch. The sample company keeps no view: save one on The Sapphire 1,
  // as dia-ly.spec E9 does, then come back to the whole inventory and open it.
  await page.goto("/inventory");
  await settled(page);
  await (await entryIn(col, P1, SAPPHIRE)).click();
  await page.waitForURL((u) => u.searchParams.has("place"));
  await page
    .locator('[data-slot="data-region"]')
    .getByRole("button", { name: label("AddSavedView") })
    .click();
  const dialog = page.locator('[data-slot="view-name-dialog"]');
  await dialog.getByLabel("Tên").fill("Sapphire");
  await dialog.getByLabel("Tên").press("Enter");
  await page.waitForURL((u) => u.searchParams.has("view"));
  await page.goto("/inventory");
  await settled(page);
  if ((await reading(col)).projects.some((p) => p.open))
    throw new Error("whole inventory opened a branch");
  await page.locator('[data-slot="views-button"]:visible').click();
  await page
    .locator('[data-slot="views-list"]')
    .getByRole("link", { name: /^Sapphire/ })
    .click();
  await page.waitForURL((u) => u.searchParams.has("place") || u.searchParams.has("view"));
  await settled(page);
  // The view's address carries the view only: the screen tells the column the place it shows.
  await expect
    .poll(async () => (await reading(col)).projects.find((p) => p.name === P1)?.open ?? false)
    .toBe(true);
  checkFollows((await reading(col)).projects, P1, SAPPHIRE);
  // (c) a project opened by hand, away to Liên hệ and back by the rail: the column follows the place again.
  await page.goto("/inventory");
  await settled(page);
  await arrowOf(col, P2).click();
  await page
    .locator('[data-slot="sidebar"]')
    .getByRole("link", { name: label("Contact") })
    .first()
    .click();
  await page.waitForURL((u) => u.pathname === "/contacts");
  await page
    .locator('[data-slot="sidebar"]')
    .getByRole("link", { name: label("Inventory") })
    .first()
    .click();
  await page.waitForURL((u) => u.pathname === "/inventory");
  await settled(page);
  checkOwnGone((await reading(col)).projects, P2);
  // (d) a reload keeps nothing either.
  await arrowOf(col, P2).click();
  await page.reload();
  await settled(page);
  if ((await reading(col)).projects.find((p) => p.name === P2)?.open)
    throw new Error(`reload kept fold of ${P2}`);
  // Breaks.
  expect(() => checkFollows([{ name: P1, open: false }], P1, "S1.03")).toThrow(
    "branch of S1.03 stayed folded",
  );
  expect(() => checkOwnGone([{ name: P2, open: true }], P2)).toThrow(
    `own fold of ${P2} survived a place change`,
  );
});

// ---- AC-6 -----------------------------------------------------------------------------------------------------------

const RAIL = '[data-slot="second-column-rail-target"]';

async function width(page: Page): Promise<number> {
  return column(page).evaluate((e) => e.getBoundingClientRect().width);
}
async function dragRail(page: Page, dx: number): Promise<void> {
  const b = (await page.locator(RAIL).boundingBox())!;
  const x = b.x + b.width / 2;
  const y = b.y + b.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + dx / 2, y, { steps: 4 });
  await page.mouse.move(x + dx, y, { steps: 4 });
  await page.mouse.up();
  await page.mouse.move(900, 600);
}
function checkWidth(got: number, want: number, slack: number): void {
  if (Math.abs(got - want) > slack)
    throw new Error(`rail drag left the column at ${Math.round(got)}`);
}
function checkStillOpen(state: string | null): void {
  if (state !== "open") throw new Error("rail drag folded the column");
}

test("AC-6 · drag the fold", async ({ page }, info) => {
  atWidth(info, "1024", "1440");
  await signIn(page, await person(info, "ac6"));
  const start = await width(page);
  await dragRail(page, 60);
  checkStillOpen(await column(page).getAttribute("data-state"));
  checkWidth(await width(page), start + 60, 2);
  await picture(page, "keo-vach-1440-sang");
  await dragRail(page, 400);
  checkWidth(await width(page), 320, 1);
  await dragRail(page, -400);
  checkWidth(await width(page), 192, 1);
  const left = await width(page);
  await page.reload();
  await settled(page);
  checkWidth(await width(page), left, 1);
  // A press that does not move folds; a second press opens.
  await page.locator(RAIL).click();
  await expect(column(page)).toHaveAttribute("data-state", "closed");
  await page.locator(RAIL).click();
  await expect(column(page)).toHaveAttribute("data-state", "open");
  expect(() => checkWidth(250, 320, 1)).toThrow("rail drag left the column at 250");
  expect(() => checkStillOpen("closed")).toThrow("rail drag folded the column");
});

// ---- AC-7 -----------------------------------------------------------------------------------------------------------

function checkSheetOpen(visible: boolean): void {
  if (!visible) throw new Error("fold closed the sheet");
}
function checkSameDefault(phone: readonly { name: string; open: boolean }[]): void {
  const open = phone.find((p) => p.open);
  if (open) throw new Error(`sheet default differs from desktop at ${open.name}`);
}

test("AC-7 · phone sheet", { tag: "@cho" }, async ({ page }, info) => {
  atWidth(info, "360", "414");
  await signIn(page, await person(info, "ac7"));
  await openSheet(page);
  const s = sheet(page);
  const r = await reading(s);
  checkSameDefault(r.projects);
  // The sheet draws the same lines in the same order as the computer's column of this page (drawn, hidden, below 768).
  expect(r.projects.map((p) => p.name)).toEqual(
    (await reading(column(page))).projects.map((p) => p.name),
  );
  expect(r.projects.map((p) => p.name).sort()).toEqual([P1, P2, P3].sort());
  const arrow = arrowOf(s, P1);
  // The press area: the sidebar's action button widens it on a phone with a box around it (its «::after»).
  const h = await arrow.evaluate((e) => {
    const box = e.getBoundingClientRect().height;
    const after = getComputedStyle(e, "::after");
    if (after.display === "none" || after.content === "none") return box;
    return box - parseFloat(after.top) - parseFloat(after.bottom);
  });
  expect(h).toBeGreaterThanOrEqual(24);
  await arrow.click();
  checkSheetOpen(await s.isVisible());
  await arrowOf(s, SAPPHIRE).click();
  checkSheetOpen(await s.isVisible());
  await expect(entry(s, "S1.03")).toBeVisible();
  if (info.project.name === "360") await picture(page, "ngan-360-sang");
  await entry(s, "S1.03").click();
  await expect(s).toBeHidden();
  await page.waitForURL((u) => u.searchParams.has("place"));
  await regionReady(page);
  const buildings = await phoneCards(page).allTextContents();
  expect(buildings.length).toBeGreaterThan(0);
  for (const card of buildings) expect(card).toContain("S1.03");
  expect(() => checkSheetOpen(false)).toThrow("fold closed the sheet");
  expect(() => checkSameDefault([{ name: P1, open: true }])).toThrow(
    `sheet default differs from desktop at ${P1}`,
  );
});

// ---- AC-9 -----------------------------------------------------------------------------------------------------------

function checkNoFold(where: string, folds: number): void {
  if (folds > 0) throw new Error(`${where} column has a fold`);
}
function checkEmptyNewWay(r: { heads: string[] }, oldEntries: number): void {
  if (oldEntries > 0 || r.heads.join("|") !== [label("Inventory"), label("Subdivision")].join("|"))
    throw new Error("empty inventory column drawn the old way");
}

test(
  "AC-9 · other columns unchanged and the empty company",
  { tag: "@cho" },
  async ({ page }, info) => {
    await signIn(page, await person(info, "ac9-trong", "empty"));
    const phone = info.project.name === "360" || info.project.name === "414";
    const scope = phone ? sheet(page) : column(page);
    if (phone) await openSheet(page);
    const r = await reading(scope);
    checkEmptyNewWay(r, await scope.locator('[data-sidebar="menu-sub"]').count());
    await expect(scope).toContainText(EMPTY);
    if (info.project.name === "1440") await picture(page, "trong-1440-sang");
    await page.goto("/contacts");
    await settled(page);
    if (phone) await openSheet(page);
    checkNoFold("contacts", await scope.locator('[data-slot="place-fold"]').count());
    expect(() => checkNoFold("contacts", 1)).toThrow("contacts column has a fold");
    expect(() => checkEmptyNewWay({ heads: [label("Subdivision")] }, 0)).toThrow(
      "empty inventory column drawn the old way",
    );
  },
);

test(
  "AC-9 · axe with a complex open and a project folded",
  { tag: "@cho" },
  async ({ page }, info) => {
    atWidth(info, "360", "1440");
    await signIn(page, await person(info, "ac9-axe"));
    const phone = info.project.name === "360";
    // One open sheet for both schemes: the complex open, the other projects folded.
    if (phone) await openSheet(page);
    const scope = phone ? sheet(page) : column(page);
    await arrowOf(scope, P1).click();
    await arrowOf(scope, SAPPHIRE).click();
    await expect(entry(scope, "S1.01")).toBeVisible();
    for (const scheme of ["light", "dark"] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await page.waitForFunction(() =>
        document.getAnimations().every((a) => a.playState !== "running"),
      );
      // The tags name WCAG 2.2 AA too: axe leaves target-size off unless asked, and the 20 px arrows of S4 round 1
      // passed here while the views screen's scan, which asks for it, caught them.
      const result = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .include('[data-slot="app-shell-second-column"], [data-mobile="true"]')
        .analyze();
      const bad = result.violations.filter(
        (v) => v.impact === "serious" || v.impact === "critical",
      );
      expect(bad.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
      if (scheme === "dark" && !phone) await picture(page, "mo-trang-1440-toi");
    }
  },
);
