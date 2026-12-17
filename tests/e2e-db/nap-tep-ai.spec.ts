// Row NT-E, E7: the machine's column guess on the running screen, on this lane's Postgres.
//   NAP_TEP_AI_GIA=evals/nap-tep-ai/gia-man.json DB_LANE=nte DB_PORT=5630 \
//     npx playwright test -c playwright.db.config.ts tests/e2e-db/nap-tep-ai.spec.ts
// Two ways to the guess, and they prove different things:
//   through the server — NAP_TEP_AI_GIA names the fake answer file and the dev server reads it
//                    (src/modules/imports/suggest.ts, never in production): screen, door and server. The grading run
//                    (rang/chay.sh E7) must go this way: with NAP_TEP_AI_ANH and no file it throws, and the reply must
//                    carry a server address.
//   screen only    — without the variable, as in `make ci-db`, the browser answers the door with the same file. It proves
//                    what the screen does with an answer and nothing about the way through the server; the case says so
//                    in its name.
// No call leaves the machine either way. People sign in through the shared sign-in function of row 9b (dang-nhap-vai.ts).
//   may doan       — the «Máy đoán» line on a value tie, on a header-hint question row and on a custom-field row, light
//                    and dark, axe clean; the rows already drawn keep their place when the guess comes in; the guessed
//                    press lowers «Còn N câu»; with NAP_TEP_AI_ANH=1 the pictures go to
//                    _acceptance/nap-tep-ai-de-xuat/evidence/E7-*.png.
//   cua loi        — the guess door answers with an error: the step is the one the three tiers draw, no notice.
import { mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Cookie, type Locator, type Page } from "@playwright/test";
import pg from "pg";

import type { Role } from "../../src/generated/ontology";
import { sampleCatalog } from "../../src/modules/catalog";
import { catalogLoadStatements } from "../../src/modules/catalog/load-sql";
import { label } from "../../src/modules/company-config";
import { TARGET_CONCEPT } from "../../src/modules/imports";
import type { Suggestion } from "../../src/modules/imports/suggestion";
import * as copy from "../../src/modules/imports/ui/copy";
import { waitReady } from "../../tools/e2e_templates/runner";

import { chupAnh } from "../e2e/sua-trang";
import { laneVar } from "../support/lane";
import { signInWithCode } from "./dang-nhap-vai";

const C = copy.IMPORT_COPY;
const M = copy.MAPPING_COPY;
const AREA = label(TARGET_CONCEPT["Unit.livingArea"]);
const LEGAL = label(TARGET_CONCEPT["Listing.legalStatus"]);

const RUN = process.env["E2E_DB_RUN"] ?? `${process.pid}`;
const ownerUrl = () =>
  `postgres://postgres:local-only@127.0.0.1:${laneVar("DB_PORT")}/dang_nhap_e2e_${RUN}`;
const COMPANY = "[Sàn thử máy đoán]";
const PERSON = { name: "[Tên] Máy đoán", email: `nap-tep-ai-listagent-${RUN}@example.test` };
const ROLE: Role = "ListAgent";
// The pictures go into the record only behind the capture flag of a grading round (canh-ho-so.ts); otherwise they stay
// with the run's results.
const RECORD = ["nap-tep-ai-de-xuat", "evidence"];
const SHOTS = join(
  process.cwd(),
  ...(process.env["NAP_TEP_AI_ANH"] ? ["_acceptance", ...RECORD] : ["test-results", "nap-tep-ai"]),
);

// The file of the case, made up: 0 unit code, 1 decimal numbers from 20 to 60 that read as a price and as an area alike
// (the value tier's tie), 2 a direction under a short header, 3 a monthly fee, 4 a free note, 5 a header the name tier
// only half knows (its question «cột này là Pháp lý?», as in the approved design picture). Its column numbers match
// evals/nap-tep-ai/gia-man.json.
export const FILE = [
  "Mã căn,Cột 2,Hg,Phí QL,Ghi chú,Số liệu",
  'A1-01,"45,5",Đông,15000,gọi trước,Chờ sổ',
  'A1-02,"52,3",Tây,12000,,Đã có sổ',
  'B2-05,"38,7",Nam,18000,đang ở,Chờ sổ',
].join("\n");

/** The guesses for that file, read by the server when NAP_TEP_AI_GIA names it and by this file otherwise. */
const GUESSES = join(process.cwd(), "evals", "nap-tep-ai", "gia-man.json");

