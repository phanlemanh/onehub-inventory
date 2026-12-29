// The states of the send drawer on Inventory (row ZL-8), one for each row of the approved table
// (_acceptance/gui-can-qua-zalo-cua-san/design.md): how to come to it on the sample company, and the words that must be read there,
// written by hand from the table and never read from the code. The sample company has no server behind it, so the doors are answered
// here and nothing leaves the page. Test data only.
import { expect, type Page, type Route } from "@playwright/test";

import { sampleInventoryData } from "../../src/app/(app)/inventory-sample-data";
import { notSendableWhy } from "../../src/modules/sharing";
import type { UnitsScreen } from "./gui-can-zalo-trang-thai";
import { stripOf, tickShown } from "./gui-link-chon";
import { isPhone, regionReady } from "./phone-list";

const PATH = "/inventory?zalo=buyers";
const M = { contactId: "khach-m", name: "[Tên] M", tails: ["021"] };
const OFFER = { state: "connected", lookRoom: true, inviteRoom: true, greeting: "Chào anh/chị." };
const PERSON = { known: "person", conversationId: "cuoc-m", missed: false, talked: false };
const FRIEND = { ...PERSON, relation: "friend", buyer: true };
const NOBODY = { relation: "unknown", missed: false, talked: false, buyer: true };

type Json = { status?: number; json: unknown };
/** What the doors answer in a state. An answer may be made from what the page asks. */
type Doors = {
  relation?: object;
  buyers?: (asked: { words?: string; contactId?: string }) => (typeof M)[];
  /** «Gửi». */
  send?: (route: Route, page: Page) => Promise<Json | "lost" | "never">;
  /** What became of it. */
  task?: object;
  /** Saving a new buyer. */
  save?: Json;
};

async function answer(page: Page, doors: Doors): Promise<void> {
  const say = (route: Route, { status = 200, json }: Json) => route.fulfill({ status, json });
  await page.route(/\/api\/v1\/(messaging|contacts)(\/|\?|$)/, async (route) => {
    const path = new URL(route.request().url()).pathname.replace("/api/v1", "");
    if (path === "/contacts") return say(route, doors.save ?? { status: 500, json: {} });
    if (path === "/messaging/buyers") {
      const buyers = (doors.buyers ?? (() => [M]))(route.request().postDataJSON());
      return say(route, { json: { buyers } });
    }
    if (path.startsWith("/messaging/relations/"))
      return say(route, { json: { offer: OFFER, relation: doors.relation ?? FRIEND } });
    if (path.startsWith("/messaging/tasks/"))
      return say(route, { json: doors.task ?? { state: "done" } });
    if (!path.endsWith("/listings")) return say(route, { status: 404, json: {} });
    const sent = (await doors.send?.(route, page)) ?? {
      status: 201,
      json: { taskId: "viec", entryId: "tin" },
    };
    if (sent === "lost") return route.abort();
    // Never answered: the page goes on to the next state.
    if (sent !== "never") return say(route, sent);
  });
}

/** The codes only units that may go have, each once. */
const CAN_GO = (() => {
  const all = sampleInventoryData().current;
  const code = (unit: (typeof all)[number]) => String(unit.unitNumber);
  return all
    .filter((unit) => notSendableWhy(unit) === null)
    .map(code)
    .filter((one) => all.filter((unit) => code(unit) === one).length === 1);
})();
const units = (n: number): string[] => {
  if (CAN_GO.length < n) throw new Error(`the sample company has ${CAN_GO.length} units, not ${n}`);
  return CAN_GO.slice(0, n);
};
const [FIRST] = units(1) as [string];

const drawer = (page: Page) => page.locator('[data-slot="record-panel"]').filter({ visible: true });
const button = (page: Page, name: string | RegExp) =>
  page.getByRole("button", { name, ...(typeof name === "string" && { exact: true }) });
const whom = (page: Page) => page.getByRole("combobox", { name: "Gửi cho ai" });
const words = (page: Page) => page.getByRole("textbox", { name: "Lời nhắn", exact: true });

