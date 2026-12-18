// Row VP12 (may-giu-nut), signed-in lane (AC-2 to AC-8): each role, signed in through the shared role door, walks every
// screen it may open — the pairs of `pairs()`, never a hand-written list — at the project's width, as opened, with each
// dialog and menu its openers open and the record panel of the first row, and every button is judged by the rule core.
// A self-check reads the register: every built screen is walked here, by the signed-out lane (screens for people not
// signed in), or has the register reader's reason to be left out. The break case changes the real invite dialog.
import { expect, test, type Page } from "@playwright/test";
import pg from "pg";

import { DB_URL } from "../../playwright.db.config";
import { MEMBERS_COPY } from "../../src/app/(app)/settings/members/copy";
import { label } from "../../src/modules/company-config";

import { loadRegister, SIGNED_OUT_SCREENS, skipReason } from "../../tools/e2e_templates/register";
import { diMan, doNut, gacGhi } from "../e2e/nut-cho-do";
import {
  demNut,
  ghiCho,
  type NutDo,
  ghiMau,
  ghiProblem,
  moTrungGui,
  phanXu,
  xetLuat,
} from "../e2e/nut-cho-luat";
import { docLech, docNgoaiLe, ghiTep, THU_MUC_CHO, trangThaiHang } from "../e2e/nut-cho-so";
import { pageReady, suaTrang } from "../e2e/sua-trang";

import { roleSession, ROLES, signInWithCode } from "./dang-nhap-vai";
import { pairs, type Pair } from "./vai-man";

const LAN = "co-phien";
const SO_DO = "node_modules/.cache/onehub-vp12";
const ALL = pairs().pairs;
const NGOAI_LE = docNgoaiLe();
const LECH = docLech();
const TRANG_THAI = trangThaiHang();

async function moTrang(page: Page, route: string): Promise<void> {
  await page.goto(route);
  await pageReady(page).catch(() => undefined);
  await page.waitForLoadState("networkidle").catch(() => undefined);
  await page.waitForTimeout(300);
}

test("tu kiem: moi man built duoc di o mot lan hoac co ly do bo", () => {
  const walked = new Set(ALL.filter((p) => p.expect === "duoc-vao").map((p) => p.screen));
  const missing = loadRegister()
    .screens.filter((s) => s.status === "built")
    .filter((s) => !walked.has(s.id) && !SIGNED_OUT_SCREENS[s.id] && skipReason(s, LAN) === null)
    .map((s) => `man built chua di: ${s.id}`);
  expect(missing).toEqual([]);
});

for (const role of ROLES) {
  test.describe(role, () => {
    test.use({ storageState: roleSession(role) });

    test(`nut ${role}`, async ({ page }, info) => {
      test.setTimeout(600_000);
      const kho = info.project.name.replace(/^vai-/, "");
      const mine: Pair[] = ALL.filter((p) => p.role === role && p.expect === "duoc-vao");
      test.skip(mine.length === 0, `${role}: khong vao duoc man nao`);
      const writes = gacGhi(page);
      const red: string[] = [];
      for (const p of mine) {
        await test.step(`${p.screen} × ${role} @${kho}: nut`, async () => {
          await moTrang(page, p.route);
          const nuts = await diMan(page, { man: p.screen, vai: role, kho });
          info.annotations.push({ type: "so nut", description: JSON.stringify(demNut(nuts)) });
          expect(nuts.length, `so nut ${p.screen}|${role}|${kho}`).toBeGreaterThan(0);
          ghiTep(`${THU_MUC_CHO}/${LAN}-${kho}-${p.screen}-${role}.json`, ghiCho(nuts));
          ghiTep(`${SO_DO}/${LAN}-${kho}-${p.screen}-${role}.json`, ghiMau(nuts));
          const result = phanXu(xetLuat(nuts), NGOAI_LE, LECH, TRANG_THAI, {
            lan: LAN,
            di: new Set([`${p.screen}|${role}|${kho}`]),
          });
          if (result.bo_qua.length > 0)
            info.annotations.push({
              type: "da biet",
              description: result.bo_qua
                .map((l) => `${l.thong_diep} [${l.trang_thai}] — ${l.vi}`)
                .join("\n"),
            });
          red.push(...result.do.map((l) => `${l.thong_diep} [${l.trang_thai}]`), ...result.so);
        });
      }
      expect(red).toEqual([]);
      expect(ghiProblem(writes)).toBeNull();
    });
  });
}

