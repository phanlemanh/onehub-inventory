// Row DT-1 (ghi-cuoc-goi-hien-ngay, issue 325, _acceptance/ghi-cuoc-goi-hien-ngay/evals.yaml E1, E2, E3), signed in, on
// the lane's Postgres, at the four widths: the list agent keeping a unit moves it «Đang bán» from its record and, in the
// same opening, without a reload, sees «Ghi cuộc gọi» at the record's foot and saves «Giữ giá» with the version the
// server answered; at 1440 «Không nghe máy» then adds one call row. Two ways in: a unit already in the company (sample
// unit 1604, ready and not on offer) and a
// unit just made with «Thêm căn» (made ready by taking back a withdrawn listing's details). At 360 and 1440 another
// list agent who does not keep the unit opens it and sees no call button. Each cell is a soft check with its own
// pinned sentence and one annotation «o <cell> xanh|do», which the two-way measure (rang/hai-chieu.mjs) counts.
// Test data only: «[Tên]», «@example.test».
import { expect, test, type Browser, type Page, type TestInfo } from "@playwright/test";

import { CALL_COPY } from "../../src/modules/listings/ui/record-parts/call-copy";

import { UNIT_1604 } from "./anh-can-the-gioi";
import { signInWithCode } from "./dang-nhap-vai";
import { chooseSole, openDraft, panel, recordPanel, saveButton } from "./them-can-ban-nhap";
import {
  closedListing,
  closeOwner,
  freeUnits,
  listingIds,
  makeWorld,
  newListings,
  openInventory,
  rows,
  signedIn,
  type ClosedValues,
  type World,
} from "./them-can-san";

test.afterAll(closeOwner);

type Case = "can-co-san" | "can-moi";

/** The pinned sentences of evals.yaml; a red cell prints exactly one of them. */
export const PINNED = {
  shown: "ghi-cuoc-goi-hien-ngay: nút Ghi cuộc gọi chưa hiện sau khi đưa lên Đang bán",
  version: (sent: unknown, server: number) =>
    `ghi-cuoc-goi-hien-ngay: lần ghi mang phiên bản cũ ${String(sent)}, máy chủ đang ở ${server}`,
  label: "ghi-cuoc-goi-hien-ngay: nhãn chưa đổi thành Đang bán",
  notKeeper: "ghi-cuoc-goi-hien-ngay: người không giữ căn thấy nút gọi",
  noAnswer: "ghi-cuoc-goi-hien-ngay: «Không nghe máy» ở 1440 không thêm đúng một dòng cuộc gọi",
} as const;

/** The withdrawn listing whose details «Lấy lại thông tin» carries into the new one, so it is ready at once. */
const WITHDRAWN: ClosedValues = {
  status: "Withdrawn",
  at: "2026-11-15T09:00:00Z",
  price: 3_500_000_000,
  legal: "HĐMB",
  furnished: "Unfurnished",
  financing: "Không vay",
  occupant: "Owner",
  custom: {},
  area: 99.5,
};

const ON_OFFER = "Đang bán";
const NOT_KEEPER_WIDTHS = ["360", "1440"];

const visible = (page: Page, slot: string) =>
  page.locator(`[data-slot="${slot}"]`).filter({ visible: true }).first();
const callButton = (page: Page) => visible(page, "record-call-open");
const readyButton = (page: Page) => panel(page).locator('[data-slot="record-ready"]');

const listingRow = async (id: string) =>
  (
    await rows<{ status: string; version: number }>(
      "select standard_status as status, version from listings where id = $1",
      [id],
    )
  )[0]!;
const callCount = async (id: string) =>
  Number(
    (
      await rows<{ n: string }>(
        "select count(*)::text as n from owner_calls where listing_id = $1",
        [id],
      )
    )[0]!.n,
  );

/** A second list agent of the world's company, who keeps nothing. */
async function anotherAgent(w: World): Promise<string> {
  const email = `dt1-q-${w.stamp}@example.test`;
  const id = (
    await rows<{ id: string }>(
      "insert into identity.users (email, name) values ($1, '[Tên] Q') returning id",
      [email],
    )
  )[0]!.id;
  await rows(
    "insert into company_members (company_id, user_id, name, roles) values ($1, $2, '[Tên] Q', '{ListAgent}')",
    [w.companyId, id],
  );
  return email;
}

