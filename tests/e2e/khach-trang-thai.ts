// The states of the inbox that row ZL-8a adds or says in other words, one for each row of its table the owner approved
// (_acceptance/ket-ban-va-nhan-tin-khach/design.md): who looks, how to come to it, and the words that must be read there, written
// by hand from the table and never read from the code.
import type { Page } from "@playwright/test";

import { label } from "../../src/modules/company-config";
import type { ConversationView } from "../../src/modules/messaging/conversation";
import type { RelationView } from "../../src/modules/messaging/relation";
import { pressAnswer } from "./dung-yen";
import { ago, type Said } from "./hop-thu-du-lieu";

export type BuyerScreen = {
  /** The row of the table. */
  row: `ST-${string}`;
  role: "BuyerAgent" | "TeamLead" | "ListAgent" | "CompanyAdmin";
  path?: string;
  /** The name design/screens/*.yaml gives it on its screen (in the contacts without «zalo-»). */
  declared?: string;
  change?: (all: Said) => void;
  then?: (page: Page, all: Said) => Promise<unknown>;
  says: string[];
  /** Buttons that stand there by this very name: their words may stand in a sentence as well. */
  buttons?: string[];
  hides?: string[];
  /** The words of the column «Zalo», each of them in a cell. */
  column?: string[];
  /** Still waiting: there are no regions yet. */
  bare?: true;
};

const TALK = "/inbox/c0";
const FIND = "Tìm trên Zalo";
const OPEN_CONTACTS = "Mở Liên hệ";
const SOON_MS = 30_000;
const K = { userId: "k", name: "[Tên] K", how: "contact" as const };
const press = (page: Page, name: string) => page.getByRole("button", { name, exact: true }).click();
const write = (page: Page) =>
  page.getByRole("textbox", { name: "Tin nhắn" }).fill("viết dở của mình");
const came = (id: string, text: string, more: object = {}) =>
  ({
    ...{ id, seq: Number(id.slice(1)), kind: "in", body: "text", text, wroteAt: ago(9) },
    ...more,
  }) as ConversationView["entries"][number];

/** Everybody in it only buys and is looked after by K; `mine`: K looks, and not somebody who reads the whole brokerage. */
const buyers =
  (mine: boolean, more: (all: Said) => void = () => {}) =>
  (all: Said) => {
    const about = { units: [], inCharge: [K], ...(!mine && { isBuyer: true as const }) };
    all.inbox.held = false;
    all.inbox.buyers = { dayHasRoom: true, ...(mine && { mine: "only" as const }) };
    all.inbox.conversations = all.inbox.conversations.map((row) => ({ ...row, ...about }));
    all.inbox.owners = all.inbox.owners.map((who) => ({ ...who, units: [], buyer: true as const }));
    for (const talk of Object.values(all.talks)) Object.assign(talk, about, { keptUnits: [] });
    more(all);
  };
/** The conversation that is open, as K reads it. */
const talk = (more: Partial<ConversationView>, inbox: Partial<Said["inbox"]> = {}) =>
  buyers(true, (all) => {
    Object.assign(all.talks["c0"]!, more);
    Object.assign(all.inbox, inbox);
  });
/** Somebody unknown who gave the number of a buyer, at the top of the list. */
const gaveBuyersNumber = (more: object) => (all: Said) => {
  const who = {
    ...{ id: "tx", contactId: null, name: null, units: [], inCharge: [] },
    sender: { claim: "unchecked" as const, ofBuyer: true as const, ...more },
  };
  all.inbox.buyers = { dayHasRoom: true };
  all.inbox.conversations = [
    { ...all.inbox.conversations[0]!, ...who },
    ...all.inbox.conversations,
  ];
  all.talks["tx"] = { ...all.talks["c0"]!, keptUnits: [], ...who };
};
/** The conversation is gone while they write; the screen asks again every three seconds. */
const loses =
  (says: string, fault: (all: Said) => void): NonNullable<BuyerScreen["then"]> =>
  async (page, all) => {
    await write(page);
    fault(all);
    all.inbox.conversations = all.inbox.conversations.slice(1);
    await page.getByText(says).first().waitFor({ timeout: SOON_MS });
  };
