// The red side of the measures: each test applies one break to the product and asks the scene that guards against it to
// fail with its own message. Runs only in the copy of the tree that pha.mjs makes, because it rewrites files of src/ and
// services/; a break of the database is made in this run's scratch database.
import { readFileSync, writeFileSync } from "node:fs";
import { stripVTControlCharacters } from "node:util";

import { expect, test } from "@playwright/test";
import pg from "pg";

import { DB_URL } from "../../../playwright.db.config";
import { SCENES, type Scene } from "../../../tests/e2e-db/hop-thu-canh";
import { makeInbox } from "../../../tests/e2e-db/hop-thu-san";
import { sleep } from "../../../tests/e2e-db/zalo-san";

const MIGRATION = "db/migrations/072_hop_thu_zalo.sql";
const TASKS = "services/zalo/src/task-table.ts";
const QUEUE = "services/zalo/src/message-queue.ts";
const FAKE = "services/zalo/test/fake-adapter.ts";
const REQUEST = "src/modules/messaging/service-request.ts";
const STORE = "src/modules/messaging/conversation-store.ts";
const UNITS = "src/modules/listings/kept-units.ts";
const BOX = "src/modules/messaging/ui/inbox/write-box.tsx";
const DRAFTS = "src/modules/messaging/ui/inbox/drafts.tsx";
const FEED = "src/modules/messaging/ui/inbox/use-inbox.ts";
const SCREEN = "src/modules/messaging/ui/inbox/inbox-screen.tsx";
const LINKS = "src/modules/sharing/list-share-links.ts";
const WORK = "messaging_service_work";
const PLACE = "messaging_place_task";
const REFUSAL = "messaging_refusal";
const ATTACH = "messaging_attach";
const HELD = "messaging_count_held";

type Break = {
  /** A name of SCENES. */
  scene: keyof typeof SCENES;
  /** Every one must be in the failure. */
  want: string[];
  /** `[file, what stands there, what stands there instead]`. */
  files?: [string, string, string][];
  /** The same, in a function of the migration. */
  functions?: [string, string, string][];
  /** Rules and indexes that would stop the break before the scene sees it. */
  without?: string[];
};

const ANY_KEEPER: [string, string, string] = [
  UNITS,
  "where l.list_agent_user_id::text = current_setting('app.user_id', true)",
  "where true",
];

