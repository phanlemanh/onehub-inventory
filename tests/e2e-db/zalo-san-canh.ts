// What a company admin and the service go through with the brokerage's Zalo (row ZL-1), one scene for each case of
// _acceptance/noi-zalo-cua-san/evals.yaml that needs a browser, the database and the real service at once. Each scene
// gives its failures a fixed message: _acceptance/noi-zalo-cua-san/rang/pha.pw.ts applies one break to the product
// and asks for that very message. Expected words are written by hand from the contract, never read from the code.
import { cpSync, readdirSync, rmSync } from "node:fs";
import { join } from "node:path";

import { expect, type Browser, type Page } from "@playwright/test";

import { tempDir } from "../support/temp-dir";
import { signInWithCode } from "./dang-nhap-vai";
import {
  askForCode,
  banner,
  button,
  connect,
  dialogOf,
  DOOR,
  enter,
  modeOf,
  openPage,
  PAGE,
  picture,
  ROLES,
  rowOf,
  seenIn,
  settings,
  sleep,
  until,
  type Role,
  type World,
} from "./zalo-san";
import { pressAnswer } from "../e2e/dung-yen";

export type Scene = {
  eval: "E1" | "E2" | "E3" | "E4" | "E5" | "E6" | "E7" | "E8";
  run(page: Page, w: World, browser: Browser): Promise<void>;
  /** Longer than the suite's own limit. */
  ms?: number;
  /** Waits minutes on the real clock: runs only through chay.sh, never on CI. */
  slow?: boolean;
};

const NAME = "[Tên] Số của sàn";
const INSTANCE = "00000000-0000-4000-8000-0000000000e2";

async function noImageLeft(w: World): Promise<void> {
  const { rows } = await w.owner.query(
    "select 1 from messaging_channel_codes where image is not null",
  );
  expect(rows, "code image left").toHaveLength(0);
}

/** What a scan that comes to nothing must leave as it was. */
async function standing(w: World) {
  const row = await w.row();
  return {
    state: row?.state ?? "new",
    generation: row?.generation ?? 0,
    account: row?.["account_name"] ?? null,
    key: w.keyHash(),
  };
}

/** A page that already shows «Hết phiên», as after a session that ended. */
async function expiredPage(page: Page, w: World): Promise<void> {
  await w.put("expired");
  await enter(page, w);
  await expect(settings(page)).toHaveAttribute("data-state", "expired");
}

const shows = (page: Page, line: string) =>
  expect(dialogOf(page).getByText(line, { exact: true }).first()).toBeVisible({ timeout: 10_000 });

async function connectOnPage(
  page: Page,
  w: World,
  label: "Nối Zalo" | "Quét lại mã",
  name: string,
): Promise<void> {
  await askForCode(page, label);
  w.zalo.scan(name);
  await shows(page, `Đã quét bằng ${name}. Bấm Đăng nhập trên điện thoại để nối xong.`);
  w.zalo.confirm();
  await expect(settings(page), "still connecting").toHaveAttribute("data-state", "connected", {
    timeout: 5_000,
  });
  await expect(dialogOf(page)).toHaveCount(0);
  await expect(rowOf(page, "state")).toContainText("Đã nối");
  await expect(rowOf(page, "account")).toContainText(name);
}