// Row 18a (CI of PR 315): the sample company has no locked member, so the handover screen shows no row and its two
// dialogs were never walked. This company has one: a team lead walks the screen while the member waits for a handover,
// hands over through the dialog, and walks it again while the handover stands — both dialogs and their openers.
const HANDOVER_ROUTE = "/settings/handover";
const HAND_OVER = label("HandOverMember");
const UNDO = label("UndoHandover");

test.describe("man Ban giao co nguoi da khoa", () => {
  test("nut TeamLead tren hai hop Ban giao", async ({ page }, info) => {
    test.setTimeout(300_000);
    const kho = info.project.name.replace(/^vai-/, "");
    const owner = new pg.Client({ connectionString: DB_URL });
    await owner.connect();
    try {
      const stamp = `${kho}-${Date.now()}`;
      const company = (
        await owner.query<{ id: string }>("insert into companies (name) values ($1) returning id", [
          "[Sàn giữ nút bàn giao]",
        ])
      ).rows[0]!.id;
      const person = async (key: string, roles: string[]) => {
        const email = `${key}-giu-nut-${stamp}@example.test`;
        const name = `[Tên] ${key.toUpperCase()}`;
        const id = (
          await owner.query<{ id: string }>(
            "insert into identity.users (email, name) values ($1, $2) returning id",
            [email, name],
          )
        ).rows[0]!.id;
        await owner.query(
          "insert into company_members (company_id, user_id, name, roles) values ($1, $2, $3, $4)",
          [company, id, name, roles],
        );
        return { email, id, name };
      };
      const tl = await person("tl", ["TeamLead"]);
      const la = await person("la", ["ListAgent"]);
      const lc = await person("lc", ["ListAgent"]);
      await owner.query(
        `insert into listings (id, company_id, standard_status, list_price, list_agent_user_id, list_agent_full_name)
         values (gen_random_uuid(), $1, 'Incomplete', 3000000000, $2, $3)`,
        [company, la.id, la.name],
      );
      await owner.query(
        "update company_members set locked_at = now(), locked_by = $2 where company_id = $1 and user_id = $3",
        [company, tl.id, la.id],
      );
      await page.context().clearCookies();
      await signInWithCode(page, tl.email);

      const red: string[] = [];
      const walk = async (opener: string) => {
        await moTrang(page, HANDOVER_ROUTE);
        const nuts = await diMan(page, { man: "handover", vai: "TeamLead", kho });
        const openers = nuts.filter((n) => n.mo_hop !== null).map((n) => n.chu || n.ten);
        expect(openers, `hop ${opener} chua duoc di qua`).toContainEqual(
          expect.stringContaining(opener),
        );
        const result = phanXu(xetLuat(nuts), NGOAI_LE, LECH, TRANG_THAI, {
          lan: LAN,
          di: new Set([`handover|TeamLead|${kho}`]),
        });
        red.push(...result.do.map((l) => `${l.thong_diep} [${l.trang_thai}]`), ...result.so);
      };
      await walk(HAND_OVER);

      await page.getByRole("button", { name: `${HAND_OVER} · ${la.name}`, exact: true }).click();
      const dialog = page.getByRole("dialog");
      await dialog.getByLabel(label("ListingsReceiver")).click();
      await page.getByRole("option", { name: lc.name, exact: true }).click();
      await dialog.locator('[data-slot="dialog-footer"] button').last().click();
      await expect(dialog).toHaveCount(0);
      await expect(
        page.getByRole("button", { name: `${UNDO} · ${la.name}`, exact: true }),
      ).toBeVisible();
      await walk(UNDO);

      expect(red).toEqual([]);
    } finally {
      await owner.end();
    }
  });
});

