// Row dang-nhap-giu-du-bo-loc, evals E2 and E6 on this lane's Postgres (and the pictures E3 reads).
//   AC-1 nhieu-filter — a signed-out person opens an inventory address with two filters; after the sign-in code the
//     inventory opens with both. AC-2 nhieu-noi — two places, a status and a filter. AC-3 ky-tu-lap — a repeated word
//     whose values carry Vietnamese marks, spaces, & and %; ky-tu-don is its control, one value per word.
//   AC-5 mot-can — a signed-in search that finds one unit opens its record and keeps every repeated value; hai-can is
//     its control: several units found, the page does not move.
// Every comparison is per word: `getAll(word)` of the address opened equals `getAll(word)` of the address reached.
// Break: the page's own reading before the round (first value of each word) → «repeated value dropped: <word>».
import { appendFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { type Page, type TestInfo } from "@playwright/test";
import pg from "pg";

import { DB_URL, OUTBOX } from "../../playwright.db.config";
import { SAMPLE_SUBDIVISIONS, sampleUnits, subdivisionNameOf } from "../../src/modules/catalog";
import { SAMPLE_COMPANY, buildSampleListings } from "../../src/modules/listings";
import { geoTree, type GeoNode } from "../../src/modules/listings/ui/geo-tree";
import { inventoryOpeningFor, inventoryRows } from "../../src/modules/listings/ui/inventory-rows";
import { expect, test } from "../../tools/e2e_templates/fixture";
import { seedSampleInventory } from "../db/can-mau";
import { regionReady } from "../e2e/phone-list";
import { chupAnh } from "../e2e/sua-trang";

const HERE = dirname(fileURLToPath(import.meta.url));
const PICTURES = process.env["GIU_BO_LOC_ANH"] === "1";

// The same rows and catalog the screen reads, built here without the screen's own files (as tests/e2e-db/dia-ly.spec.ts).
const UNITS = sampleUnits().map((u) => ({ ...u, subdivisionName: subdivisionNameOf(u) }));
const ROWS = inventoryRows({
  ...buildSampleListings({ companyId: SAMPLE_COMPANY.id, units: UNITS }),
  units: UNITS,
});
const TREE = geoTree(
  ROWS,
  SAMPLE_SUBDIVISIONS.flatMap((s) =>
    s.buildings.map((b) => ({ project: s.name, complex: s.complex?.name, building: b.name })),
  ),
);
const flat = (nodes: readonly GeoNode[]): GeoNode[] =>
  nodes.flatMap((n) => [n, ...flat(n.children)]);
const nodeOf = (name: string) => flat(TREE).find((n) => n.name === name)!;

const BUILDING_A = "S1.03";
const BUILDING_B = "S1.05";
const PRICE_FILTER = "Listing.listPrice:<=50";
const cheap = (r: (typeof ROWS)[number]) => {
  const price = r["Listing.listPrice"];
  return typeof price === "number" && price / 1_000_000_000 <= 50;
};
const inBuilding = (r: (typeof ROWS)[number], ...names: string[]) =>
  names.includes(String(r["Listing.buildingName"]));

/** An inventory address from its words, each written once per value, in the order given. */
function addressOf(words: readonly (readonly [string, string])[]): string {
  return `/inventory?${new URLSearchParams(words.map(([word, value]) => [word, value]))}`;
}

/** Per word, the values of `opened` are the values of `got`; throws the pinned message naming the first word that lost one. */
function sameWords(opened: string, got: string): void {
  const a = new URL(opened, "http://x").searchParams;
  const b = new URL(got, "http://x").searchParams;
  for (const word of new Set(a.keys())) {
    if (JSON.stringify(a.getAll(word)) !== JSON.stringify(b.getAll(word)))
      throw new Error(
        `repeated value dropped: ${word} — opened ${JSON.stringify(a.getAll(word))}, got ${JSON.stringify(b.getAll(word))}`,
      );
  }
}

let owner: pg.Client;
test.beforeAll(async () => {
  owner = new pg.Client({ connectionString: DB_URL });
  await owner.connect();
});
test.afterAll(async () => {
  await owner.end();
});

// ---- people and sign-in (as tests/e2e-db/loc-loi-thuong.spec.ts) -----------------------------------------------------

async function person(info: TestInfo, tag: string): Promise<string> {
  const stamp = `${tag}-${info.project.name}-${Date.now()}`;
  const company = (
    await owner.query<{ id: string }>("insert into companies (name) values ($1) returning id", [
      `[Công ty ${tag}]`,
    ])
  ).rows[0]!.id;
  const email = `gbl-${stamp}@example.test`;
  const id = (
    await owner.query<{ id: string }>(
      "insert into identity.users (email, name) values ($1, $2) returning id",
      [email, "[Tên] GBL"],
    )
  ).rows[0]!.id;
  await owner.query(
    "insert into company_members (company_id, user_id, name, roles) values ($1, $2, $3, $4)",
    [company, id, "[Tên] GBL", ["ListAgent"]],
  );
  await seedSampleInventory(owner, company, { id, name: "[Tên] GBL" });
  return email;
}

function codes(email: string): string[] {
  if (!existsSync(OUTBOX)) return [];
  return readFileSync(OUTBOX, "utf8")
    .split("\n")
    .filter(Boolean)
    .map((l) => JSON.parse(l) as { email: string; text: string; kind?: string })
    .filter((m) => m.email === email && m.kind !== "invite")
    .map((m) => m.text);
}

/** Types the e-mail and the real code on the sign-in page the person is ALREADY on; returns the first inventory address reached. */
async function signInHere(page: Page, email: string): Promise<string> {
  const before = codes(email).length;
  await expect(page.locator('[data-state="email"][data-ready]')).toBeVisible();
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Email").press("Enter");
  await expect(page.locator('[data-state="code"]')).toBeVisible();
  await expect.poll(() => codes(email).length, { timeout: 10_000 }).toBeGreaterThan(before);
  const code = codes(email)
    .at(-1)!
    .match(/\b\d{6}\b/)?.[0];
  if (!code) throw new Error(`the mail to ${email} carries no code`);
  await page.getByLabel("Mã đăng nhập").fill(code);
  await page.getByLabel("Mã đăng nhập").press("Enter");
  await page.waitForURL((u) => u.pathname !== "/login");
  return page.url();
}

/** Opens `address` with no session: the sign-in page, and the address its `next=` carries. */
async function openSignedOut(page: Page, address: string): Promise<string> {
  await page.context().clearCookies();
  await page.goto(address);
  await page.waitForURL((u) => u.pathname === "/login");
  const next = new URL(page.url()).searchParams.get("next");
  if (next === null) throw new Error("the sign-in address carries no next=");
  return next;
}

// ---- the screen as a person sees it ---------------------------------------------------------------------------------

const region = (page: Page) => page.locator('[data-slot="data-region"]');
const strip = (page: Page) => region(page).locator('[data-slot="filter-strip"]');
const wide = (info: TestInfo) => ["1024", "1440"].includes(info.project.name);

async function settled(page: Page) {
  await expect(page.locator('[hidden][id^="S:"]')).toHaveCount(0);
  await regionReady(page);
}

/** The row count the footer reads: «x / 60 dòng» while filtered, «60 dòng» when not. */
async function footerCount(page: Page): Promise<number> {
  const text = (await region(page).locator('[data-slot="region-footer-count"]').innerText()).trim();
  const m = /^(\d+)(?: \/ 60)? dòng$/.exec(text);
  if (!m) throw new Error(`the footer count cannot be read: ${text}`);
  return Number(m[1]);
}

const chipCount = (page: Page) => strip(page).locator('[data-slot="filter-chip"]').count();

/** For E3: the picture after sign-in, and one line per filter the address opened carries. Only behind the capture flag. */
async function picture(
  page: Page,
  info: TestInfo,
  name: string,
  opened: string,
  expected: string[],
) {
  if (process.env["GIU_BO_LOC_ANH"] !== "1") return;
  if (!["360", "1440"].includes(info.project.name)) return;
  const evidence = join(HERE, "../../_acceptance/dang-nhap-giu-du-bo-loc/evidence");
  mkdirSync(evidence, { recursive: true });
  const file = `${name}-${info.project.name}.png`;
  await chupAnh(page, { path: join(evidence, file) });
  appendFileSync(
    join(evidence, "bo-loc-mong-doi.txt"),
    `${file}\n  opened: ${opened}\n${expected.map((line) => `  filter: ${line}`).join("\n")}\n`,
  );
}

// ---- AC-1 -----------------------------------------------------------------------------------------------------------

test("nhieu-filter: two filters on two columns come back after sign-in", async ({ page }, info) => {
  const both = ROWS.filter((r) => cheap(r) && inBuilding(r, BUILDING_A)).length;
  const firstOnly = ROWS.filter(cheap).length;
  expect(both, "the sample data must tell the two readings apart").toBeLessThan(firstOnly);
  expect(both).toBeGreaterThan(0);

  const opened = addressOf([
    ["filter", PRICE_FILTER],
    ["filter", `Listing.buildingName:${BUILDING_A}`],
  ]);
  const email = await person(info, "nf");
  sameWords(opened, await openSignedOut(page, opened));
  const reached = await signInHere(page, email);
  expect(new URL(reached).pathname).toBe("/inventory");
  sameWords(opened, reached);
  await settled(page);
  if (wide(info)) {
    await expect.poll(() => footerCount(page)).toBe(both);
    await expect.poll(() => chipCount(page)).toBe(2);
  }
  await picture(page, info, "nhieu-filter", opened, ["Giá chào: <=50", `Toà: ${BUILDING_A}`]);
});

test("mot-bo-loc: one filter, the control picture", async ({ page }, info) => {
  test.skip(!PICTURES, "only taken for the pictures of E3");
  const opened = addressOf([["filter", PRICE_FILTER]]);
  const email = await person(info, "mb");
  sameWords(opened, await openSignedOut(page, opened));
  sameWords(opened, await signInHere(page, email));
  await settled(page);
  await picture(page, info, "mot-bo-loc", opened, ["Giá chào: <=50"]);
});

// ---- AC-2 -----------------------------------------------------------------------------------------------------------

test("nhieu-noi: two places, a status and a filter come back after sign-in", async ({
  page,
}, info) => {
  const wanted = (...names: string[]) =>
    ROWS.filter(
      (r) => r["Listing.standardStatus"] === "Active" && cheap(r) && inBuilding(r, ...names),
    ).length;
  const twoPlaces = wanted(BUILDING_A, BUILDING_B);
  expect(twoPlaces, "the sample data must tell the two readings apart").toBeGreaterThan(
    wanted(BUILDING_A),
  );

  const opened = addressOf([
    ["place", nodeOf(BUILDING_A).key],
    ["place", nodeOf(BUILDING_B).key],
    ["status", "Active"],
    ["filter", PRICE_FILTER],
  ]);
  const email = await person(info, "nn");
  sameWords(opened, await openSignedOut(page, opened));
  const reached = await signInHere(page, email);
  expect(new URL(reached).pathname).toBe("/inventory");
  sameWords(opened, reached);
  await settled(page);
  if (wide(info)) await expect.poll(() => footerCount(page)).toBe(twoPlaces);
});

// ---- AC-3 -----------------------------------------------------------------------------------------------------------

const MARKS_A = "Toà Đông & 5%";
const MARKS_B = "Tây:Bắc 100%";

test("ky-tu-lap: a repeated word with marks, spaces, & and % comes back whole", async ({
  page,
}, info) => {
  const opened = addressOf([
    ["filter", `Listing.buildingName:${MARKS_A}`],
    ["filter", `Listing.subdivisionName:${MARKS_B}`],
    ["place", MARKS_A],
    ["place", MARKS_B],
  ]);
  const email = await person(info, "kl");
  sameWords(opened, await openSignedOut(page, opened));
  const reached = await signInHere(page, email);
  expect(new URL(reached).pathname, "the sign-in page returned home").toBe("/inventory");
  sameWords(opened, reached);
});

test("ky-tu-don: the same characters, one value per word (control)", async ({ page }, info) => {
  const opened = addressOf([
    ["filter", `Listing.buildingName:${MARKS_A}`],
    ["status", "Active"],
  ]);
  const email = await person(info, "kd");
  sameWords(opened, await openSignedOut(page, opened));
  const reached = await signInHere(page, email);
  expect(new URL(reached).pathname).toBe("/inventory");
  sameWords(opened, reached);

  // An old link word, repeated: translated first, then through sign-in — two redirects in a row keep both values.
  const old = addressOf([
    ["vung", nodeOf(BUILDING_A).key],
    ["vung", nodeOf(BUILDING_B).key],
  ]);
  const next = await openSignedOut(page, old);
  expect(
    new URL(next, "http://x").searchParams.getAll("place"),
    "repeated value dropped: place",
  ).toEqual([nodeOf(BUILDING_A).key, nodeOf(BUILDING_B).key]);
});

// ---- AC-5 -----------------------------------------------------------------------------------------------------------

const unitCodes = [...new Set(ROWS.map((r) => String(r["Listing.unitNumber"])))];
/** A code the product's own rule opens a record for, and one it does not although rows carry it. */
const ONE_UNIT = unitCodes.find((code) => inventoryOpeningFor(ROWS, { code }).recordId !== null);
const SEVERAL_UNITS = unitCodes.find(
  (code) =>
    inventoryOpeningFor(ROWS, { code }).recordId === null &&
    ROWS.filter((r) => String(r["Listing.unitNumber"]) === code).length >= 2,
);

async function signedIn(page: Page, info: TestInfo, tag: string): Promise<void> {
  const email = await person(info, tag);
  await openSignedOut(page, "/inventory");
  await signInHere(page, email);
  await settled(page);
}

test("mot-can: one unit found opens its record and keeps every repeated value", async ({
  page,
}, info) => {
  if (ONE_UNIT === undefined) throw new Error("the sample data has no code that finds one unit");
  await signedIn(page, info, "mc");
  const opened = addressOf([
    ["unit", ONE_UNIT],
    ["place", nodeOf(BUILDING_A).key],
    ["place", nodeOf(BUILDING_B).key],
    ["filter", PRICE_FILTER],
    ["filter", "Listing.subdivisionName:Vinhomes"],
  ]);
  await page.goto(opened);
  await page.waitForURL((u) => u.searchParams.has("record"));
  const reached = page.url();
  sameWords(opened, reached);
  expect(new URL(reached).searchParams.getAll("record"), "one record, once").toHaveLength(1);

  // The address reached does not move again.
  await page.goto(reached);
  await settled(page);
  sameWords(reached, page.url());
  expect(new URL(page.url()).searchParams.getAll("record")).toHaveLength(1);
});

test("hai-can: several units found, the page does not move (control)", async ({ page }, info) => {
  if (SEVERAL_UNITS === undefined)
    throw new Error("the sample data has no code that several units carry");
  await signedIn(page, info, "hc");
  const opened = addressOf([
    ["unit", SEVERAL_UNITS],
    ["status", "Active"],
  ]);
  await page.goto(opened);
  await settled(page);
  expect(new URL(page.url()).searchParams.has("record"), "a record opened for several units").toBe(
    false,
  );
  sameWords(opened, page.url());
});