/** The file holds Claude's raw answers; the door's reply also names the choices of a custom field, none of them here. */
function doorReply(): Suggestion[] {
  const raw = JSON.parse(readFileSync(GUESSES, "utf8")) as Suggestion[];
  return raw.map((r) =>
    "custom" in r.meaning ? { ...r, meaning: { custom: { ...r.meaning.custom, options: [] } } } : r,
  );
}
const THROUGH_SERVER = Boolean(process.env["NAP_TEP_AI_GIA"]);
const WAY = THROUGH_SERVER ? "" : " (screen only: the browser answers the door)";

let made: Promise<void> | null = null;
/** The company of this file with one importer and the shared catalog; made once per run. */
function makeWorld(): Promise<void> {
  made ??= (async () => {
    const db = new pg.Client({ connectionString: ownerUrl() });
    await db.connect();
    try {
      const have = await db.query("select 1 from companies where name = $1", [COMPANY]);
      if (have.rowCount) return;
      const id = (
        await db.query<{ id: string }>("insert into companies (name) values ($1) returning id", [
          COMPANY,
        ])
      ).rows[0]!.id;
      const user = (
        await db.query<{ id: string }>(
          "insert into identity.users (email, name) values ($1, $2) returning id",
          [PERSON.email, PERSON.name],
        )
      ).rows[0]!.id;
      await db.query(
        "insert into company_members (company_id, user_id, name, roles) values ($1, $2, $3, $4)",
        [id, user, PERSON.name, [ROLE]],
      );
      const catalog = await db.query("select 1 from catalog_aliases limit 1");
      if (!catalog.rowCount)
        for (const st of catalogLoadStatements(sampleCatalog())) await db.query(st.text, st.values);
    } finally {
      await db.end();
    }
  })();
  return made;
}

// One sign-in per worker: the code request is limited per email, and both cases open the screen.
let cookies: Cookie[] | null = null;

/** Signs in, opens Nạp tệp, chooses the case's file and goes to the column step. */
async function columnStep(page: Page): Promise<Locator> {
  await makeWorld();
  if (cookies) await page.context().addCookies(cookies);
  else {
    await signInWithCode(page, PERSON.email);
    cookies = await page.context().cookies();
  }
  await page.goto("/nhap-tep");
  await waitReady(page);
  await page.getByLabel(C.drop).setInputFiles({
    name: "may-doan.csv",
    mimeType: "text/csv",
    buffer: Buffer.from(FILE, "utf8"),
  });
  await expect(page.locator('[data-tep="da-doc"]')).toBeVisible({ timeout: 10_000 });
  await page.getByRole("button", { name: new RegExp(`^${C.next}`) }).click();
  const step = page.locator('[data-slot="ghep-cot-chuan"]');
  await expect(step).toBeVisible({ timeout: 10_000 });
  return step;
}

async function seriousAxe(page: Page): Promise<string[]> {
  await page.waitForFunction(() =>
    document
      .getAnimations()
      .every((a) => a.playState !== "running" || a.effect?.getTiming().iterations === Infinity),
  );
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .exclude("nextjs-portal")
    .analyze();
  return violations
    .filter((v) => v.impact === "serious" || v.impact === "critical")
    .map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
}

/** The top of every row of the step and of every cell in it, rounded to the pixel. */
const places = (step: Locator) =>
  step
    .locator('[role="row"], [role="row"] > [role="cell"]')
    .evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().top)));

const asks = async (step: Locator) =>
  Number(/\d+/.exec((await step.locator('[data-slot="con-cau"]').textContent()) ?? "")?.[0] ?? 0);

test.describe.configure({ mode: "serial" });

test.beforeEach(() => {
  if (process.env["NAP_TEP_AI_ANH"] && !THROUGH_SERVER)
    throw new Error("E7: a grading run needs NAP_TEP_AI_GIA, so that the server gives the guess");
  const width = test.info().project.name;
  test.skip(
    !["1024", "1440"].includes(width),
    "the screen is for a computer (below 768 it says so)",
  );
});