/** Records one cell: a soft check under its pinned sentence, and the annotation the two-way measure reads. */
function cell(info: TestInfo, name: string, problem: string | null): void {
  info.annotations.push({ type: "o", description: `${name} ${problem ? "do" : "xanh"}` });
  expect.soft(problem, name).toBeNull();
}

/** Opens the record the case starts from and returns the listing's id, still not on offer. */
async function openNotOnOffer(page: Page, w: World, c: Case, upi: string | null): Promise<string> {
  if (c === "can-co-san") {
    const id = w.idOf(UNIT_1604);
    await openInventory(page, `?record=${id}`);
    await expect(recordPanel(page, id)).toBeVisible();
    return id;
  }
  await openInventory(page);
  const before = await listingIds(w);
  await openDraft(page);
  const code = (
    await rows<{ code: string }>(
      `select split_part(a.value, '/', 2) as code from catalog_units u
       join catalog_aliases a on a.object_key = u.unit_key and a.kind = 'ma_goc' where u.upi = $1`,
      [upi],
    )
  )[0]!.code;
  await chooseSole(page, code);
  await saveButton(page).click();
  await expect(recordPanel(page)).toBeVisible();
  const added = await newListings(w, before);
  expect(added, "one listing added").toHaveLength(1);
  await expect(recordPanel(page, added[0]!)).toBeVisible();
  return added[0]!;
}

/**
 * An outcome from the record's foot, by its key: the call mode (the key, then Ctrl+Enter) where the work area has room,
 * the call result panel (the key, then «Lưu») where it has not. «Không nghe máy» (K) is measured only in the call mode,
 * as row DT-1 measured it; since row DT-2 the record's panel saves it as one call too. Returns the version each write
 * to the listing carried and
 * the answers' statuses.
 */
async function callWith(
  page: Page,
  id: string,
  key: "g" | "k",
): Promise<{ sent: unknown[]; statuses: number[] }> {
  const sent: unknown[] = [];
  const statuses: number[] = [];
  const isWrite = (r: { method(): string; url(): string }) =>
    r.method() === "PATCH" && r.url().includes(`/api/v1/listings/${id}`);
  const onRequest = (r: { method(): string; url(): string; postData(): string | null }) => {
    if (isWrite(r))
      sent.push((JSON.parse(r.postData() ?? "null") as { version?: unknown } | null)?.version);
  };
  const onResponse = (r: { status(): number; request(): { method(): string; url(): string } }) => {
    if (isWrite(r.request())) statuses.push(r.status());
  };
  page.on("request", onRequest);
  page.on("response", onResponse);
  try {
    await callButton(page).click();
    const mode = page.locator('[data-record-mode="call"]');
    const sheet = page
      .getByRole("dialog")
      .filter({ has: page.locator('[data-slot="call-result"]') });
    await expect(mode.or(sheet).first()).toBeVisible();
    const inMode = await mode.isVisible();
    if (inMode) await expect(page.locator('[data-slot="call-result"]').first()).toBeFocused();
    await page.keyboard.press(key);
    if (inMode) await page.keyboard.press("Control+Enter");
    else await sheet.getByRole("button", { name: CALL_COPY.save, exact: true }).click();
    // The server answered, then either the call closed or it stays open saying why: the panel's problem line, or the
    // call mode's failure notice (a refused version shows there at 1440).
    await expect.poll(() => statuses.length).toBeGreaterThan(0);
    const problem = page
      .locator('[data-slot="call-problem"], [data-slot="call-failed"]')
      .filter({ visible: true });
    await expect
      .poll(
        async () =>
          (await mode.count()) + (await sheet.count()) === 0 || (await problem.count()) > 0,
      )
      .toBe(true);
  } finally {
    page.off("request", onRequest);
    page.off("response", onResponse);
  }
  return { sent, statuses };
}

