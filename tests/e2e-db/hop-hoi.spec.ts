// Row hop-hoi-mot-cach-tra-loi in a real browser on Postgres, one group per eval (rang/chay.sh): `that` (E2), `dang-go`
// (E5), `ban-ghi-doi` (E6), `bo-nho` (E7), `cu-hai` (E8), `cho-dung` (E19) and `anh`, the pictures of E17. At 360 and 1440,
// on a page slowed six times. The same rules over every box are in tests/hop-hoi/.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { expect, test, type Locator, type Page } from "@playwright/test";

import { DB_URL } from "../../playwright.db.config";
import { GRID_COPY } from "../../src/components/candidate/grid-copy";
import { FRAME_COPY } from "../../src/components/templates/frame-copy";
import { label } from "../../src/modules/company-config";
import { layerPartHref, LINK_COPY } from "../../src/modules/company-config/ui/copy";
import { CONTACTS_COPY as C } from "../../src/modules/contacts/ui/contacts-copy";
import { openListingRefusal } from "../../src/modules/listings/messages";
import { DRAFT_COPY } from "../../src/modules/listings/ui/record-parts/draft-copy";
import { KEEPER_COPY } from "../../src/modules/listings/ui/record-parts/keeper-copy";
import { dungYen, pressAnswer, readFirst } from "../e2e/dung-yen";
import { pacedFinger, pacedMouse } from "../e2e/hai-cu";
import { chupAnh } from "../e2e/sua-trang";
import { openAccountMenu, signInWithCode } from "./dang-nhap-vai";
import {
  banner,
  CONTACTS,
  FIRST,
  go,
  type Hand,
  held,
  holds,
  hopHoiWorld,
  LOCKED,
  plain,
  press,
  SECOND,
  slowed,
  standing,
  wayBack,
  type World,
} from "./hop-hoi-san";
import { closeOwner, freeUnits } from "./them-can-san";

const HANDS: readonly Hand[] = ["chuột", "ngón tay"];
const SHOTS = ".acceptance-runs/hop-hoi-mot-cach-tra-loi/anh";

// One page for all, in the order they stand; a red one starts the next in a new company, so one fault hides no other.
test.describe.configure({ mode: "default" });

let w: World;
let page: Page;
const HERE = (project: string) => ["360", "1440"].includes(project);
test.beforeAll(async ({ browser }, info) => {
  if (!HERE(info.project.name)) return;
  test.setTimeout(240_000);
  w = await hopHoiWorld(info, DB_URL);
  const context = await browser.newContext({
    hasTouch: true,
    viewport: info.project.use.viewport!,
    baseURL: info.project.use.baseURL!,
  });
  page = await context.newPage();
  await signInWithCode(page, w.email);
  await slowed(page);
  page.setDefaultTimeout(30_000);
});
test.beforeEach(({ browserName: _ }, info) => {
  test.skip(!HERE(info.project.name), "360 and 1440");
  test.setTimeout(420_000);
});
test.afterEach(async ({ browserName: _ }, info) => {
  await page?.unrouteAll({ behavior: "ignoreErrors" });
  await page?.context().setOffline(false);
  // The page is one for all cases: a width a case asked for is not the next one's.
  await page?.setViewportSize(info.project.use.viewport!);
});
test.afterAll(async () => {
  await page?.context().close();
  await w?.db.end();
  await closeOwner();
});

// ---- The boxes ---------------------------------------------------------------------------------------------------------

interface At {
  name: string;
  path: () => string;
  box: () => Locator;
  open: (hand: Hand) => Promise<void>;
  fill: (hand: Hand) => Promise<void>;
  write: readonly [method: string, url: RegExp];
  /** How many rows the server holds of what was typed. */
  saved: () => Promise<number>;
  /** Puts the server back as it was. */
  undo: () => Promise<unknown>;
}
const slot = (name: string) => page.locator(`[data-slot="${name}"]:visible`);
const choose = async (hand: Hand, from: Locator, option: string | RegExp) => {
  await press(hand, from);
  const el = page.getByRole("option", { name: option }).first();
  await el.waitFor();
  await dungYen(page);
  // The list takes no press in its first moment open.
  await page.waitForTimeout(400);
  await press(hand, el);
};
const more = async (hand: Hand, row: string, item: string) => {
  await press(
    hand,
    page.getByRole("button", { name: GRID_COPY.rowActions.more(row), exact: true }).first(),
  );
  await press(hand, page.getByRole("menuitem", { name: item, exact: true }));
};
const ofRecord = async (hand: Hand, item: string) => {
  await press(hand, slot("record-more").getByRole("button").first());
  await press(hand, page.getByRole("menuitem", { name: item, exact: true }));
};
const recordPath = () => `/inventory?record=${w.listing}`;
const roles = (ids: string) =>
  `company_members where company_id = $1 and user_id = $2 and roles = '${ids}'`;