async function open(page: Page, doors: Doors, n = 1): Promise<void> {
  await answer(page, doors);
  await regionReady(page);
  for (const code of units(n)) await tickShown(page, code);
  await stripOf(page, isPhone(page))
    .getByRole("button", { name: /^Gửi cho khách/ })
    .click();
  await expect(drawer(page)).toBeVisible();
}
async function chosen(page: Page, doors: Doors, n = 1): Promise<void> {
  await open(page, doors, n);
  await whom(page).click();
  await page.getByRole("option", { name: "[Tên] M · số đuôi 021", exact: true }).click();
}
/** A press right as the button is drawn belongs to the press before it and does nothing, so it is pressed until it is asked. */
async function sent(page: Page, doors: Doors, n = 1): Promise<void> {
  await chosen(page, doors, n);
  let asked = false;
  page.on("request", (request) => {
    if (new URL(request.url()).pathname.endsWith("/listings")) asked = true;
  });
  const send = button(page, `Gửi ${n} căn cho [Tên] M`);
  await expect(send).toBeVisible();
  await expect(async () => {
    if (!asked) await send.click({ timeout: 2_000 });
    expect(asked, "the press never reached the door").toBe(true);
  }).toPass({ timeout: 20_000 });
}
/** The text of each unit as the drawer shows it now: the door answers with every unit, also those that did not change. */
async function textsShown(page: Page): Promise<string[]> {
  const shown = await page.locator('[data-slot="units-message"]').textContent();
  return (shown ?? "").split(/\n\n\d+\. /).slice(1);
}
const moved =
  (first: object) =>
  async (route: Route, page: Page): Promise<Json> => {
    const texts = await textsShown(page);
    const { listingIds } = route.request().postDataJSON() as { listingIds: string[] };
    const now = listingIds.map((listingId, i) =>
      i === 0 ? { listingId, ...first } : { listingId, copyText: texts[i] },
    );
    return { status: 409, json: { error: "conflict", why: "units-moved", units: now } };
  };
async function save(page: Page, doors: Doors): Promise<void> {
  await open(page, doors);
  await button(page, "Lưu khách mới").click();
  const block = page.locator('[data-slot="save-buyer"]');
  await block.getByRole("textbox").nth(0).fill("[Tên] M");
  await block.getByRole("textbox").nth(1).fill("0900 000 021");
  await block.getByRole("radio", { name: "Người mua", exact: true }).click();
  if (doors.save) await block.getByRole("button", { name: "Lưu", exact: true }).click();
}
const taken = (id: string, fullName: string): Json => ({
  status: 409,
  json: { error: "number-taken", taken: { id, fullName, index: 0 } },
});
const at = (then: (page: Page) => Promise<unknown>, says: string[], hides?: string[]) =>
  ({ path: PATH, then, says, ...(hides && { hides }) }) satisfies UnitsScreen;

const RELATION = ["Chưa nhắn được cho khách này.", "Sang «Chép hoặc chia sẻ»"];
const NO_SEND = ["Gửi 1 căn cho"];

