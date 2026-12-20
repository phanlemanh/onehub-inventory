// decision:test-screen-sizes
// Row BH-6 (bang-hang-loc-nguoi-giu), the browser half of its evals on this lane's Postgres
// (_acceptance/bang-hang-loc-nguoi-giu/evals.yaml E4, E5; each case's name is the grep of rang/chay.sh).
//   tai-lai-giu-loc (E4) — four widths: P filters by «Chưa ai giữ», adds Q, then leaves Q alone; each survives a reload
//     with the units written before; T opens P's address and gets the same filter and the same units; no address ever
//     holds a name.
//   sau-khi-nhan (E4) — four widths: with «Chưa ai giữ» on, P claims X from its record; X leaves the list, and reads P
//     once the filter is off.
//   chon-bang-ban-phim (E10) — 1440 and 360, light and dark: P reaches the filter with Tab, opens it and picks with Enter.
//   bon-vai (E5) — 1440 and 360: P, K, T and S see one set of units and the same word on each; a person of another
//     company sees only their own; what a customer gets of Y names no keeper. The customer page is not built yet (row
//     17), so this reads what leaves the company today: the panel «Gửi cho khách» and the text it copies (row 16a).
// The people come through the invite door and the units through the add, edit and change-keeper doors (/api/v1); the
// owner connection writes only what no door writes: the two companies and the first admin of each. Units, written
// before: X nobody keeps, on offer; V nobody keeps, sold; Y kept by P; W kept by Q; B's own unit, nobody keeps.
// Test data only: «[Tên]» and …@example.test.
import { mkdirSync } from "node:fs";

import { type Browser, type Locator, type Page, type TestInfo } from "@playwright/test";
import pg from "pg";

import { DB_URL } from "../../playwright.db.config";
import { PUBLIC_UNIT_WORDS } from "../../src/app/(app)/public-unit-words";
import type { Role } from "../../src/generated/ontology";
import { sampleUnits } from "../../src/modules/catalog";
import { NOBODY_KEY } from "../../src/modules/listings/ui/inventory-rows";
import { KEEPER_COPY } from "../../src/modules/listings/ui/record-parts/keeper-copy";
import { SEND_COPY } from "../../src/modules/sharing/ui/send-copy";
import { expect, test } from "../../tools/e2e_templates/fixture";
import {
  NOBODY_WORD,
  checkReadsNames,
  drawnUnits,
  keeperChip,
  keeperFilterButton,
  keepersInAddress,
  pickKeeper,
} from "../e2e/bang-hang-loc-nguoi-giu-buoc";
import { dungYen } from "../e2e/dung-yen";
import { panelOf, seen, standInDevice, stripOf, tickShown } from "../e2e/gui-link-chon";
import { isPhone, phoneFilterSheet, regionHydrated, rowsShown } from "../e2e/phone-list";
import { chupAnh, pageReady, themKieu } from "../e2e/sua-trang";
import { signInWithCode } from "./dang-nhap-vai";
import { sampleCodeOfUpi } from "./ma-can-mau";

let owner: pg.Client;
test.beforeAll(async () => {
  owner = new pg.Client({ connectionString: DB_URL });
  await owner.connect();
});
test.afterAll(async () => {
  await owner.end();
});

type Who = "P" | "Q" | "K" | "T" | "S";
const PEOPLE: Record<Who, { role: Role; name: string }> = {
  P: { role: "ListAgent", name: "[Tên] P" },
  Q: { role: "ListAgent", name: "[Tên] Q" },
  K: { role: "BuyerAgent", name: "[Tên] K" },
  T: { role: "TeamLead", name: "[Tên] T" },
  S: { role: "CompanyAdmin", name: "[Tên] S" },
};
const KEEPERS = [PEOPLE.P.name, PEOPLE.Q.name];

