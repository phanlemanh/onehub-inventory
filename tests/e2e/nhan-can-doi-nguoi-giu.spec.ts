// decision:wcag-aa
// decision:no-sideways-scroll
// decision:theme-modes
// decision:test-screen-sizes
// Row 18d (nhan-can-va-doi-nguoi-giu, _acceptance/nhan-can-va-doi-nguoi-giu/evals.yaml E11) on the sample company — no
// database. The sample has no keeper doors, so these cases answer them with page.route: the claim
// (POST /api/v1/listings/<id>/claim), the keeper now (GET …/list-agent), the list agents
// (GET /api/v1/imports/list-agents) and the change (PATCH …/list-agent), with fixed answers naming «[Tên]» people only.
//   bon-kho-sang-toi — at each width of the project, light and dark: the six new states of the state table (design.md
//     §3) say their sentence, nothing runs past its box, no word breaks across two lines, the page never scrolls
//     sideways. With NHAN_CAN_ANH set, the four proof pictures of each width and scheme go to the record's evidence/.
//   axe — no serious or critical finding on the claim foot and the open change box, light and dark.
// What needs a server — real roles, the rows, two sessions — is tests/e2e-db/nhan-can-doi-nguoi-giu.spec.ts.
import { mkdirSync } from "node:fs";
import { join } from "node:path";

import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page, type Route } from "@playwright/test";

import type { Role } from "../../src/generated/ontology";
import { label } from "../../src/modules/company-config";
import { KEEPER_COPY } from "../../src/modules/listings/ui/record-parts/keeper-copy";
import { RECORD_COPY } from "../../src/modules/listings/ui/record-copy";
import { dungYen } from "./dung-yen";
import { regionReady } from "./phone-list";
import { chupAnh, pageReady, themKieu } from "./sua-trang";

// The record's folder is named only on the line that reads the capture flag (tests/canh-ho-so.test.ts).
const PICTURES =
  process.env["NHAN_CAN_ANH"] && join("_acceptance", "nhan-can-va-doi-nguoi-giu", "evidence");
/** The WCAG levels the repository's axe checks hold (tests/e2e/frame.spec.ts). */
const AXE_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

const sampleListingId = (n: number) =>
  `4d415500-0001-4000-8000-${n.toString(16).padStart(12, "0")}`;
/** On offer (Active), nobody keeps it (sampleKeeperOf: n % 5 === 0), unit 1603. */
const UNKEPT = { id: sampleListingId(0x05), unit: "1603" };
/** On offer (Active), the sample's «[Tên] 03» keeps it, unit 1101. */
const KEPT = { id: sampleListingId(0x02), unit: "1101" };

interface Person {
  userId: string;
  name: string;
}
/** The people of the fixed answers: the keeper of KEPT, the one chosen, and the one who claimed first or changed. */
const KEEPER: Person = { userId: "4d415500-0009-4000-8000-000000000003", name: "[Tên] 03" };
const CHOSEN: Person = { userId: "4d415500-0009-4000-8000-0000000000a1", name: "[Tên] Q" };
const FIRST: Person = { userId: "4d415500-0009-4000-8000-0000000000a2", name: "[Tên] P" };

/** What the routed doors answer; a case changes it between presses. */
interface Answers {
  keeper: Person | null;
  agents: Person[];
  claim: { status: number; body: unknown };
  change: { status: number; body: unknown };
}

/** Answers the four keeper doors from `answers`, read at each request; returns every write that reached them. */
async function answerKeeperDoors(page: Page, answers: Answers): Promise<string[]> {
  const writes: string[] = [];
  const json = (route: Route, status: number, body: unknown) =>
    route.fulfill({ status, contentType: "application/json", body: JSON.stringify(body) });
  await page.route("**/api/v1/imports/list-agents", (route) => json(route, 200, answers.agents));
  await page.route("**/api/v1/listings/*/list-agent", (route) => {
    const req = route.request();
    if (req.method() === "GET") return json(route, 200, { keeper: answers.keeper });
    writes.push(`${req.method()} ${new URL(req.url()).pathname}`);
    return json(route, answers.change.status, answers.change.body);
  });
  await page.route("**/api/v1/listings/*/claim", (route) => {
    const req = route.request();
    writes.push(`${req.method()} ${new URL(req.url()).pathname}`);
    return json(route, answers.claim.status, answers.claim.body);
  });
  return writes;
}

