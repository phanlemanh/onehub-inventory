// The brokerage's Zalo in the browser, on this lane's Postgres (row ZL-1, _acceptance/noi-zalo-cua-san/evals.yaml).
// The scenes of zalo-san-canh.ts run the real service against a stand-in for Zalo, once, at 1440. The states of the
// page (E10) are drawn at the four sizes, in light and dark, with the sentences written by hand from the state table.
import { mkdirSync } from "node:fs";
import { join } from "node:path";

import AxeBuilder from "@axe-core/playwright";
import pg from "pg";

import type { CodeView } from "@/modules/messaging/channel";
import { DB_URL } from "../../playwright.db.config";
import { expect, test } from "../../tools/e2e_templates/fixture";
import { chupAnh } from "../e2e/sua-trang";
import { signInWithCode } from "./dang-nhap-vai";
import {
  banner,
  button,
  dialogOf,
  DOOR,
  makeWorld,
  openPage,
  PAGE,
  picture,
  rowOf,
  settings,
  until,
  type World,
} from "./zalo-san";
import { SCENES, type Scene } from "./zalo-san-canh";

/** Where E10U keeps the frames a person looks at (chay.sh anh); nothing is saved without it. */
const FRAMES = process.env["ZALO_ANH_DIR"];

let owner: pg.Client;
let w: World;
test.beforeAll(async () => {
  owner = new pg.Client({ connectionString: DB_URL });
  await owner.connect();
});
test.afterAll(async () => {
  await owner.end();
});
test.beforeEach(async ({ baseURL }) => {
  w = await makeWorld(owner, baseURL!);
});
test.afterEach(async () => {
  await w.stop();
});

for (const [title, scene] of Object.entries(SCENES) as [string, Scene][])
  test(`${scene.eval} · ${title}`, async ({ page, browser }, info) => {
    test.skip(
      info.project.name !== "1440",
      "the way through the service is measured once, at 1440",
    );
    test.skip(
      !!scene.slow && !process.env["ZALO_DONG_HO_THAT"],
      "minutes on the real clock: chay.sh E4",
    );
    test.setTimeout(scene.ms ?? 90_000);
    await scene.run(page, w, browser);
  });

const CODE = {
  waiting: () => ({ step: "waiting", image: PICTURE, leftMs: 92_000 }),
  scanned: () => ({ step: "scanned", name: "[Tên] Số của sàn" }),
  "code-expired": () => ({ step: "expired" }),
  declined: () => ({ step: "declined" }),
  loading: () => ({ step: "asking" }),
  failed: () => ({ step: "failed" }),
} satisfies Record<string, () => Omit<CodeView, "attemptId">>;
/** A square that looks like a code; it says nothing when it is scanned. */
let PICTURE = "";

const PAGE_STATES = [
  ["empty", null, "Chưa nối", "Sàn chưa nối số Zalo nào.", "Nối Zalo"],
  ["ready", ["connected"], "Đã nối", "Sản phẩm đang nhận tin tới số này.", "Ngắt"],
  [
    "lost",
    ["dropped", 60_000],
    "Mất kết nối",
    /^Mất kết nối từ \d\d:\d\d\. Đang tự nối lại, không cần quét lại mã\.$/,
    "Ngắt",
  ],
  [
    "lost-service",
    ["connected", 0, { service_seen_at: new Date(Date.now() - 5 * 60_000) }],
    "Mất kết nối",
    /^Dịch vụ nối Zalo không phản hồi từ \d\d:\d\d( ngày \d\d\/\d\d\/\d{4})?\.$/,
    "Ngắt",
  ],
  [
    "expired",
    ["expired", 60_000],
    "Hết phiên",
    /^Zalo đã kết thúc phiên lúc \d\d:\d\d( ngày \d\d\/\d\d\/\d{4})?\. Quét lại mã để nối tiếp\.$/,
    "Quét lại mã",
  ],
  [
    "disconnected",
    ["disconnected", 60_000],
    "Đã ngắt",
    /^\[Tên\] CompanyAdmin ngắt lúc \d\d:\d\d ngày \d\d\/\d\d\/\d{4}\.$/,
    "Nối Zalo",
  ],
] as const;