type UnitKey = "X" | "V" | "Y" | "W" | "B";
/** One catalog unit each, and the code Bảng hàng shows for it (worked out from the sample catalog, not the screen). */
const UPI = Object.fromEntries(
  (["X", "V", "Y", "W", "B"] as const).map((key, i) => [key, sampleUnits()[i]!]),
) as Record<UnitKey, ReturnType<typeof sampleUnits>[number]>;
const CODE = Object.fromEntries(
  Object.entries(UPI).map(([key, unit]) => [key, sampleCodeOfUpi(unit.upi)]),
) as Record<UnitKey, string>;
/** Written before: what each unit of the company reads in its keeper cell. */
const WANT: Readonly<Record<string, string>> = {
  [CODE.X]: NOBODY_WORD,
  [CODE.V]: NOBODY_WORD,
  [CODE.Y]: PEOPLE.P.name,
  [CODE.W]: PEOPLE.Q.name,
};
const codesOf = (...keys: UnitKey[]) => keys.map((k) => CODE[k]).sort();

interface World {
  people: Record<Who, { id: string; email: string }>;
  unit: Record<UnitKey, string>;
  otherEmail: string;
}

/** A company and its first admin, with the roles given: what no door of the product writes. */
async function companyWithAdmin(name: string, email: string, person: string, roles: Role[]) {
  const company = (
    await owner.query<{ id: string }>("insert into companies (name) values ($1) returning id", [
      name,
    ])
  ).rows[0]!.id;
  const id = (
    await owner.query<{ id: string }>(
      "insert into identity.users (email, name) values ($1, $2) returning id",
      [email, person],
    )
  ).rows[0]!.id;
  await owner.query(
    "insert into company_members (company_id, user_id, name, roles) values ($1, $2, $3, $4)",
    [company, id, person, roles],
  );
  return id;
}

/** A page of its own for one person, signed in: a second browser context, so sessions run side by side. */
async function personPage(browser: Browser, info: TestInfo, email: string): Promise<Page> {
  const context = await browser.newContext({
    baseURL: info.project.use.baseURL!,
    viewport: info.project.use.viewport!,
  });
  const page = await context.newPage();
  await signInWithCode(page, email);
  return page;
}

/** One call to a door of /api/v1 under the session of `page`; anything but a success stops the scene, saying why. */
async function call<T>(
  page: Page,
  method: "POST" | "PATCH",
  path: string,
  data: unknown,
): Promise<T> {
  const res = await page.request.fetch(path, { method, data });
  if (!res.ok()) throw new Error(`cảnh: ${method} ${path} trả ${res.status()} ${await res.text()}`);
  return (await res.json()) as T;
}

/** One change of a unit through the edit door, at the version the unit has now. */
async function edit(page: Page, id: string, change: Record<string, unknown>): Promise<void> {
  const { version } = (
    await owner.query<{ version: number }>("select version from listings where id = $1", [id])
  ).rows[0]!;
  await call(page, "PATCH", `/api/v1/listings/${id}`, { version, change });
}

/** Adds a unit on offer, kept by `keeper`, as the person signed in on `page`. */
async function addUnit(page: Page, key: UnitKey, keeper: string): Promise<string> {
  const { id } = await call<{ id: string }>(page, "POST", "/api/v1/listings", {
    unit: { upi: UPI[key].upi },
    listAgentUserId: keeper,
    listPrice: "4 tỷ",
  });
  await edit(page, id, { field: "standardStatus", standardStatus: "Active" });
  return id;
}

const nobodyKeeps = (page: Page, id: string, from: string) =>
  call(page, "PATCH", `/api/v1/listings/${id}/list-agent`, { from, to: null });