const BREAKS: Record<string, Break> = {
  "E1 một tin sai khuôn làm hỏng cả gói": {
    scene: "một tin hỏng giữa hai tin tốt",
    want: ["good message lost"],
    files: [
      [
        REQUEST,
        "Message.safeParse(one).data ?? { messageRef: one.messageRef }",
        "Message.parse(one)",
      ],
    ],
  },
  "E1 bỏ khoá duy nhất theo mã tin": {
    scene: "tin tới đúng cuộc",
    want: ["duplicate message"],
    functions: [
      [
        "messaging_store_message",
        "e.conversation_id = v_id and e.message_ref = v_ref",
        "e.conversation_id = v_id and false",
      ],
    ],
    without: ["conversation_entries_one_message"],
  },
  "E1 bỏ lọc nhóm": {
    scene: "tin tới đúng cuộc",
    want: ["group message stored"],
    files: [[FAKE, 'event.type === "message" && !event.group', 'event.type === "message"']],
  },
  "E1 coi là đã nhận trước khi sản phẩm ghi": {
    scene: "mất lời gọi mang tin",
    want: ["message lost on crash"],
    files: [[QUEUE, "this.#given.push(key);", "this.#given.push(key);\n      this.#held.delete(key);"]],
  },
  "E2 không gắn tin cũ khi tìm ra": {
    scene: "người chưa nhận ra",
    want: ["held messages missing"],
    functions: [
      [
        ATTACH,
        "where v.contact_id is null or v.contact_id = p_contact;",
        "where v.contact_id = p_contact;",
      ],
    ],
  },
  "E2 dò mã trên mọi căn của chủ nhà": {
    scene: "kết cục của lần tìm",
    want: ["owner of another keeper found"],
    files: [ANY_KEEPER],
  },
  "E2 không tính lại dòng báo khi gắn cuộc": {
    scene: "người chưa nhận ra",
    want: ["held line still on"],
    functions: [[ATTACH, "perform app.messaging_count_held(p_channel);", ""]],
  },
  "E2 tính dòng báo trên mọi sàn": {
    scene: "người chưa nhận ra",
    want: ["held line of another company"],
    functions: [
      [
        HELD,
        `where v.company_id = c.company_id and v.channel_id = c.id and v.account = c.account
                          and v.contact_id is null)
   where c.id = p_channel;`,
        "where v.contact_id is null);",
      ],
    ],
  },
  "E3 bỏ phép xét lại quyền lúc cho làm": {
    scene: "chuyển căn",
    want: ["sent after handover"],
    functions: [
      [
        WORK,
        "if v_why is null then\n        update",
        "if true then\n        update",
      ],
    ],
  },
  "E3 người bị khoá còn thấy chữ đang mở": {
    scene: "chuyển căn",
    want: ["a locked person still reads what was open"],
    // Both guards: what was read is dropped, and the screen draws none of it.
    files: [
      [
        FEED,
        'if (why === "signed-out" || why === "forbidden") return this.shutOut(of, why);',
        "",
      ],
      [SCREEN, 'if (problem === "signed-out") return', 'if (!inbox && problem === "signed-out") return'],
    ],
  },
  "E4 bỏ mã yêu cầu duy nhất": {
    scene: "một lần bấm",
    want: ["sent twice"],
    functions: [
      [PLACE, "and t.request_id = v_request;", "and t.request_id = v_request and false;"],
    ],
    without: ["messaging_tasks_one_request", "conversation_entries_one_request"],
  },
  "E4 thêm tên người bấm vào chữ": {
    scene: "một lần bấm",
    want: ["author name leaked"],
    functions: [[WORK, "'text', e.text)", "'text', e.author_name || ': ' || e.text)"]],
  },
  "E4 bỏ phép xét đang ghép chữ": {
    scene: "phím Enter",
    want: ["sent while composing"],
    files: [
      [
        BOX,
        "if (event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229) return;",
        "",
      ],
    ],
  },
  "E4 nối Enter thẳng vào lệnh gửi": {
    scene: "phím Enter",
    want: ["note sent by Enter"],
    files: [
      [
        BOX,
        "if (!event.repeat) void press();",
        "if (!event.repeat) void (note ? onSend(draft) : press());",
      ],
    ],
  },
  "E5 nhận lại việc đã cho làm": {
    scene: "dịch vụ chết giữa chừng",
    want: ["sent twice after restart"],
    functions: [
      [
        WORK,
        "and t.run <> v_run loop\n    perform app.messaging_end_task(r.id, 'unclear');",
        "and t.run <> v_run loop\n    update public.messaging_tasks t set state = 'waiting', run = null, granted_at = null where t.id = r.id;",
      ],
    ],
  },
  "E5 coi mất trả lời là chưa đi": {
    scene: "Zalo trả lời đủ kiểu",
    want: ["said not sent but sent"],
    files: [
      [
        TASKS,
        ': { taskId, outcome: "unclear" };',
        ': { taskId, outcome: "not-done", why: "refused" };',
      ],
    ],
  },
  "E5 mời lại việc quá một phút": {
    scene: "việc nằm quá một phút",
    want: ["stale send went out"],
    functions: [
      [
        "messaging_tidy",
        "elsif r.placed_at <= now() - interval '60 seconds' then",
        "elsif r.placed_at <= now() - interval '1 hour' then",
      ],
    ],
  },
  "E5 làm lời cho đã quá hạn": {
    scene: "lời cho làm tới muộn",
    want: ["stale send went out"],
    files: [
      [
        TASKS,
        "now - claimedAt >= Math.min(forMs, LIMITS.grantMs)",
        "now - claimedAt >= Math.max(Infinity, forMs)",
      ],
    ],
  },
  "E5 bỏ phép xét số đã đổi": {
    scene: "đổi số khi tin đang chờ",
    want: ["sent to the old number"],
    functions: [[REFUSAL, "elsif v_talk.phone_changed_at is not null then", "elsif false then"]],
  },
  "E5 đếm lại hạn mỗi lần cho": {
    scene: "lời cho làm tới muộn",
    want: ["stale send went out"],
    functions: [
      [
        WORK,
        "v_left := 20000 - floor(extract(epoch from now() - v_task.granted_at) * 1000);",
        "v_left := 20000;",
      ],
    ],
  },
  "E5 cho một kênh cầm hai việc": {
    scene: "năm tin cùng lúc",
    want: ["two tasks at once"],
    files: [
      [TASKS, "this.#inHand.set(task.channelId, claim);", "this.#inHand.set(task.taskId, claim);"],
      [TASKS, "if (taken.has(channelId) || ", "if (this.#inHand.has(taskId) || "],
      [TASKS, "return taken.add(channelId);", "return true;"],
      [
        TASKS,
        "this.#inHand.get(held.task.channelId) !== held",
        "this.#inHand.get(held.task.taskId) !== held",
      ],
      [
        TASKS,
        "this.#inHand.delete(held.task.channelId);",
        "this.#inHand.delete(held.task.taskId);",
      ],
      [TASKS, "now + LIMITS.taskGapMs", "now"],
    ],
    functions: [
      [
        WORK,
        "elsif exists (select from public.messaging_tasks t where t.channel_id = v_task.channel_id and t.state = 'granted') then",
        "elsif false then",
      ],
    ],
    without: ["messaging_tasks_one_at_a_time"],
  },
  "E6 bỏ lệnh tự mở": {
    scene: "xong rồi mở lại",
    want: ["reply hidden in done"],
    functions: [
      [
        "messaging_store_message",
        "set status = 'open', last_in_seq = v_seq",
        "set last_in_seq = v_seq",
      ],
    ],
  },
  "E7 dùng chung một ô nháp": {
    scene: "ghi chú không ra ngoài",
    want: ["note text in reply box"],
    files: [[DRAFTS, "=> `${pane} ${conversationId}`;", "=> conversationId;"]],
  },
  "E7 để ghi chú theo link ra ngoài": {
    scene: "ghi chú không ra ngoài",
    want: ["the note went to a customer"],
    files: [
      [
        LINKS,
        "select l.id, l.company_id, l.sender_id, l.code, l.recipient_name,",
        "select l.id, l.company_id, l.sender_id, l.code, (select string_agg(e.text, ' ') from conversation_entries e where e.kind = 'note') as recipient_name,",
      ],
    ],
  },
  "E8 bỏ phép so tài khoản": {
    scene: "nối số khác",
    want: ["sent from another account"],
    functions: [[REFUSAL, "elsif v_talk.account <> p_channel.account then", "elsif false then"]],
  },
  "E8 xoá nháp khi mất kết nối": {
    scene: "mất kết nối khi đang viết",
    want: ["draft lost"],
    files: [
      [BOX, "import { useRef, useState, type", "import { useEffect, useRef, useState, type"],
      [
        BOX,
        "const locked = blocked && !note;",
        'const locked = blocked && !note;\n  useEffect(() => {\n    if (locked) setDraft("");\n  });',
      ],
    ],
  },
  "E9 in lỗi thô": {
    scene: "nội dung không lộ",
    want: ["seen in", '"log"'],
    files: [
      [
        TASKS,
        "    } catch (error) {\n",
        "    } catch (error) {\n      console.error(error);\n",
      ],
    ],
  },
  "E9 bỏ lệnh xoá theo liên hệ": {
    scene: "xoá dữ liệu cá nhân",
    want: ["erased person still in inbox"],
    functions: [
      [
        "messaging_follow_contact",
        "delete from public.conversations v where v.company_id = new.company_id and v.contact_id = new.id;",
        "",
      ],
    ],
  },
  "E12 ghi nháp xuống máy": {
    scene: "chữ viết dở",
    want: ["draft kept on device"],
    files: [
      [
        DRAFTS,
        "if (text) this.texts.set(key, text);",
        "localStorage.setItem(key, text);\n    if (text) this.texts.set(key, text);",
      ],
    ],
  },
  "E12 cửa không so chủ của thẻ": {
    scene: "người khác đăng nhập ở thẻ khác",
    want: ["sent as another person"],
    files: [
      [
        "src/modules/messaging/inbox-http.ts",
        "if (drawnFor !== null && drawnFor !== tabOwner(door.ctx.userId, door.ctx.companyId))",
        'if (drawnFor === "nobody")',
      ],
    ],
  },
  "E12 đăng xuất mà không báo thẻ khác": {
    scene: "người khác đăng nhập ở thẻ khác",
    want: ["words of the person before"],
    files: [["src/app/login/sign-out.ts", "      tellSessionChanged();\n", ""]],
  },
  "E12 đổi sàn mà không báo thẻ khác": {
    scene: "đổi sàn ở thẻ khác",
    want: ["words of the company before"],
    files: [["src/app/(app)/company-switch.tsx", "        tellSessionChanged();\n", ""]],
  },
  "E12 chủ của thẻ không mang sàn": {
    scene: "đổi sàn ngay trên Hộp thư",
    want: ["the inbox of the other company never came"],
    files: [
      [
        "src/app/(app)/layout.tsx",
        "tabOwner(session.userId, session.company.id)",
        'tabOwner(session.userId, "")',
      ],
    ],
  },
  "E12 bỏ phép lọc theo người giữ": {
    scene: "căn của chủ nhà",
    want: ["unit of another keeper shown"],
    files: [ANY_KEEPER],
  },
  "E12 lấy giá từ bản chép": {
    scene: "căn của chủ nhà",
    want: ["stale asking price"],
    files: [
      [
        STORE,
        "const PAGE = 50;",
        "const PAGE = 50;\nconst kept: Record<string, ReturnType<typeof readKeptUnits>> = {};",
      ],
      [
        STORE,
        "(await readKeptUnits(client, [contactId])).map(",
        "(await (kept[contactId] ??= readKeptUnits(client, [contactId]))).map(",
      ],
    ],
  },
};