const CODE_STATES = [
  ["loading", "Đang lấy mã từ Zalo…", null],
  ["waiting", /^Mã còn dùng được 1 phút \d+ giây$/, null],
  ["scanned", "Đã quét bằng [Tên] Số của sàn. Bấm Đăng nhập trên điện thoại để nối xong.", null],
  ["code-expired", "Mã đã hết hạn.", "Lấy mã mới"],
  ["declined", "Điện thoại đã từ chối đăng nhập.", "Lấy mã mới"],
  ["failed", "Chưa nối được với Zalo.", "Lấy mã mới"],
] as const;

async function axe(page: import("@playwright/test").Page): Promise<string[]> {
  // Colours are read once the dialog has faded in; a spinner never ends and is not waited for.
  await page.waitForFunction(() =>
    document
      .getAnimations()
      .every(
        (a) => a.playState !== "running" || a.effect?.getComputedTiming().endTime === Infinity,
      ),
  );
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .exclude("nextjs-portal")
    .analyze();
  return violations.flatMap((v) => v.nodes.map((n) => `${v.id} ${n.target} ${n.any[0]?.message}`));
}

test("E10 · mọi trạng thái, bốn khổ, sáng và tối", async ({ page }, info) => {
  test.setTimeout(240_000);
  const size = info.project.name;
  if (FRAMES) mkdirSync(FRAMES, { recursive: true });
  const look = async (state: string) => {
    const wide = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(wide, `${state} @${size}: scrolls sideways`).toBeLessThanOrEqual(0);
    for (const scheme of ["light", "dark"] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      expect(await axe(page), `${state} @${size} ${scheme}: axe`).toEqual([]);
      if (FRAMES && (size === "360" || size === "1440"))
        await chupAnh(page, {
          path: join(FRAMES, `${state}-${size}${scheme === "dark" ? "-dark" : ""}.png`),
        });
    }
    await page.emulateMedia({ colorScheme: "light" });
  };
  await signInWithCode(page, w.people.CompanyAdmin.email);
  PICTURE = await page.evaluate(() => {
    const canvas = document.createElement("canvas");
    const [cells, size] = [29, 8];
    canvas.width = canvas.height = cells * size;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#000";
    const corner = (x: number, y: number) =>
      [0, cells - 7].some((cx) =>
        [0, cells - 7].some((cy) => x >= cx && x < cx + 7 && y >= cy && y < cy + 7 && !(cx && cy)),
      );
    for (let y = 0; y < cells; y++)
      for (let x = 0; x < cells; x++)
        if (!corner(x, y) && (x * 7 + y * 13 + x * y) % 5 < 2)
          ctx.fillRect(x * size, y * size, size, size);
    for (const [cx, cy] of [
      [0, 0],
      [cells - 7, 0],
      [0, cells - 7],
    ] as const) {
      ctx.fillRect(cx * size, cy * size, 7 * size, 7 * size);
      ctx.fillStyle = "#fff";
      ctx.fillRect((cx + 1) * size, (cy + 1) * size, 5 * size, 5 * size);
      ctx.fillStyle = "#000";
      ctx.fillRect((cx + 2) * size, (cy + 2) * size, 3 * size, 3 * size);
    }
    return canvas.toDataURL("image/png").split(",")[1]!;
  });

  for (const [state, stored, word, sentence, action] of PAGE_STATES) {
    if (stored) await w.put(...(stored as unknown as Parameters<World["put"]>));
    await openPage(page);
    const row = rowOf(page, "state");
    await expect(row.getByText(word, { exact: true }), `${state} @${size}: word`).toBeVisible();
    await expect(row.getByText(sentence), `${state} @${size}: sentence`).toBeVisible();
    await expect(settings(page).getByRole("button")).toHaveText([action]);
    if (state === "empty") await expect(settings(page).locator("li")).toHaveCount(3);
    await look(state);
  }

  // The dialog, each step as the door would tell it.
  await w.put("expired");
  let step: keyof typeof CODE = "loading";
  await page.route(`**${DOOR}/code{,/watch}`, (route) =>
    route.fulfill({
      json: { attemptId: "00000000-0000-4000-8000-0000000000a1", ...CODE[step]() },
    }),
  );
  await openPage(page);
  for (const [state, sentence, action] of CODE_STATES) {
    step = state;
    await button(page, "Quét lại mã").click();
    await expect(
      dialogOf(page).getByText(sentence).first(),
      `${state} @${size}: sentence`,
    ).toBeVisible();
    if (action) await expect(dialogOf(page).getByRole("button", { name: action })).toBeVisible();
    if (state === "waiting") await expect(picture(page)).toBeVisible();
    await look(state);
    await page.keyboard.press("Escape");
    await expect(dialogOf(page)).toHaveCount(0);
  }

  // The notice, over the first screen.
  await page.goto("/");
  await expect(banner(page)).toContainText("Zalo của sàn hết phiên");
  await look("bao");
});