test(`may doan${WAY}: the guess line on a tie row and a custom row, light and dark, the guessed press lowers the count`, async ({
  page,
}) => {
  const width = test.info().project.name;
  // Each width takes its own picture scheme: 1440 light, 1024 dark (the scope gate's pair); axe runs on both at both.
  const scheme = width === "1440" ? "light" : "dark";
  // The guess is held at the door until the step is drawn and measured, so it comes in late, as a slow answer would.
  let release!: () => void;
  const held = new Promise<void>((r) => (release = r));
  await page.route("**/api/v1/imports/suggest", async (route) => {
    await held;
    if (THROUGH_SERVER) return route.continue();
    await route.fulfill({ json: { suggestions: doorReply() } });
  });
  const step = await columnStep(page);
  const marks = step.locator('[data-source="may-doan"]');
  const tie = step.locator('[data-col="1"]');
  await expect(tie).toBeVisible();
  await expect(marks).toHaveCount(0);
  // Every row down to the tie row, and every cell in them, keeps its place: the guess only adds to the bottom of its
  // row (design §4, «dòng không nhảy chỗ»).
  const tieTop = Math.round((await tie.boundingBox())!.y);
  const drawn = (await places(step)).filter((y) => y <= tieTop + 40);
  const answered = page.waitForResponse("**/api/v1/imports/suggest");
  release();
  await expect(marks.first()).toBeVisible({ timeout: 25_000 });
  if (THROUGH_SERVER) {
    // A reply the browser made up itself has no server address.
    expect(await (await answered).serverAddr(), "E7: no server gave the guess").not.toBeNull();
    console.info(`E7: the server gave the guess at ${width}`);
  }
  expect((await places(step)).slice(0, drawn.length), `rows moved at ${width}`).toEqual(drawn);
  // The tie row: the tier's question stays, the mark names the guessed field and its reason, and the press of the
  // guessed field stands first (Hỏi-3).
  await expect(tie.locator('[data-source="may-doan"]')).toContainText(M.guessTag);
  await expect(tie.locator('[data-source="may-doan"]')).toContainText(AREA);
  await expect(tie.getByRole("button").first()).toHaveText(M.otherIs(AREA));
  // The header-hint row: the guess agrees with the tier's question, so its presses stay «Đúng» and «Không phải», as in
  // the approved design picture (dung-canh).
  const hint = step.locator('[data-col="5"]');
  await expect(hint.locator('[data-source="may-doan"]')).toContainText(LEGAL);
  await expect(hint.getByRole("button")).toHaveText([M.yes, M.notThis]);
  // The custom row: the guess names the field and its kind, with its two presses.
  const fee = marks.filter({ hasText: "Phí quản lý" });
  await expect(fee).toContainText(M.kinds.number);
  await expect(fee.getByRole("button", { name: M.guessYes })).toBeVisible();
  await expect(fee.getByRole("button", { name: M.guessNo })).toBeVisible();
  for (const s of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme: s });
    await expect(marks.first()).toBeVisible();
    expect(await seriousAxe(page), `axe ${width} ${s}`).toEqual([]);
  }
  await page.emulateMedia({ colorScheme: scheme });
  mkdirSync(SHOTS, { recursive: true });
  await chupAnh(page, { path: join(SHOTS, `E7-may-doan-${width}-${scheme}.png`), fullPage: true });
  // The guessed press on the tie row answers its question: «Còn N câu» drops by one and the mark goes.
  const before = await asks(step);
  const marksBefore = await marks.count();
  await tie.getByRole("button", { name: M.otherIs(AREA) }).click();
  await expect.poll(() => asks(step)).toBe(before - 1);
  await expect(marks).toHaveCount(marksBefore - 1);
  // «Đúng» on the custom row: the guess becomes the person's choice and its mark goes too.
  await fee.getByRole("button", { name: M.guessYes }).click();
  await expect(marks).toHaveCount(marksBefore - 2);
  await chupAnh(page, { path: join(SHOTS, `E7-dung-${width}-${scheme}.png`), fullPage: true });
});

test("cua loi: the guess door fails and the step is the one the three tiers draw, with no notice", async ({
  page,
}) => {
  const width = test.info().project.name;
  let asked = 0;
  await page.route("**/api/v1/imports/suggest", async (route) => {
    asked += 1;
    await route.fulfill({ status: 500, contentType: "application/json", body: '{"error":"x"}' });
  });
  const step = await columnStep(page);
  await expect.poll(() => asked).toBe(1);
  await expect(step.locator('[data-source="may-doan"]')).toHaveCount(0);
  // No notice of the failure: Next's route announcer is an empty alert, so only an alert with words counts.
  await expect(page.getByRole("alert").filter({ hasText: /\S/ })).toHaveCount(0);
  // The wizard's own banner is a status outside the step, so it is looked for by its state.
  const banner = page.locator('[data-state^="banner-"]');
  await expect(banner).toHaveCount(0);
  expect(await asks(step)).toBeGreaterThan(0);
  mkdirSync(SHOTS, { recursive: true });
  await chupAnh(page, { path: join(SHOTS, `E7-cua-loi-${width}-light.png`), fullPage: true });
  // Control: a failure of the preview does raise that banner, so the count above can see one.
  await page.route("**/api/v1/imports/preview", (route) =>
    route.fulfill({ status: 500, contentType: "application/json", body: '{"error":"x"}' }),
  );
  await step.getByRole("button", { name: M.yes }).first().click();
  await expect(banner).toHaveCount(1);
});