/** Somebody found from the contacts, with whom no word was exchanged yet. */
const SILENT = { contactId: "v", name: "[Tên] Vân", talk: "sample-v" };
const SILENT_PATH = `/inbox/${SILENT.contactId}?conversation=${SILENT.talk}`;
const silent = (
  relation: Partial<RelationView>,
  { block = null, inviteRoom = true }: { block?: ConversationView["block"]; inviteRoom?: boolean },
) =>
  buyers(true, ({ inbox, talks }) => {
    const { contactId, name, talk: id } = SILENT;
    const room = { lookRoom: true, inviteRoom: true, greeting: "Chào [Tên]" };
    inbox.offer = { state: "connected", ...room, buyers: { ...room, inviteRoom } };
    Object.assign(
      inbox.owners.find((one) => one.contactId === contactId)!,
      {
        ...{ phones: 1, found: true },
        relation: {
          ...{ known: "person", buyer: true, conversationId: id, relation: "none" },
          ...{ missed: false, talked: false, ...relation },
        } satisfies RelationView,
      },
    );
    talks[contactId] = {
      ...{ id, contactId, name, units: [], status: "open", waiting: false, block, entries: [] },
      ...{ more: false, keptUnits: [], recorded: [], unkept: [] },
      ...{ inCharge: [K], assignedTo: null, assignment: null },
    };
  });
/** The record of a contact of the sample company: the second of its buyers is the viewer's, the first and the last a colleague's. */
const CONTACTS = "/contacts?loai=Buyer&zalo=";
export const openBuyer = (n: string) => async (page: Page) => {
  const name = page.getByText(`[Tên] ${label("Buyer")} ${n} · MAU`, { exact: true });
  await name.locator("visible=true").first().click();
  await page.locator('[data-slot="record-panel"]').waitFor();
};
const editBuyer = async (page: Page) => {
  await openBuyer("02")(page);
  await page
    .locator('[data-slot="record-panel"]')
    .getByRole("button", { name: label("Edit"), exact: true })
    .click();
};
/** An invitation is written to the buyer who is the viewer's, and the door refuses it. */
const refusedAs = (why: "locked" | "old-account") => async (page: Page) => {
  await page.route("**/api/v1/messaging/invitations", (route) =>
    route.fulfill({ status: 409, json: { error: "conflict", why } }),
  );
  await openBuyer("02")(page);
  await press(page, "Kết bạn");
  await pressAnswer(page.getByRole("button", { name: "Gửi lời mời", exact: true }));
};
const NO_INVITATIONS = "Hôm nay đã hết lượt mời khách kết bạn.";
const OWN_CONTACT = "Khách có số mới thì ghi số ấy thành liên hệ riêng, tìm trên Zalo, rồi";
const NO_LONGER = "Bạn không còn xem được cuộc trò chuyện này.";
const MERGED = { at: "2026-12-24T03:00:00.000Z", by: "[Tên] T" };
const MERGE_SAYS = "Gộp từ hai liên hệ ngày 24/12, [Tên] T gộp.";
const CALL_FIRST = "Chưa chắc là khách của bạn thì gọi trước.";
/** The day the invitations below went out, 10:00 in Vietnam. */
const INVITED_AT = "2026-12-24T03:00:00.000Z";
const vietnamYear = new Intl.DateTimeFormat("en", {
  timeZone: "Asia/Ho_Chi_Minh",
  year: "numeric",
});
/** That day as the screen has to say it: with its year once the year is over. Worked out here, never by the screen's own rule. */
export const invitedDay = (now: Date) =>
  vietnamYear.format(now) === "2026" ? "24/12" : "24/12/2026";

