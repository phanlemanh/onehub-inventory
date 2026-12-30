#!/usr/bin/env node
// The red side of bai-kiem-hop-thu-do-dung-cho. Each case changes the product, or puts back the test as it stood before this row, in a
// copy of the tree in the system's temporary folder, and runs the browser test that guards against it. A red case counts when every
// test that ran failed and its first error begins with the pinned words; a green one when every test passed. The working tree is not
// touched, and the copy is removed at the end.
//   node pha.mjs vua            asks of every case whether it still fits the code: nothing runs
//   node pha.mjs E1 [E2…]       the cases of these evals; DB_LANE and DB_PORT name the lane of Postgres
import { spawnSync } from "node:child_process";
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { stripVTControlCharacters } from "node:util";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const RANG = "_acceptance/bai-kiem-hop-thu-do-dung-cho/rang";
/** `main` before this row: the tests as they went red on CI, or passed for the wrong reason. */
const BEFORE = "9f1141ce3";

const STORE = "src/modules/messaging/reply/store.ts";
const INBOX = "src/modules/messaging/ui/inbox/use-inbox.ts";
const FEED = "src/modules/messaging/ui/reply/reply-feed.ts";
const MEASURE = "tests/e2e-db/goi-y-tra-loi-may.ts";
const RIGHTS = "tests/e2e-db/hom-nay-quyen.spec.ts";
const PRESSES = "tests/e2e/dung-yen.ts";
const LOST = ["tests/e2e-db/goi-y-tra-loi-dut.ts", "tests/e2e-db/goi-y-tra-loi-hom-nay.ts"];

const SUITE = "playwright.db.config.ts";
const SHOWN = { config: SUITE, files: ["tests/e2e-db/goi-y-tra-loi-may.spec.ts"], grep: "E6 · tin hiện không chờ", tests: 1 };
const PHOTOS = { config: SUITE, files: [RIGHTS], grep: "ListAgent alone, their own unit: Today shows it", tests: 1 };
const NO_TODAY_ROLE = { config: SUITE, files: [RIGHTS], grep: "BuyerAgent alone: nothing of the unit", tests: 1 };
const AGAIN = {
  config: SUITE,
  files: ["tests/e2e-db/goi-y-tra-loi-dut.spec.ts", "tests/e2e-db/goi-y-tra-loi-hom-nay.spec.ts"],
  grep: "mất mạng sau khi đã ghi|đứt mạng, hai nơi cùng bấm",
  tests: 2,
};

const ASKS = "    const answer = await this.ask<T>(path);\n";
const FIRST_TIME = 'of === "talk" && answer.ok && !this.shown.conversation';
/** What a record reads by itself, each at its own door. */
const OWNER = "\\/api\\/v1\\/listings\\/[^/]+\\/owners$";
const PHOTO = "\\/api\\/v1\\/listings\\/[^/]+\\/photos$";
const FEES = "\\/api\\/v1\\/company\\/fee-schedule$";
/** On the way to these doors, `run` happens first, on the screens that `where` names. */
const onTheWay = (doors, where, run) => [
  RIGHTS,
  "async function visitor(browser: Browser, info: TestInfo, person: Person): Promise<Visit> {\n  const { context, page } = await as(browser, info, person);\n",
  `async function visitor(browser: Browser, info: TestInfo, person: Person): Promise<Visit> {
  const { context, page } = await as(browser, info, person);
  await page.route(/${doors.join("|")}/, async (route) => {
    if (${where}) ${run}
    await route.continue();
  });
`,
];
const LATE = "await new Promise((done) => setTimeout(done, 5_000));";
const LEAKED = (phone) => `{
      const answer = await route.fetch();
      const json = { ...((await answer.json()) as object), told: "${phone}" };
      return route.fulfill({ response: answer, json });
    }`;
const REFUSED = 'return route.fulfill({ status: 403, json: { error: "forbidden" } });';
/** The history of the record tells an owner's whole number on this visit, each time it is asked for; `first` comes before that. */
const TELLING = (told, first = "") => `await page.route(/\\/events$/, async (route) => {
        ${first}
        const answer = await route.fetch();
        await route.fulfill({ response: answer, json: { ...((await answer.json()) as object), told: "${told}" } });
      });`;
const FIRST_PAGE = '      const pageThere = await sentFor(visit, "/inventory", unit.id);\n';
const NO_TODAY = '    const there = await sentFor(visit, "/inventory", unit.id);\n';
/**
 * The browser gives the read up itself: the server sends the first part of the answer, the number in it, and then no more, and the
 * page is left. Asked again, the same address answers to the end.
 */