export const DRAWER_STATES: Record<string, UnitsScreen> = {
  "ST-inventory-zalo-not-connected": {
    path: "/inventory",
    then: (page) => open(page, {}),
    says: ["Chép tất cả"],
    hides: ["Gửi qua", "Gửi cho ai", "Chọn khách để gửi."],
  },
  "ST-inventory-zalo-pick": at(
    async (page) => {
      await open(page, {});
      await expect(whom(page)).toHaveAttribute("placeholder", "Gõ tên hoặc ba số cuối");
    },
    ["Gửi cho ai", "Lưu khách mới", "Chọn khách để gửi.", "Zalo của sàn", "Chép hoặc chia sẻ"],
  ),
  "ST-inventory-zalo-no-customer": at(
    (page) => open(page, { buyers: () => [] }),
    ["Bạn chưa phụ trách khách nào.", "Lưu khách mới"],
  ),
  "ST-inventory-zalo-no-match": at(
    async (page) => {
      await open(page, { buyers: ({ words }) => (words ? [] : [M]) });
      await whom(page).fill("không ai tên thế");
    },
    ["Không có khách nào khớp. Ở đây chỉ có khách mua, khách thuê bạn phụ trách."],
  ),
  "ST-inventory-zalo-save": at(
    (page) => save(page, {}),
    ["Lưu khách mới", "Người mua", "Người thuê", "Lưu", "Thôi"],
  ),
  "ST-inventory-zalo-save-mine": at(
    (page) => save(page, { save: taken(M.contactId, M.name) }),
    ["Số này đã là của [Tên] M.", "Chọn [Tên] M"],
  ),
  "ST-inventory-zalo-save-taken": at(
    (page) =>
      save(page, {
        save: taken("khach-q", "[Tên] Q"),
        buyers: ({ contactId }) => (contactId ? [] : [M]),
      }),
    ["Số này đã là của [Tên] Q."],
    ["Chọn [Tên] Q"],
  ),
  "ST-inventory-zalo-find": at(
    (page) => chosen(page, { relation: { ...NOBODY, known: "never" } }),
    [
      "Chưa tìm [Tên] M trên Zalo.",
      "Tìm trên Zalo",
      "Tìm trên Zalo để thấy đúng người trước khi gửi.",
    ],
    NO_SEND,
  ),
  "ST-inventory-zalo-relation": at(
    (page) => chosen(page, { relation: { ...FRIEND, relation: "none" } }),
    [...RELATION, "Kết bạn"],
    NO_SEND,
  ),
  "ST-inventory-zalo-relation · không có Zalo": at(
    (page) => chosen(page, { relation: { ...NOBODY, known: "not-found" } }),
    RELATION,
    [...NO_SEND, "Kết bạn"],
  ),
  "ST-inventory-zalo-ready": at(
    (page) => chosen(page, {}, 3),
    [
      "Đã là bạn với Zalo của sàn.",
      "Khách sẽ nhận",
      "Gửi từ Zalo của sàn, khách không thấy tên bạn. Tin này chưa có ảnh.",
      "Gửi 3 căn cho [Tên] M",
    ],
  ),
  "ST-inventory-zalo-changed": at(
    (page) => sent(page, { send: moved({ copyText: "Căn hộ, giá mới" }) }, 2),
    [
      `Căn ${FIRST} vừa đổi. Xem lại tin rồi bấm «Gửi».`,
      "1. Căn hộ, giá mới",
      "Gửi 2 căn cho [Tên] M",
    ],
  ),
  "ST-inventory-zalo-unit-gone": at(
    (page) => sent(page, { send: moved({ gone: "not-active" }) }, 3),
    [`Đã bỏ ${FIRST} (không còn đang chào) — không gửi được.`, "Gửi 2 căn cho [Tên] M"],
  ),
  "ST-inventory-zalo-words-count": at(
    async (page) => {
      await chosen(page, {}, 3);
      await words(page).fill("Ba căn này hợp với anh chị");
      await button(page, `Bỏ căn ${FIRST} khỏi lần gửi`).click();
    },
    ["Tin còn 2 căn. Xem lại lời nhắn.", "Dùng câu có sẵn"],
  ),
  "ST-inventory-zalo-over-units": at(
    (page) => chosen(page, {}, 11),
    ["Một tin gửi tối đa 10 căn — bỏ bớt 1 căn."],
    ["Gửi 11 căn cho"],
  ),
  "ST-inventory-zalo-too-long": at(
    async (page) => {
      await chosen(page, {}, 10);
      await words(page).fill("dài ".repeat(250));
    },
    ["Tin dài quá 2.000 ký tự. Rút lời nhắn hoặc bỏ bớt căn."],
    ["Gửi 10 căn cho"],
  ),
  "ST-inventory-zalo-sending": at(
    (page) => sent(page, { send: async () => "never" }),
    ["Đang gửi…"],
    NO_SEND,
  ),
  "ST-inventory-zalo-sent": at(
    (page) => sent(page, {}, 3),
    ["Đã chuyển 3 căn cho [Tên] M.", "Xem ở Đã gửi"],
    ["Gửi 3 căn cho"],
  ),
  "ST-inventory-zalo-not-sent": at(
    (page) => sent(page, { task: { state: "not-done", why: "refused" } }),
    ["Chưa đi: Zalo từ chối tin này.", "Mở cuộc trò chuyện"],
  ),
  "ST-inventory-zalo-unclear": at(
    (page) => sent(page, { task: { state: "unclear" } }),
    ["Chưa rõ tin đã đi chưa. Xem Zalo của sàn trên điện thoại trước khi gửi lại."],
  ),
  "ST-inventory-zalo-unsure": at(
    (page) => sent(page, { send: async () => "lost" }),
    ["Chưa rõ đã gửi chưa. Bấm lại vẫn chỉ tính một lần.", "Gửi 1 căn cho [Tên] M"],
  ),
  "ST-inventory-zalo-offline": {
    path: "/inventory?zalo=expired",
    then: async (page) => {
      await open(page, {});
      const copy = page.getByRole("tab", { name: "Chép hoặc chia sẻ", exact: true });
      await expect(copy).toHaveAttribute("aria-selected", "true");
      await page.getByRole("tab", { name: "Zalo của sàn", exact: true }).click();
    },
    says: ["Zalo của sàn đã hết phiên.", "quét lại mã", "Sang «Chép hoặc chia sẻ»"],
    hides: ["Gửi cho ai"],
  },
  "ST-inventory-zalo-customer-moved": at(
    (page) => sent(page, { send: async () => ({ status: 404, json: { error: "not-found" } }) }),
    ["Bạn không còn gửi được cho khách này.", "Khách sẽ nhận"],
    NO_SEND,
  ),
};