const LABEL: At = {
  name: "Nhãn riêng",
  path: () => layerPartHref("labels"),
  box: () => slot("label-dialog"),
  open: (hand) => press(hand, page.getByRole("button", { name: label("AddCompanyLabel") }).first()),
  fill: async (hand) => {
    await choose(hand, LABEL.box().getByRole("combobox"), label("Building"));
    await LABEL.box().getByRole("textbox").fill("Khối một");
  },
  write: ["POST", /\/api\/v1\/company-layer\/labels$/],
  saved: () => w.count("company_labels where company_id = $1 and label = 'Khối một'", [w.company]),
  undo: () => w.db.query("delete from company_labels where company_id = $1", [w.company]),
};
const FIELD: At = {
  name: "Trường riêng",
  path: () => layerPartHref("fields"),
  box: () => slot("field-dialog"),
  open: (hand) => press(hand, page.getByRole("button", { name: label("AddCustomField") }).first()),
  fill: async (hand) => {
    await FIELD.box().getByLabel("Tên trường").fill("Hướng nhìn");
    await choose(hand, FIELD.box().getByLabel("Kiểu", { exact: true }), "Chọn một");
    await FIELD.box()
      .getByLabel(/^Lựa chọn/)
      .fill("Hồ\nPhố");
  },
  write: ["POST", /\/api\/v1\/company-layer\/fields$/],
  saved: () => w.count("company_fields where company_id = $1 and name = 'Hướng nhìn'", [w.company]),
  undo: () => w.db.query("delete from company_fields where company_id = $1", [w.company]),
};
const ROLES: At = {
  name: "Đổi vai",
  path: () => "/settings/members",
  box: () => slot("roles-dialog"),
  open: (hand) => more(hand, FIRST, label("ChangeRoles")),
  fill: (hand) =>
    press(hand, ROLES.box().getByRole("checkbox", { name: label("BuyerAgent"), exact: true })),
  write: ["PUT", /\/api\/v1\/members\/[^/]+\/roles$/],
  saved: () => w.count(roles("{ListAgent,BuyerAgent}"), [w.company, w.first]),
  undo: () =>
    w.db.query(
      "update company_members set roles = '{ListAgent}' where company_id = $1 and user_id = $2",
      [w.company, w.first],
    ),
};
const KEEPER: At = {
  name: "Đổi người giữ căn",
  path: recordPath,
  box: () => slot("keeper-change"),
  open: async (hand) => {
    await ofRecord(hand, KEEPER_COPY.changeItem());
    await KEEPER.box().locator("#keeper-change-agent").waitFor();
  },
  fill: (hand) => choose(hand, KEEPER.box().locator("#keeper-change-agent"), FIRST),
  write: ["PATCH", /\/api\/v1\/listings\/[^/]+\/list-agent$/],
  saved: () => w.count("listings where id = $1 and list_agent_user_id = $2", [w.listing, w.first]),
  undo: () => keptBy(w.me, "[Tên] Người bấm"),
};
const keptBy = (id: string, name: string) =>
  w.db.query(
    "update listings set list_agent_user_id = $2, list_agent_full_name = $3 where id = $1",
    [w.listing, id, name],
  );
const [KEEP, DUPLICATE] = [CONTACTS[2]!, CONTACTS[3]!];
const MERGE: At = {
  name: "Gộp liên hệ",
  path: () => "/contacts",
  box: () => slot("contact-merge"),
  open: (hand) => more(hand, KEEP, label("MergeContactWith")),
  fill: async (hand) => {
    await MERGE.box().getByPlaceholder(C.merge.search).fill(DUPLICATE);
    await press(hand, MERGE.box().getByRole("option", { name: DUPLICATE }));
    await slot("contact-merge-preview").waitFor();
  },
  write: ["POST", /\/api\/v1\/contacts\/[^/]+\/merge$/],
  saved: () =>
    w.count(
      `contacts m join contacts k on k.id = m.merged_into
        where m.company_id = $1 and m.full_name = $2 and k.full_name = $3`,
      [w.company, DUPLICATE, KEEP],
    ),
  // A merged contact never changes again in the product: the test puts it back past that rule.
  undo: () =>
    w.pastRules(
      "update contacts set merged_into = null, removed_at = null, removed_by = null where company_id = $1 and full_name = $2",
      [w.company, DUPLICATE],
    ),
};

const submit = (at: At) => at.box().locator('[type="submit"]');
const leave = async (at: At, hand: Hand = "chuột") => {
  await press(hand, at.box().getByRole("button", { name: FRAME_COPY.confirm.cancel, exact: true }));
  await expect(at.box()).toHaveCount(0);
};
/** Fills the box in, saves, and leaves while the save is held. */
async function left(at: At, hand: Hand = "chuột") {
  await at.open(hand);
  await at.fill(hand);
  const typed = await holds(at.box());
  const line = await held(page, ...at.write);
  await press(hand, submit(at));
  await line.sent();
  await leave(at, hand);
  return { typed, line };
}
/** The same, and the server refused. */
async function lost(at: At, hand: Hand = "chuột") {
  const { typed, line } = await left(at, hand);
  line.refuse();
  await expect(wayBack(page), `words lost after a refused save: ${at.name}`).toHaveCount(1);
  await line.over();
  return typed;
}
/** What part of it the reader sees now, 0 to 1. The page is not scrolled to it: a press of the test would do that. */
const inSight = (el: Locator) =>
  el.evaluate((of) => {
    const r = of.getBoundingClientRect();
    let seen = 0;
    for (const x of [0.1, 0.5, 0.9])
      for (const y of [0.1, 0.5, 0.9]) {
        const at = document.elementFromPoint(r.x + x * r.width, r.y + y * r.height);
        if (at && of.contains(at)) seen += 1;
      }
    return seen / 9;
  });
const toFoot = () => page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
const question = () => page.locator('[data-slot="record-leave"], [data-slot="discard-changes"]');
const anyBox = () =>
  page.locator('[role="dialog"]:visible:not([aria-modal="false"], [data-slot="record-panel"])');

// ---- E2 ------------------------------------------------------------------------------------------------------------------

