// What a trial with the real Zalo stands on, whatever its steps are (rows ZL-8a and ZL-8; each record keeps its own steps and reader): a
// guide in a tab of its own, the log of the service, the commit that really runs, and the lines of the record. A rehearsal has the
// fake Zalo in the person's place. Nothing here says what a page, a message or a number held.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import type { BrowserContext, Page } from "@playwright/test";

import type { Inbox } from "./hop-thu-san";
import { another } from "./hop-thu-san";
import { button, openPage, until, type Service } from "./zalo-san";

export const REHEARSAL = !!process.env["ZALO_DIEN_LAI"];
export const MINUTE = 60_000;
/** How long a person may take, and how long what follows may. */
export const PERSON_MS = REHEARSAL ? 30_000 : 10 * MINUTE;
export const NEXT_MS = REHEARSAL ? 30_000 : 100_000;
const REAL_MAIN = resolve("services/zalo/src/main.ts");
const MARGIN = "font:20px/1.5 system-ui;max-width:36em;margin:2em auto;padding:0 1em";
const BUTTON = "font:inherit;padding:.6em 1.2em";

/** The tab that says what to do next. */
export async function openGuide(context: BrowserContext) {
  const tab = await context.newPage();
  const draw = async (title: string, body: string) => {
    await tab.setContent(
      `<html lang="vi"><body style="${MARGIN}"><h1 style="font-size:28px">${title}</h1>${body}</body></html>`,
    );
    await tab.bringToFront();
  };
  const said = async (): Promise<number> => {
    const answered = tab.locator("body[data-said]");
    await until(async () => (await answered.count()) > 0, "nobody answered", PERSON_MS);
    return Number(await answered.getAttribute("data-said"));
  };
  return {
    /** Which of the answers the person pressed, by its place; a rehearsal gives `pick`. */
    async ask(title: string, what: string, answers: string[], pick = 0): Promise<number> {
      const buttons = answers.map(
        (a, n) =>
          `<p><button style="${BUTTON}" onclick="document.body.dataset.said='${n}'">${a}</button></p>`,
      );
      await draw(title, `<p>${what}</p>${buttons.join("")}`);
      return REHEARSAL ? pick : said();
    },
    /** A number of ten digits, kept in this process and in the scratch database only. */
    async number(title: string, what: string, rehearsed: string): Promise<string> {
      if (REHEARSAL) return rehearsed;
      await draw(
        title,
        `<p>${what}</p><p><input id="so" inputmode="numeric" autocomplete="off" style="font:inherit;padding:.4em" />
         <button style="${BUTTON}"
           onclick="if(/^0[0-9]{9}$/.test(so.value.trim()))document.body.dataset.said='0'">Tiếp</button></p>`,
      );
      await said();
      const number = (await tab.locator("#so").inputValue()).trim();
      await tab.setContent("<p></p>");
      return number;
    },
    /** Tells the person that the trial ends here, and ends it with words of its own. */
    async stop(why: string, what: string): Promise<never> {
      await this.ask("Dừng ở đây", `${what} Bấm «Đóng» rồi nhắn máy, chưa cần chạy lại.`, ["Đóng"]);
      throw new Error(why);
    },
  };
}
export type Guide = Awaited<ReturnType<typeof openGuide>>;

type Event = { at: string; event: string; kind?: string } & Record<string, unknown>;
export const eventsOf = (service: Service, event: string, kind?: string): Event[] =>
  service.output
    .split("\n")
    .filter((line) => line.startsWith("{") && line.endsWith("}"))
    .map((line) => JSON.parse(line) as Event)
    .filter((line) => line.event === event && (!kind || line.kind === kind));

const run = (command: string, ...args: string[]) =>
  execFileSync(command, args, { encoding: "utf8" }).trim();
/** The commit of the folder a process runs in: asked of the process, not taken from where a file lies. */
function commitOf(pid: string): string {
  const folder = run("lsof", "-a", "-p", pid, "-d", "cwd", "-Fn")
    .split("\n")
    .find((line) => line.startsWith("n"))!
    .slice(1);
  return run("git", "-C", folder, "rev-parse", "HEAD");
}
/** The process that answers at this address. */
const answering = (url: string) =>
  run("lsof", "-nP", "-t", `-iTCP:${new URL(url).port}`, "-sTCP:LISTEN").split("\n")[0]!;

export const NOT_THE_TIP = "what runs is not the commit to be graded";
/** The product and the service both run `tip`, or the trial ends before anything is sent. */
export function mustRun(tip: string, product: string, service: Service): void {
  const runs = [commitOf(answering(product)), commitOf(String(service.child.pid))];
  console.log(`sản phẩm ${runs[0]}\ndịch vụ  ${runs[1]}\nđỉnh chấm ${tip}`);
  if (runs.some((commit) => commit !== tip)) throw new Error(NOT_THE_TIP);
}

export const adapterName = (): string =>
  REHEARSAL
    ? "fake"
    : `zca-js@${(JSON.parse(readFileSync("services/zalo/node_modules/zca-js/package.json", "utf8")) as { version: string }).version}`;

export const startReal = (w: Inbox, product: string): Service =>
  REHEARSAL ? w.startService() : w.startService({ MESSAGING_PRODUCT_URL: product }, REAL_MAIN);

/** The admin connects the brokerage's account; the person scans the code. */
export async function connectReal(page: Page, w: Inbox, service: Service): Promise<void> {
  const admin = await another(page.context().browser()!, page, w.people.CompanyAdmin.email, {
    viewport: page.viewportSize(),
  });
  await openPage(admin);
  await admin.bringToFront();
  await button(admin, "Nối Zalo").click();
  if (REHEARSAL) {
    await until(async () => (await w.code())?.step === "waiting", "the code never came");
    w.zalo.scan("[Tên] Số của sàn");
    w.zalo.confirm();
  }
  await until(
    () => eventsOf(service, "connected").length > 0,
    "the brokerage's account was never connected",
    PERSON_MS,
  );
  await w.ready(w.companyId, MINUTE);
  await admin.context().close();
}
