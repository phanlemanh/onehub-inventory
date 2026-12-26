// The red side of the scenes: each test applies one break to the product and asks the scene that guards against it to fail with its
// own message. Runs only in the copy of the tree that pha.mjs makes, because it rewrites files of src/. The breaks are in
// pha-bang-trinh-duyet.mjs; those a database or a unit test sees, in pha-bang.mjs.
import { readFileSync, writeFileSync } from "node:fs";
import { stripVTControlCharacters } from "node:util";

import { type BrowserContext, expect, test } from "@playwright/test";
import pg from "pg";

import { DB_URL } from "../../../playwright.db.config";
import { play, type Scenes } from "../../../tests/e2e-db/giao-san";
import { SCENES as UNITS } from "../../../tests/e2e-db/goi-y-tra-loi-can";
import { SCENES as SWITCH } from "../../../tests/e2e-db/goi-y-tra-loi-cong-tac";
import { SCENES as TRACES } from "../../../tests/e2e-db/goi-y-tra-loi-dau-vet";
import { SCENES as DROPPED } from "../../../tests/e2e-db/goi-y-tra-loi-dut";
import { SCENES as RECORD } from "../../../tests/e2e-db/goi-y-tra-loi-ghi";
import { SCENES as TODAY } from "../../../tests/e2e-db/goi-y-tra-loi-hom-nay";
import { SCENES as INBOX } from "../../../tests/e2e-db/goi-y-tra-loi-hop-thu";
import { SCENES as MACHINE } from "../../../tests/e2e-db/goi-y-tra-loi-may";
import { SCENES as RIGHTS } from "../../../tests/e2e-db/goi-y-tra-loi-quyen";
import { sleep } from "../../../tests/e2e-db/zalo-san";
import { BROWSER_BREAKS } from "./pha-bang-trinh-duyet.mjs";
import { fellOver } from "./sap";

type Break = {
  of: string;
  name: string;
  edits: [file: string, from: string, to: string][];
  sql?: [down: string, up: string];
  scene: [file: string, start: string];
  want: string;
};
const SCENES: Record<string, Scenes> = {
  "can": UNITS,
  "cong-tac": SWITCH,
  "dau-vet": TRACES,
  "dut": DROPPED,
  "ghi": RECORD,
  "hom-nay": TODAY,
  "hop-thu": INBOX,
  "may": MACHINE,
  "quyen": RIGHTS,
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

for (const { of, name, edits, sql, scene: at, want } of BROWSER_BREAKS as unknown as Break[]) {
  const [file, start] = at;
  const found = Object.entries(SCENES[file] ?? {}).filter(([scene]) => scene.startsWith(start));
  if (found.length !== 1) throw new Error(`${found.length} scenes start with «${start}»`);
  const scene = found[0]![1];
  // One change may be seen by a scene of the inbox and by one of Today.
  test(`${of} ${name} (${file})`, async ({ page, browser, baseURL }) => {
    test.setTimeout(scene.ms + 240_000);
    const before = new Map(edits.map(([path]) => [path, readFileSync(path, "utf8")]));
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
      for (const [path, from, to] of edits) {
        const text = readFileSync(path, "utf8");
        expect(text.split(from), `${path} no longer holds it once`).toHaveLength(2);
        writeFileSync(path, text.replace(from, () => to));
      }
      if (sql) await owner.query(sql[0]);
      await served(baseURL!);
      ({ end, failed: failure } = await play(scene, owner, baseURL!, page, browser));
    } finally {
      browser.newContext = newContext;
      // Clearing up after a red scene may fail as well; the product is put back all the same.
      await end().catch((error: unknown) => console.log(`${name}: clearing up: ${String(error)}`));
      for (const [path, text] of before) writeFileSync(path, text);
      if (sql) await owner.query(sql[1]);
      await served(baseURL!); // the next break starts from the whole product
    }
    const said = stripVTControlCharacters(
      failure instanceof Error ? failure.message : String(failure ?? ""),
    );
    // In its own words, so that whoever reads the log can judge again whether the product answered or fell over.
    console.log(`${of} ${name}:\n${said.replace(/^/gm, "    | ")}`);
    expect(said, "the break stayed green").not.toBe("");
    expect(said).toContain(want);
    expect(fellOver(said), "the product fell over: this break proves nothing").toBeNull();
    expect(fell, "a door fell over: this break proves nothing").toEqual([]);
  });
}
