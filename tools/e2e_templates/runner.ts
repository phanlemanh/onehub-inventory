// The runner of the register-driven suite (roadmap row 1f): opens a page, waits until it is ready, then hands it to
// a recipe. Recipes never open pages, so every case waits for the same "ready" before it touches anything.
import { expect, type Page } from "@playwright/test";

import { pageReady } from "../../tests/e2e/sua-trang";

import { pinned, pushedOut, SESSION_ID, type Break, type Ctx, type Recipe } from "./recipes";
import type { Mode } from "./register";

/** Skip reason of a screen that sent the browser to sign-in during the signed-out run (roadmap row 1r, AC-4). */
export const GIAO = "can dang nhap — do o luot co phien";

/** What a case did: measured the screen, or handed it to the signed-in run (signed-out run only). */
export type Outcome = "do" | "giao";

/** Base of a case: everything of the context but the page and the error list, plus the run it belongs to. */
export type Base = Omit<Ctx, "page" | "errors"> & { mode?: Mode };

/**
 * Follow a redirect the server decided after it began streaming the page: Next then writes
 * `<meta id="__next-page-redirect" http-equiv="refresh" content="1;url=…">` and the browser moves a moment later.
 * Waits until the address is the redirect's target; does nothing when the page carries no such redirect.
 */
export async function followRedirect(page: Page): Promise<void> {
  let content: string | null;
  try {
    content = await page.evaluate(
      () => document.getElementById("__next-page-redirect")?.getAttribute("content") ?? null,
    );
  } catch (err) {
    // The redirect fired while the page was being read: the browser is already on its way to the target.
    if (!String(err).includes("Execution context was destroyed")) throw err;
    await page.waitForLoadState("domcontentloaded");
    return;
  }
  const target = content?.match(/url=(.+)$/i)?.[1];
  if (!target) return;
  const path = new URL(target, page.url()).pathname;
  await page.waitForURL((u) => u.pathname === path, { timeout: 30_000 });
}

/** The page was sent to the sign-in page instead of the route it opened. */
export function sentToSignIn(page: Page, route: string): boolean {
  return new URL(page.url()).pathname === "/login" && route.split("?")[0] !== "/login";
}

/** What a page that shows content has: a grid or table, the thing a grid screen's verdict is read from. */
export const CONTENT = '[data-slot="data-region"], table, [role="grid"], [role="table"]';

/**
 * Where the page that opened `route` lands: the sign-in page, or a page that shows its content. A redirect to sign-in
 * can come after the first read — once the page hydrates, or late on a loaded machine — so a verdict never rests on
 * the first page the browser shows: it waits, up to `timeout`, for one of the two to be there. A page that shows
 * neither by then is read as it is, as before.
 */
export async function landing(
  page: Page,
  route: string,
  timeout = 15_000,
): Promise<"sign-in" | "page"> {
  await followRedirect(page);
  await page
    .waitForFunction(
      ({ content, signIn }) =>
        (signIn && location.pathname === "/login") || document.querySelector(content) !== null,
      { content: CONTENT, signIn: route.split("?")[0] !== "/login" },
      { timeout },
    )
    .catch(() => undefined);
  return sentToSignIn(page, route) ? "sign-in" : "page";
}

/**
 * The path a case opens: the recipe's `?…` query joined to the screen's path. A path that already has a query (a
 * declared `vao_vung`, row 7e) gets the recipe's parameters after `&`; a path without one is unchanged from before.
 */
export function withQuery(url: string, query: string | undefined): string {
  if (!query) return url;
  return url.includes("?") ? `${url}&${query.replace(/^\?/, "")}` : `${url}${query}`;
}

const THROTTLE = Number(process.env["E2E_CPU_THROTTLE"] ?? "0");
const MIN_SLOWDOWN = 2.5;
const MEASURE_TRIES = 3;

/** Time a fixed piece of work inside the page, in ms. */
async function busyMs(page: Page): Promise<number> {
  return page.evaluate(() => {
    const t0 = performance.now();
    let x = 0;
    for (let i = 0; i < 3_000_000; i += 1) x = (x + Math.sqrt(i)) % 1000;
    return performance.now() - t0 + (x > 1e9 ? 1 : 0);
  });
}