test("E10 · chỉ bằng bàn phím", async ({ page }, info) => {
  test.skip(info.project.name !== "1440", "the keyboard is measured once, at 1440");
  test.setTimeout(120_000);
  w.startService();
  await signInWithCode(page, w.people.CompanyAdmin.email);
  await openPage(page);
  const reach = async (name: string) => {
    for (let i = 0; i < 80; i++) {
      if (
        await button(page, name)
          .first()
          .evaluate((el) => el === document.activeElement)
      )
        return;
      await page.keyboard.press("Tab");
    }
    throw new Error(`«${name}» is not reached with Tab`);
  };
  await reach("Nối Zalo");
  await page.keyboard.press("Enter");
  await expect(picture(page)).toBeVisible({ timeout: 10_000 });
  await page.keyboard.press("Escape");
  await expect(dialogOf(page)).toHaveCount(0);
  await expect(button(page, "Nối Zalo")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(picture(page)).toBeVisible({ timeout: 10_000 });
  w.zalo.scan("[Tên] Số của sàn");
  w.zalo.confirm();
  await expect(settings(page)).toHaveAttribute("data-state", "connected", { timeout: 5_000 });
  await reach("Ngắt");
  await page.keyboard.press("Enter");
  await expect(button(page, "Giữ kết nối")).toBeFocused();
  await reach("Ngắt");
  await page.keyboard.press("Enter");
  await expect(settings(page)).toHaveAttribute("data-state", "disconnected");
  await until(() => w.keyHash() === null, "key file left", 10_000);
  expect(new URL(page.url()).pathname).toBe(PAGE);
});

// The screen proof's pairs (chung-minh-man.md, «Ảnh cạnh màn mẫu»): this page and the family's reference screen, Hồ sơ
// của tôi, for one company admin of a new company, light, at each width.
test("ảnh cạnh màn mẫu", async ({ page }, info) => {
  const folder = process.env["CANH_ANH"];
  test.skip(!folder, "pictures only when CANH_ANH names a folder");
  mkdirSync(folder!, { recursive: true });
  await signInWithCode(page, w.people.CompanyAdmin.email);
  await w.put("connected");
  for (const [name, href] of [
    ["company-zalo", PAGE],
    ["profile", "/settings/profile"],
  ] as const) {
    await page.goto(href);
    await expect(page.locator('[data-slot="settings-row"]').first()).toBeVisible();
    await chupAnh(page, {
      path: join(folder!, `${name}-${info.project.name}.png`),
      fullPage: true,
    });
  }
});
