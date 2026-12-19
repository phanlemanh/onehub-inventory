// Row VP12 (may-giu-nut), no-database lane (AC-2 to AC-8): walks every built screen of the register that opens without a
// session at the project's width — the sample grid of Bảng hàng once per role (`?role=`) — as opened, with each dialog
// and menu its openers open and the record panel of the first row, and judges every button by the rule core. A screen
// that sends the browser to sign-in is handed to the signed-in lane (tests/e2e-db/may-giu-nut.spec.ts) by name. The
// break cases change the real page and expect the pinned message; the live control reads the «Thêm góc nhìn» dialog in
// light and dark. `VP12_GHI_MAU=1` rewrites the sample file the unit tests of the rule core run on.
import { expect, test, type Page } from "@playwright/test";

import { loadRegister, skipReason } from "../../tools/e2e_templates/register";
import { landing } from "../../tools/e2e_templates/runner";

import { diMan, doNut, gacGhi, type Ngu } from "./nut-cho-do";
import {
  demNut,
  ghiCho,
  ghiMau,
  ghiProblem,
  khacCoKieu,
  manChuaDi,
  phanXu,
  xetLuat,
  type NutDo,
} from "./nut-cho-luat";
import {
  batDauLan,
  docLech,
  docNgoaiLe,
  ghiTep,
  lanNay,
  manDaDi,
  TEP_MAU,
  THU_MUC_CHO,
  trangThaiHang,
} from "./nut-cho-so";
import { pageReady, suaTrang } from "./sua-trang";

const LAN = "khong-phien";
const SO_DO = "node_modules/.cache/onehub-vp12";
const REGISTER = loadRegister();
const ROLES = REGISTER.roles.map((r) => r.name);
/**
 * Screens whose page reads `?role=` without a session: the sample grid, and the sample Contacts (row 13a, ruling
 * G-0712-34), which opens as a list agent when the address names no role.
 */
const ROLE_SCREENS = new Set(["inventory", "contacts"]);
const NGOAI_LE = docNgoaiLe();
const LECH = docLech();
const TRANG_THAI = trangThaiHang();
/** What this run walked, one marker per screen × role, by width: the self-check reads it back (AC-2). */
const DI = (kho: string) => `${SO_DO}/di/${process.env["E2E_RUN"] ?? "lan"}/${kho}`;

interface Luot {
  man: string;
  vai: string;
  url: string;
}

/** The walks of this lane, from the register: never a hand-written list. */
const LUOT: Luot[] = REGISTER.screens
  .filter((s) => skipReason(s, LAN) === null)
  .flatMap((s) =>
    ROLE_SCREENS.has(s.id)
      ? ROLES.map((vai) => ({ man: s.id, vai, url: `${s.route}?role=${vai}` }))
      : [{ man: s.id, vai: "khach", url: s.route }],
  );

/**
 * The walks given 60 s instead of the file's 30 s (VP11-2, 12-06), by screen|role|width: the walks that took over 20 s
 * run alone. Each opener the walk cannot click costs it 5 s (a 3 s click, then 2 s waiting for a layer), and these
 * walks meet covered openers. «sent × khach» at 360 has five: the headers of the four columns that slide under its
 * frozen columns, and «Tài khoản» under the development overlay's badge. It took 27.9 s on main 850d9037 and 28.2 s
 * here, alone, against 30 s. «today» and «not-found» at 360 and 414 have one, «Tài khoản», and took 20.7–20.8 s. The
 * walk passes over an opener it cannot click without a word: that is its own item, put to the owner with the four
 * columns of «Đã gửi» on a phone (_acceptance/chuan-hoa-he-design-2/decisions.jsonl, the line of 12-06 on this budget).
 * What the walk asserts is not changed, and it is not retried.
 * «contacts» × ListAgent, BuyerAgent and TeamLead at 360 (row 13a, G-0712-61): three column-header openers lie under the
 * «…» column pinned at the end, since the frozen name column leaves a 62 px strip and each header is wider; 30.7–30.9 s
 * against 30 s, two at a time. The phone layout of Contacts is the owner's to choose
 * (_acceptance/lien-he-tren-luoi/decisions.jsonl, d-20261207T214858Z-57).
 */
const NUT_BI_CHE = new Set([
  "contacts|ListAgent|360",
  "contacts|BuyerAgent|360",
  "contacts|TeamLead|360",
  "sent|khach|360",
  "today|khach|360",
  "today|khach|414",
  "not-found|khach|360",
  "not-found|khach|414",
]);