const fresh = (): Answers => ({
  keeper: KEEPER,
  agents: [KEEPER, CHOSEN],
  claim: { status: 200, body: { keeper: FIRST } },
  change: { status: 200, body: { keeper: CHOSEN } },
});

async function openRecord(page: Page, id: string, role: Role): Promise<void> {
  await page.goto(`/inventory?role=${role}&record=${id}`);
  await regionReady(page);
  await pageReady(page);
  await expect(page.locator('[data-slot="listing-record"]')).toBeVisible();
  await themKieu(page, { content: "nextjs-portal { display: none !important; }" });
}

const FOOT = '[data-slot="record-footer"]';
const BOX = '[data-slot="keeper-change"]';
const claimButton = (page: Page) =>
  page.locator('[data-slot="claim-listing"]').filter({ visible: true });
const box = (page: Page) => page.locator(BOX);
const chooser = (page: Page) => box(page).locator("#keeper-change-agent");
const submitOf = (page: Page) => box(page).locator('button[type="submit"]');
const formError = (page: Page) => box(page).locator('[data-slot="form-error"]');
const notice = (page: Page, text: string) =>
  page.locator("[data-sonner-toast]").filter({ hasText: text });
const marked = (name: string) => `${name} (${KEEPER_COPY.keepingNow()})`;

/** Opens the change box from the record head's «…» and waits for its choices. */
async function openBox(page: Page, unit: string): Promise<void> {
  await page
    .locator('[data-slot="record-more"]')
    .getByRole("button", { name: RECORD_COPY.moreOn(label("Unit"), unit) })
    .click();
  await expect(page.getByRole("menu")).toBeVisible();
  await page.getByRole("menuitem", { name: KEEPER_COPY.changeItem(), exact: true }).click();
  await expect(box(page)).toBeVisible();
  await expect(chooser(page)).toBeVisible();
  await dungYen(page);
}

/** The names the chooser offers, in its order; the list closes again. */
async function options(page: Page): Promise<string[]> {
  await chooser(page).click();
  const list = page.getByRole("option");
  await expect(list.first()).toBeVisible();
  const names = (await list.allInnerTexts()).map((t) => t.trim());
  await page.keyboard.press("Escape");
  await expect(list).toHaveCount(0);
  return names;
}

async function choose(page: Page, name: string): Promise<void> {
  await chooser(page).click();
  await page.getByRole("option", { name, exact: true }).click();
  await expect(page.getByRole("option")).toHaveCount(0);
}

/**
 * What runs past its box in the visible `scope`: the page scrolling sideways, an element whose own text is wider than
 * itself (not cut on purpose by an ellipsis or a hidden overflow) or leaves the scope, and a word drawn on two lines.
 * Empty when nothing spills.
 */