export const BUYER_STATES: Record<string, BuyerScreen> = {
  loading: {
    row: "ST-inbox-khach-loading",
    role: "BuyerAgent",
    change: buyers(true, (all) => void (all.faults["/inbox"] = "never")),
    says: ["Hộp thư"],
    bare: true,
  },
  empty: {
    row: "ST-inbox-khach-trong",
    role: "BuyerAgent",
    declared: "buyers-empty",
    change: buyers(true, (all) => void (all.inbox.conversations = [])),
    says: ["Chưa có khách nào của bạn nhắn tới. Mở Liên hệ để mời khách kết bạn.", OPEN_CONTACTS],
  },
  error: {
    row: "ST-inbox-khach-error",
    role: "BuyerAgent",
    change: buyers(true, (all) => void (all.faults["/inbox"] = 500)),
    says: ["Thử lại"],
    bare: true,
  },
  "lead-sees-first": {
    row: "ST-inbox-khach-nhac",
    role: "BuyerAgent",
    declared: "buyers-lead-sees-first",
    change: buyers(true),
    says: ["Khách chưa tìm trên Zalo mà nhắn tới thì Trưởng nhóm có thể thấy trước.", "[Tên] An"],
  },
  waiting: {
    row: "ST-inbox-khach-cho-tra-loi",
    role: "BuyerAgent",
    change: buyers(true),
    says: ["Chờ trả lời", "[Tên] An"],
  },
  // A phone shows the conversation in place of the list: there the sentence at its foot says it.
  "waiting, the conversation": {
    row: "ST-inbox-khach-cho-tra-loi",
    role: "BuyerAgent",
    path: TALK,
    change: buyers(true),
    says: [
      "Đã trả lời trên điện thoại của sàn thì bấm «Xong»: tin ấy không hiện ở đây.",
      "Gửi từ Zalo của sàn, khách không thấy tên bạn.",
    ],
  },
  "no-longer-theirs": {
    row: "ST-inbox-khach-mat-quyen",
    role: "BuyerAgent",
    declared: "buyer-no-longer-mine",
    path: TALK,
    change: buyers(true),
    then: loses(NO_LONGER, (all) => void (all.faults[TALK] = 404)),
    says: [NO_LONGER, "Chữ bạn viết dở chưa gửi, còn ở đây để chép."],
    hides: ["Ừ em"],
  },
  stopped: {
    row: "ST-inbox-khach-tin-dung",
    role: "BuyerAgent",
    declared: "buyer-not-gone",
    path: TALK,
    change: talk({
      entries: [
        came("e1", "Chị hỏi căn hôm trước"),
        {
          ...{ id: "e2", seq: 2, kind: "out", text: "Dạ em gửi chị", author: "[Tên] K" },
          ...{ at: ago(4), delivery: "not-sent" },
        },
      ],
    }),
    says: ["Chưa đi.", "Gửi lại"],
  },
  unplaced: {
    row: "ST-inbox-chua-ro-phia",
    role: "TeamLead",
    declared: "side-unclear",
    path: TALK,
    change: (all) => {
      all.inbox.buyers = { dayHasRoom: true };
      Object.assign(all.talks["c0"]!, {
        bothSides: true,
        entries: [
          came("e1", "Căn của chị còn bán", { side: "list" }),
          came("e2", "Em gửi chị căn kia", { side: "unclear" }),
        ],
      });
    },
    says: ["Chưa rõ phía", "Về căn đang bán", "Về việc mua"],
  },
  "being-read": {
    row: "ST-inbox-cho-gan-phia",
    role: "ListAgent",
    declared: "being-read",
    path: TALK,
    change: (all) => {
      const { last: _last, lastAt: _at, ...first } = all.inbox.conversations[0]!;
      all.inbox.conversations[0] = { ...first, beingRead: true };
      all.talks["c0"]!.beingRead = true;
    },
    says: ["Có tin mới, Trưởng nhóm đang xem."],
  },
  "assignment-paused": {
    row: "ST-inbox-giao-tam-dung",
    role: "ListAgent",
    declared: "assignment-paused",
    path: TALK,
    then: async (page, all) => {
      await page.route(/\/api\/v1\/messaging\/inbox\/c0/, (route) =>
        route.fulfill({ status: 404, json: { error: "not-found", why: "assignment-paused" } }),
      );
      await loses("Người này là khách mua.", () => {})(page, all);
    },
    says: [
      "Người này là khách mua. Trưởng nhóm lo tiếp cuộc trò chuyện này.",
      "Chữ bạn viết dở chưa gửi, còn ở đây để chép.",
    ],
    hides: ["Ừ em"],
  },
  "not-given-by-hand": {
    row: "ST-inbox-giao-khach",
    role: "TeamLead",
    declared: "buyer-not-given",
    path: TALK,
    change: buyers(false),
    says: ["Khách mua thì đổi người phụ trách ở Liên hệ.", OPEN_CONTACTS, "[Tên] K"],
  },
  // The admin may not open the contacts: the sentence, and no way that ends in a refusal.
  "not-given-by-the-admin": {
    row: "ST-inbox-giao-khach",
    role: "CompanyAdmin",
    path: TALK,
    change: buyers(false),
    says: ["Khách mua thì đổi người phụ trách ở Liên hệ.", "[Tên] K"],
    hides: [OPEN_CONTACTS],
  },
  held: {
    row: "ST-inbox-chua-nhan-ra-dau-chu",
    role: "ListAgent",
    declared: "held-not-my-owner",
    says: ["Không phải chủ nhà của bạn thì nhờ Trưởng nhóm."],
  },
  "number-changed": {
    row: "ST-khach-tim-lai",
    role: "BuyerAgent",
    declared: "buyer-look-again",
    path: TALK,
    change: talk({
      block: "number-changed",
      closed: "number-changed",
      find: { phones: 1, version: 1 },
    }),
    says: ["Số của khách đã đổi. Tìm lại trên Zalo trước khi nhắn.", FIND],
  },
  "number-changed, in the contacts": {
    row: "ST-khach-tim-lai",
    role: "BuyerAgent",
    path: `${CONTACTS}buyers-number-changed`,
    declared: "buyer-look-again",
    then: openBuyer("02"),
    says: ["Số của khách đã đổi. Tìm lại trên Zalo trước khi nhắn.", FIND],
    hides: ["Kết bạn"],
  },
  merged: {
    row: "ST-inbox-khach-vua-gop",
    role: "BuyerAgent",
    declared: "buyer-merged",
    path: TALK,
    change: talk({ merged: { ...MERGED, tail: "012" } }),
    says: [`${MERGE_SAYS} Tìm ra người này bằng số đuôi 012. ${CALL_FIRST}`],
    buttons: ["Gửi"],
  },
  "merged, read by the admin": {
    row: "ST-inbox-khach-vua-gop",
    role: "CompanyAdmin",
    path: TALK,
    change: buyers(false, (all) => void (all.talks["c0"]!.merged = MERGED)),
    says: [`${MERGE_SAYS} ${CALL_FIRST}`],
  },
  locked: {
    row: "ST-khach-dang-khoa",
    role: "BuyerAgent",
    declared: "buyer-locked",
    path: TALK,
    change: talk({ block: "locked", lock: { why: "locked" } }),
    says: ["Cuộc này đang khoá gửi. Nhờ Trưởng nhóm."],
    hides: ["Gửi", FIND],
  },
  "locked, in the contacts": {
    row: "ST-khach-dang-khoa",
    role: "BuyerAgent",
    path: `${CONTACTS}buyers`,
    declared: "buyer-locked",
    then: refusedAs("locked"),
    says: ["Cuộc này đang khoá gửi. Nhờ Trưởng nhóm."],
  },
  "second-person": {
    row: "ST-khach-zalo-thu-hai",
    role: "BuyerAgent",
    declared: "buyer-second-zalo",
    path: TALK,
    change: buyers(true, (all) => {
      const closed = {
        ...{ block: "number-changed", closed: "number-changed", find: { phones: 1, version: 1 } },
      } as const;
      Object.assign(all.talks["c0"]!, closed);
      all.lookup = { state: "done", why: "attached" };
    }),
    then: (page) => press(page, FIND),
    says: ["Số này ra một Zalo khác đang nhắn với sàn. Nhờ Trưởng nhóm."],
  },
  "second-person, in the contacts": {
    row: "ST-khach-zalo-thu-hai",
    role: "BuyerAgent",
    path: `${CONTACTS}buyers-second`,
    declared: "buyer-second",
    then: openBuyer("02"),
    says: ["Số này ra một Zalo khác đang nhắn với sàn. Nhờ Trưởng nhóm."],
    hides: ["Kết bạn"],
  },
  "earlier-channel": {
    row: "ST-khach-sai-zalo-san",
    role: "BuyerAgent",
    declared: "buyer-old-account",
    path: TALK,
    change: talk({ block: "old-account", closed: "old-account", find: { phones: 1, version: 1 } }),
    says: ["Cuộc này thuộc số Zalo trước của sàn. Gọi khách, hoặc tìm lại trên Zalo.", FIND],
  },
  "earlier-channel, in the contacts": {
    row: "ST-khach-sai-zalo-san",
    role: "BuyerAgent",
    path: `${CONTACTS}buyers`,
    declared: "buyer-old-account",
    then: refusedAs("old-account"),
    says: ["Cuộc này thuộc số Zalo trước của sàn. Gọi khách, hoặc tìm lại trên Zalo.", FIND],
  },
  "number-of-a-buyer": {
    row: "ST-inbox-so-khach-mua",
    role: "TeamLead",
    declared: "number-of-a-buyer",
    path: "/inbox?conversation=tx",
    change: gaveBuyersNumber({ find: true }),
    says: ["Số này là của một khách mua trong sàn.", FIND],
  },
  "number-of-a-buyer, given to somebody": {
    row: "ST-inbox-so-khach-mua",
    role: "ListAgent",
    path: "/inbox?conversation=tx",
    change: gaveBuyersNumber({}),
    says: ["Số này là của một khách mua trong sàn. Nhờ Trưởng nhóm tìm."],
    hides: [FIND],
  },
  friend: {
    row: "ST-inbox-khach-la-ban",
    role: "BuyerAgent",
    declared: "buyer-friend",
    path: SILENT_PATH,
    change: silent({ relation: "friend" }, {}),
    then: (page) => page.getByRole("textbox", { name: "Tin nhắn" }).waitFor(),
    says: ["Đã là bạn với Zalo của sàn."],
    buttons: ["Gửi"],
  },
  invited: {
    row: "ST-inbox-khach-da-moi",
    role: "BuyerAgent",
    declared: "buyer-invited",
    path: SILENT_PATH,
    change: silent(
      {
        invitation: {
          ...{ state: "asked", at: INVITED_AT, by: "[Tên] K", mine: true },
          ...{ held: true, lookedSince: false },
        },
      },
      { block: "never-wrote" },
    ),
    says: [`Đã mời kết bạn ${invitedDay(new Date())} · [Tên] K`, "Khách đồng ý thì nhắn được."],
  },
  "invited by somebody else": {
    row: "ST-inbox-khach-da-moi",
    role: "BuyerAgent",
    path: SILENT_PATH,
    change: silent(
      {
        invitation: {
          ...{ state: "asked", at: INVITED_AT, mine: false },
          ...{ held: true, lookedSince: false },
        },
      },
      { block: "never-wrote" },
    ),
    says: [`Đã mời kết bạn ${invitedDay(new Date())}\n`, "Khách đồng ý thì nhắn được."],
  },
  "no-invitations-left": {
    row: "ST-khach-het-moi",
    role: "BuyerAgent",
    declared: "buyer-invites-full",
    path: SILENT_PATH,
    change: silent({}, { block: "never-wrote", inviteRoom: false }),
    says: [NO_INVITATIONS],
    hides: ["Kết bạn"],
  },
  "no-invitations-left, in the contacts": {
    row: "ST-khach-het-moi",
    role: "BuyerAgent",
    path: `${CONTACTS}buyers-full`,
    declared: "buyer-invites-full",
    then: openBuyer("01"),
    says: [NO_INVITATIONS],
    hides: ["Kết bạn"],
  },
  "not-theirs": {
    row: "ST-khach-chan",
    role: "BuyerAgent",
    path: `${CONTACTS}buyers`,
    declared: "buyer-not-from-inbox",
    then: openBuyer("10"),
    says: ["Không nhắn được cho liên hệ này từ Hộp thư. Nhờ Trưởng nhóm."],
  },
  "number-after-merge": {
    row: "ST-khach-them-so-da-gop",
    role: "BuyerAgent",
    path: `${CONTACTS}buyers-merged`,
    declared: "buyer-merged-number",
    then: editBuyer,
    says: [`${OWN_CONTACT} nhờ Trưởng nhóm gộp.`],
  },
  "number-after-merge, the team lead": {
    row: "ST-khach-them-so-da-gop",
    role: "TeamLead",
    path: `${CONTACTS}buyers-merged`,
    then: editBuyer,
    says: [`${OWN_CONTACT} mới gộp.`],
  },
  column: {
    row: "ST-contacts-cot-zalo",
    role: "BuyerAgent",
    path: `${CONTACTS}buyers`,
    declared: "buyer-column",
    column: [
      ...["Chưa tìm", "Chưa kết bạn", "Đã mời", "Đã là bạn", "Không thấy Zalo"],
      ...["Chưa rõ đã mời", "—"],
    ],
    says: [],
  },
  "no-lookups-left": {
    row: "ST-khach-het-tim",
    role: "BuyerAgent",
    declared: "buyer-lookups-full",
    change: buyers(true, (all) => void (all.inbox.buyers!.dayHasRoom = false)),
    then: (page) => page.getByRole("searchbox").fill("Vân"),
    says: ["Hôm nay đã hết lượt tìm khách trên Zalo."],
    hides: [FIND],
  },
  "no-lookups-left, in the contacts": {
    row: "ST-khach-het-tim",
    role: "BuyerAgent",
    path: `${CONTACTS}buyers-no-lookups`,
    declared: "buyer-lookups-full",
    then: openBuyer("02"),
    says: ["Hôm nay đã hết lượt tìm khách trên Zalo."],
    hides: [FIND],
  },
  "none-left-for-anybody": {
    row: "ST-khach-het-ca-san",
    role: "BuyerAgent",
    change: buyers(true, (all) => void (all.inbox.dayHasRoom = false)),
    then: (page) => page.getByRole("searchbox").fill("Vân"),
    says: ["Hôm nay sàn đã hết lượt tìm trên Zalo."],
    hides: [FIND],
  },
  "none-left-for-anybody, in the contacts": {
    row: "ST-khach-het-ca-san",
    role: "BuyerAgent",
    path: `${CONTACTS}buyers-none-left`,
    then: openBuyer("02"),
    says: ["Hôm nay sàn đã hết lượt tìm trên Zalo.", "Hôm nay sàn đã hết lượt mời kết bạn."],
    hides: [FIND, "Kết bạn"],
  },
};

/** What a screen declares of a buyer, by the scenes that reach it. */
export const buyersDeclared = (screen: "/inbox" | "/contacts") =>
  Object.values(BUYER_STATES)
    .filter(({ path = "/inbox" }) => path.startsWith(screen))
    .flatMap(({ declared }) => declared ?? []);