function replaceOnce(text: string, from: string, to: string, where: string): string {
  const parts = text.split(from);
  if (parts.length !== 2)
    throw new Error(`the break fits ${parts.length - 1} places of ${where}: ${from}`);
  return parts.join(to);
}

function functionOf(name: string): string {
  const text = readFileSync(MIGRATION, "utf8");
  const from = text.search(new RegExp(`^create (or replace )?function app\\.${name}\\(`, "m"));
  const to = text.indexOf("$f$;", from);
  if (from < 0 || to < 0) throw new Error(`no function ${name} in ${MIGRATION}`);
  return text.slice(from, to + 4).replace(/^create function/, "create or replace function");
}

/** A page of the copy that says what this file last wrote into it (pha.mjs puts it there before the server starts). */
const PROBE = "src/app/api/pha-do/route.ts";
let probes = 0;

/**
 * Waits until the dev server serves what is on the disk. The system tells of file changes in the order they were made, and
 * late when it is busy, so a page written after the break and served means the break is served too. A fixed wait of two
 * seconds let the old code answer, and the break looked harmless.
 */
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

/** Takes a rule or an index away, and gives back what puts it there again. */
async function takeAway(name: string): Promise<string> {
  const { rows } = await owner.query<{ at: string; def: string }>(
    "select conrelid::regclass::text as at, pg_get_constraintdef(oid) as def from pg_constraint where conname = $1",
    [name],
  );
  if (rows[0]) {
    const { at, def } = rows[0];
    await owner.query(`alter table ${at} drop constraint ${name}`);
    return `alter table ${at} add constraint ${name} ${def}`;
  }
  const index = await owner.query<{ def: string }>("select pg_get_indexdef($1::regclass) as def", [
    name,
  ]);
  await owner.query(`drop index ${name}`);
  return index.rows[0]!.def;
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

for (const [name, { scene, want, files = [], functions = [], without = [] }] of Object.entries(
  BREAKS,
))
  test(name, async ({ page, browser, baseURL }) => {
    const { run, ms = 90_000 }: Scene = SCENES[scene];
    test.setTimeout(ms + 240_000);
    const inProduct = files.some(([file]) => file.startsWith("src/"));
    const before = new Map(files.map(([file]) => [file, readFileSync(file, "utf8")]));
    const back: string[] = [];
    const w = await makeInbox(owner, baseURL!);
    let failure = "";
    try {
      for (const [file, from, to] of files)
        writeFileSync(file, replaceOnce(readFileSync(file, "utf8"), from, to, file));
      const changed = new Map<string, string>();
      for (const [fn, from, to] of functions)
        changed.set(fn, replaceOnce(changed.get(fn) ?? functionOf(fn), from, to, fn));
      for (const rule of without) back.push(await takeAway(rule));
      for (const text of changed.values()) await owner.query(text);
      if (inProduct) await served(baseURL!);
      await run(page, w, browser);
    } catch (error) {
      failure = String((error as Error).message);
    } finally {
      await w.stop();
      for (const [file, text] of before) writeFileSync(file, text);
      if (inProduct) await served(baseURL!); // the next break starts from the whole product
      for (const [fn] of functions) await owner.query(functionOf(fn));
      for (const rule of back) await owner.query(rule);
    }
    // For whoever reads the log: why it is red, not only that the pinned words are in it.
    const why = stripVTControlCharacters(failure).replace(/\s+/g, " ");
    console.log(`${name}: ${why.slice(0, 400)}`);
    expect(failure, "the break stayed green").not.toBe("");
    for (const text of want) expect(failure).toContain(text);
  });