/**
 * The walks of the screens that read `?role=` on a computer, given 60 s too, by the same line: over 20 s on the e2e
 * job. The list is drawn from the register's roles and ROLE_SCREENS, never written by hand.
 *
 * The sample Contacts joined ROLE_SCREENS on main (row 13a). On main runs 48737010193 and 48825648935 its walks took,
 * at 1024 and 1440: ListAgent 21.8–25.8 s, BuyerAgent 22.3–26.3 s, TeamLead 28.4–34.4 s (cut at 30 s three times of
 * four). CompanyAdmin took 16.5–17.8 s: it is under the line, and given 60 s with the others, since the list follows
 * the register rather than a hand-kept exception.
 *
 * The sample grid (12-07): since VP11-2 each row of the grid holds an open button that shows under the pointer,
 * icon-only, and on a computer the walk
 * rests the pointer on every icon-only button to read its hint: 29 more on the sample grid, of 97 buttons read as
 * ListAgent at 1440. On the e2e job these four walks took 17.2–18.5 s on main 850d9037 (run 47617443748) and 23.3–26.6 s
 * at 1024 on 47e7d1d6, the merge of VP11-2 (run 47656011496). On d504e4df and 9539bd77 (runs 47667561614, 47711206012)
 * the runner was 1.3–1.4 times slower on every spec file, with the same inputs: 28.0–28.3 s for the walks that passed,
 * the others cut at 30 s, and main red twice. Three of those seconds on d504e4df, six on 9539bd77 (so-chu-nha gave the
 * record a second opener), were 3 s waits inside the record that ran out (dongLop, tests/e2e/nut-cho-do.ts), gone in
 * the same change. What is left is worked out, not measured: 25 s on such a runner for the walks that passed and more
 * for the others, against 30 s. What the walk asserts is not changed, and it is not retried.
 */
const KHO_MAY_TINH = ["1024", "1440"];
const NUT_MO_MOI_DONG = new Set(
  [...ROLE_SCREENS].flatMap((man) =>
    ROLES.flatMap((vai) => KHO_MAY_TINH.map((kho) => `${man}|${vai}|${kho}`)),
  ),
);
/**
 * «contacts» × ListAgent, BuyerAgent and TeamLead at 414, given 60 s by the same line (owner, 12-12, Hỏi-1 of
 * _acceptance/e2e-main-het-gio). On main runs 48737010193 and 48825648935: TeamLead 33.0 s and 32.6 s, cut at 30 s on
 * both; BuyerAgent 23.6–27.0 s; ListAgent 22.4–25.2 s. CompanyAdmin took 16.9–17.1 s and keeps 30 s. Only the times
 * are measured here, not why the walk is slow at this width. What the walk asserts is not changed, and it is not
 * retried.
 */
const LIEN_HE_414 = new Set([
  "contacts|ListAgent|414",
  "contacts|BuyerAgent|414",
  "contacts|TeamLead|414",
]);
/** Every walk given 60 s; the self-check below holds each entry to a walk of this lane. */
const SAU_MUOI_GIAY = new Set([...NUT_BI_CHE, ...NUT_MO_MOI_DONG, ...LIEN_HE_414]);

async function moTrang(page: Page, url: string): Promise<"sign-in" | "page"> {
  await page.goto(url);
  const where = await landing(page, url);
  if (where === "page") await pageReady(page).catch(() => undefined);
  await page.waitForTimeout(300);
  return where;
}

