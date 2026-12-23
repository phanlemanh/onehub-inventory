// The trial thu-that.mjs starts. The browser shows the product in one tab and what to do next in another. Each step is
// written when it was seen: by the service (its own log), on the screen, or told by the person.
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";

import { expect, test, type Page } from "@playwright/test";
import pg from "pg";

import { DB_URL } from "../../../playwright.db.config";
import { signInWithCode } from "../../../tests/e2e-db/dang-nhap-vai";
import { eventsOf } from "./nhat-ky.mjs";
import {
  banner,
  makeWorld,
  openPage,
  rowOf,
  settings,
  until,
  type Service,
} from "../../../tests/e2e-db/zalo-san";

const FILE = resolve("_acceptance/noi-zalo-cua-san/evidence/thu-that.jsonl");
const REAL_MAIN = resolve("services/zalo/src/main.ts");
const MINUTES = 60_000;

/** A tab that says what to do and waits until the person says it is done. */
async function tell(tab: Page, title: string, what: string, done?: string): Promise<void> {
  await tab.setContent(
    `<html lang="vi"><body style="font:20px/1.5 system-ui;max-width:36em;margin:3em auto">
     <h1 style="font-size:28px">${title}</h1><p>${what}</p>
     ${done ? `<button style="font:inherit;padding:.6em 1.2em" onclick="document.body.dataset.done='1'">${done}</button>` : ""}
     </body></html>`,
  );
  await tab.bringToFront();
  if (done) await expect(tab.locator("body[data-done]")).toBeAttached({ timeout: 10 * MINUTES });
}

test("thử thật", async ({ page, context, baseURL }) => {
  test.setTimeout(60 * MINUTES);
  const owner = new pg.Client({ connectionString: DB_URL });
  await owner.connect();
  const w = await makeWorld(owner, baseURL!);
  const { version } = JSON.parse(
    readFileSync("services/zalo/node_modules/zca-js/package.json", "utf8"),
  ) as { version: string };
  const commit = execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim();
  const lines: { at: string }[] = [];
  const note = (step: string, source: "service" | "screen" | "person", at = new Date()) =>
    void lines.push({
      step,
      at: at.toISOString(),
      source,
      adapter: `zca-js@${version}`,
      env: "trial",
      commit,
    } as { at: string });
  /** Copies an event of the service's log, with the time the service gave it. */
  const logged = async (service: Service, event: string, step: string, ms: number) => {
    const find = () => eventsOf(service.output, event)[0];
    await until(() => !!find(), `the service never logged ${event}`, ms);
    note(step, "service", new Date(find()!));
  };
  const guide = await context.newPage();
  try {
    await tell(
      guide,
      "Trước khi bắt đầu",
      "Dùng một số Zalo thử, chưa nối ở hệ thống nào khác. Bài thử mất khoảng 10 phút. Khi nào cần bạn làm gì, thẻ này sẽ hiện lên.",
      "Bắt đầu",
    );
    const start = () => w.startService({ MESSAGING_PRODUCT_URL: baseURL! }, REAL_MAIN);
    const first = start();
    await signInWithCode(page, w.people.CompanyAdmin.email);
    await openPage(page);
    await page.bringToFront();
    await page.getByRole("button", { name: "Nối Zalo", exact: true }).click();
    await logged(first, "connected", "connected", 10 * MINUTES);
    await expect(settings(page)).toHaveAttribute("data-state", "connected", { timeout: 60_000 });
    note("connected-shown", "screen");

    await tell(
      guide,
      "Gửi một tin tới số này",
      "Đã nối. Giờ dùng một điện thoại khác, nhắn một tin bất kỳ tới số Zalo thử. Vừa gửi xong thì bấm nút dưới đây.",
      "Tôi vừa gửi tin",
    );
    note("message-sent", "person");
    await page.bringToFront();
    await expect(rowOf(page, "last-message")).not.toContainText("Chưa có", { timeout: 60_000 });
    note("inbound-shown", "screen");

    await tell(guide, "Máy đang thử tự nối lại", "Đã thấy tin tới. Giờ bạn không cần làm gì, chờ khoảng ba phút.");
    await w.kill(first);
    note("service-stopped", "service");
    // The page keeps «Đã nối» for 90 seconds after the service falls silent. Only once it says the connection is lost
    // can «Đã nối» on the screen come from the service that started again.
    await until(
      async () => {
        await openPage(page);
        return (await settings(page).getAttribute("data-state")) === "lost";
      },
      "the page never showed the lost connection",
      4 * MINUTES,
    );
    note("lost-shown", "screen");
    const second = start();
    await logged(second, "connected", "reconnected", 5 * MINUTES);
    await until(
      async () => {
        await openPage(page);
        return (await settings(page).getAttribute("data-state")) === "connected";
      },
      "the page never showed the connection again",
      2 * MINUTES,
    );
    note("connected-shown", "screen");

    await page.goto("/");
    await tell(
      guide,
      "Kết thúc phiên từ điện thoại",
      "Đã tự nối lại, không cần quét mã. Giờ trên điện thoại giữ số thử: mở Zalo, vào Cài đặt › Tài khoản và bảo mật › Quản lý các thiết bị, đăng xuất thiết bị vừa nối. Xong thì chờ tới khi thẻ này ghi «Xong», có thể mất hơn một phút; đừng bấm gì ở thẻ sản phẩm.",
    );
    await logged(second, "expired", "expired", 15 * MINUTES);
    await page.bringToFront();
    // The Zalo page says it itself and shows no notice there: whoever opened it meanwhile is taken back to the inventory.
    const place = new URL(page.url()).pathname;
    if (place !== "/") await page.goto("/");
    await expect(banner(page), `no notice; the product was left on ${place}`).toContainText(
      "Zalo của sàn hết phiên",
      { timeout: 90_000 },
    );
    note("notice-shown", "screen");
    // Every code either service asked Zalo for: none may stand between the stop and the reconnection.
    for (const { output } of [first, second])
      for (const at of eventsOf(output, "code-created"))
        note("code-created", "service", new Date(at));
    lines.sort((a, b) => a.at.localeCompare(b.at));
    mkdirSync(dirname(FILE), { recursive: true });
    writeFileSync(`${FILE}.tmp`, `${lines.map((l) => JSON.stringify(l)).join("\n")}\n`);
    renameSync(`${FILE}.tmp`, FILE);
    await tell(guide, "Xong", "Đã thấy lời báo hết phiên. Bài thử đạt. Bạn có thể đóng cửa sổ này.", "Đóng");
  } finally {
    await w.stop();
    await owner.end();
  }
});