const HALF_SENT = [
  [
    "src/app/api/v1/listings/[id]/events/route.ts",
    "  return eventsHandlers().read(req, id);\n",
    `  const answer = await eventsHandlers().read(req, id);
  const tell = req.headers.get("x-tell");
  if (!tell) return answer;
  const body = JSON.stringify({ told: "0900000011", ...((await answer.json()) as object) });
  const sent = new ReadableStream({
    start(out) {
      out.enqueue(new TextEncoder().encode(tell === "half" ? body.slice(0, -1) : body));
      if (tell !== "half") out.close();
    },
  });
  return new Response(sent, { status: answer.status, headers: { "content-type": "application/json" } });
`,
  ],
  [
    RIGHTS,
    FIRST_PAGE,
    `      let tell = "half";
      await page.route(/\\/events$/, async (route) => {
        const headers = { ...route.request().headers(), "x-tell": tell };
        tell = "whole";
        await route.continue({ headers });
      });
      const half = page.waitForResponse((r) => r.url().endsWith("/events"));
${FIRST_PAGE}      expect((await half).status(), "the measure: no history was sent").toBe(200);
`,
  ],
];
/** What the server sends for a page on the way from the other, with one row more: the same on both screens. */
const SENT_WITH_PAGE = [
  RIGHTS,
  FIRST_PAGE,
  `      await page.route("**/*", async (route) => {
        const headers = route.request().headers();
        if (headers["rsc"] !== "1" || headers["next-router-prefetch"]) return route.fallback();
        const answer = await route.fetch();
        const more = Buffer.from('\\nfff:"0900000011"\\n');
        await route.fulfill({ response: answer, body: Buffer.concat([await answer.body(), more]) });
      });
${FIRST_PAGE}`,
];
/**
 * The history of the record is cut as its page is left: the browser drops the answer before the test has read it, as it did on the
 * Studio («No resource with given identifier found»). `told` is what else that address says, then and when it is asked again.
 */
const cutAsLeft = (told) => [
  [RIGHTS, "async function visitor(browser: Browser", "let cutsNext = false;\nasync function visitor(browser: Browser"],
  [
    RIGHTS,
    "    const body = readBody(r).catch((error: unknown) => {\n",
    `    const isCut = cutsNext && r.url().endsWith("/events");
    if (isCut) cutsNext = false;
    const dropped = async () => {
      while (begun.get(r)! >= kept) await new Promise((done) => setTimeout(done, 10));
      throw new Error("No resource with given identifier found");
    };
    const body = (isCut ? dropped() : readBody(r)).catch((error: unknown) => {
`,
  ],
  [
    RIGHTS,
    FIRST_PAGE,
    `      cutsNext = true;
      ${TELLING(told)}
${FIRST_PAGE}      await expect.poll(() => cutsNext, "the measure: no history was asked for").toBe(false);
`,
  ],
];
const ON_TODAY = 'new URL(page.url()).pathname === "/"';
/**
 * «Ghi lại» is pressed as soon as the line «Đã ghi» stands there, and what leaves the page is listened for. That line comes by itself
 * eight seconds after the recording, so always after a test that does not wait for it is ready to press: the press falls within the
 * pause and asks nothing. Where the test waited for it before, the pause is over; where it keeps the page from reading, it never comes.
 */
const NOTHING_ASKED = "a press right after new words asked nothing";
const RIGHT_AFTER = [
  PRESSES,
  "  await answerable(button);\n  await button.click();\n",
  `  await answerable(button);
  if ((await button.textContent()) !== "Ghi lại") return button.click();
  const page = button.page();
  await page.getByRole("log").getByText("Đã ghi cho").first().waitFor({ timeout: 15_000 }).catch(() => {});
  const asked = page.waitForRequest(/\\/reply\\/record$/, { timeout: 5_000 }).then(
    () => true,
    () => false,
  );
  await button.click();
  if (!(await asked)) throw new Error("${NOTHING_ASKED}");
`,
];
const LINE_LATE = [
  STORE,
  "      where r.conversation_id = $1\n        and (app.listing_kept_by_me",
  "      where r.conversation_id = $1 and r.recorded_at < now() - interval '8 seconds'\n        and (app.listing_kept_by_me",
];