/** Pages already slowed: the rate stays on a page across navigations, so measure and set it once per page. */
const slowed = new WeakSet<Page>();

/** Slow this page's CPU by `rate` (E2E_CPU_THROTTLE wins when set) and prove it is really slower. */
export async function throttle(page: Page, wanted = 0): Promise<void> {
  const rate = THROTTLE > 1 ? THROTTLE : wanted;
  if (!(rate > 1) || slowed.has(page)) return;
  slowed.add(page);
  await page.goto("about:blank");
  const cdp = await page.context().newCDPSession(page);
  const fastest = async () => Math.min(await busyMs(page), await busyMs(page), await busyMs(page));
  // A busy machine (other runs of a gate round) inflates one baseline sample; measure the pair again, up to three
  // times, before calling the slowing ineffective. A slowing that does nothing stays near 1× on every try.
  let before = 0;
  let after = 0;
  for (let attempt = 0; attempt < MEASURE_TRIES; attempt += 1) {
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
    before = await fastest();
    await cdp.send("Emulation.setCPUThrottlingRate", { rate });
    after = await fastest();
    if (after / before >= MIN_SLOWDOWN) return;
  }
  throw new Error(`ham cpu khong co tac dung — ${before.toFixed(1)}ms → ${after.toFixed(1)}ms`);
}

/** The page is hydrated: the region when the screen has one, else <main>, else the heading, is taken over by React. */
async function hydrated(page: Page, timeout: number): Promise<void> {
  // The one hydration wait of the browser tests (row 1u): the page's hydrated mark, nothing streamed still pending,
  // and the region (or main, or the heading) taken over by React.
  // In that order: the region when the screen has one (it hydrates inside the page's loading boundary, after <main>),
  // else <main>, else the heading. A selector list would match in page order and land on <main>.
  const region = page.locator('[data-slot="data-region"]');
  const main = page.locator("main");
  const el =
    (await region.count()) > 0 ? region : (await main.count()) > 0 ? main : page.locator("h1");
  await pageReady(page, { el, timeout });
  // <main> stands in the layout and is taken over first. A heading in it that is not yet is the server's drawing, which
  // React may still take back for the loading frame.
  await expect
    .poll(() => headingsNotTaken(page), {
      timeout,
      message: "the page's heading is not taken over by React",
    })
    .toBe(0);
}

/** Headings of <main> React has not taken over; -1 while the page is between two documents. */
const headingsNotTaken = (page: Page): Promise<number> =>
  page
    .locator("main h1")
    .evaluateAll(
      (all) => all.filter((n) => !Object.keys(n).some((k) => k.startsWith("__reactFiber"))).length,
    )
    .catch((error: unknown) => {
      if (String(error).includes("Execution context was destroyed")) return -1;
      throw error;
    });

/** Wait until the streamed page is swapped in and React has hydrated it, so a click does something. */
export async function waitReady(page: Page, timeout = 30_000): Promise<void> {
  await hydrated(page, timeout);
  // When its scripts come late, the dev server's page is drawn, taken back for the loading frame, then drawn again. The
  // frame carries every mark of a hydrated page but no heading and no region, so the page after it is awaited anew.
  await expect(
    page.locator('[data-slot="page-skeleton"]'),
    "the page's loading frame still stands",
  ).toHaveCount(0, { timeout });
  await hydrated(page, timeout);
  // A pane that waits for its first rows is drawn anew when they come: what a test changed in it before would be undone.
  await expect(
    page.locator('[data-slot="pane-waiting"]'),
    "a pane still waits for its first rows",
  ).toHaveCount(0, { timeout });
}

const FAILED_LOAD = "Failed to load resource:";
const FAILED_404 = `${FAILED_LOAD} the server responded with a status of 404`;

/**
 * Whether a console error is only the browser noting that the address itself answered 404: the not-found screen's own
 * answer, not a fault of the page (row VP13). A 404 of anything the page loads still counts.
 */
export function ownNotFound(text: string, resourceUrl: string, documentUrl: string): boolean {
  const bare = (u: string) => u.split("#")[0];
  return (
    text.startsWith(FAILED_404) && resourceUrl !== "" && bare(resourceUrl) === bare(documentUrl)
  );
}