test.describe("that: the words come back and are saved once", () => {
  for (const [i, name] of [
    "Nhãn riêng",
    "Trường riêng",
    "Đổi vai",
    "Đổi người giữ căn",
    "Gộp liên hệ",
  ].entries())
    for (const hand of HANDS)
      test(`that: ${name} × ${hand}`, async () => {
        const at = [LABEL, FIELD, ROLES, KEEPER, MERGE][i]!;
        await at.undo();
        await go(page, at.path());
        const typed = await lost(at, hand);
        expect(await at.saved(), "saved though the server refused").toBe(0);
        await toFoot();
        await dungYen(page);
        expect(await inSight(wayBack(page)), "the way back is out of sight").toBe(1);
        await press(hand, wayBack(page));
        await at.box().waitFor();
        await dungYen(page);
        expect(
          await at.box().evaluate((box) => box.contains(document.activeElement)),
          "the focus went behind the box",
        ).toBe(true);
        expect(await holds(at.box()), `words lost after a refused save: ${at.name}`).toEqual(typed);
        await expect(wayBack(page), "the notice pressed is still there").toHaveCount(0);
        await press(hand, submit(at));
        await expect(at.box()).toHaveCount(0);
        await expect.poll(at.saved, { message: `one row of ${at.name}` }).toBe(1);
        await at.undo();
      });

  test("that: the network goes and comes back, the way back of «Đổi vai» stays", async () => {
    await ROLES.undo();
    await go(page, ROLES.path());
    const { typed, line } = await left(ROLES);
    await page.context().setOffline(true);
    line.cut();
    await expect(banner(page)).toContainText(FRAME_COPY.offline.title);
    await expect(banner(page).getByRole("button", { name: FRAME_COPY.reopen })).toHaveCount(0);
    await expect(standing(page)).toHaveCount(1);
    await line.over();
    await page.context().setOffline(false);
    await expect(banner(page)).toHaveCount(0);
    await expect(wayBack(page), "the way back left with the network notice").toHaveCount(1);
    await press("chuột", wayBack(page));
    await ROLES.box().waitFor();
    expect(await holds(ROLES.box())).toEqual(typed);
  });
});

// ---- E5 ------------------------------------------------------------------------------------------------------------------

test.describe("dang-go: words typed elsewhere meanwhile", () => {
  const PLACES = {
    "hồ sơ căn đang sửa": { at: () => KEEPER, open: async () => {} },
    "ngăn liên hệ": {
      at: () => MERGE,
      open: async (hand: Hand) => {
        await press(
          hand,
          page.getByText(CONTACTS[0]!, { exact: true }).locator("visible=true").first(),
        );
        await slot("record-edit").waitFor();
      },
    },
  };
  for (const [place, { at, open }] of Object.entries(PLACES))
    for (const hand of HANDS)
      test(`dang-go: ${place} × ${hand}`, async () => {
        await at().undo();
        await go(page, at().path());
        const { typed, line } = await left(at(), hand);
        await open(hand);
        await press(hand, slot("record-edit"));
        const field = slot("record-panel").getByRole("textbox").first();
        await field.fill("chữ đang gõ dở");
        line.refuse();
        await expect(wayBack(page)).toHaveCount(1);
        await line.over();
        await page.waitForTimeout(1_000);
        expect(await anyBox().count(), "a box came back by itself").toBe(0);
        await press(hand, wayBack(page));
        await expect(question(), "typed words dropped by the way back").toBeVisible();
        await pressAnswer(page.getByRole("button", { name: FRAME_COPY.discard.stay, exact: true }));
        await expect(field).toHaveValue("chữ đang gõ dở");
        await expect(wayBack(page), "the way back is gone after staying").toHaveCount(1);
        await press(hand, wayBack(page));
        await pressAnswer(
          page.getByRole("button", { name: FRAME_COPY.discard.discard, exact: true }),
        );
        await at().box().waitFor();
        await dungYen(page);
        expect(await holds(at().box())).toEqual(typed);
      });

  // On a phone the record covers the page, and a press beside a dialog closes it: a notice is not beside it.
  for (const hand of HANDS)
    test(`dang-go: putting a notice away leaves the open record as it was × ${hand}`, async () => {
      await KEEPER.undo();
      await go(page, KEEPER.path());
      const away = () => standing(page).getByRole("button", { name: FRAME_COPY.closeNotice });
      const record = slot("record-panel");
      for (const typing of [false, true]) {
        await lost(KEEPER, hand);
        const field = record.getByRole("textbox").first();
        if (typing) {
          await press(hand, slot("record-edit"));
          await field.fill("chữ đang gõ dở");
        }
        await press(hand, away());
        await expect(standing(page), "no way to dismiss").toHaveCount(0);
        await page.waitForTimeout(500);
        await expect(record, "putting a notice away closed the record").toBeVisible();
        await expect(question(), "putting a notice away asked about the record").toHaveCount(0);
        if (typing) await expect(field).toHaveValue("chữ đang gõ dở");
      }
    });

  for (const hand of HANDS)
    test(`dang-go: the banner of «Đổi vai» while another box is open × ${hand}`, async () => {
      await ROLES.undo();
      await go(page, ROLES.path());
      const typed = await lost(ROLES, hand);
      await expect(banner(page), "no way back in the banner").toContainText(FRAME_COPY.reopen);
      await press(hand, page.getByRole("button", { name: label("Invite"), exact: true }).first());
      const invite = slot("invite-dialog");
      await invite.waitFor();
      await dungYen(page);
      const spot = (await wayBack(page).boundingBox())!;
      const [x, y] = [spot.x + spot.width / 2, spot.y + spot.height / 2];
      await (hand === "chuột" ? page.mouse.click(x, y) : page.touchscreen.tap(x, y));
      // A press outside of a box with nothing typed closes it, and is not a press of what lies under it.
      await expect(invite).toHaveCount(0);
      await expect(ROLES.box(), "the press went through the open box").toHaveCount(0);
      // At once at the same place it would be the second of a double press, which nothing takes (second-press.ts).
      await readFirst(page);
      await press(hand, wayBack(page));
      await ROLES.box().waitFor();
      expect(await holds(ROLES.box())).toEqual(typed);
    });
});