const CASES = [
  {
    of: "E1",
    name: "a conversation opens a second later where reading is on",
    edits: [
      [
        STORE,
        "export async function readRecorded(client: DbClient, talkId: string): Promise<RecordedLine[]> {\n",
        `export async function readRecorded(client: DbClient, talkId: string): Promise<RecordedLine[]> {
  if (await isReadingOn(client)) await client.query("select pg_sleep(1)");
`,
      ],
    ],
    run: SHOWN,
    red: "thread waits for the model",
  },
  {
    // The page itself holds the messages back until it knows what to suggest, as long as the machine takes to answer. What it asked
    // for is what the block under the messages goes by too: as many questions as before, so that only the wait is new.
    of: "E1",
    name: "the page draws the messages once the reply was read",
    edits: [
      [
        INBOX,
        ASKS,
        `${ASKS}    if (${FIRST_TIME}) {
      const path = \`/conversations/\${(answer.body as { id: string }).id}/reply\`;
      const early = ((globalThis as any).early ??= {});
      await (early[path] = this.ask(path, "POST", { about: null }));
    }
`,
      ],
      [
        FEED,
        'await this.of.ask<ReplyAnswer>(this.path, "POST", { about: this.of.about });',
        `await ((globalThis as any).early?.[this.path] ??
      this.of.ask<ReplyAnswer>(this.path, "POST", { about: this.of.about }));`,
      ],
    ],
    run: SHOWN,
    red: "thread waits for the model",
  },
  {
    // The messages stand there in time, and nothing on the page can be pressed for a while.
    of: "E1",
    name: "nothing can be pressed for five seconds after a conversation opened",
    edits: [
      [
        INBOX,
        ASKS,
        `${ASKS}    if (${FIRST_TIME}) {
      document.body.inert = true;
      setTimeout(() => (document.body.inert = false), 5_000);
    }
`,
      ],
    ],
    run: SHOWN,
    red: "a row cannot be pressed",
  },
  {
    // What PR 475 went red on: the page is opened while the service still finds out who wrote.
    of: "E1",
    name: "the measure begins before every owner is known",
    edits: [
      [
        MEASURE,
        '    ).length === owners.length,\n      "an owner was not recognised",\n',
        '    ).length > 0,\n      "an owner was not recognised",\n',
      ],
    ],
    run: SHOWN,
    red: "a row cannot be pressed",
  },
  {
    // The time before the press lands counts too: 400 ms are lost there wherever reading is on.
    of: "E1",
    name: "a press takes longer to land where reading is on",
    edits: [
      [
        MEASURE,
        "      const from = Date.now();\n",
        '      const from = Date.now();\n      if (way !== "off") await page.waitForTimeout(400);\n',
      ],
    ],
    run: SHOWN,
    red: /^thread waits for the model: [\w ]+, whole\n/,
  },
  ...Object.entries({ owner: OWNER, price: FEES, photos: PHOTO }).map(([what, door]) => ({
    of: "E2",
    name: `the ${what} of the record comes late on Today: the test as before`,
    before: [RIGHTS],
    edits: [onTheWay([door], ON_TODAY, LATE)],
    run: PHOTOS,
    red: "parts, buttons and fields",
  })),
  {
    of: "E2",
    name: "all three come late on Today: the test as it is now",
    edits: [onTheWay([OWNER, FEES, PHOTO], ON_TODAY, LATE)],
    run: PHOTOS,
  },
  {
    // An answer that says no is an answer: the test waits for it, and then tells the two screens apart.
    of: "E2",
    name: "the owner is refused on Today alone",
    edits: [onTheWay([OWNER], ON_TODAY, REFUSED)],
    run: PHOTOS,
    red: "parts, buttons and fields",
  },
  {
    // The number is one the owner of this unit has, whole, where nobody asked for it yet.
    of: "E2",
    name: "the owner's whole number is in an answer on Today alone",
    edits: [onTheWay([OWNER], ON_TODAY, LEAKED("0900000011"))],
    run: PHOTOS,
    red: "what the record asks /api/v1 for, and the answers",
  },
  {
    of: "E2",
    name: "an answer is cut as its page is left, and says nothing",
    edits: cutAsLeft("nothing"),
    run: PHOTOS,
  },
  {
    of: "E2",
    name: "the owner's whole number is in an answer that is cut as its page is left",
    edits: cutAsLeft("0900000011"),
    run: PHOTOS,
    red: "the whole number, in an answer that was cut",
  },
  {
    of: "E2",
    name: "the owner's whole number has come in the first part of an answer the browser gives up as its page is left",
    edits: HALF_SENT,
    run: PHOTOS,
    red: "the whole number, in an answer that was cut",
  },
  {
    // The two screens are alike, and the page's own words are there: only the number itself is one too many.
    of: "E2",
    name: "the owner's whole number is sent with both pages",
    edits: [SENT_WITH_PAGE],
    run: PHOTOS,
    red: "the whole number, where nobody asked for it",
  },
  {
    of: "E2",
    name: "the whole number of another unit's owner is in the same answer on both screens",
    edits: [onTheWay([OWNER], "true", LEAKED("0900000012"))],
    run: PHOTOS,
    red: "the whole number, before it is asked for",
  },
  {
    of: "E2",
    name: "a question is given up as its page is left, and its end is never told",
    edits: [
      ...HALF_SENT,
      [RIGHTS, '  page.on("requestfailed", (r) => {\n    ended.add(r);\n', '  page.on("requestfailed", (r) => {\n    if (r.url().endsWith("/events")) return;\n    ended.add(r);\n'],
    ],
    run: PHOTOS,
    red: "asked for, and its end never told",
  },
  {
    of: "E2",
    name: "asked about one owner, the answer tells the whole number of another too",
    edits: [
      [
        RIGHTS,
        FIRST_PAGE,
        `      await page.route(/\\/reveal$/, async (route) => {
        const answer = await route.fetch();
        await route.fulfill({ response: answer, json: { ...((await answer.json()) as object), told: "0900000012" } });
      });
${FIRST_PAGE}`,
      ],
    ],
    run: PHOTOS,
    red: "the whole number of another owner than the one asked about",
  },
  {
    of: "E2",
    name: "a role without Today: the whole number comes a second after the page",
    edits: [[RIGHTS, NO_TODAY, `    ${TELLING("0900000011", "await new Promise((done) => setTimeout(done, 1_000));")}\n${NO_TODAY}`]],
    run: NO_TODAY_ROLE,
    red: "the whole number, where nobody asked for it",
  },
  {
    // Two records without their photos are alike.
    of: "E2",
    name: "the photos are refused on both screens",
    edits: [onTheWay([PHOTO], "true", REFUSED)],
    run: PHOTOS,
    red: "the measure: no photo drawn on",
  },
  {
    of: "E3",
    name: "pressed right after the line came: the tests as before",
    before: LOST,
    edits: [RIGHT_AFTER, LINE_LATE],
    run: AGAIN,
    red: NOTHING_ASKED,
  },
  {
    of: "E3",
    name: "pressed right after the line came: the tests as they are now",
    edits: [RIGHT_AFTER, LINE_LATE],
    run: AGAIN,
  },
  {
    of: "E3",
    name: "a newer message is asked about before what was recorded",
    edits: [
      [
        "src/modules/messaging/reply/record.ts",
        "  if (before) return before;\n",
        `  const early = await readTalk(client, talkId);
  if (early && (await standingOf(client, early, press.suggestionId)) === "newer") throw not("newer");
  if (before) return before;
`,
      ],
    ],
    run: AGAIN,
    red: "said not recorded after recording",
  },
];