export const SCENES = {
  "nối bằng quét mã": {
    eval: "E1",
    async run(page, w) {
      w.startService();
      await enter(page, w);
      await expect(rowOf(page, "state")).toContainText("Sàn chưa nối số Zalo nào.");
      await connectOnPage(page, w, "Nối Zalo", NAME);
      await expect(rowOf(page, "connected-by")).toContainText(w.people.CompanyAdmin.name);
      await expect(rowOf(page, "connected-by")).toContainText(
        new Intl.DateTimeFormat("en-GB", {
          timeZone: "Asia/Ho_Chi_Minh",
          hour: "2-digit",
          minute: "2-digit",
        }).format((await w.row())!["connected_at"] as Date),
      );
      await noImageLeft(w);
    },
  },

  "quét lại bằng số khác": {
    eval: "E1",
    async run(page, w) {
      w.startService();
      await expiredPage(page, w);
      await connectOnPage(page, w, "Quét lại mã", "[Tên] Số mới");
      await noImageLeft(w);
    },
  },

  "mã hết hạn": {
    eval: "E2",
    async run(page, w) {
      w.startService();
      await expiredPage(page, w);
      const before = await standing(w);
      const first = await askForCode(page, "Quét lại mã");
      w.zalo.expireCode();
      await shows(page, "Mã đã hết hạn.");
      await noImageLeft(w);
      await button(page, "Lấy mã mới").click();
      await expect(picture(page)).toBeVisible({ timeout: 10_000 });
      expect(await picture(page).getAttribute("src"), "same code again").not.toBe(first);
      expect(await standing(w)).toEqual(before);
    },
  },

  "từ chối trên điện thoại": {
    eval: "E2",
    async run(page, w) {
      w.startService();
      await expiredPage(page, w);
      const before = await standing(w);
      await askForCode(page, "Quét lại mã");
      w.zalo.scan(NAME);
      w.zalo.decline();
      await shows(page, "Điện thoại đã từ chối đăng nhập.");
      await expect(button(page, "Lấy mã mới")).toBeVisible();
      await noImageLeft(w);
      expect(await standing(w)).toEqual(before);
    },
  },

  "chưa nối lần nào mà quét không thành": {
    eval: "E2",
    async run(page, w) {
      const service = w.startService();
      await enter(page, w);
      await askForCode(page, "Nối Zalo");
      w.zalo.expireCode();
      await shows(page, "Mã đã hết hạn.");
      await button(page, "Lấy mã mới").click();
      await expect(picture(page)).toBeVisible({ timeout: 10_000 });
      await w.kill(service);
      await page.reload();
      await sleep(10_500);
      await openPage(page);
      await noImageLeft(w);
      expect(await standing(w)).toEqual({ state: "new", generation: 0, account: null, key: null });
      await expect(settings(page)).toHaveAttribute("data-state", "new");
    },
  },

  "đóng hộp": {
    eval: "E2",
    async run(page, w) {
      w.startService();
      await expiredPage(page, w);
      const before = await standing(w);
      await askForCode(page, "Quét lại mã");
      const { id: attemptId } = (await w.code())!;
      await page.keyboard.press("Escape");
      await expect(dialogOf(page)).toHaveCount(0);
      await until(async () => (await w.code())!.step === "cancelled", "the scan was not given up");
      await until(() => !w.zalo.codeOpen(), "the service kept the code");
      // The phone was quicker than the cancellation: the sign-in arrives after it.
      const { instance } = w.line.last();
      const late = await w.say({
        instance,
        attempts: [{ attemptId, step: "connected", name: NAME }],
      });
      expect(late.status).toBe(200);
      expect((await standing(w)).state, "closed attempt connected").toBe(before.state);
      expect(await standing(w)).toEqual(before);
      await noImageLeft(w);
    },
  },

  "đăng nhập xong mà lần quét đã bỏ": {
    eval: "E2",
    async run(page, w) {
      w.startService();
      await expiredPage(page, w);
      const before = await standing(w);
      await askForCode(page, "Quét lại mã");
      w.line.cut();
      w.zalo.confirm();
      await until(() => w.zalo.openConnections() === 1, "the sign-in did not finish");
      await sleep(1_000);
      expect(w.keyHash(), "key written for a dropped attempt").toBeNull();
      await page.keyboard.press("Escape");
      await sleep(10_500);
      w.line.restore();
      await until(() => w.zalo.openConnections() === 0, "the dropped sign-in stayed open");
      expect(await standing(w)).toEqual(before);
      await noImageLeft(w);
    },
  },

  "dịch vụ tắt": {
    eval: "E2",
    async run(page, w) {
      await expiredPage(page, w);
      const before = await standing(w);
      const from = Date.now();
      await button(page, "Quét lại mã").click();
      await shows(page, "Đang lấy mã từ Zalo…");
      await until(async () => !!(await w.code()), "the press asked for nothing");
      const old = (await w.code())!.id;
      await expect(dialogOf(page).getByText("Dịch vụ nối Zalo chưa chạy.")).toBeVisible({
        timeout: 26_000,
      });
      const waited = (Date.now() - from) / 1_000;
      expect(waited).toBeGreaterThanOrEqual(19.5);
      expect(waited).toBeLessThanOrEqual(25.5);
      await button(page, "Thử lại").click();
      await shows(page, "Đang lấy mã từ Zalo…");
      await until(async () => (await w.code())!.step === "asking", "the retry asked for nothing");
      // The code of the first press comes after all, from the instance that has the channel now.
      await w.say({ instance: INSTANCE });
      await w.say({
        instance: INSTANCE,
        attempts: [{ attemptId: old, step: "waiting", image: "iVBORw0KGgo=" }],
      });
      await sleep(3_000);
      await expect(picture(page), "late code of the first press shown").toHaveCount(0);
      expect(await standing(w)).toEqual(before);
      await noImageLeft(w);
    },
  },

  "hai quản trị sàn": {
    eval: "E2",
    async run(page, w, browser) {
      w.startService();
      const other = await w.person("CompanyAdmin", "Quản trị hai");
      await expiredPage(page, w);
      const context = await browser.newContext();
      const second = await context.newPage();
      try {
        await signInWithCode(second, other.email);
        await openPage(second);
        const [one, two] = [
          await askForCode(page, "Quét lại mã"),
          await askForCode(second, "Quét lại mã"),
        ];
        expect(two, "two people, two codes").toBe(one);
        await page.keyboard.press("Escape");
        await sleep(12_000);
        expect((await w.code())!.step, "cancelled while someone watches").toBe("waiting");
        w.zalo.scan(NAME);
        w.zalo.confirm();
        await expect(settings(second), "still connecting").toHaveAttribute(
          "data-state",
          "connected",
          { timeout: 5_000 },
        );
      } finally {
        await context.close();
      }
    },
  },

  "dịch vụ chết lúc mã đang mở": {
    eval: "E2",
    async run(page, w) {
      const service = w.startService();
      await expiredPage(page, w);
      const before = await standing(w);
      await askForCode(page, "Quét lại mã");
      await w.kill(service);
      await page.keyboard.press("Escape");
      await sleep(10_500);
      await openPage(page);
      await noImageLeft(w);
      expect(await standing(w)).toEqual(before);
    },
  },

  "tin tới": {
    eval: "E3",
    ms: 150_000,
    async run(page, w) {
      const marker = "chuoi-danh-dau-noi-dung";
      const said = "chuoi-cua-mot-nguoi";
      w.startService();
      await enter(page, w);
      await connect(page, w);
      await openPage(page);
      await expect(rowOf(page, "last-message")).toContainText("Chưa có");
      const calls = w.line.bodies.length;
      w.zalo.message({ group: true, text: marker });
      await until(() => w.line.bodies.length >= calls + 2, "the service stopped calling");
      expect((await w.row())!["last_message_at"], "group message counted").toBeNull();
      w.zalo.message({ text: said, from: "person-1" });
      // No reload: the page asks by itself.
      await expect(rowOf(page, "last-message"), "last message not shown").not.toContainText(
        "Chưa có",
        { timeout: 60_000 },
      );
      expect(await seenIn(w, marker), "content seen in").toEqual([]);
      // What one person writes is kept since row ZL-2, and is nowhere else.
      expect(await seenIn(w, said), "a person's words seen in").toEqual(["database", "calls"]);
    },
  },

  "dừng 5 giây rồi chạy lại": {
    eval: "E4",
    ms: 150_000,
    async run(page, w) {
      const first = w.startService();
      await enter(page, w);
      await connect(page, w);
      await w.kill(first);
      await until(() => w.zalo.openConnections() === 0, "the killed service left a connection");
      await sleep(5_000);
      w.startService();
      await until(
        () => w.zalo.openConnections() === 1,
        "not connected within 60 seconds of the restart",
        60_000,
      );
      await until(
        () => w.line.last().channels[0]?.state === "open",
        "not reported open after the restart",
      );
      await openPage(page);
      await expect(settings(page)).toHaveAttribute("data-state", "connected");
      expect(w.zalo.codesGiven()).toBe(1);
      expect(w.zalo.maxOpen()).toBe(1);
    },
  },

  "rớt mạng rồi có lại": {
    eval: "E4",
    ms: 150_000,
    async run(page, w) {
      w.startService();
      await enter(page, w);
      await connect(page, w);
      const key = w.keyHash();
      const from = Date.now();
      w.zalo.drop();
      await w.reaches("dropped", "the loss was not reported");
      const since = (await w.row())!["state_at"] as Date;
      expect(Math.abs(since.getTime() - from)).toBeLessThan(3_000);
      const calls = w.line.bodies.length;
      // Three reports, and longer than the two refusals that would end a session.
      await until(() => w.line.bodies.length >= calls + 3, "the service stopped calling", 30_000);
      await sleep(Math.max(0, from + 20_000 - Date.now()));
      const row = (await w.row())!;
      expect(row.state, "session dropped on network error").toBe("dropped");
      expect(row["state_at"], "the time of the loss moved").toEqual(since);
      await openPage(page);
      await expect(rowOf(page, "state")).toContainText("Đang tự nối lại, không cần quét lại mã.");
      w.zalo.restore();
      await w.reaches("connected", "not connected within 60 seconds of the network", 60_000);
      expect(w.keyHash()).toBe(key);
      expect(w.zalo.codesGiven()).toBe(1);
    },
  },

  "lần nối lại bị treo": {
    eval: "E4",
    ms: 150_000,
    async run(page, w) {
      w.startService();
      await enter(page, w);
      await connect(page, w);
      w.zalo.drop();
      await w.reaches("dropped", "the loss was not reported");
      w.zalo.hangNextLogin();
      w.zalo.restore();
      await w.reaches("connected", "reconnect never retried", 60_000);
      expect(w.zalo.codesGiven()).toBe(1);
    },
  },

  "bản dịch vụ thứ hai": {
    eval: "E4",
    ms: 150_000,
    async run(page, w) {
      w.startService();
      await enter(page, w);
      await connect(page, w);
      // The folder copied to another machine: the same key under another name.
      const copy = tempDir("zalo-e2e-hai-");
      for (const name of readdirSync(w.dir))
        if (name.endsWith(".key") || name === "key-check")
          cpSync(join(w.dir, name), join(copy, name));
      const calls = w.line.bodies.length;
      w.startService({ ZALO_DATA_DIR: copy });
      await until(() => w.line.bodies.length >= calls + 8, "the services stopped calling", 60_000);
      expect(new Set(w.line.bodies.slice(calls).map((b) => JSON.parse(b).instance)).size).toBe(2);
      expect(w.zalo.maxOpen(), "two connections at once").toBe(1);
      expect((await w.row())!.state).toBe("connected");
      rmSync(copy, { recursive: true, force: true });
    },
  },

  "bản đang giữ mất đường tới sản phẩm": {
    eval: "E4",
    ms: 260_000,
    slow: true,
    async run(page, w) {
      w.startService();
      await enter(page, w);
      await connect(page, w);
      const copy = tempDir("zalo-e2e-hai-");
      for (const name of readdirSync(w.dir))
        if (name.endsWith(".key") || name === "key-check")
          cpSync(join(w.dir, name), join(copy, name));
      const from = Date.now();
      w.line.cut();
      // The second one still reaches the product.
      w.startService({ ZALO_DATA_DIR: copy, MESSAGING_PRODUCT_URL: new URL(page.url()).origin });
      let closedAfter: number | null = null;
      await until(
        () => {
          if (closedAfter === null && w.zalo.openConnections() === 0)
            closedAfter = Date.now() - from;
          return w.zalo.opened() >= 2;
        },
        "the second service never took over",
        140_000,
      );
      expect(w.zalo.maxOpen(), "two connections at once").toBe(1);
      expect(closedAfter ?? Infinity).toBeLessThanOrEqual(77_000);
      rmSync(copy, { recursive: true, force: true });
    },
  },

  "dừng 3 phút rồi chạy lại": {
    eval: "E4",
    ms: 420_000,
    slow: true,
    async run(page, w) {
      const first = w.startService();
      await enter(page, w);
      await connect(page, w);
      await openPage(page);
      const from = Date.now();
      await w.kill(first);
      const seen = (await w.row())!["service_seen_at"] as Date;
      await expect(settings(page), "the loss was not shown within 150 seconds").toHaveAttribute(
        "data-state",
        "lost",
        { timeout: 150_000 },
      );
      const time = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Asia/Ho_Chi_Minh",
        hour: "2-digit",
        minute: "2-digit",
      }).format(seen);
      await expect(rowOf(page, "state")).toContainText(
        `Dịch vụ nối Zalo không phản hồi từ ${time}.`,
      );
      await sleep(Math.max(0, from + 180_000 - Date.now()));
      w.startService();
      await expect(settings(page), "not connected within 60 seconds").toHaveAttribute(
        "data-state",
        "connected",
        { timeout: 60_000 },
      );
      expect(w.zalo.codesGiven()).toBe(1);
      expect(w.zalo.maxOpen()).toBe(1);
    },
  },

  ...expiries(),

  "lời báo chỉ cho quản trị sàn": {
    eval: "E5",
    ms: 240_000,
    async run(_page, w, browser) {
      await w.put("expired");
      const seen = {} as Record<Role, { notices: number; asked: number }>;
      for (const role of ROLES) {
        const context = await browser.newContext();
        const own = await context.newPage();
        let asked = 0;
        own.on("request", (r) => void (new URL(r.url()).pathname === DOOR && asked++));
        await signInWithCode(own, w.people[role].email);
        await own.clock.install();
        await own.goto("/");
        await expect(own.locator("html[data-hydrated]")).toBeAttached();
        await own.clock.fastForward(61_000);
        await own.waitForTimeout(1_500);
        seen[role] = { notices: await banner(own).count(), asked: Math.min(asked, 1) };
        await context.close();
      }
      const none = { notices: 0, asked: 0 };
      for (const role of ["ListAgent", "BuyerAgent", "TeamLead"] as const)
        expect(seen[role], `${role} is told`).toEqual(none);
      expect(seen.CompanyAdmin).toEqual({ notices: 1, asked: 1 });
    },
  },

  "mất kết nối 9 và 11 phút": {
    eval: "E5",
    ms: 120_000,
    async run(page, w) {
      await w.put("dropped", 9 * 60_000);
      await signInWithCode(page, w.people.CompanyAdmin.email);
      await page.clock.install();
      await page.goto("/");
      await expect(page.locator("html[data-hydrated]")).toBeAttached();
      await page.waitForTimeout(1_500);
      await expect(banner(page), "told after 9 minutes").toHaveCount(0);
      await w.put("dropped", 11 * 60_000);
      await page.clock.fastForward(61_000);
      await expect(banner(page)).toContainText("Zalo của sàn mất kết nối");
    },
  },

  "giữ kết nối rồi ngắt": {
    eval: "E6",
    ms: 120_000,
    async run(page, w) {
      const first = w.startService();
      await enter(page, w);
      await connect(page, w);
      await openPage(page);
      const before = await standing(w);
      await button(page, "Ngắt").click();
      await expect(button(page, "Giữ kết nối")).toBeFocused();
      await button(page, "Giữ kết nối").click();
      await expect(button(page, "Giữ kết nối")).toHaveCount(0);
      expect(await standing(w)).toEqual(before);

      await button(page, "Ngắt").click();
      await pressAnswer(
        page
          .locator('[data-slot="confirm-change"]')
          .getByRole("button", { name: "Ngắt", exact: true }),
      );
      await expect(settings(page)).toHaveAttribute("data-state", "disconnected");
      await expect(rowOf(page, "state")).toContainText(`${w.people.CompanyAdmin.name} ngắt lúc`);
      await until(() => w.keyHash() === null, "key file left", 10_000);
      await until(() => w.zalo.openConnections() === 0, "connection left open", 10_000);
      const off = await w.row();
      expect(off!["account_name"]).toBeNull();

      await w.kill(first);
      const opened = w.zalo.opened();
      const calls = w.line.bodies.length;
      w.startService();
      await until(() => w.line.bodies.length >= calls + 2, "the service stopped calling");
      expect(w.zalo.opened()).toBe(opened);
    },
  },

  "ngắt lúc dịch vụ dừng": {
    eval: "E6",
    ms: 120_000,
    async run(page, w) {
      const first = w.startService();
      await enter(page, w);
      await connect(page, w);
      await w.kill(first);
      await openPage(page);
      await button(page, "Ngắt").click();
      await pressAnswer(
        page
          .locator('[data-slot="confirm-change"]')
          .getByRole("button", { name: "Ngắt", exact: true }),
      );
      await expect(settings(page)).toHaveAttribute("data-state", "disconnected", {
        timeout: 5_000,
      });

      // The last report of the connection that was ended comes once more.
      const off = (await w.row())!;
      const { instance } = w.line.last();
      const channels = [
        { channelId: off.id, generation: off.generation, state: "open" as const, sinceMs: 1_000 },
      ];
      expect((await w.say({ instance, channels })).status).toBe(200);
      expect((await w.row())!.state, "late report revived channel").toBe("disconnected");
      expect((await w.row())!["disconnected_at"]).toEqual(off["disconnected_at"]);

      const opened = w.zalo.opened();
      await button(page, "Nối Zalo").click();
      const again = w.startService();
      await expect(picture(page)).toBeVisible({ timeout: 20_000 });
      const [removed, created] = ["key-removed", "code-created"].map((e) =>
        again.output.indexOf(e),
      );
      expect(removed, "key file left").toBeGreaterThan(-1);
      expect(removed!).toBeLessThan(created!);
      expect(w.zalo.opened(), "connected before asking").toBe(opened);
    },
  },

  "ngắt lúc đang quét lại": {
    eval: "E6",
    async run(page, w) {
      w.startService();
      await expiredPage(page, w);
      await askForCode(page, "Quét lại mã");
      const { id: attemptId } = (await w.code())!;
      expect((await page.request.post(`${DOOR}/disconnect`, { data: {} })).status()).toBe(200);
      await until(() => !w.zalo.codeOpen(), "the scan went on after the disconnection");
      // The phone was quicker than the disconnection: the sign-in arrives after it.
      const { instance } = w.line.last();
      const late = await w.say({
        instance,
        attempts: [{ attemptId, step: "connected", name: NAME }],
      });
      expect(late.status).toBe(200);
      expect((await w.row())!.state, "late sign-in revived channel").toBe("disconnected");
      expect((await w.row())!["account_name"]).toBeNull();
      await noImageLeft(w);
    },
  },

  "ai mở được màn": {
    eval: "E7",
    ms: 240_000,
    async run(_page, w, browser) {
      await w.put("connected");
      const before = await w.row();
      const seen: Record<string, unknown> = {};
      const other = (
        await w.owner.query<{ id: string }>(
          "insert into companies (name) values ('[Sàn ZL khác]') returning id",
        )
      ).rows[0]!.id;
      const people = [
        ...ROLES.filter((r) => r !== "CompanyAdmin").map((r) => [r, w.people[r]] as const),
        ["other", await w.person("CompanyAdmin", "Sàn khác", other)] as const,
        ["CompanyAdmin", w.people.CompanyAdmin] as const,
      ];
      for (const [who, person] of people) {
        const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
        const own = await context.newPage();
        await signInWithCode(own, person.email);
        await own.goto("/settings/appearance");
        const nav = own.locator('nav[aria-label="Cài đặt"]').filter({ visible: true }).first();
        await expect(nav).toBeVisible();
        const entry = await nav.locator(`a[href="${PAGE}"]`).count();
        await own.goto(PAGE);
        await expect(
          own.locator('[data-slot="channel-settings"], [data-slot="page-state"]').first(),
        ).toBeVisible();
        const state = await settings(own)
          .getAttribute("data-state", { timeout: 500 })
          .catch(() => null);
        const refused = await own.getByText("Không đủ quyền").count();
        const doors = [
          (await own.request.get(DOOR)).status(),
          // The company admin's own doors that write are the subject of the other scenes.
          ...(who === "CompanyAdmin" || who === "other"
            ? []
            : [
                (await own.request.post(`${DOOR}/code`, { data: { fresh: true } })).status(),
                (
                  await own.request.post(`${DOOR}/code/watch`, { data: { attemptId: INSTANCE } })
                ).status(),
                (await own.request.post(`${DOOR}/disconnect`, { data: {} })).status(),
              ]),
        ];
        seen[who] = { entry, state, refused: refused > 0, doors };
        await context.close();
      }
      const no = { entry: 0, state: null, refused: true, doors: [403, 403, 403, 403] };
      expect(seen).toEqual({
        ListAgent: no,
        BuyerAgent: no,
        TeamLead: no,
        other: { entry: 1, state: "new", refused: false, doors: [200] },
        CompanyAdmin: { entry: 1, state: "connected", refused: false, doors: [200] },
      });
      expect(await w.row()).toEqual(before);
    },
  },

  "chìa phiên không lộ": {
    eval: "E8",
    ms: 200_000,
    async run(page, w) {
      const name = "[Tên] Dau danh so";
      const first = w.startService();
      await enter(page, w);
      const image = (await askForCode(page, "Nối Zalo")).split(",")[1]!;
      w.zalo.scan(name);
      const session = w.zalo.confirm();
      await w.reaches("connected", "still connecting", 8_000);
      await until(() => w.keyHash() !== null, "no key file after connecting");
      const secret = async (when: string) => {
        for (const [what, marker] of [
          ["session", session],
          ["session key", w.secret],
          ["service key", process.env["E2E_SERVICE_KEY"]!],
        ] as const)
          expect(await seenIn(w, marker), `${what} seen (${when}) in`).toEqual([]);
        for (const marker of [image, name])
          for (const place of ["log", "files"] as const)
            expect(await seenIn(w, marker), `code or name seen (${when})`).not.toContain(place);
      };
      await secret("connected");
      expect(modeOf(w.keyFile)).toBe("600");

      // The library throws with the session in its text, and nobody catches it.
      await w.kill(first);
      const broken = w.startService({ FAKE_CRASH: `answer ${session}` });
      expect(await broken.ended).toBe(1);
      await secret("after a crash");

      w.startService();
      await until(() => w.zalo.openConnections() === 1, "not connected after the restart");
      await until(() => w.line.last().channels[0]?.state === "open", "not reported open");
      w.zalo.refuse();
      await w.reaches("expired", "the refused session did not end", 60_000);
      await until(() => w.keyHash() === null, "key file left", 10_000);
      await secret("expired");

      expect((await page.request.post(`${DOOR}/disconnect`, { data: {} })).status()).toBe(200);
      await secret("disconnected");
    },
  },
} as const satisfies Record<string, Scene>;