// ---- E6 ------------------------------------------------------------------------------------------------------------------

test.describe("ban-ghi-doi: someone else saved meanwhile", () => {
  const options = (list: string[]) =>
    w.db.query(
      "update company_fields set options = $2 where company_id = $1 and code = 'huong_nhin'",
      [w.company, JSON.stringify(list)],
    );

  test("ban-ghi-doi: the choices of a field", async () => {
    await FIELD.undo();
    await w.db.query(
      `insert into company_fields (company_id, code, name, kind, options, position)
       values ($1, 'huong_nhin', 'Hướng nhìn', 'single_select', '["Hồ"]', 0)`,
      [w.company],
    );
    await go(page, FIELD.path());
    const edit: At = {
      ...FIELD,
      open: (hand) => more(hand, "Hướng nhìn", label("Edit")),
      fill: () =>
        FIELD.box()
          .getByLabel(/^Lựa chọn/)
          .fill("Hồ\nPhố"),
      write: ["PATCH", /\/api\/v1\/company-layer\/fields\/[^/]+$/],
    };
    await lost(edit);
    await options(["Hồ", "Biển"]);
    await press("chuột", wayBack(page));
    await edit.box().waitFor();
    await press("chuột", submit(edit));
    await expect(slot("conflict-note"), "overwrote another person").toBeVisible();
    expect(
      (
        await w.one<{ options: string[] }>(
          "select options from company_fields where company_id = $1 and code = 'huong_nhin'",
          [w.company],
        )
      ).options,
      "overwrote another person",
    ).toEqual(["Hồ", "Biển"]);
    await FIELD.undo();
  });

  test("ban-ghi-doi: who keeps the unit", async () => {
    await KEEPER.undo();
    await go(page, KEEPER.path());
    await lost(KEEPER);
    await keptBy(w.second, SECOND);
    await press("chuột", wayBack(page));
    await KEEPER.box().waitFor();
    await press("chuột", submit(KEEPER));
    await expect(KEEPER.box()).toContainText(SECOND);
    expect(
      await w.count("listings where id = $1 and list_agent_user_id = $2", [w.listing, w.second]),
      "overwrote another person",
    ).toBe(1);
    await KEEPER.undo();
  });

  test("ban-ghi-doi: the unit it moves to was taken", async () => {
    // The kept unit keeps its place; the unit to move to is one of the catalog the company has never listed.
    const [found] = await freeUnits({ companyId: w.company } as Parameters<typeof freeUnits>[0], 1);
    const free = found!;
    const move: At = {
      name: "Gắn sang căn khác",
      path: recordPath,
      box: () => slot("move-to-other-unit"),
      open: (hand) => ofRecord(hand, DRAFT_COPY.moveToOtherUnit(label("Unit"))),
      fill: async () => {
        await page.locator("#move-unit-code").fill(free.code);
        await move.box().locator('[data-slot="draft-place-text"]').waitFor();
      },
      write: ["PATCH", /\/api\/v1\/listings\/[^/]+$/],
      saved: () =>
        w.count("listing_units where listing_id = $1 and upi = $2", [w.listing, free.upi]),
      undo: async () => {},
    };
    await go(page, move.path());
    await lost(move);
    const { id } = await w.one(
      `insert into listings (id, company_id, standard_status, list_price, list_agent_user_id, list_agent_full_name)
       values (gen_random_uuid(), $1, 'Active', 3000000000, $2, $3) returning id`,
      [w.company, w.second, SECOND],
    );
    await w.db.query(
      "insert into listing_units (listing_id, company_id, upi, open) values ($1, $2, $3, true)",
      [id, w.company, free.upi],
    );
    await press("chuột", wayBack(page));
    await move.box().waitFor();
    // The box came back with the sentence of the save that failed: only the answer to this one may be read.
    const answer = page.waitForResponse(
      (r) => r.request().method() === "PATCH" && move.write[1].test(new URL(r.url()).pathname),
    );
    await press("chuột", submit(move));
    const refused = await answer;
    expect(refused.ok(), "overwrote another person").toBe(false);
    const { why } = (await refused.json()) as { why: { unitNumber: string } };
    await expect(move.box(), "the box does not say the unit was taken").toContainText(
      openListingRefusal(why.unitNumber),
    );
    expect(await move.saved(), "overwrote another person").toBe(0);
  });

  test("ban-ghi-doi: the contact that stays after a merge", async () => {
    await MERGE.undo();
    await go(page, MERGE.path());
    await lost(MERGE);
    const kept = "contacts where company_id = $1 and full_name = $2";
    await w.pastRules(
      `update contacts set notes = 'ghi chú của người khác', version = version + 1, updated_by = $3, updated_at = now()
        where company_id = $1 and full_name = $2`,
      [w.company, KEEP, w.second],
    );
    await press("chuột", wayBack(page));
    await MERGE.box().waitFor();
    await press("chuột", submit(MERGE));
    await expect(MERGE.box(), "the box does not say who saved").toContainText(
      C.conflict.why(SECOND),
    );
    expect(await MERGE.saved(), "overwrote another person").toBe(0);
    expect(
      await w.count(`${kept} and notes = 'ghi chú của người khác'`, [w.company, KEEP]),
      "overwrote another person",
    ).toBe(1);
    await MERGE.undo();
  });

  const GONE: Record<
    string,
    { at: () => At; gone: () => Promise<unknown>; back: () => Promise<unknown> }
  > = {
    "một nhãn bị gỡ": {
      at: () => ({
        ...LABEL,
        open: (hand) => more(hand, label("Building"), label("Edit")),
        fill: () => LABEL.box().getByRole("textbox").fill("Khối một"),
        write: ["PATCH", /\/api\/v1\/company-layer\/labels\/[^/]+$/],
      }),
      gone: () =>
        w.db.query("update company_labels set retired_at = now() where company_id = $1", [
          w.company,
        ]),
      back: LABEL.undo,
    },
    "liên hệ sắp gộp bị gỡ": {
      at: () => MERGE,
      gone: () =>
        w.pastRules(
          "update contacts set removed_at = now(), removed_by = $3 where company_id = $1 and full_name = $2",
          [w.company, DUPLICATE, w.me],
        ),
      back: () => MERGE.undo(),
    },
  };
  for (const [name, { at, gone, back }] of Object.entries(GONE))
    test(`ban-ghi-doi: ${name}`, async () => {
      await back();
      if (at().name === LABEL.name)
        await w.db.query(
          "insert into company_labels (company_id, concept, label) values ($1, 'Building', 'Block')",
          [w.company],
        );
      await go(page, at().path());
      await lost(at());
      await gone();
      await press("chuột", wayBack(page));
      await expect(page.getByText(/không còn/).first()).toBeVisible();
      await page.waitForTimeout(500);
      expect(await anyBox().count(), "an empty box for a record that is gone").toBe(0);
      await expect(wayBack(page)).toHaveCount(0);
      await back();
    });
});