/** The other list agent opens the same record in a browser of their own: what they see at its foot. */
async function seenByNotKeeper(browser: Browser, info: TestInfo, email: string, id: string) {
  const viewport = info.project.use.viewport ?? { width: 1440, height: 900 };
  const context = await browser.newContext({ viewport });
  try {
    const page = await context.newPage();
    await signInWithCode(page, email);
    await openInventory(page, `?record=${id}`);
    await expect(recordPanel(page, id)).toBeVisible();
    await expect(panel(page).locator('[data-slot="record-status"]').first()).toHaveText(ON_OFFER);
    return await page.locator('[data-slot="record-call-open"]').count();
  } finally {
    await context.close();
  }
}

for (const c of ["can-co-san", "can-moi"] as const) {
  test(`ghi-cuoc-goi-hien-ngay ${c}`, async ({ browser }, info) => {
    const w = await makeWorld(info, `dt1-${c}`, ["ListAgent"]);
    let upi: string | null = null;
    if (c === "can-moi") {
      const [u] = await freeUnits(w, 1);
      upi = u!.upi;
      await closedListing(w, { upi }, WITHDRAWN);
    }
    const q = await anotherAgent(w);
    const { context, page } = await signedIn(browser, info, w, "ListAgent");

    const id = await openNotOnOffer(page, w, c, upi);
    expect((await listingRow(id)).status, "the case starts not on offer").not.toBe("Active");
    await expect(readyButton(page), "the listing is ready, the move button shows").toBeVisible();
    // Row DT-2 (AC-1): the keeper has the call button in every status of the listing, before the move too.
    await expect(callButton(page), "the keeper's call button before the move").toBeVisible();
    await readyButton(page).click();
    await expect.poll(async () => (await listingRow(id)).status).toBe("Active");
    const server = (await listingRow(id)).version;

    // nut-hien: the button at the foot, in the same opening, no reload.
    const shown = await callButton(page)
      .waitFor({ state: "visible", timeout: 10_000 })
      .then(() => true)
      .catch(() => false);
    cell(info, `nut-hien:${c}`, shown ? null : PINNED.shown);

    if (c === "can-moi") {
      const status = (
        await panel(page).locator('[data-slot="record-status"]').first().textContent()
      )?.trim();
      cell(
        info,
        "nhan-va-nut:can-moi",
        status !== ON_OFFER ? PINNED.label : shown ? null : PINNED.shown,
      );
    }

    // phien-ban: one write, with the version the server answered, taken by the server (one version on, no conflict).
    let versionProblem: string | null = PINNED.shown;
    if (shown) {
      const calls = await callCount(id);
      const { sent, statuses } = await callWith(page, id, "g");
      const after = (await listingRow(id)).version;
      info.annotations.push({
        type: "goi",
        description: `sent=${JSON.stringify(sent)} status=${statuses.join(",")} server=${server}→${after} calls ${calls}→${await callCount(id)}`,
      });
      versionProblem =
        sent.length === 1 && sent[0] === server && statuses[0] === 200 && after === server + 1
          ? null
          : PINNED.version(sent.join(","), server);
    }
    cell(info, `phien-ban:${c}`, versionProblem);

    // khong-nghe-may (1440, the call mode): «Không nghe máy» adds exactly one call row, with the version the listing has.
    if (info.project.name === "1440") {
      let noAnswerProblem: string | null = PINNED.noAnswer;
      if (!versionProblem) {
        const now = (await listingRow(id)).version;
        const calls = await callCount(id);
        const { sent, statuses } = await callWith(page, id, "k");
        noAnswerProblem =
          sent.length === 1 &&
          sent[0] === now &&
          statuses[0] === 200 &&
          (await callCount(id)) === calls + 1
            ? null
            : PINNED.noAnswer;
      }
      cell(info, `khong-nghe-may:${c}`, noAnswerProblem);
    }
    await context.close();

    // khong-giu: another list agent sees the unit on offer and no call button (P saw it above: the positive control).
    if (NOT_KEEPER_WIDTHS.includes(info.project.name)) {
      const buttons = await seenByNotKeeper(browser, info, q, id);
      cell(info, `khong-giu:${c}`, buttons === 0 ? null : PINNED.notKeeper);
    }
  });
}