async function world(browser: Browser, info: TestInfo, tag: string): Promise<World> {
  const stamp = `${tag}-${info.project.name}-${Date.now()}`;
  const email = (who: string) => `lng-${who.toLowerCase()}-${stamp}@example.test`;
  const people = {} as World["people"];
  people.S = {
    id: await companyWithAdmin(`[MAU lọc giữ ${stamp}]`, email("S"), PEOPLE.S.name, [
      PEOPLE.S.role,
    ]),
    email: email("S"),
  };
  const admin = await personPage(browser, info, people.S.email);
  for (const who of ["P", "Q", "K", "T"] as const) {
    const { member } = await call<{ member: { id: string } }>(admin, "POST", "/api/v1/members", {
      email: email(who),
      name: PEOPLE[who].name,
      roles: [PEOPLE[who].role],
    });
    people[who] = { id: member.id, email: email(who) };
  }
  await admin.context().close();

  const lead = await personPage(browser, info, people.T.email);
  const unit = {} as World["unit"];
  for (const [key, keeper] of [
    ["X", "P"],
    ["V", "P"],
    ["Y", "P"],
    ["W", "Q"],
  ] as const)
    unit[key] = await addUnit(lead, key, people[keeper].id);
  // Y may go to a customer: a ready unit also names its papers and who lives there.
  await edit(lead, unit.Y, { field: "details", legalStatus: "Sổ hồng", occupantType: "Vacant" });
  for (const key of ["X", "V"] as const) await nobodyKeeps(lead, unit[key], people.P.id);
  await edit(lead, unit.V, {
    field: "standardStatus",
    standardStatus: "Closed",
    closePrice: 3_900_000_000,
    closeDate: new Date().toISOString().slice(0, 10),
  });
  await lead.context().close();

  // The other company, with one unkept unit of its own: its list is not empty, so an empty one is not mistaken for safe.
  const otherEmail = email("B");
  const otherId = await companyWithAdmin(`[MAU sàn khác ${stamp}]`, otherEmail, "[Tên] B", [
    "ListAgent",
    "TeamLead",
    "CompanyAdmin",
  ]);
  const other = await personPage(browser, info, otherEmail);
  unit.B = await addUnit(other, "B", otherId);
  await nobodyKeeps(other, unit.B, otherId);
  await other.context().close();
  return { people, unit, otherEmail };
}

/** The list is drawn and live, and the dev server's own badge is out of the way. */
async function listReady(page: Page): Promise<void> {
  await rowsShown(page);
  // The page streams: after a reload the server's copy of the region leaves a moment after the browser's own is ready, and
  // until then a phone has two filter buttons (met before in ten-du-an-can-cho.spec.ts). One must remain.
  if (isPhone(page)) await expect(page.locator('[data-slot="phone-filter-button"]')).toHaveCount(1);
  await regionHydrated(page);
  await pageReady(page);
  await themKieu(page, { content: "nextjs-portal { display: none !important; }" });
}
async function openInventory(page: Page): Promise<void> {
  await page.goto("/inventory");
  await listReady(page);
}

/** The codes the list draws, sorted. */
const shownCodes = async (page: Page): Promise<string[]> =>
  (await drawnUnits(page)).map((u) => u.code).sort();

/** The list settles on `want` within the usual wait; the caller then reads it and says in its own words what is wrong. */
async function settle(page: Page, want: readonly string[]): Promise<void> {
  await expect
    .poll(() => shownCodes(page))
    .toEqual([...want])
    .catch(() => undefined);
}

/** AC-5: the address holds no keeper's name, as typed or as the browser writes it. */
function checkNoName(url: string): void {
  const read = decodeURIComponent(url.replaceAll("+", " "));
  const found = KEEPERS.filter((name) => read.includes(name));
  if (found.length > 0) throw new Error(`tai-lai-giu-loc: địa chỉ có tên ${found.join(", ")}`);
}

/** A keeper filter as a person sees it: the codes in the address, the words on the strip, the units left. */
interface Filtered {
  address: string[];
  words: string[];
  units: string[];
}

/** AC-4: after `what`, the filter and its units stand as `want`. Throws the pinned message of E4, with what it read. */
async function checkKept(page: Page, want: Filtered, what: string): Promise<void> {
  await settle(page, want.units);
  const address = keepersInAddress(page);
  const chip = (await keeperChip(page)) ?? "";
  const words = [NOBODY_WORD, ...KEEPERS].filter((word) => chip.includes(word));
  const drawn = await drawnUnits(page);
  const units = drawn.map((u) => u.code).sort();
  const same = (a: readonly string[], b: readonly string[]) =>
    [...a].sort().join("|") === [...b].sort().join("|");
  if (!same(address, want.address) || !same(words, want.words) || !same(units, want.units))
    throw new Error(
      `tai-lai-giu-loc: lọc người giữ mất sau ${what} (địa chỉ ${address.length} mã, dải lọc «${chip}», căn ${units.join(", ")})`,
    );
  checkReadsNames(drawn);
  for (const u of drawn) expect(u.keeper, `người giữ của ${u.code}`).toBe(WANT[u.code]);
  checkNoName(page.url());
}