/** Open `url` for `recipe`, applying a break's setup first when given, and return the context. */
export async function open(
  page: Page,
  url: string,
  recipe: Recipe,
  base: Base,
  brk?: Break,
): Promise<Ctx> {
  await throttle(page, base.cpu);
  const ctx: Ctx = {
    screen: base.screen,
    title: base.title,
    cpu: base.cpu,
    emptyNoStep: base.emptyNoStep,
    page,
    errors: [],
  };
  page.on("pageerror", (err) => ctx.errors.push(err.message));
  page.on("console", (msg) => {
    if (msg.type() !== "error") return;
    const { url: at } = msg.location();
    if (ownNotFound(msg.text(), at, page.mainFrame().url())) return;
    // A resource that failed says only its status: without its address nobody can tell what was missing.
    ctx.errors.push(msg.text().startsWith(FAILED_LOAD) ? `${msg.text()} ${at}` : msg.text());
  });
  if (recipe.clock) await page.clock.install();
  if (brk?.before) await brk.before(ctx);
  if (recipe.setup) await recipe.setup(ctx);
  await page.goto(withQuery(url, recipe.query));
  await followRedirect(page);
  // A screen that sent the browser to sign-in is not measured, so there is nothing to wait for.
  if (!recipe.loading && !sentToSignIn(page, url)) {
    try {
      await waitReady(page);
    } catch (err) {
      // The redirect to sign-in landed while the screen was awaited, so what was awaited (its region) never comes:
      // the screen is handed over like one that redirected at once (S4-r2 of row 3h, G-2811-106).
      if (!sentToSignIn(page, url)) throw err;
    }
  }
  return ctx;
}

/**
 * A screen sent the browser to sign-in. Signed-out run: hand it to the signed-in run, never measure the sign-in page
 * in its place. Signed-in run: red, with the session recipe's pinned message — except for the session recipe itself,
 * whose own check reads this.
 */
function handOver(ctx: Ctx, url: string, recipe: Recipe, base: Base): Outcome | null {
  if (recipe.id === SESSION_ID || !sentToSignIn(ctx.page, url)) return null;
  if (base.mode === "co-phien") throw new Error(pushedOut(ctx.screen));
  return "giao";
}

/** Main case: the check passes. Returns "giao" when the signed-out run hands the screen over. */
export async function runMain(
  page: Page,
  url: string,
  recipe: Recipe,
  base: Base,
): Promise<Outcome> {
  const ctx = await open(page, url, recipe, base);
  const handed = handOver(ctx, url, recipe, base);
  if (handed) return handed;
  await recipe.check(ctx);
  return "do";
}

/**
 * Break case: the SAME check throws the pinned message, in time when the break says so. Returns "giao" when the
 * signed-out run hands the screen over, and "mo" when the session recipe's break opens a screen that needs no session
 * (nothing to break there).
 */
export async function runBreak(
  page: Page,
  url: string,
  recipe: Recipe,
  brk: Break,
  base: Base,
): Promise<Outcome | "mo"> {
  const ctx = await open(page, url, recipe, base, brk);
  // `withinMs` counts from the page opened (types: Break), not from the slowing of the machine before it.
  const started = Date.now();
  const handed = handOver(ctx, url, recipe, base);
  if (handed) return handed;
  if (recipe.id === SESSION_ID && !sentToSignIn(page, url)) return "mo";
  if (brk.apply) await brk.apply(ctx);
  let thrown: unknown = null;
  try {
    await recipe.check(ctx);
  } catch (err) {
    thrown = err;
  }
  if (thrown === null) throw new Error(`${recipe.id}: pha "${brk.name}" ma ham kiem van xanh`);
  const message = thrown instanceof Error ? thrown.message : String(thrown);
  expect(message, `${recipe.id}: pha "${brk.name}"`).toMatch(pinned(brk, ctx.screen));
  if (brk.withinMs !== undefined) {
    const took = Date.now() - started;
    expect(took, `${recipe.id}: pha "${brk.name}" phai do trong ${brk.withinMs}ms`).toBeLessThan(
      brk.withinMs,
    );
  }
  return "do";
}

export const throttled = THROTTLE > 1 ? THROTTLE : 0;
