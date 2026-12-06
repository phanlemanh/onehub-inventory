// Warming the dev server before the browser tests start (VP11-2, make e2e red twice in two weeks on the same kind of
// failure). `next dev` builds a route the first time it is asked for. A build that lands while the tests run is an
// event every open page shares: on 12-05 and 12-06 two pages on two workers failed at the same moment, neither ever
// hydrated, and one of them was reloaded in the middle of its wait. This setup asks for every route of the app once,
// after the server is up (Playwright starts the web server before globalSetup) and before the first test, so the tests
// run against a server that has nothing left to build. The routes are read from the app's own route files, never
// written by hand: a route added later is warmed too. A route with a parameter takes a value the tests already use
// for it, or a stand-in when no test opens it (a build is per route file, not per value). gac-bien-dich.ts then counts
// the build and reload lines the server prints while the tests run.
//
// Only a run that is alone in the checkout warms. A gate round starts its browser commands at once in one checkout,
// each with its own dev server: nine servers building the whole app at the same moment took the machine to a load of
// 53 on 14 cores, and pages timed out (VP11-2, S4 round 7; measured 12-06: with the warm-up 3 of 9 commands red on
// timeouts, without it 0, the commands twice as fast). Such a run skips the warm-up and says so, and its server builds
// each route on first use, as before VP11-2. make e2e, the e2e job and the signed-out part of ci-db run alone.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative, sep } from "node:path";

import { chromium, type FullConfig } from "@playwright/test";

import { alive, CACHE_ROOT, owner } from "../e2e-db/don-dung-tam";
import { pageReady } from "./sua-trang";

/** A route of the app: its address pattern as written in the folders, and whether it is a page or an API handler. */
export type Tuyen = { mau: string; loai: "page" | "api" };

/** The value a parameter takes when no test opens the route. */
export const THAY_THE = "lam-nong";

/** An address no route answers: asking for it builds the not-found page. */
export const KHONG_CO = "/lam-nong-khong-co";

const PAGE_FILE = /^page\.(tsx|ts|jsx|js)$/;
const ROUTE_FILE = /^route\.(ts|js)$/;

function walk(dir: string, out: string[]): void {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) walk(full, out);
    else out.push(full);
  }
}

/** The routes of the app under `appDir`: one per page or route file, route groups `(x)` dropped, sorted. */
export function tuyenTuApp(appDir: string): Tuyen[] {
  const files: string[] = [];
  walk(appDir, files);
  const routes: Tuyen[] = [];
  for (const file of files) {
    const parts = relative(appDir, file).split(sep);
    const name = parts.pop() ?? "";
    const loai = PAGE_FILE.test(name) ? "page" : ROUTE_FILE.test(name) ? "api" : null;
    if (loai === null) continue;
    // Private folders `_x` are not routes in Next.js.
    if (parts.some((p) => p.startsWith("_"))) continue;
    const segments = parts.filter((p) => !(p.startsWith("(") && p.endsWith(")")));
    routes.push({ mau: `/${segments.join("/")}`, loai });
  }
  return routes.sort((a, b) => a.mau.localeCompare(b.mau));
}

/** True when the pattern has a parameter: `[x]`, `[...x]` or `[[...x]]`. */
export function coThamSo(mau: string): boolean {
  return /\[[^/]+\]/.test(mau);
}

function escape(text: string): string {
  return text.replace(/[.*+?^${}()|\\]/g, "\\$&");
}

/** A regular expression that matches a whole address of the pattern, a parameter being one or more plain segments. */
export function bieuThuc(mau: string): RegExp {
  const body = mau
    .split("/")
    .map((seg) =>
      /^\[\[\.\.\.[^/]+\]\]$/.test(seg)
        ? "(?:[A-Za-z0-9._~-]+(?:/[A-Za-z0-9._~-]+)*)?"
        : /^\[\.\.\.[^/]+\]$/.test(seg)
          ? "[A-Za-z0-9._~-]+(?:/[A-Za-z0-9._~-]+)*"
          : /^\[[^/]+\]$/.test(seg)
            ? "[A-Za-z0-9._~-]+"
            : escape(seg),
    )
    .join("/");
  return new RegExp(`^${body}$`);
}

/**
 * The address a route is warmed at. A pattern without a parameter is its own address. A pattern with one takes the
 * first address of that shape written in the tests (`sources`: their text), in the order given, read from string
 * literals up to a query or a quote; with none, each parameter takes THAY_THE.
 */