/** The three ways a session ends, each seen from the inventory without a reload, then put right by a new scan. */
function expiries(): Record<`hết phiên · ${string}`, Scene> {
  const cases = {
    "chìa bị từ chối": [
      "refuse",
      /^Zalo đã kết thúc phiên lúc \d\d:\d\d\. Quét lại mã để nối tiếp\.$/,
    ],
    "bị đăng xuất": [
      "kick",
      /^Phiên này đã bị đăng xuất khỏi Zalo lúc \d\d:\d\d\. Quét lại mã để nối tiếp\.$/,
    ],
    "mở ở nơi khác": [
      "openElsewhere",
      /^Số này được mở ở Zalo trên máy tính hoặc trình duyệt lúc \d\d:\d\d\. Quét lại mã để nối tiếp\.$/,
    ],
  } as const;
  return Object.fromEntries(
    Object.entries(cases).map(([title, [end, sentence]]) => [
      `hết phiên · ${title}`,
      {
        eval: "E5",
        ms: 180_000,
        async run(page, w) {
          const first = w.startService();
          await signInWithCode(page, w.people.CompanyAdmin.email);
          await connect(page, w);
          await page.clock.install();
          await page.goto("/");
          await expect(page.locator("html[data-hydrated]")).toBeAttached();
          await expect(banner(page)).toHaveCount(0);
          await page.evaluate(() => void ((window as { here?: boolean }).here = true));
          w.zalo[end]();
          await w.reaches("expired", "the ended session was not told", 40_000);
          const tried = w.zalo.tried();
          await page.clock.fastForward(61_000);
          await expect(banner(page), "no notice").toContainText("Zalo của sàn hết phiên");
          expect(await page.evaluate(() => (window as { here?: boolean }).here)).toBe(true);

          // Restarted while it is over: nothing is opened, and nothing tries again.
          await w.kill(first);
          const calls = w.line.bodies.length;
          w.startService();
          await until(
            () => w.line.bodies.length >= calls + 3,
            "the service stopped calling",
            30_000,
          );
          expect(w.zalo.tried(), "reconnected after expiry").toBe(tried);
          expect(w.keyHash(), "key file left after expiry").toBeNull();

          await banner(page).getByRole("button", { name: "Quét lại mã" }).click();
          await page.waitForURL((u) => u.pathname === PAGE);
          await expect(rowOf(page, "state")).toContainText("Hết phiên");
          await expect(banner(page), "told twice on its own page").toHaveCount(0);
          await expect(
            rowOf(page, "state").getByText(sentence),
            "another reason shown",
          ).toBeVisible();
          await connectOnPage(page, w, "Quét lại mã", NAME);
          await page.goto("/");
          await expect(page.locator("html[data-hydrated]")).toBeAttached();
          await page.clock.fastForward(61_000);
          await expect(banner(page), "notice left after a new scan").toHaveCount(0);
        },
      } satisfies Scene,
    ]),
  ) as Record<`hết phiên · ${string}`, Scene>;
}
