// The red side of the scenes: each test applies one break to the product and asks the scene that guards against it to fail with its
// own message. Runs only in the copy of the tree that pha.mjs makes, because it rewrites files of src/; a break of the database is
// made in this run's scratch database. The breaks a database or a unit test sees are in pha-bang.mjs.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { stripVTControlCharacters } from "node:util";

import { expect, test } from "@playwright/test";
import pg from "pg";

import { DB_URL } from "../../../playwright.db.config";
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

const MIGRATIONS = "db/migrations";
const SCREEN = "src/modules/messaging/ui/inbox";

type Edit = [where: string, from: string, to: string];
type Break = {
  of: Scenes;
  /** How the name of the scene starts. */
  scene: string;
  want: string;
  files?: Edit[];
  /** The same, in the last definition of a function in the migrations. */
  functions?: Edit[];
  /** What is run, and what takes it back. */
  sql?: [string, string];
};

const right = (action: string, role: string, scope: string): [string, string] => [
  `insert into app.permissions (action, role, scope) values ('${action}', '${role}', '${scope}')`,
  `delete from app.permissions where action = '${action}' and role = '${role}'`,
];

const BREAKS: Record<string, Break> = {
  "E1 «Chưa giao» hỏi cột được giao còn trống": {
    of: PLACES,
    scene: "E1 ·",
    want: "starts at «Chưa giao»",
    files: [
      [
        "src/modules/messaging/places.ts",
        "row.inCharge.length === 0",
        'row.inCharge.every((person) => person.how === "unit")',
      ],
    ],
  },
  "E2 Đầu chủ giao được cuộc của cả sàn": {
    of: RIGHTS,
    scene: "E2 · mỗi việc ở cửa",
    want: "assign kept went through",
    sql: right("assignConversation", "ListAgent", "company"),
  },
  "E2 luật mới lúc bấm, luật cũ lúc cho đi": {
    of: RIGHTS,
    scene: "E2 · người được giao gửi được",
    want: "accepted message never left",
    functions: [
      [
        "messaging_task_still_stands",
        "app.messaging_task_action(t.kind), e.conversation_id)",
        "app.messaging_task_action(t.kind), null)",
      ],
    ],
  },
  "E3 giao được cho người của sàn khác": {
    of: OTHERS,
    scene: "E3 · sàn khác",
    want: "assignee of another company",
    functions: [
      [
        "messaging_people",
        "where m.company_id = p_company and m.locked_at is null",
        "where m.locked_at is null",
      ],
    ],
  },
  "E4 không so lần giao người bấm đã thấy": {
    of: GIVE,
    scene: "E4 · hai người giao cùng lúc",
    want: "second assignment overwrote the first",
    functions: [
      ["messaging_assign", "if v_talk.assignment is distinct from p_seen then", "if false then"],
    ],
  },
  "E5 đổi người giữ căn thì hết lần giao": {
    of: HANDS,
    scene: "E5 · đổi người giữ",
    want: "assignment ended by a transfer",
    sql: [
      `create function app.pha_het_giao() returns trigger language plpgsql security definer set search_path = pg_catalog, pg_temp as $f$
       begin
         update public.conversations v set assigned_to = null
          where v.contact_id in (select o.contact_id from public.listing_owners o where o.listing_id = new.id);
         return null;
       end $f$;
       create trigger pha_het_giao after update of list_agent_user_id on listings
         for each row execute function app.pha_het_giao()`,
      "drop trigger pha_het_giao on listings; drop function app.pha_het_giao()",
    ],
  },
  "E6 dòng báo đếm cả cuộc đã giao": {
    of: STRANGER,
    scene: "E6 · người lạ hiện",
    want: "banner stays on for a handled stranger",
    functions: [
      [
        "messaging_state",
        "          and v.id not in (select g.id from app.conversations_in_charge() g (id))),",
        "),",
      ],
    ],
  },
  "E6 gửi được cho người chưa từng nhắn": {
    of: STRANGER,
    scene: "E6 · khách mua",
    want: "first message to a stranger accepted",
    functions: [
      [
        "messaging_refusal",
        "elsif p_kind = 'send-text' and v_talk.last_in_seq is null then",
        "elsif false then",
      ],
    ],
  },
  "E7 coi số tự khai là đã kiểm": {
    of: LOCK,
    scene: "E7 · mạo danh",
    want: "message sent to an unverified owner",
    functions: [
      ["messaging_refusal", "if app.messaging_ground(v_talk.id) is null then", "if false then"],
    ],
  },
  "E7 gộp vào chủ nhà mà vẫn gửi được": {
    of: LOCK,
    scene: "E7 · gộp",
    want: "kept stranger can receive",
    functions: [
      [
        "messaging_asked_sides",
        "from app.messaging_sides(p_contact) s;",
        "from app.messaging_sides(p_contact) s where false;",
      ],
    ],
  },
  "E8 dấu đang mở không hết hạn": {
    of: OPEN_TOO,
    scene: "E8 ·",
    want: "ghost viewer",
    functions: [
      [
        "messaging_here",
        "s.seen_at <= now() - interval '45 seconds' for update",
        "s.seen_at <= now() - interval '1 day' for update",
      ],
      ["messaging_here", " and w.seen_at > now() - interval '45 seconds');", ");"],
    ],
  },
  "E9 giao thì gọi ra Zalo": {
    of: SILENT,
    scene: "E9 ·",
    want: "message sent by an assignment",
    functions: [
      [
        "messaging_assign",
        "  update public.conversations v\n     set assigned_to = p_to,",
        `  insert into public.messaging_tasks (company_id, channel_id, account, kind, zalo_user, state)
    values (v_company, v_talk.channel_id, v_talk.account, 'read-profile', v_talk.zalo_user, 'waiting');
  update public.conversations v\n     set assigned_to = p_to,`,
      ],
    ],
  },
  "E10 tên người phụ trách theo link ra ngoài": {
    of: DATA,
    scene: "E10 · không gì nội bộ",
    want: "went to a customer",
    files: [
      [
        "src/modules/sharing/list-share-links.ts",
        "select l.id, l.company_id, l.sender_id, l.code, l.recipient_name,",
        "select l.id, l.company_id, l.sender_id, l.code, (select string_agg(e.about_name, ' ') from conversation_entries e where e.kind = 'assign') as recipient_name,",
      ],
    ],
  },
  "E10 xoá chủ nhà mà cuộc còn lại": {
    of: DATA,
    scene: "E10 · xoá dữ liệu",
    want: "assignment row left",
    functions: [
      [
        "messaging_follow_contact",
        "delete from public.conversations v where v.company_id = new.company_id and v.contact_id = new.id;",
        "update public.conversations v set contact_id = null where v.company_id = new.company_id and v.contact_id = new.id;",
      ],
    ],
  },
  "E13 hộp không hỏi về Zalo": {
    of: CALL,
    scene: "E13 · có số chắc",
    want: "dialog does not ask about this Zalo account",
    files: [
      [
        `${SCREEN}/lock-copy.ts`,
        ", và có nhắn cho sàn qua ${ZALO} lúc ${when} không?",
        "?",
      ],
    ],
  },
  "E13 gọi được cả số ghi sau tin đầu": {
    of: CALL,
    scene: "E13 · không có số chắc",
    want: "locked dialog without a next step",
    functions: [
      [
        "messaging_sure_numbers",
        "n.stands and n.entered_at < app.messaging_start_of(v.id)",
        "n.stands",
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

/** The function as the migrations leave it: its last definition. */
function functionOf(name: string): string {
  const start = new RegExp(`^create (or replace )?function app\\.${name}\\(`, "m");
  for (const file of readdirSync(MIGRATIONS).sort().reverse()) {
    if (!file.endsWith(".sql")) continue;
    const text = readFileSync(`${MIGRATIONS}/${file}`, "utf8");
    const from = text.search(start);
    if (from < 0) continue;
    const to = text.indexOf("$f$;", from);
    if (to < 0) throw new Error(`${name} has no end in ${file}`);
    return text.slice(from, to + 4).replace(/^create function/, "create or replace function");
  }
  throw new Error(`no function ${name} in ${MIGRATIONS}`);
}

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
      changed.set(fn, replaceOnce(changed.get(fn) ?? functionOf(fn), from, to, fn));
    let failure: unknown;
    let end = async (): Promise<void> => {};
    try {
      for (const [file, from, to] of files)
        writeFileSync(file, replaceOnce(readFileSync(file, "utf8"), from, to, file));
      for (const text of changed.values()) await owner.query(text);
      if (sql) await owner.query(sql[0]);
      if (files.length > 0) await served(baseURL!);
      ({ end, failed: failure } = await play(scene, owner, baseURL!, page, browser));
    } finally {
      // Clearing up after a red scene may fail as well; the product is put back all the same.
      await end().catch((error: unknown) => console.log(`${name}: clearing up: ${String(error)}`));
      for (const [file, text] of before) writeFileSync(file, text);
      for (const fn of changed.keys()) await owner.query(functionOf(fn));
      if (sql) await owner.query(sql[1]);
      if (files.length > 0) await served(baseURL!); // the next break starts from the whole product
    }
    const said = failure instanceof Error ? failure.message : String(failure ?? "");
    // For whoever reads the log: why it is red, not only that the pinned words are in it.
    console.log(`${name}: ${stripVTControlCharacters(said).replace(/\s+/g, " ").slice(0, 400)}`);
    expect(said, "the break stayed green").not.toBe("");
    expect(said).toContain(want);
  });
}
