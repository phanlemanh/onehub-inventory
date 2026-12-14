// The browser's four stores, read as one text (row 14b, E9b khong-luu-tren-may): localStorage, sessionStorage,
// IndexedDB and Cache Storage. Both specs of the row read them; a mark put in each store shows the reading sees it.
import type { Page } from "@playwright/test";

/** The mark put in the four stores to show the reading sees each of them. */
export const MARK = "e9b-doi-chung-4b1d";

/** Everything the page keeps in localStorage, sessionStorage, IndexedDB and Cache Storage, as one text. */
export const stored = (page: Page) =>
  page.evaluate(async () => {
    const parts: string[] = [];
    for (const s of [localStorage, sessionStorage])
      for (let i = 0; i < s.length; i++) parts.push(`${s.key(i)}=${s.getItem(s.key(i) ?? "")}`);
    for (const { name } of await indexedDB.databases()) {
      if (!name) continue;
      const db = await new Promise<IDBDatabase>((ok, ko) => {
        const r = indexedDB.open(name);
        r.onsuccess = () => ok(r.result);
        r.onerror = () => ko(r.error);
      });
      for (const store of [...db.objectStoreNames]) {
        const all = await new Promise<unknown[]>((ok, ko) => {
          const r = db.transaction(store).objectStore(store).getAll();
          r.onsuccess = () => ok(r.result);
          r.onerror = () => ko(r.error);
        });
        parts.push(`${name}/${store}=${JSON.stringify(all)}`);
      }
      db.close();
    }
    for (const name of await caches.keys()) {
      const cache = await caches.open(name);
      for (const req of await cache.keys())
        parts.push(`${name}:${req.url}=${await (await cache.match(req))!.text()}`);
    }
    return parts.join("\n");
  });

/** The four stores, each given its own value of the mark, so the reading above is shown to see each one. */
export const STORES = ["ls", "ss", "idb", "cache"] as const;

/** Puts the mark in each of the four stores (its value tagged by the store), or takes it out. */
export async function markStores(page: Page, put: boolean): Promise<void> {
  await page.evaluate(
    async ({ mark, put }) => {
      if (put) {
        localStorage.setItem(mark, `${mark}-ls`);
        sessionStorage.setItem(mark, `${mark}-ss`);
        await new Promise<void>((ok) => {
          const r = indexedDB.open(mark);
          r.onupgradeneeded = () => r.result.createObjectStore("s", { autoIncrement: true });
          r.onsuccess = () => {
            const t = r.result.transaction("s", "readwrite");
            t.objectStore("s").add(`${mark}-idb`);
            t.oncomplete = () => (r.result.close(), ok());
          };
        });
        await (await caches.open(mark)).put(`/${mark}`, new Response(`${mark}-cache`));
        return;
      }
      localStorage.removeItem(mark);
      sessionStorage.removeItem(mark);
      await new Promise((ok) => (indexedDB.deleteDatabase(mark).onsuccess = ok));
      await caches.delete(mark);
    },
    { mark: MARK, put },
  );
}

/**
 * Elements of the tab whose own content is wider than their box, whatever their `overflow`: a one-line badge
 * (`whitespace-nowrap`) spills past its grid cell and past the panel while every leaf still says `overflow: visible`,
 * which `cutWords` and the panel's scroll width both miss (round 4 of 14b, E1U at 1024). Elements that scroll on
 * purpose are left out.
 */
export async function spills(page: Page): Promise<string[]> {
  return page.evaluate(() =>
    [
      ...document.querySelectorAll<HTMLElement>(
        '[data-slot="call-so-gia"], [data-slot="call-so-gia"] *',
      ),
    ]
      .filter((el) => !["auto", "scroll"].includes(getComputedStyle(el).overflowX))
      .filter((el) => el.scrollWidth > el.clientWidth + 1)
      .map(
        (el) =>
          `${el.dataset.slot ?? el.tagName.toLowerCase()}: ${(el.textContent ?? "").trim().slice(0, 40)}`,
      ),
  );
}