// ---- E7 ------------------------------------------------------------------------------------------------------------------

test.describe("bo-nho: the words are on the page and nowhere else", () => {
  const MARK = "dauvetchudago";
  /** Every place of the browser that outlives the page and holds the mark. */
  const kept = () =>
    page.evaluate(async (mark) => {
      const found: string[] = [];
      const look = (name: string, text: string) => void (text.includes(mark) && found.push(name));
      look("localStorage", JSON.stringify({ ...localStorage }));
      look("sessionStorage", JSON.stringify({ ...sessionStorage }));
      look("cookie", document.cookie);
      look("address", decodeURIComponent(location.href) + JSON.stringify(history.state));
      for (const { name } of await indexedDB.databases()) {
        const db = await new Promise<IDBDatabase>((done, no) => {
          const asked = indexedDB.open(name!);
          asked.onsuccess = () => done(asked.result);
          asked.onerror = () => no(new Error(`indexedDB ${name}`));
        });
        for (const store of db.objectStoreNames) {
          const all = await new Promise<unknown[]>((done) => {
            const asked = db.transaction(store).objectStore(store).getAll();
            asked.onsuccess = () => done(asked.result);
          });
          look("indexedDB", JSON.stringify(all));
        }
        db.close();
      }
      for (const name of await caches.keys())
        for (const request of await (await caches.open(name)).keys())
          look("caches", (await (await (await caches.open(name)).match(request))!.text()) ?? "");
      return [...new Set(found)].sort();
    }, MARK);
  const at = (): At => ({
    ...LABEL,
    fill: async (hand) => {
      await choose(hand, LABEL.box().getByRole("combobox"), label("Building"));
      await LABEL.box().getByRole("textbox").fill(MARK);
    },
  });

  test("bo-nho: the control: a mark written in every place is seen in every place", async () => {
    await go(page, LABEL.path());
    await page.evaluate(async (mark) => {
      localStorage.setItem("thu", mark);
      sessionStorage.setItem("thu", mark);
      document.cookie = `thu=${mark}; path=/`;
      history.replaceState(history.state, "", `?thu=${mark}`);
      await (await caches.open("thu")).put("/thu", new Response(mark));
      await new Promise<void>((done) => {
        const asked = indexedDB.open("thu", 1);
        asked.onupgradeneeded = () => asked.result.createObjectStore("thu");
        asked.onsuccess = () => {
          const put = asked.result.transaction("thu", "readwrite");
          put.objectStore("thu").put(mark, "thu");
          put.oncomplete = () => (asked.result.close(), done());
        };
      });
    }, MARK);
    expect(await kept()).toEqual(
      ["address", "caches", "cookie", "indexedDB", "localStorage", "sessionStorage"].sort(),
    );
    await page.evaluate(async () => {
      localStorage.removeItem("thu");
      sessionStorage.removeItem("thu");
      document.cookie = "thu=; path=/; max-age=0";
      history.replaceState(history.state, "", location.pathname);
      await caches.delete("thu");
      await new Promise((done) => (indexedDB.deleteDatabase("thu").onsuccess = done));
    });
    expect(await kept()).toEqual([]);
  });

  test("bo-nho: words left behind are in no store, and end with the screen", async () => {
    const lostHere = async () => {
      await go(page, LABEL.path());
      await lost(at());
      expect(await kept(), "unsaved words kept on the device").toEqual([]);
    };
    const none = async (after: string) => {
      await page.waitForTimeout(500);
      await expect(wayBack(page), `the way back outlives: ${after}`).toHaveCount(0);
      expect(await page.content(), `the words outlive: ${after}`).not.toContain(MARK);
      expect(await kept(), "unsaved words kept on the device").toEqual([]);
    };
    await lostHere();
    await page
      .locator('a[href="/inventory"]:visible, a[href^="/contacts"]:visible')
      .first()
      .click();
    await page.waitForURL((u) => !u.pathname.startsWith("/settings"));
    await none("another screen");

    await lostHere();
    await page.reload();
    await none("a reload");

    await w.db.query(
      `insert into company_members (company_id, user_id, name, roles)
       values ($1, $2, '[Tên] Người bấm', '{CompanyAdmin}') on conflict do nothing`,
      [w.other.id, w.me],
    );
    await lostHere();
    await page.locator('[data-slot="app-shell-top-bar"] [data-slot="company-name"]').click();
    await page.getByRole("menuitemradio", { name: w.other.name }).click();
    await expect(page.locator('[data-slot="company-name"]').first()).toContainText(w.other.name);
    await none("another company");

    await lostHere();
    await openAccountMenu(page);
    await page.getByRole("menuitem", { name: "Đăng xuất" }).click();
    await page.waitForURL(/\/login/);
    await none("signing out");
    await w.db.query("delete from company_members where company_id = $1", [w.other.id]);
    await signInWithCode(page, w.email);
  });
});