// ---- E4 · tai-lai-giu-loc -----------------------------------------------------------------------------------------

test("tai-lai-giu-loc: nobody, then Q beside it, then Q alone — each survives a reload with the units written before; T opens the address and sees the same; no address holds a name", async ({
  page,
  browser,
}, info) => {
  test.setTimeout(300_000);
  const w = await world(browser, info, "tai-lai");
  await signInWithCode(page, w.people.P.email);
  await openInventory(page);
  // Control, no filter: the four units, each reading the word written before, and no keeper in the address.
  await settle(page, codesOf("X", "V", "Y", "W"));
  const all = await drawnUnits(page);
  checkReadsNames(all);
  expect(Object.fromEntries(all.map((u) => [u.code, u.keeper]))).toEqual(WANT);
  expect(keepersInAddress(page)).toEqual([]);

  const Q = w.people.Q.id;
  const steps: { press: [string, boolean]; want: Filtered }[] = [
    {
      press: [NOBODY_WORD, true],
      want: { address: [NOBODY_KEY], words: [NOBODY_WORD], units: codesOf("X", "V") },
    },
    {
      press: [PEOPLE.Q.name, true],
      want: {
        address: [NOBODY_KEY, Q],
        words: [NOBODY_WORD, PEOPLE.Q.name],
        units: codesOf("X", "V", "W"),
      },
    },
    {
      press: [NOBODY_WORD, false],
      want: { address: [Q], words: [PEOPLE.Q.name], units: codesOf("W") },
    },
  ];
  for (const { press, want } of steps) {
    await pickKeeper(page, press[0], press[1]);
    await expect.poll(() => [...keepersInAddress(page)].sort()).toEqual([...want.address].sort());
    await checkKept(page, want, "khi chọn");
    await page.reload();
    await listReady(page);
    await checkKept(page, want, "tải lại");
  }

  // The address P has now, opened in T's own session.
  const last = steps.at(-1)!.want;
  const address = page.url();
  const lead = await personPage(browser, info, w.people.T.email);
  await lead.goto(address);
  await listReady(lead);
  await checkKept(lead, last, "khi mở ở phiên khác");
  await lead.context().close();

  // Control: the same check on the list with the filter gone is red with the message of E4.
  await openInventory(page);
  await settle(page, codesOf("X", "V", "Y", "W"));
  await expect(checkKept(page, last, "tải lại")).rejects.toThrow(
    "tai-lai-giu-loc: lọc người giữ mất sau tải lại",
  );
  // Control: a name put in the address is named.
  expect(() =>
    checkNoName(`http://x/inventory?${new URLSearchParams({ filter: KEEPERS[1]! }).toString()}`),
  ).toThrow("tai-lai-giu-loc: địa chỉ có tên");
});

// ---- E10 · chon-bang-ban-phim -------------------------------------------------------------------------------------

/** With BANG_HANG_NGUOI_GIU_ANH, where the walk puts its pictures: outside the records, rang/chay.sh copies them. */
const PICTURES =
  process.env["BANG_HANG_NGUOI_GIU_ANH"] && ".acceptance-runs/bang-hang-loc-nguoi-giu/anh";

/** Presses Tab until `target` has the focus, as a person with no mouse does; red when it never comes. */
async function tabTo(page: Page, target: Locator, what: string): Promise<void> {
  for (let i = 0; i < 120; i += 1) {
    if (await target.evaluateAll((els) => els.some((el) => el === document.activeElement))) return;
    await page.keyboard.press("Tab");
  }
  throw new Error(`chon-bang-ban-phim: 120 lần Tab không tới ${what}`);
}