async function spills(page: Page, scope: string): Promise<string[]> {
  await page.mouse.move(0, 0);
  await dungYen(page);
  const root: Locator = page.locator(scope).filter({ visible: true }).first();
  await expect(root, `không thấy ${scope}`).toBeVisible();
  return root.evaluate((el) => {
    const out: string[] = [];
    const doc = document.documentElement;
    if (doc.scrollWidth > doc.clientWidth + 1)
      out.push(`trang cuộn ngang ${doc.scrollWidth - doc.clientWidth}px`);
    const box = el.getBoundingClientRect();
    if (box.left < -1 || box.right > doc.clientWidth + 1)
      out.push(`hộp ra ngoài cửa sổ: ${Math.round(box.left)}–${Math.round(box.right)}`);
    for (const node of el.querySelectorAll<HTMLElement>("*")) {
      if (!node.checkVisibility()) continue;
      const texts = [...node.childNodes].filter(
        (n): n is Text => n.nodeType === Node.TEXT_NODE && (n.textContent ?? "").trim() !== "",
      );
      if (texts.length === 0) continue;
      const style = getComputedStyle(node);
      const said = (node.textContent ?? "").trim().slice(0, 40);
      if (style.overflowX === "visible" && style.textOverflow !== "ellipsis") {
        if (node.scrollWidth > node.clientWidth + 1) out.push(`chữ tràn: «${said}»`);
        const r = node.getBoundingClientRect();
        if (r.right > box.right + 1 || r.left < box.left - 1)
          out.push(`chữ ra ngoài hộp: «${said}»`);
      }
      // A word broken across two lines: its own range draws on more than one line.
      for (const t of texts) {
        const words = (t.textContent ?? "").matchAll(/\S+/g);
        for (const m of words) {
          const range = document.createRange();
          range.setStart(t, m.index);
          range.setEnd(t, m.index + m[0].length);
          const tops = new Set([...range.getClientRects()].map((r) => Math.round(r.top)));
          if (tops.size > 1) out.push(`từ vỡ dòng: «${m[0]}»`);
        }
      }
    }
    return out;
  });
}

/** With NHAN_CAN_ANH, the picture of one state: inventory-<width>-<sang|toi>-<state>.png in the record's evidence/. */
async function picture(page: Page, width: string, scheme: "light" | "dark", state: string) {
  if (!PICTURES) return;
  mkdirSync(PICTURES, { recursive: true });
  const tone = scheme === "light" ? "sang" : "toi";
  await dungYen(page);
  await chupAnh(page, { path: join(PICTURES, `inventory-${width}-${tone}-${state}.png`) });
}

const axe = async (page: Page, scope: string) => {
  // The pointer leaves the button it just pressed: a hover shade is not the state measured here.
  await page.mouse.move(0, 0);
  await dungYen(page);
  return new AxeBuilder({ page })
    .withTags(AXE_TAGS)
    .include(scope)
    .exclude("nextjs-portal")
    .analyze();
};
/** Axe's serious and critical findings, one line each. */
const serious = (r: Awaited<ReturnType<typeof axe>>) =>
  r.violations
    .filter((v) => v.impact === "serious" || v.impact === "critical")
    .map((v) => `${v.id}: ${v.nodes.map((n) => String(n.target)).join(" | ")}`);

/** The refusals of ST-inventory-doi-nguoi-giu-tu-choi: the door's answer and the sentence it leaves in the box. */
const REFUSALS: { code: string; status: number; said: string }[] = [
  {
    code: "recipient-locked",
    status: 409,
    said: KEEPER_COPY.recipientLocked(CHOSEN.name),
  },
  {
    code: "recipient-not-list-agent",
    status: 409,
    said: KEEPER_COPY.recipientNotListAgent(CHOSEN.name),
  },
  { code: "closed", status: 409, said: KEEPER_COPY.closed(KEPT.unit) },
  { code: "server-error", status: 500, said: KEEPER_COPY.changeFailed(KEPT.unit) },
  // Last: a unit gone leaves only «Thôi» in the box (keeper-change.tsx treats it as a refusal), so nothing is pressed after.
  { code: "not-found", status: 404, said: KEEPER_COPY.gone(KEPT.unit) },
];