// ---- E8 ------------------------------------------------------------------------------------------------------------------

test.describe("cu-hai: the press that opened a question is not its answer", () => {
  const GAPS = [90, 157, 250, 400, 590];
  const AWAY = [0, 24, 40];
  const confirm = () => slot("confirm-change");
  interface Asked {
    path: string;
    opener: () => Promise<Locator>;
    answer: () => Locator;
    write: RegExp;
    before?: () => Promise<void>;
  }
  const ASKED: Record<string, Asked> = {
    "xoá liên hệ từ menu": {
      path: "/contacts",
      opener: async () => {
        await press(
          "chuột",
          page
            .getByRole("button", { name: GRID_COPY.rowActions.more(CONTACTS[4]!), exact: true })
            .first(),
        );
        return page.getByRole("menuitem", { name: label("RemoveContact"), exact: true });
      },
      answer: () => confirm().getByRole("button", { name: label("RemoveContact"), exact: true }),
      write: /\/api\/v1\/contacts\//,
    },
    "ngắt Zalo": {
      path: "/settings/zalo",
      opener: async () =>
        slot("channel-settings").getByRole("button", { name: "Ngắt", exact: true }),
      answer: () => confirm().getByRole("button", { name: "Ngắt", exact: true }),
      write: /\/messaging\/channel\/disconnect/,
    },
    "hoàn tác bàn giao": {
      path: "/settings/handover",
      before: async () => {
        await press(
          "chuột",
          page.getByRole("button", { name: `${label("HandOverMember")} · ${LOCKED}`, exact: true }),
        );
        const give = slot("handover-dialog");
        await choose("chuột", give.getByRole("combobox").first(), FIRST);
        await press("chuột", give.locator('[type="submit"]'));
        await expect(give).toHaveCount(0);
      },
      opener: async () =>
        page.getByRole("button", { name: `${label("UndoHandover")} · ${LOCKED}`, exact: true }),
      answer: () => slot("undo-handover-dialog").locator('[type="submit"]'),
      write: /\/handovers\/[^/]+\/undo/,
    },
    "bỏ nối dự án": {
      path: layerPartHref("pending-projects"),
      before: async () => {
        // A project of the company's own, already linked to one of the catalog.
        const own = await w.one(
          `insert into company_pending_subdivisions (company_id, name, name_key)
           values ($1, '[MAU] Khu Mới', 'mau khu moi') returning id::text`,
          [w.company],
        );
        const { subdivision_key } = await w.one<{ subdivision_key: string }>(
          "select min(subdivision_key) as subdivision_key from catalog_units",
        );
        const linked = await page.request.post(
          `/api/v1/company-layer/pending-projects/${own.id}/link`,
          { data: { subdivisionKey: subdivision_key } },
        );
        expect(linked.status(), await linked.text()).toBe(200);
        await page.reload();
      },
      opener: async () =>
        page.getByRole("button", { name: new RegExp(`^${LINK_COPY.unlink.open}`) }).first(),
      answer: () => slot("unlink-dialog").locator('[type="submit"]'),
      write: /\/pending-projects\/[^/]+\/link$/,
    },
  };

  const presser = (hand: Hand) => (hand === "chuột" ? pacedMouse(page) : pacedFinger(page));

  for (const [name, at] of Object.entries(ASKED))
    test(`cu-hai: ${name}`, async ({ browserName: _ }, info) => {
      const hand: Hand = info.project.name === "360" ? "ngón tay" : "chuột";
      await go(page, at.path);
      await at.before?.();
      let sent = 0;
      await page.route(at.write, (route) => {
        if (route.request().method() === "GET") return route.fallback();
        sent += 1;
        return route.fulfill({ status: 500, json: { error: "thu" } });
      });
      for (const away of AWAY)
        for (const gap of [...GAPS, null]) {
          const opener = await at.opener();
          await opener.waitFor();
          await dungYen(page);
          const from = (await opener.boundingBox())!;
          const twice = await presser(hand);
          await twice({ x: from.x + from.width / 2, y: from.y + from.height / 2 });
          await at.answer().waitFor();
          // Where the answer comes to stand once the box has grown to its size: the second press is on it, wherever the
          // first one was. When it comes is written into it, so the wait here is not part of the pause.
          await dungYen(page);
          const to = (await at.answer().boundingBox())!;
          const mid = to.x + to.width / 2;
          const x = mid + away < to.x + to.width - 3 ? mid + away : Math.max(to.x + 3, mid - away);
          sent = 0;
          const spot = { x, y: to.y + to.height / 2 };
          const what = `${name}, ${gap ?? "after reading"} ms, ${away} px`;
          expect(
            await at
              .answer()
              .evaluate(
                (el, [x, y]) => el.contains(document.elementFromPoint(x!, y!)),
                [spot.x, spot.y],
              ),
            `the press is not on the answer: ${what}`,
          ).toBe(true);
          if (gap === null) {
            await readFirst(page);
            await (
              await presser(hand)
            )(spot);
            await expect
              .poll(() => sent, { message: `a press of its own is lost: ${what}` })
              .toBe(1);
          } else {
            await twice(spot, gap);
            await page.waitForTimeout(200);
            expect(sent, `answered by the press that opened it: ${what}`).toBe(0);
            await expect(at.answer(), `the box closed: ${what}`).toBeVisible();
          }
          await page.keyboard.press("Escape");
          await expect(at.answer()).toHaveCount(0);
        }
    });
});