test("chon-bang-ban-phim: with the keyboard alone P reaches the keeper filter, opens it, picks nobody and reads two of four units, in light and dark", async ({
  page,
  browser,
}, info) => {
  test.skip(!["1440", "360"].includes(info.project.name), "the two widths of E10");
  test.setTimeout(300_000);
  const w = await world(browser, info, "phim");
  await signInWithCode(page, w.people.P.email);
  for (const scheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    const shot = async (step: string) => {
      if (!PICTURES) return;
      mkdirSync(PICTURES, { recursive: true });
      await dungYen(page);
      await chupAnh(page, { path: `${PICTURES}/E10-${info.project.name}-${scheme}-${step}.png` });
    };
    await openInventory(page);
    await settle(page, codesOf("X", "V", "Y", "W"));
    await shot("1-dau-bang");
    if (isPhone(page)) {
      await tabTo(page, page.locator('[data-slot="phone-filter-button"]'), "nút «Lọc»");
      await page.keyboard.press("Enter");
      await expect(phoneFilterSheet(page)).toBeVisible();
    }
    await tabTo(page, keeperFilterButton(page), "nút lọc của cột người giữ");
    await page.keyboard.press("Enter");
    const list = page.locator('[data-slot="popover-content"]');
    await expect(list, "chon-bang-ban-phim: Enter không mở danh sách lọc").toBeVisible();
    expect(new URL(page.url()).searchParams.get("record"), "Enter mở hồ sơ căn").toBeNull();
    await shot("2-danh-sach-loc");
    const nobody = list.getByRole("button", { name: new RegExp(`^${NOBODY_WORD}`) });
    await tabTo(page, nobody, "«Chưa ai giữ»");
    await page.keyboard.press("Enter");
    await expect(nobody).toHaveAttribute("aria-pressed", "true");
    await page.keyboard.press("Escape");
    await expect(list).toHaveCount(0);
    if (isPhone(page)) {
      await page.keyboard.press("Escape");
      await expect(phoneFilterSheet(page)).toHaveCount(0);
    }
    await settle(page, codesOf("X", "V"));
    expect(await shownCodes(page)).toEqual(codesOf("X", "V"));
    expect(await keeperChip(page)).toBe(NOBODY_WORD);
    await expect(
      page.locator('[data-slot="region-footer-count"]').filter({ visible: true }).first(),
    ).toContainText("2 / 4");
    await shot("3-chua-ai-giu");
  }
});

// ---- E4 · sau-khi-nhan --------------------------------------------------------------------------------------------

test("sau-khi-nhan: with «Chưa ai giữ» on, P claims X from its record; X leaves the filtered list, and reads P's name once the filter is off", async ({
  page,
  browser,
}, info) => {
  test.setTimeout(300_000);
  const w = await world(browser, info, "nhan");
  await signInWithCode(page, w.people.P.email);
  await openInventory(page);
  await pickKeeper(page, NOBODY_WORD);
  await settle(page, codesOf("X", "V"));
  expect(await shownCodes(page), "đối chứng: X còn trong lọc trước khi nhận").toEqual(
    codesOf("X", "V"),
  );

  await page
    .locator(`[data-slot="data-region"] [data-record-open="${w.unit.X}"]`)
    .filter({ visible: true })
    .click();
  await expect(page.locator('[data-slot="listing-record"]')).toBeVisible();
  const claim = page.locator('[data-slot="claim-listing"]').filter({ visible: true });
  await expect(claim).toHaveText(KEEPER_COPY.claim());
  await claim.click();
  await expect(
    page.locator("[data-sonner-toast]").filter({ hasText: KEEPER_COPY.claimed(CODE.X) }),
  ).toBeVisible();

  // The page reads itself again after the claim; nobody reloads it.
  await settle(page, codesOf("V"));
  expect(await shownCodes(page), "sau-khi-nhan: X còn trong lọc «Chưa ai giữ»").toEqual(
    codesOf("V"),
  );
  expect(keepersInAddress(page), "lọc vẫn bật").toEqual([NOBODY_KEY]);

  await openInventory(page);
  await settle(page, codesOf("X", "V", "Y", "W"));
  const all = await drawnUnits(page);
  checkReadsNames(all);
  expect(Object.fromEntries(all.map((u) => [u.code, u.keeper]))).toEqual({
    ...WANT,
    [CODE.X]: PEOPLE.P.name,
  });
});

