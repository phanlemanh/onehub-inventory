// The red side of the scenes: each test applies one break to the product and asks the scene that guards against it to fail with its
// own message. Runs only in the copy of the tree that pha.mjs makes, because it rewrites files of src/; a break of the database is
// made in this run's scratch database. The breaks a database or a unit test sees are in pha-bang.mjs.
import { readFileSync, writeFileSync } from "node:fs";
import { stripVTControlCharacters } from "node:util";

import { type Browser, type BrowserContext, expect, test } from "@playwright/test";
import pg from "pg";

import { DB_URL } from "../../../playwright.db.config";
import { play, type Scenes } from "../../../tests/e2e-db/giao-san";
import { SCENES as MARK } from "../../../tests/e2e-db/nhan-chu-nha-dau";
import { SCENES as RIGHTS } from "../../../tests/e2e-db/nhan-chu-nha-dung-nguoi";
import { SCENES as SEND } from "../../../tests/e2e-db/nhan-chu-nha-gui";
import { SCENES as NOT_SENT } from "../../../tests/e2e-db/nhan-chu-nha-khong-di";
import { SCENES as DRAWER } from "../../../tests/e2e-db/nhan-chu-nha-ngan";
import { SCENES as INSIDE } from "../../../tests/e2e-db/nhan-chu-nha-noi-bo";
import { SCENES as BUTTON } from "../../../tests/e2e-db/nhan-chu-nha-nut";
import { SCENES as ANSWER } from "../../../tests/e2e-db/nhan-chu-nha-tra-loi";
import { SCENES as NEXT } from "../../../tests/e2e-db/nhan-chu-nha-viec-ke";
import { sleep } from "../../../tests/e2e-db/zalo-san";
import { functionOf, replaceOnce } from "./di-tru";
import { fellOver } from "./sap";

const MESSAGING = "src/modules/messaging";
const TODAY = "src/modules/workspace/ui/today-screen.tsx";

type Edit = [where: string, from: string, to: string];
/** The service calls Zalo three seconds after it may: a scene that counts the calls before the task has ended does not see this one. */
const LATE_CALL: Edit = [
  "services/zalo/src/task-table.ts",
  "        void this.#start(held, connected.at);\n",
  "        setTimeout(() => void this.#start(held, connected.at), 3_000);\n",
];
/** The drawer sends by itself, this long after it has read whom it is with. */
const byItself = (ms: number): Edit => [
  `${MESSAGING}/ui/ask/use-ask.ts`,
  "    again.current = read;\n    void read();\n",
  `    again.current = read;
    const press = () => {
      if (!on || !who) return;
      const conversationId = shown.current.get(who);
      const body = { requestId: crypto.randomUUID(), contactId: who, conversationId, text: "chào" };
      void door(\`/asks/\${listingId}\`, "POST", body);
    };
    void read().then(() => setTimeout(press, ${ms}));\n`,
];
type Break = {
  of: Scenes;
  /** How the name of the scene starts. */
  scene: string;
  /** The scene makes this door of the product's own server fail, once, to read what it logs. */
  fails?: string;
  want: string;
  files?: Edit[];
  /** The same, in the last definition of a function in the migrations. */
  functions?: Edit[];
  /** What is run, and what takes it back. */
  sql?: [string, string];
};