test("bon-kho-sang-toi: the six new states say their sentence, nothing spills, no word breaks, no sideways scroll, light and dark", async ({
  page,
}, info) => {
  test.setTimeout(240_000);
  const width = info.project.name;
  for (const scheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    const answers = fresh();
    const writes = await answerKeeperDoors(page, answers);

    // ST-inventory-nhan-can: a list agent's foot of an unkept unit is the one claim button.
    await openRecord(page, UNKEPT.id, "ListAgent");
    await expect(claimButton(page)).toHaveCount(1);
    await expect(claimButton(page)).toHaveText(KEEPER_COPY.claim());
    expect(await spills(page, FOOT), `nhan-can ${scheme}`).toEqual([]);
    await picture(page, width, scheme, "nhan-can");

    // ST-inventory-nhan-can-tre: someone claimed it a moment before.
    answers.claim = { status: 409, body: { error: "taken", keeper: { name: FIRST.name } } };
    await claimButton(page).click();
    await expect(notice(page, KEEPER_COPY.claimedLate(UNKEPT.unit, FIRST.name))).toBeVisible();
    expect(await spills(page, "[data-sonner-toast]"), `nhan-can-tre ${scheme}`).toEqual([]);
    expect(writes).toEqual([`POST /api/v1/listings/${UNKEPT.id}/claim`]);
    writes.length = 0;

    // ST-inventory-doi-nguoi-giu: the team lead's box, the keeper marked, nobody last.
    await openRecord(page, KEPT.id, "TeamLead");
    await openBox(page, KEPT.unit);
    await expect(box(page).getByRole("heading")).toHaveText(KEEPER_COPY.title(KEPT.unit));
    await expect(chooser(page)).toContainText(marked(KEEPER.name));
    expect(await options(page)).toEqual([marked(KEEPER.name), CHOSEN.name, KEEPER_COPY.nobody()]);
    expect(await spills(page, BOX), `doi-nguoi-giu ${scheme}`).toEqual([]);
    await picture(page, width, scheme, "doi-nguoi-giu");

    // ST-inventory-doi-nguoi-giu-xung-dot: the keeper changed meanwhile, said in the box.
    await choose(page, CHOSEN.name);
    answers.change = { status: 409, body: { error: "changed", keeper: { name: FIRST.name } } };
    await submitOf(page).click();
    await expect(formError(page)).toHaveText(KEEPER_COPY.changedMeanwhile(KEPT.unit, FIRST.name));
    await expect(box(page)).toBeVisible();
    expect(await spills(page, BOX), `doi-nguoi-giu-xung-dot ${scheme}`).toEqual([]);

    // ST-inventory-doi-nguoi-giu-tu-choi: each refusal's sentence in the box, the box still open.
    for (const [i, r] of REFUSALS.entries()) {
      answers.change = { status: r.status, body: { error: r.code } };
      await submitOf(page).click();
      await expect(formError(page), r.code).toHaveText(r.said);
      await expect(box(page), `${r.code}: hộp vẫn mở`).toBeVisible();
      expect(await spills(page, BOX), `doi-nguoi-giu-tu-choi ${r.code} ${scheme}`).toEqual([]);
      if (i === 0) await picture(page, width, scheme, "doi-nguoi-giu-tu-choi");
    }
    expect(writes).toHaveLength(1 + REFUSALS.length);

    // ST-inventory-doi-nguoi-giu-het-dau-chu: no list agent working, an unkept unit: nobody only, and the line.
    answers.keeper = null;
    answers.agents = [];
    await openRecord(page, UNKEPT.id, "TeamLead");
    await openBox(page, UNKEPT.unit);
    expect(await options(page)).toEqual([marked(KEEPER_COPY.nobody())]);
    await expect(box(page).locator('[data-slot="keeper-change-empty"]')).toHaveText(
      KEEPER_COPY.noListAgents(),
    );
    expect(await spills(page, BOX), `het-dau-chu ${scheme}`).toEqual([]);
    await picture(page, width, scheme, "het-dau-chu");
    await page.unrouteAll({ behavior: "ignoreErrors" });
  }
});

for (const scheme of ["light", "dark"] as const)
  test(`axe (${scheme}): the claim foot and the open change box`, async ({ page }) => {
    test.setTimeout(120_000);
    await page.emulateMedia({ colorScheme: scheme });
    await answerKeeperDoors(page, fresh());
    await openRecord(page, UNKEPT.id, "ListAgent");
    await expect(claimButton(page)).toHaveCount(1);
    expect(serious(await axe(page, FOOT)), "nhan-can").toEqual([]);
    await openRecord(page, KEPT.id, "TeamLead");
    await openBox(page, KEPT.unit);
    expect(serious(await axe(page, BOX)), "doi-nguoi-giu").toEqual([]);
  });