// Row 18c (option B): the members' dialogs open from an item of the row's «…», which the walk does not press. Open the
// first row whose «…» offers `item`, choose it, read the dialog it opens as the walk reads a dialog, and give back the
// dialog's buttons and one opener record for the item carrying the dialog's submit, for rule AC-7.
async function hopTuMuc(
  page: Page,
  ngu: { man: string; vai: string; kho: string },
  nuts: readonly NutDo[],
  item: string,
): Promise<{ inside: NutDo[]; openers: NutDo[] }> {
  const rows = page.locator("[data-member]");
  for (let i = 0; i < (await rows.count()); i += 1) {
    const more = rows.nth(i).getByRole("button", { name: /^Việc với / });
    if ((await more.count()) === 0) continue;
    const ten = (await more.getAttribute("aria-label")) ?? "";
    await more.click();
    const choice = page.getByRole("menuitem", { name: item, exact: true });
    await page.getByRole("menu").waitFor({ state: "visible" });
    if ((await choice.count()) === 0) {
      await page.keyboard.press("Escape");
      await page.getByRole("menu").waitFor({ state: "hidden" });
      continue;
    }
    await choice.click();
    const dialog = page.getByRole("dialog");
    await dialog.waitFor({ state: "visible" });
    const inside = await doNut(page, ngu, `hop:${item}`, '[role="dialog"]');
    const gui = inside.find((n) => n.to === "dac" && n.cho === "chan-hop-thoai");
    const base = nuts.find((n) => n.ten === ten);
    await page.keyboard.press("Escape");
    await dialog.waitFor({ state: "hidden" });
    const openers =
      base && gui
        ? [
            {
              ...base,
              trang_thai: `trinh-don:${ten}`,
              ten: item,
              chu: item,
              ba_cham: null,
              mo_hop: { gui: gui.chu || gui.ten },
            },
          ]
        : [];
    return { inside, openers };
  }
  return { inside: [], openers: [] };
}

// Row 18a, E6 (round 5): the lock dialog of the members screen is walked, not only free of findings. The walk says how
// many lock dialogs it opened and read, needs at least one, and each one submits with the confirm word (rule AC-7).
// Row 18c (option B): the dialog opens from the «Khoá» item of the row's «…», so the walk chooses that item.
test.describe("CompanyAdmin tren man Thanh vien", () => {
  test.use({ storageState: roleSession("CompanyAdmin") });

  test("hop Khoa duoc di qua", async ({ page }, info) => {
    test.setTimeout(300_000);
    const kho = info.project.name.replace(/^vai-/, "");
    const members = ALL.find((p) => p.screen === "members" && p.role === "CompanyAdmin");
    expect(members?.expect, "man Thanh vien mo cho Quan tri san").toBe("duoc-vao");
    const writes = gacGhi(page);
    await moTrang(page, members!.route);
    const ngu = { man: "members", vai: "CompanyAdmin", kho };
    const nuts = await diMan(page, ngu);
    const lock = label("LockMember");
    const { inside, openers: opened } = await hopTuMuc(page, ngu, nuts, lock);
    console.log(`hop Khoa da mo va doc @${kho}: ${opened.length}`);
    info.annotations.push({ type: "hop Khoa da mo va doc", description: String(opened.length) });
    expect(opened.length, "so hop Khoa da mo va doc").toBeGreaterThan(0);
    expect([...new Set(opened.map((n) => n.mo_hop!.gui))]).toEqual([label("ConfirmLock")]);
    expect(moTrungGui(opened).map((l) => l.thong_diep)).toEqual([]);
    const result = phanXu(xetLuat([...nuts, ...inside]), NGOAI_LE, LECH, TRANG_THAI, {
      lan: LAN,
      di: new Set([`members|CompanyAdmin|${kho}`]),
    });
    expect([...result.do.map((l) => `${l.thong_diep} [${l.trang_thai}]`), ...result.so]).toEqual(
      [],
    );
    expect(ghiProblem(writes)).toBeNull();
  });
});