const BREAKS: Record<string, Break> = {
  "E1 sàn đã ngắt vẫn có nút": {
    of: BUTTON,
    scene: "E1 ·",
    want: "message button without a channel",
    files: [
      [
        `${MESSAGING}/ask-store.ts`,
        'const zalo = channel === "not-connected" ? null : channel;',
        'const zalo = channel === "not-connected" ? "lost" : channel;',
      ],
    ],
  },
  "E2 vừa gộp mà vẫn gửi được cho người là bạn": {
    of: DRAWER,
    scene: "E2 · bạn vừa gộp",
    want: "merged friend mark opened the composer",
    functions: [
      [
        "messaging_refusal",
        "    if app.messaging_ground(v_talk.id) is null then",
        "    if v_talk.last_in_seq is not null and app.messaging_ground(v_talk.id) is null then",
      ],
    ],
  },
  "E2 mở lại ngăn thì tự gửi lại, lời gọi đi muộn": {
    of: DRAWER,
    scene: "E2 · họ huỷ kết bạn",
    want: "sent again by itself",
    files: [byItself(500), LATE_CALL],
  },
  "E4 một lần bấm hỏi mọi dòng": {
    of: SEND,
    scene: "E4 · bấm mọi nút",
    want: "more than one task for one press",
    files: [
      [
        TODAY,
        "            const { listing: l } = messaged;\n",
        `            const { listing: l } = messaged;
              void (async () => {
                for (const { listing } of queue.items) {
                  const at = "/api/v1/messaging/asks/" + listing.id;
                  type Shown = { contactId: string; talk: { conversationId: string } };
                  const { contactId, talk } = (await (await fetch(at)).json()) as Shown;
                  const { conversationId } = talk;
                  const body = JSON.stringify({ requestId: crypto.randomUUID(), contactId, conversationId, text: "chào" });
                  await fetch(at, { method: "POST", headers: { "content-type": "application/json" }, body });
                }
              })();\n`,
      ],
    ],
  },
  "E4 để yên chín phút thì tự gửi, lời gọi đi muộn": {
    of: SEND,
    scene: "E4 · mười phút để yên",
    want: "sent while nobody pressed",
    // The last of the ten minutes: nothing after it gives the call time to be seen.
    files: [byItself(570_000), LATE_CALL],
  },
  "E5 dấu của lượt trước còn lại": {
    of: MARK,
    scene: "E5 · nhắn không phải",
    want: "stale mark in a new round",
    files: [
      [`${MESSAGING}/ask.ts`, " && (start === null || ms(a.at) >= ms(start)));", ");"],
    ],
  },
  "E6 Hôm nay thôi hỏi khi tin đã tới": {
    of: ANSWER,
    scene: "E6 · trả lời hiện",
    want: "no answer after a minute, without a reload",
    files: [
      [
        "src/modules/workspace/ui/use-asks.ts",
        '({ kind }) => kind !== "not-sent"',
        '({ kind }) => kind === "sending"',
      ],
    ],
  },
  "E7 nối lại thì tự gửi": {
    of: NOT_SENT,
    scene: "E7 · Zalo từ chối",
    want: "sent when the line came back",
    sql: [
      `create function app.pha_gui_lai() returns trigger language plpgsql security definer set search_path = pg_catalog, pg_temp as $f$
       begin
         update public.conversation_entries e set delivery = 'sending', why = null
          from public.messaging_tasks t where t.entry_id = e.id and t.company_id = new.company_id and t.why = 'offline';
         update public.messaging_tasks t set state = 'waiting', why = null, ended_at = null
          where t.company_id = new.company_id and t.kind = 'send-text' and t.why = 'offline';
         return null;
       end $f$;
       create trigger pha_gui_lai after update of state on messaging_channels
         for each row when (new.state = 'connected' and old.state <> 'connected') execute function app.pha_gui_lai()`,
      "drop trigger pha_gui_lai on messaging_channels; drop function app.pha_gui_lai()",
    ],
  },
  "E8 ai đọc được cuộc cũng hỏi được về căn": {
    of: RIGHTS,
    scene: "E8 · bốn vai",
    want: "reader can send from today",
    files: [
      [
        `${MESSAGING}/ask-store.ts`,
        '  if (!hasToday(await rolesOf(client))) return "not-found";\n  const state = await readInboxState(client);\n  const talk =',
        "  const state = await readInboxState(client);\n  const talk =",
      ],
    ],
    functions: [
      [
        "messaging_ask_refusal",
        "and l.removed_at is null and l.list_agent_user_id = p_user",
        "and l.removed_at is null",
      ],
    ],
  },
  "E9 chữ của tin vào nhật ký của máy chủ sản phẩm": {
    of: INSIDE,
    scene: "E9 · tin với chủ nhà",
    fails: "/api/v1/messaging/asks/",
    want: "chuoi-cau-hoi-chu-nha in next-development.log",
    files: [
      [
        `${MESSAGING}/inbox-http.ts`,
        'if (!parsed.success) return error("bad-request");',
        'if (!parsed.success) return error("bad-request");\n        console.error("[messaging]", JSON.stringify(parsed.data));',
      ],
    ],
  },
  "E9 chữ của tin vào nhật ký của dịch vụ Zalo": {
    of: INSIDE,
    scene: "E9 · tin với chủ nhà",
    fails: "/api/v1/messaging/asks/",
    want: "chuoi-cau-hoi-chu-nha in the service's log",
    files: [
      [
        "services/zalo/src/task-table.ts",
        '    log("task-ended", { channelId, kind, ...(code !== undefined && { code }) });\n',
        // Around log.ts, which takes no text: a line somebody left behind.
        '    log("task-ended", { channelId, kind, ...(code !== undefined && { code }) });\n    console.error(JSON.stringify(held.task));\n',
      ],
    ],
  },
  "E9 giá sàn theo link ra ngoài": {
    of: INSIDE,
    scene: "E9 · tin với chủ nhà",
    fails: "/api/v1/messaging/asks/",
    want: "message on the customer page",
    files: [
      [
        "src/modules/sharing/list-share-links.ts",
        "select l.id, l.company_id, l.sender_id, l.code, l.recipient_name,",
        "select l.id, l.company_id, l.sender_id, l.code, (select max(f.net_amount)::text from owner_floor_prices f) as recipient_name,",
      ],
    ],
  },
  "E9 câu hỏi chủ nhà theo link ra ngoài": {
    of: INSIDE,
    scene: "E9 · tin với chủ nhà",
    fails: "/api/v1/messaging/asks/",
    want: "message on the customer page",
    files: [
      [
        "src/modules/sharing/list-share-links.ts",
        "select l.id, l.company_id, l.sender_id, l.code, l.recipient_name,",
        "select l.id, l.company_id, l.sender_id, l.code, (select string_agg(e.text, ' ') from conversation_entries e where e.kind = 'out') as recipient_name,",
      ],
    ],
  },
  "E10 sàn đã ngắt mà hồ sơ vẫn mở Hộp thư": {
    of: NEXT,
    scene: "E10 · từ hồ sơ",
    want: "a way to an inbox the brokerage has not connected",
    files: [
      [
        `${MESSAGING}/relation-store.ts`,
        '  if (!inbox?.lookup || inbox.channel.state === "not-connected") return null;',
        "  if (!inbox?.lookup) return null;",
      ],
    ],
  },
  "E10 ai đọc được cuộc cũng thấy việc kế": {
    of: NEXT,
    scene: "E10 · việc kế",
    want: "next task shown to a non-holder",
    files: [
      [
        "src/modules/listings/kept-units.ts",
        "readOwned(client, \"l.list_agent_user_id::text = current_setting('app.user_id', true)\")",
        'readOwned(client, "true")',
      ],
      [
        `${MESSAGING}/ask-store.ts`,
        "  const tasks: NextTasks = {};\n",
        // Only for whoever has no task of their own: the keeper is measured first, and their list stays what it was.
        '  if (due.length === 0) due.push(...[...units.keys()].map((id) => ({ id, task: "price" as const })));\n  const tasks: NextTasks = {};\n',
      ],
      [`${MESSAGING}/ask-store.ts`, "  if (!hasToday(await rolesOf(client))) return { tasks: {}, keeps: false };\n", ""],
    ],
  },
};