// ---- E19 -----------------------------------------------------------------------------------------------------------------

test.describe("cho-dung: where the notices that stay stand", () => {
  /** Measured on the product before this row (rang/loi_bao_goc.py), which names the file the case writes then. */
  const BASE = "tests/e2e-db/hop-hoi-loi-bao-goc.json";
  const widths = (project: string) => (project === "360" ? [360, 700] : [1440]);
  const lose = async (words: string) => {
    const at: At = {
      ...LABEL,
      fill: async (hand) => {
        await choose(hand, LABEL.box().getByRole("combobox"), label("Building"));
        await LABEL.box().getByRole("textbox").fill(words);
      },
    };
    const { line } = await left(at);
    const before = await wayBack(page).count();
    line.refuse();
    await expect(wayBack(page)).toHaveCount(before + 1);
    await line.over();
  };
  const seen = () => standing(page).and(page.locator('[data-visible="true"]'));
  /** The part of an element something else lies over, by a grid of points on it. */
  const covered = (el: Locator) =>
    el.evaluate((of) => {
      const r = of.getBoundingClientRect();
      let over = 0;
      for (let i = 0; i < 20; i += 1)
        for (let j = 0; j < 5; j += 1) {
          const at = document.elementFromPoint(
            r.x + ((i + 0.5) * r.width) / 20,
            r.y + ((j + 0.5) * r.height) / 5,
          );
          if (!at || !of.contains(at)) over += 1;
        }
      return over;
    });
  /** Which of these buttons are not the ones their middle belongs to. */
  const unreachable = (all: Locator) =>
    all.evaluateAll((els) =>
      els
        .filter((el) => el.checkVisibility())
        .filter((el) => {
          el.scrollIntoView({ block: "nearest" });
          const r = el.getBoundingClientRect();
          const at = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
          return !at || !(el === at || el.contains(at));
        })
        .map((el) => el.textContent || el.getAttribute("aria-label")),
    );
  const bar = () => page.locator('[data-slot="app-shell-bottom-bar"]');

  test("cho-dung: one, two, three: above the bar, each put away by its ×", async ({
    browserName: _,
  }, info) => {
    for (const width of widths(info.project.name))
      for (const colorScheme of ["light", "dark"] as const) {
        await page.setViewportSize({ width, height: info.project.use.viewport!.height });
        await page.emulateMedia({ colorScheme });
        await go(page, LABEL.path());
        for (const n of [1, 2, 3]) {
          await lose(`Khối ${n}`);
          await dungYen(page);
          await expect(seen(), "two at a time").toHaveCount(Math.min(n, 2));
          if (width < 768) {
            expect(await covered(bar()), "covers the bottom bar").toBe(0);
            const items = bar().locator("a, button");
            // Row ZL-8 (AC-7): «Đã gửi» is back in the bar of whoever may read it; this person is a team lead too.
            expect(await items.count()).toBe(5);
            expect(await unreachable(items), "covers the bottom bar").toEqual([]);
          }
        }
        const x = seen().last().getByRole("button", { name: FRAME_COPY.closeNotice });
        await expect(x, "no way to dismiss").toBeVisible();
        const size = (await x.boundingBox())!;
        expect(Math.min(size.width, size.height), "no way to dismiss").toBeGreaterThanOrEqual(44);
        const words = await standing(page).allTextContents();
        await x.click();
        await expect(standing(page)).toHaveCount(2);
        await expect(seen(), "the third one comes up").toHaveCount(2);
        const after = await standing(page).allTextContents();
        expect(words.filter((said) => !after.includes(said))).toHaveLength(1);
        if (width < 768) {
          await bar()
            .getByRole("link", { name: label("Inventory"), exact: true })
            .tap();
          await page.waitForURL(/\/inventory/);
          await expect(standing(page), "left its screen and stayed").toHaveCount(0);
        }
      }
    await page.emulateMedia({ colorScheme: "light" });
  });

  test("cho-dung: the way back in the banner stays in sight, and covers nothing in use", async ({
    browserName: _,
  }, info) => {
    for (const width of widths(info.project.name)) {
      await page.setViewportSize({ width, height: info.project.use.viewport!.height });
      await ROLES.undo();
      await go(page, ROLES.path());
      await lost(ROLES);
      for (const place of ["foot", "head"]) {
        await page.evaluate(
          (foot) => window.scrollTo(0, foot ? document.documentElement.scrollHeight : 0),
          place === "foot",
        );
        await dungYen(page);
        expect(await inSight(wayBack(page)), `out of sight at the ${place}, ${width}`).toBe(1);
        expect(await inSight(slot("app-shell-top-bar")), "over the top bar").toBe(1);
      }
      if (width < 768) {
        await toFoot();
        expect(await covered(bar()), "covers the bottom bar").toBe(0);
      }
      // By the keyboard, up the list from its foot: what has the focus is never under the banner.
      const rows = page
        .locator("main")
        .getByRole("button", { name: new RegExp(`^${GRID_COPY.rowActions.more("")}`) });
      await toFoot();
      await rows.last().focus();
      for (let i = await rows.count(); i > 1; i -= 1) {
        await page.keyboard.press("Shift+Tab");
        const focused = page.locator(":focus");
        expect(await inSight(focused), `the focus is under the banner, ${width}`).toBe(1);
      }
    }
  });

  test("cho-dung: an open box has none over it, and they come back", async ({
    browserName: _,
  }, info) => {
    const INVITE: At = {
      ...LABEL,
      name: "Mời thành viên",
      path: () => "/settings/members",
      box: () => slot("invite-dialog"),
      open: (hand) =>
        press(hand, page.getByRole("button", { name: label("Invite"), exact: true }).first()),
      fill: async (hand) => {
        await INVITE.box().getByRole("textbox").nth(0).fill("moi-thu@example.test");
        await INVITE.box().getByRole("textbox").nth(1).fill("[Tên] Mới");
        await press(
          hand,
          INVITE.box().getByRole("checkbox", { name: label("ListAgent"), exact: true }),
        );
      },
      write: ["POST", /\/api\/v1\/members$/],
    };
    for (const width of widths(info.project.name))
      for (const at of [LABEL, INVITE]) {
        await page.setViewportSize({ width, height: info.project.use.viewport!.height });
        await go(page, at.path());
        await lost(at);
        await expect(standing(page).first()).toBeVisible();
        await at.open("chuột");
        await at.box().waitFor();
        await dungYen(page);
        for (const notice of await standing(page).all())
          await expect(notice, "covers a button of the open box").toBeHidden();
        expect(
          await unreachable(at.box().locator("button")),
          "covers a button of the open box",
        ).toEqual([]);
        await leave(at);
        await expect(standing(page).first(), "gone with the box").toBeVisible();
      }
  });

  test("cho-dung: the notices that leave: where and when as before, never over the others", async ({
    browserName: _,
  }, info) => {
    const goc = process.env["HOP_HOI_GOC"];
    const base = existsSync(BASE)
      ? (JSON.parse(readFileSync(BASE, "utf8")) as Record<string, { foot: number; ms: number }>)
      : {};
    for (const width of widths(info.project.name)) {
      await page.setViewportSize({ width, height: info.project.use.viewport!.height });
      await LABEL.undo();
      await go(page, LABEL.path());
      if (!goc)
        await lose("Khối đã rời hộp mà chưa lưu được, câu này dài hai dòng ở máy nhỏ".slice(0, 40));
      await LABEL.open("chuột");
      await LABEL.fill("chuột");
      await press("chuột", submit(LABEL));
      await plain(page).first().waitFor();
      const from = Date.now();
      await dungYen(page);
      const at = (await plain(page).first().boundingBox())!;
      const foot = Math.round(page.viewportSize()!.height - at.y - at.height);
      if (!goc) {
        const other = (await standing(page).first().boundingBox())!;
        const over = Math.min(at.y + at.height, other.y + other.height) - Math.max(at.y, other.y);
        expect(over, "a notice over another").toBeLessThanOrEqual(0);
      }
      await expect(plain(page)).toHaveCount(0, { timeout: 15_000 });
      const ms = Date.now() - from;
      if (goc) {
        const now = existsSync(goc) ? JSON.parse(readFileSync(goc, "utf8")) : {};
        writeFileSync(goc, `${JSON.stringify({ ...now, [width]: { foot, ms } }, null, 2)}\n`);
        continue;
      }
      expect(base[width], `no number of the base for ${width}`).toBeDefined();
      expect(Math.abs(foot - base[width]!.foot), "a plain notice moved").toBeLessThanOrEqual(1);
      expect(Math.abs(ms - base[width]!.ms), "a plain notice stays another time").toBeLessThan(
        1_000,
      );
      await LABEL.undo();
    }
  });
});

