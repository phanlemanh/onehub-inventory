// The breaks only a browser with the service sees: which scene guards against each, and the words it has to say. Run by pha.pw.ts in
// the copy of the tree; `pha.mjs vua` asks whether every one still fits the code, without a browser.
const SCREEN = "src/modules/messaging/ui/inbox";

type Break = {
  /** The scenes of tests/e2e-db/giao-<of>.ts. */
  of: string;
  /** How the name of the scene starts. */
  scene: string;
  want: string;
  files?: [file: string, from: string, to: string][];
  /** The same, in the last definition of a function in the migrations. */
  functions?: [name: string, from: string, to: string][];
  /** What is run, and what takes it back. */
  sql?: [string, string];
};

const right = (action: string, role: string, scope: string): [string, string] => [
  `insert into app.permissions (action, role, scope) values ('${action}', '${role}', '${scope}')`,
  `delete from app.permissions where action = '${action}' and role = '${role}'`,
];

const both = (one: [string, string], two: [string, string]): [string, string] => [
  `${one[0]}; ${two[0]}`,
  `${one[1]}; ${two[1]}`,
];

export const BROWSER_BREAKS: Record<string, Break> = {
  "E1 «Chưa giao» hỏi cột được giao còn trống": {
    of: "cho",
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
    of: "quyen",
    scene: "E2 · mỗi việc ở cửa",
    want: "assign kept went through",
    // Two locks hold this right, the door's table and the database's: with one of them open the other still refuses.
    files: [
      [
        "src/modules/identity/permissions.ts",
        "const cell = spec.scope[role];",
        'const cell = action === "assignConversation" && role === "ListAgent" ? "company" : spec.scope[role];',
      ],
    ],
    sql: right("assignConversation", "ListAgent", "company"),
  },
  "E2 gõ tên không có ai rồi Enter thì bỏ giao": {
    of: "quyen",
    scene: "E2 · gõ tên thì không giao cho ai",
    want: "given by Enter with nobody in the list",
    files: [
      [
        `${SCREEN}/in-charge.tsx`,
        "(id !== NOBODY && foldText(nameOf(id)).includes(foldText(by)))",
        "id === NOBODY || foldText(nameOf(id)).includes(foldText(by))",
      ],
      [
        `${SCREEN}/in-charge.tsx`,
        'autoHighlight={isAsked && (isOnlyOne || people === "not-yet")}',
        "autoHighlight",
      ],
    ],
  },
  "E2 luật mới lúc bấm, luật cũ lúc cho đi": {
    of: "quyen",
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
  // The company admin has no break here: neither screen has a place that speaks of an owner to them, whatever the right says.
  "E2 Đầu khách thấy Zalo ở Liên hệ": {
    of: "bon-noi",
    scene: "E2 · Đầu khách và Quản trị sàn",
    want: "K /contacts: not what it was before",
    // Whoever looks owners up must also read the inbox: with one of the two rights the page still says nothing.
    sql: both(right("findOwnerOnZalo", "BuyerAgent", "company"), right("viewConversations", "BuyerAgent", "company")),
  },
  "E3 giao được cho người của sàn khác": {
    of: "san-khac",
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
    of: "giao",
    scene: "E4 · hai người giao cùng lúc",
    want: "second assignment overwrote the first",
    functions: [
      ["messaging_assign", "if v_talk.assignment is distinct from p_seen then", "if false then"],
    ],
  },
  "E5 đổi người giữ căn thì hết lần giao": {
    of: "doi-tay",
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
  "E2 hồ sơ không mở mà vẫn đếm nút mời": {
    of: "quyen",
    scene: "E2 · người hai vai",
    want: "the record is not open",
    files: [
      [
        "src/components/candidate/record-panel.tsx",
        'export const RECORD_PARAM = "record";',
        'export const RECORD_PARAM = "ho-so";',
      ],
    ],
  },
  "E2 cuộc đã có tin mà vẫn có nút mời": {
    of: "quyen",
    scene: "E2 · người hai vai",
    want: "invite in the conversation colleague: something to press",
    // Two halves keep it away: the server speaks of nobody who has written, and the screen asks whether a message was exchanged.
    files: [
      [`${SCREEN}/invite.tsx`, "here: about && silent,", "here: about,"],
      ["src/modules/messaging/conversation-store.ts", "...(isSilent.has(id) && zalo?.relations", "...(zalo?.relations"],
      ["src/modules/messaging/conversation-store.ts", "(await zaloPeopleOf(client, state, silent))", "(await zaloPeopleOf(client, state))"],
    ],
  },
  "E6 giao rồi lấy lại mà vẫn còn trong danh sách": {
    of: "nguoi-la",
    scene: "E6 · người lạ hiện",
    want: "taken back and still listed",
    functions: [
      [
        "my_conversations",
        "identity.session_user_id()) g;",
        "identity.session_user_id()) g union select v.id from public.conversations v where v.company_id = app.current_company_id() and v.assigned_at is not null;",
      ],
    ],
  },
  "E6 dòng báo đếm cả cuộc đã giao": {
    of: "nguoi-la",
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
    of: "nguoi-la",
    scene: "E6 · khách mua",
    want: "first message to a stranger accepted",
    functions: [
      [
        "messaging_refusal",
        "elsif p_kind = 'send-text' and v_talk.last_in_seq is null",
        "elsif false",
      ],
    ],
  },
  "E7 coi số tự khai là đã kiểm": {
    of: "khoa",
    scene: "E7 · mạo danh",
    want: "message sent to an unverified owner",
    functions: [
      ["messaging_refusal", "if app.messaging_ground(v_talk.id) is null then", "if false then"],
    ],
  },
  "E7 gộp vào chủ nhà mà vẫn gửi được": {
    of: "khoa",
    scene: "E7 · gộp",
    want: "kept stranger can receive",
    functions: [
      [
        "messaging_asked_sides",
        "from app.messaging_sides(p_company, p_contact) s;",
        "from app.messaging_sides(p_company, p_contact) s where false;",
      ],
    ],
  },
  "E8 dấu đang mở không hết hạn": {
    of: "cung-mo",
    scene: "E8 ·",
    want: "ghost viewer",
    functions: [
      [
        "messaging_here",
        "s.seen_at <= now() - interval '45 seconds' for update",
        "s.seen_at <= now() - interval '1 day' for update",
      ],
      ["messaging_here", " and w.seen_at > now() - interval '45 seconds');", ");"],
      // The service tidies up as well, with every beat: with only the door broken, the mark still goes.
      [
        "messaging_tidy",
        "s.seen_at <= now() - interval '45 seconds' and (p_company",
        "s.seen_at <= now() - interval '1 day' and (p_company",
      ],
    ],
  },
  "E9 giao thì gọi ra Zalo": {
    of: "khong-gui",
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
    of: "du-lieu",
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
    of: "du-lieu",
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
    of: "xac-nhan",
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
  // The service calls Zalo three seconds after it may: a scene that counts before the task has ended does not see this call.
  "E13 bấm «Đúng là họ nhắn» thì gọi ra Zalo, lời gọi đi muộn": {
    of: "xac-nhan",
    scene: "E13 · có số chắc",
    want: "the press itself did something on Zalo",
    files: [
      [
        "services/zalo/src/task-table.ts",
        "        void this.#start(held, connected.at);\n",
        "        setTimeout(() => void this.#start(held, connected.at), 3_000);\n",
      ],
    ],
    functions: [
      [
        "messaging_confirm",
        "  return '{\"confirmed\": true}';\nend $f$;",
        `  insert into public.messaging_tasks (company_id, channel_id, account, kind, zalo_user, state)
    values (v_company, v_talk.channel_id, v_talk.account, 'read-profile', v_talk.zalo_user, 'waiting');
  return '{"confirmed": true}';\nend $f$;`,
      ],
    ],
  },
  "E13 gọi được cả số ghi sau tin đầu": {
    of: "xac-nhan",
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