const [mode = "", ...more] = process.argv.slice(2);
const ids = mode === "vua" ? [] : [mode, ...more];
if (mode !== "vua" && ids.some((id) => !CASES.some(({ of }) => of === id))) {
  console.error("usage: pha.mjs vua | E1..E3");
  process.exit(2);
}

function sh(cmd, args, opts = {}) {
  const r = spawnSync(cmd, args, { encoding: "utf8", maxBuffer: 256 * 1024 * 1024, ...opts });
  return { status: r.status ?? 1, out: `${r.stdout ?? ""}${r.stderr ?? ""}`, text: r.stdout ?? "" };
}

/** The files of a case, whole: put back first where it asks for the old ones, then edited. Throws where an edit fits nowhere, or twice. */
function changed({ before = [], edits = [] }) {
  const files = new Map();
  for (const rel of before) {
    const old = sh("git", ["-C", ROOT, "show", `${BEFORE}:${rel}`]);
    if (old.status !== 0) throw new Error(old.out);
    if (old.text === readFileSync(join(ROOT, rel), "utf8")) throw new Error(`${rel}: the same as before`);
    files.set(rel, old.text);
  }
  for (const [rel, from, to] of edits) {
    const text = files.get(rel) ?? readFileSync(join(ROOT, rel), "utf8");
    const times = text.split(from).length - 1;
    if (times !== 1) throw new Error(`${rel}: stands ${times} times: ${from.trim().slice(0, 90)}`);
    files.set(rel, text.replace(from, () => to));
  }
  if (files.size === 0) throw new Error("changes nothing");
  return files;
}