export function diaChi(mau: string, sources: readonly string[]): string {
  if (!coThamSo(mau)) return mau;
  const re = bieuThuc(mau);
  for (const text of sources) {
    for (const m of text.matchAll(/["'`](\/[A-Za-z0-9._~/-]+)(?=[?#"'`])/g)) {
      const found = m[1];
      if (found !== undefined && re.test(found)) return found;
    }
  }
  return mau
    .split("/")
    .map((seg) => (/^\[/.test(seg) ? THAY_THE : seg))
    .join("/");
}

/** Every address the setup asks for, pages first, then API handlers, then an address no route answers. */
export function danhSachLamNong(root: string): { trang: string[]; api: string[] } {
  const routes = tuyenTuApp(join(root, "src", "app"));
  const testFiles: string[] = [];
  walk(join(root, "tests", "e2e"), testFiles);
  const sources = testFiles
    .filter((f) => /\.(ts|tsx)$/.test(f))
    .sort()
    .map((f) => readFileSync(f, "utf8"));
  const trang = routes.filter((r) => r.loai === "page").map((r) => diaChi(r.mau, sources));
  const api = routes.filter((r) => r.loai === "api").map((r) => diaChi(r.mau, sources));
  return { trang: [...trang, KHONG_CO], api };
}

/** The build-folder bases of the two Playwright configurations (tests/e2e-db/don-dung-tam.ts). */
export const NEN_LUOT = ["onehub-e2e", "onehub-e2e-db"] as const;

/**
 * The other browser runs alive in this checkout, as `<base>/<run>`: run folders of either configuration whose owner
 * file names a live process other than this one. Read after don-dung-tam has claimed this run's folder.
 */
export function luotKhacDangChay(
  root: string,
  self: number = process.pid,
  isAlive: (pid: number) => boolean = alive,
): string[] {
  const out: string[] = [];
  for (const base of NEN_LUOT) {
    const dir = join(root, CACHE_ROOT, base);
    if (!existsSync(dir)) continue;
    for (const run of readdirSync(dir).sort()) {
      const pid = owner(join(dir, run));
      if (pid !== null && pid !== self && isAlive(pid)) out.push(`${base}/${run}`);
    }
  }
  return out;
}

/** globalSetup of playwright.config.ts: opens every page in a browser until it is hydrated, asks every API handler. */
export default async function lamNong(config: FullConfig): Promise<void> {
  const baseURL = config.projects[0]?.use.baseURL;
  if (baseURL === undefined) throw new Error("lam-nong: no baseURL in the configuration");
  const khac = luotKhacDangChay(
    config.configFile === undefined ? process.cwd() : dirname(config.configFile),
  );
  if (khac.length > 0) {
    console.log(
      `lam-nong: bo qua — ${khac.length} luot thu khac dang chay trong thu muc nay (${khac.join(", ")})`,
    );
    return;
  }
  const { trang, api } = danhSachLamNong(
    config.configFile === undefined ? process.cwd() : dirname(config.configFile),
  );
  const started = Date.now();
  const failed: string[] = [];
  for (const path of api) {
    // Any answer will do, 405 and 500 included: asking is what makes the server build the handler.
    const why = await lamNongMot(path, async () => {
      await fetch(new URL(path, baseURL), { redirect: "manual" });
    });
    if (why !== null) failed.push(why);
  }
  const browser = await chromium.launch();
  try {
    for (const path of trang) {
      // A page of its own for each address: a page left open from the last address can be reloaded by the server
      // while the next one is asked for, which aborts that navigation (CI, 12-06, /nhap-tep signed out).
      const why = await lamNongMot(path, async () => {
        const page = await browser.newPage({ baseURL });
        try {
          await page.goto(path, { waitUntil: "load", timeout: 120_000 });
          // A page that sends the visitor elsewhere (sign-in) is warm once the page it lands on is hydrated.
          await pageReady(page, { timeout: 120_000 });
        } finally {
          await page.close();
        }
      });
      if (why !== null) failed.push(why);
    }
  } finally {
    await browser.close();
  }
  const seconds = ((Date.now() - started) / 1000).toFixed(1);
  console.log(
    `lam-nong: ${trang.length} trang, ${api.length} api, ${seconds}s, ${failed.length} khong lam nong duoc`,
  );
  for (const why of failed) console.log(`  lam-nong: ${why}`);
}

/**
 * Warms one address: `open` asks for it. A failed ask is tried once more; when the second one fails too, the address
 * is named with the reason and the run goes on. The warm-up is a help to the tests, never a test: an address it could
 * not warm is built by the first test that opens it, as before the warm-up, and the build reporter counts that build.
 */
export async function lamNongMot(path: string, open: () => Promise<void>): Promise<string | null> {
  let last = "";
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      await open();
      return null;
    } catch (err) {
      last = (err instanceof Error ? err.message : String(err)).split("\n")[0] ?? "";
    }
  }
  return `${path}: ${last}`;
}
