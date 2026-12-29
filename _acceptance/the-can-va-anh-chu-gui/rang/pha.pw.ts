// The red side of the scenes: each test applies one break to the product and asks the scene that guards against it to fail with its
// own message. Runs only in the copy of the tree that pha.mjs makes, because it rewrites files of src/; a break of the database is
// made in this run's scratch database. The breaks are in pha-bang-trinh-duyet.ts;
// those a database or a unit test sees, in pha-bang.mjs.
import { readFileSync, writeFileSync } from "node:fs";
import { stripVTControlCharacters } from "node:util";

import { expect, test, type BrowserContext } from "@playwright/test";
import pg from "pg";

import { DB_URL } from "../../../playwright.db.config";
import { play, type Scenes } from "../../../tests/e2e-db/giao-san";
import { SCENES as CHANGED } from "../../../tests/e2e-db/the-can-anh-doi-can";
import { SCENES as ERASE_BOX } from "../../../tests/e2e-db/the-can-anh-hop-xoa";
import { SCENES as CUSTOMER } from "../../../tests/e2e-db/the-can-anh-khach";
import { SCENES as FAILED } from "../../../tests/e2e-db/the-can-anh-loi";
import { SCENES as CARD } from "../../../tests/e2e-db/the-can-anh-the";
import { SCENES as ADD } from "../../../tests/e2e-db/the-can-anh-them";
import { SCENES as SEE } from "../../../tests/e2e-db/the-can-anh-xem";
import { SCENES as ERASE } from "../../../tests/e2e-db/the-can-anh-xoa";
import { sleep } from "../../../tests/e2e-db/zalo-san";
import { definitionOf, replaceOnce } from "./di-tru.ts";
import { wrongRed } from "./do.ts";
import { BROWSER_BREAKS } from "./pha-bang-trinh-duyet.ts";

const SCENES: Record<string, Scenes> = {
  "doi-can": CHANGED,
  "hop-xoa": ERASE_BOX,
  khach: CUSTOMER,
  loi: FAILED,
  the: CARD,
  them: ADD,
  xem: SEE,
  xoa: ERASE,
};

/** A page of the copy that says what this file last wrote into it (pha.mjs puts it there before the server starts). */
const PROBE = "src/app/api/pha-do/route.ts";
let probes = 0;

/** Waits until the dev server serves what is on the disk: a page written after the break and served means the break is, too. */
async function served(baseURL: string): Promise<void> {
  const mark = `pha-${process.pid}-${++probes}`;
  writeFileSync(PROBE, readFileSync(PROBE, "utf8").replace(/"[^"]*"\);$/m, `"${mark}");`));
  const end = Date.now() + 90_000;
  while (Date.now() < end) {
    const answer = await fetch(new URL("/api/pha-do", baseURL)).catch(() => null);
    if (answer?.ok && (await answer.text()) === mark) return;
    await sleep(250);
  }
  throw new Error("the dev server never served the change");
}

let owner: pg.Client;
test.beforeAll(async () => {
  if (process.env["ZALO_BAN_SAO"] !== process.cwd())
    throw new Error("pha.pw.ts rewrites product files: run it through pha.mjs, in its copy");
  owner = new pg.Client({ connectionString: DB_URL });
  await owner.connect();
});
test.afterAll(async () => {
  await owner?.end();
});

for (const [name, { of, scene: start, want, files = [], objects = [] }] of Object.entries(
  BROWSER_BREAKS,
)) {
  const found = Object.entries(SCENES[of] ?? {}).filter(([scene]) => scene.startsWith(start));
  if (found.length !== 1) throw new Error(`${found.length} scenes start with «${start}»`);
  const scene = found[0]![1];
  test(name, async ({ page, browser, baseURL }) => {
    test.setTimeout(scene.ms + 240_000);
    const before = new Map(files.map(([file]) => [file, readFileSync(file, "utf8")]));
    const changed = new Map<string, string>();
    for (const [object, from, to] of objects)
      changed.set(
        object,
        replaceOnce(changed.get(object) ?? definitionOf(process.cwd(), object), from, to, object),
      );
    let failure: unknown;
    let end = async (): Promise<void> => {};
    // A page may only show nothing where a door fell over: what the server answered is asked for as well.
    const fell: string[] = [];
    const watch = (context: BrowserContext) =>
      context.on("response", (answer) => {
        if (answer.status() === 500) fell.push(`${answer.request().method()} ${answer.url()}`);
      });
    watch(page.context());
    const newContext = browser.newContext.bind(browser);
    browser.newContext = async (options) => {
      const context = await newContext(options);
      watch(context);
      return context;
    };
    try {
      for (const [file, from, to] of files)
        writeFileSync(file, replaceOnce(readFileSync(file, "utf8"), from, to, file));
      for (const text of changed.values()) await owner.query(text);
      if (files.length > 0) await served(baseURL!);
      ({ end, failed: failure } = await play(scene, owner, baseURL!, page, browser));
    } finally {
      browser.newContext = newContext;
      // Clearing up after a red scene may fail as well; the product is put back all the same.
      await end().catch((error: unknown) => console.log(`${name}: clearing up: ${String(error)}`));
      for (const [file, text] of before) writeFileSync(file, text);
      for (const object of changed.keys()) await owner.query(definitionOf(process.cwd(), object));
      if (files.length > 0) await served(baseURL!); // the next break starts from the whole product
    }
    const said = stripVTControlCharacters(
      failure instanceof Error ? failure.message : String(failure ?? ""),
    );
    // For whoever reads the log: why it is red, not only that the pinned words are in it.
    console.log(`${name}: ${said.replace(/\s+/g, " ").slice(0, 400)}`);
    expect(said, "the break stayed green").not.toBe("");
    expect(wrongRed(said, want)).toBeNull();
    expect(fell, "a door fell over: this break proves nothing").toEqual([]);
  });
}