// Row 18c (go-thanh-vien, E7): the remove dialog of the members screen is walked. The sample company has no locked
// member, so this company has one: its admin opens the locked row's «…», chooses «Gỡ khỏi sàn», and the dialog's
// buttons are judged; the dialog submits with «Gỡ», a first word apart from the item that opens it (rule AC-7).
test.describe("man Thanh vien co nguoi da khoa", () => {
  test("hop Go duoc di qua", async ({ page }, info) => {
    test.setTimeout(300_000);
    const kho = info.project.name.replace(/^vai-/, "");
    const owner = new pg.Client({ connectionString: DB_URL });
    await owner.connect();
    try {
      const stamp = `${kho}-${Date.now()}`;
      const company = (
        await owner.query<{ id: string }>("insert into companies (name) values ($1) returning id", [
          "[Sàn giữ nút gỡ]",
        ])
      ).rows[0]!.id;
      const person = async (key: string, roles: string[]) => {
        const email = `${key}-giu-nut-go-${stamp}@example.test`;
        const name = `[Tên] ${key.toUpperCase()}`;
        const id = (
          await owner.query<{ id: string }>(
            "insert into identity.users (email, name) values ($1, $2) returning id",
            [email, name],
          )
        ).rows[0]!.id;
        await owner.query(
          "insert into company_members (company_id, user_id, name, roles) values ($1, $2, $3, $4)",
          [company, id, name, roles],
        );
        return { email, id, name };
      };
      const qa = await person("qa", ["CompanyAdmin"]);
      const lx = await person("lx", ["ListAgent"]);
      await owner.query(
        "update company_members set locked_at = now(), locked_by = $2 where company_id = $1 and user_id = $3",
        [company, qa.id, lx.id],
      );
      await page.context().clearCookies();
      await signInWithCode(page, qa.email);
      const writes = gacGhi(page);
      await moTrang(page, "/settings/members");
      const ngu = { man: "members", vai: "CompanyAdmin", kho };
      const nuts = await diMan(page, ngu);
      const remove = label("RemoveMember");
      const { inside, openers: opened } = await hopTuMuc(page, ngu, nuts, remove);
      console.log(`hop Go da mo va doc @${kho}: ${opened.length}`);
      info.annotations.push({ type: "hop Go da mo va doc", description: String(opened.length) });
      expect(opened.length, "so hop Go da mo va doc").toBeGreaterThan(0);
      expect([...new Set(opened.map((n) => n.mo_hop!.gui))]).toEqual([MEMBERS_COPY.confirmRemove]);
      expect(moTrungGui(opened).map((l) => l.thong_diep)).toEqual([]);
      const result = phanXu(xetLuat([...nuts, ...inside]), NGOAI_LE, LECH, TRANG_THAI, {
        lan: LAN,
        di: new Set([`members|CompanyAdmin|${kho}`]),
      });
      expect([...result.do.map((l) => `${l.thong_diep} [${l.trang_thai}]`), ...result.so]).toEqual(
        [],
      );
      expect(ghiProblem(writes)).toBeNull();
    } finally {
      await owner.end();
    }
  });
});

test.describe("CompanyAdmin", () => {
  test.use({ storageState: roleSession("CompanyAdmin") });

  test("pha: nut gui cua hop moi doi thanh 'Mời bạn'", async ({ page }, info) => {
    test.skip(info.project.name !== "vai-1440", "ca pha o 1440");
    const members = ALL.find((p) => p.screen === "members" && p.role === "CompanyAdmin");
    test.skip(
      !members || members.expect !== "duoc-vao",
      "man Thanh vien khong mo cho Quan tri san",
    );
    await moTrang(page, members!.route);
    const opened = await diMan(page, { man: "members", vai: "CompanyAdmin", kho: "1440" });
    const opener = opened.find((n) => n.mo_hop !== null && n.cho === "dau-man");
    expect(opener, "nut mo hop o dau man Thanh vien").toBeDefined();
    await page.getByRole("button", { name: opener!.ten, exact: true }).first().click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await suaTrang(dialog.locator('[data-slot="dialog-footer"] button').last(), (b) => {
      const label = [...b.childNodes].find(
        (n) => n.nodeType === Node.TEXT_NODE && n.textContent?.trim(),
      );
      if (label) label.textContent = "Mời bạn";
      else b.textContent = "Mời bạn";
    });
    const inside = await doNut(
      page,
      { man: "members", vai: "CompanyAdmin", kho: "1440" },
      "pha",
      '[role="dialog"]',
    );
    const gui = inside.find((n) => n.cho === "chan-hop-thoai" && n.to === "dac");
    expect(gui?.chu).toBe("Mời bạn");
    const messages = moTrungGui([{ ...opener!, mo_hop: { gui: gui!.chu } }]).map(
      (l) => l.thong_diep,
    );
    expect(messages).toContainEqual(expect.stringMatching(/^nut mo trung chu nut gui: Mời/));
  });
});
