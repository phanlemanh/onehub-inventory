// The red side of the scenes: each test applies one break to the product and asks the scene that guards against it to fail with its
// own message. Runs only in the copy of the tree that pha.mjs makes, because it rewrites files of src/; a break of the database is
// made in this run's scratch database. The breaks are in pha-bang-trinh-duyet.ts;
// those a database or a unit test sees, in pha-bang.mjs.
import { readFileSync, writeFileSync } from "node:fs";
import { stripVTControlCharacters } from "node:util";

import { expect, test, type BrowserContext } from "@playwright/test";
import pg from "pg";

import { DB_URL } from "../../../playwright.db.config";
import { SCENES as FOUR } from "../../../tests/e2e-db/giao-bon-noi";
import { SCENES as PLACES } from "../../../tests/e2e-db/giao-cho";
import { SCENES as OPEN_TOO } from "../../../tests/e2e-db/giao-cung-mo";
import { SCENES as HANDS } from "../../../tests/e2e-db/giao-doi-tay";
import { SCENES as DATA } from "../../../tests/e2e-db/giao-du-lieu";
import { SCENES as GIVE } from "../../../tests/e2e-db/giao-giao";
import { SCENES as LOCK } from "../../../tests/e2e-db/giao-khoa";
import { SCENES as SILENT } from "../../../tests/e2e-db/giao-khong-gui";
import { SCENES as STRANGER } from "../../../tests/e2e-db/giao-nguoi-la";
import { SCENES as RIGHTS } from "../../../tests/e2e-db/giao-quyen";
import { SCENES as OTHERS } from "../../../tests/e2e-db/giao-san-khac";
import { play, type Scenes } from "../../../tests/e2e-db/giao-san";
import { SCENES as CALL } from "../../../tests/e2e-db/giao-xac-nhan";
import { sleep } from "../../../tests/e2e-db/zalo-san";
import { functionOf, replaceOnce } from "./di-tru.ts";
import { BROWSER_BREAKS } from "./pha-bang-trinh-duyet.ts";
import { assertionsWith, fellOver } from "./sap.ts";

const SCENES: Record<string, Scenes> = {
  "bon-noi": FOUR,
  "cho": PLACES,
  "cung-mo": OPEN_TOO,
  "doi-tay": HANDS,
  "du-lieu": DATA,
  "giao": GIVE,
  "khoa": LOCK,
  "khong-gui": SILENT,
  "nguoi-la": STRANGER,
  "quyen": RIGHTS,
  "san-khac": OTHERS,
  "xac-nhan": CALL,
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

for (const [name, { of, scene: start, want, files = [], functions = [], sql }] of Object.entries(
  BROWSER_BREAKS,
)) {
  const found = Object.entries(SCENES[of] ?? {}).filter(([scene]) => scene.startsWith(start));
  if (found.length !== 1) throw new Error(`${found.length} scenes start with «${start}»`);
  const scene = found[0]![1];
  test(name, async ({ page, browser, baseURL }) => {
    test.setTimeout(scene.ms + 240_000);
    const before = new Map(files.map(([file]) => [file, readFileSync(file, "utf8")]));
    const changed = new Map<string, string>();
    for (const [fn, from, to] of functions)
      changed.set(fn, replaceOnce(changed.get(fn) ?? functionOf(process.cwd(), fn), from, to, fn));
    let failure: unknown;
    let fellInScene: string[] = [];
    let end = async (): Promise<void> => {};
    // A page may only show nothing where a door fell over: what the server answered is asked for as well, to the page and to a scene
    // that asks the door itself, which the browser says nothing of.
    const fell: string[] = [];
    const watch = (context: BrowserContext) => {
      context.on("response", (answer) => {
        if (answer.status() === 500) fell.push(`${answer.request().method()} ${answer.url()}`);
      });
      const fetch = context.request.fetch.bind(context.request);
      context.request.fetch = async (...asked) => {
        const answer = await fetch(...asked);
        if (answer.status() === 500) fell.push(`asked by the scene: ${answer.url()}`);
        return answer;
      };
    };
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
      if (sql) await owner.query(sql[0]);
      if (files.length > 0) await served(baseURL!);
      ({ end, failed: failure } = await play(scene, owner, baseURL!, page, browser));
      // Not what falls while the brokerage is cleared away: a page still open says every ten seconds that it is there.
      fellInScene = [...fell];
    } finally {
      browser.newContext = newContext;
      // Clearing up after a red scene may fail as well; the product is put back all the same.
      await end().catch((error: unknown) => console.log(`${name}: clearing up: ${String(error)}`));
      const later = fell.slice(fellInScene.length);
      if (later.length > 0) console.log(`${name}: fell over while clearing up: ${later.join(", ")}`);
      for (const [file, text] of before) writeFileSync(file, text);
      for (const fn of changed.keys()) await owner.query(functionOf(process.cwd(), fn));
      if (sql) await owner.query(sql[1]);
      if (files.length > 0) await served(baseURL!); // the next break starts from the whole product
    }
    // As a runner prints it, so that it is read as the breaks of the unit and database tests are.
    const said = stripVTControlCharacters(
      failure instanceof Error ? `${failure.name}: ${failure.message}` : String(failure ?? ""),
    );
    // For whoever reads the log: why it is red, not only that the pinned words are in it.
    console.log(`${name}: ${said.replace(/\s+/g, " ").slice(0, 400)}`);
    expect(said, "the break stayed green").not.toBe("");
    const [carrying] = assertionsWith(said, want);
    expect(carrying, `red without «${want}»: ${said}`).toBeDefined();
    expect(fellOver(carrying!), "the product fell over: this break proves nothing").toBeNull();
    expect(fellInScene, "a door fell over: this break proves nothing").toEqual([]);
  });
}