// ---- E5 · bon-vai -------------------------------------------------------------------------------------------------

/** AC-6: where what `who` sees parts from the table written before, one pinned line per unit. */
function roleDiffers(
  who: string,
  words: Readonly<Record<string, string>>,
  nobody: readonly string[],
): string[] {
  const want = new Set(codesOf("X", "V"));
  const codes = new Set([...Object.keys(WANT), ...Object.keys(words), ...nobody]);
  return [...codes]
    .filter((code) => words[code] !== WANT[code] || want.has(code) !== nobody.includes(code))
    .sort()
    .map((code) => `bon-vai: ${who} thấy ${code} khác ba vai còn lại`);
}

test("bon-vai: P, K, T and S see one set of unkept units and the same keeper on each; another company sees only its own; what a customer gets of Y names no keeper", async ({
  page,
  browser,
}, info) => {
  test.skip(!["1440", "360"].includes(info.project.name), "1440 and 360");
  test.setTimeout(420_000);
  const w = await world(browser, info, "vai");
  for (const who of ["P", "K", "T", "S"] as const) {
    await page.context().clearCookies();
    await signInWithCode(page, w.people[who].email);
    await openInventory(page);
    await settle(page, codesOf("X", "V", "Y", "W"));
    const all = await drawnUnits(page);
    checkReadsNames(all);
    await pickKeeper(page, NOBODY_WORD);
    await settle(page, codesOf("X", "V"));
    expect(
      roleDiffers(
        who,
        Object.fromEntries(all.map((u) => [u.code, u.keeper])),
        await shownCodes(page),
      ),
    ).toEqual([]);
  }

  // Another company: its own unkept unit and nothing else, filtered or not.
  await page.context().clearCookies();
  await signInWithCode(page, w.otherEmail);
  await openInventory(page);
  await settle(page, codesOf("B"));
  expect(await shownCodes(page), "bon-vai: người sàn khác thấy căn của sàn này").toEqual(
    codesOf("B"),
  );
  await pickKeeper(page, NOBODY_WORD);
  expect(await shownCodes(page), "bon-vai: người sàn khác thấy căn của sàn này").toEqual(
    codesOf("B"),
  );

  // The customer's side of Y: K, who keeps nothing, ticks it and copies. The text carries Y's price and no keeper.
  const sender = await personPage(browser, info, w.people.K.email);
  await standInDevice(sender);
  await openInventory(sender);
  await tickShown(sender, CODE.Y);
  await stripOf(sender, isPhone(sender))
    .getByRole("button", { name: SEND_COPY.sendToCustomer(1) })
    .click();
  const panel = panelOf(sender);
  await expect(panel.locator('[data-slot="copy-unit"]')).toHaveCount(1);
  const unitText = await panel.locator('[data-slot="copy-unit-text"]').innerText();
  await sender.locator('[data-slot="copy-all"]').filter({ visible: true }).click();
  await expect(panel.locator('[data-slot="copy-notice"]')).toBeVisible();
  const copied = (await seen(sender)).filter((x) => x.kind === "copy").map((x) => x.url ?? "");
  expect(copied, "đối chứng: chép đúng một lần").toHaveLength(1);
  expect(copied[0], "đối chứng: chữ chép có căn Y").toContain(unitText);
  expect(unitText, "đối chứng: chữ chép có giá của Y").toContain(PUBLIC_UNIT_WORDS.price);
  for (const name of [...KEEPERS, NOBODY_WORD])
    expect(copied[0], "trang khách của Y có tên người giữ").not.toContain(name);
  await sender.context().close();

  // Control: a role that reads one unit otherwise is named, unit and role.
  expect(roleDiffers("K", { ...WANT, [CODE.W]: NOBODY_WORD }, codesOf("X", "V", "W"))).toEqual([
    `bon-vai: K thấy ${CODE.W} khác ba vai còn lại`,
  ]);
});