/** The tracked files and the new ones as they stand, with the packages cloned in (copy on write, no space taken). */
function workingCopy() {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), "do-dung-cho-")));
  const files = sh("git", ["-C", ROOT, "ls-files", "-z", "-c", "-o", "--exclude-standard"]);
  if (files.status !== 0) throw new Error(files.out);
  for (const rel of files.text.split("\0").filter(Boolean)) {
    if (!existsSync(join(ROOT, rel))) continue;
    mkdirSync(dirname(join(dir, rel)), { recursive: true });
    cpSync(join(ROOT, rel), join(dir, rel), { verbatimSymlinks: true });
  }
  // Never .cache: another run beside this one empties it, and a file that goes while it is copied fails the whole copy.
  const packages = join(ROOT, "node_modules");
  const names = readdirSync(packages).filter((name) => name !== ".cache");
  mkdirSync(join(dir, "node_modules"));
  const clone = sh("cp", ["-cR", ...names.map((name) => join(packages, name)), join(dir, "node_modules")]);
  if (clone.status !== 0) throw new Error(clone.out);
  // The browser suite asks git which records a run changed (tests/e2e-db/canh-ho-so.ts).
  const init = sh("git", ["init", "-q", dir]);
  if (init.status !== 0) throw new Error(init.out);
  return dir;
}

/** Every test that ran, with its status and its first error. */
function ran(report) {
  const all = [];
  const walk = (suite) => {
    for (const spec of suite.specs ?? [])
      for (const test of spec.tests)
        for (const { status, errors } of test.results)
          if (status !== "skipped")
            all.push({
              title: spec.title,
              green: status === "passed",
              said: stripVTControlCharacters(errors[0]?.message ?? "").replace(/^\w*Error: /, ""),
            });
    for (const inner of suite.suites ?? []) walk(inner);
  };
  for (const suite of report.suites) walk(suite);
  return all;
}

function seen({ of, name, run, red }, dir) {
  const out = join(dir, ".git", "bao-cao.json");
  rmSync(out, { force: true });
  const args = ["playwright", "test", "-c", run.config, "--project=1440", "--retries=0", "--reporter=json", ...run.files];
  const r = sh("npx", [...args, "--grep", run.grep], {
    cwd: dir,
    env: { ...process.env, NO_COLOR: "1", ANTHROPIC_API_KEY: "", INIT_CWD: dir, PWD: dir, PLAYWRIGHT_JSON_OUTPUT_FILE: out },
  });
  const all = existsSync(out) ? ran(JSON.parse(readFileSync(out, "utf8"))) : [];
  const isRight = (one) => (red ? !one.green && (red instanceof RegExp ? red.test(one.said) : one.said.startsWith(red)) : one.green);
  const isSeen = all.length === run.tests && all.every(isRight);
  console.log(`${of} ${name}: ${isSeen ? (red ? `red with «${red}»` : "green") : red ? `NOT SEEN, it had to be red with «${red}»` : "NOT GREEN"}`);
  for (const { title, green, said } of all)
    console.log(`    ${green ? "green" : "red  "} ${title}${said ? `\n${said.split("\n").slice(0, 8).join("\n").replace(/^/gm, "        | ")}` : ""}`);
  if (all.length === 0) console.log(r.out.slice(-2_000));
  return isSeen;
}

/** For a trial of a few cases only. No eval sets it, and a run with it says so. */
const only = process.env["CHI_CAU"] ? new RegExp(process.env["CHI_CAU"]) : null;
if (only) console.log(`a trial, not a grading: only ${only}`);
const mine = CASES.filter(({ of, name }) => (mode === "vua" || ids.includes(of)) && (!only || only.test(name)));
let dir;
let failed = 0;
try {
  for (const one of mine) {
    try {
      changed(one);
    } catch (error) {
      failed += 1;
      console.error(`${one.of} ${one.name}: ${error instanceof Error ? error.message : error}`);
    }
  }
  if (mode === "vua") console.log(`${mine.length} cases: ${failed} do not fit the code`);
  else if (failed === 0) {
    dir = workingCopy();
    for (const one of mine) {
      const files = changed(one);
      for (const [rel, text] of files) writeFileSync(join(dir, rel), text);
      if (!seen(one, dir)) failed += 1;
      for (const rel of files.keys()) cpSync(join(ROOT, rel), join(dir, rel));
    }
    console.log(`${mine.length - failed}/${mine.length} cases went as they had to`);
  }
} catch (error) {
  failed += 1;
  console.error(String(error instanceof Error ? error.message : error));
} finally {
  if (dir) rmSync(dir, { recursive: true, force: true });
}
process.exit(failed === 0 ? 0 : 1);