test.describe("may giu nut: lan khong phien", () => {
  // One worker runs a file's tests in order, per width: the first one empties markers an earlier run left behind.
  // eslint-disable-next-line no-empty-pattern -- Playwright reads the fixtures from an object pattern
  test.beforeAll(({}, info) => {
    batDauLan(DI(info.project.name), lanNay());
  });

  for (const luot of LUOT) {
    test(`${luot.man} × ${luot.vai}`, async ({ page }, info) => {
      const kho = info.project.name;
      if (SAU_MUOI_GIAY.has(`${luot.man}|${luot.vai}|${kho}`)) test.setTimeout(60_000);
      const writes = gacGhi(page);
      if ((await moTrang(page, luot.url)) === "sign-in") {
        ghiTep(`${DI(kho)}/${luot.man}.${luot.vai}`, "giao");
        info.annotations.push({
          type: "giao",
          description: `${luot.man}: can dang nhap — do o lan co phien`,
        });
        return;
      }
      const ngu: Ngu = { man: luot.man, vai: luot.vai, kho };
      const nuts = await diMan(page, ngu);
      const count = demNut(nuts);
      info.annotations.push({ type: "so nut", description: JSON.stringify(count) });
      expect(nuts.length, `so nut ${luot.man}|${luot.vai}|${kho}`).toBeGreaterThan(0);
      ghiTep(`${DI(kho)}/${luot.man}.${luot.vai}`, String(nuts.length));
      ghiTep(`${THU_MUC_CHO}/${LAN}-${kho}-${luot.man}-${luot.vai}.json`, ghiCho(nuts));
      // The whole reading, out of git, for the report and for writing the list of known drifts by hand.
      ghiTep(`${SO_DO}/${LAN}-${kho}-${luot.man}-${luot.vai}.json`, ghiMau(nuts));
      const result = phanXu(xetLuat(nuts), NGOAI_LE, LECH, TRANG_THAI, {
        lan: LAN,
        di: new Set([`${luot.man}|${luot.vai}|${kho}`]),
      });
      if (result.bo_qua.length > 0)
        info.annotations.push({
          type: "da biet",
          description: result.bo_qua
            .map((l) => `${l.thong_diep} [${l.trang_thai}] — ${l.vi}`)
            .join("\n"),
        });
      expect([...result.do.map((l) => `${l.thong_diep} [${l.trang_thai}]`), ...result.so]).toEqual(
        [],
      );
      expect(ghiProblem(writes)).toBeNull();
    });
  }

  // A renamed screen would drop out of the 60 s list without a word: every entry names a walk of this lane.
  // eslint-disable-next-line no-empty-pattern -- Playwright reads the fixtures from an object pattern
  test("60 s: moi ca trong danh sach la mot luot that cua lan nay", ({}, info) => {
    test.skip(info.project.name !== "360", "mot lan la du");
    const walks = new Set(LUOT.map((l) => `${l.man}|${l.vai}`));
    const widths = new Set(info.config.projects.map((p) => p.name));
    const stray = [...SAU_MUOI_GIAY].filter((key) => {
      const [man, vai, kho] = key.split("|");
      return !walks.has(`${man}|${vai}`) || !widths.has(kho!);
    });
    expect(stray).toEqual([]);
  });

  // After the walks (one worker runs a file's tests in order): the screens this run recorded, against the register.
  // eslint-disable-next-line no-empty-pattern -- Playwright reads the fixtures from an object pattern
  test("tu kiem: moi man built duoc di, giao lan co phien, hoac co ly do bo", ({}, info) => {
    const walked = manDaDi(DI(info.project.name));
    const built = REGISTER.screens.filter((s) => s.status === "built");
    const reasons = new Map(built.map((s) => [s.id, skipReason(s, LAN)]));
    expect(
      manChuaDi(
        built.map((s) => s.id),
        walked,
        (id) => reasons.get(id) !== null,
      ),
    ).toEqual([]);
    expect(walked.size).toBeGreaterThan(0);
  });

  test.describe("ca pha tren trang that", () => {
    const INVENTORY = `/inventory?role=${ROLES[0]}`;

    test("pha: nut doi ra ngoai moi cho cho 'ngoai cho'", async ({ page }, info) => {
      test.skip(info.project.name !== "360", "«Lọc» chi co o hang cong cu dien thoai");
      await moTrang(page, INVENTORY);
      await suaTrang(page, () => {
        const filter = document.querySelector('[data-slot="phone-filter-button"]');
        if (filter) document.body.prepend(filter);
      });
      const nuts = await doNut(page, { man: "inventory", vai: ROLES[0]!, kho: "360" }, "pha");
      expect(xetLuat(nuts).map((l) => l.thong_diep)).toContainEqual(
        expect.stringMatching(/^ngoai cho: .* Lọc/),
      );
    });

    test("pha: ten 'Close', hai nut chinh o dau man", async ({ page }, info) => {
      test.skip(info.project.name !== "1440", "ca pha o 1440");
      await moTrang(page, INVENTORY);
      await suaTrang(page, () => {
        // Row BH-4: «Hiển thị» took the place of «Cột» on Bảng hàng.
        const cols = document.querySelector('[data-slot="display-menu"]');
        cols?.setAttribute("aria-label", "Close");
        const head = document.querySelector(
          '[data-slot="page-header-action"] :is(button, [role="button"], a[data-slot="button"]):not([data-slot="select-trigger"], [role="combobox"])',
        ) as HTMLElement | null;
        if (head) {
          const solid = (b: HTMLElement) => {
            b.style.backgroundColor = "rgb(2, 70, 255)";
            b.style.borderColor = "rgb(2, 70, 255)";
            b.style.color = "white";
          };
          const copy = head.cloneNode(true) as HTMLElement;
          solid(head);
          solid(copy);
          head.after(copy);
        }
      });
      // The buttons ease their colours: read them once the change has settled.
      await page.waitForTimeout(500);
      const nuts = await doNut(page, { man: "inventory", vai: ROLES[0]!, kho: "1440" }, "pha");
      const messages = xetLuat(nuts).map((l) => l.thong_diep);
      expect(messages).toContain("chu tieng Anh: Close");
      expect(messages).toContainEqual(expect.stringMatching(/^hai nut chinh: /));
    });

    test("pha: nut Dong cua ho so 30 px o 360 cho 'duoi 44 px'", async ({ page }, info) => {
      test.skip(info.project.name !== "360", "luat 44 px chi o dien thoai");
      await moTrang(page, INVENTORY);
      await page.locator("[data-record-open]").filter({ visible: true }).first().click();
      const panel = page.locator('[data-slot="record-panel"]').filter({ visible: true }).first();
      await expect(panel).toBeVisible();
      await suaTrang(
        panel.getByRole("button", { name: "Đóng", exact: true }).filter({ visible: true }).first(),
        (close: HTMLElement) => {
          for (const el of [
            close,
            close.closest('[data-slot="touch-target"]'),
          ] as (HTMLElement | null)[])
            if (el) {
              // The button eases every property: set the break without the easing, so it reads at once.
              el.style.setProperty("transition", "none", "important");
              for (const prop of ["height", "min-height", "width", "min-width"])
                el.style.setProperty(prop, "30px", "important");
            }
        },
      );
      const nuts = await doNut(
        page,
        { man: "inventory", vai: ROLES[0]!, kho: "360" },
        "pha",
        '[data-slot="record-panel"]',
      );
      const close = nuts
        .filter((n) => n.ten === "Đóng")
        .map((n) => `${n.cho} ${n.rong_cham}x${n.cao_cham}`);
      expect(
        xetLuat(nuts).map((l) => l.thong_diep),
        close.join(", "),
      ).toContainEqual(expect.stringMatching(/^duoi 44 px: Đầu hồ sơ Đóng 30x30$/));
    });

    test("doi chung song: hop «Thêm góc nhìn» sang va toi khong do 'hai nut chinh'", async ({
      page,
    }, info) => {
      test.skip(info.project.name !== "1440", "doi chung o 1440");
      for (const scheme of ["light", "dark"] as const) {
        await page.emulateMedia({ colorScheme: scheme });
        await moTrang(page, INVENTORY);
        await page.locator('[data-slot="save-view"]').filter({ visible: true }).first().click();
        const dialog = page.getByRole("dialog");
        await expect(dialog).toBeVisible();
        const nuts = await doNut(
          page,
          { man: "inventory", vai: ROLES[0]!, kho: "1440" },
          `hop:${scheme}`,
          '[role="dialog"]',
        );
        const footer = nuts.filter((n) => n.cho === "chan-hop-thoai");
        // The dialog's cancel button reads «Thôi»: outlined; its save button: solid.
        expect(footer.map((n) => n.to).sort(), scheme).toEqual(["dac", "vien"]);
        expect(
          khacCoKieu(nuts).filter((l) => l.luat === "hai nut chinh"),
          scheme,
        ).toEqual([]);
      }
    });

    test("doi chung: bam that mot nut ghi cho 'luot di bam nut ghi'", async ({ page }, info) => {
      test.skip(info.project.name !== "1440", "doi chung o 1440");
      const writes = gacGhi(page);
      await moTrang(page, INVENTORY);
      await page.locator('[data-slot="save-view"]').filter({ visible: true }).first().click();
      const dialog = page.getByRole("dialog");
      await dialog.getByRole("textbox").first().fill("[Tên] góc nhìn thử");
      await dialog.locator('[data-slot="dialog-footer"] button').last().click();
      await expect.poll(() => writes.length).toBeGreaterThan(0);
      expect(ghiProblem(writes)).toMatch(/^luot di bam nut ghi: POST \/api\/v1\//);
    });
  });

  test("ghi so do mau", async ({ page }, info) => {
    test.skip(
      info.project.name !== "1440" || process.env["VP12_GHI_MAU"] !== "1",
      "chi khi VP12_GHI_MAU=1",
    );
    test.setTimeout(600_000);
    const all: NutDo[] = [];
    for (const [kho, width, height] of [
      ["360", 360, 800],
      ["414", 414, 896],
      ["1024", 1024, 768],
      ["1440", 1440, 900],
    ] as const) {
      await page.setViewportSize({ width, height });
      await moTrang(page, `/inventory?role=${ROLES[0]}`);
      all.push(...(await diMan(page, { man: "inventory", vai: ROLES[0]!, kho })));
    }
    ghiTep(TEP_MAU, ghiMau(all));
  });
});