// ---- E17 -----------------------------------------------------------------------------------------------------------------

test.describe("anh: the pictures to look at", () => {
  const shot = async (name: string, colorScheme: "light" | "dark") => {
    await page.emulateMedia({ colorScheme });
    await dungYen(page);
    await page.waitForTimeout(300);
    mkdirSync(SHOTS, { recursive: true });
    await chupAnh(page, {
      path: join(SHOTS, `${name}-${page.viewportSize()!.width}-${colorScheme}.png`),
    });
  };
  test("anh: a label, the roles and a record being edited", async ({ browserName: _ }, info) => {
    const phone = info.project.name === "360";
    const scheme = phone ? "dark" : "light";
    for (const [name, at] of [
      ["nhan-rieng", LABEL],
      ["doi-vai", ROLES],
    ] as const) {
      await at.undo();
      await go(page, at.path());
      await lost(at);
      await toFoot();
      await shot(`${name}-1-loi-bao`, scheme);
      await press("chuột", wayBack(page));
      await at.box().waitFor();
      await shot(`${name}-2-mo-lai`, scheme);
    }
    // Two refused, one after the other: one has the banner, the other stands at the foot.
    await ROLES.undo();
    await go(page, ROLES.path());
    await lost(ROLES);
    const other: At = { ...ROLES, open: (hand) => more(hand, SECOND, label("ChangeRoles")) };
    const { line } = await left(other);
    line.refuse();
    await expect(wayBack(page)).toHaveCount(2);
    await line.over();
    await toFoot();
    await shot("doi-vai-3-hai-loi-bao", scheme);
    if (!phone) return;
    await KEEPER.undo();
    await go(page, KEEPER.path());
    await lost(KEEPER);
    await press("chuột", slot("record-edit"));
    await slot("record-panel").getByRole("textbox").first().fill("chữ đang gõ dở");
    await shot("ho-so-1-dang-go", "light");
    await press("chuột", wayBack(page));
    await question().waitFor();
    await shot("ho-so-2-cau-hoi", "light");
  });
});