/** A page of the copy that says what this file last wrote into it (pha.mjs puts it there before the server starts). */
const PROBE = "src/app/api/pha-do/route.ts";
let probes = 0;

/**
 * Every answer of 500 and up that a page of this scene gets, in any window it opens, or that the scene gets when it asks a door
 * itself, which the browser says nothing of; and what stops the listening.
 */
function fallen(browser: Browser, first: BrowserContext): { said: string[]; stop: () => void } {
  const said: string[] = [];
  const listen = (context: BrowserContext) => {
    context.on("response", (answer) => {
      if (answer.status() >= 500)
        said.push(`${answer.status()} ${new URL(answer.url()).pathname}`);
    });
    const fetch = context.request.fetch.bind(context.request);
    context.request.fetch = async (...asked) => {
      const answer = await fetch(...asked);
      if (answer.status() >= 500)
        said.push(`${answer.status()} asked by the scene: ${new URL(answer.url()).pathname}`);
      return answer;
    };
  };
  listen(first);
  const open = browser.newContext.bind(browser);
  browser.newContext = async (options) => {
    const context = await open(options);
    listen(context);
    return context;
  };
  return { said, stop: () => void (browser.newContext = open) };
}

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

for (const [name, { of, scene: start, want, fails, files = [], functions = [], sql }] of Object.entries(
  BREAKS,
)) {
  const found = Object.entries(of).filter(([scene]) => scene.startsWith(start));
  if (found.length !== 1) throw new Error(`${found.length} scenes start with «${start}»`);
  const scene = found[0]![1];
  test(name, async ({ page, browser, baseURL }) => {
    test.setTimeout(scene.ms + 240_000);
    const before = new Map(files.map(([file]) => [file, readFileSync(file, "utf8")]));
    const changed = new Map<string, string>();
    for (const [fn, from, to] of functions)
      changed.set(fn, replaceOnce(changed.get(fn) ?? functionOf(process.cwd(), fn), from, to, fn));
    let failure: unknown;
    let end = async (): Promise<void> => {};
    const down = fallen(browser, page.context());
    try {
      for (const [file, from, to] of files)
        writeFileSync(file, replaceOnce(readFileSync(file, "utf8"), from, to, file));
      for (const text of changed.values()) await owner.query(text);
      if (sql) await owner.query(sql[0]);
      if (files.length > 0) await served(baseURL!);
      ({ end, failed: failure } = await play(scene, owner, baseURL!, page, browser));
    } finally {
      down.stop();
      // Clearing up after a red scene may fail as well; the product is put back all the same.
      await end().catch((error: unknown) => console.log(`${name}: clearing up: ${String(error)}`));
      for (const [file, text] of before) writeFileSync(file, text);
      for (const fn of changed.keys()) await owner.query(functionOf(process.cwd(), fn));
      if (sql) await owner.query(sql[1]);
      if (files.length > 0) await served(baseURL!); // the next break starts from the whole product
    }
    const said = failure instanceof Error ? failure.message : String(failure ?? "");
    // For whoever reads the log: why it is red, not only that the pinned words are in it.
    console.log(`${name}: ${stripVTControlCharacters(said).replace(/\s+/g, " ").slice(0, 400)}`);
    expect(said, "the break stayed green").not.toBe("");
    expect(said).toContain(want);
    // A product that fell over is red as well, and says nothing about the measure.
    expect(fellOver(said), "the product fell over under the break").toBeNull();
    const meant = down.said.findIndex((line) => fails && line.startsWith(`500 asked by the scene: ${fails}`));
    expect(down.said.filter((_, n) => n !== meant), "the product fell over under the break").toEqual([]);
  });
}
